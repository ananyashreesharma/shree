/*
 * A tiny WebGL 1 renderer for the hero rope. No libraries: one shader program, five
 * attributes, and every animation (tying, cinching, the twang, turning the knot) done in
 * the vertex shader from a handful of uniforms, so the CPU does almost nothing per frame.
 */
import type { RopeMesh } from './ropeGeometry';

const VERT = `
attribute vec3 aCenter;
attribute vec3 aDir;
attribute float aS;
attribute float aTheta;
attribute float aW;
uniform mat4 uProj;
uniform mat4 uMV;
uniform mat3 uKnotRot;
uniform vec3 uKnotCenter;
uniform float uLoose;
uniform float uHead;
uniform float uRadius;
uniform vec4 uTwang;
varying vec3 vNormal;
varying vec3 vPos;
varying float vS;
varying float vTheta;
void main() {
  vec3 c = aCenter;
  // A loose knot is bigger; it grows up from where it sits on the thread
  c = mix(c, c * uLoose, aW);
  // The twang: a ripple that runs out along the thread and dies away
  float dx = abs(c.x - uTwang.x);
  c.y += uTwang.y * sin(uTwang.z - dx * uTwang.w) * exp(-dx * 0.45) * (1.0 - aW);
  // Only the knot turns towards the pointer; the thread stays where it is
  vec3 turned = uKnotRot * (c - uKnotCenter) + uKnotCenter;
  c = mix(c, turned, aW);
  vec3 d = normalize(mix(aDir, uKnotRot * aDir, aW));
  // A rounded tip on the end that is still being drawn
  float tip = clamp((uHead - aS) * 90.0, 0.0, 1.0);
  vec3 p = c + d * (uRadius * sqrt(tip));
  vNormal = d;
  vPos = p;
  vS = aS;
  vTheta = aTheta;
  gl_Position = uProj * uMV * vec4(p, 1.0);
}`;

const FRAG = `
precision mediump float;
varying vec3 vNormal;
varying vec3 vPos;
varying float vS;
varying float vTheta;
uniform vec3 uColor;
uniform vec3 uCamPos;
uniform float uTwist;
uniform float uDark;
void main() {
  vec3 n = normalize(vNormal);
  // Three twisted strands, with fine fibres on top
  float strand = sin(vTheta * 3.0 - vS * uTwist);
  float groove = smoothstep(-0.95, 0.35, strand);
  float fibre = sin(vTheta * 21.0 - vS * uTwist * 7.0) * 0.5 + 0.5;
  vec3 V = normalize(uCamPos - vPos);
  vec3 L1 = normalize(vec3(-0.45, 0.85, 0.65));
  vec3 L2 = normalize(vec3(0.7, -0.25, 0.45));
  float diff = max(dot(n, L1), 0.0) * 0.9 + max(dot(n, L2), 0.0) * 0.28;
  vec3 H = normalize(L1 + V);
  float spec = pow(max(dot(n, H), 0.0), 36.0) * (0.16 + 0.3 * groove);
  float rim = pow(1.0 - max(dot(n, V), 0.0), 2.5);
  float ao = mix(0.52, 1.0, groove) * mix(0.92, 1.0, fibre);
  vec3 col = uColor * (0.3 + diff) * ao;
  col += vec3(1.0, 0.94, 0.88) * spec;
  col += uColor * rim * (0.16 + 0.3 * uDark);
  gl_FragColor = vec4(col, 1.0);
}`;

export type RopeFrame = {
  proj: Float32Array;
  mv: Float32Array;
  knotRot: Float32Array;
  camPos: [number, number, number];
  loose: number;
  head: number;
  radius: number;
  twang: [number, number, number, number];
  color: [number, number, number];
  dark: number;
};

type Attr = { name: string; size: number; data: Float32Array };

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type);
  if (!sh) throw new Error('shader');
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(sh);
    gl.deleteShader(sh);
    throw new Error(log || 'shader compile failed');
  }
  return sh;
}

export class RopeRenderer {
  private gl: WebGLRenderingContext;
  private program: WebGLProgram;
  private buffers: WebGLBuffer[] = [];
  private indexBuffer: WebGLBuffer | null = null;
  private indexCount = 0;
  private uniforms: Record<string, WebGLUniformLocation | null> = {};
  mesh: RopeMesh | null = null;

  constructor(canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
      powerPreference: 'low-power',
    }) as WebGLRenderingContext | null;
    if (!gl) throw new Error('WebGL unavailable');
    this.gl = gl;
    const program = gl.createProgram();
    if (!program) throw new Error('program');
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) || 'link failed');
    }
    this.program = program;
    gl.useProgram(program);
    for (const u of [
      'uProj',
      'uMV',
      'uKnotRot',
      'uKnotCenter',
      'uLoose',
      'uHead',
      'uRadius',
      'uTwang',
      'uColor',
      'uCamPos',
      'uTwist',
      'uDark',
    ]) {
      this.uniforms[u] = gl.getUniformLocation(program, u);
    }
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);
  }

  setMesh(mesh: RopeMesh) {
    const gl = this.gl;
    this.buffers.forEach((b) => gl.deleteBuffer(b));
    this.buffers = [];
    const attrs: Attr[] = [
      { name: 'aCenter', size: 3, data: mesh.center },
      { name: 'aDir', size: 3, data: mesh.dir },
      { name: 'aS', size: 1, data: mesh.s },
      { name: 'aTheta', size: 1, data: mesh.theta },
      { name: 'aW', size: 1, data: mesh.weight },
    ];
    for (const a of attrs) {
      const loc = gl.getAttribLocation(this.program, a.name);
      const buf = gl.createBuffer();
      if (!buf || loc < 0) continue;
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, a.data, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, a.size, gl.FLOAT, false, 0, 0);
      this.buffers.push(buf);
    }
    if (this.indexBuffer) gl.deleteBuffer(this.indexBuffer);
    this.indexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.index, gl.STATIC_DRAW);
    this.indexCount = mesh.index.length;
    this.mesh = mesh;
  }

  resize(width: number, height: number) {
    const canvas = this.gl.canvas as HTMLCanvasElement;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    this.gl.viewport(0, 0, width, height);
  }

  draw(f: RopeFrame) {
    const gl = this.gl;
    const u = this.uniforms;
    const mesh = this.mesh;
    if (!mesh) return;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(u.uProj, false, f.proj);
    gl.uniformMatrix4fv(u.uMV, false, f.mv);
    gl.uniformMatrix3fv(u.uKnotRot, false, f.knotRot);
    gl.uniform3fv(u.uKnotCenter, mesh.knotCenter);
    gl.uniform1f(u.uLoose, f.loose);
    gl.uniform1f(u.uHead, f.head);
    gl.uniform1f(u.uRadius, f.radius);
    gl.uniform4fv(u.uTwang, f.twang);
    gl.uniform3fv(u.uColor, f.color);
    gl.uniform3fv(u.uCamPos, f.camPos);
    gl.uniform1f(u.uTwist, (mesh.length / 0.1) * Math.PI * 2);
    gl.uniform1f(u.uDark, f.dark);
    gl.drawElements(gl.TRIANGLES, this.indexCount, gl.UNSIGNED_SHORT, 0);
  }

  dispose() {
    const gl = this.gl;
    this.buffers.forEach((b) => gl.deleteBuffer(b));
    if (this.indexBuffer) gl.deleteBuffer(this.indexBuffer);
    gl.deleteProgram(this.program);
    // The context is left alive on purpose: React may mount this canvas again (Strict Mode
    // does in development), and a lost context cannot be used again.
  }
}

/* ---------- small matrix helpers (column-major, as GLSL expects) ---------- */

export function perspective(fovY: number, aspect: number, near: number, far: number) {
  const f = 1 / Math.tan(fovY / 2);
  const nf = 1 / (near - far);
  return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0]);
}

export function translation(x: number, y: number, z: number) {
  return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
}

/** Turn about y (yaw), then x (pitch), as a column-major 3×3 matrix. */
export function yawPitch(yaw: number, pitch: number) {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  // R = Ry * Rx
  return new Float32Array([cy, 0, -sy, sy * sp, cp, cy * sp, sy * cp, -sp, cy * cp]);
}

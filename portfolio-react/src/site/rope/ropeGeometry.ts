/*
 * The hero rope: a thread that runs in from the left, ties an overhand knot and runs out to
 * the right. The knot is a trefoil opened at the bottom of one lobe, the same shape the Knot
 * app draws, here built as a 3D tube so WebGL can light it.
 *
 * Units: the tied knot is 1 unit tall, sitting on the thread at y = 0 with its bottom at x = 0.
 */

type P3 = [number, number, number];

export type RopeMesh = {
  /** Per vertex: the point on the centreline this vertex belongs to. */
  center: Float32Array;
  /** Per vertex: unit direction from the centreline out to the surface. */
  dir: Float32Array;
  /** Per vertex: distance along the rope, 0 at the left end and 1 at the right. */
  s: Float32Array;
  /** Per vertex: angle around the tube, 0 to 2π. */
  theta: Float32Array;
  /** Per vertex: 1 inside the knot, falling to 0 along the thread. */
  weight: Float32Array;
  index: Uint16Array;
  /** Where the knot turns about (the middle of the knot). */
  knotCenter: P3;
  /** Total centreline length, for the strand twist. */
  length: number;
  /** Where the knot begins and ends along the rope (0 to 1). */
  knotStart: number;
  knotEnd: number;
};

const RAW_BOTTOM = -3; // trefoil y at t = π, the tip of the lower lobe
const RAW_HEIGHT = 5.0625; // trefoil y runs from -3 to 2.0625
const Z_DEPTH = 1.6; // deeper than the textbook trefoil, so crossings never touch

function trefoil(t: number): P3 {
  const k = 1 / RAW_HEIGHT;
  return [
    (Math.sin(t) + 2 * Math.sin(2 * t)) * k,
    (Math.cos(t) - 2 * Math.cos(2 * t) - RAW_BOTTOM) * k,
    -Math.sin(3 * t) * Z_DEPTH * k,
  ];
}

const smooth = (x: number) => x * x * (3 - 2 * x);

/** Points along the untied centreline, plus which of them belong to the knot. */
function rawCenterline(tailLength: number) {
  const pts: P3[] = [];
  const inKnot: boolean[] = [];

  // Where the two passes through the lobe tip separate, so the thread never meets itself
  const dx = 0.1;
  const dz = 0.24;

  const tailSteps = 60;
  for (let i = 0; i < tailSteps; i++) {
    const f = i / tailSteps;
    pts.push([-tailLength + (tailLength - dx) * f, 0, -dz * smooth(f)]);
    inKnot.push(false);
  }

  const knotSteps = 420;
  for (let i = 0; i <= knotSteps; i++) {
    const u = i / knotSteps;
    const p = trefoil(Math.PI + u * 2 * Math.PI);
    const a = Math.pow(1 - u, 5);
    const b = Math.pow(u, 5);
    pts.push([p[0] - dx * a + dx * b, p[1], p[2] - dz * a + dz * b]);
    inKnot.push(true);
  }

  for (let i = 1; i <= tailSteps; i++) {
    const f = i / tailSteps;
    pts.push([dx + (tailLength - dx) * f, 0, dz * (1 - smooth(f))]);
    inKnot.push(false);
  }
  return { pts, inKnot };
}

function dist(a: P3, b: P3) {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

/** Resamples a polyline to evenly spaced points, carrying a weight along with it. */
function resample(pts: P3[], weights: number[], count: number) {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + dist(pts[i - 1], pts[i]));
  const total = cum[cum.length - 1];
  const out: P3[] = [];
  const w: number[] = [];
  let seg = 0;
  for (let i = 0; i < count; i++) {
    const target = (i / (count - 1)) * total;
    while (seg < pts.length - 2 && cum[seg + 1] < target) seg++;
    const span = cum[seg + 1] - cum[seg] || 1;
    const f = Math.min(1, Math.max(0, (target - cum[seg]) / span));
    const a = pts[seg];
    const b = pts[seg + 1];
    out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]);
    w.push(weights[seg] + (weights[seg + 1] - weights[seg]) * f);
  }
  return { pts: out, weights: w };
}

export function buildRope(tailLength: number, samples = 820, ring = 16): RopeMesh {
  const raw = rawCenterline(tailLength);

  // Knot weight: 1 in the knot, easing to 0 a short way out along each tail, so the
  // thread bends smoothly when the knot turns or loosens.
  const n = raw.pts.length;
  const first = raw.inKnot.indexOf(true);
  const last = raw.inKnot.lastIndexOf(true);
  const along = [0];
  for (let i = 1; i < n; i++) along.push(along[i - 1] + dist(raw.pts[i - 1], raw.pts[i]));
  const falloff = 0.22;
  const rawWeights = raw.pts.map((_, i) => {
    if (raw.inKnot[i]) return 1;
    const d = i < first ? along[first] - along[i] : along[i] - along[last];
    return Math.exp(-Math.pow(d / falloff, 2));
  });

  const { pts, weights } = resample(raw.pts, rawWeights, samples);

  // Soften the joins between tail and knot (the ends stay where they are)
  for (let pass = 0; pass < 4; pass++) {
    const copy = pts.map((p) => [...p] as P3);
    for (let i = 1; i < samples - 1; i++) {
      for (let k = 0; k < 3; k++) {
        pts[i][k] = (copy[i - 1][k] + 2 * copy[i][k] + copy[i + 1][k]) / 4;
      }
    }
  }

  const cum = [0];
  for (let i = 1; i < samples; i++) cum.push(cum[i - 1] + dist(pts[i - 1], pts[i]));
  const length = cum[samples - 1];

  // Rotation-minimising frames, so the strand pattern twists evenly instead of jumping
  const tangents: P3[] = pts.map((_, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(samples - 1, i + 1)];
    const t: P3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const l = Math.hypot(t[0], t[1], t[2]) || 1;
    return [t[0] / l, t[1] / l, t[2] / l];
  });
  const normals: P3[] = [];
  const binormals: P3[] = [];
  let prev: P3 = Math.abs(tangents[0][2]) < 0.9 ? [0, 0, 1] : [0, 1, 0];
  for (let i = 0; i < samples; i++) {
    const t = tangents[i];
    const d = prev[0] * t[0] + prev[1] * t[1] + prev[2] * t[2];
    let nx = prev[0] - d * t[0];
    let ny = prev[1] - d * t[1];
    let nz = prev[2] - d * t[2];
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l;
    ny /= l;
    nz /= l;
    normals.push([nx, ny, nz]);
    binormals.push([t[1] * nz - t[2] * ny, t[2] * nx - t[0] * nz, t[0] * ny - t[1] * nx]);
    prev = [nx, ny, nz];
  }

  const ringVerts = ring + 1; // the seam vertex repeats so the strand pattern wraps cleanly
  const vCount = samples * ringVerts;
  const center = new Float32Array(vCount * 3);
  const dir = new Float32Array(vCount * 3);
  const s = new Float32Array(vCount);
  const theta = new Float32Array(vCount);
  const weight = new Float32Array(vCount);

  let knotLo = 1;
  let knotHi = 0;
  const kc: P3 = [0, 0, 0];
  let kn = 0;

  for (let i = 0; i < samples; i++) {
    const p = pts[i];
    const sn = cum[i] / length;
    if (weights[i] > 0.995) {
      knotLo = Math.min(knotLo, sn);
      knotHi = Math.max(knotHi, sn);
      kc[0] += p[0];
      kc[1] += p[1];
      kc[2] += p[2];
      kn++;
    }
    for (let j = 0; j < ringVerts; j++) {
      const a = (j / ring) * Math.PI * 2;
      const c = Math.cos(a);
      const sa = Math.sin(a);
      const v = i * ringVerts + j;
      const N = normals[i];
      const B = binormals[i];
      center[v * 3] = p[0];
      center[v * 3 + 1] = p[1];
      center[v * 3 + 2] = p[2];
      dir[v * 3] = c * N[0] + sa * B[0];
      dir[v * 3 + 1] = c * N[1] + sa * B[1];
      dir[v * 3 + 2] = c * N[2] + sa * B[2];
      s[v] = sn;
      theta[v] = a;
      weight[v] = weights[i];
    }
  }

  const index = new Uint16Array((samples - 1) * ring * 6);
  let k = 0;
  for (let i = 0; i < samples - 1; i++) {
    for (let j = 0; j < ring; j++) {
      const a = i * ringVerts + j;
      const b = a + ringVerts;
      index[k++] = a;
      index[k++] = b;
      index[k++] = a + 1;
      index[k++] = a + 1;
      index[k++] = b;
      index[k++] = b + 1;
    }
  }

  return {
    center,
    dir,
    s,
    theta,
    weight,
    index,
    knotCenter: kn ? [kc[0] / kn, kc[1] / kn, kc[2] / kn] : [0, 0.5, 0],
    length,
    knotStart: knotLo,
    knotEnd: knotHi,
  };
}

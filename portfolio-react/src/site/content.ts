/*
 * Everything the site says about me, in one place. Every number here can be checked:
 * the apps are live on the App Store, and the Firefox pull requests are public on GitHub.
 */

export const PERSON = {
  name: 'Anannyashree Sharma',
  short: 'Anannya',
  role: 'iOS engineer',
  email: 'anannyashree1425@gmail.com',
  github: 'https://github.com/ananyashreesharma',
  x: 'https://x.com/anannyashree_',
  timeZone: 'Asia/Kolkata',
};

export type AppTheme = {
  bg: string;
  fg: string;
  muted: string;
  accent: string;
  card: string;
  line: string;
};

export type AppChapter = {
  id: 'knot' | 'linglock' | 'claimly';
  index: string;
  name: string;
  category: string;
  launched: string;
  tagline: string;
  story: string;
  features: string[];
  chips: string[];
  tech: string[];
  note?: string;
  url: string;
  video: string;
  poster: string;
  icon: string;
  /** The app's own colours, for the page behind its chapter. */
  theme: AppTheme;
  /** The same, for the site's dark theme. */
  dark: AppTheme;
  /** A 9:16 film of the app, opened from the chapter. */
  film: string;
  filmPoster: string;
};

export const APPS: AppChapter[] = [
  {
    id: 'knot',
    index: '01',
    name: 'Knot',
    category: 'Health & Fitness',
    launched: 'Nov 2026',
    tagline: 'Habits without streaks.',
    story:
      'Missing a day never breaks anything. Your habit is drawn as a thread that grows on the days you show up, and when you come back after a break, the thread ties a knot. Nothing resets, and nothing counts what you missed.',
    features: [
      'A hand-built knot engine: Bézier geometry drawn in SwiftUI Canvas, driven by TimelineView',
      'Home Screen and Lock Screen widgets with one-tap logging, plus Control Centre and Shortcuts',
      'VoiceOver, Reduce Motion, larger text and Increase Contrast, designed in from day one',
    ],
    chips: ['No streaks', 'No account', 'Knots, not resets'],
    tech: ['Swift', 'SwiftUI', 'Canvas', 'WidgetKit', 'App Intents', 'XCTest'],
    note: 'Android version in testing, built in Kotlin and Jetpack Compose.',
    url: 'https://apps.apple.com/in/app/knot-habits-without-streaks/id6822060865',
    video: '/videos/screens/knot.mp4',
    poster: '/videos/screens/knot.jpg',
    icon: '/icons/knot.jpg',
    theme: {
      bg: '#f6f2e7',
      fg: '#17140f',
      muted: '#5f584c',
      accent: '#c8322b',
      card: 'rgba(255, 255, 255, 0.72)',
      line: 'rgba(23, 20, 15, 0.12)',
    },
    dark: {
      bg: '#15120e',
      fg: '#f3eee4',
      muted: '#a9a194',
      accent: '#e2574c',
      card: 'rgba(255, 255, 255, 0.05)',
      line: 'rgba(243, 238, 228, 0.12)',
    },
    film: '/videos/web/knot.mp4',
    filmPoster: '/videos/web/knot.jpg',
  },
  {
    id: 'linglock',
    index: '02',
    name: 'LingLock',
    category: 'Education',
    launched: 'Sep 2026',
    tagline: 'A language on your lock screen.',
    story:
      'Learn a language just by checking your phone. A new everyday phrase lands on your lock screen every few hours, with a pronunciation guide and audio: real, colloquial speech instead of textbook lines.',
    features: [
      '13 languages, from Spanish and Japanese to Gulf Arabic and Georgian',
      'Lock Screen and quiz widgets, phonetic guides and a trip mode for travel',
      'Fully offline. No account, no subscription',
    ],
    chips: ['13 languages', 'Lock Screen widget', 'Works offline'],
    tech: ['Swift', 'SwiftUI', 'WidgetKit', 'App Intents', 'AVFoundation'],
    url: 'https://apps.apple.com/in/app/linglock-language-learning/id6811594883',
    video: '/videos/screens/linglock.mp4',
    poster: '/videos/screens/linglock.jpg',
    icon: '/icons/linglock.jpg',
    theme: {
      bg: '#0b0b0a',
      fg: '#f4efe4',
      muted: '#a39d91',
      accent: '#f5c518',
      card: 'rgba(255, 255, 255, 0.06)',
      line: 'rgba(244, 239, 228, 0.14)',
    },
    dark: {
      bg: '#0b0b0a',
      fg: '#f4efe4',
      muted: '#a39d91',
      accent: '#f5c518',
      card: 'rgba(255, 255, 255, 0.06)',
      line: 'rgba(244, 239, 228, 0.14)',
    },
    film: '/videos/web/linglock.mp4',
    filmPoster: '/videos/web/linglock.jpg',
  },
  {
    id: 'claimly',
    index: '03',
    name: 'Claimly',
    category: 'Utilities',
    launched: 'Aug 2026',
    tagline: 'No warranty quietly expires.',
    story:
      'Keeps every receipt and warranty in one place. Snap a receipt, and Claimly reminds you before cover runs out, then walks you through the claim when something breaks.',
    features: [
      'Expiry alerts 30 days and 7 days before a warranty ends',
      'Step-by-step claim guides for 27 brands, written to work in any country',
      'PDF proof of purchase, and product recall matching',
    ],
    chips: ['30 and 7 day alerts', '27 claim guides', 'Recall matching'],
    tech: ['React Native', 'Expo', 'TypeScript', 'Supabase'],
    url: 'https://apps.apple.com/in/app/claimly-warranty-tracker/id6799646348',
    video: '/videos/screens/claimly.mp4',
    poster: '/videos/screens/claimly.jpg',
    icon: '/icons/claimly.jpg',
    theme: {
      bg: '#eef0fb',
      fg: '#141533',
      muted: '#555a7d',
      accent: '#6c5ce7',
      card: 'rgba(255, 255, 255, 0.78)',
      line: 'rgba(20, 21, 51, 0.12)',
    },
    dark: {
      bg: '#10112a',
      fg: '#e8e9ff',
      muted: '#9b9ec6',
      accent: '#8f81f5',
      card: 'rgba(255, 255, 255, 0.06)',
      line: 'rgba(232, 233, 255, 0.14)',
    },
    film: '/videos/web/claimly.mp4',
    filmPoster: '/videos/web/claimly.jpg',
  },
];

/** Merged pull requests in mozilla-mobile/firefox-ios, checked on GitHub. */
export const FIREFOX = {
  merged: 19,
  since: 'Oct 2025',
  until: 'Jun 2026',
  outreachy: 'Dec 2025 to Mar 2026',
  search:
    'https://github.com/mozilla-mobile/firefox-ios/pulls?q=is%3Apr+is%3Amerged+author%3Aananyashreesharma',
  highlights: [
    {
      title: 'Native certificate error pages',
      body: 'Built end to end in Swift and UIKit, replacing the old web-based fallback, with several view modes, action buttons and accessibility identifiers.',
    },
    {
      title: 'Error detection that routes to the right screen',
      body: 'A certificate error model that tells a wrong host from a bad domain, so each failure gets the right explanation.',
    },
    {
      title: 'Redux for certificate exceptions',
      body: 'The Redux infrastructure behind the certificate exception flow and its modal, fitted into the browser’s existing coordinator flow.',
    },
    {
      title: 'Shipped safely behind flags',
      body: 'Rolled out with a Nimbus feature flag and an in-app debug toggle, with localised strings for the new page.',
    },
  ],
  prs: [
    { n: 34097, date: 'Jun 2026', title: 'Add an explicit ErrorPageType to replace indirect UI state checks' },
    { n: 32613, date: 'May 2026', title: 'Show the native certificate error only for wrong-host errors' },
    { n: 31929, date: 'Mar 2026', title: 'Certificate error page UI and accessibility' },
    { n: 31933, date: 'Mar 2026', title: 'Certificate exception UI integration' },
    { n: 31930, date: 'Feb 2026', title: 'Certificate modal implementation' },
    { n: 31854, date: 'Feb 2026', title: 'Certificate exception Redux infrastructure' },
    { n: 31515, date: 'Jan 2026', title: 'Certificate error model and detection' },
    { n: 31513, date: 'Jan 2026', title: 'Localised strings for the certificate error page' },
    { n: 31401, date: 'Dec 2025', title: 'Feature flag for the new error pages' },
    { n: 30703, date: 'Nov 2025', title: 'Migrate telemetry tests to GleanWrapper' },
  ],
};

export type JourneyStop = {
  when: string;
  title: string;
  place: string;
  body?: string;
  bullets?: string[];
  tags?: string[];
  kind: 'work' | 'apps' | 'study';
};

export const JOURNEY: JourneyStop[] = [
  {
    when: '2026',
    title: 'Independent iOS developer',
    place: 'Three apps on the App Store',
    body: 'Designed, built, tested and shipped Claimly, LingLock and Knot on my own, from the first sketch to App Review.',
    tags: ['Swift', 'SwiftUI', 'React Native'],
    kind: 'apps',
  },
  {
    when: 'Oct 2025 to Jun 2026',
    title: 'Open-source iOS developer',
    place: 'Mozilla, Firefox for iOS',
    body: 'Outreachy intern from Dec 2025 to Mar 2026, then kept contributing. 19 pull requests merged.',
    tags: ['Swift', 'UIKit', 'Redux', 'Nimbus', 'XCTest'],
    kind: 'work',
  },
  {
    when: 'Sep 2023 to May 2025',
    title: 'Associate Software Engineer',
    place: 'Accenture',
    bullets: [
      'Built real-time sync pipelines that kept HR data consistent across global systems.',
      'Set up scheduled cleanup and purge jobs so the systems stayed fast and storage stayed under control.',
      'Helped roll out HR website sections in several countries, and built an internal task dashboard.',
      'Received the Sparkling Star award.',
    ],
    tags: ['SQL Server', 'React', 'Data pipelines'],
    kind: 'work',
  },
  {
    when: '2021 to 2023',
    title: 'MSc in Information Technology',
    place: 'DA-IICT, Gandhinagar',
    kind: 'study',
  },
  {
    when: '2018 to 2021',
    title: 'Bachelor of Computer Applications',
    place: 'BIT Mesra',
    kind: 'study',
  },
];

export const CERT_TRANSCRIPT =
  'https://learn.microsoft.com/en-us/users/anannyashreesharma-1980/transcript/7ok3t02zky01zev';

export const CERTIFICATIONS = [
  { code: 'SC-900', name: 'Security, Compliance, and Identity Fundamentals', date: 'Dec 2023' },
  { code: 'AI-900', name: 'Azure AI Fundamentals', date: 'Jan 2024' },
  { code: 'AZ-900', name: 'Azure Fundamentals', date: 'Jan 2024' },
];

export const WRITING = [
  {
    title: 'Outreachy × Firefox',
    tag: 'Open source',
    body: 'What contributing to Firefox for iOS through Outreachy was like from the inside: the work, the reviews and what I learned.',
    url: 'https://ananyashreesharma.github.io/outreachyXfirefox/',
  },
  {
    title: 'Redux Is My Friend',
    tag: 'Engineering',
    body: 'Why Redux exists, and how to make state management feel like a friend rather than a chore.',
    url: 'https://ananyashreesharma.github.io/ReduxIsMyFriend/',
  },
  {
    title: 'Wavy Hair',
    tag: 'Personal',
    body: 'Something a little different. Words about things that aren’t code.',
    url: 'https://ananyashreesharma.github.io/WavyHair/',
  },
];

export const STACK = [
  'Swift',
  'SwiftUI',
  'UIKit',
  'WidgetKit',
  'App Intents',
  'Canvas',
  'TimelineView',
  'XCTest',
  'Redux',
  'React Native',
  'TypeScript',
  'Expo',
  'Supabase',
  'Accessibility',
  'Motion',
];

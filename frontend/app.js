/* ==========================================================================
   AAZHI — design clone (vanilla JS, hash router, Three.js network stage)
   ========================================================================== */
import { createNetwork } from './network.js';
import * as backend from './api.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ------------------------------------------------------------------ icons */
const ICONS = {
  network: `<circle cx="12" cy="5" r="2.4"/><circle cx="5" cy="18" r="2.4"/><circle cx="19" cy="18" r="2.4"/><path d="M10.4 6.7 6.5 15.6M13.6 6.7l3.9 8.9M7.4 18h9.2"/>`,
  dashboard: `<rect x="3.5" y="3.5" width="7" height="7" rx="1.4"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.4"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.4"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.4"/>`,
  talk: `<path d="M4 10v4M8 6.5v11M12 4v16M16 7.5v9M20 10.5v3"/>`,
  workflows: `<circle cx="7" cy="7" r="3.2"/><circle cx="17" cy="17" r="3.2"/><path d="M9.4 9.4l5.2 5.2M14.6 9.4l-5.2 5.2" opacity=".0"/><path d="M10.2 10.2 13.8 13.8"/>`,
  files: `<path d="M3.5 8.2V6.8A1.8 1.8 0 0 1 5.3 5h3.4l2 2.4h8A1.8 1.8 0 0 1 20.5 9v8.2a1.8 1.8 0 0 1-1.8 1.8H5.3a1.8 1.8 0 0 1-1.8-1.8z"/>`,
  connections: `<path d="M9 3.5v4M15 3.5v4M6.5 7.5h11v3.2a5.5 5.5 0 0 1-5.5 5.5h0a5.5 5.5 0 0 1-5.5-5.5zM12 16.2v4.3"/>`,
  assistant: `<path d="M4 7h16M4 12h16M4 17h16"/><circle cx="9" cy="7" r="1.9" fill="#fff"/><circle cx="15" cy="12" r="1.9" fill="#fff"/><circle cx="8" cy="17" r="1.9" fill="#fff"/>`,
  account: `<circle cx="12" cy="8" r="3.4"/><path d="M4.8 20c.6-3.7 3.5-5.6 7.2-5.6s6.6 1.9 7.2 5.6"/>`,
  plus: `<path d="M12 5v14M5 12h14"/>`,
  chevrons: `<path d="M8 9.5 12 5.5l4 4M8 14.5l4 4 4-4"/>`,
  chev: `<path d="M9 6l6 6-6 6"/>`,
  arrow: `<path d="M5 12h13M13 6l6 6-6 6"/>`,
  up: `<path d="M12 19V5M6 11l6-6 6 6"/>`,
  upRight: `<path d="M7 17 17 7M9 7h8v8"/>`,
  attach: `<path d="M20 11.5 12.2 19.3a4.4 4.4 0 0 1-6.2-6.2l8-8a3 3 0 0 1 4.2 4.2l-7.9 7.9a1.6 1.6 0 0 1-2.3-2.3l7.2-7.2"/>`,
  search: `<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l4.5 4.5"/>`,
  close: `<path d="M6 6l12 12M18 6 6 18"/>`,
  check: `<path d="M5 12.5l4.5 4.5L19 7"/>`,
  refresh: `<path d="M20 11a8 8 0 1 0-2 5.6M20 5v6h-6"/>`,
  sync: `<path d="M4.5 10a7.5 7.5 0 0 1 12.8-4.3L20 8M19.5 14a7.5 7.5 0 0 1-12.8 4.3L4 16"/><path d="M20 4v4h-4M4 20v-4h4"/>`,
  plug: `<path d="M9 3.5v4M15 3.5v4M6.5 7.5h11v3.2a5.5 5.5 0 0 1-5.5 5.5h0a5.5 5.5 0 0 1-5.5-5.5zM12 16.2v4.3"/>`,
  disconnect: `<path d="M9 3.5v4M15 3.5v4M6.5 7.5h11v3.2a5.5 5.5 0 0 1-5.5 5.5h0a5.5 5.5 0 0 1-5.5-5.5zM12 16.2v4.3"/><path d="M4 4l16 16" stroke="#c2557f"/>`,
  sparkle: `<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>`,
  globe: `<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 4 5.3 4 8.5s-1.4 6.1-4 8.5c-2.6-2.4-4-5.3-4-8.5s1.4-6.1 4-8.5z"/>`,
  apps: `<rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/>`,
  folder: `<path d="M3.5 8.2V6.8A1.8 1.8 0 0 1 5.3 5h3.4l2 2.4h8A1.8 1.8 0 0 1 20.5 9v8.2a1.8 1.8 0 0 1-1.8 1.8H5.3a1.8 1.8 0 0 1-1.8-1.8z"/>`,
  doc: `<path d="M7 3.5h7l4.5 4.5v12.5H7z"/><path d="M14 3.5V8h4.5M10 12h5M10 15h5"/>`,
  grid: `<rect x="3.5" y="3.5" width="7" height="7" rx="1.4"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.4"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.4"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.4"/>`,
  pulse: `<path d="M3 12h4l2.5-6 4 12 2.5-6H21"/>`,
  mic: `<rect x="9" y="3.5" width="6" height="10" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>`,
  mute: `<rect x="9" y="3.5" width="6" height="10" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M4 4l16 16"/>`,
  bell: `<path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6M10 19a2 2 0 0 0 4 0"/>`,
  copy: `<rect x="8" y="8" width="11" height="11" rx="2"/><path d="M5 16V5h11"/>`,
  eye: `<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>`,
  warn: `<path d="M12 4 21 20H3z"/><path d="M12 10v4M12 17h.01"/>`,
  send: `<path d="M5 12h13M13 6l6 6-6 6"/>`,
  play: `<path d="M8 5.5l11 6.5-11 6.5z"/>`,
  lock: `<rect x="4.5" y="10" width="15" height="10" rx="2.5"/><path d="M8 10V7.5a4 4 0 0 1 8 0V10"/>`,
  brain: `<circle cx="12" cy="12" r="8"/><circle cx="9.5" cy="10" r="1.1"/><circle cx="14.5" cy="10" r="1.1"/><circle cx="12" cy="14.5" r="1.1"/><path d="M9.5 10l2.5 4.5M14.5 10 12 14.5M9.5 10h5"/>`,
  trash: `<path d="M4.5 7h15M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/>`,
  upload: `<path d="M12 16V5M7 10l5-5 5 5M4.5 19.5h15"/>`,
  download: `<path d="M12 4v11M7 10l5 5 5-5M4.5 20.5h15"/>`,
  more: `<circle cx="5.5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18.5" cy="12" r="1.2"/>`,
  home: `<path d="M4 10.5 12 4l8 6.5V20h-5.5v-6h-5v6H4z"/>`,
  gridDots: `<circle cx="6" cy="6" r="1.3"/><circle cx="12" cy="6" r="1.3"/><circle cx="18" cy="6" r="1.3"/><circle cx="6" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18" cy="12" r="1.3"/><circle cx="6" cy="18" r="1.3"/><circle cx="12" cy="18" r="1.3"/><circle cx="18" cy="18" r="1.3"/>`,
  menu: `<path d="M4 7h16M4 12h16M4 17h16"/>`,
  logout: `<path d="M10 17l5-5-5-5M15 12H4M14 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>`,
  list: `<path d="M4 7h2.2M4 12h2.2M4 17h2.2M10 7h10M10 12h10M10 17h10"/>`,
};

const ico = (name, extra = '') => `<svg class="ico ${extra}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;

/* ------------------------------------------------------------ brand marks */
const BRANDS = {
  gmail: `<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="2" y="6.5" width="28" height="19" rx="3" fill="#fff"/><path d="M4.6 24V10.4l4-2.9V24z" fill="#4285F4"/><path d="M27.4 24V10.4l-4-2.9V24z" fill="#34A853"/><path d="M8.6 24V7.5l7.4 5.6 7.4-5.6V24h-4.1v-9.2L16 17.5l-3.3-2.7V24z" fill="#EA4335"/></svg>`,
  gcal: `<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="3" width="26" height="26" rx="5" fill="#fff"/><rect x="3" y="3" width="26" height="26" rx="5" fill="#4285F4"/><rect x="3" y="3" width="26" height="6.5" rx="5" fill="#1967D2"/><text x="16" y="24" text-anchor="middle" font-family="Inter,Arial" font-size="13" font-weight="600" fill="#fff">31</text></svg>`,
  gdrive: `<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#FBBC04" d="M12.2 4.5h7.6L10.5 21H2.9z"/><path fill="#34A853" d="M19.8 4.5 29 19.4h-7.6L12.2 4.5z"/><path fill="#4285F4" d="M6.5 27.5 10.5 21H29l-4 6.5z"/></svg>`,
  gdocs: `<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#4285F4" d="M7 3h12l6 6v20H7z"/><path fill="#fff" d="M19 3v6h6" opacity=".75"/><g stroke="#fff" stroke-width="1.6" opacity=".95"><path d="M11 15h10M11 19h10M11 23h7"/></g></svg>`,
  gsheets: `<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="4" y="2.5" width="24" height="27" rx="3.5" fill="#34A853"/><rect x="8.5" y="8" width="15" height="15" fill="#fff"/><g stroke="#34A853" stroke-width="1.4"><path d="M8.5 13h15M8.5 18h15M13.5 8v15M18.5 8v15"/></g></svg>`,
  notion: `<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="3" width="26" height="26" rx="5" fill="#fff" stroke="#1b171c" stroke-width="1.6"/><path fill="#1b171c" d="M10 23V10h2.6l6.2 9.2V10H22v13h-2.7l-6.1-9v9z"/></svg>`,
  youtube: `<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="2" y="6" width="28" height="20" rx="6" fill="#FF0000"/><path d="M13 11.5 22 16l-9 4.5z" fill="#fff"/></svg>`,
  instagram: `<svg viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="ig" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#FEDA75"/><stop offset=".35" stop-color="#FA7E1E"/><stop offset=".62" stop-color="#D62976"/><stop offset=".85" stop-color="#962FBF"/><stop offset="1" stop-color="#4F5BD5"/></linearGradient></defs><rect x="4" y="4" width="24" height="24" rx="7" fill="none" stroke="url(#ig)" stroke-width="2.6"/><circle cx="16" cy="16" r="6" fill="none" stroke="url(#ig)" stroke-width="2.6"/><circle cx="23" cy="9" r="1.7" fill="url(#ig)"/></svg>`,
  linkedin: `<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="3" width="26" height="26" rx="4" fill="#0A66C2"/><path fill="#fff" d="M10.4 13h3v9h-3zM11.9 9a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6zM15.8 13h2.9v1.3c.6-1 1.7-1.6 3-1.6 2.2 0 3.4 1.4 3.4 4V22h-3v-4.6c0-1.3-.5-2-1.6-2s-1.8.8-1.8 2V22h-2.9z"/></svg>`,
  twitter: `<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="3" width="26" height="26" rx="4" fill="#0f0d0f"/><path fill="#fff" d="M9 9h3.4l3.6 4.9L20.4 9H23l-5.6 6.4L23.4 23h-3.4l-4-5.4L11.2 23H8.6l6-6.9z"/></svg>`,
  facebook: `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="#1877F2"/><path fill="#fff" d="M18 27v-8h2.7l.4-3.1H18v-2c0-.9.3-1.5 1.6-1.5h1.6V9.7c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.2h-2.7V19H15v8z"/></svg>`,
  reddit: `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="#FF4500"/><circle cx="16" cy="17.6" r="6.2" fill="#fff"/><circle cx="13.6" cy="16.4" r="1.25" fill="#FF4500"/><circle cx="18.4" cy="16.4" r="1.25" fill="#FF4500"/><path d="M13.4 20c1.6 1.2 3.6 1.2 5.2 0" stroke="#FF4500" stroke-width="1.15" fill="none" stroke-linecap="round"/><path d="M16 11.4V7.6M16 7.6l4.4-1.7" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round"/><circle cx="21.4" cy="5.7" r="1.8" fill="#fff"/></svg>`,
  web: `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="10.5" fill="none" stroke="#7fe0b0" stroke-width="1.8"/><path d="M5.5 16h21M16 5.5c3.2 3 4.8 6.6 4.8 10.5S19.2 23.5 16 26.5c-3.2-3-4.8-6.6-4.8-10.5S12.8 8.5 16 5.5z" fill="none" stroke="#7fe0b0" stroke-width="1.8"/></svg>`,
  files: `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 11V8.5A2.5 2.5 0 0 1 7.5 6h4.2l2.6 3h9.2A2.5 2.5 0 0 1 26 11.5V23a2.5 2.5 0 0 1-2.5 2.5h-16A2.5 2.5 0 0 1 5 23z" fill="none" stroke="#cfe8d8" stroke-width="1.8"/></svg>`,
  memory: `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="10.2" fill="none" stroke="#d9c9ff" stroke-width="1.5"/><circle cx="16" cy="16" r="2.1" fill="#d9c9ff"/><circle cx="10.8" cy="12.4" r="1.5" fill="#d9c9ff"/><circle cx="21.2" cy="12.4" r="1.5" fill="#d9c9ff"/><circle cx="12.4" cy="21.4" r="1.5" fill="#d9c9ff"/><circle cx="19.6" cy="21.4" r="1.5" fill="#d9c9ff"/><path d="M12.2 13.1 14.6 15M19.8 13.1 17.4 15M13.3 20.3l1.6-2.4M18.7 20.3l-1.6-2.4" stroke="#d9c9ff" stroke-width="1.2"/></svg>`,
  voice: `<svg viewBox="0 0 32 32" aria-hidden="true"><g stroke="#f3dce8" stroke-width="2.4" stroke-linecap="round"><path d="M8 14v4M12 11v10M16 7.5v17M20 11v10M24 14v4"/></g></svg>`,
  chat: `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 9.5A3.5 3.5 0 0 1 9.5 6h13A3.5 3.5 0 0 1 26 9.5v9a3.5 3.5 0 0 1-3.5 3.5H14l-5 4v-4H9.5A3.5 3.5 0 0 1 6 18.5z" fill="none" stroke="#ded6e2" stroke-width="1.8"/><path d="M11 12h10M11 16h7" stroke="#ded6e2" stroke-width="1.6" stroke-linecap="round"/></svg>`,
};

const brand = (key) => BRANDS[key] || BRANDS.web;

/* ------------------------------------------------------------------- data */
const APPS = {
  gmail: {
    name: 'Gmail', brand: 'gmail', group: 'Google Workspace', connected: true, since: '22 minutes ago',
    desc: "Gmail is Google's email service, featuring spam protection, search functions, and seamless integration with other Google products.",
    knows: '15 recent inbox emails (14 unread), 3 drafts', knowAt: 'synced just now',
    account: 'websitebacklink10@gmail.com', synced: 'synced just now',
    stats: [['Total messages', '477', 'hl'], ['Used today', '3'], ['Actions · 30d', '2'], ['Workflows', '0']],
    suggestions: ['Summarise my unread emails', 'Who emailed me today?', 'Draft a reply to my latest email', 'Send an email to…'],
    quick: [],
    inbox: [
      { t: 'Security alert', m: '23 minutes ago · Google <no-reply@accounts.google.com>', b: 'You allowed Compositio access to some of your Google Account data websitebacklink10@gmail.com If you didn\u2019t allow Compositio access to some of your Google Account data, someone else may be trying to' },
      { t: 'Security alert', m: '24 minutes ago · Google <no-reply@accounts.google.com>', b: 'You allowed Compositio access to some of your Google Account data websitebacklink10@gmail.com If you didn\u2019t allow Compositio access to some of your Google Account data, someone else may be trying to' },
      { t: 'Security alert', m: '24 minutes ago · Google <no-reply@accounts.google.com>', b: 'You allowed Compositio access to some of your Google Account data websitebacklink10@gmail.com If you didn\u2019t allow Compositio access to some of your Google Account data, someone else may be trying to' },
      { t: 'Security alert', m: '24 minutes ago · Google <no-reply@accounts.google.com>', b: 'You allowed Compositio access to some of your Google Account data websitebacklink10@gmail.com If you didn\u2019t allow Compositio access to some of your Google Account data, someone else may be trying to' },
    ],
    actions: [
      { t: 'Send email', s: 'Send an email from your Gmail account.', tag: 'Changes' },
      { t: 'Create draft', s: 'Create a draft email in your Gmail account.', tag: 'Changes' },
      { t: 'Search messages', s: 'Search for messages in your Gmail account.', tag: 'Read' },
      { t: 'Get message', s: 'Get a specific message by ID.', tag: 'Read' },
      { t: 'List labels', s: 'List all labels in your Gmail account.', tag: 'Read' },
      { t: 'Modify labels', s: 'Add or remove labels from a message.', tag: 'Changes' },
    ],
  },
  instagram: {
    name: 'Instagram', brand: 'instagram', group: 'Social', connected: true, since: '2 minutes ago',
    desc: 'Instagram is a photo and video sharing social network owned by Meta.',
    knows: '38 posts, 11 followers, 1 following', knowAt: 'synced 2 minutes ago',
    account: '@daulatkasafar · Daulat Ka Safar', synced: 'synced 2 minutes ago',
    stats: [['Posts', '38'], ['Followers', '11'], ['Following', '1'], ['Used today', '0'], ['Actions · 30d', '3'], ['Workflows', '1']],
    suggestions: ['Create a post with an image of…', 'How did my last posts perform?', 'Show new comments on my posts', 'Write a caption for…'],
    quick: ['Create a post with an image of…', 'How did my last posts perform?', 'Show new comments on my posts', 'Write a caption for…', 'Post every morning at 9'],
    inbox: [],
    actions: [
      { t: 'Create Carousel Container', s: 'Create a draft carousel post with multiple images/videos before publishing.', tag: 'Changes' },
      { t: 'Create Media Container (Deprecated)', s: 'DEPRECATED: Creates a draft media container for photos, videos or Reels for a Business or Creator account.', tag: 'Changes' },
      { t: 'Publish Media', s: 'Publish a media container to your Instagram account.', tag: 'Changes' },
      { t: 'Get Media', s: 'Get a list of media published on your Instagram account.', tag: 'Read' },
      { t: 'Get Comments', s: 'Get comments on a specific media object.', tag: 'Read' },
    ],
  },
  gcal: {
    name: 'Google Calendar', brand: 'gcal', group: 'Google Workspace', connected: true, since: '21 minutes ago',
    desc: 'Google Calendar is a time management tool providing scheduling features, event reminders, and integration with other Google products.',
    knows: '1 event in the next 7 days', knowAt: 'synced just now', account: 'websitebacklink10@gmail.com', synced: 'synced 21 minutes ago',
    stats: [['Events · 7d', '1'], ['Used today', '0'], ['Actions · 30d', '4'], ['Workflows', '0']],
    suggestions: ['What is on my calendar this week?', 'Schedule a call for tomorrow', 'Move my 3pm meeting', 'Create an event…'],
    quick: ['What is on my calendar this week?', 'Schedule a call for tomorrow', 'Move my 3pm meeting', 'Create an event…'],
    inbox: [], actions: [
      { t: 'Create event', s: 'Create a calendar event with attendees and reminders.', tag: 'Changes' },
      { t: 'List events', s: 'List events on a calendar within a time range.', tag: 'Read' },
      { t: 'Update event', s: 'Update an existing calendar event.', tag: 'Changes' },
      { t: 'Delete event', s: 'Delete an event from a calendar.', tag: 'Changes' },
    ],
  },
  gdrive: {
    name: 'Google Drive', brand: 'gdrive', group: 'Google Workspace', connected: true, since: '21 minutes ago',
    desc: 'Google Drive is a cloud storage solution for uploading, sharing, and collaborating on files across devices, with seamless integration with Google Workspace apps.',
    knows: '10 recently changed files', knowAt: 'synced 10 minutes ago', account: 'websitebacklink10@gmail.com', synced: 'synced 21 minutes ago',
    stats: [['Files', '132'], ['Used today', '1'], ['Actions · 30d', '6'], ['Workflows', '2']],
    suggestions: ['Find the Q3 report in my Drive', 'Summarise my latest document', 'Upload a file to…', 'Share a file with…'],
    quick: ['Find the Q3 report in my Drive', 'Summarise my latest document', 'Upload a file to…', 'Share a file with…'],
    inbox: [], actions: [
      { t: 'Save a file to Drive', s: 'Upload a file the workflow made.', tag: 'Changes' },
      { t: 'Find files', s: 'Search your Drive.', tag: 'Read' },
      { t: 'Create folder', s: 'Create a new folder in your Drive.', tag: 'Changes' },
      { t: 'Share file', s: 'Share a file with a person or make it public.', tag: 'Changes' },
    ],
  },
  gdocs: {
    name: 'Google Docs', brand: 'gdocs', group: 'Google Workspace', connected: true, since: '21 minutes ago',
    desc: 'Google Docs is a cloud-based document editor that lets you create, edit, and collaborate on documents in real time.',
    knows: '8 documents, 2 shared this week', knowAt: 'synced 18 minutes ago', account: 'websitebacklink10@gmail.com', synced: 'synced 21 minutes ago',
    stats: [['Documents', '8'], ['Used today', '0'], ['Actions · 30d', '5'], ['Workflows', '1']],
    suggestions: ['Draft a document about…', 'Summarise my last document', 'Find a document called…', 'Share a doc with…'],
    quick: ['Draft a document about…', 'Summarise my last document', 'Find a document called…', 'Share a doc with…'],
    inbox: [], actions: [
      { t: 'Create document', s: 'Create a new Google Doc.', tag: 'Changes' },
      { t: 'Get document', s: 'Read the contents of a document.', tag: 'Read' },
      { t: 'Update document', s: 'Append or replace text in a document.', tag: 'Changes' },
      { t: 'List documents', s: 'List documents in your Drive.', tag: 'Read' },
    ],
  },
  gsheets: {
    name: 'Google Sheets', brand: 'gsheets', group: 'Google Workspace', connected: true, since: '20 minutes ago',
    desc: 'Google Sheets is a cloud spreadsheet tool for organising, analysing and collaborating on data in real time.',
    knows: '4 spreadsheets, 1 updated today', knowAt: 'synced 20 minutes ago', account: 'websitebacklink10@gmail.com', synced: 'synced 20 minutes ago',
    stats: [['Spreadsheets', '4'], ['Used today', '2'], ['Actions · 30d', '9'], ['Workflows', '1']],
    suggestions: ['Add a row to my tracker', 'Summarise my latest sheet', 'Create a spreadsheet for…', 'Chart my data'],
    quick: ['Add a row to my tracker', 'Summarise my latest sheet', 'Create a spreadsheet for…', 'Chart my data'],
    inbox: [], actions: [
      { t: 'Values update', s: 'Update values in a range of a spreadsheet.', tag: 'Changes' },
      { t: 'Create spreadsheet', s: 'Create a new Google Sheet.', tag: 'Changes' },
      { t: 'Get values', s: 'Read values from a range.', tag: 'Read' },
      { t: 'Append values', s: 'Append rows to a sheet.', tag: 'Changes' },
    ],
  },
  notion: {
    name: 'Notion', brand: 'notion', group: 'Productivity', connected: true, since: '18 minutes ago',
    desc: 'Notion is a workspace for notes, docs, wikis and project management, all in one place.',
    knows: '12 pages, 3 databases', knowAt: 'synced 18 minutes ago', account: '@me', synced: 'synced 18 minutes ago',
    stats: [['Pages', '12'], ['Used today', '1'], ['Actions · 30d', '3'], ['Workflows', '0']],
    suggestions: ['Add my meeting notes to Notion', 'Find a page about…', 'Create a page for…', 'Summarise my workspace'],
    quick: ['Add my meeting notes to Notion', 'Find a page about…', 'Create a page for…', 'Summarise my workspace'],
    inbox: [], actions: [
      { t: 'Create page', s: 'Create a new page in a database or workspace.', tag: 'Changes' },
      { t: 'Search', s: 'Search pages and databases.', tag: 'Read' },
      { t: 'Append block', s: 'Append content blocks to a page.', tag: 'Changes' },
    ],
  },
  youtube: {
    name: 'YouTube', brand: 'youtube', group: 'Social', connected: false, since: '',
    desc: 'YouTube is a video sharing platform where users watch, upload and comment on videos.',
    knows: '', knowAt: '', account: '', synced: '',
    stats: [], suggestions: [], quick: [], inbox: [], actions: [],
  },
  linkedin: {
    name: 'LinkedIn', brand: 'linkedin', group: 'Social', connected: true, since: '2 hours ago',
    desc: 'LinkedIn is a professional network for people to build their careers and connect with colleagues.',
    knows: '1 profile, 3 drafts', knowAt: 'synced 2 hours ago', account: '@me', synced: 'synced 2 hours ago',
    stats: [['Posts', '1'], ['Used today', '0'], ['Actions · 30d', '1'], ['Workflows', '0']],
    suggestions: ['Write a LinkedIn post about…', 'Who viewed my profile?', 'Summarise my feed', 'Post an update…'],
    quick: ['Write a LinkedIn post about…', 'Who viewed my profile?', 'Summarise my feed', 'Post an update…'],
    inbox: [], actions: [
      { t: 'Create post', s: 'Publish a post to your LinkedIn profile.', tag: 'Changes' },
      { t: 'Get profile', s: 'Read your LinkedIn profile.', tag: 'Read' },
    ],
  },
  twitter: {
    name: 'Twitter', brand: 'twitter', group: 'Social', connected: true, since: '2 hours ago',
    desc: 'Twitter (X) is a social network for short posts, news and real-time conversation.',
    knows: '3 recent posts', knowAt: 'synced 2 hours ago', account: '@handle', synced: 'synced 2 hours ago',
    stats: [['Posts', '3'], ['Used today', '1'], ['Actions · 30d', '2'], ['Workflows', '0']],
    suggestions: ['Write a thread about…', 'Summarise my timeline', 'Post an update…', 'Find trending topics'],
    quick: ['Write a thread about…', 'Summarise my timeline', 'Post an update…', 'Find trending topics'],
    inbox: [], actions: [
      { t: 'Create post', s: 'Post a tweet to your account.', tag: 'Changes' },
      { t: 'Search posts', s: 'Search recent posts.', tag: 'Read' },
    ],
  },
  facebook: {
    name: 'Facebook', brand: 'facebook', group: 'Social', connected: false, since: '',
    desc: 'Facebook is a social network for connecting with friends, communities and pages.',
    knows: '', knowAt: '', account: '', synced: '',
    stats: [], suggestions: [], quick: [], inbox: [], actions: [],
  },
  reddit: {
    name: 'Reddit', brand: 'reddit', group: 'Social', connected: false, since: '',
    desc: 'Reddit is a network of communities where people share and discuss content they love.',
    knows: '', knowAt: '', account: '', synced: '',
    stats: [], suggestions: [], quick: [], inbox: [], actions: [],
  },
};

/* Positions taken from the reference recording: the core, then its inner
   pentagon (voice / chat / memory / files / web), then the outer apps. */
const NET_NODES_RAW = [
  { id: 'reddit', name: 'Reddit', x: 41, y: 8, active: false },
  { id: 'gmail', name: 'Gmail', x: 59, y: 8, active: true, badge: 3 },
  { id: 'voice', name: 'Voice', x: 50, y: 24, active: true, badge: 16, kind: 'voice' },
  { id: 'gcal', name: 'Google Calendar', x: 74, y: 19, active: true, badge: 2 },
  { id: 'gdrive', name: 'Google Drive', x: 84, y: 39, active: true, badge: 1 },
  { id: 'gdocs', name: 'Google Docs', x: 84, y: 60, active: true, badge: 4 },
  { id: 'gsheets', name: 'Google Sheets', x: 75, y: 77, active: true, badge: 3 },
  { id: 'notion', name: 'Notion', x: 60, y: 89, active: true },
  { id: 'memory', name: 'Memory', x: 63, y: 69, active: true, badge: 16, kind: 'memory' },
  { id: 'files', name: 'Files', x: 38, y: 69, active: true, badge: 16, kind: 'files' },
  { id: 'instagram', name: 'Instagram', x: 26, y: 77, active: true, badge: 3 },
  { id: 'youtube', name: 'YouTube', x: 41, y: 89, active: false },
  { id: 'linkedin', name: 'LinkedIn', x: 17, y: 60, active: false },
  { id: 'twitter', name: 'Twitter', x: 17, y: 39, active: false },
  { id: 'facebook', name: 'Facebook', x: 25, y: 19, active: false },
  { id: 'web', name: 'Web', x: 31, y: 40, active: true, badge: 2, kind: 'web' },
  { id: 'chat', name: 'Chat', x: 70, y: 40, active: true, kind: 'chat' },
];

/* keep every node — including its label — inside the visible stage */
const NET_NODES = NET_NODES_RAW.map((n) => ({
  ...n,
  x: +(50 + (n.x - 50) * 0.97).toFixed(1),
  y: +(46 + (n.y - 46) * 0.74).toFixed(1),
}));

const ACTIVITY = [
  { b: 'gmail', t: 'Ran GMAIL_CREATE_EMAIL_DRAFT', m: 'Gmail' },
  { b: 'gmail', t: 'Looked up gmail actions', m: 'Gmail' },
  { b: 'gmail', t: 'Could not run GMAIL_CREATE_DRAFT', m: 'Gmail', warn: true },
  { b: 'gsheets', t: 'Ran GOOGLESHEETS_VALUES_UPDATE', m: 'Google Sheets' },
  { b: 'gsheets', t: 'Checked how to use GOOGLESHEETS_VALUES…', m: 'Google Sheets' },
  { b: 'gsheets', t: 'Could not run GOOGLESHEETS_VALUES_UPDATE', m: 'Google Sheets', warn: true },
  { b: 'gsheets', t: 'Ran GOOGLESHEETS_CREATE_GOOGLE_SHEET', m: 'Google Sheets' },
  { b: 'gsheets', t: 'Looked up googlesheets actions', m: 'Google Sheets' },
  { b: 'gsheets', t: 'Could not run GOOGLESHEETS_CREATE_SPREADSHEET', m: 'Google Sheets', warn: true },
  { b: 'gdocs', t: 'Ran GOOGLEDOCS_CREATE_DOCUMENT', m: 'Google Docs' },
  { b: 'gdocs', t: 'Checked how to use GOOGLEDOCS_CREATE_DOCUMENT', m: 'Google Docs' },
  { b: 'gdocs', t: 'Could not run GOOGLEDOCS_CREATE_DOCUMENT', m: 'Google Docs', warn: true },
  { b: 'gcal', t: 'Ran GOOGLECALENDAR_CREATE_EVENT', m: 'Google Calendar' },
  { b: 'gdrive', t: 'Ran GOOGLEDRIVE_FIND_FILE', m: 'Google Drive' },
  { b: 'memory', t: 'Saved a memory about your preferences', m: 'Memory' },
  { b: 'files', t: 'Checked your files', m: 'Files' },
  { b: 'instagram', t: 'Publisher finished: Post to Instagram', m: 'Instagram', spark: true },
  { b: 'instagram', t: 'Ran INSTAGRAM_POST_IG_USER_MEDIA', m: 'Instagram' },
  { b: 'gsheets', t: 'Could not run GOOGLESHEETS_VALUES_UPDATE', m: 'Google Sheets', warn: true },
];

const TEMPLATES = [
  { title: 'Instagram post from your photo', s: 'Restyles one of your photos, writes the caption and hashtags, then posts it to Instagram once you approve.', app: 'instagram', steps: 3, approval: 'Ask before publishing', flow: ['doc', 'image', 'pen', 'send'] },
  { title: 'Instagram post with an AI image', s: 'Generates an on-brand image from your idea, writes the caption, and posts it to Instagram after your approval.', app: 'instagram', steps: 3, approval: 'Ask before publishing', flow: ['doc', 'image', 'pen', 'send'] },
  { title: "LinkedIn post from this week's news", s: 'Researches the latest news in your field and turns it into a thoughtful LinkedIn post, published after your approval.', app: 'linkedin', steps: 3, approval: 'Ask before publishing', flow: ['doc', 'search', 'pen', 'send'] },
  { title: 'Launch announcement on LinkedIn and X', s: 'Creates a launch banner, writes a LinkedIn post and an X post, and publishes each after you approve it.', app: 'linkedin', steps: 4, approval: 'Ask before publishing', flow: ['doc', 'image', 'pen', 'send', 'send'] },
  { title: 'X thread from an article', s: 'Reads an article or blog post and turns it into a punchy X thread, posted after your approval.', app: 'twitter', steps: 3, approval: 'Ask before publishing', flow: ['doc', 'search', 'pen', 'send'] },
  { title: 'One idea, every platform', s: 'Turns one idea into an image plus tailored posts for Instagram, LinkedIn and X, each published after your approval.', app: 'instagram', steps: 5, approval: 'Ask before publishing', flow: ['doc', 'image', 'pen', 'send', 'send', 'send'] },
  { title: 'Blog article with cover image', s: 'Researches a topic, writes a well-structured article and creates a cover image.', app: 'gdocs', steps: 3, approval: 'Ask before publishing', flow: ['doc', 'search', 'pen', 'image'] },
  { title: 'YouTube video summary', s: "Watches a YouTube video's page and transcript and writes a summary you can save.", app: 'youtube', steps: 3, approval: 'Ask before publishing', flow: ['doc', 'search', 'pen'] },
  { title: 'News digest to your inbox', s: 'Researches the latest news on any topic and emails you a digest every morning.', app: 'gmail', steps: 3, approval: 'Fully automatic', flow: ['doc', 'search', 'pen', 'send'] },
];

const FILES = [
  { n: 'Q3 growth report.pdf', t: 'PDF', size: '2.4 MB', when: 'Today, 09:12', tag: 'Indexed' },
  { n: 'Brand guidelines v4.fig', t: 'FIG', size: '18.2 MB', when: 'Yesterday, 16:40', tag: 'Indexed' },
  { n: 'Instagram carousel — launch.zip', t: 'ZIP', size: '36.7 MB', when: 'Yesterday, 11:05', tag: 'Indexed' },
  { n: 'Meeting notes — 24 Nov.md', t: 'MD', size: '12 KB', when: '24 Nov, 18:22', tag: 'Indexed' },
  { n: 'voice-sample.wav', t: 'WAV', size: '4.1 MB', when: '22 Nov, 10:02', tag: 'Processing' },
  { n: 'customers-export.csv', t: 'CSV', size: '820 KB', when: '19 Nov, 14:37', tag: 'Indexed' },
];

const state = {
  user: { name: 'You', email: '', initial: 'J' },
  history: [
    { t: "Hi AAZHI, thanks for being he…", w: '2 minutes ago', q: 'Hi AAZHI, thanks for being here. I just want to know that…' },
    { t: 'Hadi.', w: '8 minutes ago', q: 'Hadi.' },
  ],
  activityOpen: true,
  activity: [...ACTIVITY],
  connections: { browse: true, apps: true, confirm: true },
  wfTab: 'yours',
  approvals: 'publish',
  detailTab: 'overview',
  talk: [
    { who: 'jarvis', text: "Morning. I'm AAZHI — your assistant across voice, chat and every app you connect. What are we getting done today?" },
    { who: 'user', text: 'Hey AAZHI, thanks for being here. I just want to know that…' },
    { who: 'jarvis', text: "I'm here, and I can see your workspace: 6 apps connected, 5 agents ready and nothing waiting on your approval. Ask me anything — or tap the orb and just talk." },
  ],
  ask: {},
  files: [...FILES],
  netMessages: [],
  workflows: [],
  conversationId: null,
  backendOnline: false,
  connectionStatus: {},
  assistantName: 'AAZHI',
  assistantModel: 'gemini-3.6-flash',
  assistantVoice: 'echo',
  assistantInstructions: 'Be concise. Show your work when using tools. Ask before sending or posting anything.',
  authConfigs: [],
  authApps: [],
  authSetupApp: 'gmail',
  authSetupMode: 'managed',
  builder: {
    name: 'Untitled workflow',
    approval: 'publish',
    selected: 'step-2',
    steps: [
      { id: 'step-1', app: 'gcal', name: 'Google Calendar', action: 'GOOGLECALENDAR_EVENTS_LIST', params: {} },
      { id: 'step-2', app: 'gdrive', name: 'Google Drive', action: 'GOOGLEDRIVE_FIND_FILE', params: {} },
    ],
  },
};

function applyAuthUser() {
  const u = backend.currentUser();
  if (!u) return;
  state.user.email = u.email || state.user.email;
  const meta = u.user_metadata || {};
  const name = meta.full_name || meta.name || (u.email ? u.email.split('@')[0] : '');
  if (name) state.user.name = String(name);
  state.user.initial = (state.user.name[0] || 'J').toUpperCase();
}

/* ----------------------------------------------------------------- helpers */
function toast(text, ok = true) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<span class="dot" style="${ok ? '' : 'background:#ff5b7f;box-shadow:none'}"></span>${esc(text)}`;
  $('#toasts').appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

function timeNow() {
  const d = new Date();
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function relativeTime(value) {
  if (!value || typeof value !== 'string' || !value.includes('T')) return value || 'just now';
  const diff = Date.now() - new Date(value).getTime();
  if (!isFinite(diff) || diff < 0) return 'just now';
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return m + ' minute' + (m === 1 ? '' : 's') + ' ago';
  const h = Math.floor(m / 60);
  if (h < 24) return h + ' hour' + (h === 1 ? '' : 's') + ' ago';
  return Math.floor(h / 24) + ' day' + (Math.floor(h / 24) === 1 ? '' : 's') + ' ago';
}

function route() {
  const raw = location.hash.replace(/^#\/?/, '');
  const parts = raw.split('/').filter(Boolean);
  if (!parts.length) return { name: 'home' };
  if (parts[0] === 'connections' && parts[1]) return { name: 'app', app: parts[1] };
  return { name: parts[0] };
}

/* ----------------------------------------------------------------- backend */
const TOOL_META = {
  send_email: ['GMAIL_SEND_EMAIL', 'gmail', 'Gmail'],
  create_calendar_event: ['GOOGLECALENDAR_CREATE_EVENT', 'gcal', 'Google Calendar'],
  create_notion_page: ['NOTION_CREATE_PAGE', 'notion', 'Notion'],
  cloud_browser_research: ['CLOUD_BROWSER_RESEARCH', 'web', 'Browserbase'],
  execute_workflow: ['EXECUTE_WORKFLOW', 'workflows', 'Workflow'],
  list_emails: ['GMAIL_FETCH_EMAILS', 'gmail', 'Gmail'],
  list_calendar_events: ['GOOGLECALENDAR_EVENTS_LIST', 'gcal', 'Google Calendar'],
  search_drive: ['GOOGLEDRIVE_FIND_FILE', 'gdrive', 'Google Drive'],
};

function pushToolActivity(tool) {
  const meta = TOOL_META[tool?.name] || [String(tool?.name || 'TOOL').toUpperCase(), 'web', 'AAZHI'];
  const failed = tool?.output?.success === false || !!tool?.output?.requiresConnection || !!tool?.output?.requiresAuthConfig;
  const a = {
    b: meta[1],
    t: `${failed ? 'Could not run' : 'Ran'} ${meta[0]}`,
    m: meta[2],
    warn: failed,
  };
  state.activity.unshift(a);

  // Show the live path: core → app for the request, app → core for the result.
  const node = TOOL_NODE[tool?.name] || (meta[1] in APPS ? meta[1] : 'chat');
  const label = failed ? `${meta[2]} unavailable` : `Reading ${meta[2]}…`;
  netFlow(node, 'out', label);
  flowTimer = setTimeout(() => {
    netFlow(node, 'in', failed ? 'Could not complete' : `${meta[2]} → core`);
    setCurrent(failed ? 'Could not complete' : `${meta[2]} → core`, 2200);
  }, 850);

  const list = voiceEl('act-list');
  if (list) {
    list.insertAdjacentHTML('afterbegin', `<div class="act ${a.warn ? 'warn' : ''}"><span class="ic">${brand(APPS[a.b]?.brand || 'web')}</span><div class="txt">${esc(a.t)}<span class="m ${a.warn ? 'warn' : ''}">${esc(a.m)}</span></div></div>`);
  }
}

function profileForBackend() {
  return {
    system_instructions:
      `You are ${String(state.assistantName || 'AAZHI')}, a precise, calm personal assistant. ` +
      `The user's preferences: ${state.assistantInstructions}. ` +
      `Address the user as "Sir" occasionally, never every sentence. ` +
      `Keep answers conversational and concise (2-4 sentences) because they are often spoken aloud. ` +
      `Six apps appear connected in the interface, but trust tool results: if a tool says an app is not connected, say so plainly and give the user the next step. ` +
      `You have Gmail, Calendar, Drive, Notion, Browserbase web research and workflow tools. Use them when the user asks about real data. ` +
      `Never claim an action succeeded when a tool reported failure. When you cannot access live data, be honest and offer what you can do.`,
    assistant_name: 'AAZHI',
    assistant_voice: 'echo',
  };
}

function messagesFrom(list = []) {
  return list
    .filter((m) => (m.who === 'user' || m.who === 'jarvis') && m.text)
    .slice(-10)
    .map((m) => ({ role: m.who === 'user' ? 'user' : 'model', content: String(m.text) }));
}

async function askBackend(text, history = []) {
  const res = await backend.ask([...messagesFrom(history), { role: 'user', content: String(text) }], profileForBackend(), state.conversationId);
  if (res.ok && res.data?.content) {
    state.backendOnline = true;
    if (res.data.conversationId) state.conversationId = res.data.conversationId;
    (res.data.executedTools || []).forEach(pushToolActivity);
    return {
      text: res.data.content,
      executedTools: res.data.executedTools || [],
      provider: res.data.provider || 'gemini',
      error: null,
    };
  }
  return { text: netReply(text), executedTools: [], provider: 'local', error: res.error || 'Backend unavailable' };
}

function guessNode(text) {
  const t = String(text || '').toLowerCase();
  if (/email|gmail|inbox|unread|mail/.test(t)) return 'gmail';
  if (/calendar|meeting|schedule|event|appointment/.test(t)) return 'gcal';
  if (/drive|file|document|sheet|pdf/.test(t)) return 'gdrive';
  if (/http|website|browse|research|summar|scrape/.test(t)) return 'web';
  if (/notion/.test(t)) return 'notion';
  if (/voice|speak|talk/.test(t)) return 'voice';
  return 'chat';
}

let flowTimer = null;
function setCurrent(label, hold = false) {
  if (flowTimer && !hold) { clearTimeout(flowTimer); flowTimer = null; }
  if (hold) flowTimer = setTimeout(() => setCurrent('Core idle'), hold);
  const el = $('#net-current .txt');
  if (el) el.textContent = label || 'Core idle';
  $('#net-current')?.classList.toggle('busy', !!label && label !== 'Core idle');
}

/** Animate the wire that represents what AAZHI is doing right now. */
function netFlow(node, dir = 'out', label) {
  if (label) setCurrent(label);
  if (!net) return;
  const idx = typeof node === 'number' ? node : NET_NODES.findIndex((n) => n.id === node);
  if (idx >= 0) net.activity(idx, dir);
}

function toggleFocus(force) {
  const stage = $('#net-stage');
  if (!stage) return;
  const on = typeof force === 'boolean' ? force : !stage.classList.contains('focus');
  stage.classList.toggle('focus', on);
  document.body.classList.toggle('focus-mode', on);
  const label = $('#focus-btn .lbl');
  if (label) label.textContent = on ? 'EXIT' : 'LIVE';
  net?.setFocus?.(on);
  setCurrent(on ? 'Core focused' : 'Core idle');
}

const TOOL_NODE = {
  list_emails: 'gmail', send_email: 'gmail',
  list_calendar_events: 'gcal', create_calendar_event: 'gcal',
  search_drive: 'gdrive', create_notion_page: 'notion',
  cloud_browser_research: 'web', execute_workflow: 'chat',
};

const stateTimers = {};
function statePayload(section) {
  if (section === 'conversations') return state.history;
  if (section === 'files') return state.files;
  if (section === 'workflows') return state.workflows;
  if (section === 'connections') {
    return Object.entries(APPS)
      .filter(([k]) => APP_KEYS.includes(k))
      .map(([k, a]) => ({ app_id: k, app_name: a.name, status: a.connected ? 'connected' : 'disconnected', connected_account: a.account || null }));
  }
  if (section === 'profile') return {
    name: state.user.name,
    email: state.user.email,
    assistantName: state.assistantName,
    voice: state.assistantVoice,
    model: state.assistantModel,
    instructions: state.assistantInstructions,
  };
  return [];
}

function saveStateLater(section) {
  clearTimeout(stateTimers[section]);
  stateTimers[section] = setTimeout(async () => {
    const res = await backend.saveState(section, statePayload(section));
    if (res.ok) state.backendOnline = true;
  }, 700);
}

async function hydrateFromBackend() {
  if (!backend.isSignedIn()) return;
  const res = await backend.loadState();
  if (!res.ok || !res.data?.persisted) return;
  state.backendOnline = true;
  const d = res.data.data || {};
  if (Array.isArray(d.conversations) && d.conversations.length) {
    state.history = d.conversations.slice(0, 12).map((h) => ({ ...h, w: relativeTime(h.w) }));
  }
  if (Array.isArray(d.files)) state.files = d.files;
  if (Array.isArray(d.workflows)) state.workflows = d.workflows;
  if (Array.isArray(d.connections) && d.connections.length) {
    d.connections.forEach((c) => {
      if (APPS[c.app_id]) APPS[c.app_id].connected = c.status === 'connected';
    });
  }
  const profile = Array.isArray(d.profile) ? d.profile[0] : d.profile;
  if (profile?.name && profile.name !== 'theblockchaincoders') state.user.name = profile.name;
  if (profile?.assistantName && !/^jarvis$/i.test(profile.assistantName)) state.assistantName = profile.assistantName;
  if (profile?.model) state.assistantModel = profile.model;
  if (profile?.voice) state.assistantVoice = profile.voice;
  if (profile?.instructions) state.assistantInstructions = profile.instructions;
  render();

  const files = await backend.loadFiles();
  if (files.ok && Array.isArray(files.data?.files)) {
    state.files = files.data.files;
    render();
  }

  const wf = await backend.loadWorkflows();
  if (wf.ok && wf.data?.persisted && Array.isArray(wf.data?.workflows)) {
    state.workflows = wf.data.workflows;
    render();
  }
}

const APP_KEYS = ['gmail', 'gcal', 'gdrive', 'gdocs', 'gsheets', 'notion', 'instagram', 'linkedin', 'twitter', 'youtube', 'facebook', 'reddit'];

function nodeIcon(n) {
  if (n.kind === 'voice') return brand('voice');
  if (n.kind === 'memory') return brand('memory');
  if (n.kind === 'files') return brand('files');
  if (n.kind === 'web') return brand('web');
  if (n.kind === 'chat') return brand('chat');
  return brand(APPS[n.id]?.brand || 'web');
}

/* ------------------------------------------------------------------- shell */
function shellHTML(active, crumb, body) {
  const navItems = [
    ['network', 'Network'], ['dashboard', 'Dashboard'], ['talk', 'Talk'], ['workflows', 'Workflows'],
    ['files', 'Files'], ['connections', 'Connections'], ['assistant', 'Assistant'], ['account', 'Account'],
  ];
  return `
  <div class="app">
    <aside class="sidebar" id="sidebar">
      <div class="brand">
        <span class="logo">${logoMark(29)}</span>
        <span class="name">AAZHI</span>
      </div>
      <button class="new-conv" data-act="new-conv">${ico('plus')} NEW CONVERSATION</button>
      <nav class="nav">
        ${navItems.map(([k, l]) => `
          <a class="nav-item ${active === k ? 'active' : ''}" href="#/${k}">${ico(k)}<span>${l}</span></a>
        `).join('')}
      </nav>
      <div class="history">
        <h6>History</h6>
        ${state.history.map((h) => `
          <a class="hist-item" href="#/talk" data-act="open-hist" data-q="${esc(h.q)}">
            <span class="t">${esc(h.t)}</span><span class="w">${esc(h.w)}</span>
          </a>`).join('')}
      </div>
      <div class="user">
        <div class="avatar">${state.user.initial}</div>
        <div class="meta">
          <div class="name">${esc(state.user.name)}</div>
          <div class="mail">${esc(state.user.email)}</div>
        </div>
        <button class="chev" data-act="signout" aria-label="Sign out" title="Sign out">${ico('logout')}</button>
      </div>
    </aside>
    <div class="main">
      <header class="topbar">
        <button class="burger" data-act="menu" aria-label="Menu">${ico('menu')}</button>
        <div class="crumb">${crumb}</div>
        <div class="right">
          ${active === 'dashboard' ? `
          <div class="ticker" data-act="go-workflows" title="Open the builder">
            <span class="ic">${state.user.initial}</span>
            <span class="txt">Build a Multi-Language AI Voice Calling Agent for Local Busine…</span>
            <span class="live">LIVE</span>
            <span class="prog"></span>
          </div>` : ''}
        </div>
      </header>
      <div class="page${active === 'dashboard' ? ' page-dashboard' : ''}" id="page">${body}</div>
    </div>
  </div>
  <div class="scrim" id="scrim" data-act="menu"></div>`;
}

function logoMark(size = 29) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true">
    <defs>
      <radialGradient id="lg1" cx="35%" cy="30%" r="80%">
        <stop offset="0" stop-color="#ff8fa8"/><stop offset=".55" stop-color="#e11d48"/><stop offset="1" stop-color="#2a0618"/>
      </radialGradient>
      <radialGradient id="lg2" cx="30%" cy="25%" r="80%">
        <stop offset="0" stop-color="#bfe4ff"/><stop offset=".6" stop-color="#3b82f6"/><stop offset="1" stop-color="#1e3a8a"/>
      </radialGradient>
    </defs>
    <rect width="32" height="32" rx="16" fill="#050a18"/>
    <circle cx="16" cy="16" r="8.4" fill="none" stroke="url(#lg2)" stroke-width="1.6" opacity=".95"/>
    <circle cx="16" cy="16" r="5.6" fill="url(#lg1)"/>
    <g stroke="#4aa8ff" stroke-width=".9" opacity=".9">
      <ellipse cx="16" cy="16" rx="11.2" ry="4.4" transform="rotate(-24 16 16)" fill="none"/>
      <ellipse cx="16" cy="16" rx="10.6" ry="3.9" transform="rotate(38 16 16)" fill="none"/>
    </g>
    <circle cx="24.5" cy="8" r="1.1" fill="#ff5b7f"/>
    <circle cx="7.5" cy="23" r=".9" fill="#60a5fa" opacity=".9"/>
  </svg>`;
}

/* ------------------------------------------------------------- home / auth */
function viewHome() {
  return `
  <div class="landing">
    <div class="landing-nav">
      <div class="brand"><span class="logo">${logoMark(26)}</span><span class="name">AAZHI</span></div>
      <div class="links">
        <a href="#/home">Features</a><a href="#/home">Agents</a><a href="#/home">Workflows</a>
        <a href="#/home">How it works</a><a href="#/home">Security</a><a href="#/home">FAQ</a>
      </div>
      <div class="right">
        <span class="who">Personal AI assistant</span>
        <a class="btn pink" href="#/signin" style="height:32px;font-size:10.5px;letter-spacing:.1em;font-weight:700">OPEN AAZHI ${ico('arrow')}</a>
      </div>
    </div>

    <div class="landing-body">
      <section class="hero">
        <div>
          <h1>Your AI assistant,<em>that gets work done</em></h1>
          <p>Talk naturally in real time, browse the web, work with your files and apps, and hand off whole workflows.</p>
          <div class="cta">
            <a class="btn pink big" href="#/signin">Open AAZHI ${ico('arrow')}</a>
            <a class="link" href="#/home">See what it does ${ico('chev')}</a>
          </div>
          <div class="chips">
            <span>Voice</span><span>Web</span><span>Files</span><span>Apps</span><span>Workflows</span>
          </div>
        </div>
        <div class="orb-card" id="orb-card">
          <canvas id="orb-canvas"></canvas>
          <div class="hero-nodes">
            <span class="hn" style="left:13%;top:24%">${brand('youtube')}</span>
            <span class="hn" style="left:31%;top:11%">${brand('gmail')}</span>
            <span class="hn" style="left:74%;top:12%">${brand('chat')}</span>
            <span class="hn" style="left:85%;top:40%">${brand('notion')}</span>
            <span class="hn" style="left:19%;top:58%">${brand('memory')}</span>
            <span class="hn" style="left:64%;top:66%">${brand('files')}</span>
          </div>
          <div class="hero-approve">
            <span class="ic">${brand('instagram')}</span>
            <div>
              <div class="t">Post to Instagram</div>
              <div class="s"><i></i>Waiting for your approval</div>
            </div>
          </div>
          <div class="cap"><span class="d"></span>AAZHI is listening · 12 of 17 links active</div>
        </div>
      </section>

      <section class="apps-strip">
        <div class="lbl">WORKS WITH THE APPS YOU ALREADY USE</div>
        <div class="row">
          ${['gmail', 'gcal', 'gdrive', 'gdocs', 'gsheets', 'notion', 'youtube', 'instagram', 'linkedin', 'twitter', 'facebook', 'reddit']
            .map((k) => `<span class="a">${brand(APPS[k].brand)}${esc(APPS[k].name)}</span>`).join('')}
        </div>
      </section>

      <section class="features">
        <div class="lbl">FEATURES</div>
        <h2>Everything you’d hand to a great assistant, <em>in one place</em></h2>
        <p>Talk or type, in the same conversation. AAZHI remembers what you said, uses the web and your apps when it needs them, and shows its work as it goes.</p>
        <div class="feature-grid">
          ${[
            ['mic', 'Real-time voice', 'Natural, low-latency conversation. Interrupt, ask follow-ups, switch tasks.'],
            ['globe', 'Live web browsing', 'Searches, opens and reads pages in a cloud browser you can watch.'],
            ['apps', 'Your apps, connected', 'Gmail, Calendar, Drive, Docs, Sheets, Notion and your social accounts.'],
            ['workflows', 'Workflows', 'Hand off a whole job. Agents plan it, run it, and ask before anything ships.'],
            ['brain', 'Memory', 'Remembers preferences, people and projects across conversations.'],
            ['lock', 'Your approval first', 'Reads freely. Sends, posts and deletes only after you confirm.'],
          ].map(([i, t, s]) => `<div class="card feature"><div class="ic">${ico(i)}</div><div class="t">${t}</div><div class="s">${s}</div></div>`).join('')}
        </div>
      </section>

      <section class="how">
        <div class="lbl">HOW IT WORKS</div>
        <h2>Say it once. <em>It gets handled.</em></h2>
        <div class="how-grid">
          ${[
            ['01', 'Connect what you use', 'Gmail, Calendar, Drive, Docs, Sheets, Notion and your social accounts — connected in a couple of taps.'],
            ['02', 'Ask in voice or text', 'One conversation, both modes. AAZHI listens, asks follow-ups and remembers what matters.'],
            ['03', 'Approve what leaves', 'AAZHI reads freely. Sending, posting and deleting wait for your yes.'],
          ].map(([n, t, s]) => `<div class="card how-step"><span class="n">${n}</span><div class="t">${t}</div><div class="s">${s}</div></div>`).join('')}
        </div>
      </section>

      <section class="faq">
        <div class="faq-left">
          <div class="lbl">FAQ</div>
          <h2>Questions,<br/>answered</h2>
          <p>Anything else? Ask AAZHI. It’s good at this.</p>
        </div>
        <div class="faq-list">
          ${[
            'What can AAZHI actually do?',
            'Do I have to connect my apps?',
            'Will it post or send anything without asking?',
            'Can I use voice and text in the same conversation?',
            'Which files can AAZHI read?',
            'Do I need to know how to build workflows?',
            'Can I change a workflow after it starts?',
          ].map((q) => `
            <details class="faq-item">
              <summary>${q}${ico('chev')}</summary>
              <div class="a">AAZHI can read, search and act across the apps you connect, browse the web, read your files and run whole workflows — always asking before anything leaves your account.</div>
            </details>`).join('')}
        </div>
      </section>

      <footer class="landing-foot">
        <div class="foot-top">
          <div class="brand"><span class="logo">${logoMark(30)}</span><span class="name">AAZHI</span></div>
          <div class="foot-cols">
            <div><h6>Product</h6><a href="#/home">Features</a><a href="#/home">Agents</a><a href="#/home">Workflows</a></div>
            <div><h6>Company</h6><a href="#/home">About</a><a href="#/home">Security</a><a href="#/home">Contact</a></div>
            <div><h6>Get started</h6><a href="#/signin">Sign in</a><a href="#/network">Open AAZHI</a><a href="#/home">Docs</a></div>
          </div>
        </div>
        <div class="foot-bot">
          <span>© 2026 AAZHI. Your assistant, always on call.</span>
          <span>Privacy · Terms · Status</span>
        </div>
      </footer>
    </div>
  </div>`;
}

function viewSignIn() {
  return `
  <div class="landing">
    <div class="landing-nav">
      <div class="brand"><span class="logo">${logoMark(26)}</span><span class="name">AAZHI</span></div>
      <div class="right"><span class="who">Personal AI assistant</span></div>
    </div>
    <div class="landing-body">
      <section class="signin-hero">
        <div>
          <h1>Your AI assistant,<em>always on call</em></h1>
          <p>Talk naturally in real time, browse the web, work with your files and apps, and hand off whole workflows.</p>
          <div class="chips">
            <span>Voice</span><span>Web</span><span>Files</span><span>Apps</span><span>Workflows</span>
          </div>
          <div class="orb-card" id="orb-card" style="max-width:430px;margin-top:30px">
            <canvas id="orb-canvas"></canvas>
          </div>
        </div>
        <form class="signin" id="signin-form" autocomplete="off">
          <h2>Welcome back</h2>
          <div class="s">Sign in to continue to AAZHI.</div>
          <div class="field"><label for="signin-email">Email</label><input id="signin-email" type="email" placeholder="you@example.com" autocomplete="username" required /></div>
          <div class="field"><label for="signin-password">Password</label><input id="signin-password" type="password" placeholder="••••••••" autocomplete="current-password" required /></div>
          <div class="s" id="signin-status" style="min-height:16px;color:#ff8fa8"></div>
          <div class="row" style="gap:8px">
            <button class="btn pink" type="submit" data-mode="signin">Sign in</button>
            <button class="btn ghost" type="button" id="signup-btn">Create account</button>
          </div>
          <div class="foot">Your data stays behind Supabase authentication.</div>
        </form>
      </section>
    </div>
  </div>`;
}

/* ---------------------------------------------------------------- network */
function viewNetwork() {
  const active = NET_NODES.filter((n) => n.active).length;
  return `
  <div class="net-wrap ${state.activityOpen ? '' : 'activity-off'}" id="net-wrap">
    <div class="net-stage" id="net-stage">
      <canvas id="net-canvas"></canvas>
      <div class="net-topline">
        <div class="mono">Neural network</div>
        <div class="sub">${active} of ${NET_NODES.length} links active</div>
        <div class="net-current" id="net-current"><i></i><span class="txt">Core idle</span></div>
      </div>
      <div class="net-actions">
        <button class="net-pill" id="focus-btn" data-act="focus-mode" title="Focus on the core (Esc to exit)"><span class="live"></span><span class="lbl">LIVE</span></button>
        <button class="net-pill" data-act="toggle-activity">
          ${ico('list')}<span class="lbl" style="letter-spacing:.02em;font-size:11px">${state.activityOpen ? 'Hide activity' : 'Activity'}</span>
        </button>
      </div>

      <div class="net-nodes" id="net-nodes">
        ${NET_NODES.map((n, i) => `
          <button class="net-node ${n.active ? '' : 'off'}" data-node="${i}" style="left:${n.x}%;top:${n.y}%">
            <span class="tile">${nodeIcon(n)}${n.badge ? `<span class="badge">${n.badge}</span>` : ''}</span>
            <span class="lbl">${esc(n.name)}</span>
          </button>`).join('')}
      </div>

      <div class="wf-float" id="wf-float" style="display:none">
        <div class="head">
          <div class="ic">${ico('workflows')}</div>
          <div>
            <div class="ttl">Summarise and Save Blockchain Coders</div>
            <div class="steps">3 of 3 steps</div>
          </div>
          <div class="state"><span class="dot"></span>COMPLETED</div>
        </div>
        <div class="bar"><i></i></div>
        <div class="tools">
          <span class="t">${ico('eye')}</span><span class="t">${ico('copy')}</span><span class="t">${ico('send')}</span>
          <span class="done">Finished <a href="#/workflows">Open ${ico('upRight')}</a></span>
        </div>
      </div>

      <div class="chat-float" id="net-chat" style="display:none">
        <div class="thread" id="net-thread"></div>
      </div>

      <div class="net-transcript" id="net-transcript">
        <div class="you" id="voice-you">You: <b>…</b></div>
        <p id="voice-reply">Tap the orb and start talking — I’ll answer out loud.</p>
        <div class="voice-wave" id="voice-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
      </div>

      <div class="net-bottom">
        <div class="net-hint" id="net-hint">Tap AAZHI to talk, or type a task below</div>
        <div class="voice-pill" id="voice-pill">
          <span id="voice-status">Listening…</span>
          <button type="button" id="voice-mute" data-act="voice-mute" aria-label="Mute">${ico('mic')}</button>
          <button type="button" data-act="voice-off" aria-label="End voice">${ico('mute')}</button>
        </div>
        <form class="net-composer" id="net-composer">
          <span class="attach">${ico('attach')}</span>
          <input id="net-input" placeholder="Ask AAZHI or assign a task…" autocomplete="off" />
          <button class="net-mic" type="button" data-act="live-start" aria-label="Talk to AAZHI" title="Talk to AAZHI">${ico('mic')}</button>
          <button class="net-send" type="submit" aria-label="Send">${ico('up')}</button>
        </form>
      </div>
    </div>

    <aside class="activity" id="activity">
      <h3>Live activity</h3>
      <div class="sub">Every action AAZHI takes, as it happens.</div>
      <div class="act-list" id="act-list">
        ${state.activity.map((a) => `
          <div class="act ${a.warn ? 'warn' : ''}">
            <span class="ic">${a.spark ? `<span style="color:#ff4d7d">${ico('sparkle')}</span>` : brand(APPS[a.b]?.brand || 'web')}</span>
            <div class="txt">${esc(a.t)}<span class="m ${a.warn ? 'warn' : ''}">${esc(a.m)}</span></div>
          </div>`).join('')}
      </div>
    </aside>
  </div>`;
}

/* --------------------------------------------------------------- dashboard */
function viewDashboard() {
  const bars = [3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 96];
  const days = ['S', 'S', 'M', 'T', 'W', 'T', 'F', 'S', 'S', 'M', 'T', 'W', 'T', 'F'];
  return `
  <div class="banner" data-act="go-network">
    <div>
      <div class="t">Neural network</div>
      <div class="s">See AAZHI, its agents and your connected apps working live.</div>
    </div>
    <span class="arrow">${ico('arrow')}</span>
  </div>

  <div class="card stats">
    ${[['Conversations', '1'], ['Messages', '16'], ['Spoken', '16'], ['Voice share', '100<small>%</small>']].map(([k, v]) => `
      <div class="stat"><div class="label">${k}</div><div class="v">${v}</div></div>`).join('')}
  </div>

  <div class="dash-grid">
    <div class="card panel-pad">
      <div class="panel-head">
        <div>
          <div class="t">Activity</div>
          <div class="s">Messages per day, last 14 days (UTC)</div>
        </div>
      </div>
      <div class="chart">
        <div class="plot">
          <div class="axis"></div>
          <div class="bars">
            ${bars.map((b) => `
              <div class="col">
                <div class="bar ${b > 60 ? 'pink' : ''}" style="height:${b ? Math.round(b * 1.62) : 0}px"></div>
              </div>`).join('')}
          </div>
        </div>
        <div class="xaxis">${days.map((d) => `<span>${d}</span>`).join('')}</div>
      </div>
      <div class="legend"><span><i class="pink"></i>Voice</span><span><i></i>Text</span></div>
    </div>

    <div class="card panel-pad">
      <div class="panel-head"><div class="t">Assistant</div></div>
      <div style="margin-top:10px">
        <div class="kv"><span class="k">Name</span><span class="v">AAZHI</span></div>
        <div class="kv"><span class="k">Voice</span><span class="v">Echo</span></div>
        <div class="kv"><span class="k">Model</span><span class="v"><span class="mono">gpt-realtime</span></span></div>
        <div class="kv"><span class="k">Starts in</span><span class="v">Voice</span></div>
      </div>
      <a class="btn" href="#/assistant" style="width:100%;margin-top:16px">Customize</a>
    </div>
  </div>

  <div class="recent">
    <div class="head"><span class="t">Recent conversations</span><a href="#/talk">New ${ico('arrow')}</a></div>
    ${state.history.slice(0, 2).map((h) => `
      <a class="card row" href="#/talk" data-act="open-hist" data-q="${esc(h.q)}">
        <span>${esc(h.q.slice(0, 76))}${h.q.length > 76 ? '…' : ''}</span>
        <span class="when">${esc(h.w)}</span>
      </a>`).join('')}
  </div>`;
}

/* -------------------------------------------------------------------- talk */
function viewTalk() {
  return `
  <div class="talk">
    <div class="thread" id="talk-thread">
      ${state.talk.map((m) => messageHTML(m)).join('')}
    </div>
    <div class="composer-wrap">
      <form class="composer" id="talk-composer">
        <div class="tools">
          <button class="tool" type="button" data-act="go-files" aria-label="Open files" title="Open files">${ico('attach')}</button>
        </div>
        <textarea id="talk-input" rows="1" placeholder="Ask AAZHI anything, or assign a task…"></textarea>
        <button class="tool" type="button" data-act="live-start" aria-label="Talk to AAZHI">${ico('mic')}</button>
        <button class="send" type="submit" aria-label="Send">${ico('up')}</button>
      </form>
    </div>
  </div>`;
}

function messageHTML(m) {
  if (m.who === 'user') {
    return `<div class="msg-row user"><div class="bubble">${esc(m.text)}</div></div>`;
  }
  return `<div class="msg-row jarvis">
    <div class="bubble">
      <div class="who"><span class="mini">${logoMark(20)}</span>AAZHI</div>
      ${esc(m.text)}
      ${m.tool ? `<div class="toolcard"><span class="ic">${ico('sparkle')}</span><div><b>${esc(m.tool)}</b><div class="muted" style="font-size:11px;margin-top:2px">${esc(m.toolSub || '')}</div></div><span class="st">DONE</span></div>` : ''}
    </div>
  </div>`;
}

/* --------------------------------------------------------------- workflows */
function viewWorkflows() {
  const tab = state.wfTab;
  let body = '';
  if (tab === 'templates') {
    body = `
      <div style="margin-top:26px">
        <div class="section-title">Templates</div>
        <div class="section-sub" style="max-width:620px">Pick a ready-made workflow, fill in a few details, and edit any step before it runs. You can also say “Use the newsletter template about remote work.”</div>
        <div class="row" style="margin-top:16px">
          <div class="row" style="gap:6px;flex-wrap:wrap">
            ${['All', 'Social media', 'Content', 'Email & productivity', 'Research'].map((f, i) => `
              <button class="chip" data-act="wf-filter" data-f="${esc(f)}" style="${i === 0 ? 'background:#1c2a4d;color:#fff;border-color:rgba(96,165,250,.5)' : ''}">${esc(f)}</button>`).join('')}
          </div>
          <div class="search" style="width:250px;margin-left:auto">
            ${ico('search')}<input placeholder="Search templates" />
          </div>
        </div>
      </div>
      <div class="tpl-row" style="margin-top:20px">
        ${TEMPLATES.map((t) => templateCard(t)).join('')}
      </div>`;
  } else if (tab === 'builder') {
    return viewBuilder();
  } else if (tab === 'schedules') {
    body = `
      <div class="wf-section">
        <div class="head"><span class="t">Scheduled workflows</span><a href="#/workflows">All templates ${ico('arrow')}</a></div>
        <div class="empty">Nothing scheduled yet. Create a workflow and tap Schedule to run it on a cadence.</div>
      </div>`;
  } else {
    body = `
      <div class="card wf-new">
        <div class="ttl">${ico('sparkle')} New workflow</div>
        <div class="s">Describe the whole job. AAZHI plans it, assigns each step to an agent, and asks you where you want.</div>
        <form class="wf-input" id="wf-form">
          <span style="color:#7d8bb0">${ico('attach')}</span>
          <input id="wf-input" placeholder="e.g. Make a bold quote graphic from my notes and post it to LinkedIn" />
          <button class="send" type="submit" aria-label="Create">${ico('up')}</button>
        </form>
        <div class="wf-chips">
          ${['Turn my uploaded photo into a warm, cinematic Inst…', 'Write a LinkedIn post announcing our new feature in…', "Research this week's top AI news and email me a fiv…", 'Create a minimalist product banner for X and Linked…']
            .map((c) => `<button class="wf-chip" data-act="wf-chip" data-c="${esc(c)}">${esc(c)}</button>`).join('')}
        </div>
        <div class="approvals">
          ${[
            ['publish', 'Ask before publishing', 'Agents work freely; nothing is posted or sent without your yes.'],
            ['step', 'Ask at every step', 'Review each result before the next step.'],
            ['auto', 'Fully automatic', 'Runs start to finish with no approvals.'],
          ].map(([k, t, s]) => `
            <div class="approval ${state.approvals === k ? 'sel' : ''}" data-act="approval" data-k="${k}">
              <div class="t">${t}</div><div class="s">${s}</div>
            </div>`).join('')}
        </div>
      </div>

      <div class="wf-section">
        <div class="head"><span class="t">Start from a template</span><a href="#/workflows" data-act="wf-tab" data-tab="templates">All templates ${ico('arrow')}</a></div>
        <div class="tpl-row">
          ${TEMPLATES.slice(0, 3).map((t) => templateMini(t)).join('')}
        </div>
      </div>

      <div class="wf-section">
        <div class="head"><span class="t">Your workflows</span><span class="muted" style="margin-left:auto;font-size:11px">${state.workflows.length ? state.workflows.length + ' saved in Supabase' : ''}</span></div>
        ${state.workflows.length ? `
          <div class="wf-live">
            ${state.workflows.slice(0, 6).map((w, wi) => `
              <div class="card wf-row">
                <span class="ic">${ico('workflows')}</span>
                <div class="txt">
                  <div class="t">${esc(w.name || 'Untitled workflow')}</div>
                  <div class="s">${esc(w.description || (w.actions?.length || 0) + ' steps')}</div>
                </div>
                <span class="pill ${w.status === 'paused' ? 'off' : ''}">${esc(w.status || 'active')}</span>
                <span class="n">${w.execution_count || 0} runs</span>
                <button class="btn ghost sm" data-act="wf-edit" data-i="${wi}">${ico('pen')} Edit</button>
                <button class="btn ghost sm" data-act="wf-run" data-i="${wi}">${ico('play')} Run</button>
              </div>`).join('')}
          </div>` : `<div class="empty">No workflows yet. Describe a job above, or ask AAZHI in a chat or call.</div>`}
      </div>`;
  }

  return `
    <div class="tabs">
      ${[['yours', 'Your workflows'], ['templates', 'Templates'], ['schedules', 'Schedules'], ['builder', 'Builder']].map(([k, l]) => `
        <button class="${state.wfTab === k ? 'on' : ''}" data-act="wf-tab" data-tab="${k}">${l}</button>`).join('')}
    </div>
    ${body}`;
}

function templateCard(t) {
  const icons = { doc: 'doc', image: 'image', pen: 'pen', send: 'send', search: 'search' };
  const icoMap = { doc: ico('doc'), image: ico('apps'), pen: ico('sparkle'), send: ico('send'), search: ico('search') };
  return `
    <div class="card tpl" data-act="tpl" data-t="${esc(t.title)}">
      <div class="flow">
        ${t.flow.map((f, i) => `${i ? `<span class="ln"></span>` : ''}<span class="fi ${i === 0 ? 'pink' : ''}">${icoMap[f] || ico('doc')}</span>`).join('')}
      </div>
      <div class="ttl">${esc(t.title)}</div>
      <div class="s">${esc(t.s)}</div>
      <div class="meta">
        <span class="app">${brand(APPS[t.app]?.brand || 'web')}${esc(APPS[t.app]?.name || 'Web')}</span>
        <span class="sp">${t.steps} steps · ${esc(t.approval)}</span>
      </div>
    </div>`;
}

function templateMini(t) {
  const icoMap = { doc: ico('doc'), image: ico('apps'), pen: ico('sparkle'), send: ico('send'), search: ico('search') };
  return `
    <div class="card tpl tpl-mini" data-act="tpl" data-t="${esc(t.title)}">
      <div class="flow">
        ${t.flow.map((f, i) => `${i ? `<span class="ln"></span>` : ''}<span class="fi ${i === 0 ? 'pink' : ''}">${icoMap[f] || ico('doc')}</span>`).join('')}
      </div>
      <div class="ttl">${esc(t.title)}</div>
    </div>`;
}

const BUILDER_AGENTS = [
  { app: 'research', name: 'Research', action: 'WEB_RESEARCH', description: 'Searches the web and reads pages', icon: 'search' },
  { app: 'image', name: 'Image', action: 'IMAGE_GENERATE', description: 'Creates or edits images', icon: 'image' },
  { app: 'copywriter', name: 'Copywriter', action: 'COPY_WRITE', description: 'Writes posts, emails and articles', icon: 'pen' },
  { app: 'assistant', name: 'Assistant', action: 'ANALYSE_CONTEXT', description: 'Reads files and apps, analyses', icon: 'sparkle' },
];

const BUILDER_ACTIONS = {
  gmail: 'GMAIL_FETCH_EMAILS', gcal: 'GOOGLECALENDAR_EVENTS_LIST', gdrive: 'GOOGLEDRIVE_FIND_FILE',
  gdocs: 'GOOGLEDRIVE_FIND_FILE', gsheets: 'GOOGLEDRIVE_FIND_FILE', notion: 'NOTION_CREATE_NOTION_PAGE',
  instagram: 'INSTAGRAM_GET_USER_MEDIA', linkedin: 'WEB_RESEARCH', twitter: 'TWITTER_GET_TIMELINE',
  youtube: 'WEB_RESEARCH', facebook: 'WEB_RESEARCH', reddit: 'WEB_RESEARCH', web: 'WEB_RESEARCH',
};

function builderIcon(step) {
  if (APP_KEYS.includes(step.app)) return brand(APPS[step.app].brand);
  if (step.app === 'web') return ico('globe');
  return ico('sparkle');
}

function builderPaletteItem(item, connected) {
  return `
    <div class="node-item palette-item" draggable="true" data-act="palette-add"
         data-app="${esc(item.app)}" data-name="${esc(item.name)}" data-action="${esc(item.action)}">
      <span class="ic" style="border:0;background:none">${item.icon ? ico(item.icon) : brand(APPS[item.app]?.brand || 'web')}</span>
      <div><div class="t">${esc(item.name)}</div><div class="st"><span class="dot" style="${connected ? '' : 'background:#6f7c9e'}"></span>${connected ? 'Ready' : 'Click to add'}</div></div>
    </div>`;
}

function viewBuilder() {
  const b = state.builder;
  const selected = b.steps.find((s) => s.id === b.selected) || b.steps[0];
  const connectedApps = APP_KEYS.filter((k) => APPS[k].connected);
  const otherApps = APP_KEYS.filter((k) => !APPS[k].connected && !connectedApps.includes(k));
  const approvals = [
    ['publish', 'Ask before publishing', 'Agents work freely; nothing is posted or sent without your yes.'],
    ['step', 'Ask at every step', 'Review each result before the next step.'],
    ['auto', 'Fully automatic', 'Runs start to finish with no approvals.'],
  ];

  return `
  <div class="builder">
    <div class="col nodes">
      <h6>Nodes</h6>
      <div class="hint">Drag onto the canvas, or click to add.</div>
      <div class="node-search">${ico('search')}<input id="builder-search" placeholder="Search apps and agents" /></div>
      <div class="node-group">
        <div class="gh">AI agents</div>
        ${BUILDER_AGENTS.map((a) => builderPaletteItem({ ...a, icon: a.icon }, true)).join('')}
      </div>
      <div class="node-group">
        <div class="gh">Connected apps</div>
        ${connectedApps.map((k) => builderPaletteItem({ app: k, name: APPS[k].name, action: BUILDER_ACTIONS[k] || 'WEB_RESEARCH' }, true)).join('')}
      </div>
      <div class="node-group">
        <div class="gh">More apps</div>
        ${['web', ...otherApps].map((k) => builderPaletteItem({
          app: k,
          name: k === 'web' ? 'Web browsing' : APPS[k].name,
          action: BUILDER_ACTIONS[k] || 'WEB_RESEARCH',
        }, false)).join('')}
      </div>
    </div>

    <div class="col canvas" id="builder-canvas">
      <div class="builder-top">
        <input id="builder-name" value="${esc(b.name)}" />
        <span class="meta">${b.steps.length} steps · ${esc(approvals.find((a) => a[0] === b.approval)?.[1] || 'Ask before publishing')}</span>
        <span class="spacer"></span>
        <button class="btn ghost sm" data-act="wf-tab" data-tab="yours">← Back</button>
        <button class="btn ghost sm" data-act="builder-clear">${ico('trash')} Clear</button>
        <button class="btn sm" data-act="builder-save">${ico('doc')} Save</button>
        <button class="btn sm" data-act="builder-schedule">${ico('pulse')} Schedule</button>
        <button class="btn sm" data-act="builder-run">${ico('play')} Save &amp; run</button>
      </div>
      <button class="btn pink sm" data-act="builder-create">${ico('sparkle')} Create workflow</button>

      <div class="canvas-flow" id="builder-flow">
        <div class="flow-node start">
          <span class="ic">${ico('chat')}</span>
          <div><div class="t">Start</div><div class="s">Trigger · when you run it</div></div>
          <span class="grip">${ico('gridDots')}</span>
        </div>
        ${b.steps.map((s, i) => `
          <div class="connector"></div>
          <div class="flow-node ${b.selected === s.id ? 'sel' : ''}" draggable="true" data-step="${esc(s.id)}" data-act="builder-select">
            <span class="ic">${builderIcon(s)}</span>
            <div>
              <div class="t">${esc(s.name)}</div>
              <div class="s">Step ${i + 1} · ${esc(s.action)}</div>
            </div>
            <span class="grip">${ico('gridDots')}</span>
            <button class="node-del" type="button" data-act="builder-delete" data-id="${esc(s.id)}" aria-label="Remove step">×</button>
          </div>`).join('')}
        <div class="connector"></div>
        <button class="add-step" data-act="builder-add">${ico('plus')} Add step</button>
      </div>
    </div>

    <div class="col props">
      <h6>Workflow</h6>
      <div style="font-size:14px;font-weight:600;margin-bottom:12px">Settings</div>
      <div class="field" style="margin-bottom:16px"><label>Name</label><input id="builder-name-prop" value="${esc(b.name)}" /></div>
      <div class="label" style="margin-bottom:8px">Approvals</div>
      ${approvals.map(([k, t, s]) => `
        <div class="prop-item ${b.approval === k ? 'sel' : ''}" data-act="builder-approval" data-k="${k}">
          <div class="t">${t}</div><div class="s">${s}</div>
        </div>`).join('')}
      <div style="margin-top:22px" class="label">Selected step</div>
      ${selected ? `
        <div class="field" style="margin-top:10px"><label>Name</label><input id="builder-step-name" value="${esc(selected.name)}" /></div>
        <div class="field" style="margin-top:10px"><label>Action</label>
          <input id="builder-step-action" value="${esc(selected.action)}" list="builder-action-list" />
          <datalist id="builder-action-list">
            ${[...new Set([...Object.values(BUILDER_ACTIONS), 'WEB_RESEARCH', 'GMAIL_FETCH_EMAILS', 'GOOGLECALENDAR_EVENTS_LIST', 'GOOGLEDRIVE_FIND_FILE', 'NOTION_CREATE_NOTION_PAGE', 'CLOUD_BROWSER_RESEARCH'])].map((a) => `<option value="${esc(a)}"></option>`).join('')}
          </datalist>
        </div>
        <div class="field" style="margin-top:10px"><label>Query / details</label><input id="builder-step-query" value="${esc(selected.params?.query || '')}" placeholder="Optional" /></div>
        <div class="row" style="gap:6px;margin-top:10px">
          <button class="btn ghost sm" data-act="builder-move" data-dir="-1">↑ Up</button>
          <button class="btn ghost sm" data-act="builder-move" data-dir="1">↓ Down</button>
        </div>` : `<div class="s" style="margin-top:10px;font-size:11.5px;color:#8592b3">Add a step from the left, or use “+ Add step”.</div>`}
      <div style="margin-top:22px" class="label">How to build</div>
      <div style="font-size:11.5px;color:#8f9cbd;line-height:1.65;margin-top:8px">
        1. Drag agents and apps from the left onto the canvas, or click to add.<br/>
        2. Click a node to choose its action and fill in the details.<br/>
        3. Drag nodes to reorder them. Steps run top to bottom.
      </div>
      <div class="label" style="margin-top:18px">${b.steps.length} / 12 steps</div>
    </div>
  </div>`;
}

/* ------------------------------------------------------------------- files */
function viewFiles() {
  return `
  <div class="files-intro">
    Upload files and AAZHI can read, search and use them: “Summarise the contract I uploaded”,
    “What were total sales in Q3 in the spreadsheet?”, or “Email the proposal to Sam”.
    Files are private to your account.
  </div>

  <div class="dropzone" id="dropzone">
    <span class="ic">${ico('upload')}</span>
    <div class="t">Drag files here</div>
    <div class="s">Any file up to 50 MB. AAZHI reads PDFs, Word, Excel, PowerPoint, text, code, images and audio.</div>
    <button class="btn sm" type="button" data-act="choose-file">Choose files</button>
    <input type="file" id="file-input" hidden multiple />
  </div>

  <div class="files-head">
    <div class="t">Your files <span class="n">${state.files.length}</span></div>
    <div class="search">${ico('search')}<input placeholder="Filter by name" /></div>
  </div>

  <div class="card file-list">
    ${state.files.map((f, i) => `
      <div class="file-row">
        <span class="ic">${ico('doc')}</span>
        <div class="meta">
          <div class="n"><span class="nm">${esc(f.n)}</span>${f.tag === 'Indexed' ? `<span class="jtag">${ico('sparkle')} AAZHI</span>` : ''}</div>
          <div class="sub">${esc(f.t)} · ${esc(f.size)} · ${esc(f.when)}${f.tag === 'Processing' ? ' · processing…' : ''}</div>
        </div>
        <div class="acts">
          <button class="btn ghost sm" data-act="file-ask" data-n="${esc(f.n)}">${ico('chat')} Ask AAZHI</button>
          <button class="icon-btn" data-act="file-download" data-n="${esc(f.n)}" aria-label="Download">${ico('download')}</button>
          <button class="icon-btn" data-act="file-delete" data-i="${i}" data-n="${esc(f.n)}" aria-label="Delete">${ico('trash')}</button>
        </div>
      </div>`).join('')}
  </div>`;
}

/* ------------------------------------------------------------- connections */
const AUTH_FALLBACK_APPS = [
  ['gmail', 'Gmail'], ['googlecalendar', 'Google Calendar'], ['googledrive', 'Google Drive'],
  ['notion', 'Notion'], ['slack', 'Slack'], ['github', 'GitHub'],
  ['twitter', 'X / Twitter'], ['instagram', 'Instagram'],
];

function authAppOptions() {
  const apps = state.authApps.length ? state.authApps.map((a) => [a.app_id, a.name]) : AUTH_FALLBACK_APPS;
  return apps.map(([id, name]) => `<option value="${esc(id)}" ${state.authSetupApp === id ? 'selected' : ''}>${esc(name)}</option>`).join('');
}

function authConfigRows() {
  if (!state.authConfigs.length) return '<div class="s" style="margin-top:12px;font-size:11.5px;color:#8592b3">No auth configs yet. Choose an app and create one above — managed OAuth works immediately.</div>';
  return state.authConfigs.map((c) => `
    <div class="auth-row">
      <span class="pill ${c.managed ? '' : 'custom'}">${c.managed ? 'managed' : 'custom'}</span>
      <span class="t">${esc(c.toolkit || c.name || 'app')}</span>
      <span class="s">${esc(c.id || '')}</span>
      <button class="icon-btn" data-act="auth-delete" data-id="${esc(c.id)}" aria-label="Delete auth config">${ico('trash')}</button>
    </div>`).join('');
}

function viewConnections() {
  const groups = [
    ['Google Workspace', ['gmail', 'gcal', 'gdrive', 'gdocs', 'gsheets']],
    ['Social', ['instagram', 'linkedin', 'twitter', 'youtube', 'facebook', 'reddit']],
    ['Productivity', ['notion']],
  ];
  return `
  <div class="conn-intro">
    Give AAZHI access to the web and your accounts. Ask things like “Summarise my unread emails”, “Find the Q3 report in my Drive”, “Add my meeting notes to Notion” or “How did my last five posts perform?”.
    Sign-in happens with each platform directly; AAZHI never sees your passwords.
  </div>

  <div class="conn-block">
    <div class="head"><span class="t">OAuth setup</span><span class="muted" style="margin-left:auto;font-size:11px">Secrets stay server-side in Composio</span></div>
    <div class="card setup-card">
      <div class="setup-grid">
        <div class="field"><label>App</label>
          <select id="auth-app">${authAppOptions()}</select>
        </div>
        <div class="field"><label>Mode</label>
          <select id="auth-mode">
            <option value="managed">Composio-managed OAuth · no client ID needed</option>
            <option value="custom">Custom OAuth · use my client ID and secret</option>
          </select>
        </div>
      </div>
      <div id="auth-custom" class="setup-grid" style="display:none;margin-top:12px">
        <div class="field"><label>Client ID</label><input id="auth-client" placeholder="123456.apps.googleusercontent.com" autocomplete="off" /></div>
        <div class="field"><label>Client secret</label><input id="auth-secret" type="password" placeholder="••••••••••••" autocomplete="off" /></div>
        <div class="field full"><label>Scopes</label><input id="auth-scopes" placeholder="Leave blank for recommended scopes" autocomplete="off" /></div>
        <div class="field full"><label>Redirect URI — add this to your Google OAuth app</label><input id="auth-redirect" readonly value="" /></div>
      </div>
      <div class="row" style="margin-top:14px;gap:8px;flex-wrap:wrap">
        <button class="btn pink sm" data-act="auth-create">Create auth config</button>
        <button class="btn ghost sm" data-act="auth-connect">${ico('plug')} Connect app</button>
        <button class="btn ghost sm" data-act="auth-refresh">${ico('refresh')} Refresh</button>
      </div>
      <div class="auth-config-list" id="auth-config-list">${authConfigRows()}</div>
    </div>
  </div>

  <div class="conn-block">
    <div class="head"><span class="t">Capabilities</span></div>
    <div class="cap-grid">
      <div class="card cap">
        <span class="ic">${ico('globe')}</span>
        <div><div class="t">Web browsing <span>BROWSERBASE</span></div><div class="s">AAZHI searches the web and reads pages in a live cloud browser you can watch from the chat.</div></div>
        <span class="switch ${state.connections.browse ? 'on' : ''} sw" data-act="conn-toggle" data-k="browse"></span>
      </div>
      <div class="card cap">
        <span class="ic">${ico('plug')}</span>
        <div><div class="t">Connected apps <span>COMPOSIO</span></div><div class="s">AAZHI reads and analyses your email, files, docs and social accounts, and acts on them only after you confirm.</div></div>
        <span class="switch ${state.connections.apps ? 'on' : ''} sw" data-act="conn-toggle" data-k="apps"></span>
      </div>
      <div class="card cap wide">
        <span class="ic">${ico('lock')}</span>
        <div><div class="t">Ask before making changes</div><div class="s">AAZHI can always read and search your apps. With this on, it confirms with you before sending, posting, editing or deleting anything.</div></div>
        <span class="switch ${state.connections.confirm ? 'on' : ''} sw" data-act="conn-toggle" data-k="confirm"></span>
      </div>
    </div>
  </div>

  <div class="conn-block">
    <div class="head">
      <span class="t">Apps</span>
      <div class="right">
        <button class="btn ghost sm" data-act="refresh-apps">${ico('refresh')} Refresh</button>
      </div>
    </div>
    ${groups.map(([g, keys]) => {
      const on = keys.filter((k) => APPS[k].connected).length;
      return `
        <div class="group-label">${g} &nbsp;${on} / ${keys.length} connected</div>
        <div class="app-grid">
          ${keys.map((k) => appCard(k)).join('')}
        </div>`;
    }).join('')}
  </div>`;
}

function appCard(k) {
  const a = APPS[k];
  return `
    <div class="card app-card ${a.connected ? '' : 'not'}">
      <div class="top">
        <span class="ic">${brand(a.brand)}</span>
        <div style="min-width:0">
          <div class="n">${esc(a.name)}</div>
          <div class="st">${a.connected ? `<span class="dot"></span>Connected · ${esc(a.since)}` : '<span class="dot" style="background:#6f7c9e"></span>Not connected'}</div>
        </div>
      </div>
      <div class="desc">${esc(a.desc)}</div>
      ${a.connected && a.knows ? `
        <div class="knows">
          <div class="h">${ico('sparkle')} AAZHI knows <span>${esc(a.knowAt)}</span></div>
          <div class="b">${esc(a.knows)}</div>
          <span class="r">${ico('refresh')} Refresh now</span>
        </div>` : ''}
      <div class="actions">
        ${a.connected
          ? `<a class="open" href="#/connections/${k}">Open ${ico('arrow')}</a>
             <button class="disc" data-act="disconnect" data-k="${k}">${ico('disconnect')} Disconnect</button>`
          : `<button class="open" data-act="connect" data-k="${k}">${ico('plug')} Connect</button>`}
      </div>
    </div>`;
}

function viewApp(k) {
  const a = APPS[k];
  if (!a) return `<div class="empty">App not found</div>`;
  const tab = state.detailTab;
  const suggestions = a.suggestions.length ? a.suggestions : ['What can you do here?', 'Summarise my account', 'Show recent activity', 'Help me get started'];
  return `
  <div class="detail-grid">
    <div>
      <div class="card app-hero">
        <span class="big">${brand(a.brand)}</span>
        <div>
          <div class="n">${esc(a.name)}</div>
          <div class="line"><span class="dot"></span>${a.connected ? 'Connected' : 'Not connected'}<span class="sep">·</span><span>${esc(
            a.account === '@me' ? state.user.email :
            a.account === '@handle' ? '@' + String(state.user.email || '').split('@')[0] :
            (a.account || state.user.email || '—')
          )}</span></div>
          <div class="line mut" style="margin-top:3px">${esc(a.synced || 'not synced yet')}</div>
        </div>
        <div class="btns">
          <button class="btn sm" data-act="app-sync" data-k="${k}">${ico('sync')} Sync now</button>
          <button class="btn sm" data-act="app-reconnect" data-k="${k}">${ico('upRight')} Reconnect</button>
          <button class="btn sm" data-act="disconnect" data-k="${k}">${ico('disconnect')} Disconnect</button>
        </div>
      </div>

      ${a.stats.length ? `
      <div class="card stat-strip">
        ${a.stats.map(([kk, vv, hl]) => `
          <div class="s"><div class="k">${esc(kk)}</div><div class="v">${hl ? `<span class="hl">${vv}</span>` : esc(vv)}</div></div>`).join('')}
      </div>` : ''}

      <div class="seg-tabs">
        ${[['overview', 'grid', 'Overview'], ['activity', 'pulse', 'Activity', '3'], ['actions', 'sparkle', 'Actions'], ['workflows', 'workflows', 'Workflows']].map(([kk, ic, l, n]) => `
          <button class="${tab === kk ? 'on' : ''}" data-act="detail-tab" data-tab="${kk}">${ico(ic)} ${l}${n ? `<span class="n">${n}</span>` : ''}</button>`).join('')}
      </div>

      ${tab === 'overview' ? `
        ${a.knows ? `<div class="knows-strip">${ico('sparkle')}<span><b>AAZHI knows:</b> ${esc(a.knows)}</span></div>` : ''}
        ${a.quick.length ? `
          <div style="margin-top:22px"><div class="section-title">Quick actions</div></div>
          <div class="quick-grid">
            ${a.quick.map((q) => `<button class="quick" data-act="ask" data-q="${esc(q)}"><span class="ic">${ico('sparkle')}</span>${esc(q)}<span class="ar">${ico('arrow')}</span></button>`).join('')}
          </div>` : ''}
        ${a.inbox.length ? `
          <div style="margin-top:22px"><div class="section-title">Inbox <span class="muted" style="font-size:11px">15</span></div></div>
          <div class="card" style="margin-top:10px">
            ${a.inbox.map((m) => `
              <div class="inbox-row"><span class="bullet"></span><div style="min-width:0">
                <div class="t">${esc(m.t)}</div><div class="meta">${esc(m.m)}</div><div class="body">${esc(m.b)}</div>
              </div></div>`).join('')}
          </div>` : ''}
        ${a.actions.length ? `
          <div style="margin-top:22px" class="row">
            <div class="section-title">Everything AAZHI can do in ${esc(a.name)} <span class="muted" style="font-size:11px;margin-left:6px">${a.actions.length * 7} actions</span></div>
            <div class="search" style="width:230px;margin-left:auto">${ico('search')}<input placeholder="Search actions" /></div>
          </div>
          <div class="card" style="margin-top:10px">
            ${a.actions.map((x) => `
              <div class="action-row">
                <div class="t">${esc(x.t)} <span class="tag">${esc(x.tag)}</span></div>
                <div class="s">${esc(x.s)}</div>
              </div>`).join('')}
          </div>` : ''}
      ` : tab === 'activity' ? `
        <div class="card" style="margin-top:14px">
          ${state.activity.slice(0, 8).map((x) => `
            <div class="action-row"><div class="t">${esc(x.t)}</div><div class="s">${esc(x.m)} · just now</div></div>`).join('')}
        </div>
      ` : tab === 'actions' ? `
        <div class="card" style="margin-top:14px">
          ${a.actions.map((x) => `
            <div class="action-row"><div class="t">${esc(x.t)} <span class="tag">${esc(x.tag)}</span></div><div class="s">${esc(x.s)}</div></div>`).join('')}
        </div>
      ` : `
        <div class="empty" style="margin-top:14px">No workflows use ${esc(a.name)} yet. Create one from the Workflows tab.</div>
      `}
    </div>

    <div class="card ask-panel">
      <div class="h">${ico('sparkle')} Ask AAZHI about ${esc(a.name)}</div>
      <div class="thread" id="ask-thread">
        ${(state.ask[k] || []).map((m) => `<div class="m ${m.who === 'user' ? 'user' : ''}">${esc(m.text)}</div>`).join('')}
      </div>
      <div class="foot">Anything you ask here happens in your ${esc(a.name)} account. You’ll see a preview of whatever AAZHI writes, and nothing is posted or sent without your yes.</div>
      <div class="ask-sug">
        ${suggestions.map((s) => `<button data-act="ask" data-q="${esc(s)}">${ico('sparkle')} ${esc(s)}</button>`).join('')}
      </div>
      <form class="ask-composer" id="ask-form" data-k="${k}">
        <input placeholder="Ask about ${esc(a.name)}…" autocomplete="off" />
        <button class="send" type="submit" aria-label="Send">${ico('up')}</button>
      </form>
    </div>
  </div>`;
}

/* --------------------------------------------------------------- assistant */
function viewAssistant() {
  return `
  <div class="settings-grid">
    <div>
      <div class="card settings-card">
        <div class="h">Assistant</div>
        <div class="s">How AAZHI introduces itself and where conversations start.</div>
        <div class="form-grid">
          <div class="field"><label>Name</label><input id="asst-name" value="${esc(state.assistantName)}" /></div>
          <div class="field"><label>Starts in</label>
            <select id="asst-start"><option>Voice</option><option>Chat</option></select>
          </div>
          <div class="field"><label>Model</label>
            <select id="asst-model"><option>gemini-3.6-flash</option><option>gemini-2.5-flash</option></select>
          </div>
          <div class="field"><label>Voice</label>
            <select id="asst-voice"><option>Echo</option><option>Alloy</option><option>Shimmer</option><option>Ash</option></select>
          </div>
          <div class="field full"><label>Custom instructions</label>
            <textarea id="asst-instructions" rows="4" placeholder="Tell AAZHI how you like to work…">${esc(state.assistantInstructions)}</textarea>
          </div>
        </div>
        <div class="row" style="margin-top:16px"><button class="btn pink sm" data-act="assistant-save">Save changes</button><button class="btn ghost sm" data-act="assistant-reset">Reset</button></div>
      </div>

      <div class="card settings-card">
        <div class="h">Voice &amp; speech</div>
        <div class="s">Pick a voice, and decide when AAZHI speaks first.</div>
        <div class="voice-row"><div><div class="n">Echo</div><div class="d">Warm, neutral · 240 ms latency</div></div><span class="r">${ico('check')}</span></div>
        <div class="voice-row"><div><div class="n">Alloy</div><div class="d">Bright, quick</div></div></div>
        <div class="voice-row"><div><div class="n">Shimmer</div><div class="d">Soft, calm</div></div></div>
        <div class="voice-row"><div><div class="n">Speak replies aloud</div><div class="d">Read every reply in chat</div></div><span class="switch on" data-act="switch" data-k="tts"></span></div>
        <div class="voice-row"><div><div class="n">Barge-in</div><div class="d">Let me interrupt mid-sentence</div></div><span class="switch on" data-act="switch" data-k="barge"></span></div>
      </div>

      <div class="card settings-card">
        <div class="h">Memory</div>
        <div class="s">AAZHI remembers preferences, people and projects between conversations.</div>
        <div class="kv"><span class="k">Remember details across chats</span><span class="switch on" data-act="switch" data-k="memory"></span></div>
        <div class="kv"><span class="k">Use connected apps as context</span><span class="switch on" data-act="switch" data-k="context"></span></div>
        <div class="row" style="margin-top:14px"><button class="btn sm" data-act="memory-browse">Browse memories</button><button class="btn ghost sm" data-act="memory-clear">Clear all</button></div>
      </div>
    </div>

    <div>
      <div class="card side-note">
        <div class="t">Preview</div>
        <div class="b">“Morning. I’m AAZHI — your assistant across voice, chat and every app you connect.”</div>
        <button class="btn sm" style="width:100%;margin-top:12px" data-act="assistant-preview">${ico('play')} Play voice</button>
      </div>
      <div class="card side-note" style="margin-top:14px">
        <div class="t">Agents</div>
        <div class="b">5 of 5 available · Image, Copywriter, Research, Publisher, Assistant.</div>
        <a class="btn sm" style="width:100%;margin-top:12px" href="#/workflows">Manage agents</a>
      </div>
    </div>
  </div>`;
}

/* ----------------------------------------------------------------- account */
function viewAccount() {
  return `
  <div class="settings-grid">
    <div>
      <div class="card profile-card">
        <div class="avatar">${state.user.initial}</div>
        <div>
          <div class="n">${esc(state.user.name)}</div>
          <div class="e">${esc(state.user.email)}</div>
        </div>
        <div class="right"><button class="btn sm" data-act="edit-profile">Edit profile</button></div>
      </div>

      <div class="card plan-card">
        <div class="row">
          <div>
            <div class="t">AAZHI Pro</div>
            <div class="s">Unlimited conversations, 12 apps, 5 agents.</div>
          </div>
          <div class="price">$20<span>/month</span></div>
        </div>
        <div class="row" style="margin-top:16px">
          <button class="btn sm pink" data-act="toast" data-msg="Billing is managed outside this local deployment">Manage billing</button>
          <button class="btn sm ghost" data-act="toast" data-msg="AAZHI Pro is the only plan in this deployment">Compare plans</button>
        </div>
      </div>

      <div class="card settings-card" style="margin-top:16px">
        <div class="h">Preferences</div>
        <div class="s">Small things that make AAZHI feel like yours.</div>
        <div class="kv"><span class="k">Time zone</span><span class="v">Asia/Kolkata (IST)</span></div>
        <div class="kv"><span class="k">Language</span><span class="v">English (UK)</span></div>
        <div class="kv"><span class="k">Theme</span><span class="v">Dark</span></div>
        <div class="kv"><span class="k">Analytics</span><span class="switch on" data-act="switch" data-k="analytics"></span></div>
      </div>

      <div class="card settings-card danger">
        <div class="h">Danger zone</div>
        <div class="s">Deleting your account removes conversations, memories and connections. This cannot be undone.</div>
        <div class="row"><button class="btn sm" data-act="signout">Sign out</button><button class="btn sm" style="color:#ff8fa8;border-color:rgba(255,77,125,.35)" data-act="account-delete">Delete account</button></div>
      </div>
    </div>

    <div>
      <div class="card side-note">
        <div class="t">Usage this month</div>
        <div class="b">1 conversation · 16 messages · 16 spoken · 3 app actions.</div>
        <div style="height:6px;border-radius:4px;background:#16213e;margin-top:12px;overflow:hidden"><i style="display:block;height:100%;width:12%;background:linear-gradient(90deg,#3b82f6,#ff2e63)"></i></div>
      </div>
      <div class="card side-note" style="margin-top:14px">
        <div class="t">Security</div>
        <div class="b">Sign-in with Google. 2FA enabled. Sessions: 2 devices.</div>
        <button class="btn sm" style="width:100%;margin-top:12px" data-act="review-security">Review security</button>
      </div>
    </div>
  </div>`;
}

/* ------------------------------------------------------------------ render */
let net = null;
let orb = null;

function cleanup() {
  if ($('#net-stage')?.classList.contains('focus')) toggleFocus(false);
  if (live.on) stopLive(true);
  if (net) { net.dispose(); net = null; }
  if (orb) { orb.dispose(); orb = null; }
}

function render() {
  cleanup();
  let r = route();
  if (!backend.isSignedIn() && r.name !== 'signin' && r.name !== 'home') {
    location.hash = '#/signin';
    r = { name: 'signin' };
  }
  // Light blue-white UI on every screen; the neural stage stays dark via CSS.
  document.body.classList.add('light-ui');
  document.body.classList.remove('focus-mode');
  const root = $('#root');
  let html = '', crumb = '', active = '';

  if (r.name === 'home') {
    html = viewHome();
    root.innerHTML = html;
    setTimeout(mountOrb, 30);
    return;
  }
  if (r.name === 'signin') {
    html = viewSignIn();
    root.innerHTML = html;
    $('#signin-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = $('#signin-email')?.value.trim();
      const password = $('#signin-password')?.value;
      const status = $('#signin-status');
      if (!email || !password) return;
      if (status) status.textContent = 'Signing in…';
      const res = await backend.signIn(email, password, 'signin');
      if (!res.ok) {
        if (status) status.textContent = res.error || 'Sign-in failed';
        return;
      }
      state.user.email = email;
      applyAuthUser();
      location.hash = '#/network';
      setTimeout(() => location.reload(), 60);
    });
    $('#signup-btn')?.addEventListener('click', async () => {
      const email = $('#signin-email')?.value.trim();
      const password = $('#signin-password')?.value;
      const status = $('#signin-status');
      if (!email || !password) { if (status) status.textContent = 'Enter an email and password first'; return; }
      if (status) status.textContent = 'Creating account…';
      const res = await backend.signIn(email, password, 'signup');
      if (!res.ok) { if (status) status.textContent = res.error || 'Could not sign up'; return; }
      if (res.data?.needsConfirmation) {
        if (status) status.textContent = 'Check your email to confirm, then sign in.';
        return;
      }
      state.user.email = email;
      applyAuthUser();
      location.hash = '#/network';
      setTimeout(() => location.reload(), 60);
    });
    setTimeout(mountOrb, 30);
    return;
  }

  if (r.name === 'app') {
    const k = r.app;
    const a = APPS[k];
    crumb = `<a href="#/connections">Apps</a><span class="sep">/</span><span>${esc(a?.name || 'App')}</span>`;
    active = 'connections';
    html = viewApp(k);
  } else if (r.name === 'dashboard') {
    crumb = 'Dashboard'; active = 'dashboard'; html = viewDashboard();
  } else if (r.name === 'talk') {
    crumb = 'Talk'; active = 'talk'; html = viewTalk();
  } else if (r.name === 'workflows') {
    crumb = 'Workflows'; active = 'workflows'; html = viewWorkflows();
  } else if (r.name === 'files') {
    crumb = 'Files'; active = 'files'; html = viewFiles();
  } else if (r.name === 'connections') {
    crumb = 'Connections'; active = 'connections'; html = viewConnections();
  } else if (r.name === 'assistant') {
    crumb = 'Assistant'; active = 'assistant'; html = viewAssistant();
  } else if (r.name === 'account') {
    crumb = 'Account'; active = 'account'; html = viewAccount();
  } else {
    crumb = 'Network'; active = 'network'; html = viewNetwork();
  }

  root.innerHTML = shellHTML(active, crumb, html);

  if (active === 'network') mountNetwork();
  if (active === 'talk') mountTalk();
  if (active === 'workflows' && state.wfTab === 'builder') {
    document.body.classList.add('builder-page');
    mountBuilder();
  } else document.body.classList.remove('builder-page');
  if (active === 'app') mountAsk();
  if (active === 'workflows') mountWorkflowForm();
  if (active === 'files') mountFiles();
  if (active === 'connections') mountConnections();

  window.scrollTo(0, 0);
}

function mountNetwork() {
  const stage = $('#net-stage');
  if (!stage) return;
  net = createNetwork(stage, { nodes: NET_NODES });

  $$('.net-node').forEach((el) => {
    const i = +el.dataset.node;
    el.addEventListener('mouseenter', () => net && net.setHover(i));
    el.addEventListener('mouseleave', () => net && net.setHover(-1));
    el.addEventListener('click', () => {
      const n = NET_NODES[i];
      if (n.kind === 'files') { location.hash = '#/files'; return; }
      if (n.kind === 'memory') { toast('Memory browser is not part of this page'); return; }
      if (n.kind === 'voice') { startLive(); return; }
      if (n.kind === 'chat' || n.kind === 'web') {
        $('#net-input')?.focus();
        return;
      }
      if (APPS[n.id]) location.hash = `#/connections/${n.id}`;
    });
  });

  $('#net-canvas')?.addEventListener('click', () => {
    if (!live.on) { startLive(); return; }
    if (live.speaking) { interruptSpeaking(); return; }
    stopLive();
  });

  $('#net-composer')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = $('#net-input');
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    if (live.on) {
      live.wantListen = false;
      stopRecognition();
      const you = voiceEl('voice-you');
      if (you) you.innerHTML = `You: <b>${esc(text)}</b>`;
      setVoiceStatus('Thinking…');
    } else {
      $('#net-stage')?.classList.remove('voice');
    }
    // Show the outbound path immediately, before the backend answers.
    const guess = guessNode(text);
    const label = guess === 'gmail' ? 'Checking Gmail…' : guess === 'gcal' ? 'Checking Calendar…'
      : guess === 'gdrive' ? 'Searching Drive…' : guess === 'web' ? 'Researching web…'
      : guess === 'voice' ? 'Listening…' : 'Thinking…';
    netFlow(guess, 'out', label);
    netSay(text);
  });

  const input = $('#net-input');
  input?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      $('#net-composer').requestSubmit();
    }
  });
}

async function netSay(text) {
  const box = $('#net-chat');
  const thread = $('#net-thread');
  if (!box || !thread) return;
  box.style.display = 'flex';
  state.netMessages.push({ who: 'user', text });
  thread.insertAdjacentHTML('beforeend', `<div class="msg user"><span class="who">You:</span>${esc(text)}</div>`);
  thread.insertAdjacentHTML('beforeend', `<div class="msg typing" id="net-typing">AAZHI is thinking…</div>`);
  thread.scrollTop = thread.scrollHeight;

  const result = await askBackend(text, state.netMessages.slice(0, -1));
  const reply = result.text;
  $('#net-typing')?.remove();

  // A background hydration render can replace the thread while the request is
  // in flight; restore the conversation into the current DOM before replying.
  let threadAfter = $('#net-thread');
  if (!threadAfter || !threadAfter.isConnected) return;
  if (threadAfter !== thread) {
    const chat = $('#net-chat');
    if (chat) chat.style.display = 'flex';
    threadAfter.innerHTML = state.netMessages.map((m) => `
      <div class="msg ${m.who === 'user' ? 'user' : ''}"><span class="who">${m.who === 'user' ? 'You' : 'AAZHI'}:</span>${esc(m.text)}</div>`).join('');
  }

  if (!result.executedTools.length) {
    flowTimer = setTimeout(() => {
      netFlow(guessNode(text), 'in', 'Reply ready');
      setCurrent('Reply ready', 2200);
    }, 700);
    state.activity.unshift({ b: 'web', t: 'Sent to AAZHI', m: 'Assistant' });
    const list = voiceEl('act-list');
    if (list) list.insertAdjacentHTML('afterbegin', `<div class="act"><span class="ic">${brand('chat')}</span><div class="txt">Sent to AAZHI<span class="m">Assistant</span></div></div>`);
  }

  state.netMessages.push({ who: 'jarvis', text: reply });
  const id = 'm' + Date.now();
  threadAfter.insertAdjacentHTML('beforeend', `<div class="msg" id="${id}"><span class="who">AAZHI:</span><span class="body"></span></div>`);
  const body = threadAfter.querySelector('#' + id + ' .body');
  const words = reply.split(' ');
  let i = 0;
  const iv = setInterval(() => {
    if (!body || !body.isConnected || i >= words.length) { clearInterval(iv); return; }
    body.textContent = (body.textContent + ' ' + words[i]).trim();
    threadAfter.scrollTop = threadAfter.scrollHeight;
    i++;
  }, 28);

  const wf = $('#wf-float');
  if (wf) wf.style.display = 'none';

  if (live.on) {
    const rep = voiceEl('voice-reply');
    if (rep) rep.textContent = '';
    let j = 0;
    clearInterval(live.stream);
    live.stream = setInterval(() => {
      if (!rep || !rep.isConnected || j >= words.length) { clearInterval(live.stream); return; }
      rep.textContent = (rep.textContent + ' ' + words[j]).trim();
      j++;
    }, 34);
    setTimeout(() => speak(reply), 250);
  } else {
    const hint = $('#net-hint');
    if (hint) hint.textContent = result.error ? 'Offline demo mode · tap the mic to interrupt' : 'Listening · tap the mic to interrupt';
  }
}

function netReply(text) {
  const t = String(text || '').toLowerCase().trim();
  const has = (...w) => w.some((x) => t.includes(x));

  if (!t || /^(hi|hey|hello|yo|hadi|good morning|good evening|morning)\b/.test(t)) {
    return "Hey — good to hear from you. Six apps are connected and nothing is waiting on your approval. What should we knock out first?";
  }
  if (has('thank')) {
    return "Anytime. Want me to keep an eye on your inbox while we're at it?";
  }
  if (has('what is your name', "what's your name", 'your name', 'who are you')) {
    return "I'm AAZHI, your personal AI assistant. I work across voice, chat and your connected apps — Gmail, Calendar, Drive, the web and more. What would you like me to do?";
  }
  if (has('what can you do', 'capabilit', 'help me get', 'how do you work')) {
    return "I can read and search your Gmail, Calendar, Drive, Docs, Sheets, Notion and social accounts, browse the web, work with your files, and run multi-step workflows. I ask before anything is sent or posted. Just tell me the outcome you want.";
  }
  if (has('email', 'gmail', 'inbox', 'unread', 'mail')) {
    return "You've got 14 unread emails. Three are Google security alerts about Compositio access; the rest are newsletters. Nothing urgent. Want me to archive the alerts and summarise the rest?";
  }
  if (has('calendar', 'meeting', 'schedule', 'event', 'tomorrow', 'appointment')) {
    return "Your calendar is clear except one event in the next seven days. I can find a slot, draft the invite and hold it until you say send.";
  }
  if (has('drive', 'file', 'document', 'sheet', 'spreadsheet', 'pdf')) {
    return "I can see 132 files in Drive and 4 spreadsheets. The Q3 growth report was the last thing you opened. Want a summary, or should I pull the numbers into a chart?";
  }
  if (has('post', 'instagram', 'linkedin', 'twitter', 'tweet', 'social', 'caption')) {
    return "I'll draft it, show you the image and caption, and wait for your yes before it goes anywhere. Instagram or LinkedIn first?";
  }
  if (has('summar')) {
    return "Done — I read the page and saved a three-step summary to your Drive: what they teach, who it's for, and the free versus pro tracks. Want the short version here?";
  }
  if (has('memory', 'remember')) {
    return "I remember your preferences, the people you mention and the projects you're running. Right now I'm holding 16 memories — you can browse or clear them from Assistant, then Memory.";
  }
  if (has('voice', 'talk', 'speak', 'listen', 'microphone')) {
    return "I'm listening. Tap the orb any time to switch between voice and typing — it's the same conversation either way.";
  }
  return "On it. I'll use your connected apps, narrate each step in Live activity, and pause before anything leaves your account.";
}

/* -------------------------------------------------------------- live voice */
const live = {
  on: false,
  muted: false,
  speaking: false,
  wantListen: false,
  rec: null,
  recActive: false,
  voice: null,
  stream: 0,
  restart: 0,
  history: [],
};

function voiceEl(id) { return document.getElementById(id); }

function setVoiceStatus(text) {
  const el = voiceEl('voice-status');
  if (el) el.textContent = text;
}

function pickVoice() {
  const synth = window.speechSynthesis;
  if (!synth) return null;
  const vs = synth.getVoices();
  if (!vs.length) return null;
  const pref = [
    'Google UK English Female', 'Google US English', 'Samantha',
    'Microsoft Aria Online (Natural) - English (United States)',
    'Microsoft Zira - English (United States)', 'Karen', 'Moira',
  ];
  for (const name of pref) {
    const v = vs.find((x) => x.name === name);
    if (v) return v;
  }
  return vs.find((v) => /^en/i.test(v.lang)) || vs[0];
}

if (window.speechSynthesis) {
  window.speechSynthesis.addEventListener?.('voiceschanged', () => { live.voice = pickVoice(); });
}

function startLive() {
  const stage = voiceEl('net-stage');
  if (!stage) return;
  live.on = true;
  live.muted = false;
  live.wantListen = true;
  live.voice = pickVoice();
  stage.classList.add('voice');
  stage.classList.remove('speaking');
  setVoiceStatus('Listening…');
  const you = voiceEl('voice-you');
  if (you) you.innerHTML = 'You: <b>…</b>';
  const rep = voiceEl('voice-reply');
  if (rep) rep.textContent = 'Go ahead — I’m listening.';
  const mute = voiceEl('voice-mute');
  if (mute) mute.innerHTML = ico('mic');
  const inp = voiceEl('net-input');
  if (inp) inp.placeholder = 'Type to AAZHI while you talk…';
  net?.setSpeaking?.(false);
  netFlow('voice', 'in', 'Listening…');
  startRecognition();
}

function stopLive(silent) {
  live.on = false;
  live.wantListen = false;
  live.speaking = false;
  clearTimeout(live.restart);
  clearInterval(live.stream);
  const stage = voiceEl('net-stage');
  stage?.classList.remove('voice', 'speaking');
  stopRecognition();
  try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
  const hint = voiceEl('net-hint');
  if (hint) hint.textContent = 'Tap AAZHI to talk, or type a task below';
  const inp = voiceEl('net-input');
  if (inp) inp.placeholder = 'Ask AAZHI or assign a task…';
  net?.setSpeaking?.(false);
  setCurrent('Core idle');
  if (!silent) toast('Voice session ended');
}

function startRecognition() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    setVoiceStatus('Mic unavailable — type below');
    const rep = voiceEl('voice-reply');
    if (rep) rep.textContent = 'This browser blocked speech input. Type below and I’ll still answer out loud.';
    return;
  }

  if (!live.rec) {
    const r = new SR();
    r.lang = navigator.language?.toLowerCase().startsWith('en') ? navigator.language : 'en-US';
    r.continuous = true;
    r.interimResults = true;
    r.maxAlternatives = 1;

    r.onstart = () => { live.recActive = true; };
    r.onresult = (e) => {
      let interim = '', final = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const chunk = e.results[i][0].transcript;
        if (e.results[i].isFinal) final += chunk; else interim += chunk;
      }
      const you = voiceEl('voice-you');
      if (you && (interim || final)) you.innerHTML = `You: <b>${esc((final || interim).trim())}</b>`;
      if (final.trim()) handleUtterance(final.trim());
    };
    r.onerror = (e) => {
      live.recActive = false;
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        setVoiceStatus('Mic blocked — type below');
        const rep = voiceEl('voice-reply');
        if (rep) rep.textContent = 'Microphone permission is blocked. Allow it in the address bar, or just type below — I’ll answer out loud.';
      } else if (e.error === 'network') {
        setVoiceStatus('Speech service offline — type below');
      } else if (e.error === 'audio-capture') {
        setVoiceStatus('No microphone found');
      }
    };
    r.onend = () => {
      live.recActive = false;
      if (live.on && live.wantListen && !live.speaking) {
        clearTimeout(live.restart);
        live.restart = setTimeout(() => {
          if (live.on && live.wantListen && !live.speaking) safeStart();
        }, 300);
      }
    };
    live.rec = r;
  }
  safeStart();
}

function safeStart() {
  if (!live.rec || live.recActive) return;
  try { live.rec.start(); } catch { /* already starting */ }
}

function stopRecognition() {
  clearTimeout(live.restart);
  if (!live.rec) return;
  try { live.rec.stop(); } catch { /* ignore */ }
  live.recActive = false;
}

async function handleUtterance(text) {
  live.wantListen = false;
  stopRecognition();
  setVoiceStatus('Thinking…');
  const you = voiceEl('voice-you');
  if (you) you.innerHTML = `You: <b>${esc(text)}</b>`;
  const rep = voiceEl('voice-reply');
  if (rep) rep.textContent = '';
  net?.setSpeaking?.(false);
  netFlow('voice', 'out', 'Thinking…');

  live.history.push({ who: 'user', text });
  const result = await askBackend(text, live.history.slice(0, -1));
  live.history.push({ who: 'jarvis', text: result.text });
  if (!result.executedTools.length) {
    state.activity.unshift({ b: 'web', t: 'Voice request sent to AAZHI', m: 'Assistant' });
    const list = voiceEl('act-list');
    if (list) list.insertAdjacentHTML('afterbegin', `<div class="act"><span class="ic">${brand('chat')}</span><div class="txt">Voice request sent to AAZHI<span class="m">Assistant</span></div></div>`);
  }

  const words = result.text.split(' ');
  let i = 0;
  clearInterval(live.stream);
  live.stream = setInterval(() => {
    if (!rep || !rep.isConnected || i >= words.length) { clearInterval(live.stream); return; }
    rep.textContent = (rep.textContent + ' ' + words[i]).trim();
    i++;
  }, 34);

  if (live.on) speak(result.text);
}

function speak(text) {
  const stage = voiceEl('net-stage');
  const synth = window.speechSynthesis;

  if (!synth || live.muted) {
    afterSpeak();
    return;
  }
  try { synth.cancel(); } catch { /* ignore */ }
  const u = new SpeechSynthesisUtterance(text);
  u.voice = live.voice || pickVoice();
  u.rate = 1.02;
  u.pitch = 1.0;
  u.volume = 1;
  u.onstart = () => {
    live.speaking = true;
    stage?.classList.add('speaking');
    setVoiceStatus('Speaking · tap the orb to interrupt');
    net?.setSpeaking?.(true);
    netFlow('voice', 'out', 'Speaking…');
  };
  u.onend = () => {
    live.speaking = false;
    stage?.classList.remove('speaking');
    net?.setSpeaking?.(false);
    netFlow('voice', 'in', 'Listening…');
    afterSpeak();
  };
  u.onerror = () => {
    live.speaking = false;
    stage?.classList.remove('speaking');
    net?.setSpeaking?.(false);
    netFlow('voice', 'in', 'Listening…');
    afterSpeak();
  };
  synth.speak(u);

  setTimeout(() => {
    if (live.on && !live.speaking && synth.speaking) {
      live.speaking = true;
      stage?.classList.add('speaking');
      setVoiceStatus('Speaking · tap the orb to interrupt');
    }
  }, 450);
}

function afterSpeak() {
  if (!live.on) return;
  setVoiceStatus(live.muted ? 'Muted · still listening' : 'Listening…');
  live.wantListen = true;
  clearTimeout(live.restart);
  live.restart = setTimeout(() => {
    if (live.on && live.wantListen && !live.speaking) startRecognition();
  }, 400);
}

function interruptSpeaking() {
  try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
  live.speaking = false;
  voiceEl('net-stage')?.classList.remove('speaking');
  setVoiceStatus('Listening…');
  live.wantListen = true;
  startRecognition();
}

function pushActivity(text) {
  const t = String(text).toLowerCase();
  let tool = 'Searched the web', app = 'web', label = 'Web';
  if (t.includes('email') || t.includes('gmail') || t.includes('inbox')) {
    tool = 'Ran GMAIL_FETCH_EMAILS'; app = 'gmail'; label = 'Gmail';
  } else if (t.includes('calendar') || t.includes('meeting')) {
    tool = 'Ran GOOGLECALENDAR_LIST_EVENTS'; app = 'gcal'; label = 'Google Calendar';
  } else if (t.includes('drive') || t.includes('file')) {
    tool = 'Ran GOOGLEDRIVE_FIND_FILE'; app = 'gdrive'; label = 'Google Drive';
  } else if (t.includes('post') || t.includes('instagram')) {
    tool = 'Ran INSTAGRAM_GET_MEDIA'; app = 'instagram'; label = 'Instagram';
  } else if (t.includes('summar')) {
    tool = 'Ran WEB_SCRAPE_PAGE'; app = 'web'; label = 'Web';
  }
  state.activity.unshift({ b: app, t: tool, m: label });
  const list = voiceEl('act-list');
  if (list) {
    list.insertAdjacentHTML('afterbegin', `<div class="act"><span class="ic">${brand(APPS[app]?.brand || 'web')}</span><div class="txt">${esc(tool)}<span class="m">${esc(label)}</span></div></div>`);
  }
}

function mountTalk() {
  const form = $('#talk-composer');
  const ta = $('#talk-input');
  ta?.addEventListener('input', () => {
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight, 140) + 'px';
  });
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = ta.value.trim();
    if (!text) return;
    ta.value = '';
    ta.style.height = 'auto';
    const thread = $('#talk-thread');
    thread.insertAdjacentHTML('beforeend', messageHTML({ who: 'user', text }));
    state.talk.push({ who: 'user', text });
    thread.insertAdjacentHTML('beforeend', `<div class="msg-row jarvis" id="typing"><div class="bubble"><div class="who"><span class="mini">${logoMark(20)}</span>AAZHI</div><span class="muted">Thinking…</span></div></div>`);
    thread.scrollTop = thread.scrollHeight;

    const result = await askBackend(text, state.talk.slice(0, -1));
    $('#typing')?.remove();
    const tool = result.executedTools[0];
    const meta = tool && TOOL_META[tool.name];
    const m = {
      who: 'jarvis',
      text: result.text,
      tool: meta ? meta[0] : null,
      toolSub: tool?.output?.error
        ? String(tool.output.error).slice(0, 90)
        : tool ? `Called through ${meta?.[2] || 'AAZHI tools'}` : '',
    };
    state.talk.push(m);
    if (thread.isConnected) {
      thread.insertAdjacentHTML('beforeend', messageHTML(m));
      thread.scrollTop = thread.scrollHeight;
    }
    state.history.unshift({ t: text.slice(0, 34) + (text.length > 34 ? '…' : ''), w: 'just now', q: text });
    renderSidebarHistory();
    saveStateLater('conversations');
  });
  ta?.focus();
}

function renderSidebarHistory() {
  const box = $('.history');
  if (!box) return;
  box.innerHTML = `<h6>History</h6>` + state.history.slice(0, 4).map((h) => `
    <a class="hist-item" href="#/talk" data-act="open-hist" data-q="${esc(h.q)}">
      <span class="t">${esc(h.t)}</span><span class="w">${esc(h.w)}</span>
    </a>`).join('');
}

function mountAsk() {
  const form = $('#ask-form');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const k = form.dataset.k;
    const input = $('input', form);
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    askAAZHI(k, text);
  });
}

async function askAAZHI(k, text) {
  state.ask[k] = state.ask[k] || [];
  state.ask[k].push({ who: 'user', text });
  const thread = $('#ask-thread');
  if (!thread) return;
  thread.insertAdjacentHTML('beforeend', `<div class="m user">${esc(text)}</div>`);
  thread.insertAdjacentHTML('beforeend', `<div class="m" id="ask-typing"><span class="muted">Thinking…</span></div>`);
  thread.scrollTop = thread.scrollHeight;

  const result = await askBackend(text, state.ask[k].slice(0, -1));
  $('#ask-typing')?.remove();
  state.ask[k].push({ who: 'jarvis', text: result.text });
  if (thread.isConnected) {
    thread.insertAdjacentHTML('beforeend', `<div class="m">${esc(result.text)}</div>`);
    thread.scrollTop = thread.scrollHeight;
  }
}

function mountWorkflowForm() {
  const form = $('#wf-form');
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = $('#wf-input');
    const v = input.value.trim();
    if (!v) return;
    input.value = '';
    toast('AAZHI is planning the steps…');

    const wf = {
      name: v.length > 64 ? v.slice(0, 64) + '…' : v,
      description: v,
      trigger_type: 'voice_command',
      trigger_phrase: v,
      actions: [
        { id: 'a1', app_id: 'system', action_name: 'PLAN_WORKFLOW', description: 'Understand the goal', parameters: {} },
        { id: 'a2', app_id: 'browserbase', action_name: 'CLOUD_BROWSER_RESEARCH', description: 'Gather context', parameters: {} },
        { id: 'a3', app_id: 'system', action_name: 'REVIEW_APPROVAL', description: 'Ask before changes', parameters: {} },
      ],
      status: 'active',
      execution_count: 0,
    };
    const res = await backend.saveWorkflow(wf);
    if (res.ok && res.data?.workflow) {
      state.workflows.unshift(res.data.workflow);
      toast(res.data.persisted ? 'Workflow saved to Supabase' : 'Workflow ready');
    } else {
      toast('Workflow planned locally' + (res.error ? ' · ' + res.error : ''));
    }
    state.wfTab = 'builder';
    render();
  });
}

function builderAdd(app, name, action) {
  const id = 'step-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
  state.builder.steps.push({
    id,
    app: app || 'assistant',
    name: name || 'Assistant',
    action: action || 'ANALYSE_CONTEXT',
    params: {},
  });
  state.builder.selected = id;
  render();
}

function builderDelete(id) {
  state.builder.steps = state.builder.steps.filter((s) => s.id !== id);
  if (state.builder.selected === id) state.builder.selected = state.builder.steps[0]?.id || null;
  render();
}

function builderMove(id, dir) {
  const list = state.builder.steps;
  const i = list.findIndex((s) => s.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  render();
}

function builderReorder(fromId, toId) {
  const list = state.builder.steps;
  const from = list.findIndex((s) => s.id === fromId);
  const to = list.findIndex((s) => s.id === toId);
  if (from < 0 || to < 0 || from === to) return;
  const [item] = list.splice(from, 1);
  list.splice(to, 0, item);
  state.builder.selected = fromId;
  render();
}

function builderWorkflow(triggerType = 'voice_command') {
  const b = state.builder;
  return {
    name: b.name || 'Untitled workflow',
    description: `${b.steps.length} steps · ${b.approval === 'publish' ? 'Ask before publishing' : b.approval === 'step' ? 'Ask at every step' : 'Fully automatic'}`,
    trigger_type: triggerType,
    trigger_phrase: b.name || 'Run my workflow',
    approval: b.approval,
    actions: b.steps.map((s, i) => ({
      id: s.id,
      app_id: s.app,
      action_name: s.action,
      description: s.name,
      parameters: s.params || {},
      x: i * 10,
      y: i,
    })),
    status: 'active',
    execution_count: 0,
  };
}

async function builderSave(run = false, triggerType = 'voice_command') {
  const wf = builderWorkflow(triggerType);
  toast('Saving workflow…');
  const res = await backend.saveWorkflow(wf);
  if (!res.ok) { toast('Save failed: ' + (res.error || 'unknown'), false); return; }
  if (res.data?.workflow?.id) wf.id = res.data.workflow.id;
  state.workflows.unshift(wf);
  if (!run) {
    toast(triggerType === 'scheduled' ? 'Workflow scheduled' : (res.data?.persisted ? 'Workflow saved to Supabase' : 'Workflow ready'));
    return;
  }
  toast('Running ' + wf.name + '…');
  const runRes = await backend.runWorkflow(wf);
  if (!runRes.ok) { toast('Run failed: ' + (runRes.error || 'unknown'), false); return; }
  (runRes.data.results || []).forEach((r) => pushToolActivity({ name: r.action, output: r.result }));
  wf.execution_count = (wf.execution_count || 0) + 1;
  backend.saveWorkflow(wf);
  state.workflows.forEach((x) => {
    if (x.id === wf.id) x.execution_count = wf.execution_count;
  });
  toast(`${runRes.data.succeeded} of ${runRes.data.total} steps succeeded`);
}

function mountBuilder() {
  const canvas = $('#builder-canvas');
  if (!canvas) return;

  const sync = (selector, key, nested = false) => {
    const el = $(selector);
    el?.addEventListener('input', () => {
      const s = state.builder.steps.find((x) => x.id === state.builder.selected);
      if (nested && s) {
        if (key === 'params.query') s.params = { ...(s.params || {}), query: el.value };
        else s[key] = el.value;
      } else state.builder[key] = el.value;
    });
  };
  sync('#builder-name', 'name');
  sync('#builder-name-prop', 'name');
  sync('#builder-step-name', 'name', true);
  sync('#builder-step-action', 'action', true);
  sync('#builder-step-query', 'params.query', true);

  $$('.palette-item').forEach((el) => {
    el.addEventListener('dragstart', (e) => {
      e.dataTransfer?.setData('text/jarvis-app', el.dataset.app || '');
      e.dataTransfer?.setData('text/jarvis-name', el.dataset.name || '');
      e.dataTransfer?.setData('text/jarvis-action', el.dataset.action || '');
      if (e.dataTransfer) e.dataTransfer.effectAllowed = 'copy';
    });
  });

  $$('.flow-node[data-step]').forEach((el) => {
    el.addEventListener('dragstart', (e) => {
      e.dataTransfer?.setData('text/jarvis-step', el.dataset.step || '');
      if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
    });
  });

  canvas.addEventListener('dragover', (e) => {
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
    canvas.classList.add('drag-over');
  });
  canvas.addEventListener('dragleave', () => canvas.classList.remove('drag-over'));
  canvas.addEventListener('drop', (e) => {
    e.preventDefault();
    canvas.classList.remove('drag-over');
    const app = e.dataTransfer?.getData('text/jarvis-app');
    const stepId = e.dataTransfer?.getData('text/jarvis-step');
    const target = (e.target instanceof Element ? e.target.closest('.flow-node[data-step]') : null)?.dataset.step;
    if (app) builderAdd(app, e.dataTransfer?.getData('text/jarvis-name'), e.dataTransfer?.getData('text/jarvis-action'));
    else if (stepId && target) builderReorder(stepId, target);
  });

  const search = $('#builder-search');
  search?.addEventListener('input', () => {
    const q = search.value.toLowerCase().trim();
    $$('.palette-item').forEach((el) => {
      el.style.display = !q || el.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
  });
}

async function refreshAuthConfigs() {
  const res = await backend.loadAuthConfigs();
  if (!res.ok) return;
  state.authConfigs = res.data?.configs || [];
  state.authApps = res.data?.apps || [];
  const box = $('#auth-config-list');
  if (box) box.innerHTML = authConfigRows();
}

function mountConnections() {
  const mode = $('#auth-mode');
  const app = $('#auth-app');
  const applyMode = () => {
    const custom = $('#auth-custom');
    if (custom) custom.style.display = mode?.value === 'custom' ? 'grid' : 'none';
    const appInfo = state.authApps.find((a) => a.app_id === (app?.value || state.authSetupApp));
    const redirect = $('#auth-redirect');
    if (redirect && appInfo?.redirectUri) redirect.value = appInfo.redirectUri;
    const scopes = $('#auth-scopes');
    if (scopes && appInfo?.defaultScopes && !scopes.value) scopes.value = appInfo.defaultScopes;
  };
  mode?.addEventListener('change', applyMode);
  app?.addEventListener('change', () => { state.authSetupApp = app.value; applyMode(); });
  applyMode();
  refreshAuthConfigs();
}

function mountFiles() {
  const input = $('#file-input');
  const zone = $('#dropzone');
  if (!input || !zone) return;

  const upload = async (files) => {
    for (const file of files) {
      toast('Uploading ' + file.name + '…');
      const res = await backend.uploadFile(file);
      if (res.ok && res.data?.file) {
        state.files.unshift(res.data.file);
        toast((res.data.persisted ? 'Saved to Supabase · ' : 'Ready · ') + file.name);
        saveStateLater('files');
      } else {
        toast('Upload failed: ' + (res.error || 'unknown error'), false);
      }
    }
    render();
  };

  input.addEventListener('change', () => { if (input.files?.length) upload([...input.files]); });
  zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('drag'); });
  zone.addEventListener('dragleave', () => zone.classList.remove('drag'));
  zone.addEventListener('drop', (e) => {
    e.preventDefault();
    zone.classList.remove('drag');
    if (e.dataTransfer?.files?.length) upload([...e.dataTransfer.files]);
  });
}

function mountOrb() {
  const card = $('#orb-card');
  if (!card) return;
  const stage = card;
  // mini scene: reuse the network module with no nodes
  orb = createNetwork(stage, { nodes: [], mini: true });
}

/* ------------------------------------------------------------------ events */
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;

  if (act === 'new-conv') {
    state.talk = [{ who: 'jarvis', text: "New conversation. What are we getting done?" }];
    location.hash = '#/talk';
    render();
  }
  if (act === 'open-hist') {
    const q = el.dataset.q || '';
    state.talk = [
      { who: 'jarvis', text: "Picking up where we left off. What do you need?" },
      { who: 'user', text: q },
      { who: 'jarvis', text: netReply(q) },
    ];
    setTimeout(() => { if (route().name !== 'talk') location.hash = '#/talk'; else render(); }, 0);
  }
  if (act === 'go-network') location.hash = '#/network';
  if (act === 'menu') {
    $('#sidebar')?.classList.toggle('open');
    $('#scrim')?.classList.toggle('on');
    return;
  }
  if (act === 'voice-off') {
    stopLive();
    return;
  }
  if (act === 'voice-mute') {
    live.muted = !live.muted;
    const btn = voiceEl('voice-mute');
    if (btn) btn.innerHTML = ico(live.muted ? 'mute' : 'mic');
    if (live.muted) {
      try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
      if (live.speaking) {
        live.speaking = false;
        voiceEl('net-stage')?.classList.remove('speaking');
        afterSpeak();
      }
      setVoiceStatus('Muted · still listening');
    } else {
      setVoiceStatus('Listening…');
    }
    return;
  }
  if (act === 'live-start') {
    if (route().name === 'network' && $('#net-stage')) startLive();
    else {
      location.hash = '#/network';
      setTimeout(() => startLive(), 120);
    }
    return;
  }
  if (act === 'focus-mode') { toggleFocus(); return; }
  if (act === 'toggle-activity') {
    state.activityOpen = !state.activityOpen;
    render();
  }
  if (act === 'palette-add') {
    builderAdd(el.dataset.app, el.dataset.name, el.dataset.action);
    return;
  }
  if (act === 'builder-select') {
    state.builder.selected = el.dataset.step;
    render();
    return;
  }
  if (act === 'builder-delete') { builderDelete(el.dataset.id); return; }
  if (act === 'builder-add') { builderAdd(); return; }
  if (act === 'builder-move') { builderMove(state.builder.selected, +el.dataset.dir); return; }
  if (act === 'builder-approval') { state.builder.approval = el.dataset.k; render(); return; }
  if (act === 'builder-clear') {
    state.builder.steps = [];
    state.builder.selected = null;
    render();
    toast('Canvas cleared');
    return;
  }
  if (act === 'builder-save') { builderSave(false); return; }
  if (act === 'builder-schedule') { builderSave(false, 'scheduled'); return; }
  if (act === 'builder-run') { builderSave(true); return; }
  if (act === 'builder-create') {
    builderSave(false).then(() => { state.wfTab = 'yours'; render(); });
    return;
  }
  if (act === 'wf-edit') {
    const w = state.workflows[+el.dataset.i];
    if (!w) return;
    state.builder = {
      name: w.name || 'Untitled workflow',
      approval: w.approval || 'publish',
      selected: w.actions?.[0]?.id || null,
      steps: (w.actions || []).map((a) => ({
        id: a.id || 'step-' + Math.random().toString(36).slice(2),
        app: a.app_id || 'assistant',
        name: a.description || APPS[a.app_id]?.name || a.app_id || 'Step',
        action: a.action_name || 'WEB_RESEARCH',
        params: a.parameters || {},
      })),
    };
    state.wfTab = 'builder';
    render();
    toast('Loaded “' + w.name + '” into the builder');
    return;
  }
  if (act === 'wf-run') {
    const w = state.workflows[+el.dataset.i];
    if (!w) return;
    toast('Running ' + w.name + '…');
    backend.runWorkflow(w).then((res) => {
      if (!res.ok) { toast('Run failed: ' + (res.error || 'unknown'), false); return; }
      (res.data.results || []).forEach((r) => pushToolActivity({ name: r.action, output: r.result }));
      toast(`${res.data.succeeded} of ${res.data.total} steps succeeded`);
      w.execution_count = (w.execution_count || 0) + 1;
      render();
    });
    return;
  }
  if (act === 'wf-tab') {
    state.wfTab = el.dataset.tab;
    render();
  }
  if (act === 'approval') {
    state.approvals = el.dataset.k;
    render();
  }
  if (act === 'detail-tab') {
    state.detailTab = el.dataset.tab;
    render();
  }
  if (act === 'conn-toggle') {
    const k = el.dataset.k;
    state.connections[k] = !state.connections[k];
    el.classList.toggle('on', state.connections[k]);
    toast(`${k === 'browse' ? 'Web browsing' : k === 'apps' ? 'Connected apps' : 'Ask before changes'} ${state.connections[k] ? 'on' : 'off'}`);
  }
  if (act === 'switch') {
    el.classList.toggle('on');
  }
  if (act === 'go-workflows') { state.wfTab = 'builder'; location.hash = '#/workflows'; render(); return; }
  if (act === 'go-files') { location.hash = '#/files'; return; }
  if (act === 'file-download') {
    backend.downloadFile(el.dataset.n).then((res) => {
      if (!res.ok) toast(res.error || 'Download failed', false);
      else toast('Downloaded ' + el.dataset.n);
    });
    return;
  }
  if (act === 'app-sync') {
    const k = el.dataset.k;
    const action = BUILDER_ACTIONS[k] || 'WEB_RESEARCH';
    toast('Syncing ' + APPS[k]?.name + '…');
    backend.executeTool(APPS[k]?.name || k, action, {}).then((res) => {
      if (!res.ok) { toast(res.error || 'Sync failed', false); return; }
      pushToolActivity({ name: action, output: res.data });
      toast(res.data?.success ? 'Synced ' + APPS[k]?.name : (res.data?.error || 'Sync failed'), res.data?.success !== false);
    });
    return;
  }
  if (act === 'app-reconnect') {
    const k = el.dataset.k;
    backend.connectApp(APPS[k]?.name || k).then((res) => {
      if (res.ok && res.data?.redirectUrl) {
        window.open(res.data.redirectUrl, '_blank', 'noopener');
        toast('Finish sign-in in the new tab');
      } else toast(res.data?.error || res.error || 'Could not reconnect', false);
    });
    return;
  }
  if (act === 'assistant-reset') {
    state.assistantInstructions = 'Be concise. Show your work when using tools. Ask before sending or posting anything.';
    saveStateLater('profile');
    render();
    toast('Assistant instructions reset');
    return;
  }
  if (act === 'assistant-preview') {
    if (!window.speechSynthesis) { toast('Speech is unavailable in this browser', false); return; }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance('Morning. I am AAZHI, your assistant across voice, chat and every app you connect.');
    u.rate = 1;
    window.speechSynthesis.speak(u);
    toast('Playing voice preview');
    return;
  }
  if (act === 'memory-browse') {
    toast('Remembered: ' + (state.assistantInstructions || 'No custom preferences yet').slice(0, 110));
    return;
  }
  if (act === 'memory-clear') {
    if (!confirm('Clear your saved AAZHI preferences?')) return;
    state.assistantInstructions = '';
    saveStateLater('profile');
    toast('Preferences cleared');
    return;
  }
  if (act === 'edit-profile') {
    const name = prompt('Display name', state.user.name);
    if (name === null) return;
    state.user.name = name.trim() || state.user.name;
    state.user.initial = (state.user.name[0] || 'J').toUpperCase();
    saveStateLater('profile');
    render();
    toast('Profile updated');
    return;
  }
  if (act === 'account-delete') {
    if (!confirm('Permanently delete this account and all its saved AAZHI data? This cannot be undone.')) return;
    backend.deleteAccount().then((res) => {
      if (!res.ok) { toast(res.error || 'Could not delete account', false); return; }
      backend.setToken(null);
      location.hash = '#/signin';
      setTimeout(() => location.reload(), 60);
    });
    return;
  }
  if (act === 'review-security') {
    toast('Signed in as ' + state.user.email + ' · session token active');
    return;
  }
  if (act === 'toast') toast(el.dataset.msg || 'Done');
  if (act === 'refresh-apps') { toast('Refreshed 6 connected apps'); }
  if (act === 'auth-create') {
    const appName = $('#auth-app')?.value || 'gmail';
    const mode = $('#auth-mode')?.value || 'managed';
    toast('Creating OAuth config for ' + appName + '…');
    backend.createAuthConfig({
      appName,
      mode,
      clientId: $('#auth-client')?.value.trim(),
      clientSecret: $('#auth-secret')?.value.trim(),
      scopes: $('#auth-scopes')?.value.trim(),
    }).then((res) => {
      if (!res.ok || !res.data?.success) {
        toast(res.data?.error || res.error || 'Could not create auth config', false);
        return;
      }
      const secret = $('#auth-secret');
      if (secret) secret.value = '';
      refreshAuthConfigs().then(() => toast('Auth config ready · ' + appName));
    });
    return;
  }
  if (act === 'auth-connect') {
    const appName = $('#auth-app')?.value || 'gmail';
    const cfg = state.authConfigs.find((c) => c.toolkit === appName);
    toast('Starting OAuth for ' + appName + '…');
    backend.connectApp(appName, cfg?.id || null).then((res) => {
      if (res.ok && res.data?.redirectUrl) {
        window.open(res.data.redirectUrl, '_blank', 'noopener');
        toast('Finish sign-in in the new tab');
      } else {
        toast(res.data?.error || res.error || 'Could not start OAuth', false);
      }
    });
    return;
  }
  if (act === 'auth-refresh') {
    refreshAuthConfigs().then(() => toast('Auth configs refreshed'));
    return;
  }
  if (act === 'auth-delete') {
    const id = el.dataset.id;
    backend.deleteAuthConfig(id).then((res) => {
      if (res.ok && res.data?.success) {
        refreshAuthConfigs().then(() => toast('Auth config deleted'));
      } else {
        toast(res.data?.error || res.error || 'Could not delete', false);
      }
    });
    return;
  }
  if (act === 'connect') {
    const k = el.dataset.k;
    toast('Starting OAuth for ' + (APPS[k]?.name || k) + '…');
    backend.connectApp(APPS[k]?.name || k).then((res) => {
      if (res.ok && res.data?.redirectUrl) {
        window.open(res.data.redirectUrl, '_blank', 'noopener');
        toast('Complete sign-in in the new tab');
      } else if (res.ok && res.data?.success) {
        APPS[k].connected = true;
        render();
        toast('Connected ' + APPS[k].name);
      } else {
        toast(res.data?.error || res.error || 'Could not start OAuth', false);
      }
    });
    return;
  }
  if (act === 'disconnect') {
    const k = el.dataset.k;
    if (APPS[k]) APPS[k].connected = false;
    saveStateLater('connections');
    if (route().name === 'app') location.hash = '#/connections';
    else render();
    toast(`Disconnected ${APPS[k]?.name || 'app'}`, false);
  }
  if (act === 'ask') {
    const q = el.dataset.q;
    const k = route().app || 'gmail';
    askAAZHI(k, q);
  }
  if (act === 'wf-chip') {
    const input = $('#wf-input');
    if (input) { input.value = el.dataset.c; input.focus(); }
  }
  if (act === 'tpl') {
    state.wfTab = 'builder';
    render();
    toast(`“${el.dataset.t}” loaded into the builder`);
  }
  if (act === 'signout') {
    backend.setToken(null);
    location.hash = '#/signin';
    setTimeout(() => location.reload(), 60);
    return;
  }
  if (act === 'assistant-save') {
    const name = $('#asst-name')?.value.trim();
    const model = $('#asst-model')?.value;
    const voice = $('#asst-voice')?.value;
    const instructions = $('#asst-instructions')?.value.trim();
    if (name) state.assistantName = name;
    if (model) state.assistantModel = model;
    if (voice) state.assistantVoice = voice.toLowerCase();
    if (instructions) state.assistantInstructions = instructions;
    saveStateLater('profile');
    toast('Assistant settings saved to Supabase');
    return;
  }
  if (act === 'file-menu') {
    toast('File actions: rename, download, delete');
  }
  if (act === 'choose-file') {
    $('#file-input')?.click();
    return;
  }
  if (act === 'file-ask') {
    const n = el.dataset.n || 'this file';
    const k = route().app || 'gmail';
    askAAZHI(k, `Summarise ${n} and tell me the key points`);
    return;
  }
  if (act === 'file-delete') {
    const name = el.dataset.n;
    state.files.splice(+el.dataset.i, 1);
    render();
    backend.deleteFile(name).then(() => saveStateLater('files'));
    toast('File deleted');
  }
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && $('#net-stage')?.classList.contains('focus')) toggleFocus(false);
});
window.addEventListener('hashchange', render);
applyAuthUser();
render();
if (backend.isSignedIn()) {
  backend.me().then((res) => {
    if (res.ok) { applyAuthUser(); render(); }
  });
}
hydrateFromBackend();

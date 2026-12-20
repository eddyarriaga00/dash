'use strict';
/* =========================================================
   Dash — personal dashboard PWA. All data lives on-device
   (localStorage). Weather from Open-Meteo (no API key).
   ========================================================= */

/* ---------- utils ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
const pad = n => String(n).padStart(2, '0');
const dkey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const dayDiff = (a, b) => Math.round((parseKey(dkey(b)) - parseKey(dkey(a))) / 864e5);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtDate = (k, o = { month: 'short', day: 'numeric' }) => parseKey(k).toLocaleDateString(undefined, o);
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
function hapt(ms = 10) {
  try {
    if (!isIOS()) return navigator.vibrate?.(ms);
    let l = hapt.l;
    if (!l) { l = hapt.l = document.createElement('label'); l.setAttribute('aria-hidden', 'true'); l.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden'; l.innerHTML = '<input type="checkbox" switch tabindex="-1">'; document.body.appendChild(l); }
    l.click();
  } catch { }
}
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/* ---------- icons ---------- */
const svg = p => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const I = {
  home: svg('<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'),
  tasks: svg('<rect x="3" y="3" width="18" height="18" rx="5"/><path d="m8 12 3 3 5-6"/>'),
  flame: svg('<path d="M12 3c1 3.5 5 5.4 5 10a5 5 0 0 1-10 0c0-2 .9-3.5 2-4.6.3 1.6 1 2.6 2 3.1-.2-3 .1-5.6 1-8.5z"/>'),
  note: svg('<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  check: svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  gear: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  play: svg('<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>'),
  pause: svg('<path d="M8 5v14M16 5v14" stroke-width="3"/>'),
  reset: svg('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>'),
  skip: svg('<path d="m5 4 10 8-10 8z"/><path d="M19 5v14"/>'),
  minus: svg('<path d="M5 12h14"/>'),
  trash: svg('<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>'),
  pin: svg('<path d="M12 17v5M9 3h6l-1 6 4 4H6l4-4z"/>'),
  search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  loc: svg('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  chev: svg('<path d="m9 6 6 6-6 6"/>'),
  x: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
  timer: svg('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>'),
  card: svg('<rect x="2.5" y="5.500" width="19" height="13" rx="3"/><path d="M2.500 10h19M15.500 14.500h2.500"/>'),
  drop: svg('<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>'),
};

/* ---------- state ---------- */
const KEY = 'dash.v1';
// Apple's system colors (indigo, blue, teal, green, orange, pink, red, yellow).
const ACCENTS = { violet: '#5e5ce6', blue: '#0a84ff', teal: '#30b0c7', green: '#30d158', orange: '#ff9f0a', pink: '#ff375f', red: '#ff453a', gold: '#f5b800' };
const HABIT_EMOJI = ['💊', '🚿', '🦷', '💪', '📚', '🧘', '🏃', '🥗', '😴', '🧴', '🛏️', '💻', '🚶', '🧹', '✍️', '📵', '🧠', '🌱', '☀️', '🎸'];
const WHEN = { am: ['Morning', '🌅'], any: ['Anytime', '☀️'], pm: ['Evening', '🌙'] };
const HABIT_IDEAS = [
  ['💊', 'Take medicine', 'am', 1], ['🚿', 'Shower', 'am', 1], ['🦷', 'Brush teeth', 'am', 2], ['🛏️', 'Make bed', 'am', 1],
  ['🧴', 'Skincare', 'pm', 1], ['💪', 'Workout', 'any', 1], ['🚶', 'Walk', 'any', 1], ['🧘', 'Meditate', 'any', 1],
  ['📖', 'Study', 'any', 1], ['💻', 'Code', 'any', 1], ['🏋️', 'Gym 3× a week', 'any', 1, 3], ['🧺', 'Laundry', 'any', 1, 1], ['🛒', 'Meal prep', 'any', 1, 1], ['📚', 'Read', 'pm', 1], ['🥗', 'Eat a real meal', 'any', 3],
  ['🧹', 'Tidy up', 'any', 1], ['✍️', 'Journal', 'pm', 1], ['📵', 'No phone in bed', 'pm', 1], ['😴', 'In bed on time', 'pm', 1],
  ['🦷', 'Floss', 'pm', 1], ['💊', 'Vitamins', 'am', 1], ['☀️', 'Get outside', 'any', 1], ['📞', 'Call family', 'any', 1],
];
const NBA_TEAMS = 'ATL BOS BKN CHA CHI CLE DAL DEN DET GS HOU IND LAC LAL MEM MIA MIL MIN NO NY OKC ORL PHI PHX POR SAC SA TOR UTAH WSH'.split(' ');
const LINK_EMOJI = ['🔗', '🐙', '📺', '📧', '📅', '🎵', '💬', '🛒', '📰', '🏀', '💼', '🤖', '📷', '🎮', '🗺️', '💳'];
const MOODS = [['😣', 'Rough'], ['😕', 'Meh'], ['😐', 'Okay'], ['🙂', 'Good'], ['😄', 'Great']];
const CD_EMOJI = ['🎉', '✈️', '🎂', '🏖️', '🎓', '🎄', '💍', '🏆', '🎟️', '📦', '🏀', '❤️'];

const DEFAULTS = () => ({
  name: '', accent: 'violet', theme: 'dark', units: 'F', location: null,
  tasks: [],
  habits: [
    { id: uid(), name: 'Take medicine', emoji: '💊', when: 'am', target: 1, log: {} },
    { id: uid(), name: 'Shower', emoji: '🚿', when: 'am', target: 1, log: {} },
    { id: uid(), name: 'Brush teeth', emoji: '🦷', when: 'am', target: 2, log: {} },
    { id: uid(), name: 'Workout', emoji: '💪', when: 'any', target: 1, log: {} },
    { id: uid(), name: 'Read', emoji: '📚', when: 'pm', target: 1, log: {} },
  ],
  widgets: { nba: true, anime: true, portfolio: true }, team: '', calUrl: '',  workCal: '', paydaySeen: '', xShifts: [], budgets: {}, notify: { on: false, work: true, brief: true, habits: true, tasks: true, bills: true, lead: 15, morning: '08:00', evening: '20:30', bed: true }, tags: ['School', 'Work', 'Personal', 'Errands'], tagFilter: '', spend: [], layout: null, shiftLog: {}, rate: 0, job: '', taxPct: 0, unpaidBreak: 0, commute: 25, payday: '', sleep: { wake: '07:30', goal: 8, buffer: 15, ready: 45 },
  kit: 'Badge, Water bottle, Lunch, Charger, Headphones', kitDone: { date: '', items: [] }, bills: [], billPaid: {},
  stocks: 'SPY, AAPL, NVDA',
  notes: [],
  links: [
    { id: uid(), title: 'Calendar', url: 'https://calendar.google.com', emoji: '📅' },
    { id: uid(), title: 'Mail', url: 'https://mail.google.com', emoji: '📧' },
    { id: uid(), title: 'GitHub', url: 'https://github.com', emoji: '🐙' },
    { id: uid(), title: 'YouTube', url: 'https://youtube.com', emoji: '📺' },
  ],
  countdowns: [{ id: uid(), title: 'New Year', date: `${new Date().getFullYear() + 1}-01-01`, emoji: '🎉', yearly: true }],
  water: { date: dkey(), count: 0 }, waterGoal: 8,
  intention: { date: dkey(), text: '' },
  focus: { mode: 'focus', running: false, endsAt: 0, remaining: 25 * 60, focusMin: 25, breakMin: 5, sessions: {} },
  moods: {},
  tab: 'home', taskFilter: 'today', hideInstall: false,
});

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (raw && typeof raw === 'object') { const d = DEFAULTS(); return { ...d, ...raw, focus: { ...d.focus, ...raw.focus }, widgets: { ...d.widgets, ...raw.widgets }, notify: { ...d.notify, ...raw.notify } }; }
  } catch { }
  return DEFAULTS();
}
let S = load();
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { toast('Storage full — export a backup'); } };
const save = () => { stamp(); persist(); markDirty(); };
// Remember deletions so a sync merge doesn't resurrect them (kept 60 days).
function tombstone(id) {
  S._deleted = S._deleted || {};
  S._deleted[id] = Date.now();
  const cutoff = Date.now() - 60 * 864e5;
  for (const k in S._deleted) if (S._deleted[k] < cutoff) delete S._deleted[k];
}

function rollDay() {
  const t = dkey();
  if (S.water.date !== t) { S.water = { date: t, count: 0 }; resnap('water'); }
  if (S.intention.date !== t) { S.intention = { date: t, text: '' }; resnap('intention'); }
}

/* =========================================================
   CLOUD SYNC (Supabase). No accounts: a long random sync code
   identifies your vault; the DB only exposes two RPCs that need it.
   ========================================================= */
const SB_URL = 'https://cwlpoykayfrpohfvzrfm.supabase.co';
const SB_KEY = 'sb_publishable_HNY1baadiiTnSl7CLRFxyg_i_RmTiYB'; // public by design
const LOCAL_ONLY = ['tab', 'taskFilter', 'hideInstall', 'tagFilter'];
let SY = (() => { try { return JSON.parse(localStorage.getItem('dash.sync')) || {}; } catch { return {}; } })();
const saveSY = () => { try { localStorage.setItem('dash.sync', JSON.stringify(SY)); } catch { } };
let syncStatus = SY.vault ? 'ok' : 'off', pushTimer = null, syncBusy = false, syncAgain = false;

async function rpc(fn, body) {
  const r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SB_KEY }, body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(`${fn} ${r.status}`);
  return r.json();
}
const newVault = () => 'dash-' + [...crypto.getRandomValues(new Uint8Array(24))].map(b => b.toString(16).padStart(2, '0')).join('');
function payload() { const o = { ...S }; LOCAL_ONLY.forEach(k => delete o[k]); return o; }
function adopt(data) {
  const keep = {}; LOCAL_ONLY.forEach(k => keep[k] = S[k]);
  const d = DEFAULTS(); S = { ...d, ...data, ...keep, focus: { ...d.focus, ...data.focus }, widgets: { ...d.widgets, ...data.widgets }, notify: { ...d.notify, ...data.notify } };
  persist(); snapshot();
}
/* Change clocks. Every setting remembers when it last changed on this device (S._m[key]) and every
   list item carries its own time (item.u), so when two devices both have changes the newer one wins
   instead of whichever device happens to be syncing. save() works these out by comparing against
   a snapshot of the last saved state, so nothing else in the app has to think about it. */
const LISTS = ['tasks', 'habits', 'notes', 'links', 'countdowns', 'bills', 'xShifts', 'spend', 'places'];
const MAPS = ['moods', 'shiftLog', 'billPaid'];
const UNCLOCKED = new Set([...LOCAL_ONLY, ...LISTS, '_m', '_mk', '_deleted', ...MAPS, 'focus']);
// The maps (mood per day, paid month per bill, hours per shift) keep a clock per entry in S._mk, so a
// removed entry stays removed after a merge instead of coming back from the other device.
const mapSig = o => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k, JSON.stringify(v)]));
const itemSig = x => { const { u, ...rest } = x; return JSON.stringify(rest); };
let SNAP = { keys: {}, items: {} };
function snapshot() {
  SNAP = { keys: {}, items: {}, maps: {} };
  for (const k of Object.keys(S)) if (!UNCLOCKED.has(k)) SNAP.keys[k] = JSON.stringify(S[k]);
  for (const k of MAPS) SNAP.maps[k] = mapSig(S[k]);
  for (const l of LISTS) for (const x of S[l] || []) SNAP.items[x.id] = itemSig(x);
}
// For changes the app makes on its own (a new day's reset, a default layout): not an edit, so no clock tick.
function resnap(k) { SNAP.keys[k] = JSON.stringify(S[k]); }
function stamp() {
  const now = Date.now(), m = S._m = S._m || {}, items = {};
  for (const k of Object.keys(S)) {
    if (UNCLOCKED.has(k)) continue;
    const j = JSON.stringify(S[k]); if (SNAP.keys[k] !== j) { SNAP.keys[k] = j; m[k] = now; }
  }
  for (const k of Object.keys(SNAP.keys)) if (!(k in S)) { delete SNAP.keys[k]; m[k] = now; }
  for (const l of LISTS) for (const x of S[l] || []) {
    const j = itemSig(x); if (SNAP.items[x.id] !== j) x.u = now;
    items[x.id] = j;
  }
  SNAP.items = items;
  const mk = S._mk = S._mk || {}, cut = now - 120 * 864e5;
  SNAP.maps = SNAP.maps || {};
  for (const k of MAPS) {
    const was = SNAP.maps[k] || {}, cur = mapSig(S[k]), c = mk[k] = mk[k] || {};
    for (const e of new Set([...Object.keys(was), ...Object.keys(cur)])) if (was[e] !== cur[e]) c[e] = now;
    for (const e in c) if (c[e] < cut) delete c[e];
    SNAP.maps[k] = cur;
  }
}
snapshot();
// Merge for when both sides changed: lists are joined by id, the newer edit of anything wins
// (the local one when there's no telling), and a deletion sticks unless the item was edited after it.
function merge(local, remote) {
  const dead = { ...(remote._deleted || {}) };
  for (const [id, t] of Object.entries(local._deleted || {})) dead[id] = Math.max(t, dead[id] || 0);
  const lm = local._m || {}, rm = remote._m || {}, m = { ...rm, ...lm };
  const out = { ...remote, ...local, _deleted: dead };
  for (const k of new Set([...Object.keys(lm), ...Object.keys(rm)])) {
    if (UNCLOCKED.has(k)) { delete m[k]; continue; }
    const src = (rm[k] || 0) > (lm[k] || 0) ? remote : local;
    if (k in src) out[k] = src[k]; else delete out[k];
    m[k] = Math.max(rm[k] || 0, lm[k] || 0);
  }
  out._m = m;
  const newer = (x, r) => (r.u || 0) > (x.u || 0);
  for (const k of LISTS) {
    const rmap = new Map((remote[k] || []).map(x => [x.id, x])), seen = new Set(), list = [];
    for (const x of local[k] || []) {
      const r = rmap.get(x.id); seen.add(x.id);
      if (!r) list.push(x);
      else if (k === 'habits') { const [a, b] = newer(x, r) ? [r, x] : [x, r]; list.push({ ...a, log: { ...b.log, ...a.log } }); }
      else if (k === 'notes' && !x.u && !r.u) list.push((r.updated || 0) > (x.updated || 0) ? r : x);
      else list.push(newer(x, r) ? r : x);
    }
    for (const r of remote[k] || []) if (!seen.has(r.id)) list.push(r);
    out[k] = list.filter(x => !(dead[x.id] && dead[x.id] >= (x.u || 0)));
  }
  // Per entry, the side that changed it last wins, including when that change was removing it.
  const lk = local._mk || {}, rk = remote._mk || {}; out._mk = {};
  for (const k of MAPS) {
    const L = local[k] || {}, R = remote[k] || {}, lc = lk[k] || {}, rc = rk[k] || {}, o = {}, c = { ...rc };
    for (const e in lc) c[e] = Math.max(lc[e], c[e] || 0);
    for (const e of new Set([...Object.keys(L), ...Object.keys(R)])) {
      const src = (rc[e] || 0) > (lc[e] || 0) ? R : (lc[e] || 0) > (rc[e] || 0) ? L : (e in L ? L : R);
      if (e in src) o[e] = src[e];
    }
    out[k] = o; out._mk[k] = c;
  }
  const ss = { ...(remote.focus?.sessions || {}) };
  for (const [k, v] of Object.entries(local.focus?.sessions || {})) ss[k] = Math.max(v, ss[k] || 0);
  out.focus = { ...local.focus, sessions: ss };
  return out;
}
function markDirty() {
  queueReminders();
  if (!SY.vault) return;
  SY.dirty = true; SY.gen = (SY.gen || 0) + 1; saveSY();
  clearTimeout(pushTimer); pushTimer = setTimeout(syncNow, 1500);
}
function setSyncStatus(s) {
  syncStatus = s;
  $$('[data-sync-dot]').forEach(el => el.dataset.syncDot = s);
  const t = $('#sync-text'); if (t) t.textContent = syncLabel();
}
function syncLabel() {
  if (!SY.vault) return 'Off';
  if (syncStatus === 'syncing') return 'Syncing…';
  if (syncStatus === 'error') return 'Couldn’t sync — will retry';
  if (syncStatus === 'offline') return 'Offline — will sync later';
  return SY.last ? `Synced ${ago(SY.last).toLowerCase()}` : 'Ready';
}
async function syncNow() {
  if (!SY.vault) return;
  if (!navigator.onLine) return setSyncStatus('offline');
  if (syncBusy) { syncAgain = true; return; }
  // Don't swap data out from under an open editor; try again shortly.
  if ($('#sheet-root').innerHTML && !SY.dirty) { clearTimeout(pushTimer); pushTimer = setTimeout(syncNow, 4000); return; }
  syncBusy = true; setSyncStatus('syncing');
  try {
    for (let attempt = 0; attempt < 3; attempt++) {
      const [remote] = await rpc('dash_pull', { vault: SY.vault });
      let changed = false;
      if (remote && remote.rev !== SY.rev) {
        if (SY.dirty) { S = { ...merge(payload(), remote.data), ...Object.fromEntries(LOCAL_ONLY.map(k => [k, S[k]])) }; snapshot(); }
        else adopt(remote.data);
        SY.rev = remote.rev; persist(); changed = true;
      }
      if (SY.dirty || !remote) {
        const gen = SY.gen;
        const [res] = await rpc('dash_push', { vault: SY.vault, payload: payload(), base_rev: remote ? remote.rev : 0 });
        if (!res.ok) continue; // someone else wrote in between → pull, merge, retry
        SY.rev = res.rev; if (SY.gen === gen) SY.dirty = false; else syncAgain = true;
      }
      SY.last = Date.now(); saveSY();
      if (changed) softRender();
      setSyncStatus('ok');
      break;
    }
    if (syncStatus === 'syncing') setSyncStatus('error');
  } catch { setSyncStatus('error'); }
  syncBusy = false;
  if (syncAgain) { syncAgain = false; syncNow(); }
}
// Re-render unless the user is typing in the page.
function softRender() {
  applyTheme(); logShifts();
  if ($('#sheet-root').innerHTML || document.activeElement?.closest?.('#view input, #view textarea')) return;
  render();
}
async function enableSync() {
  SY = { vault: newVault(), rev: 0, dirty: true }; saveSY();
  await syncNow();
  render(); if (syncStatus === 'ok') toast('Cloud sync is on ☁️');
}
async function joinSync(code) {
  code = code.trim();
  if (!/^dash-[0-9a-f]{48}$/.test(code)) return toast('That doesn’t look like a sync code');
  try {
    const [remote] = await rpc('dash_pull', { vault: code });
    if (!remote) return toast('No dashboard found for that code');
    if (!confirm('Replace what’s on this device with your synced dashboard?')) return;
    SY = { vault: code, rev: remote.rev, dirty: false, last: Date.now() }; saveSY();
    adopt(remote.data); setSyncStatus('ok'); render(true); toast('Synced ☁️');
  } catch { toast('Couldn’t reach the sync server'); }
}

/* =========================================================
   ACCOUNTS: Google / GitHub sign-in. A sign-in is just a nicer way to
   find your vault: the dash-auth function verifies who you are and
   returns the vault code tied to that account.
   ========================================================= */
const GOOGLE_CLIENT_ID = '179677240847-tfa1bts2arm25d1vptjb6cqltpqpbm9v.apps.googleusercontent.com';
const authCall = async body => {
  const r = await fetch(`${SB_URL}/functions/v1/dash-auth`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` }, body: JSON.stringify(body),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(j.error || r.status);
  return j;
};
function googleSignIn() {
  const nonce = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
  try { localStorage.setItem('dash.nonce', nonce); } catch { }
  const q = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID, response_type: 'id_token', scope: 'openid profile email',
    redirect_uri: location.origin + location.pathname, nonce, prompt: 'select_account',
  });
  location.href = 'https://accounts.google.com/o/oauth2/v2/auth?' + q;
}
async function finishGoogle(idToken) {
  const nonce = localStorage.getItem('dash.nonce'); localStorage.removeItem('dash.nonce');
  toast('Signing you in…');
  try { const { ticket } = await authCall({ action: 'google', id_token: idToken, nonce }); await redeemTicket(ticket); }
  catch { toast('Google sign-in didn’t work — try again'); }
}
let ghPoll = null;
async function githubSignIn() {
  let d;
  try { d = await authCall({ action: 'gh_start' }); } catch { return toast('Couldn’t reach GitHub — try again'); }
  if (!d.user_code) return toast('Couldn’t reach GitHub — try again');
  ghPoll = { device: d.device_code, interval: (d.interval || 5) * 1000, until: Date.now() + (d.expires_in || 900) * 1000 };
  openSheet(`
    <div class="sheet-title">Sign in with GitHub</div>
    <p class="muted">GitHub will ask for this code. Tap the button to copy it and open GitHub, paste it there, then come back.</p>
    <div class="gh-code">${esc(d.user_code)}</div>
    <div class="btn-row"><button class="btn" data-a="ghOpen" data-code="${esc(d.user_code)}">Copy code & open GitHub</button></div>
    <p class="muted" style="text-align:center;margin-top:14px">Waiting for you to approve…</p>`, { onClose: () => { ghPoll = null; } });
  setTimeout(pollGithub, ghPoll.interval);
}
async function pollGithub() {
  const p = ghPoll; if (!p || p.busy) return;
  if (Date.now() > p.until) { ghPoll = null; closeSheet(); return toast('That code expired — try again'); }
  p.busy = true;
  try {
    const r = await authCall({ action: 'gh_poll', device_code: p.device });
    if (r.ticket) { ghPoll = null; closeSheet(); await redeemTicket(r.ticket); return; }
    if (r.reason === 'slow_down') p.interval += 5000;
    if (r.reason === 'expired_token' || r.reason === 'access_denied') { ghPoll = null; closeSheet(); return toast('GitHub sign-in was cancelled'); }
  } catch { }
  p.busy = false;
  if (ghPoll === p) setTimeout(pollGithub, p.interval);
}
async function redeemTicket(ticket) {
  const mine = SY.vault || newVault();
  let r;
  try { r = await authCall({ action: 'redeem', ticket, vault: mine }); } catch { return toast('Sign-in expired — try again'); }
  const account = { ...(SY.account || {}), name: (SY.account && SY.account.name) || r.name, [r.provider]: true };
  if (r.vault === mine) {
    // New sign-in → now tied to this device's data (or an extra login for the same account).
    if (!SY.vault) SY = { vault: mine, rev: 0, dirty: true };
    SY.account = account; saveSY();
    if (!S.name && r.provider === 'google') { S.name = String(r.name).slice(0, 24); persist(); }
    await syncNow();
    toast(r.existing ? `Welcome back, ${r.name}` : `Signed in as ${r.name} ✓`);
  } else {
    // This sign-in already has a dashboard saved from another device.
    const hasLocal = SY.vault || S.tasks.length || S.notes.length;
    if (hasLocal && !confirm(`${r.name} already has a Dash saved. Replace what’s on this device with it?`)) return toast('Sign-in cancelled');
    try {
      const [remote] = await rpc('dash_pull', { vault: r.vault });
      if (remote) { SY = { vault: r.vault, rev: remote.rev, dirty: false, last: Date.now(), account: { name: r.name, [r.provider]: true } }; saveSY(); adopt(remote.data); }
      else { SY = { vault: r.vault, rev: 0, dirty: true, account: { name: r.name, [r.provider]: true } }; saveSY(); await syncNow(); }
      setSyncStatus('ok'); toast(`Welcome back, ${r.name}`);
    } catch { return toast('Couldn’t load your saved Dash — try again'); }
  }
  CAL = {}; applyTheme(); render(true);
}
const AUTH_ICONS = {
  google: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#4285F4" d="M23 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.2a5.300 5.300 0 0 1-2.300 3.500v2.900h3.700c2.200-2 3.400-5 3.400-8.500z"/><path fill="#34A853" d="M12 23.500c3.100 0 5.700-1 7.600-2.800l-3.700-2.900c-1 .700-2.300 1.100-3.900 1.100-3 0-5.500-2-6.400-4.700H1.800v3A11.500 11.500 0 0 0 12 23.500z"/><path fill="#FBBC05" d="M5.600 14.200a6.900 6.900 0 0 1 0-4.400v-3H1.800a11.500 11.500 0 0 0 0 10.400z"/><path fill="#EA4335" d="M12 5.100c1.700 0 3.200.6 4.400 1.700l3.300-3.300A11.500 11.500 0 0 0 1.800 6.800l3.800 3c.9-2.700 3.400-4.700 6.400-4.700z"/></svg>',
  github: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12 .5a11.500 11.500 0 0 0-3.600 22.400c.6.100.8-.2.800-.600v-2c-3.200.700-3.900-1.400-3.900-1.400-.5-1.300-1.300-1.700-1.300-1.700-1-.700.100-.700.100-.700 1.200.100 1.800 1.200 1.800 1.200 1 1.800 2.700 1.300 3.400 1 .1-.800.4-1.300.7-1.600-2.600-.300-5.300-1.300-5.300-5.700 0-1.300.5-2.300 1.200-3.100-.1-.300-.5-1.500.1-3.100 0 0 1-.300 3.200 1.200a11 11 0 0 1 5.800 0C17.200 4.700 18.200 5 18.200 5c.6 1.600.2 2.800.1 3.100.8.800 1.200 1.800 1.200 3.100 0 4.400-2.700 5.400-5.300 5.700.4.400.8 1.100.8 2.200v3.200c0 .400.200.700.800.600A11.500 11.500 0 0 0 12 .5z"/></svg>',
};

/* =========================================================
   NOTIFICATIONS. The app works out the next week's reminders and uploads them;
   the server sends each one at its time as a push notification.
   ========================================================= */
const pushCall = async body => {
  const r = await fetch(`${SB_URL}/functions/v1/dash-push`, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({})); if (!r.ok || j.error) throw new Error(j.error || r.status); return j;
};
const pushHere = () => { try { return localStorage.getItem('dash.push') || ''; } catch { return ''; } };
const canPush = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const atTime = (day, hhmm) => { const [h, m] = String(hhmm || '08:00').split(':').map(Number); const d = parseKey(day); d.setHours(h || 0, m || 0, 0, 0); return d.getTime(); };
/* ---------- sleep: when to be in bed for 7, 8 or 9 hours ---------- */
const sleepCfg = () => ({ wake: '07:30', goal: 8, buffer: 15, ready: 45, ...(S.sleep || {}) });
// When you need to be up on a given day: your usual wake time, or earlier if a shift needs it.
function wakeFor(day) {
  const c = sleepCfg(), usual = atTime(day, c.wake);
  const sh = shifts().filter(e => !e.allDay && dkey(new Date(e.start)) === day).sort((a, b) => a.start - b.start)[0];
  if (sh) { const need = sh.start - ((S.commute || 0) + (+c.ready || 0)) * 6e4; if (need < usual) return { at: need, shift: sh }; }
  return { at: usual, shift: null };
}
// In bed this long before waking, for h hours of sleep plus the time it takes to drift off.
const bedFor = (wake, h) => wake - h * 36e5 - (+sleepCfg().buffer || 0) * 6e4;
function sleepPlan(now = Date.now()) {
  const today = dkey(new Date(now)), w0 = wakeFor(today);
  // Still the night before today's wake-up (more than 4 hours to go)? Plan for today, otherwise for tomorrow.
  const day = now < w0.at - 4 * 36e5 ? today : dkey(addDays(new Date(now), 1));
  const w = day === today ? w0 : wakeFor(day);
  return { day, ...w, beds: [9, 8, 7].map(h => ({ h, at: bedFor(w.at, h) })) };
}
const hmin = ms => { const m = Math.max(0, Math.round(ms / 6e4)), h = Math.floor(m / 60); return h ? `${h}h${m % 60 ? ' ' + (m % 60) + 'm' : ''}` : `${m}m`; };
const RELEASES = [
  ['2026-12-02', '🎧', 'Spotify Wrapped', 'Music · date expected'], ['2026-12-10', '🏆', 'The Game Awards', 'Games'],
  ['2026-12-11', '🎬', 'Jumanji 3', 'Movie'], ['2026-12-18', '🎬', 'Avengers: Doomsday', 'Movie'], ['2026-12-18', '🎬', 'Dune: Part Three', 'Movie'],
  ['2027-01-07', '🎌', 'Ichibancon', 'Concord · thru Jan 10'], ['2027-01-15', '🎬', 'Children of Blood and Bone', 'Movie'],
  ['2027-01-16', '🏈', 'NFL Wild Card weekend', 'Playoffs start'], ['2027-01-16', '🎌', 'Madoka Magica: Walpurgisnacht Rising', 'In theaters thru Jan 19'],
  ['2027-01-29', '🎌', 'Witch on the Holy Night', 'Anime film'], ['2027-02-04', '🎮', 'Metro 2039', 'Game'], ['2027-02-11', '🏀', 'NBA trade deadline', 'NBA'],
  ['2027-02-12', '🎬', 'Narnia: The Magician’s Nephew', 'Movie'], ['2027-02-14', '🏈', 'Super Bowl LXI', 'SoFi Stadium'],
  ['2027-02-18', '🎮', 'Persona 4 Revival', 'Game'], ['2027-02-21', '🏀', 'NBA All-Star Game', 'Phoenix'], ['2027-02-23', '🎮', 'Fable', 'Game'],
  ['2027-02-27', '⚡', 'Pokémon Day', 'Pokémon Presents expected'], ['2027-03-19', '🎬', 'Sonic the Hedgehog 4', 'Movie'],
  ['2027-03-19', '🏀', 'March Madness in Charlotte', 'Spectrum Center · Mar 19 & 21'], ['2027-03-26', '🎬', 'Godzilla x Kong: Supernova', 'Movie'],
  ['2027-03-26', '🎌', 'Triad Anime Con', 'Winston-Salem · thru Mar 28'], ['2027-04-17', '🏀', 'NBA playoffs start', 'NBA'],
  ['2027-04-29', '🏈', 'NFL Draft', 'Washington DC'], ['2027-04-30', '🎬', 'The Legend of Zelda', 'Live-action movie'],
  ['2027-05-20', '🎮', 'God of War Laufey', 'PS5'], ['2027-05-28', '🎬', 'Star Wars: Starfighter', 'Movie'], ['2027-05-28', '🎌', 'Animazement', 'Raleigh · thru May 30'],
  ['2027-06-18', '🎬', 'Spider-Man: Beyond the Spider-Verse', 'Movie'], ['2027-06-30', '🎬', 'Shrek 5', 'Movie'], ['2027-07-09', '🎬', 'Man of Tomorrow', 'DC movie'],
  ['2027-07-23', '🎬', 'A Minecraft Movie 2', 'Movie'], ['2027-07-30', '🎬', 'A Quiet Place Part III', 'Movie'],
];
function releasesCard() {
  const t = dkey(), have = new Set(S.countdowns.map(c => c.title.toLowerCase()));
  const up = RELEASES.filter(r => r[0] >= t).slice(0, 5);
  if (!up.length) return '<span id="releases" hidden></span>';
  const when = k => { const n = dayDiff(new Date(), parseKey(k)); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n < 60 ? `${n}d` : `${Math.round(n / 7)}w`; };
  return `<section class="card" id="releases">${secHead('🍿 Coming soon')}
    <div class="rel-list">${up.map(([k, ic, title, sub]) => `<div class="rel"><span class="rel-ic">${ic}</span><span class="rel-t"><b>${esc(title)}</b><small>${parseKey(k).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })} · ${esc(sub)}</small></span><span class="rel-d">${when(k)}</span>
      ${have.has(title.toLowerCase()) ? '<span class="rel-add on" aria-label="Countdown added">✓</span>' : `<button class="rel-add" data-a="relCountdown" data-k="${k}" data-t="${esc(title)}" data-e="${ic}" aria-label="Add a countdown for ${esc(title)}">+</button>`}</div>`).join('')}</div>
  </section>`;
}
function sleepCard() {
  const now = Date.now(), p = sleepPlan(now), c = sleepCfg();
  const goal = p.beds.find(b => b.h === +c.goal) || p.beds[1];
  const pick = goal.at > now ? goal : p.beds.find(b => b.at > now);
  const left = p.at - now - (+c.buffer || 0) * 6e4;
  const head = pick
    ? `<b>In bed by ${tm(pick.at)}</b><span>${pick.h} hours of sleep · ${pick.at - now < 36e5 ? `<em>in ${hmin(pick.at - now)}</em>` : `in ${hmin(pick.at - now)}`}</span>`
    : `<b>Get to bed now</b><span>${left > 0 ? `You’d still get about ${hmin(left)}` : 'Your wake-up is close'}</span>`;
  const why = p.shift ? `Up at <b>${tm(p.at)}</b> for your ${tm(p.shift.start)} shift · ${S.commute || 0} min drive + ${c.ready} min to get ready`
    : `Up at <b>${tm(p.at)}</b> ${dayDiff(new Date(now), parseKey(p.day)) === 0 ? 'today' : 'tomorrow'}`;
  const nowWake = [7, 8, 9].map(h => ({ h, at: now + h * 36e5 + (+c.buffer || 0) * 6e4 }));
  const late = !pick, bar = late ? '' : (() => {
    // A night timeline: the three bedtimes and your wake-up, with "now" marked
    const a = Math.min(now, p.beds[0].at) - 30 * 6e4, z = p.at, x = t => Math.max(0, Math.min(100, (t - a) / (z - a) * 100)).toFixed(1);
    return `<div class="sl-bar" aria-hidden="true"><i style="left:${x(pick.at)}%;right:${(100 - x(p.at)).toFixed(1)}%"></i>${now > a ? `<b style="left:${x(now)}%"></b>` : ''}<span style="left:${x(p.at)}%">☀️</span></div>`;
  })();
  return `<section class="card" id="sleep">${secHead('😴 Sleep', `<button class="link-btn" data-a="sleepSheet">Wake ${esc(tm(atTime(dkey(), c.wake)))} ✎</button>`)}
    <div class="sl-head">${head}</div>
    ${late
      ? `<div class="sl-sub">If you fall asleep now, set an alarm for</div><div class="sl-opts">${nowWake.map(w => `<div class="sl-opt ${w.at <= p.at ? 'on' : ''}"><small>${w.h} hours</small><b>${tm(w.at)}</b></div>`).join('')}</div>`
      : `<div class="sl-opts">${p.beds.map(b => `<div class="sl-opt ${b.at <= now ? 'past' : ''} ${b.h === pick.h ? 'on' : ''}"><small>${b.h} hours</small><b>${tm(b.at)}</b></div>`).join('')}</div>${bar}`}
    <div class="sl-why">${why}</div>
    ${late ? '' : `<div class="sl-now"><small>Going to bed right now?</small> Wake at <b>${tm(nowWake[0].at)}</b> for 7h, <b>${tm(nowWake[1].at)}</b> for 8h, <b>${tm(nowWake[2].at)}</b> for 9h</div>`}
  </section>`;
}
function sleepSheet() {
  const c = sleepCfg();
  openSheet(`
    <div class="sheet-head"><div class="sheet-title" style="margin:0">Sleep</div><div class="spacer"></div><button class="ghost" data-a="closeSheet">Done</button></div>
    <p class="muted" style="font-size:13px;margin:0 0 6px">Adults do best on 7 to 9 hours. On work days Dash wakes you early enough for your shift if it needs to.</p>
    <label class="label">Usual wake-up time</label>
    <input class="input" type="time" id="sl-wake" data-change="sleepWake" value="${esc(c.wake)}">
    <label class="label">Hours you aim for</label>
    <div class="chips" id="sl-goal">${[7, 8, 9].map(h => `<button type="button" class="chip ${+c.goal === h ? 'on' : ''}" data-a="sleepGoal" data-v="${h}">${h} hours</button>`).join('')}</div>
    <div class="grid2">
      <div><label class="label">Minutes to fall asleep</label><input class="input" type="number" inputmode="numeric" min="0" max="90" id="sl-buffer" data-change="sleepNum" data-k="buffer" value="${c.buffer}"></div>
      <div><label class="label">Minutes to get ready for work</label><input class="input" type="number" inputmode="numeric" min="0" max="180" id="sl-ready" data-change="sleepNum" data-k="ready" value="${c.ready}"></div>
    </div>`, { onClose: () => render() });
}

function buildReminders() {
  const N = S.notify || {}, now = Date.now(), out = [], all = shifts().filter(e => !e.allDay);
  const add = (at, title, body, tag) => { if (at > now + 30e3 && at < now + 8 * 864e5) out.push({ at: new Date(at).toISOString(), title, body: body || '', tag }); };
  for (let i = 0; i < 7; i++) {
    const day = dkey(addDays(new Date(), i)), today = i === 0;
    const sh = all.filter(e => dkey(new Date(e.start)) === day), due = S.tasks.filter(t => !t.done && t.due === day);
    const bills = (S.bills || []).filter(b => dkey(billDue(b).date) === day), pd = nextPayday(), payday = pd && dkey(pd) === day;
    // Morning brief: what the day holds
    if (N.brief) {
      const bits = [];
      if (sh.length) bits.push(`Work ${tm(sh[0].start)}–${tm(sh[sh.length - 1].end)}`); else if (all.length) bits.push('No shift today');
      if (due.length) bits.push(`${due.length} task${due.length === 1 ? '' : 's'} due`);
      if (bills.length) bits.push(`${bills.map(b => b.name).join(', ')} due`);
      if (payday) bits.push('Payday 💵');
      const am = N.habits ? routineList('am', day).length : 0; if (am) bits.push(`🌅 ${am} in your morning routine`);
      if (bits.length) add(atTime(day, N.morning), 'Today', bits.join(' · '), 'brief-' + day);
    }
    // Work: time to leave, and a heads-up the evening before
    if (N.work) for (const e of sh) {
      const pl = fromPlace(), go = leaveAt(e.start, pl), others = allPlaces().filter(x => x.id !== pl.id && x.mins);
      const body = [S.early ? `Be there ${tm(arriveAt(e.start))}` : '', `Shift ${tm(e.start)} – ${tm(e.end)}`, ...others.map(x => `From ${x.name}: ${tm(leaveAt(e.start, x))}`)].filter(Boolean).join(' · ');
      add(go - (+N.lead || 15) * 6e4, pl.mins ? `Leave ${allPlaces().length > 1 ? pl.name + ' ' : ''}by ${tm(go)}` : `Shift in ${(+N.lead || 15) + (S.early || 0)} min`, body, 'leave-' + e.start);
      // Dash may have the wrong idea of where you are. Anywhere with a longer drive gets its own, earlier heads-up.
      for (const x of others) { const gx = leaveAt(e.start, x); if (go - gx >= 5 * 6e4) add(gx - (+N.lead || 15) * 6e4, `At ${x.name}? Leave by ${tm(gx)}`, `Shift ${tm(e.start)} – ${tm(e.end)} · From ${pl.name}: ${tm(go)}`, 'leave-' + e.start + x.id); }
      const wk = wakeFor(day), early = wk.shift && wk.shift.start === e.start;
      add(atTime(dkey(addDays(parseKey(day), -1)), '20:00'), `Work tomorrow ${tm(e.start)} – ${tm(e.end)}`, early ? `Up at ${tm(wk.at)} · in bed by ${tm(bedFor(wk.at, +sleepCfg().goal || 8))} for ${+sleepCfg().goal || 8} hours of sleep` : 'Pack what you need tonight', 'eve-' + e.start);
    }
    // Habits: each habit's own reminder time, plus one evening nudge
    if (N.habits) {
      for (const h of S.habits) if (h.remind && hDue(h, day) && !hSkip(h, day) && !(today && hOk(h)) && !(isWeekly(h) && weekMet(h))) add(atTime(day, h.remind), `${h.emoji} ${h.name}`, isWeekly(h) ? `${weekDone(h)}/${weekGoal(h)} this week` : 'Tap to check it off', 'habit-' + h.id + day);
      // The night note: your night routine, anything else still open, and a look at tomorrow's shift.
      const night = routineList('pm', day).filter(h => !(today && hDone(h, day)));
      const rest = today ? dueHabits(day).filter(h => !hOk(h) && (h.when || 'any') !== 'pm') : [];
      const tmr = all.find(e => dkey(new Date(e.start)) === dkey(addDays(parseKey(day), 1)));
      const tmrTxt = tmr && !N.work ? `Tomorrow: work ${tm(tmr.start)} – ${tm(tmr.end)}${fromPlace().mins ? `, leave ${tm(leaveAt(tmr.start))}` : ''}` : '';
      if (night.length) add(atTime(day, N.evening), `🌙 Night routine · ${night.length}`, [night.slice(0, 4).map(h => h.name).join(', '), rest.length ? `+${rest.length} more left` : '', tmrTxt].filter(Boolean).join(' · '), 'habits-' + day);
      else if (rest.length) add(atTime(day, N.evening), `${rest.length} habit${rest.length === 1 ? '' : 's'} left today`, [rest.slice(0, 4).map(h => h.name).join(', '), tmrTxt].filter(Boolean).join(' · '), 'habits-' + day);
    }
    // Bedtime: 30 minutes before you need to be in bed for your sleep goal
    if (N.bed) {
      const wk = wakeFor(dkey(addDays(parseKey(day), 1))), g = +sleepCfg().goal || 8, bed = bedFor(wk.at, g);
      add(bed - 30 * 6e4, `😴 Bed in 30 min`, `In bed by ${tm(bed)} for ${g} hours · up at ${tm(wk.at)}${wk.shift ? ` for your ${tm(wk.shift.start)} shift` : ''}`, 'bed-' + day);
    }
    // Tasks with a due date: a midday nudge on the day
    if (N.tasks && due.length) add(atTime(day, '13:00'), `${due.length} task${due.length === 1 ? '' : 's'} due today`, due.slice(0, 3).map(t => t.text).join(' · '), 'tasks-' + day);
    // Bills: the evening before
    if (N.bills) for (const b of bills) add(atTime(dkey(addDays(parseKey(day), -1)), '18:00'), `${b.emoji || '🧾'} ${b.name} due tomorrow`, b.amount ? `$${b.amount}` : '', 'bill-' + b.id + day);
  }
  return out.sort((a, b) => a.at.localeCompare(b.at));
}
let remTimer = null, remSig = '';
function queueReminders(ms = 4000) {
  if (!(S.notify && S.notify.on) || !SY.vault) return;
  clearTimeout(remTimer); remTimer = setTimeout(() => uploadReminders(), ms);
}
async function uploadReminders(force) {
  if (!(S.notify && S.notify.on) || !SY.vault || !navigator.onLine) return;
  const items = buildReminders(), sig = JSON.stringify(items);
  if (!force && sig === remSig) return;
  try { await pushCall({ action: 'schedule', vault: SY.vault, items }); remSig = sig; } catch { }
}
async function enablePush() {
  if (!canPush()) return toast(isIOS() && !isStandalone() ? 'Open Dash from its Home Screen icon first' : 'This browser can’t show notifications');
  // Ask right away: iPhone only shows the prompt straight after a tap.
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') return toast('Notifications are off for Dash — turn them on in iPhone Settings');
  try {
    if (!SY.vault) { await enableSync(); if (!SY.vault) throw new Error('sync'); }
    const { publicKey } = await pushCall({ action: 'key' });
    const raw = atob(publicKey.replace(/-/g, '+').replace(/_/g, '/')), key = Uint8Array.from(raw, c => c.charCodeAt(0));
    const reg = await navigator.serviceWorker.ready;
    const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
    await pushCall({ action: 'subscribe', vault: SY.vault, endpoint: sub.endpoint });
    try { localStorage.setItem('dash.push', sub.endpoint); } catch { }
    S.notify = { ...S.notify, on: true }; save(); render();
    await uploadReminders(true);
    await pushCall({ action: 'test', vault: SY.vault });
    toast('Notifications on — a test is on its way');
  } catch { toast('Couldn’t turn notifications on — try again'); }
}
async function disablePush() {
  const ep = pushHere();
  try { const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription(); if (sub) await sub.unsubscribe(); } catch { }
  try { if (ep) await pushCall({ action: 'unsubscribe', endpoint: ep }); } catch { }
  localStorage.removeItem('dash.push');
  render(); toast('Notifications off on this device');
}

/* ---------- theme ---------- */
function applyTheme() {
  const root = document.documentElement;
  root.dataset.theme = S.theme;
  root.style.setProperty('--accent', ACCENTS[S.accent] || ACCENTS.violet);
  const dark = S.theme === 'dark' || (S.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  $('meta[name=theme-color]').content = dark ? '#000000' : '#f2f2f7';
}
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);

/* ---------- small components ---------- */
function ring(pct, size = 84, stroke = 9) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, h = size / 2;
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <circle class="ring-bg" cx="${h}" cy="${h}" r="${r}" stroke-width="${stroke}"/>
    <circle class="ring-fg" cx="${h}" cy="${h}" r="${r}" stroke-width="${stroke}" stroke-dasharray="${c.toFixed(2)}"
      stroke-dashoffset="${(c * (1 - Math.min(1, pct))).toFixed(2)}" transform="rotate(-90 ${h} ${h})"/></svg>`;
}
const RING_C = ['#fa114f', '#92e82a', '#1eeaef'];
function rings(vals, size = 112, stroke = 13, gap = 2.5) {
  const h = size / 2;
  return `<svg class="rings" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${vals.map((v, i) => {
    const r = h - stroke / 2 - i * (stroke + gap), c = 2 * Math.PI * r, p = Math.max(0, v);
    const lap = Math.min(1, p), over = Math.min(1, Math.max(0, p - 1));
    return `<g style="--rc:${RING_C[i]}" class="${p >= 1 ? 'closed' : ''}"><circle class="rg-bg" cx="${h}" cy="${h}" r="${r}" stroke-width="${stroke}"/>
      <circle class="rg-fg" cx="${h}" cy="${h}" r="${r}" stroke-width="${stroke}" stroke-dasharray="${c.toFixed(2)}" style="--c:${c.toFixed(2)}"
        stroke-dashoffset="${(c * (1 - lap)).toFixed(2)}" transform="rotate(-90 ${h} ${h})"/>${over ? `
      <circle class="rg-fg rg-over" cx="${h}" cy="${h}" r="${r}" stroke-width="${stroke}" stroke-dasharray="${c.toFixed(2)}" style="--c:${c.toFixed(2)}"
        stroke-dashoffset="${(c * (1 - over)).toFixed(2)}" transform="rotate(-90 ${h} ${h})"/>` : ''}</g>`;
  }).join('')}</svg>`;
}
let ringsDrawn = false;
const secHead = (title, action = '') => `<div class="sec-head"><h2>${title}</h2>${action}</div>`;
const emojiPicker = (list, current) => `
  <div class="chips" data-group="emoji">
    ${list.map(e => `<button type="button" class="chip emoji ${e === current ? 'on' : ''}" data-a="pickChip" data-v="${e}">${e}</button>`).join('')}
  </div>
  <input class="input" name="emoji" value="${esc(current)}" maxlength="4" placeholder="Or type any emoji" style="margin-top:10px">`;

/* ---------- tasks helpers ---------- */
const taskSort = (a, b) => (a.due || '9999').localeCompare(b.due || '9999') || (b.priority || 0) - (a.priority || 0) || a.created - b.created;
function dueLabel(due) {
  if (!due) return null;
  const n = dayDiff(new Date(), parseKey(due));
  if (n < 0) return { t: n === -1 ? 'Yesterday' : `${-n}d overdue`, c: 'over' };
  if (n === 0) return { t: 'Today', c: 'today' };
  if (n === 1) return { t: 'Tomorrow', c: '' };
  if (n < 7) return { t: fmtDate(due, { weekday: 'long' }), c: '' };
  return { t: fmtDate(due), c: '' };
}
function todayTasks() {
  const t = dkey();
  const open = S.tasks.filter(x => !x.done && x.due && x.due <= t);
  const done = S.tasks.filter(x => x.done && x.doneAt === t);
  return { open, done, total: open.length + done.length };
}
function taskRow(t) {
  const d = dueLabel(t.due);
  const bits = [
    d && !t.done ? `<span class="due ${d.c}">${d.t}</span>` : '',
    t.repeat && !t.done ? `<span class="rep">🔁 ${REPEATS[t.repeat]}</span>` : '',
    t.tag ? `<span class="tag">${esc(t.tag)}</span>` : '',
    t.priority ? `<span class="prio">${'!'.repeat(t.priority)}</span>` : '',
  ].join('');
  return `<div class="swipe" data-tid="${t.id}">
    <div class="swipe-bg"><span class="l">${I.check} ${t.done ? 'Undo' : 'Done'}</span><span class="r">Delete ${I.trash}</span></div>
    <div class="task ${t.done ? 'done' : ''} p${t.priority || 0}">
      <button class="check" data-a="toggleTask" data-id="${t.id}" aria-label="${t.done ? 'Mark incomplete' : 'Complete'}">${I.check}</button>
      <div class="task-body" data-a="editTask" data-id="${t.id}"><div class="task-text">${esc(t.text)}</div>${bits ? `<div class="task-meta">${bits}</div>` : ''}</div>
    </div>
  </div>`;
}
const REPEATS = { daily: 'Daily', weekdays: 'Weekdays', weekly: 'Weekly', monthly: 'Monthly' };
function nextDue(t) {
  const base = parseKey(t.due || dkey()), today = parseKey(dkey()), day = base.getDate();
  let d = base;
  const step = () => {
    if (t.repeat === 'daily') d = addDays(d, 1);
    else if (t.repeat === 'weekly') d = addDays(d, 7);
    else if (t.repeat === 'weekdays') { do d = addDays(d, 1); while (d.getDay() === 0 || d.getDay() === 6); }
    else { const m = new Date(d.getFullYear(), d.getMonth() + 1, 1); m.setDate(Math.min(day, new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate())); d = m; }
  };
  step(); while (d <= today) step();
  return dkey(d);
}
function setTaskDone(id, done) {
  const t = S.tasks.find(x => x.id === id); if (!t) return null;
  t.done = done; t.doneAt = done ? dkey() : null; t.doneTs = done ? Date.now() : null;
  let msg = null;
  if (done && t.repeat) {
    const next = { ...t, id: uid(), done: false, doneAt: null, doneTs: null, due: nextDue(t), created: Date.now() };
    S.tasks.push(next); t.spawned = next.id; msg = `Next: ${dueLabel(next.due).t}`;
  } else if (!done && t.spawned) {
    const sp = S.tasks.find(x => x.id === t.spawned && !x.done);
    if (sp) { S.tasks = S.tasks.filter(x => x !== sp); tombstone(sp.id); }
    t.spawned = null;
  }
  save();
  return msg;
}
// Find an existing tag ignoring case, or add a new one.
function useTag(name) {
  S.tags = S.tags || [];
  const hit = S.tags.find(t => t.toLowerCase() === name.toLowerCase()); if (hit) return hit;
  const t = name[0].toUpperCase() + name.slice(1); S.tags.push(t); return t;
}
function parseQuick(text) {
  let due = '', priority = 0, repeat = '', tag = '';
  const words = text.trim().split(/\s+/), keep = [];
  for (const w of words) {
    const l = w.toLowerCase();
    if (l === '!!' || l === '!!!') priority = 2;
    else if (l === '!') priority = Math.max(priority, 1);
    else if (l === 'today' || l === 'tod') due = dkey();
    else if (l === 'tomorrow' || l === 'tmr' || l === 'tmrw') due = dkey(addDays(new Date(), 1));
    else if (REPEATS[l]) repeat = l;
    else if (/^#[\w-]{2,20}$/.test(w)) tag = useTag(w.slice(1));
    else keep.push(w);
  }
  if (repeat && !due) due = dkey();
  return { text: keep.join(' ') || text.trim(), due, priority, repeat, tag };
}
function addTask(raw, defaultDue = '') {
  const p = parseQuick(raw);
  if (!p.text) return;
  S.tasks.push({ id: uid(), text: p.text, done: false, due: p.due || defaultDue, priority: p.priority, repeat: p.repeat, tag: p.tag || (S.tab === 'tasks' ? S.tagFilter : '') || '', created: Date.now() });
  save();
}

/* ---------- habits helpers ---------- */
const hTarget = h => Math.max(1, h.target || 1);
const hCount = (h, k) => { const v = h.log[k]; return v === true ? hTarget(h) : Math.max(0, v || 0); };
const hDone = (h, k = dkey()) => hCount(h, k) >= hTarget(h);
const byWhen = (a, b) => 'am any pm'.indexOf(a.when || 'any') - 'am any pm'.indexOf(b.when || 'any');
// Tap = one more; tapping a finished habit clears it. Past days toggle done/not done.
function bumpHabit(h, k) {
  const t = hTarget(h), c = hCount(h, k);
  // Clearing a day stores 0 instead of removing it, so the un-check reaches your other devices too.
  if (k !== dkey()) h.log[k] = c >= t ? 0 : t;
  else h.log[k] = c >= t ? 0 : c + 1;
  return hDone(h, k);
}
function streak(h) {
  if (isWeekly(h)) {
    let w = new Date(weekStart()); if (!weekMet(h, w)) w = addDays(w, -7);
    let n = 0; while (n < 260 && weekMet(h, w)) { n++; w = addDays(w, -7); }
    return n;
  }
  let d = new Date(); if (!hDone(h, dkey(d))) d = addDays(d, -1);
  let n = 0;
  for (let i = 0; i < 400; i++, d = addDays(d, -1)) {
    const k = dkey(d);
    if (hDone(h, k)) n++; else if (!hDue(h, k) || hSkip(h, k)) continue; else break;
  }
  return n;
}
function bestStreak(h) {
  if (isWeekly(h)) {
    let best = 0, cur = 0, w = new Date(weekStart(addDays(new Date(), -364)));
    for (let i = 0; i < 53; i++, w = addDays(w, 7)) { cur = weekMet(h, w) ? cur + 1 : 0; best = Math.max(best, cur); }
    return best;
  }
  const first = Object.keys(h.log).filter(k => hDone(h, k)).sort()[0]; if (!first) return 0;
  let best = 0, cur = 0;
  for (let d = parseKey(first), i = 0; dkey(d) <= dkey() && i < 800; d = addDays(d, 1), i++) {
    const k = dkey(d);
    if (hDone(h, k)) best = Math.max(best, ++cur); else if (!hDue(h, k) || hSkip(h, k) || k === dkey()) continue; else cur = 0;
  }
  return best;
}
// Habits can be daily, or "N times a week" (Sun–Sat weeks).
const isWeekly = h => h.per === 'week';
const weekGoal = h => Math.min(6, Math.max(1, h.weekGoal || 3));
const weekDone = (h, ref = new Date()) => { const a = weekStart(ref); let n = 0; for (let i = 0; i < 7; i++) if (hDone(h, dkey(addDays(new Date(a), i)))) n++; return n; };
const weekMet = (h, ref = new Date()) => weekDone(h, ref) >= weekGoal(h);
// "Settled for today": a daily habit done today, or a weekly habit done today / already at its goal this week.
const hOk = h => isWeekly(h) ? hDone(h) || weekMet(h) : hDone(h);
/* Which days a habit is for. Work-day habits ("pack lunch") and day-off habits ("gym") only show up,
   count and remind on those days, so the list each day is only what actually applies. */
const HDAYS = { '': 'Every day', work: 'Work days', off: 'Days off', wkdy: 'Weekdays', wknd: 'Weekends' };
let wdCache = { t: 0, s: null };
function workDays() {
  if (wdCache.s && Date.now() - wdCache.t < 3000) return wdCache.s;
  const set = new Set();
  for (const e of [...shifts(), ...manualShifts()]) if (!e.allDay) set.add(dkey(new Date(e.start)));
  for (const k in S.shiftLog || {}) set.add(dkey(new Date(k)));
  wdCache = { t: Date.now(), s: set }; return set;
}
function hDue(h, k = dkey()) {
  const d = h.days || ''; if (!d || isWeekly(h)) return true;
  const wd = parseKey(k).getDay();
  if (d === 'wkdy') return wd > 0 && wd < 6;
  if (d === 'wknd') return wd === 0 || wd === 6;
  return workDays().has(k) === (d === 'work');
}
// A skipped day (-1 in the log) is neither done nor missed: it doesn't break a streak.
const hSkip = (h, k = dkey()) => h.log[k] === -1;
const dueHabits = (k = dkey()) => S.habits.filter(h => hDue(h, k) && !hSkip(h, k));
// Habit strength (like Loop Habit Tracker): a slow average of recent days, so one missed day barely dents it.
function strength(h) {
  const f = isWeekly(h) ? weekGoal(h) / 7 : 1, a = 0.06; let x = 0;
  for (let i = 89; i >= 0; i--) { const k = dkey(addDays(new Date(), -i)); if (i === 0 && !hDone(h, k)) break; if (!isWeekly(h) && (!hDue(h, k) || hSkip(h, k))) continue; x = (1 - a) * x + a * (hDone(h, k) ? 1 : 0); }
  return Math.min(100, Math.round(x / f * 100));
}
const rate = (h, days = 30) => { let n = 0, of = 0; for (let i = 0; i < days; i++) { const k = dkey(addDays(new Date(), -i)); if (hDone(h, k)) { n++; of++; } else if (hDue(h, k) && !hSkip(h, k) && i) of++; } return of ? Math.round(n / of * 100) : 0; };

/* ---------- routines: your morning and night habits as one list, done in one tap ---------- */
const ROUT = { am: ['🌅', 'Morning routine'], pm: ['🌙', 'Night routine'] };
const routineList = (w, k = dkey()) => dueHabits(k).filter(h => !isWeekly(h) && (h.when || 'any') === w);
const routineNow = () => { const h = new Date().getHours(); return h >= 4 && h < 12 ? 'am' : h >= 17 ? 'pm' : ''; };
function routineRows(w) {
  const k = dkey();
  return routineList(w).sort((a, b) => hDone(a, k) - hDone(b, k) || byWhen(a, b)).map(h => `<button class="rt-row ${hDone(h, k) ? 'on' : ''}" data-a="toggleHabit" data-id="${h.id}" data-day="${k}">
    <span class="e">${esc(h.emoji)}</span><span class="n">${esc(h.name)}${hTarget(h) > 1 ? ` <small>${hCount(h, k)}/${hTarget(h)}</small>` : ''}</span><i class="rt-check">${I.check}</i></button>`).join('');
}
function routineCard() {
  const w = routineNow(); if (!w) return '';
  const k = dkey(), list = routineList(w); if (!list.length) return '';
  const left = list.filter(h => !hDone(h, k)), [ic, name] = ROUT[w];
  if (!left.length) return `<section class="card routine done" id="routine"><div class="rt-done"><span>${ic} ${name} done ✓</span><button class="link-btn" data-a="openRoutine" data-w="${w}">View</button></div></section>`;
  return `<section class="card routine" id="routine">${secHead(`${ic} ${name}`, `<span class="muted" style="font-size:14px;font-weight:650">${list.length - left.length}/${list.length}</span>`)}
    <div class="rt-list">${routineRows(w)}</div>
    <button class="btn rt-all" data-a="routineAll" data-w="${w}">✓ Did it all</button></section>`;
}
function routineSheet(w) {
  if (!ROUT[w] || !routineList(w).length) return;
  const [ic, name] = ROUT[w], k = dkey(), extra = dueHabits().filter(h => !hOk(h) && !routineList(w).includes(h));
  openSheet(`<div class="sheet-head"><div class="sheet-title" style="margin:0">${ic} ${name}</div><div class="spacer"></div><button class="ghost" data-a="closeSheet">Done</button></div>
    <div class="rt-list" id="rt-sheet" data-w="${w}">${routineRows(w)}</div>
    <button class="btn rt-all" data-a="routineAll" data-w="${w}">✓ Did it all</button>
    ${extra.length ? `<label class="label">Also left today</label><div class="chip-row">${extra.map(h => `<button class="habit-chip" data-a="toggleHabit" data-id="${h.id}" data-day="${k}"><span>${esc(h.emoji)}</span>${esc(h.name)}</button>`).join('')}</div>` : ''}
    <p class="muted" style="font-size:13px;margin-top:14px">Not doing one today? Open it from the Habits tab and tap Skip today — your streak stays.</p>`);
}
// Notifications and home-screen links open straight to what they're about.
function openFromLink(q) {
  const p = new URLSearchParams(q), r = p.get('routine'), t = p.get('go');
  if (r) { if (S.tab !== 'home') go('home'); setTimeout(() => routineSheet(r), 300); }
  else if (t && VIEWS[t]) go(t);
}

/* ---------- countdown helpers ---------- */
function nextDate(c) {
  if (!c.yearly) return c.date;
  const today = new Date(); const d = parseKey(c.date);
  let next = new Date(today.getFullYear(), d.getMonth(), d.getDate());
  if (dayDiff(today, next) < 0) next = new Date(today.getFullYear() + 1, d.getMonth(), d.getDate());
  return dkey(next);
}

/* =========================================================
   WEATHER (Open-Meteo)
   ========================================================= */
const WMO = {
  0: ['Clear', '☀️', '🌙', 'clear'], 1: ['Mostly clear', '🌤️', '🌙', 'clear'], 2: ['Partly cloudy', '⛅', '☁️', 'cloud'], 3: ['Overcast', '☁️', '☁️', 'cloud'],
  45: ['Fog', '🌫️', '🌫️', 'cloud'], 48: ['Freezing fog', '🌫️', '🌫️', 'cloud'],
  51: ['Light drizzle', '🌦️', '🌧️', 'rain'], 53: ['Drizzle', '🌦️', '🌧️', 'rain'], 55: ['Heavy drizzle', '🌧️', '🌧️', 'rain'],
  56: ['Freezing drizzle', '🌧️', '🌧️', 'rain'], 57: ['Freezing drizzle', '🌧️', '🌧️', 'rain'],
  61: ['Light rain', '🌦️', '🌧️', 'rain'], 63: ['Rain', '🌧️', '🌧️', 'rain'], 65: ['Heavy rain', '🌧️', '🌧️', 'rain'],
  66: ['Freezing rain', '🌧️', '🌧️', 'rain'], 67: ['Freezing rain', '🌧️', '🌧️', 'rain'],
  71: ['Light snow', '🌨️', '🌨️', 'snow'], 73: ['Snow', '🌨️', '🌨️', 'snow'], 75: ['Heavy snow', '❄️', '❄️', 'snow'], 77: ['Snow grains', '🌨️', '🌨️', 'snow'],
  80: ['Showers', '🌦️', '🌧️', 'rain'], 81: ['Showers', '🌧️', '🌧️', 'rain'], 82: ['Heavy showers', '⛈️', '⛈️', 'storm'],
  85: ['Snow showers', '🌨️', '🌨️', 'snow'], 86: ['Snow showers', '❄️', '❄️', 'snow'],
  95: ['Thunderstorm', '⛈️', '⛈️', 'storm'], 96: ['Storm & hail', '⛈️', '⛈️', 'storm'], 99: ['Storm & hail', '⛈️', '⛈️', 'storm'],
};
const wmo = (code, day = 1) => { const w = WMO[code] || ['—', '🌡️', '🌡️', 'cloud']; return { label: w[0], icon: day ? w[1] : w[2], kind: w[3] }; };
const locSig = () => S.location ? `${S.location.lat},${S.location.lon},${S.units}` : '';

let W = (() => { try { return JSON.parse(localStorage.getItem('dash.weather')) || {}; } catch { return {}; } })();
let wLoading = false;

async function loadWeather(force = false) {
  if (!S.location || wLoading) return;
  if (!force && W.data && W.sig === locSig() && Date.now() - W.ts < 15 * 60e3) return;
  wLoading = true; refreshWeather();
  try {
    const { lat, lon } = S.location, f = S.units === 'F';
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      `&current=temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m,wind_gusts_10m,relative_humidity_2m,precipitation` +
      `&hourly=temperature_2m,weather_code,precipitation_probability,is_day` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max,uv_index_max,precipitation_sum,wind_gusts_10m_max` +
      `&temperature_unit=${f ? 'fahrenheit' : 'celsius'}&wind_speed_unit=${f ? 'mph' : 'kmh'}&precipitation_unit=${f ? 'inch' : 'mm'}&timezone=auto&forecast_days=7`;
    const r = await fetch(url);
    if (!r.ok) throw new Error(r.status);
    W = { data: await r.json(), ts: Date.now(), sig: locSig(), aqi: W.sig === locSig() ? W.aqi : null };
    // Air quality comes from a second, optional call: the forecast still shows if it fails.
    try { const a = await (await fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi&timezone=auto`)).json(); if (a.current && a.current.us_aqi != null) W.aqi = Math.round(a.current.us_aqi); } catch { }
    try { localStorage.setItem('dash.weather', JSON.stringify(W)); } catch { }
  } catch {
    if (force) toast('Couldn’t reach weather service');
  } finally { wLoading = false; refreshWeather(); }
}
function refreshWeather() { const el = $('#weather'); if (el) el.outerHTML = weatherCard(); }

const aqiWord = n => n <= 50 ? 'Good' : n <= 100 ? 'Moderate' : n <= 150 ? 'Unhealthy if sensitive' : n <= 200 ? 'Unhealthy' : 'Very unhealthy';
const wxView = () => { try { return localStorage.getItem('dash.wxv') || 'hours'; } catch { return 'hours'; } };
// Plain-language takeaways from the forecast: rain timing, what to wear, and what it'll be like when you leave for work.
function wxTips(d) {
  const c = d.current, F = S.units === 'F', toF = t => F ? t : t * 9 / 5 + 32, tips = [];
  const start = Math.max(0, d.hourly.time.indexOf(c.time.slice(0, 13) + ':00')), hr = i => { const h = +d.hourly.time[i].slice(11, 13); return (h % 12 || 12) + (h < 12 ? 'a' : 'p'); };
  const next = d.hourly.precipitation_probability.slice(start, start + 12), wet = next.findIndex(p => p >= 50), snow = i => /snow|sleet|ice/i.test(wmo(d.hourly.weather_code[i], 1).label);
  if (wet === 0) { const dry = next.findIndex(p => p < 35); tips.push(`${snow(start) ? '🌨️ Snow' : '☔ Rain'} right now${dry > 0 ? `, easing around ${hr(start + dry)}` : ''}`); }
  else if (wet > 0) tips.push(`${snow(start + wet) ? '🌨️ Snow' : '☔ Rain'} likely around ${hr(start + wet)} (${next[wet]}%)${snow(start + wet) ? '' : ', bring an umbrella'}`);
  else if (Math.max(...next) < 20) tips.push('🌤️ Dry for the next 12 hours');
  const feels = toF(c.apparent_temperature);
  if (feels <= 32) tips.push(`🧤 Feels like ${Math.round(c.apparent_temperature)}°: coat and gloves`);
  else if (feels <= 45) tips.push(`🧥 Feels like ${Math.round(c.apparent_temperature)}°: wear a coat`);
  else if (feels >= 92) tips.push(`🥵 Feels like ${Math.round(c.apparent_temperature)}°: stay cool and drink water`);
  else if (c.is_day && (d.daily.uv_index_max[0] || 0) >= 7) tips.push(`🧴 UV is high today (${Math.round(d.daily.uv_index_max[0])})`);
  if (W.aqi > 100) tips.push(`😷 Air quality is ${aqiWord(W.aqi).toLowerCase()} (${W.aqi})`);
  try {
    const now = Date.now(), sh = shifts().find(e => !e.allDay && e.start > now && e.start - now < 14 * 36e5);
    if (sh) {
      const pl = fromPlace(), at = pl.mins ? leaveAt(sh.start) : sh.start, k = new Date(at), key = `${dkey(k)}T${pad(k.getHours())}:00`, i = d.hourly.time.indexOf(key);
      if (i >= 0 && at > now) tips.push(`🚗 ${pl.mins ? 'Leaving' : 'Work'} at ${tm(at)}: ${Math.round(d.hourly.temperature_2m[i])}°, ${d.hourly.precipitation_probability[i] >= 50 ? (snow(i) ? 'snow likely' : 'rain likely') : wmo(d.hourly.weather_code[i], d.hourly.is_day[i]).label.toLowerCase()}`);
    }
  } catch { }
  return tips.slice(0, 3);
}
function weatherCard() {
  if (!S.location) return `
    <section class="card weather w-empty" id="weather">
      <div class="w-loc">${I.loc} Weather</div>
      <div class="w-cond" style="margin-top:8px;font-size:20px">See your forecast here</div>
      <div class="w-meta">Uses your location or a city you pick. Nothing leaves your phone except the coordinates.</div>
      <div class="w-cta"><button data-a="useLocation">Use my location</button><button data-a="goSettings">Search a city</button></div>
    </section>`;
  const d = W.sig === locSig() ? W.data : null;
  if (!d) return `<section class="card weather w-empty" id="weather" data-a="refreshWeather" style="cursor:pointer"><div class="w-loc">${I.loc} ${esc(S.location.name)}</div>
    <div class="w-temp">--°</div><div class="w-cond">${wLoading ? 'Loading…' : 'Tap to retry'}</div>${wLoading ? '<div class="w-loading"></div>' : ''}</section>`;
  const c = d.current, w = wmo(c.weather_code, c.is_day);
  const kind = !c.is_day && (w.kind === 'clear' || w.kind === 'cloud') ? 'night' : w.kind;
  const start = Math.max(0, d.hourly.time.indexOf(c.time.slice(0, 13) + ':00'));
  const hours = d.hourly.time.slice(start, start + 24).map((t, j) => {
    const i = start + j, h = +t.slice(11, 13), p = d.hourly.precipitation_probability[i];
    const lbl = j === 0 ? 'Now' : (h % 12 || 12) + (h < 12 ? 'a' : 'p');
    return `<div class="hour"><span>${lbl}</span><span class="e">${wmo(d.hourly.weather_code[i], d.hourly.is_day[i]).icon}</span><span class="p">${p >= 20 ? p + '%' : ''}</span><b>${Math.round(d.hourly.temperature_2m[i])}°</b></div>`;
  }).join('');
  const view = wxView(), tips = wxTips(d);
  const days = d.daily.time.map((k, i) => { const p = d.daily.precipitation_probability_max[i];
    return `<div class="hour d7"><span>${i === 0 ? 'Today' : fmtDate(k, { weekday: 'short' })}</span><span class="e">${wmo(d.daily.weather_code[i]).icon}</span><span class="p">${p >= 20 ? p + '%' : ''}</span><b>${Math.round(d.daily.temperature_2m_max[i])}°</b><span class="lo">${Math.round(d.daily.temperature_2m_min[i])}°</span></div>`; }).join('');
  return `
    <section class="card weather w-${kind} pressable" id="weather" data-a="weatherSheet">
      ${wLoading ? '<div class="w-loading"></div>' : ''}
      <div class="w-top">
        <div>
          <div class="w-loc">${I.loc} ${esc(S.location.name)}</div>
          <div class="w-temp">${Math.round(c.temperature_2m)}°</div>
          <div class="w-cond">${w.label}</div>
        </div>
        <div class="w-icon">${w.icon}</div>
      </div>
      <div class="w-meta"><span>H ${Math.round(d.daily.temperature_2m_max[0])}° · L ${Math.round(d.daily.temperature_2m_min[0])}°</span><span>Feels ${Math.round(c.apparent_temperature)}°</span><span>💨 ${Math.round(c.wind_speed_10m)} ${S.units === 'F' ? 'mph' : 'km/h'}</span></div>
      ${tips.length ? `<div class="w-tips">${tips.map(t => `<span>${t}</span>`).join('')}</div>` : ''}
      <div class="w-sw">${[['hours', 'Hourly'], ['days', '7 days']].map(([k, n]) => `<button class="${view === k ? 'on' : ''}" data-a="wxView" data-v="${k}">${n}</button>`).join('')}${W.aqi != null ? `<span class="w-aqi">AQI ${W.aqi} · ${aqiWord(W.aqi)}</span>` : ''}</div>
      <div class="hours">${view === 'days' ? days : hours}</div>
    </section>`;
}

function weatherSheet() {
  const d = W.data; if (!d) return loadWeather(true);
  const lo = Math.min(...d.daily.temperature_2m_min), hi = Math.max(...d.daily.temperature_2m_max), span = hi - lo || 1;
  const t = s => new Date(s).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const days = d.daily.time.map((k, i) => {
    const mn = d.daily.temperature_2m_min[i], mx = d.daily.temperature_2m_max[i], p = d.daily.precipitation_probability_max[i];
    return `<div class="day"><b>${i === 0 ? 'Today' : fmtDate(k, { weekday: 'short' })}</b><span class="e">${wmo(d.daily.weather_code[i]).icon}</span>
      <span class="p">${p >= 20 ? p + '%' : ''}</span><span class="lo">${Math.round(mn)}°</span>
      <div class="bar"><i style="left:${(mn - lo) / span * 100}%;right:${100 - (mx - lo) / span * 100}%"></i></div>
      <span class="hi">${Math.round(mx)}°</span></div>`;
  }).join('');
  openSheet(`
    <div class="sheet-head"><div class="sheet-title" style="margin:0">${esc(S.location.name)}</div><div class="spacer"></div>
      <button class="icon-btn" data-a="refreshWeather" aria-label="Refresh">${I.reset}</button></div>
    <div class="stat-grid">
      <div class="stat"><small>Feels like</small><b>${Math.round(d.current.apparent_temperature)}°</b></div>
      <div class="stat"><small>Rain today</small><b>${d.daily.precipitation_sum ? +(d.daily.precipitation_sum[0] || 0).toFixed(2) + (S.units === 'F' ? '″' : ' mm') : '–'}</b></div>
      <div class="stat"><small>Air quality</small><b>${W.aqi != null ? W.aqi : '–'}</b></div>
      <div class="stat"><small>Humidity</small><b>${d.current.relative_humidity_2m}%</b></div>
      <div class="stat"><small>UV max</small><b>${Math.round(d.daily.uv_index_max[0] ?? 0)}</b></div>
      <div class="stat"><small>Wind · gusts</small><b>${Math.round(d.current.wind_speed_10m)} · ${Math.round(d.daily.wind_gusts_10m_max ? d.daily.wind_gusts_10m_max[0] : d.current.wind_speed_10m)}</b></div>
      <div class="stat"><small>Sunrise</small><b>${t(d.daily.sunrise[0])}</b></div>
      <div class="stat"><small>Sunset</small><b>${t(d.daily.sunset[0])}</b></div>
      <div class="stat"><small>Updated</small><b>${new Date(W.ts).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</b></div>
    </div>
    ${wxTips(d).length ? `<div class="mv-win" style="margin-top:12px">${wxTips(d).join('<br>')}</div>` : ''}
    <div class="days">${days}</div>`);
}

function useLocation() {
  if (!navigator.geolocation) return toast('Location isn’t available here');
  toast('Finding you…');
  navigator.geolocation.getCurrentPosition(p => {
    S.location = { name: 'My location', lat: +p.coords.latitude.toFixed(3), lon: +p.coords.longitude.toFixed(3) };
    save(); render(); loadWeather(true); toast('Location set');
  }, () => toast('Location blocked — search a city in Settings'), { timeout: 12000, maximumAge: 6e5 });
}

let cityTimer;
function citySearch(q) {
  clearTimeout(cityTimer);
  const box = $('#city-results'); if (!box) return;
  if (q.trim().length < 2) { box.innerHTML = ''; return; }
  cityTimer = setTimeout(async () => {
    try {
      const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q.trim())}&count=6&language=en`);
      const j = await r.json();
      box.innerHTML = (j.results || []).map(c => `<button class="row" data-a="pickCity" data-name="${esc(c.name)}" data-lat="${c.latitude}" data-lon="${c.longitude}">
        <span class="ic">📍</span><div><div class="row-title">${esc(c.name)}</div><div class="muted" style="font-size:13px">${esc([c.admin1, c.country].filter(Boolean).join(', '))}</div></div></button>`).join('')
        || '<div class="pad muted">No matches</div>';
    } catch { box.innerHTML = '<div class="pad muted">Search failed — check your connection</div>'; }
  }, 300);
}

/* =========================================================
   LIVE WIDGETS: NBA scores (ESPN) + anime airing today (AniList)
   ========================================================= */
let NBA = { ts: 0, games: null, lg: '' }, ANI = { day: '', list: null };
const LEAGUE = () => { try { return localStorage.getItem('dash.lg') || 'nba'; } catch { return 'nba'; } };
async function loadNBA(force) {
  const lg = LEAGUE();
  if (!S.widgets.nba || (!force && NBA.lg === lg && Date.now() - NBA.ts < 45e3)) return;
  if (NBA.lg !== lg) NBA.games = null;
  NBA.ts = Date.now(); NBA.lg = lg;
  try {
    const j = await (await fetch(`https://site.api.espn.com/apis/site/v2/sports/${lg === 'nfl' ? 'football/nfl' : 'basketball/nba'}/scoreboard`)).json();
    NBA.games = (j.events || []).map(e => {
      const c = e.competitions[0], side = s => { const x = c.competitors.find(y => y.homeAway === s); return { abbr: x.team.abbreviation, logo: x.team.logo, score: x.score, win: x.winner }; };
      return { state: e.status.type.state, detail: e.status.type.shortDetail, date: e.date, home: side('home'), away: side('away') };
    });
  } catch { NBA.games = NBA.games || []; }
  const el = $('#nba'); if (el) el.outerHTML = nbaCard();
}
function nbaCard() {
  if (!S.widgets.nba) return '';
  const fav = g => S.team && (g.home.abbr === S.team || g.away.abbr === S.team);
  const order = { in: 0, pre: 1, post: 2 };
  const games = [...(NBA.games || [])].sort((a, b) => fav(b) - fav(a) || order[a.state] - order[b.state] || a.date.localeCompare(b.date));
  const team = (t, g) => `<div class="tm ${g.state === 'post' && !t.win ? 'lost' : ''}"><img src="${esc(t.logo)}" alt="" loading="lazy"><b>${esc(t.abbr)}</b><span>${g.state === 'pre' ? '' : esc(t.score)}</span></div>`;
  return `<section class="card" id="nba">
    ${secHead(LEAGUE() === 'nfl' ? '🏈 NFL this week' : '🏀 NBA today', `<span class="lg-sw">${[['nba', 'NBA'], ['nfl', 'NFL']].map(([k, n]) => `<button class="${LEAGUE() === k ? 'on' : ''}" data-a="league" data-v="${k}">${n}</button>`).join('')}</span>`)}
    ${!NBA.games ? '<div class="cd-row">' + '<div class="skel" style="flex:none;width:132px;height:104px;border-radius:18px"></div>'.repeat(3) + '</div>' : !games.length ? `<div class="muted">No ${LEAGUE() === 'nfl' ? 'NFL games this week' : 'games today'}.</div>` : `<div class="cd-row">${games.map(g => `
      <div class="game ${fav(g) ? 'fav' : ''} ${g.state}">${team(g.away, g)}${team(g.home, g)}
        <div class="gs">${g.state === 'in' ? '<i></i>' : ''}${g.state === 'pre' ? (dayDiff(new Date(), new Date(g.date)) ? new Date(g.date).toLocaleDateString(undefined, { weekday: 'short' }) + ' ' : '') + new Date(g.date).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : esc(g.detail)}</div></div>`).join('')}</div>`}
  </section>`;
}
/* ---------- cached JSON for the fun cards (keeps the last good copy for offline / errors) ---------- */
const jcache = {
  get(k) { try { return JSON.parse(localStorage.getItem('dash.c.' + k)) || null; } catch { return null; } },
  set(k, v) { try { localStorage.setItem('dash.c.' + k, JSON.stringify({ at: Date.now(), v })); } catch { } },
};
async function cached(k, maxAge, fn) {
  const c = jcache.get(k); if (c && Date.now() - c.at < maxAge) return c.v;
  try { const v = await fn(); jcache.set(k, v); return v; } catch { return c ? c.v : null; }
}
const shortDay = t => { const n = dayDiff(new Date(), new Date(t)); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n > 1 && n < 7 ? new Date(t).toLocaleDateString(undefined, { weekday: 'long' }) : new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); };

/* ---------- 🎁 Free games: Epic weekly freebies and other free-to-keep PC games (GamerPower) ---------- */
let FREE = null;
async function loadFree() {
  if (layout().hidden.includes('free')) return;
  if (FREE && Date.now() - FREE.at < 30 * 6e4) return;
  const v = await cached('free', 60 * 6e4, async () => {
    const j = await (await fetch('https://www.gamerpower.com/api/filter?platform=epic-games-store.steam.gog&type=game&sort-by=popularity')).json();
    if (!Array.isArray(j)) throw new Error('bad');
    return j.slice(0, 12).map(g => ({ id: g.id, t: g.title.replace(/\s*\((Epic Games|Steam|GOG)\)\s*Giveaway$/i, '').replace(/\s*(Key\s*)?Giveaway$/i, '').replace(/\s*\((Epic Games|Steam|GOG)\)\s*$/i, ''), img: g.thumbnail, worth: g.worth, end: g.end_date, url: g.open_giveaway_url || g.gamerpower_url, where: /epic/i.test(g.platforms) ? 'Epic' : /steam/i.test(g.platforms) ? 'Steam' : /gog/i.test(g.platforms) ? 'GOG' : 'PC' }));
  });
  FREE = { at: Date.now(), list: v };
  const el = $('#free'); if (el) el.outerHTML = freeCard();
}
function freeCard() {
  const head = secHead('🎁 Free games', '<a class="link-btn" href="https://store.epicgames.com/free-games" target="_blank" rel="noopener">Epic ›</a>');
  if (!FREE) return `<section class="card" id="free">${head}<div class="cd-row">${'<div class="skel fg-sk"></div>'.repeat(3)}</div></section>`;
  if (!FREE.list || !FREE.list.length) return `<section class="card" id="free">${head}<div class="muted">${FREE.list ? 'No free games right now.' : 'Couldn’t load free games.'}</div></section>`;
  const ends = e => { const t = Date.parse(String(e).replace(' ', 'T')); if (!t) return 'Free for now'; const d = Math.ceil((t - Date.now()) / 864e5); return d <= 0 ? 'Ends today' : d === 1 ? 'Ends tomorrow' : `${d} days left`; };
  return `<section class="card" id="free">${head}<div class="cd-row">${FREE.list.map(g => `<a class="fg" href="${esc(g.url)}" target="_blank" rel="noopener">
    <img src="${esc(g.img)}" alt="" loading="lazy"><b>${esc(g.t)}</b><small><em>${g.where}</em>${g.worth && g.worth !== 'N/A' ? `<s>${esc(g.worth)}</s> ` : ''}${ends(g.end)}</small></a>`).join('')}</div></section>`;
}

/* ---------- 🍿 Movies: what's in theaters, what's next, and a quick way to see times ---------- */
let MOV = null;
async function loadMovies() {
  if (layout().hidden.includes('movies')) return;
  if (MOV && Date.now() - MOV.at < 60 * 6e4) return;
  const to = new Date(), from = addDays(new Date(), -35), d = x => x.toISOString().slice(0, 10);
  const q = `SELECT ?f (SAMPLE(?t) AS ?title) (MIN(?date) AS ?d) (MAX(?l) AS ?links) WHERE { ?f wdt:P31 wd:Q11424; p:P577 ?st. ?st ps:P577 ?date; pq:P291 wd:Q30.
    FILTER(?date >= "${d(from)}"^^xsd:dateTime && ?date <= "${d(to)}T23:59:59"^^xsd:dateTime) ?f wikibase:sitelinks ?l. FILTER(?l > 9)
    ?f rdfs:label ?t FILTER(lang(?t)="en") } GROUP BY ?f ORDER BY DESC(?links) LIMIT 10`;
  const v = await cached('movies', 6 * 36e5, async () => {
    const j = await (await fetch('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(q), { headers: { Accept: 'application/sparql-results+json' }, signal: AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined })).json();
    return j.results.bindings.map(b => ({ t: b.title.value, d: b.d.value.slice(0, 10) }));
  });
  MOV = { at: Date.now(), now: v || [] };
  const el = $('#movies'); if (el) el.outerHTML = moviesCard();
}
const timesUrl = t => 'https://www.google.com/search?q=' + encodeURIComponent(`${t} showtimes near me`);
// When you're free to catch a movie today: after your shift (plus the drive), or all day if you're off.
function movieWindow() {
  const now = Date.now(), today = dkey(), sh = shifts().filter(e => !e.allDay && dkey(new Date(e.start)) === today).sort((a, b) => b.end - a.end)[0];
  if (!sh) return shifts().length ? '🏖️ You’re off today. Any showtime works.' : '';
  const free = sh.end + (fromPlace().mins || 0) * 6e4;
  if (free > atTime(today, '22:30')) return '';
  return now < free ? `💼 Free after <b>${tm(free)}</b> today, so look for shows after that.` : '🌙 You’re off work for the night.';
}
function moviesCard() {
  const today = dkey(), soon = RELEASES.filter(r => r[1] === '🎬' && r[0] > today).slice(0, 3), out = MOV ? MOV.now : null;
  const th = S.theaters || [], win = movieWindow();
  const row = (t, sub, extra = '') => `<div class="mvr"><span class="mv-t"><b>${esc(t)}</b><small>${sub}</small></span>${extra}<a class="mv-go" href="${esc(timesUrl(t))}" target="_blank" rel="noopener">Times</a></div>`;
  return `<section class="card" id="movies">${secHead('🎬 Movies', '<button class="link-btn" data-a="theaters">Theaters ✎</button>')}
    ${win ? `<div class="mv-win">${win}</div>` : ''}
    ${th.length ? `<div class="chip-row" style="margin-bottom:8px">${th.map((x, i) => `<a class="habit-chip" href="${esc(x.url || timesUrl(x.name))}" target="_blank" rel="noopener">🎟️ ${esc(x.name)}</a>`).join('')}</div>` : ''}
    <div class="fn-sec"><small>In theaters</small></div>
    ${out === null ? '<div class="skel" style="height:44px;margin:4px 0"></div>'.repeat(3) : out.length ? out.slice(0, 4).map(m => row(m.t, `Out ${new Date(m.d + 'T12:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`)).join('') : '<div class="muted">Couldn’t load what’s playing.</div>'}
    ${soon.length ? `<div class="fn-sec"><small>Coming soon</small></div>${soon.map(r => row(r[2], `${parseKey(r[0]).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })} · in ${dayDiff(new Date(), parseKey(r[0]))}d`)).join('')}` : ''}
  </section>`;
}
function theatersSheet() {
  const th = S.theaters || [];
  openSheet(`<div class="sheet-head"><div class="sheet-title" style="margin:0">Your theaters</div><div class="spacer"></div><button class="ghost" data-a="closeSheet">Done</button></div>
    <p class="muted" style="font-size:13px;margin:0 0 10px">Add the theaters you go to. Tapping one opens its showtimes. Paste the theater’s page link, or leave it blank to search for it.</p>
    ${th.map((x, i) => `<div class="mvr"><span class="mv-t"><b>${esc(x.name)}</b><small>${esc(x.url ? x.url.replace(/^https?:\/\/(www\.)?/, '').slice(0, 40) : 'Search for showtimes')}</small></span><button class="mv-go" data-a="theaterDel" data-i="${i}">Remove</button></div>`).join('')}
    <label class="label">Theater name</label><input class="input" id="th-name" placeholder="e.g. AMC Classic">
    <label class="label">Showtimes link (optional)</label><input class="input" id="th-url" type="url" inputmode="url" placeholder="https://">
    <button class="btn" style="width:100%;margin-top:12px" data-a="theaterAdd">Add theater</button>`, { onClose: () => render() });
}


/* ---------- 📡 Streaming: what's new, coming and leaving on your services (Galaxy Movies, no key) ---------- */
const SVCS = { netflix: 'Netflix', 'amazon-prime-video': 'Prime Video', hulu: 'Hulu', 'disney-plus': 'Disney+', max: 'HBO Max', 'apple-tv': 'Apple TV', peacock: 'Peacock', 'paramount-plus': 'Paramount+', crunchyroll: 'Crunchyroll', tubi: 'Tubi', starz: 'Starz', 'amc-plus': 'AMC+', 'mgm-plus': 'MGM+', 'pluto-tv': 'Pluto TV', 'roku-channel': 'Roku Channel', 'discovery-plus': 'Discovery+', shudder: 'Shudder', criterion: 'Criterion' };
const lget = (k, d) => { try { return localStorage.getItem(k) || d; } catch { return d; } };
const lset = (k, v) => { try { localStorage.setItem(k, v); } catch { } };
const mySvcs = () => (S.streams && S.streams.length ? S.streams : ['netflix']).filter(k => SVCS[k]);
let STR = {};
async function loadStream(force) {
  if (layout().hidden.includes('stream')) return;
  const p = mySvcs().includes(lget('dash.svc', '')) ? lget('dash.svc', '') : mySvcs()[0];
  if (!force && STR[p] && Date.now() - STR[p].at < 60 * 6e4) return;
  const v = await cached('svc.' + p, 6 * 36e5, async () => {
    const j = await (await fetch('https://www.galaxymovies.app/api/streaming-changes?provider=' + p)).json();
    if (!j.coming) throw new Error('bad');
    const pick = x => ({ t: x.title, k: x.tmdbType, y: x.year, d: x.date, s: x.season, p: x.popularity || 0 });
    return { coming: j.coming.map(pick), added: j.added.map(pick), leaving: j.leavingSoon.map(pick), link: j.attribution?.url || 'https://www.galaxymovies.app' };
  });
  STR[p] = { at: Date.now(), v };
  const el = $('#stream'); if (el) el.outerHTML = streamCard();
}
function streamCard() {
  const svcs = mySvcs(), p = svcs.includes(lget('dash.svc', '')) ? lget('dash.svc', '') : svcs[0], mode = lget('dash.svm', 'added'), d = STR[p]?.v, today = dkey();
  const head = secHead('📡 Streaming', `<span class="lg-sw">${[['added', 'New'], ['coming', 'Soon'], ['leaving', 'Leaving']].map(([k, n]) => `<button class="${mode === k ? 'on' : ''}" data-a="svMode" data-v="${k}">${n}</button>`).join('')}</span>`);
  const chips = `<div class="chip-row" style="margin-bottom:6px">${svcs.map(k => `<button class="habit-chip ${k === p ? 'on' : ''}" data-a="svPick" data-v="${k}">${SVCS[k]}</button>`).join('')}<button class="habit-chip" data-a="svEdit">✎ Services</button></div>`;
  if (!STR[p]) return `<section class="card" id="stream">${head}${chips}${'<div class="skel" style="height:40px;margin:4px 0"></div>'.repeat(4)}</section>`;
  if (!d) return `<section class="card" id="stream">${head}${chips}<div class="muted">Couldn’t load ${SVCS[p]} right now.</div></section>`;
  const kind = x => x.k === 'tv' ? (x.s ? `Season ${x.s}` : 'Series') : 'Movie';
  const when = t => { const n = dayDiff(new Date(), parseKey(t)); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n > 1 && n < 7 ? parseKey(t).toLocaleDateString(undefined, { weekday: 'long' }) : parseKey(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); };
  let list, sub;
  if (mode === 'coming') { list = d.coming.filter(x => x.d >= today).slice(0, 6); sub = x => `${kind(x)} · ${when(x.d)}`; }
  else if (mode === 'leaving') { list = d.leaving.filter(x => x.d >= today && dayDiff(new Date(), parseKey(x.d)) <= 21).sort((a, b) => b.p - a.p).slice(0, 6).sort((a, b) => a.d < b.d ? -1 : 1); sub = x => `${kind(x)} · leaves ${when(x.d)}`; }
  else { list = [...d.added].sort((a, b) => b.p - a.p).slice(0, 6); sub = x => `${kind(x)}${x.y ? ' · ' + x.y : ''}`; }
  const url = x => 'https://www.google.com/search?q=' + encodeURIComponent(`${x.t} ${SVCS[p]}`);
  return `<section class="card" id="stream">${head}${chips}
    ${list.length ? list.map(x => `<a class="mvr" href="${esc(url(x))}" target="_blank" rel="noopener" style="color:inherit;text-decoration:none"><span class="mv-t"><b>${esc(x.t)}</b><small>${sub(x)}</small></span>${mode === 'leaving' && dayDiff(new Date(), parseKey(x.d)) <= 3 ? '<span class="rel-d hot">Soon</span>' : ''}</a>`).join('') : `<div class="muted">${mode === 'coming' ? 'Nothing announced yet.' : mode === 'leaving' ? 'Nothing popular leaving in the next 3 weeks.' : 'Nothing new this week.'}</div>`}
    <a class="sv-src" href="${esc(d.link)}" target="_blank" rel="noopener">Powered by Galaxy Movies</a></section>`;
}
function svcSheet() {
  const on = new Set(mySvcs());
  openSheet(`<div class="sheet-head"><div class="sheet-title" style="margin:0">Your services</div><div class="spacer"></div><button class="ghost" data-a="closeSheet">Done</button></div>
    <p class="muted" style="font-size:13px;margin:0 0 10px">Pick the services you have. The streaming card shows what’s new, coming and leaving on each.</p>
    <div class="chip-row" style="flex-wrap:wrap">${Object.entries(SVCS).map(([k, n]) => `<button class="habit-chip ${on.has(k) ? 'on' : ''}" data-a="svToggle" data-v="${k}">${on.has(k) ? '✓ ' : ''}${n}</button>`).join('')}</div>`, { onClose: () => { render(); loadStream(); } });
}

/* ---------- 🍎 Apple software: current public versions (ipsw.me) and the newest releases (Apple's feed), no key ---------- */
let APL = null;
const APL_DEV = [['iOS', 'iPhone17,1'], ['iPadOS', 'iPad16,3'], ['macOS', 'Mac16,1']];
async function loadApple(force) {
  if (layout().hidden.includes('apple')) return;
  if (!force && APL && Date.now() - APL.at < 60 * 6e4) return;
  const [cur, feed] = await Promise.all([
    cached('apl.cur', 3 * 36e5, async () => {
      const out = await Promise.all(APL_DEV.map(async ([os, id]) => {
        try {
          const j = await (await fetch(`https://api.ipsw.me/v4/device/${id}?type=ipsw`)).json(), f = j.firmwares[0];
          return { os, v: f.version, b: f.buildid, d: f.releasedate };
        } catch { // ipsw.me sometimes can't be read from a web page: endoflife.date has the same version, without the build number
          const j = await (await fetch(`https://endoflife.date/api/${os.toLowerCase()}.json`)).json();
          return { os, v: j[0].latest, b: '', d: j[0].latestReleaseDate + 'T12:00:00Z' };
        }
      }));
      return out;
    }),
    cached('apl.feed', 36e5, async () => {
      const j = await (await fetch('https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent('https://developer.apple.com/news/releases/rss/releases.rss'))).json();
      if (j.status !== 'ok') throw new Error('bad');
      return j.items.filter(i => /^(iOS|iPadOS|macOS|watchOS|tvOS|visionOS)\b/.test(i.title)).slice(0, 8).map(i => ({ t: i.title, d: i.pubDate.replace(' ', 'T') + 'Z', url: i.link }));
    }),
  ]);
  APL = { at: Date.now(), cur, feed, news: APL?.news };
  const el = $('#apple'); if (el) el.outerHTML = appleCard();
  loadAppleNews(force);
}
// Apple news sorted for work: Apple's own Newsroom plus MacRumors, 9to5Mac and AppleInsider, each story tagged by what it means
// at the store (software update, known issue, new product, store and AppleCare, or just a rumor). Only fetched when News is showing.
const AN_CATS = { work: '🧑‍💼 For work', issue: '⚠️ Issues', update: '⬇️ Updates', product: '📦 Products', store: '🏬 Store', official: ' Apple', all: 'All' };
const AN_TAG = { issue: 'Issue', update: 'Update', product: 'Product', store: 'Store', rumor: 'Rumor', other: 'News' };
function anCat(t, off) {
  if (!off && /\b(rumou?rs?|reportedly|leak(s|ed)?|gurman|kuo|tipped|said to|expected to|in the works|could (get|feature|launch|come)|may (get|launch|come)|next year|202[7-9]\b|iphone (1[89]|20)\b|ios 2[89]\b)/i.test(t)) return 'rumor';
  if (/\b(bugs?|issues?|problems?|glitch\w*|battery drain|draining|recall\w*|service program|repair program|outage|is down|not working|crash\w*|warning|vulnerab\w*|security (update|flaw|fix)|exploit\w*|zero-day)\b/i.test(t)) return 'issue';
  if (/\b(i(pad)?os|macos|watchos|tvos|visionos|homepod software)\s*\d|\b(software )?updates?\b|\bbeta\b|release candidate|\bfix(es|ed)?\b|\bpatch(es|ed)?\b/i.test(t)) return 'update';
  if (/\b(apple stores?|retail|genius|applecare\+?|trade-?in|today at apple|apple card|apple pay|financing|return policy|store (opening|closing)|opens? (a |its )?(new )?store|apple (back to school|gift card))\b/i.test(t)) return 'store';
  if (/\b(iphone|ipad|macbook|imac|mac (mini|studio|pro)|\bmac\b|apple watch|airpods|vision pro|homepod|airtag|apple tv 4k|apple pencil|magic (keyboard|mouse|trackpad)|beats)\b/i.test(t)) return 'product';
  return 'other';
}
const AN_SKIP = /\b(rumou?rs?|reportedly|reports?|leak(s|ed)?|gurman|kuo|analysts?|tipped|said to|expected|could|might|may (launch|get|come|arrive|be)|what to expect|here[’']s when|next year|in the works|concept|renders?|wish ?list|poll|opinion|editorial|podcast|episode|i[’']ve|i tried|i love|i switched|my favorite|you should|should you|tips and tricks|wallpapers?|auction|vintage|top \d+|\d+ (things|reasons|ways|features|apps)|best (apps|cases|accessories|gifts)|deals?|sale|discount|record[- ]low|giveaway|sponsored|gift guide|% off|hands-on|how to|how-to|explained|most downloaded|rankings?|patents?|reviews?|reviewed|do-it-all|integration|new (?:[\w’']+ ){0,2}app|app for|gains a new app|tease|trailer|season|episode|movie|film|betas?|release candidate|rc)\b/i;
const anView = () => { const v = lget('dash.anf', 'work'); return AN_CATS[v] ? v : 'work'; };
// "For work" puts what customers are likely to bring in first (known issues, updates, Apple's own news, store and AppleCare changes),
// then product stories, with each day of age costing a little so it stays fresh.
const AN_W = { issue: 3, update: 2.5, store: 2, product: 1 };
const anScore = x => (x.off ? (x.cat === 'other' ? 1.5 : 3) : AN_W[x.cat] || 0) - (Date.now() - x.at) / 864e5 * 0.6;
const anPick = (list, v) => v === 'work' ? list.filter(x => x.off || AN_W[x.cat]).sort((a, b) => anScore(b) - anScore(a))
  : list.filter(x => v === 'all' ? true : v === 'official' ? x.off : x.cat === v);
async function loadAppleNews(force) {
  if (!APL || lget('dash.apv', 'sw') !== 'news') return;
  const txt = t => String(t || '').replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&#0?39;|&apos;|&#8217;|&#8216;|&rsquo;|&lsquo;/g, '’').replace(/&quot;|&#8220;|&#8221;|&ldquo;|&rdquo;/g, '"').replace(/&#8211;|&#8212;|&ndash;|&mdash;/g, '–').replace(/&nbsp;|&#160;/g, ' ').replace(/&#8230;|&hellip;/g, '…').replace(/\s+/g, ' ').trim();
  const v = await cached('apl.news3', force ? 0 : 30 * 6e4, async () => {
    // Trusted sources only: Apple itself (Newsroom and its software release notes) and established newsrooms.
    const got = await Promise.allSettled([['Apple', 'https://www.apple.com/newsroom/rss-feed.rss'], ['Apple', 'https://developer.apple.com/news/releases/rss/releases.rss', 'rel'],
      ['MacRumors', 'https://feeds.macrumors.com/MacRumors-All'], ['9to5Mac', 'https://9to5mac.com/feed/'], ['AppleInsider', 'https://appleinsider.com/rss/news/'],
      ['9to5Mac', 'https://9to5mac.com/guides/ios/feed/'], ['9to5Mac', 'https://9to5mac.com/guides/iphone/feed/'], ['9to5Mac', 'https://9to5mac.com/guides/applecare/feed/'],
      ['The Verge', 'https://www.theverge.com/rss/apple/index.xml'], ['TechCrunch', 'https://techcrunch.com/tag/apple/feed/']].map(async ([src, u, kind]) => {
      const j = await (await fetch('https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent(u))).json(); if (j.status !== 'ok') throw new Error('bad');
      // Apple's release feed: only public releases (customers don't get betas), written as "iOS 27.2.1 is out".
      const items = kind === 'rel' ? j.items.filter(i => /^(iOS|iPadOS|macOS|watchOS|tvOS|visionOS)\b/.test(i.title) && !/\b(beta|RC)\b/i.test(i.title))
        .map(i => ({ ...i, title: i.title.replace(/\s*\([^)]*\)\s*$/, '') + ' is out', description: 'Now available as a free software update from Apple.' })) : j.items;
      return items.filter(i => /^https:\/\//.test(i.link || '')).map(i => {
    const t = txt(i.title), d = txt(i.description).replace(/\s*(Read more|Continue reading|The post .*)$/i, '').slice(0, 220), off = src === 'Apple';
        return { t, d, url: i.link, src, off, cat: anCat(t + (off ? '' : ' '), off), at: Date.parse(String(i.pubDate).replace(' ', 'T') + 'Z') };
      });
    }));
    // Keep it to confirmed news: no rumors or predictions, no opinion pieces, listicles, deals or fluff, and only stories about Apple.
    const apple = /\b(apple|iphones?|ipads?|macs?|macbooks?|imac|i(pad)?os|macos|watchos|tvos|visionos|airpods|vision pro|homepod|airtag|icloud|siri|facetime|imessage|carplay|face id|touch id|applecare\+?)\b/i, notApple = /\b(android|windows|google|samsung|galaxy|pixel|fitbit|arcade)\b/i;
    const all = got.flatMap(r => r.status === 'fulfilled' ? r.value : []).filter(x => x.off || (apple.test(x.t) && !notApple.test(x.t) && x.cat !== 'rumor' && !AN_SKIP.test(x.t))); if (!all.length) throw new Error('none');
    const seen = new Set(), wk = Date.now() - 10 * 864e5, mo = Date.now() - 30 * 864e5;
    return all.filter(x => x.at > (x.cat === 'store' || x.cat === 'issue' ? mo : wk) && !/\b(deals?|save \$|\$\d+ off|discount|sale|sponsored|giveaway|record[- ]low|best .* to buy|gift guide)\b/i.test(x.t))
      // The same story from several sites shows once: Apple's own post wins, then the earliest report.
      .sort((a, b) => b.off - a.off || a.at - b.at).filter(x => {
        const w = new Set(x.t.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(' ').filter(z => z.length > 3 && !/^(apple|apple’s|with|from|that|this|your|into|more|over)$/.test(z)));
        if ([...seen].some(o => { let n = 0; w.forEach(z => o.has(z) && n++); return n >= 3 && n / Math.min(w.size, o.size) >= 0.5; })) return false;
        seen.add(w); return true;
      }).sort((a, b) => b.at - a.at)
      .filter((x, i, l) => x.off || l.slice(0, i).filter(y => !y.off).length < 54);
  });
  APL.news = v || APL.news || [];
  const el = $('#apple'); if (el) el.outerHTML = appleCard();
}
const anAge = t => { const m = Math.max(1, Math.round((Date.now() - t) / 6e4)); return m < 60 ? `${m}m ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago`; };
const anRow = (x, long) => `<a class="mvr an-r" href="${esc(x.url)}" target="_blank" rel="noopener"><span class="mv-t"><b class="wrap2">${esc(x.t)}</b>${long && x.d ? `<span class="an-d">${esc(x.d)}</span>` : ''}<small>${x.off ? '<i class="an-tag off">Official</i>' : `<i class="an-tag ${x.cat}">${AN_TAG[x.cat]}</i>`}${esc(x.off ? (/newsroom/.test(x.url) ? 'Apple Newsroom' : 'Apple') : x.src)} · ${anAge(x.at)}</small></span></a>`;
const anChips = (v, list) => `<div class="chip-row an-chips">${Object.entries(AN_CATS).map(([k, n]) => { const c = anPick(list, k).length; return k !== 'all' && k !== 'work' && !c ? '' : `<button class="habit-chip ${v === k ? 'on' : ''}" data-a="anFilter" data-v="${k}">${n}${k === 'all' || k === 'work' ? '' : ` <small>${c}</small>`}</button>`; }).join('')}</div>`;
// "Before your 2 PM shift" when a shift starts in the next 18 hours, so the list reads as a quick brief.
function anShiftNote() {
  const now = Date.now(), sh = shifts().find(x => !x.allDay && x.end > now && x.start - now < 18 * 36e5);
  if (!sh) return '';
  return `<div class="an-brief">🧑‍💼 ${sh.start <= now ? 'On shift now' : `Before your ${tm(new Date(sh.start))} shift`}: what customers may ask about</div>`;
}
function appleNewsSheet() {
  const draw = () => { const v = anView(), list = anPick(APL.news || [], v);
    return `<div class="sheet-head"><div class="sheet-title" style="margin:0">Apple news</div><div class="spacer"></div><button class="ghost" data-a="closeSheet">Done</button></div>
    ${anChips(v, APL.news || [])}<p class="muted an-help">${v === 'work' ? 'Updates, known issues, products, store and AppleCare news, and everything from Apple.' : v === 'all' ? 'Confirmed news only, from Apple and established Apple newsrooms. Rumors, predictions and opinion pieces are left out.' : v === 'official' ? 'Straight from Apple Newsroom.' : ''}</p>
    <div id="an-list">${list.length ? list.map(x => anRow(x, true)).join('') : '<div class="muted">Nothing here from the last 10 days.</div>'}</div>`; };
  APL._anSheet = draw;
  openSheet(`<div id="an-sheet">${draw()}</div>`, { full: true, onClose: () => { APL._anSheet = null; } });
}
function appleCard() {
  const view = lget('dash.apv', 'sw');
  const head = secHead(view === 'news' ? '🍎 Apple news' : '🍎 Apple software', `<span class="lg-sw">${[['sw', 'Software'], ['news', 'News']].map(([k, n]) => `<button class="${view === k ? 'on' : ''}" data-a="aplView" data-v="${k}">${n}</button>`).join('')}</span>`);
  if (view === 'news' && APL) {
    if (!APL.news) return `<section class="card" id="apple">${head}${'<div class="skel" style="height:44px;margin:4px 0"></div>'.repeat(4)}</section>`;
    if (!APL.news.length) return `<section class="card" id="apple">${head}<div class="muted">Couldn’t load Apple news right now.</div></section>`;
    const v = anView(), list = anPick(APL.news, v);
    return `<section class="card" id="apple">${head}${anChips(v, APL.news)}${v === 'work' ? anShiftNote() : ''}
      ${list.length ? list.slice(0, 5).map(x => anRow(x)).join('') : '<div class="muted" style="padding:6px 0">Nothing here from the last 10 days.</div>'}
      ${list.length > 5 ? `<button class="sv-src an-more" data-a="anAll">See all ${list.length} ›</button>` : ''}</section>`;
  }
  if (!APL) return `<section class="card" id="apple">${head}<div class="apl-row">${'<div class="skel" style="height:64px;border-radius:14px"></div>'.repeat(3)}</div></section>`;
  const day = t => new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }), fresh = t => Date.now() - Date.parse(t) < 7 * 864e5;
  const tag = t => /\bbeta\b/i.test(t) ? '<span class="rel-d">Beta</span>' : /\bRC\b/.test(t) ? '<span class="rel-d">RC</span>' : '<span class="rel-d hot">Public</span>';
  return `<section class="card" id="apple">${head}
    ${APL.cur ? `<div class="apl-row">${APL.cur.map(x => `<div class="apl"><small>${x.os}</small><b>${esc(x.v)}</b><small>${day(x.d)}${fresh(x.d) ? ' · <em>new</em>' : ''}</small><small class="apl-b">${esc(x.b)}</small></div>`).join('')}</div>` : '<div class="muted">Couldn’t load the current versions.</div>'}
    ${APL.feed && APL.feed.length ? `<div class="fn-sec"><small>Latest from Apple</small></div>${APL.feed.slice(0, 6).map(i => `<a class="mvr" href="${esc(i.url)}" target="_blank" rel="noopener" style="color:inherit;text-decoration:none"><span class="mv-t"><b>${esc(i.t.replace(/\s*\([^)]*\)\s*$/, ''))}</b><small>${shortDay(Date.parse(i.d))}${(i.t.match(/\(([^)]*)\)\s*$/) || [])[1] ? ' · build ' + esc(i.t.match(/\(([^)]*)\)\s*$/)[1]) : ''}</small></span>${tag(i.t)}</a>`).join('')}` : ''}
    <a class="sv-src" href="https://support.apple.com/en-us/100100" target="_blank" rel="noopener">Security notes ›</a>
  </section>`;
}

/* ---------- ⚠️ Severe weather alerts for your saved location (US National Weather Service, no key) ---------- */
let WXA = { at: 0, sig: '', list: [] };
async function loadAlerts(force) {
  if (!S.location || layout().hidden.includes('wxalert')) return;
  const sig = `${(+S.location.lat).toFixed(2)},${(+S.location.lon).toFixed(2)}`;
  if (!force && WXA.sig === sig && Date.now() - WXA.at < 10 * 6e4) return;
  try {
    const r = await fetch('https://api.weather.gov/alerts/active?point=' + sig, { headers: { Accept: 'application/geo+json' } });
    if (!r.ok) throw new Error(r.status);
    const j = await r.json();
    WXA = { at: Date.now(), sig, list: (j.features || []).map(f => f.properties).filter(p => p && p.event && p.status === 'Actual')
      .map(p => ({ ev: p.event, sev: p.severity, head: p.headline || '', desc: p.description || '', todo: p.instruction || '', end: p.ends || p.expires || '', by: p.senderName || '' })) };
  } catch { WXA = { ...WXA, at: Date.now(), sig }; } // outside the US, or offline: keep whatever was showing
  const el = $('#wxalert'); if (el) el.outerHTML = alertCard();
}
function alertCard() {
  if (!WXA.list.length) return '<span id="wxalert" hidden></span>';
  const bad = x => /extreme|severe/i.test(x.sev);
  return `<section id="wxalert">${WXA.list.slice(0, 3).map((x, i) => `<button class="wxa ${bad(x) ? 'bad' : ''}" data-a="wxAlert" data-i="${i}"><b>${bad(x) ? '🚨' : '⚠️'} ${esc(x.ev)}</b><small>${x.end ? 'Until ' + new Date(x.end).toLocaleString(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit' }) + ' · ' : ''}Tap for details</small></button>`).join('')}</section>`;
}

/* ---------- 🥊 UFC: the next event and its fights (ESPN, no key) ---------- */
let UFC = null;
async function loadUFC(force) {
  if (layout().hidden.includes('ufc')) return;
  if (!force && UFC && Date.now() - UFC.at < 10 * 6e4) return;
  const v = await cached('ufc', force ? 0 : 20 * 6e4, async () => {
    const pick = j => (j.events || []).map(e => ({ name: e.name, d: e.date, venue: e.competitions?.[0]?.venue?.fullName || e.venues?.[0]?.fullName || '', url: (e.links || []).find(l => l.href)?.href || 'https://www.espn.com/mma/schedule',
      fights: (e.competitions || []).map(c => ({ w: c.type?.abbreviation || c.type?.text || '', st: c.status?.type?.state || 'pre', how: c.status?.type?.shortDetail || '', d: c.date,
        a: (c.competitors || []).map(x => ({ n: x.athlete?.displayName || '', r: x.records?.[0]?.summary || '', win: !!x.winner })) })).filter(f => f.a.length === 2).reverse() }));
    let j = await (await fetch('https://site.api.espn.com/apis/site/v2/sports/mma/ufc/scoreboard')).json(), evs = pick(j);
    const live = evs.find(e => Date.parse(e.d) > Date.now() - 30 * 36e5);
    if (!live) { // the scoreboard is still on a finished event: jump to the next one on the calendar
      const nx = (j.leagues?.[0]?.calendar || []).map(c => c.startDate).filter(d => d && Date.parse(d) > Date.now()).sort()[0];
      if (nx) { const k = nx.slice(0, 10).replace(/-/g, ''); j = await (await fetch('https://site.api.espn.com/apis/site/v2/sports/mma/ufc/scoreboard?dates=' + k)).json(); evs = pick(j).concat(evs); }
    }
    const e = evs.find(x => Date.parse(x.d) > Date.now() - 30 * 36e5) || evs[0]; if (!e) throw new Error('none');
    return e;
  });
  UFC = { at: Date.now(), e: v };
  const el = $('#ufc'); if (el) el.outerHTML = ufcCard();
}
function ufcCard() {
  const head = secHead('🥊 UFC', UFC?.e ? `<a class="link-btn" href="${esc(UFC.e.url)}" target="_blank" rel="noopener">Full card ›</a>` : '');
  if (!UFC) return `<section class="card" id="ufc">${head}${'<div class="skel" style="height:44px;margin:4px 0"></div>'.repeat(3)}</section>`;
  const e = UFC.e; if (!e) return `<section class="card" id="ufc">${head}<div class="muted">Couldn’t load the next event.</div></section>`;
  const t = Date.parse(e.fights[0]?.d || e.d), now = Date.now(), last = n => n.split(' ').slice(-1)[0];
  const when = t - now > 864e5 ? `in ${Math.ceil((t - now) / 864e5)}d` : t > now ? `in ${hmin(t - now)}` : e.fights.some(f => f.st !== 'post') ? 'on now' : 'finished';
  return `<section class="card" id="ufc">${head}
    <div class="mv-win"><b>${esc(e.name)}</b><br>${new Date(t).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })} · main card ${tm(t)} · ${when}${e.venue ? '<br><span class="muted">' + esc(e.venue) + '</span>' : ''}</div>
    ${e.fights.slice(0, 5).map((f, i) => `<div class="mvr"><span class="mv-t"><b>${f.a.map(x => (x.win ? '✓ ' : '') + esc(i ? last(x.n) : x.n)).join(' <span class="muted" style="font-weight:500">vs</span> ')}</b><small>${esc(f.w)}${f.st === 'post' ? ' · ' + esc(f.how) : f.a.every(x => x.r) ? ' · ' + f.a.map(x => esc(x.r)).join(' vs ') : ''}</small></span>${i === 0 ? '<span class="rel-d hot">Main</span>' : f.st === 'in' ? '<span class="rel-d hot">Live</span>' : ''}</div>`).join('')}
    ${e.fights.length > 5 ? `<p class="muted" style="font-size:12.5px;margin:8px 0 0">+ ${e.fights.length - 5} more fights on the card</p>` : ''}
  </section>`;
}

/* ---------- 🎞️ New trailers (Rotten Tomatoes Trailers on YouTube, read through rss2json; no key) ---------- */
let TRL = null;
async function loadTrailers(force) {
  if (layout().hidden.includes('trailers')) return;
  if (!force && TRL && Date.now() - TRL.at < 30 * 6e4) return;
  const v = await cached('trailers', force ? 0 : 2 * 36e5, async () => {
    const j = await (await fetch('https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent('https://www.youtube.com/feeds/videos.xml?user=movieclipstrailers'))).json();
    if (j.status !== 'ok') throw new Error('bad');
    const txt = t => String(t || '').replace(/&amp;/g, '&').replace(/&#0?39;|&apos;/g, '’').replace(/&quot;/g, '"');
    const all = (j.items || []).filter(i => /^https:\/\/www\.youtube\.com\/watch\?v=/.test(i.link || '')).map(i => ({ t: txt(i.title), url: i.link, img: i.thumbnail, at: Date.parse(String(i.pubDate).replace(' ', 'T') + 'Z') }));
    const tr = all.filter(x => /trailer|teaser/i.test(x.t) && !/this week/i.test(x.t));
    return (tr.length >= 3 ? tr : all).slice(0, 10);
  });
  TRL = { at: Date.now(), list: v };
  const el = $('#trailers'); if (el) el.outerHTML = trailersCard();
}
function trailersCard() {
  const head = secHead('🎞️ New trailers', '<a class="link-btn" href="https://www.youtube.com/@RottenTomatoesTRAILERS/videos" target="_blank" rel="noopener">More ›</a>');
  if (!TRL) return `<section class="card" id="trailers">${head}<div class="cd-row">${'<div class="skel fg-sk"></div>'.repeat(3)}</div></section>`;
  if (!TRL.list || !TRL.list.length) return `<section class="card" id="trailers">${head}<div class="muted">Couldn’t load trailers right now.</div></section>`;
  const age = t => { const h = Math.max(1, Math.round((Date.now() - t) / 36e5)); return h < 24 ? `${h}h ago` : `${Math.round(h / 24)}d ago`; };
  const kind = t => /teaser/i.test(t) ? 'Teaser' : /trailer/i.test(t) ? 'Trailer' : 'Clip';
  const name = t => t.replace(/\s*\(\d{4}\)?\s*$/, '').replace(/\s*(official\s+)?(teaser\s+)?(trailer|teaser)(\s*#?\d+)?\s*$/i, '').trim() || t;
  return `<section class="card" id="trailers">${head}<div class="cd-row">${TRL.list.map(x => `<a class="fg" href="${esc(x.url)}" target="_blank" rel="noopener">
    <span class="trl-img"><img src="${esc(x.img)}" alt="" loading="lazy"><i>▶</i></span><b>${esc(name(x.t))}</b><small><em>${kind(x.t)}</em>${age(x.at)}</small></a>`).join('')}</div></section>`;
}
function gamesSheet() {
  const games = S.games || [];
  openSheet(`<div class="sheet-head"><div class="sheet-title" style="margin:0">Your games</div><div class="spacer"></div><button class="ghost" data-a="closeSheet">Done</button></div>
    <p class="muted" style="font-size:13px;margin:0 0 10px">Add any game to get its news, patches and updates on the Game news card. GTA 6 is always there.</p>
    ${games.map((x, i) => `<div class="mvr"><span class="mv-t"><b>${esc(x)}</b></span><button class="mv-go" data-a="gameDel" data-i="${i}">Remove</button></div>`).join('')}
    <label class="label">Game name</label><input class="input" id="gm-name" placeholder="e.g. The Sims 4" autocomplete="off">
    <div class="chip-row" style="margin-top:8px;flex-wrap:wrap">${['Fortnite', 'The Sims 4', 'NBA 2K27', 'Call of Duty', 'Minecraft', 'Roblox'].filter(x => !games.includes(x)).map(x => `<button class="habit-chip" data-a="gameAdd" data-v="${x}">+ ${x}</button>`).join('')}</div>
    <button class="btn" style="width:100%;margin-top:12px" data-a="gameAdd">Add game</button>`, { onClose: () => { render(); loadGTA(); } });
}

/* ---------- 📌 Sticky note: one pinned note at the top of Today (S.sticky, synced) ---------- */
function stickyCard() {
  const t = S.sticky || '';
  return `<section class="sticky ${t ? '' : 'empty'}" id="sticky"><span class="sticky-pin">📌</span><textarea data-input="sticky" rows="${Math.min(8, Math.max(1, t.split('\n').reduce((n, l) => n + Math.max(1, Math.ceil(l.length / 32)), 0)))}" maxlength="400" placeholder="Pin a note: the one thing not to forget" aria-label="Sticky note">${esc(t)}</textarea>${t ? '<button class="sticky-x" data-a="stickyClear" aria-label="Clear note">✕</button>' : ''}</section>`;
}
const stickyFit = el => { el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight, 220) + 'px'; };

/* ---------- 🔳 QR maker: a link, some text, or Wi-Fi details as a code people can scan. Nothing here is saved. ---------- */
let qrP = null;
const loadQR = () => qrP || (qrP = new Promise((ok, bad) => {
  const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js';
  sc.onload = ok; sc.onerror = () => { qrP = null; bad(new Error('load')); }; document.head.appendChild(sc);
}));
function qrCard() {
  return `<section class="card" id="qr">${secHead('🔳 QR maker')}
    <div class="btn-row" style="margin-top:0"><button class="btn secondary" data-a="qrOpen" data-v="link">🔗 Link or text</button><button class="btn secondary" data-a="qrOpen" data-v="wifi">📶 Wi-Fi</button></div>
    <p class="muted" style="font-size:12.5px;margin:8px 0 0">Make a code friends can scan to open a link or join your Wi-Fi.</p></section>`;
}
function qrSheet(mode) {
  openSheet(`<div class="sheet-head"><div class="sheet-title" style="margin:0">${mode === 'wifi' ? 'Wi-Fi QR code' : 'QR code'}</div><div class="spacer"></div><button class="ghost" data-a="closeSheet">Done</button></div>
    ${mode === 'wifi' ? `<label class="label" style="margin-top:0">Network name</label><input class="input" id="qr-ssid" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Your Wi-Fi name">
      <label class="label">Wi-Fi password</label><input class="input" id="qr-pass" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Leave blank for an open network">
      <p class="muted" style="font-size:12.5px;margin:8px 0 0">Stays on this screen only. Dash doesn’t save or sync it.</p>`
    : `<textarea class="input" id="qr-text" rows="3" autocapitalize="off" spellcheck="false" placeholder="Paste a link or type anything"></textarea>`}
    <div id="qr-out" class="qr-out"><span class="muted">${mode === 'wifi' ? 'Type the network name to make the code.' : 'Type or paste something to make the code.'}</span></div>`, {
    onMount: sh => {
      const draw = async () => {
        const out = $('#qr-out', sh); if (!out) return;
        const q = v => String(v).replace(/([\\;,:"])/g, '\\$1');
        let text = '';
        if (mode === 'wifi') { const ssid = $('#qr-ssid', sh).value.trim(), pw = $('#qr-pass', sh).value; if (ssid) text = `WIFI:T:${pw ? 'WPA' : 'nopass'};S:${q(ssid)};${pw ? `P:${q(pw)};` : ''};`; }
        else text = $('#qr-text', sh).value.trim();
        if (!text) { out.innerHTML = `<span class="muted">${mode === 'wifi' ? 'Type the network name to make the code.' : 'Type or paste something to make the code.'}</span>`; return; }
        try {
          await loadQR();
          const qr = qrcode(0, 'M'); qr.addData(text, 'Byte'); qr.make();
          out.innerHTML = `<div class="qr-box">${qr.createSvgTag({ cellSize: 6, margin: 3, scalable: true })}</div><small class="muted">${mode === 'wifi' ? 'Point a phone camera at this to join.' : 'Point a phone camera at this to open it.'}</small>`;
        } catch { out.innerHTML = '<span class="muted">Couldn’t make the code. That may be too much text, or you’re offline.</span>'; }
      };
      let t; sh.addEventListener('input', () => { clearTimeout(t); t = setTimeout(draw, 250); });
    },
  });
}

/* ---------- 📺 Next episodes for the shows you watch (TVmaze, no key) ---------- */
let TV = {};
async function loadTV(force) {
  const shows = S.shows || []; if (!shows.length || layout().hidden.includes('tv')) return;
  if (!force && TV.at && Date.now() - TV.at < 60 * 6e4) return;
  TV.at = Date.now();
  await Promise.all(shows.map(async s => {
    TV[s.id] = await cached('tv' + s.id, 6 * 36e5, async () => {
      const j = await (await fetch(`https://api.tvmaze.com/shows/${s.id}?embed[]=nextepisode&embed[]=previousepisode`)).json();
      const ep = e => e && { s: e.season, n: e.number, name: e.name, at: e.airstamp ? Date.parse(e.airstamp) : Date.parse(e.airdate + 'T20:00') };
      return { name: j.name, img: j.image?.medium || '', status: j.status, net: j.network?.name || j.webChannel?.name || '', next: ep(j._embedded?.nextepisode), prev: ep(j._embedded?.previousepisode), url: j.url };
    });
  }));
  const el = $('#tv'); if (el) el.outerHTML = tvCard();
}
function tvCard() {
  const shows = S.shows || [], now = Date.now();
  const head = secHead('📺 Next episodes', '<button class="link-btn" data-a="tvAdd">+ Show</button>');
  if (!shows.length) return `<section class="card" id="tv">${head}<div class="muted">Add the shows you watch and see when the next episode drops.</div><button class="chip" data-a="tvAdd" style="margin-top:10px">+ Add a show</button></section>`;
  const rows = shows.map(s => ({ s, d: TV[s.id] })).sort((a, b) => (a.d?.next?.at || 9e15) - (b.d?.next?.at || 9e15));
  return `<section class="card" id="tv">${head}${rows.map(({ s, d }) => {
    const nx = d?.next, sub = !d ? 'Loading…' : nx ? `S${nx.s}E${nx.n} · ${shortDay(nx.at)} ${tm(nx.at)}${d.net ? ' · ' + esc(d.net) : ''}` : d.status === 'Ended' ? 'Show has ended' : d.prev ? `Last: S${d.prev.s}E${d.prev.n} · ${new Date(d.prev.at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} · no date for the next one yet` : 'No episode dates yet';
    const badge = nx ? (nx.at - now < 864e5 ? `<span class="rel-d hot">${nx.at <= now ? 'Out' : hmin(nx.at - now)}</span>` : `<span class="rel-d">${Math.ceil((nx.at - now) / 864e5)}d</span>`) : '';
    return `<div class="mvr tv" data-a="tvShow" data-id="${s.id}">${d?.img ? `<img src="${esc(d.img)}" alt="" loading="lazy">` : ''}<span class="mv-t"><b>${esc(d?.name || s.name)}</b><small>${sub}</small></span>${badge}</div>`;
  }).join('')}</section>`;
}
function tvSearchSheet() {
  openSheet(`<div class="sheet-head"><div class="sheet-title" style="margin:0">Add a show</div><div class="spacer"></div><button class="ghost" data-a="closeSheet">Done</button></div>
    <input class="input" id="tv-q" type="search" placeholder="Search shows, e.g. One Piece" autocomplete="off"><div id="tv-res" style="margin-top:8px"></div>`, {
    onClose: () => render(),
    onMount: sh => {
      let t; $('#tv-q', sh).addEventListener('input', e => {
        clearTimeout(t); const q = e.target.value.trim(); if (q.length < 2) return;
        t = setTimeout(async () => {
          try {
            const j = await (await fetch('https://api.tvmaze.com/search/shows?q=' + encodeURIComponent(q))).json(), have = new Set((S.shows || []).map(x => x.id));
            $('#tv-res').innerHTML = j.slice(0, 8).map(({ show: x }) => `<div class="mvr tv">${x.image?.medium ? `<img src="${esc(x.image.medium)}" alt="">` : ''}<span class="mv-t"><b>${esc(x.name)}</b><small>${esc([x.premiered?.slice(0, 4), x.network?.name || x.webChannel?.name, x.status].filter(Boolean).join(' · '))}</small></span>
              ${have.has(x.id) ? '<span class="rel-add on">✓</span>' : `<button class="rel-add" data-a="tvPick" data-id="${x.id}" data-n="${esc(x.name)}" aria-label="Add ${esc(x.name)}">+</button>`}</div>`).join('') || '<div class="muted">No shows found.</div>';
          } catch { $('#tv-res').innerHTML = '<div class="muted">Couldn’t search right now.</div>'; }
        }, 300);
      });
      setTimeout(() => $('#tv-q', sh)?.focus(), 300);
    },
  });
}
/* ---------- Fortnite item shop (fortnite-api.com, no key) ---------- */
let FN = { day: '', items: null, err: false, at: 0 };
try { const c = JSON.parse(localStorage.getItem('dash.fn')); if (c && Array.isArray(c.items)) FN = { ...FN, ...c, err: false }; } catch {}
function fnItem(x) {
  const b = x.brItems || [], car = (x.cars || [])[0], ins = (x.instruments || [])[0], tr = (x.tracks || [])[0], lego = (x.legoKits || [])[0], f = b[0];
  const name = x.bundle?.name || f?.name || car?.name || ins?.name || lego?.name || (tr ? `${tr.title} · ${tr.artist}` : '');
  const img = x.bundle?.image || (b.length === 1 && (f.images?.icon || f.images?.featured)) || x.newDisplayAsset?.renderImages?.[0]?.image || f?.images?.featured || f?.images?.icon || car?.images?.large || car?.images?.small
    || ins?.images?.large || ins?.images?.small || lego?.images?.large || lego?.images?.small || tr?.albumArt || '';
  const type = x.bundle ? 'Bundle' : f ? f.type?.displayValue || 'Item' : car ? 'Car' : ins ? 'Instrument' : tr ? 'Jam Track' : lego ? 'LEGO' : 'Item';
  const c = x.colors || {}, col = k => c[k] && /^[0-9a-f]{6,8}$/i.test(c[k]) ? '#' + c[k].slice(0, 6) : '';
  return { k: x.offerId, name, img, type, price: x.finalPrice, reg: x.regularPrice, in: Date.parse(x.inDate), out: Date.parse(x.outDate),
    sec: (x.layout?.name || 'Other').trim(), rarity: f?.rarity?.displayValue || car?.rarity?.displayValue || '', set: f?.set?.value || '',
    desc: f?.description || car?.description || ins?.description || '', c1: col('color1'), c2: col('color2') || col('color3'),
    ids: [...b.map(y => y.id), car?.id, ins?.id, lego?.id, tr?.id].filter(Boolean), track: !!tr && !f };
}
async function loadFN(force) {
  if (layout().hidden.includes('fortnite')) return;
  const day = new Date().toISOString().slice(0, 10); // the shop resets at midnight UTC
  if (!force && FN.items && FN.day === day && Date.now() - FN.at < 30 * 6e4) return;
  try {
    const j = await (await fetch('https://fortnite-api.com/v2/shop')).json();
    const items = (j.data?.entries || []).map(fnItem).filter(x => x.name && x.img);
    if (!items.length) throw new Error('empty');
    FN = { day, items, err: false, at: Date.now() };
    try { localStorage.setItem('dash.fn', JSON.stringify(FN)); } catch {}
  } catch { FN.err = true; }
  const el = $('#fortnite'); if (el) el.outerHTML = fortniteCard();
}
const fnWish = () => S.fnWish || [];
const fnWished = it => fnWish().some(w => it.ids.includes(w.id) || w.name === it.name);
function fnReset() { const d = new Date(); d.setUTCHours(24, 0, 0, 0); return d.getTime(); }
const VB = '<img class="vb" src="https://fortnite-api.com/images/vbuck.png" alt="V-Bucks">';
const fnTile = it => `<button class="fn-tile ${fnWished(it) ? 'wish' : ''}" data-a="fnItem" data-k="${esc(it.k)}" style="--c1:${it.c1 || '#3a3f6b'};--c2:${it.c2 || '#1d2040'}">
  <img src="${esc(it.img)}" alt="" loading="lazy"><span class="fn-n">${esc(it.name)}</span><span class="fn-p">${VB}${it.price.toLocaleString()}${it.reg > it.price ? ` <s>${it.reg.toLocaleString()}</s>` : ''}</span>${fnWished(it) ? '<i>⭐</i>' : ''}</button>`;
function fortniteCard() {
  const now = Date.now(), all = (FN.items || []).filter(x => !x.track), day = new Date().toISOString().slice(0, 10);
  const head = secHead('🛒 Fortnite shop', FN.items ? `<button class="link-btn" data-a="fnAll">See all ›</button>` : '');
  if (!FN.items) return `<section class="card" id="fortnite">${head}${FN.err ? '<div class="muted">Couldn’t load the item shop. Pull down to try again.</div>' : `<div class="cd-row">${'<div class="skel fn-sk"></div>'.repeat(4)}</div>`}</section>`;
  const fresh = all.filter(x => new Date(x.in).toISOString().slice(0, 10) === day);
  const leaving = all.filter(x => x.out - now < 864e5 && !fresh.includes(x));
  const wish = all.filter(fnWished);
  const row = (title, list) => list.length ? `<div class="fn-sec"><small>${title}</small><div class="cd-row">${list.slice(0, 14).map(fnTile).join('')}</div></div>` : '';
  return `<section class="card" id="fortnite">${head}
    <div class="fn-sum">Resets in <b>${hmin(fnReset() - now)}</b> · ${all.length} items${FN.err ? ' · showing saved shop' : ''}</div>
    ${wish.length ? `<div class="fn-wish">⭐ On your wishlist and in the shop now: <b>${wish.map(x => esc(x.name)).join(', ')}</b></div>` : ''}
    ${row(fresh.length ? 'New today' : 'In the shop', fresh.length ? fresh : all)}
    ${row('Leaving tonight', leaving)}
  </section>`;
}
function fnItemSheet(it) {
  const now = Date.now(), w = fnWished(it), days = Math.ceil((it.out - now) / 864e5);
  openSheet(`<div class="fn-big" style="--c1:${it.c1 || '#3a3f6b'};--c2:${it.c2 || '#1d2040'}"><img src="${esc(it.img)}" alt=""></div>
    <div class="sheet-title" style="margin:12px 0 2px">${esc(it.name)}</div>
    <div class="muted" style="font-size:13px">${esc([it.rarity, it.type, it.set && it.set + ' set'].filter(Boolean).join(' · '))}</div>
    ${it.desc ? `<p style="margin:10px 0 0;font-size:14px">${esc(it.desc)}</p>` : ''}
    <div class="fn-facts"><div><small>Price</small><b>${VB}${it.price.toLocaleString()}</b>${it.reg > it.price ? `<em>was ${it.reg.toLocaleString()}</em>` : ''}</div>
      <div><small>Leaves</small><b>${it.out - now < 864e5 ? 'Tonight' : days > 20 ? 'Later this month' : new Date(it.out).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</b></div>
      <div><small>Section</small><b>${esc(it.sec)}</b></div></div>
    <button class="btn ${w ? 'secondary' : ''}" style="width:100%;margin-top:14px" data-a="fnWish" data-k="${esc(it.k)}">${w ? '★ On your wishlist (tap to remove)' : '☆ Add to wishlist'}</button>
    <p class="muted" style="font-size:12.5px;margin:8px 0 0">Wishlisted items show at the top of the shop card whenever they come back.</p>`);
}
let FNQ = { q: '', sec: '' };
function fnAllBody() {
  const { q, sec } = FNQ;
  const all = FN.items || [], secs = [...new Set(all.map(x => x.sec))].sort((a, b) => (a === 'Other') - (b === 'Other') || (a === 'Jam Tracks') - (b === 'Jam Tracks'));
  const list = all.filter(x => (!sec ? !x.track : x.sec === sec) && (!q || x.name.toLowerCase().includes(q.toLowerCase())));
  const groups = sec ? [[sec, list]] : secs.map(s => [s, list.filter(x => x.sec === s)]).filter(g => g[1].length);
  return `<div class="chip-row" style="margin-bottom:6px"><button class="habit-chip ${!sec ? 'on' : ''}" data-a="fnSec" data-v="">All</button>${secs.map(s => `<button class="habit-chip ${s === sec ? 'on' : ''}" data-a="fnSec" data-v="${esc(s)}">${esc(s)}</button>`).join('')}</div>
    ${groups.length ? groups.map(([s, l]) => `<div class="fn-sec"><small>${esc(s)}</small><div class="fn-grid">${l.map(fnTile).join('')}</div></div>`).join('') : '<div class="muted">Nothing matches.</div>'}`;
}
function fnAllSheet() {
  FNQ = { q: '', sec: '' };
  openSheet(`<div class="sheet-head"><div class="sheet-title" style="margin:0">Item shop</div><div class="spacer"></div><button class="ghost" data-a="closeSheet">Done</button></div>
    <input class="input" id="fn-q" type="search" placeholder="Search the shop" style="margin-bottom:8px">
    <div id="fn-all">${fnAllBody()}</div>`, { full: true, onMount: sh => $('#fn-q', sh).addEventListener('input', e => { FNQ.q = e.target.value; $('#fn-all').innerHTML = fnAllBody(); }) });
}
/* ---------- GTA 6: the latest news, patches and Rockstar posts ---------- */
let GTA = { ts: 0, items: null, err: false };
// '' is GTA 6 (always there); any other value is a game you added (S.games).
const curGame = () => { let g = ''; try { g = localStorage.getItem('dash.gm') || ''; } catch { } return (S.games || []).includes(g) ? g : ''; };
const gameKey = g => g ? 'dash.gn.' + g.toLowerCase().replace(/[^a-z0-9]+/g, '-') : 'dash.gta';
const gameSaved = g => { try { const c = JSON.parse(localStorage.getItem(gameKey(g))); if (c && Array.isArray(c.items)) return { ts: c.ts || 0, items: c.items, err: false, g }; } catch { } return { ts: 0, items: null, err: false, g }; };
const gameFeeds = g => g ? [[`"${g}" when:7d`, false], [`"${g}" (update OR patch OR "patch notes" OR hotfix OR DLC OR season OR expansion) when:21d`, true]] : GTA_FEEDS;
try { GTA = gameSaved(curGame()); } catch { }
const GTA_FEEDS = [['"GTA 6" OR "GTA VI" OR "Grand Theft Auto VI" when:3d', false], ['"GTA 6" (update OR patch OR "patch notes" OR hotfix OR DLC OR "GTA Online" OR Rockstar) when:14d', true]];
const GTA_UPD = /\b(updates?|patch(es|ed)?|patch notes|hotfix(es)?|dlc|expansion|gta online|newswire|maintenance|servers?|bug ?fix(es)?|nerf(s|ed)?|buff(s|ed)?)\b/i;
async function loadGTA(force) {
  const g = curGame(); if (GTA.g !== g) GTA = gameSaved(g);
  if (layout().hidden.includes('gta') || (!force && Date.now() - GTA.ts < 20 * 6e4)) return;
  const had = GTA.ts; GTA.ts = Date.now();
  const txt = t => String(t || '').replace(/&amp;/g, '&').replace(/&#0?39;|&apos;/g, '’').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  const got = await Promise.allSettled(gameFeeds(g).map(async ([q, upd]) => {
    const rss = `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=en-US&gl=US&ceid=US:en`;
    const read = async u => { const j = await (await fetch('https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent(u))).json(); if (j.status !== 'ok') throw new Error('feed'); return j.items || []; };
    try { return await read(rss); } catch {
      // Google News sometimes turns the reader away, so fall back to Bing News. Its links wrap the real one, and it has no "- Source" ending.
      const bing = await read(`https://www.bing.com/news/search?q=${encodeURIComponent(`"${g || 'GTA 6'}"${upd ? ' update' : ''}`)}&format=rss&qft=${encodeURIComponent('sortbydate="1"')}`);
      return bing.map(it => { let link = it.link || ''; try { link = new URL(link).searchParams.get('url') || link; } catch { } let src = ''; try { src = new URL(link).hostname.replace(/^www\./, ''); } catch { } return { ...it, link, title: src ? `${it.title} - ${src}` : it.title }; });
    }
  }));
  // Only keep stories that actually name the game (search results can drift).
  const word = g ? g.split(/\s+/).filter(w => !/^(the|of|a|an|and)$/i.test(w)).sort((a, b) => b.length - a.length)[0] || g : '', about = t => g ? t.toLowerCase().includes(word.toLowerCase()) : /gta|grand theft auto|rockstar/i.test(t);
  if (curGame() !== g) return; // switched games while this was loading
  const seen = new Set(), items = [];
  got.forEach((r, fi) => r.status === 'fulfilled' && r.value.forEach(it => {
    const full = txt(it.title), cut = full.lastIndexOf(' - '), title = cut > 20 ? full.slice(0, cut) : full, src = cut > 20 ? full.slice(cut + 3) : '';
    const at = Date.parse(String(it.pubDate || '').replace(' ', 'T') + 'Z'), key = title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().slice(0, 60);
    if (!title || !/^https:\/\//.test(it.link || '') || !at || !about(title) || seen.has(key)) return; seen.add(key);
    items.push({ title, src, at, link: it.link, upd: GTA_UPD.test(title) });
  }));
  if (items.length) {
    GTA.items = items.sort((a, b) => b.at - a.at).slice(0, 20); GTA.err = false;
    try { localStorage.setItem(gameKey(g), JSON.stringify({ ts: GTA.ts, items: GTA.items })); } catch {}
  } else { GTA.err = true; GTA.ts = GTA.items ? had : 0; }
  const el = $('#gta'); if (el) el.outerHTML = gtaCard();
}
function gtaCard() {
  const now = Date.now(), all = GTA.items || [], list = GTA.only ? all.filter(x => x.upd) : all, open = GTA.more ? list : list.slice(0, 6);
  const age = t => { const m = Math.max(0, (now - t) / 6e4); return m < 60 ? `${Math.max(1, Math.round(m))}m ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago`; };
  const fresh = list.filter(x => now - x.at < 864e5).length, tab = (on, label, v) => `<button class="gta-tab ${on ? 'on' : ''}" data-a="gtaOnly" data-v="${v}">${label}</button>`;
  const g = curGame(), name = g || 'GTA 6', games = S.games || [];
  const chips = `<div class="chip-row" style="margin-bottom:8px">${['', ...games].map(x => `<button class="habit-chip ${x === g ? 'on' : ''}" data-a="gamePick" data-v="${esc(x)}">${esc(x || 'GTA 6')}</button>`).join('')}<button class="habit-chip" data-a="gameEdit">${games.length ? '✎ Games' : '+ Game'}</button></div>`;
  return `<section class="card" id="gta">${secHead('🎮 Game news', `<span style="display:flex;gap:14px"><button class="link-btn" data-a="gtaRefresh">Refresh</button>${g ? '' : '<a class="link-btn" href="https://www.rockstargames.com/newswire" target="_blank" rel="noopener">Newswire</a>'}</span>`)}
    ${chips}
    ${!GTA.items ? (GTA.err ? `<div class="muted">Couldn’t load ${esc(name)} news right now. Tap Refresh to try again.</div>` : '<div class="gta-list">' + '<div class="skel" style="height:44px;margin:8px 0"></div>'.repeat(4) + '</div>')
      : `<div class="gta-tabs">${tab(!GTA.only, 'Everything', '')}${tab(GTA.only, 'Patches & updates', '1')}</div>
      <div class="gta-sum">${!list.length ? 'No patch or update news lately' : fresh ? `<b>${fresh} new</b> in the last 24 hours` : 'Nothing new in the last 24 hours'}${GTA.err ? ' · showing saved news' : ''}</div>
      <div class="gta-list">${open.map(x => `<a class="gta-row ${now - x.at < 864e5 ? 'new' : ''}" href="${esc(x.link)}" target="_blank" rel="noopener"><span class="gta-t"><b>${esc(x.title)}</b><small>${x.upd ? '<em>Update</em>' : ''}${esc(x.src)}${x.src ? ' · ' : ''}${age(x.at)}</small></span><i></i></a>`).join('')}</div>
      ${list.length > 6 ? `<button class="link-btn more" data-a="gtaMore">${GTA.more ? 'Show fewer' : `${list.length - 6} more ›`}</button>` : ''}`}
  </section>`;
}
async function loadAnime() {
  if (!S.widgets.anime || (ANI.day === dkey() && ANI.list)) return;
  const a = Math.floor(parseKey(dkey()).getTime() / 1000), b = a + 86400;
  const query = `{Page(perPage:50){airingSchedules(airingAt_greater:${a - 1},airingAt_lesser:${b},sort:TIME){airingAt episode media{id title{english romaji} coverImage{medium} popularity isAdult countryOfOrigin siteUrl}}}}`;
  try {
    const j = await (await fetch('https://graphql.anilist.co', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query }) })).json();
    ANI = { day: dkey(), list: j.data.Page.airingSchedules.filter(x => !x.media.isAdult && x.media.countryOfOrigin === 'JP')
      .sort((x, y) => y.media.popularity - x.media.popularity).slice(0, 10).sort((x, y) => x.airingAt - y.airingAt) };
  } catch { ANI.list = ANI.list || []; }
  const el = $('#anime'); if (el) el.outerHTML = animeCard();
}
function myAnime() {
  try { const o = JSON.parse(localStorage.getItem('anitrack.list.v1')) || {}; return new Map(Object.values(o).filter(x => x.status === 'watching' || x.status === 'plan_to_watch').map(x => [x.alId, x])); } catch { return new Map(); }
}
function animeCard() {
  if (!S.widgets.anime) return '';
  const now = Date.now() / 1000, mine = myAnime();
  if (ANI.list && mine.size) ANI.list.sort((x, y) => (mine.has(y.media.id) - mine.has(x.media.id)) || x.airingAt - y.airingAt);
  return `<section class="card" id="anime">
    ${secHead('📺 Airing today', `<a class="link-btn" href="https://eddyarriaga00.github.io/anitrack/" target="_blank" rel="noopener">AniTrack</a>`)}
    ${!ANI.list ? '<div class="muted">Loading schedule…</div>' : !ANI.list.length ? '<div class="muted">Nothing airing today.</div>' : `<div class="cd-row">${ANI.list.map(x => `
      <a class="ani ${x.airingAt < now ? 'aired' : ''} ${mine.has(x.media.id) ? 'mine' : ''}" href="${mine.has(x.media.id) ? `https://eddyarriaga00.github.io/anitrack/#anime/${x.media.id}` : esc(x.media.siteUrl)}" target="_blank" rel="noopener">
        <img src="${esc(x.media.coverImage.medium)}" alt="" loading="lazy">
        <span class="t">${esc(x.media.title.english || x.media.title.romaji)}</span>
        <span class="d">${mine.has(x.media.id) ? (mine.get(x.media.id).status === 'watching' ? `★ You’re on ep ${mine.get(x.media.id).watched || 0} · ` : '★ On your list · ') : ''}Ep ${x.episode} · ${x.airingAt < now ? 'Out now' : new Date(x.airingAt * 1000).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span></a>`).join('')}</div>`}
  </section>`;
}
/* ---------- StockBot portfolio (your bot publishes core.json next to its site) ---------- */
const PF_URL = 'https://eddyarriaga00.github.io/StockBot/data/core.json';
let PF = {};
async function loadPortfolio() {
  if (!S.widgets.portfolio || Date.now() - (PF.ts || 0) < 5 * 60e3) return;
  PF.ts = Date.now();
  try {
    const d = await (await fetch(PF_URL + '?t=' + Math.floor(Date.now() / 3e5), { cache: 'no-store' })).json();
    const a = d.account?.account || {};
    PF = { ts: Date.now(), ok: true, at: (+d.updated || 0) * 1000, eq: +a.equity, day: +a.day_pl, dayPct: +a.day_pl_pct, tot: +a.total_pl, totPct: +a.total_pl_pct,
      open: !!d.clock?.is_open, bot: d.bot?.strategy_name || '',
      pos: (d.account?.positions || []).map(x => ({ s: x.symbol, v: +x.market_value, pct: +x.unrealized_pl_pct, day: +x.day_pl_pct })).sort((x, y) => y.v - x.v) };
  } catch { PF = { ts: Date.now(), ok: false }; }
  const el = $('#portfolio'); if (el) el.outerHTML = portfolioCard();
}
function portfolioCard() {
  if (!S.widgets.portfolio || PF.ok === false) return '<span id="portfolio" hidden></span>';
  if (!PF.ok) return `<section class="card" id="portfolio">${secHead('🤖 StockBot')}<div class="skel" style="width:58%;height:30px"></div><div class="skel" style="width:40%;margin-top:10px"></div><div class="pf-pos" style="margin-top:12px">${'<div class="skel" style="height:38px;padding:0"></div>'.repeat(4)}</div></section>`;
  const usd = n => (n < 0 ? '−$' : '$') + Math.abs(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const pct = n => `${n >= 0 ? '+' : '−'}${Math.abs(n).toFixed(2)}%`;
  const stale = Date.now() - PF.at > 26 * 36e5;
  return `<section class="card pressable" id="portfolio">
    ${secHead('🤖 StockBot', `<a class="link-btn" href="https://eddyarriaga00.github.io/StockBot/" target="_blank" rel="noopener">Open</a>`)}
    <div class="pf-top"><b>${usd(PF.eq)}</b><span class="chg ${PF.day >= 0 ? 'up' : 'down'}">${PF.day >= 0 ? '+' : '−'}${usd(Math.abs(PF.day))} (${pct(PF.dayPct)}) today</span></div>
    <div class="muted" style="font-size:13px;margin:2px 0 10px">All time <span class="${PF.tot >= 0 ? 'pos' : 'neg'}">${usd(PF.tot)} (${pct(PF.totPct)})</span>${PF.bot ? ` · ${esc(PF.bot)}` : ''} · ${stale ? `<span class="neg">last update ${/ago|now/i.test(ago(PF.at)) ? ago(PF.at).toLowerCase() : ago(PF.at)}</span>` : `updated ${ago(PF.at).toLowerCase()}`}</div>
    ${PF.pos.length ? `<div class="pf-pos">${PF.pos.slice(0, 6).map(x => `<div><b>${esc(x.s)}</b><span class="chg ${x.pct >= 0 ? 'up' : 'down'}">${pct(x.pct)}</span></div>`).join('')}</div>` : '<div class="muted">No open positions.</div>'}
  </section>`;
}

/* ---------- Spotify now playing. You sign in with your own Spotify app (PKCE, no secret);
   the tokens stay in this device's storage and never go to the sync vault. ---------- */
const SP_SCOPES = 'user-read-playback-state user-modify-playback-state user-read-currently-playing user-read-recently-played';
const spRedirect = () => location.origin + location.pathname;
const spOn = () => S.widgets.spotify !== false;
let SPT = (() => { try { return JSON.parse(localStorage.getItem('dash.spotify')) || {}; } catch { return {}; } })();
const spSave = () => { try { localStorage.setItem('dash.spotify', JSON.stringify(SPT)); } catch { } };
let SP = {};
const b64url = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function spConnect() {
  const id = (S.spotifyId || '').trim(); if (!id) return toast('Paste your Spotify Client ID first');
  const v = b64url(crypto.getRandomValues(new Uint8Array(48))), st = b64url(crypto.getRandomValues(new Uint8Array(12)));
  const ch = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)));
  SPT = { pending: { v, st } }; spSave();
  location.assign('https://accounts.spotify.com/authorize?' + new URLSearchParams({ client_id: id, response_type: 'code', redirect_uri: spRedirect(), scope: SP_SCOPES, state: st, code_challenge_method: 'S256', code_challenge: ch }));
}
async function spToken(body) {
  const r = await fetch('https://accounts.spotify.com/api/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id: (S.spotifyId || '').trim(), ...body }) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(d.error_description || d.error || 'HTTP ' + r.status); e.code = d.error; throw e; }
  SPT = { at: d.access_token, exp: Date.now() + (d.expires_in - 60) * 1000, rt: d.refresh_token || SPT.rt }; spSave();
}
async function spFinish(code, state) {
  const p = SPT.pending; if (!p || p.st !== state) return toast('Spotify sign-in didn’t match. Try again.');
  try { await spToken({ grant_type: 'authorization_code', code, redirect_uri: spRedirect(), code_verifier: p.v }); SP = {}; toast('Spotify connected'); render(); }
  catch (e) { SPT = {}; spSave(); toast('Spotify: ' + e.message); }
}
function spDisconnect() { SPT = {}; SP = {}; spSave(); render(); toast('Spotify disconnected'); }
async function spApi(path, opt = {}) {
  if (!SPT.rt) throw new Error('Not connected');
  try { if (!SPT.at || Date.now() > SPT.exp) await spToken({ grant_type: 'refresh_token', refresh_token: SPT.rt }); }
  catch (e) { if (e.code === 'invalid_grant' || e.code === 'invalid_client') { SPT = {}; spSave(); } throw e; }
  const r = await fetch('https://api.spotify.com/v1' + path, { ...opt, headers: { Authorization: 'Bearer ' + SPT.at } });
  if (r.status === 401) SPT.at = '';
  return r;
}
const spArt = imgs => (imgs || [])[1]?.url || (imgs || [])[0]?.url || '';
async function loadSpotify(force) {
  if (!SPT.rt || !spOn() || document.hidden || (!force && Date.now() - (SP.ts || 0) < 15e3)) return;
  SP.ts = Date.now();
  try {
    const r = await spApi('/me/player?additional_types=episode'), d = r.status === 200 ? await r.json() : null, it = d?.item;
    if (it) SP = { ts: Date.now(), ok: true, playing: !!d.is_playing, pos: d.progress_ms || 0, dur: it.duration_ms || 1, at: Date.now(), title: it.name,
      artist: (it.artists || []).map(a => a.name).join(', ') || it.show?.name || '', art: spArt(it.album?.images || it.images), url: it.external_urls?.spotify || '', device: d.device?.name || '' };
    else {
      const rr = await spApi('/me/player/recently-played?limit=1'), t = rr.ok ? (await rr.json()).items?.[0] : null;
      SP = { ts: Date.now(), ok: true, idle: true, ...(t ? { title: t.track.name, artist: t.track.artists.map(a => a.name).join(', '), art: spArt(t.track.album?.images), url: t.track.external_urls?.spotify || '', when: Date.parse(t.played_at) } : {}) };
    }
  } catch (e) { SP = { ts: Date.now(), err: e.message }; }
  const el = $('#spotify'); if (el) el.outerHTML = spotifyCard();
}
const spPos = () => Math.min(SP.dur, SP.pos + (SP.playing ? Date.now() - SP.at : 0));
const SPI = {
  prev: '<svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M6 5h2v14H6zM20 5v14L9 12z"/></svg>',
  next: '<svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M16 5h2v14h-2zM4 5v14l11-7z"/></svg>',
  play: '<svg viewBox="0 0 24 24" width="26" height="26"><path fill="currentColor" d="M7 4.5v15l13-7.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" width="26" height="26"><path fill="currentColor" d="M6 4h4.5v16H6zM13.5 4H18v16h-4.5z"/></svg>',
};
function spotifyCard() {
  if (!spOn() || !SPT.rt) return '<span id="spotify" hidden></span>';
  const head = secHead('🎧 Spotify', SP.url ? `<a class="link-btn" href="${esc(SP.url)}" target="_blank" rel="noopener">Open</a>` : '');
  if (SP.err) return `<section class="card" id="spotify">${head}<div class="muted">Couldn’t reach Spotify${SPT.rt ? '' : ' · connect again in Settings'}.</div></section>`;
  if (!SP.ok) return `<section class="card" id="spotify">${head}<div class="sp"><div class="skel" style="width:64px;height:64px;border-radius:10px;flex:none"></div><div style="flex:1"><div class="skel" style="width:70%"></div><div class="skel" style="width:45%;margin-top:8px"></div></div></div></section>`;
  if (SP.idle && !SP.title) return `<section class="card" id="spotify">${head}<div class="muted">Nothing playing right now.</div></section>`;
  const art = `<a class="sp-art" href="${esc(SP.url || 'https://open.spotify.com')}" target="_blank" rel="noopener">${SP.art ? `<img src="${esc(SP.art)}" alt="">` : ''}</a>`;
  return `<section class="card" id="spotify">${head}
    <div class="sp ${SP.playing ? 'on' : ''}">${art}
      <div class="sp-info"><small>${SP.idle ? `Last played · ${ago(SP.when).toLowerCase()}` : `${SP.playing ? 'Now playing' : 'Paused'}${SP.device ? ` · ${esc(SP.device)}` : ''}`}</small>
        <b>${esc(SP.title)}</b><span>${esc(SP.artist)}</span>
        ${SP.idle ? '' : `<div class="sp-bar"><i style="width:${(spPos() / SP.dur * 100).toFixed(1)}%"></i></div>`}</div></div>
    ${SP.idle ? '' : `<div class="sp-ctl"><button data-a="spPrev" aria-label="Previous">${SPI.prev}</button><button class="sp-play" data-a="spToggle" aria-label="${SP.playing ? 'Pause' : 'Play'}">${SP.playing ? SPI.pause : SPI.play}</button><button data-a="spNext" aria-label="Next">${SPI.next}</button></div>`}
  </section>`;
}
async function spCtl(path, method) {
  hapt();
  try {
    const r = await spApi('/me/player/' + path, { method });
    if (r.status === 403) toast('Play controls need Spotify Premium');
    else if (r.status === 404) toast('Open Spotify on a device first');
  } catch { toast('Couldn’t reach Spotify'); }
  setTimeout(() => loadSpotify(true), 450);
}
// The bar moves every second; a fresh check every 15s, and right when the song should end.
setInterval(() => {
  if (S.tab !== 'home' || !SP.ok || SP.idle) return;
  const b = $('#spotify .sp-bar i'); if (b) b.style.width = (spPos() / SP.dur * 100).toFixed(1) + '%';
  if ((SP.playing && spPos() >= SP.dur && Date.now() - SP.ts > 3000) || Date.now() - SP.ts > 15e3) loadSpotify(true);
}, 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.tab === 'home') loadSpotify(true); });

/* ---------- work schedule (calendar feed) + stocks, via the dash-proxy edge function ---------- */
const proxy = q => fetch(`${SB_URL}/functions/v1/dash-proxy?${q}`, { headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` } });
let CAL = (() => { try { return JSON.parse(localStorage.getItem('dash.cal')) || {}; } catch { return {}; } })();
let calBusy = false;
function parseICS(txt) {
  const un = v => v.replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1').trim();
  const when = v => {
    const m = v.match(/^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)?(Z)?)?/); if (!m) return null;
    if (!m[4]) return { t: new Date(+m[1], m[2] - 1, +m[3]).getTime(), allDay: true };
    return { t: m[7] ? Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5]) : new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5]).getTime() };
  };
  const out = []; let e = null;
  for (const ln of txt.replace(/\r?\n[ \t]/g, '').split(/\r?\n/)) {
    if (ln === 'BEGIN:VEVENT') e = {};
    else if (ln === 'END:VEVENT') { if (e && e.start) out.push(e); e = null; }
    else if (e) {
      const i = ln.indexOf(':'); if (i < 0) continue;
      const name = ln.slice(0, i).split(';')[0], v = ln.slice(i + 1);
      if (name === 'SUMMARY') e.title = un(v);
      else if (name === 'UID') e.uid = v.trim();
      else if (name === 'URL') e.link = v.trim();
      else if (name === 'LOCATION') e.loc = un(v);
      else if (name === 'DTSTART') { const r = when(v); if (r) { e.start = r.t; e.allDay = !!r.allDay; } }
      else if (name === 'DTEND') e.end = when(v)?.t;
    }
  }
  return out.sort((a, b) => a.start - b.start);
}
// Shifts come from a calendar link (S.calUrl) or, failing that, from the iPhone
// Shortcut that posts lines of "Title|start ISO|end ISO" to this sync vault.
const calSrc = () => S.calUrl ? 'ics:' + S.calUrl : SY.vault ? 'sc:' + SY.vault : '';
function parseShiftLines(txt) {
  return (txt || '').split(/\r?\n/).map(l => {
    const [title, a, b, cal] = l.split('|').map(x => x.trim()), start = Date.parse(a), end = Date.parse(b);
    return isNaN(start) ? null : { title, start, end: isNaN(end) ? undefined : end, cal: cal || '', allDay: !isNaN(end) && end - start >= 864e5 - 6e4 };
  }).filter(Boolean).sort((x, y) => x.start - y.start);
}
const shiftCals = () => [...new Set((CAL.events || []).map(e => e.cal).filter(Boolean))];
const runShortcut = () => { location.href = `shortcuts://run-shortcut?name=${encodeURIComponent('Dash Shifts')}&input=text&text=${encodeURIComponent(SY.vault)}`; };
async function loadCal(force) {
  const src = calSrc(); if (!src || calBusy) return;
  if (!force && CAL.url === src && Date.now() - CAL.ts < (S.calUrl ? 30 : 5) * 60e3) return;
  calBusy = true;
  const from = parseKey(dkey()).getTime(), to = from + 62 * 864e5;
  const keep = list => list.filter(e => (e.end || e.start) >= from && e.start < to).slice(0, 150);
  try {
    if (S.calUrl) {
      const r = await proxy(`kind=ics&url=${encodeURIComponent(S.calUrl)}`);
      if (!r.ok) throw new Error(r.status);
      CAL = { url: src, ts: Date.now(), events: keep(parseICS(await r.text())), error: false };
      if (force) toast(CAL.events.length ? `Calendar connected — ${CAL.events.length} upcoming` : 'Connected, but nothing upcoming');
    } else {
      const [row] = await rpc('dash_shifts', { vault: SY.vault });
      CAL = { url: src, ts: Date.now(), events: keep(parseShiftLines(row?.lines)), at: row?.at ? Date.parse(row.at) : 0, error: false };
      // UKG Pro's "Sync My Schedule" calendar is called "ESS Schedule" and its events start with "ESS": pick it for you.
      if (!shiftCals().includes(S.workCal)) { const c = shiftCals().find(x => /ess schedule|ukg|kronos/i.test(x)) || CAL.events.find(e => /^ESS\b/.test(e.title || ''))?.cal; if (c) { S.workCal = c; save(); } }
      if (force) toast(CAL.at ? `Shifts updated ${ago(CAL.at).toLowerCase()}` : 'Nothing received from your iPhone yet');
    }
  } catch {
    CAL = { ...CAL, url: src, ts: Date.now(), error: true, events: CAL.url === src ? CAL.events : [] };
    if (force) toast(S.calUrl ? 'Couldn’t read that calendar link' : 'Couldn’t check for shifts');
  }
  try { localStorage.setItem('dash.cal', JSON.stringify(CAL)); } catch { }
  calBusy = false;
  logShifts(); queueReminders();
  if (S.tab === 'home' || S.tab === 'money') softRender();
}
const tm = t => new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(':00', '').replace(/\s/g, ' ');
const tshort = t => { const d = new Date(t), h = d.getHours(), m = d.getMinutes(); return `${h % 12 || 12}${m ? ':' + pad(m) : ''}${h < 12 ? 'a' : 'p'}`; };
const dur = ms => { const h = ms / 36e5; return h >= 1 ? `${+h.toFixed(1)}h` : `${Math.round(ms / 6e4)}m`; };
const money = n => '$' + Math.round(n).toLocaleString();
// Shifts entered by hand (for ones the calendar feed doesn't have). Times are local, e.g. "2026-11-19T11:00".
// Days you called off (S.calledOff[day] = true): no shift, no pay, no leave reminder, and day-off habits come back.
const isOff = t => !!(S.calledOff && S.calledOff[dkey(new Date(t))]);
const manualShifts = () => (S.xShifts || []).filter(x => !isOff(Date.parse(x.start))).map(x => ({ id: x.id, manual: true, title: 'Added by hand', start: new Date(x.start).getTime(), end: new Date(x.end).getTime(), allDay: false }))
  .filter(e => !isNaN(e.start) && !isNaN(e.end));
function calShifts() {
  if (!calSrc() || CAL.url !== calSrc()) return [];
  const cals = S.calUrl ? [] : shiftCals(), pick = cals.includes(S.workCal);
  if (cals.length > 1 && !pick) return [];
  return joinSegments((CAL.events || []).filter(e => !pick || e.cal === S.workCal));
}
// UKG (and similar schedulers) send each part of a shift, and its break, as separate events.
// Parts that touch (within 30 minutes) on the same day become one shift.
function joinSegments(list) {
  const out = [];
  for (const e of [...list].sort((a, b) => a.start - b.start)) {
    const p = out[out.length - 1], title = (e.title || '').replace(/^ESS\s*-\s*/i, '').trim();
    if (p && !e.allDay && !p.allDay && e.start - (p.end || p.start) <= 30 * 6e4 && dkey(new Date(e.start)) === dkey(new Date(p.start))) {
      p.end = Math.max(p.end || p.start, e.end || e.start);
      if (/^(break|meal)/i.test(p.title || '') && !/^(break|meal)/i.test(title)) p.title = title;
    } else out.push({ ...e, title });
  }
  return out;
}
// Work shifts from today onward: the calendar's, plus hand-entered ones on days the calendar has nothing.
function shifts() {
  const cal = calShifts(), days = new Set(cal.filter(e => !e.allDay).map(e => dkey(new Date(e.start)))), from = parseKey(dkey()).getTime();
  return [...cal.filter(e => e.allDay || !isOff(e.start)), ...manualShifts().filter(e => e.end >= from && !days.has(dkey(new Date(e.start))))].sort((x, y) => x.start - y.start);
}
const unlogShift = x => { if (x && S.shiftLog) delete S.shiftLog[new Date(x.start).toISOString()]; };
const paidHours = (start, end) => { const h = (end - start) / 36e5; return Math.max(0, h - (h >= 6 ? (S.unpaidBreak || 0) / 60 : 0)); };
// Remember shifts so pay estimates still know about days that have passed.
function logShifts() {
  const seen = calPayday(); if (seen && seen !== S.paydaySeen) { S.paydaySeen = seen; save(); }
  const sig = o => JSON.stringify(Object.keys(o).sort().map(k => [k, o[k]]));
  const now = Date.now(), log = { ...(S.shiftLog || {}) }, before = sig(log), cutoff = now - 70 * 864e5;
  for (const k in log) if (Date.parse(k) > now || Date.parse(k) < cutoff) delete log[k];
  for (const e of shifts()) if (!e.allDay && e.end) log[new Date(e.start).toISOString()] = +((e.end - e.start) / 36e5).toFixed(2);
  // Hand-entered shifts on past days count too, unless that day is already logged from the calendar.
  const logged = new Set(Object.keys(log).map(k => dkey(new Date(k))));
  for (const e of manualShifts()) if (e.end < now && e.start > cutoff && !logged.has(dkey(new Date(e.start)))) log[new Date(e.start).toISOString()] = +((e.end - e.start) / 36e5).toFixed(2);
  for (const k in log) if (isOff(Date.parse(k))) delete log[k];
  if (sig(log) !== before) { S.shiftLog = log; save(); }
}
// Paid hours between two times, from the log (past) and the live schedule (future).
function hoursBetween(from, to) {
  let h = 0;
  for (const [k, v] of Object.entries(S.shiftLog || {})) { const t = Date.parse(k); if (t >= from && t < to) h += Math.max(0, v - (v >= 6 ? (S.unpaidBreak || 0) / 60 : 0)); }
  return h;
}
// Pay weeks run Sunday to Saturday; over 40 paid hours in a week earns time and a half.
const weekStart = (d = new Date()) => { const x = parseKey(dkey(d)); x.setDate(x.getDate() - x.getDay()); return x.getTime(); };
const WEEK = 7 * 864e5;
function weekPay(start) {
  const end = addDays(new Date(start), 7).getTime(), h = hoursBetween(start, end), ot = Math.max(0, h - 40);
  return { start, end, h, ot, gross: (h + ot * 0.5) * (S.rate || 0) };
}
const takeHome = g => g * (1 - Math.min(60, S.taxPct || 0) / 100);
const dayPaid = k => { const a = parseKey(k).getTime(); return hoursBetween(a, addDays(new Date(a), 1).getTime()); };
// A paycheck covers the two Sunday–Saturday weeks that end on the Saturday before payday.
function paychecks(from, count) {
  const first = nextPayday(); if (!first) return [];
  const out = []; let p = first; while (dayDiff(new Date(from), p) > 13) p = addDays(p, -14);
  while (dayDiff(p, new Date(from)) > 0) p = addDays(p, 14);
  for (let i = 0; i < count; i++, p = addDays(p, 14)) {
    const sat = addDays(p, -((p.getDay() + 1) % 7 || 7)), w2 = weekStart(sat), w1 = addDays(new Date(w2), -7).getTime();
    const a = weekPay(w1), b = weekPay(w2);
    out.push({ date: p, from: w1, to: sat, h: a.h + b.h, ot: a.ot + b.ot, gross: a.gross + b.gross });
  }
  return out;
}
const calPayday = () => { const e = (CAL.url === calSrc() && CAL.events || []).find(x => /pay\s*day/i.test(x.title || '')); return e ? dkey(new Date(e.start)) : ''; };
function nextPayday() {
  const anchor = S.payday || S.paydaySeen || '';
  if (!anchor) return null;
  const a = parseKey(anchor), n = Math.ceil(dayDiff(a, new Date()) / 14);
  return addDays(a, n * 14);
}
function hourlyAt(t) {
  const d = W.sig === locSig() && W.data; if (!d) return null;
  const x = new Date(t), i = d.hourly.time.indexOf(`${dkey(x)}T${pad(x.getHours())}:00`);
  return i < 0 ? null : { temp: Math.round(d.hourly.temperature_2m[i]), rain: d.hourly.precipitation_probability[i], icon: wmo(d.hourly.weather_code[i], d.hourly.is_day[i]).icon };
}
/* ---------- places: where you might leave from, each with its own drive time ---------- */
const allPlaces = () => [{ id: 'home', name: 'Home', icon: '🏠', mins: S.commute || 0, lat: S.homeLL?.lat, lon: S.homeLL?.lon }, ...(S.places || [])];
const fromPlace = () => allPlaces().find(x => x.id === S.from) || allPlaces()[0];
const arriveAt = start => start - (S.early || 0) * 6e4;
const leaveAt = (start, pl = fromPlace()) => arriveAt(start) - (pl.mins || 0) * 6e4;
const hasTravel = () => allPlaces().some(x => x.mins);
const mapsUrl = () => S.workAddr ? `https://maps.apple.com/?daddr=${encodeURIComponent(S.workAddr)}&dirflg=d` : '';
function kmBetween(a, b) {
  const r = x => x * Math.PI / 180, dLat = r(b.lat - a.lat), dLon = r(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
// If you've pinned any place, Dash works out which one you're at when a shift is coming up.
let autoFromAt = 0;
function autoFrom() {
  const pinned = allPlaces().filter(x => x.lat != null); if (!pinned.length || !navigator.geolocation) return;
  const now = Date.now(), next = shifts().find(e => !e.allDay && e.start > now && e.start - now < 10 * 36e5);
  if (!next || now - autoFromAt < 5 * 6e4) return; autoFromAt = now;
  navigator.geolocation.getCurrentPosition(pos => {
    const me = { lat: pos.coords.latitude, lon: pos.coords.longitude };
    const near = pinned.map(x => [kmBetween(me, x), x]).sort((a, b) => a[0] - b[0])[0];
    let id = null;
    if (near[0] < 1.5) id = near[1].id; else if (fromPlace().lat != null) id = allPlaces().find(x => x.lat == null)?.id || null;
    if (!id || id === fromPlace().id) return;
    S.from = id; save(); if (!$('#sheet-root').innerHTML) render();
    toast(`Leaving from ${fromPlace().name} · leave by ${tm(leaveAt(next.start))}`);
  }, () => {}, { timeout: 10000, maximumAge: 12e4 });
}
function placeSheet(pl) {
  const isNew = !pl; pl = pl || { name: '', icon: '📍', mins: '' };
  const home = pl.id === 'home';
  openSheet(`
  <form data-form="place" data-id="${pl.id || ''}" autocomplete="off">
    <div class="sheet-title">${isNew ? 'New place' : esc(pl.name)}</div>
    ${home ? '' : `<input class="input lg" name="name" value="${esc(pl.name)}" placeholder="Hospital, school, gym…" required maxlength="24">`}
    <label class="label">Drive to work (minutes)</label>
    <input class="input" type="number" inputmode="numeric" name="mins" min="0" max="240" value="${pl.mins || ''}" placeholder="35" required>
    ${home ? '' : `<label class="label">Icon</label>${emojiPicker(['📍', '🏥', '🏫', '🏋️', '👨‍👩‍👧', '❤️', '🏢', '☕'], pl.icon)}`}
    <label class="switch-row">${pl.lat != null ? 'Pinned — tap to re-pin where I am now' : 'Pin where I am now'}<span class="toggle"><input type="checkbox" name="pin"><i></i></span></label>
    <p class="muted" style="font-size:13px;margin:6px 0 0">Pin a place while you’re standing there and Dash will notice when you’re at it before a shift, and switch “leave by” for you.${pl.lat != null ? ' <button type="button" class="link-btn" data-a="unpinPlace" data-id="' + pl.id + '">Remove pin</button>' : ''}</p>
    <div class="btn-row"><button class="btn">${isNew ? 'Add place' : 'Save'}</button>
      ${isNew || home ? '' : `<button type="button" class="btn danger" data-a="deletePlace" data-id="${pl.id}">Delete place</button>`}</div>
  </form>`);
}
function setPlaceLL(id, ll) {
  if (id === 'home') { if (ll) S.homeLL = ll; else delete S.homeLL; }
  else { const x = (S.places || []).find(y => y.id === id); if (x) { if (ll) Object.assign(x, ll); else { delete x.lat; delete x.lon; } } }
}

function workCard() {
  const src = calSrc(), mine = CAL.url === src, byHand = (S.xShifts || []).length > 0;
  if (!byHand && (!src || (!S.calUrl && !(mine && CAL.at)))) return '';
  const cals = S.calUrl || !mine ? [] : shiftCals();
  if (cals.length > 1 && !cals.includes(S.workCal)) return `<section class="card" id="work">${secHead('💼 Work')}
    <div class="muted" style="margin-bottom:10px">Which calendar has your shifts?</div>
    <div class="chips">${cals.map(c => `<button class="chip" data-a="setWorkCal" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div></section>`;
  const now = Date.now(), all = shifts(), evs = all.filter(e => (e.end || e.start + 36e5) > now);
  const head = secHead(`💼 ${S.job ? esc(S.job) : 'Work'}`, `<span style="display:flex;gap:14px"><button class="link-btn" data-a="openImport">Update</button><button class="link-btn" data-a="addShift">+ Shift</button></span>`);
  if (!evs.length) return `<section class="card" id="work">${head}<button class="chip" data-a="openImport" style="margin-bottom:10px">📷 Add shifts from screenshots</button><div class="muted">${CAL.error && S.calUrl ? 'Couldn’t load your schedule from that link.' : mine || !src ? `No shifts coming up 🎉${CAL.at && now - CAL.at > 3 * 864e5 ? ' (last update from your iPhone was ' + ago(CAL.at).toLowerCase() + ')' : ''}` : 'Loading your schedule…'}</div></section>`;
  const dayName = t => { const n = dayDiff(new Date(), new Date(t)); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : new Date(t).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }); };
  const range = e => e.allDay ? 'All day' : `${tm(e.start)} – ${tm(e.end || e.start)}`;
  const [n, ...rest] = evs, on = n.start <= now && !n.allDay, soon = !n.allDay && !on && n.start - now < 30 * 36e5;
  const status = n.allDay ? dayName(n.start) : on ? `On shift · ${dur(n.end - now)} left` : n.start - now < 864e5 ? `Starts in ${dur(n.start - now)}` : dayDiff(new Date(), new Date(n.start)) === 1 ? `In ${Math.round((n.start - now) / 36e5)} hours` : `In ${dayDiff(new Date(), new Date(n.start))} days`;

  // Helpful times around the shift
  const tips = [];
  if (soon) {
    const pl = fromPlace(), leave = leaveAt(n.start), many = allPlaces().length > 1;
    if (pl.mins) tips.push(`<span class="tip ${leave <= now ? 'late' : leave - now < 30 * 6e4 ? 'hot' : ''}">🚗 Leave${many ? ' ' + esc(pl.name.toLowerCase() === 'home' ? 'home' : pl.name) : ''} by <b>${tm(leave)}</b>${leave > now && leave - now < 6 * 36e5 ? ` · in ${dur(leave - now)}` : leave <= now ? ` · go now, you’d arrive <b>${tm(now + pl.mins * 6e4)}</b>` : ''}</span>`);
    if (S.early && pl.mins) tips.push(`<span class="tip">🎯 There by <b>${tm(arriveAt(n.start))}</b> · ${pl.mins} min drive</span>`);
    const w = hourlyAt(n.start); if (w) tips.push(`<span class="tip">${w.icon} <b>${w.temp}°</b> going in${w.rain >= 30 ? ` · ${w.rain}% rain` : ''}</span>`);
  }
  if ((on || soon) && n.end) { const w = hourlyAt(n.end); if (w) tips.push(`<span class="tip">${w.icon} <b>${w.temp}°</b> heading home${w.rain >= 30 ? ` · ${w.rain}% rain` : ''}</span>`); }
  // On shift: when you'd reach each place if you walk out right at the end.
  if (on && n.end) for (const x of allPlaces()) if (x.mins) tips.push(`<span class="tip">${esc(x.icon)} ${esc(x.name)} by <b>${tm(n.end + x.mins * 6e4)}</b></span>`);
  // Everything about tonight's sleep, right with the shift it's for (tap any of them to change your wake-up).
  {
    const p = sleepPlan(now), c = sleepCfg(), buf = (+c.buffer || 0) * 6e4, goal = p.beds.find(x => x.h === +c.goal) || p.beds[1];
    const pick = goal.at > now ? goal : p.beds.find(x => x.at > now), tap = 'data-a="sleepSheet" style="cursor:pointer"';
    const dayWord = dayDiff(new Date(now), parseKey(p.day)) === 0 ? 'today' : 'tomorrow';
    tips.push(`<span class="tip" ${tap}>⏰ Up at <b>${tm(p.at)}</b> ${p.shift ? `for ${dayWord}’s ${tm(p.shift.start)} shift · ${S.commute || 0} min drive + ${c.ready} min to get ready` : `${dayWord} · no early shift`}</span>`);
    if (pick) {
      tips.push(`<span class="tip ${pick.at - now < 36e5 ? 'hot' : ''}" ${tap}>😴 In bed by <b>${tm(pick.at)}</b> for ${pick.h}h · in ${hmin(pick.at - now)}</span>`);
      tips.push(`<span class="tip" ${tap}>🛏️ ${p.beds.map(x => `${x.at <= now ? '<s>' : ''}${x.h}h <b>${tm(x.at)}</b>${x.at <= now ? '</s>' : ''}`).join(' · ')}</span>`);
      tips.push(`<span class="tip" ${tap}>🌙 Going to bed right now? Wake at<br>${[7, 8, 9].map(h => `${h}h <b>${tm(now + h * 36e5 + buf)}</b>`).join(' · ')}</span>`);
    } else {
      const left = p.at - now - buf;
      tips.push(`<span class="tip late" ${tap}>😴 Get to bed now · ${left > 0 ? `you’d still get about ${hmin(left)}` : 'your wake-up is close'}</span>`);
      tips.push(`<span class="tip" ${tap}>⏰ Set an alarm for<br>${[7, 8, 9].map(h => `${h}h <b>${tm(now + h * 36e5 + buf)}</b>`).join(' · ')}</span>`);
    }
  }
  const off = Array.from({ length: 14 }, (_, i) => addDays(new Date(), i)).find(d => !all.some(e => dkey(new Date(e.start)) === dkey(d)));
  if (off && dayDiff(new Date(), off) > 0) tips.push(`<span class="tip">🏖️ Next day off <b>${dayDiff(new Date(), off) === 1 ? 'tomorrow' : off.toLocaleDateString(undefined, { weekday: 'long' })}</b></span>`);

  // Pre-shift checklist, on shift days until the shift ends
  const kit = (S.kit || '').split(',').map(x => x.trim()).filter(Boolean), today = dkey();
  const done = S.kitDone && S.kitDone.date === today ? S.kitDone.items : [];
  const showKit = kit.length && dkey(new Date(n.start)) === today && !on;
  // The calendar card right below lists every shift, so this one only needs the next few.
  const calOn = !layout().hidden.includes('week'), shown = rest.slice(0, calOn ? 3 : 6);
  return `<section class="card" id="work">${head}
    <div class="shift ${on ? 'on' : ''}" ${n.manual ? `data-a="editShift" data-id="${n.id}" style="cursor:pointer"` : ''}>
      <div class="shift-when"><b>${dayName(n.start)}</b><span>${range(n)}</span></div>
      <div class="shift-meta"><span class="pill ${on ? 'live' : ''}">${status}</span><span class="muted">${esc(n.loc || n.title || '')}${!n.allDay && n.end ? ` · ${dur(n.end - n.start)}` : ''}</span></div>
      ${on ? `<div class="progress" style="margin:12px 0 0"><i style="width:${Math.round(Math.min(100, (now - n.start) / (n.end - n.start) * 100))}%"></i></div>` : ''}
    </div>
    ${tips.length ? `<div class="tips">${tips.join('')}</div>` : ''}
    ${soon && (allPlaces().length > 1 || mapsUrl()) ? `<div class="from"><small>Leaving from</small><div class="chip-row" style="margin-top:6px">${allPlaces().map(x => `<button class="habit-chip ${x.id === fromPlace().id ? 'on' : ''}" data-a="setFrom" data-id="${x.id}">${esc(x.icon)} ${esc(x.name)}${x.mins ? ` · ${tm(leaveAt(n.start, x))}` : ''}</button>`).join('')}${mapsUrl() ? `<a class="habit-chip" href="${esc(mapsUrl())}" target="_blank" rel="noopener">🧭 Directions</a>` : ''}</div></div>` : ''}
    ${showKit ? `<div class="kit"><small>${done.length >= kit.length ? 'Ready to go ✓' : 'Before you go'}</small><div class="chip-row" style="margin-top:6px">${kit.map(k => `<button class="habit-chip ${done.includes(k) ? 'on' : ''}" data-a="kitToggle" data-v="${esc(k)}">${done.includes(k) ? '✓ ' : ''}${esc(k)}</button>`).join('')}</div></div>` : ''}
    ${shown.length ? `<div class="shift-list">${shown.map(e => `<div class="shift-row" ${e.manual ? `data-a="editShift" data-id="${e.id}" style="cursor:pointer"` : calOn ? `data-a="openCal" data-k="${dkey(new Date(e.start))}" style="cursor:pointer"` : ''}><b>${dayName(e.start)}${e.manual ? ' ✎' : ''}</b><span>${range(e)}</span><span class="muted">${e.allDay || !e.end ? esc(e.title || '') : dur(e.end - e.start)}</span></div>`).join('')}</div>` : ''}
    ${rest.length > shown.length ? `<button class="link-btn more" data-a="openCal" data-k="${dkey(new Date(rest[shown.length].start))}">${rest.length - shown.length} more in the calendar ›</button>` : ''}
  </section>`;
}
// The month calendar, right on the home screen.

/* ---------- your own calendar events (anything that isn't a shift), saved and synced in S.events ---------- */
const EV_REP = { weekly: 'Every week', monthly: 'Every month', yearly: 'Every year' };
function eventOn(ev, k) {
  if (k < ev.day) return false; if (k === ev.day) return true;
  const a = parseKey(ev.day), b = parseKey(k);
  return ev.repeat === 'weekly' ? a.getDay() === b.getDay() : ev.repeat === 'monthly' ? a.getDate() === b.getDate() : ev.repeat === 'yearly' ? ev.day.slice(5) === k.slice(5) : false;
}
// Each time one of your events happens between two day-starts.
function eventOccs(from, to) {
  const out = [], list = S.events || []; if (!list.length) return out;
  for (let d = new Date(from); d.getTime() < to; d = addDays(d, 1)) {
    const k = dkey(d);
    for (const ev of list) if (eventOn(ev, k)) {
      const start = ev.allDay ? parseKey(k).getTime() : atTime(k, ev.from || '09:00');
      let end = ev.allDay ? start + 864e5 - 6e4 : ev.to ? atTime(k, ev.to) : start + 36e5; if (!ev.allDay && end <= start) end += 864e5;
      out.push({ ...ev, k, start, end });
    }
  }
  return out.sort((a, b) => a.start - b.start);
}
function eventSheet(x) {
  const isNew = !x || !x.id; x = x || { title: '', day: dkey(), allDay: false, from: '18:00', to: '19:00', emoji: '📅', repeat: '', note: '' };
  openSheet(`
  <form data-form="event" data-id="${x.id || ''}" autocomplete="off">
    <div class="sheet-title">${isNew ? 'New event' : 'Edit event'}</div>
    <input class="input lg" name="title" value="${esc(x.title)}" placeholder="Dentist, dinner, concert…" required maxlength="60">
    <label class="label">Day</label><input class="input" type="date" name="day" value="${esc(x.day)}" required>
    <label class="row" style="padding:12px 0 2px;display:flex;align-items:center;gap:10px"><span style="flex:1;font-weight:600">All day</span><span class="toggle"><input type="checkbox" name="allDay" ${x.allDay ? 'checked' : ''} onchange="document.getElementById('ev-times').hidden = this.checked"><i></i></span></label>
    <div class="grid2" id="ev-times" ${x.allDay ? 'hidden' : ''}>
      <div><label class="label" style="margin-top:6px">Starts</label><input class="input" type="time" name="from" value="${esc(x.from || '18:00')}"></div>
      <div><label class="label" style="margin-top:6px">Ends</label><input class="input" type="time" name="to" value="${esc(x.to || '')}"></div>
    </div>
    <label class="label">Repeats</label>
    <select class="input" name="repeat"><option value="">Doesn’t repeat</option>${Object.entries(EV_REP).map(([k, n]) => `<option value="${k}" ${x.repeat === k ? 'selected' : ''}>${n}</option>`).join('')}</select>
    <label class="label">Note</label><input class="input" name="note" value="${esc(x.note || '')}" placeholder="Optional: address, what to bring…" maxlength="80">
    <label class="label">Icon</label>${emojiPicker(['📅', '🦷', '🩺', '🍽️', '🎉', '🎂', '✈️', '🎬', '🎮', '💪', '🚗', '💇', '🛒', '👪', '❤️', '🎵'], x.emoji || '📅')}
    <div class="btn-row"><button class="btn">${isNew ? 'Add event' : 'Save'}</button>${isNew ? '' : `<button type="button" class="btn danger" data-a="deleteEvent" data-id="${x.id}">Delete event</button>`}</div>
  </form>`);
}

/* ---------- send shifts and events to Apple Calendar ----------
   iPhones often refuse calendar files made inside a web app, so the main route is a one-time Apple Shortcut
   ("Dash to Calendar") that receives lines of "Title|start|end" and adds each one. The .ics file is the backup (best opened on a Mac). */
const CS_KEY = 'dash.calsent';
const csSent = () => { try { return JSON.parse(localStorage.getItem(CS_KEY)) || {}; } catch { return {}; } };
const csOpts = () => { try { return { shifts: true, events: true, tasks: false, ...(JSON.parse(localStorage.getItem('dash.calopts')) || {}) }; } catch { return { shifts: true, events: true, tasks: false }; } };
function calItems(o = csOpts()) {
  const now = Date.now(), day0 = parseKey(dkey()).getTime(), out = [];
  if (o.shifts) for (const e of shifts()) if (!e.allDay && (e.end || e.start) > now) out.push({ uid: 'shift-' + dkey(new Date(e.start)), title: S.job || 'Work', start: e.start, end: e.end || e.start + 36e5 });
  if (o.events) for (const e of eventOccs(day0, day0 + 60 * 864e5)) if (e.end > now) out.push({ uid: `ev-${e.id}-${e.k}`, title: e.title, start: e.start, end: e.end, allDay: e.allDay, note: e.note });
  if (o.tasks) for (const t of S.tasks) if (t.due && !t.done && t.due >= dkey()) { const st = parseKey(t.due).getTime(); out.push({ uid: 'task-' + t.id, title: '✅ ' + t.text, start: st, end: st + 864e5 - 6e4, allDay: true }); }
  return out.map(x => ({ ...x, sig: `${x.start}|${x.end}|${x.title}` })).sort((a, b) => a.start - b.start);
}
const csWhen = t => { const d = new Date(t); return `${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} at ${d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`; };
function buildICS(items) {
  const z = t => new Date(t).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''), dd = t => dkey(new Date(t)).replace(/-/g, ''), q = v => String(v || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Dash//EN', 'CALSCALE:GREGORIAN', ...items.flatMap(x => ['BEGIN:VEVENT', `UID:dash-${x.uid}@dash`, `DTSTAMP:${z(Date.now())}`,
    ...(x.allDay ? [`DTSTART;VALUE=DATE:${dd(x.start)}`, `DTEND;VALUE=DATE:${dd(x.start + 864e5)}`] : [`DTSTART:${z(x.start)}`, `DTEND:${z(x.end)}`]), `SUMMARY:${q(x.title)}`, ...(x.note ? [`DESCRIPTION:${q(x.note)}`] : []), 'END:VEVENT']), 'END:VCALENDAR'].join('\r\n');
}
function calSendSheet() {
  const o = csOpts(), all = calItems(o), sent = csSent(), fresh = all.filter(x => sent[x.uid] !== x.sig), used = Object.keys(sent).length > 0;
  const n = k => calItems({ shifts: k === 'shifts', events: k === 'events', tasks: k === 'tasks' }).length;
  const day = t => new Date(t).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  openSheet(`<div class="sheet-head"><div class="sheet-title" style="margin:0">Send to Apple Calendar</div><div class="spacer"></div><button class="ghost" data-a="closeSheet">Done</button></div>
    <div class="list" style="box-shadow:none;flex:none">${[['shifts', '💼 Work shifts'], ['events', '📅 My events'], ['tasks', '✅ Tasks with a due date']].map(([k, label]) => `<label class="row"><span class="row-title" style="flex:1">${label}<small class="muted" style="display:block;font-weight:500">${n(k)} coming up</small></span><span class="toggle"><input type="checkbox" data-change="csOpt" data-k="${k}" ${o[k] ? 'checked' : ''}><i></i></span></label>`).join('')}</div>
    ${fresh.length ? `<div class="mv-win" style="margin-top:12px"><b>${fresh.length} to send</b><br><span class="muted">${fresh.slice(0, 4).map(x => `${esc(x.title)} · ${day(x.start)}${x.allDay ? '' : ' ' + tm(x.start)}`).join('<br>')}${fresh.length > 4 ? `<br>+ ${fresh.length - 4} more` : ''}</span></div>` : `<div class="mv-win" style="margin-top:12px">${all.length ? '✓ Everything here has already been sent.' : 'Nothing coming up to send.'}</div>`}
    <button class="btn" style="width:100%;margin-top:4px" data-a="csGo" ${fresh.length ? '' : 'disabled'}>Add ${fresh.length || ''} to Apple Calendar</button>
    <p class="muted" style="font-size:12.5px;margin:8px 0 0">Dash remembers what it sent, so next time only new or changed ones go over. ${used ? '<button class="link-btn" data-a="csReset">Send everything again</button>' : ''}</p>
    <details style="margin-top:14px" ${used ? '' : 'open'}><summary style="font-weight:650">One-time setup: make the shortcut (2 minutes)</summary>
      <ol class="meal-how" style="margin-top:10px">
        <li>Open the <b>Shortcuts</b> app, tap <b>+</b>, and name it exactly <b>Dash to Calendar</b>.</li>
        <li>Add <b>Split Text</b>. Set it to split <b>Shortcut Input</b> by <b>New Lines</b>. If it asks, let the shortcut receive <b>Text</b>.</li>
        <li>Add <b>Repeat with Each</b> (it uses the Split Text result).</li>
        <li>Inside the repeat, add <b>Split Text</b> again: split <b>Repeat Item</b> by <b>Custom</b> and type <b>|</b></li>
        <li>Inside the repeat, add <b>Add New Event</b>. For the title pick the Split Text result and choose <b>First Item</b>. For Start Date choose <b>Item at Index 2</b>, for End Date <b>Item at Index 3</b>. Pick your calendar and turn off “Show Compose Sheet”.</li>
        <li>Tap Done. Come back here and tap the button above. The first time, allow Dash to run it.</li>
      </ol>
      <button class="btn secondary" style="width:100%" data-a="csTest">Send one test event</button>
    </details>
    <details style="margin-top:12px"><summary class="muted" style="font-size:14px">Or get a calendar file (best opened on your Mac)</summary>
      <p class="muted" style="font-size:13px;margin:8px 0">Opens in Calendar and adds everything at once. Events added this way update instead of doubling if you import again.</p>
      <button class="btn secondary" style="width:100%" data-a="csFile" ${all.length ? '' : 'disabled'}>Download calendar file (${all.length})</button></details>`, { full: true });
}
function csRun(items) {
  const text = items.map(x => `${x.title.replace(/[|\n]/g, ' ')}|${csWhen(x.start)}|${csWhen(x.end)}`).join('\n');
  location.href = `shortcuts://run-shortcut?name=${encodeURIComponent('Dash to Calendar')}&input=text&text=${encodeURIComponent(text)}`;
}
function weekCard() {
  if (!calView.sel) { calView.sel = dkey(); calView.ym = calView.sel.slice(0, 7); }
  return `<section class="card" id="week">${secHead('🗓️ Calendar', '<button class="link-btn" data-a="calSend">Apple Calendar ↗</button>')}<div id="calbody">${calBody()}</div></section>`;
}
/* ---------- full calendar: any month, everything Dash knows about each day ---------- */
const calView = { ym: '', sel: '' };
const ymOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
const CAL_KEY = { event: 'Event', task: 'Task', bill: 'Bill', pay: 'Payday', cd: 'Countdown' };
// Everything on each day of a date range, keyed by day.
function dayItems(from, to) {
  const out = {}, put = (k, x) => (out[k] = out[k] || []).push(x), inR = t => t >= from && t < to;
  const shiftDays = new Set();
  const addShiftItem = e => { const k = dkey(new Date(e.start)); if (shiftDays.has(k)) return; shiftDays.add(k);
    put(k, { type: 'shift', o: 1, icon: '💼', t: e.start, start: e.start, title: `${tm(e.start)} – ${tm(e.end || e.start)}`, sub: `${S.job || 'Work'} · ${dur((e.end || e.start) - e.start)}${S.rate ? ' · ' + money(paidHours(e.start, e.end || e.start) * S.rate) : ''}`, tail: `${dur((e.end || e.start) - e.start)}${S.rate ? ' · ' + money(paidHours(e.start, e.end || e.start) * S.rate) : ''}`, short: tshort(e.start), id: e.manual ? e.id : '' }); };
  shifts().filter(e => !e.allDay && inR(e.start)).forEach(addShiftItem);
  manualShifts().filter(e => inR(e.start)).forEach(addShiftItem);
  for (const k in S.calledOff || {}) if (inR(parseKey(k).getTime())) put(k, { type: 'off', o: 1, icon: '🍼', t: 0, title: 'Called off', sub: 'Tap to undo', k });
  for (const [k, h] of Object.entries(S.shiftLog || {})) { const t = Date.parse(k); if (inR(t)) addShiftItem({ start: t, end: t + h * 36e5 }); }
  const seen = new Set();
  if (!S.calUrl && CAL.url === calSrc()) for (const e of CAL.events || []) {
    if (e.cal === S.workCal || !inR(e.start)) continue;
    const key = (e.title || '').toLowerCase().replace(/[^a-z0-9]/g, '') + dkey(new Date(e.start)); if (seen.has(key)) continue; seen.add(key);
    const t = `${e.title} ${e.cal}`.toLowerCase(); if (/pay\s*day/.test(t)) continue;
    put(dkey(new Date(e.start)), { type: 'event', o: e.allDay ? 0 : 1, icon: /birthday|bday/.test(t) ? '🎂' : /holiday/.test(t) ? '🎉' : '📅', t: e.start, title: e.title, sub: e.allDay ? 'All day' : tm(e.start) + (e.end ? ' – ' + tm(e.end) : '') });
  }
  for (const t of S.tasks) if (t.due && inR(parseKey(t.due).getTime())) put(t.due, { type: 'task', o: t.done ? 5 : 4, t: -(t.priority || 0), title: t.text, sub: [t.done ? 'Done' : 'Task due', t.tag, t.repeat ? '🔁 ' + REPEATS[t.repeat] : ''].filter(Boolean).join(' · '), id: t.id, done: t.done, prio: t.priority || 0 });
  const pd = nextPayday();
  if (pd) for (let d = addDays(pd, -14 * Math.ceil(Math.max(0, dayDiff(new Date(from), pd)) / 14)); d.getTime() < to; d = addDays(d, 14)) if (inR(d.getTime())) {
    const c = S.rate ? paychecks(d.getTime(), 1)[0] : null;
    put(dkey(d), { type: 'pay', o: 2, icon: '💵', t: 1, title: 'Payday', sub: c && c.gross ? `About ${money(c.gross)}${S.taxPct ? ' · ~' + money(takeHome(c.gross)) + ' take-home' : ''}` : 'Every two weeks' });
  }
  for (let d = new Date(from); d.getTime() < to; d = addDays(d, 1)) {
    const k = dkey(d), last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    for (const b of S.bills || []) if (Math.min(b.day, last) === d.getDate()) put(k, { type: 'bill', o: 3, icon: b.emoji || '🧾', t: 2, title: b.name, sub: `Bill due${b.amount ? ' · ' + money(b.amount) : ''}`, id: b.id });
    for (const c of S.countdowns || []) if (c.date === k || (c.yearly && c.date.slice(5) === k.slice(5))) put(k, { type: 'cd', o: 6, icon: c.emoji || '⏳', t: 3, title: c.title, sub: 'Countdown', id: c.id });
  }
  for (const e of eventOccs(from, to)) put(e.k, { type: 'event', mine: true, o: e.allDay ? 0 : 1, icon: e.emoji || '📅', t: e.start, title: e.title, id: e.id,
    sub: [e.allDay ? 'All day' : `${tm(e.start)} – ${tm(e.end)}`, e.repeat ? '🔁 ' + EV_REP[e.repeat] : '', e.note].filter(Boolean).join(' · ') });
  // All-day events first, then the day in time order, then money, tasks and countdowns.
  for (const k in out) out[k].sort((a, b) => a.o - b.o || a.t - b.t);
  return out;
}
// The forecast for a day, when it's within the week the weather service gives us.
function dayWx(k) {
  const d = W.sig === locSig() && W.data, i = d ? d.daily.time.indexOf(k) : -1; if (i < 0) return '';
  const rain = d.daily.precipitation_probability_max[i];
  return `${wmo(d.daily.weather_code[i]).icon} ${Math.round(d.daily.temperature_2m_max[i])}° / ${Math.round(d.daily.temperature_2m_min[i])}°${rain >= 30 ? ` · ${rain}% rain` : ''}`;
}
function calBody() {
  const today = dkey(), [y, m] = calView.ym.split('-').map(Number), first = new Date(y, m - 1, 1);
  const start = addDays(first, -first.getDay()), weeks = Math.ceil((first.getDay() + new Date(y, m, 0).getDate()) / 7);
  const items = dayItems(start.getTime(), addDays(start, weeks * 7).getTime());
  let hrs = 0, n = 0; const kinds = new Set(), now = Date.now();
  const cells = Array.from({ length: weeks * 7 }, (_, i) => {
    const d = addDays(start, i), k = dkey(d), it = items[k] || [], sh = it.find(x => x.type === 'shift'), out = d.getMonth() !== m - 1;
    if (sh && !out) { n++; hrs += dayPaid(k) || 0; }
    const dots = [...new Set(it.filter(x => x.type !== 'shift' && !x.done).map(x => x.type))].slice(0, 4);
    dots.forEach(t => kinds.add(t));
    return `<button class="cal-d ${out ? 'out' : ''} ${k === today ? 't' : ''} ${k === calView.sel ? 'sel' : ''} ${sh ? 'has' : ''}" data-a="calPick" data-k="${k}"><b>${d.getDate()}</b>${sh ? `<span>${sh.short}</span>` : '<span>&nbsp;</span>'}<em>${dots.map(t => `<i class="d-${t}"></i>`).join('')}</em></button>`;
  }).join('');
  const sel = calView.sel, list = items[sel] || [], sd = parseKey(sel), diff = dayDiff(new Date(), sd);
  const label = diff === 0 ? 'Today' : diff === 1 ? 'Tomorrow' : diff === -1 ? 'Yesterday' : sd.toLocaleDateString(undefined, { weekday: 'long' });
  const wx = dayWx(sel), pl = fromPlace();
  const tap = x => x.type === 'event' ? (x.mine ? `data-a="editEvent" data-id="${x.id}"` : '') : x.type === 'shift' ? (x.id ? `data-a="editShift" data-id="${x.id}"` : '') : x.type === 'task' ? `data-a="editTask" data-id="${x.id}"` : x.type === 'bill' ? `data-a="editBill" data-id="${x.id}"`
    : x.type === 'cd' ? `data-a="editCountdown" data-id="${x.id}"` : x.type === 'pay' ? 'data-a="openPay"' : x.type === 'off' ? `data-a="undoCallOff" data-k="${x.k}"` : '';
  const row = x => { const a = tap(x), sub = x.type === 'shift' && pl.mins && x.start > now ? `Leave ${allPlaces().length > 1 ? (pl.id === 'home' ? 'home' : pl.name) + ' ' : ''}by ${tm(leaveAt(x.start))} · ${x.tail}` : x.sub;
    return `<div class="stock cal-row ${x.type === 'task' ? `p${x.prio}${x.done ? ' done' : ''}` : ''}" ${x.type === 'task' ? `data-tid="${x.id}"` : ''} ${a} ${a ? 'style="cursor:pointer"' : ''}>
        <span class="cal-ic">${x.type === 'task' ? `<button class="check" data-a="toggleTask" data-id="${x.id}" aria-label="${x.done ? 'Mark incomplete' : 'Complete'}">${I.check}</button>` : x.icon}</span>
        <div><b>${esc(x.title)}</b><small>${esc(sub)}</small></div>${a && x.type !== 'task' ? I.chev : ''}</div>`; };
  return `<div class="cal-nav"><button class="mv" data-a="calNav" data-n="-1" aria-label="Previous month">‹</button>
      <b>${first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</b>
      <button class="mv" data-a="calNav" data-n="1" aria-label="Next month">›</button></div>
    <div class="cal-sum muted">${n ? `${n} shift${n === 1 ? '' : 's'}${hrs ? ` · ${+hrs.toFixed(1)}h${S.rate ? ' · ' + money(hrs * S.rate) : ''}` : ''}` : 'No shifts this month'}${calView.ym !== ymOf(new Date()) ? ` · <button class="link-btn" data-a="calToday">Back to today</button>` : ''}</div>
    <div class="cal-w">${['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(x => `<small>${x}</small>`).join('')}</div>
    <div class="cal-g" id="cal-g">${cells}</div>
    ${kinds.size ? `<div class="cal-key">${Object.keys(CAL_KEY).filter(t => kinds.has(t)).map(t => `<span><i class="d-${t}"></i>${CAL_KEY[t]}</span>`).join('')}</div>` : ''}
    <div class="cal-day"><div class="sec-head" style="margin-top:14px"><h2>${label} <span class="muted" style="font-weight:500;font-size:14px">${sd.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span></h2>
      <span style="display:flex;gap:14px">${list.some(x => x.type === 'shift') ? `<button class="link-btn" data-a="callOffDay" data-k="${sel}">Called off</button>` : `<button class="link-btn" data-a="calAddShift">+ Shift</button>`}<button class="link-btn" data-a="calAddEvent">+ Event</button><button class="link-btn" data-a="calAddTask">+ Task</button></span></div>
      ${wx ? `<div class="cal-wx">${wx}</div>` : ''}
      ${list.length ? `<div class="stock-list">${list.map(row).join('')}</div>`
      : `<div class="muted" style="padding:6px 0 4px">Nothing on this day${diff >= 0 ? ' — a day off 🏖️' : ''}.</div>`}</div>`;
}
function callOff(from, to) {
  const days = []; S.calledOff = { ...(S.calledOff || {}) };
  for (let d = parseKey(from); dkey(d) <= to && days.length < 62; d = addDays(d, 1)) days.push(dkey(d));
  const had = days.filter(k => workDays().has(k));
  days.forEach(k => { S.calledOff[k] = true; });
  const cut = Date.now() - 90 * 864e5; for (const k in S.calledOff) if (parseKey(k).getTime() < cut) delete S.calledOff[k];
  wdCache = { t: 0, s: null }; save(); logShifts(); return had.length;
}
function undoCallOff(k) { if (S.calledOff) { S.calledOff = { ...S.calledOff }; delete S.calledOff[k]; } wdCache = { t: 0, s: null }; save(); logShifts(); }
// The calendar lives on the home screen; this jumps to it on a given day.
function calReset() { calView.sel = dkey(); calView.ym = calView.sel.slice(0, 7); }
function calendarSheet(day) {
  calView.sel = day || dkey(); calView.ym = calView.sel.slice(0, 7);
  if (S.tab !== 'home') { S.tab = 'home'; render(); } else calRedraw();
  setTimeout(() => $('#week')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
}
let calX = null, calY = 0;
document.addEventListener('touchstart', e => { const g = e.target.closest?.('#cal-g'); calX = g ? e.touches[0].clientX : null; calY = e.touches[0].clientY; }, { passive: true });
document.addEventListener('touchend', e => { if (calX == null) return; const dx = e.changedTouches[0].clientX - calX, dy = e.changedTouches[0].clientY - calY; calX = null;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) calShift(dx < 0 ? 1 : -1); }, { passive: true });
function calRedraw() { const el = $('#calbody'); if (el) el.innerHTML = calBody(); }
function calShift(n) {
  const [y, m] = calView.ym.split('-').map(Number), d = new Date(y, m - 1 + n, 1);
  calView.ym = ymOf(d); calView.sel = calView.ym === ymOf(new Date()) ? dkey() : dkey(d); calRedraw();
}

function payCard() {
  if (!S.rate) return '';
  const ws = weekStart(), cur = weekPay(ws), next = weekPay(addDays(new Date(ws), 7).getTime()), pd = nextPayday();
  const worked = hoursBetween(ws, Date.now()), check = paychecks(Date.now(), 1)[0];
  return `<section class="card pressable" id="pay" data-a="openPay" style="cursor:pointer">${secHead('💵 Pay estimate', `<span class="link-btn">Calendar</span>`)}
    <div class="pay"><div><b>${money(cur.gross)}</b><small>this week · ${+cur.h.toFixed(1)}h${cur.ot ? ' · OT' : ''}</small></div><div><b>${money(next.gross)}</b><small>next week · ${+next.h.toFixed(1)}h${next.ot ? ' · OT' : ''}</small></div></div>
    <div class="progress" style="margin:14px 0 8px"><i style="width:${cur.h ? Math.min(100, worked / cur.h * 100) : 0}%"></i></div>
    <div class="shift-meta" style="margin:0"><span class="muted">${money(worked * S.rate)} earned so far${S.taxPct ? ` · ~${money(takeHome(cur.gross))} take-home` : ''}</span>${pd ? `<span class="pill" style="margin-left:auto">${check && check.gross ? money(check.gross) + ' · ' : ''}${dayDiff(new Date(), pd) === 0 ? 'payday 🎉' : 'in ' + dayDiff(new Date(), pd) + 'd'}</span>` : ''}</div>
  </section>`;
}
let payMonth = 0;
function paySheet() {
  const now = new Date(), first = new Date(now.getFullYear(), now.getMonth() + payMonth, 1), y = first.getFullYear(), m = first.getMonth();
  const days = new Date(y, m + 1, 0).getDate(), today = dkey();
  const paydays = new Set(paychecks(addDays(first, -14), 6).map(c => dkey(c.date)));
  let cells = '<i></i>'.repeat(first.getDay()), mh = 0, mShifts = 0;
  for (let d = 1; d <= days; d++) {
    const k = dkey(new Date(y, m, d)), h = dayPaid(k); if (h) { mh += h; mShifts++; }
    cells += `<div class="pc ${h ? 'has' : ''} ${k === today ? 't' : ''}"><b>${d}</b>${h ? `<span>${+h.toFixed(1)}h</span><small>${money(h * S.rate)}</small>` : ''}${paydays.has(k) ? '<em>💵</em>' : ''}</div>`;
  }
  // Weeks that touch this month
  const weeks = []; let mGross = 0;
  for (let w = weekStart(first); w < new Date(y, m + 1, 1).getTime(); w = addDays(new Date(w), 7).getTime()) { const x = weekPay(w); weeks.push(x); }
  weeks.forEach(x => mGross += x.gross);
  const fmt = t => new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  const thisWeek = weekStart();
  const checks = paychecks(first, 3).filter(c => c.date.getMonth() === m || c.gross);
  openSheet(`
    <div class="sheet-head"><div><div class="sheet-title" style="margin:0">Pay</div><div class="muted" style="font-size:13px">${S.job ? esc(S.job) + ' · ' : ''}$${(+S.rate).toFixed(2)}/hr${S.taxPct ? ` · ${S.taxPct}% withheld` : ' · before taxes'}</div></div><div class="spacer"></div><button class="ghost" data-a="closeSheet">Done</button></div>
    <div class="pmonth"><button class="icon-btn" data-a="payNav" data-n="-1" aria-label="Previous month" style="transform:scaleX(-1)">${I.chev}</button><b>${first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</b><button class="icon-btn" data-a="payNav" data-n="1" aria-label="Next month">${I.chev}</button></div>
    <div class="pgrid head">${'SMTWTFS'.split('').map(c => `<small>${c}</small>`).join('')}</div>
    <div class="pgrid">${cells}</div>
    <div class="stat-grid" style="margin-top:14px">
      <div class="stat"><small>Shifts</small><b>${mShifts}</b></div>
      <div class="stat"><small>Paid hours</small><b>${+mh.toFixed(1)}</b></div>
      <div class="stat"><small>${S.taxPct ? 'Take-home' : 'Gross'}</small><b>${money(S.taxPct ? takeHome(mh * S.rate) : mh * S.rate)}</b></div>
    </div>
    <button class="btn secondary" data-a="addShift" style="margin-top:4px">${I.plus} Add a shift by hand</button>
    <label class="label">By week (Sun–Sat)</label>
    <div class="list" style="box-shadow:none">${weeks.map(x => `<div class="row ${x.start === thisWeek ? 'now' : ''}"><div><div class="row-title">${fmt(x.start)} – ${fmt(x.end - 864e5)}${x.start === thisWeek ? ' <span class="pill live" style="font-size:11px">this week</span>' : ''}</div>
      <div class="muted" style="font-size:13px">${x.h ? `${+x.h.toFixed(1)}h${x.ot ? ` · ${+x.ot.toFixed(1)}h overtime at 1.5×` : ''}` : 'No shifts'}</div></div>
      <div class="v" style="display:block;text-align:right"><b style="color:var(--text);font-size:17px">${x.h ? money(x.gross) : '—'}</b>${S.taxPct && x.h ? `<div style="font-size:12px">~${money(takeHome(x.gross))} net</div>` : ''}</div></div>`).join('')}</div>
    ${checks.length ? `<label class="label">Paychecks</label>
    <div class="list" style="box-shadow:none">${checks.map(c => `<div class="row"><span class="ic">💵</span><div><div class="row-title">${c.date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</div>
      <div class="muted" style="font-size:13px">for ${fmt(c.from)} – ${fmt(c.to)} · ${+c.h.toFixed(1)}h</div></div>
      <div class="v" style="display:block;text-align:right"><b style="color:var(--text);font-size:17px">${c.h ? money(c.gross) : '—'}</b>${S.taxPct && c.h ? `<div style="font-size:12px">~${money(takeHome(c.gross))} net</div>` : ''}</div></div>`).join('')}</div>`
    : `<p class="muted" style="font-size:13px;margin-top:14px">Add one payday in Settings → Work & pay to see each paycheck.</p>`}
    <p class="muted" style="font-size:12.5px;margin-top:14px">Estimates only. Dash knows the shifts your iPhone has sent (about two weeks ahead), shifts you add by hand, and past days from when you started using it.${S.unpaidBreak ? ` ${S.unpaidBreak} min unpaid break taken off shifts of 6h or more.` : ''}</p>`, { full: false });
}

// Bills: monthly, due on a day of the month.
function billDue(b) {
  const now = new Date(), ym = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
  const on = (y, m) => new Date(y, m, Math.min(b.day, new Date(y, m + 1, 0).getDate()));
  let d = on(now.getFullYear(), now.getMonth());
  for (let i = 1; i <= 12 && ((S.billPaid || {})[b.id] || '') >= ym(d); i++) d = on(now.getFullYear(), now.getMonth() + i);
  return { date: d, ym: ym(d), days: dayDiff(now, d) };
}
function billsCard() {
  const list = (S.bills || []).map(b => ({ ...b, due: billDue(b) })).sort((a, b) => a.due.days - b.due.days);
  if (!list.length) return '';
  const total = list.reduce((a, b) => a + (+b.amount || 0), 0);
  return `<section class="card" id="bills">${secHead('🧾 Bills', `<button class="link-btn" data-a="addBill">Add</button>`)}
    <div class="stock-list">${list.slice(0, 6).map(b => { const n = b.due.days; return `<div class="stock">
      <div data-a="editBill" data-id="${b.id}" style="cursor:pointer"><b>${b.emoji || '🧾'} ${esc(b.name)}</b><small class="${n < 0 ? 'over' : n <= 3 ? 'soon' : ''}">${n < 0 ? `${-n}d overdue` : n === 0 ? 'Due today' : n === 1 ? 'Due tomorrow' : `Due ${b.due.date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} · ${n}d`}</small></div>
      <div class="px"><b>${b.amount ? '$' + (+b.amount).toLocaleString(undefined, { maximumFractionDigits: 2 }) : ''}</b></div>
      <button class="paid-btn" data-a="payBill" data-id="${b.id}" data-ym="${b.due.ym}" aria-label="Mark paid">${I.check}</button></div>`; }).join('')}</div>
    ${total ? `<div class="muted" style="font-size:13px;margin-top:10px">${money(total)} a month across ${list.length} bill${list.length === 1 ? '' : 's'}</div>` : ''}
  </section>`;
}

let STK = { ts: 0, key: '', quotes: null };
const stockList = () => (S.stocks || '').split(/[\s,]+/).map(x => x.trim().toUpperCase()).filter(Boolean).slice(0, 12);
async function loadStocks(force) {
  const syms = stockList(), key = syms.join(',');
  if (!syms.length || (!force && STK.key === key && Date.now() - STK.ts < 60e3)) return;
  STK.ts = Date.now(); STK.key = key;
  try { STK.quotes = (await (await proxy(`kind=quotes&symbols=${encodeURIComponent(key)}`)).json()).quotes; }
  catch { STK.quotes = STK.quotes || []; }
  const el = $('#stocks'); if (el) el.outerHTML = stocksCard();
}
function spark(vals, up) {
  if (!vals || vals.length < 2) return '';
  const lo = Math.min(...vals), hi = Math.max(...vals), sp = hi - lo || 1;
  const pts = vals.map((v, i) => `${(i / (vals.length - 1) * 70).toFixed(1)},${(26 - (v - lo) / sp * 24).toFixed(1)}`).join(' ');
  return `<svg class="spark" viewBox="0 0 70 28" width="70" height="28"><polyline points="${pts}" fill="none" stroke="${up ? 'var(--ok)' : 'var(--danger)'}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}
function stocksCard() {
  if (!stockList().length) return '';
  const q = STK.key === stockList().join(',') ? STK.quotes : null;
  return `<section class="card" id="stocks">
    ${secHead('📈 Watchlist', `<button class="link-btn" data-a="goSettings">Edit</button>`)}
    ${!q ? '<div class="muted">Loading quotes…</div>' : `<div class="stock-list">${q.map(x => {
      if (x.error || x.price == null) return `<div class="stock"><div><b>${esc(x.symbol)}</b><small>Not found</small></div></div>`;
      const ch = x.prev ? (x.price - x.prev) / x.prev * 100 : 0, up = ch >= 0;
      return `<div class="stock"><div><b>${esc(x.symbol)}</b><small>${esc(x.name || '')}</small></div>${spark(x.spark, up)}
        <div class="px"><b>${x.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</b><span class="chg ${up ? 'up' : 'down'}">${up ? '+' : ''}${ch.toFixed(2)}%</span></div></div>`; }).join('')}</div>`}
  </section>`;
}
const loadWidgets = () => { if (S.tab === 'home') { loadNBA(); loadAnime(); loadPortfolio(); loadSpotify(); loadGTA(); loadFN(); loadFree(); loadMovies(); loadTV(); loadStream(); loadTrailers(); loadApple(); loadAlerts(); loadUFC(); } if (S.tab === 'home' || S.tab === 'money') { loadCal(); loadStocks(); } };

/* =========================================================
   FOCUS TIMER
   ========================================================= */
const focusLen = m => (m === 'focus' ? S.focus.focusMin : S.focus.breakMin) * 60;
const focusLeft = () => S.focus.running ? Math.max(0, Math.round((S.focus.endsAt - Date.now()) / 1000)) : S.focus.remaining;
const mmss = s => `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
let audioCtx;
function beep() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    [0, .22, .44].forEach(t => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.frequency.value = 880; o.connect(g); g.connect(audioCtx.destination);
      g.gain.setValueAtTime(.001, audioCtx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(.3, audioCtx.currentTime + t + .02);
      g.gain.exponentialRampToValueAtTime(.001, audioCtx.currentTime + t + .18);
      o.start(audioCtx.currentTime + t); o.stop(audioCtx.currentTime + t + .2);
    });
  } catch { }
  navigator.vibrate?.([120, 60, 120]);
}
function focusComplete(silent) {
  const f = S.focus;
  if (f.mode === 'focus') { const k = dkey(); f.sessions[k] = (f.sessions[k] || 0) + 1; }
  f.mode = f.mode === 'focus' ? 'break' : 'focus';
  f.running = false; f.remaining = focusLen(f.mode);
  save();
  if (!silent) { beep(); toast(f.mode === 'break' ? 'Focus done — take a break ☕' : 'Break over — back at it 💪'); }
  if (S.tab === 'home') render(false);
}
function tick() {
  if (S.focus.running && focusLeft() <= 0) return focusComplete();
  const el = $('#focus-time'); if (!el) return;
  const left = focusLeft();
  el.textContent = mmss(left);
  $('#focus-bar').style.width = (100 - left / focusLen(S.focus.mode) * 100) + '%';
}
setInterval(tick, 1000);

function toggleTask(id) {
  const t = byId('tasks', id); if (!t) return;
  const done = !t.done, msg = setTaskDone(id, done);
  $$(`.swipe[data-tid="${id}"] .task, .cal-row[data-tid="${id}"]`).forEach(el => el.classList.toggle('done', done));
  if (done) hapt();
  if (msg) toast(msg);
  setTimeout(() => render(), done ? 450 : 0);
}

/* ---------- swipe rows: right = complete, left = delete ---------- */
let sw = null, swipeEndedAt = 0;
// Pull down at the top of Home to refresh everything: weather, shifts, stocks, StockBot, Spotify, scores, sync.
let ptr = null;
async function refreshAll() {
  PF.ts = 0; ANI.day = ''; CAL.ts = 0;
  await Promise.allSettled([loadWeather(true), loadNBA(true), loadGTA(true), loadFN(true), loadTV(true), loadStream(true), loadTrailers(true), loadApple(true), loadAlerts(true), loadUFC(true), loadAnime(), loadPortfolio(), loadSpotify(true), loadCal(true), loadStocks(true), syncNow()]);
  softRender();
}
document.addEventListener('touchstart', e => {
  ptr = S.tab === 'home' && scrollY <= 0 && !$('#sheet-root').innerHTML && !e.target.closest('.swipe, #cal-g, input, textarea, select')
    ? { y: e.touches[0].clientY, x: e.touches[0].clientX, d: 0 } : null;
}, { passive: true });
document.addEventListener('touchmove', e => {
  if (!ptr || ptr.busy) return;
  const dy = e.touches[0].clientY - ptr.y, dx = Math.abs(e.touches[0].clientX - ptr.x);
  if (dy <= 0 || dx > dy || scrollY > 0) { ptr.d = 0; return ptrDraw(0); }
  ptr.d = Math.min(120, dy * 0.5);
  if ((ptr.d >= 70) !== !!ptr.armed) { ptr.armed = ptr.d >= 70; if (ptr.armed) hapt(8); }
  ptrDraw(ptr.d).classList.add('drag');
}, { passive: true });
document.addEventListener('touchend', async () => {
  const p = ptr; ptr = null; if (!p || !p.d) return;
  $('#ptr')?.classList.remove('drag');
  if (!p.armed) return ptrDraw(0);
  const el = ptrDraw(56); el.classList.add('spin');
  const t0 = Date.now();
  try { await refreshAll(); } catch { }
  setTimeout(() => { el.classList.remove('spin'); ptrDraw(0); }, Math.max(0, 600 - (Date.now() - t0)));
});
function ptrDraw(d) {
  let el = $('#ptr');
  if (!el) { el = document.createElement('div'); el.id = 'ptr'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = '<i></i>'; document.body.appendChild(el); }
  el.style.transform = `translate(-50%, ${d - 44}px) rotate(${d * 3}deg)`;
  el.style.opacity = Math.min(1, d / 50);
  return el;
}
document.addEventListener('touchstart', e => {
  const row = e.target.closest('.swipe');
  sw = row && !e.target.closest('.check') ? { row, x: e.touches[0].clientX, y: e.touches[0].clientY, dx: 0, lock: null } : null;
}, { passive: true });
document.addEventListener('touchmove', e => {
  if (!sw) return;
  const dx = e.touches[0].clientX - sw.x, dy = e.touches[0].clientY - sw.y;
  if (!sw.lock) {
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
    sw.lock = Math.abs(dx) > Math.abs(dy) * 1.2 ? 'x' : 'y';
    if (sw.lock === 'x') sw.row.classList.add('swiping');
  }
  if (sw.lock !== 'x') return;
  e.preventDefault();
  sw.dx = dx;
  sw.row.querySelector('.task').style.transform = `translateX(${dx}px)`;
  sw.row.classList.toggle('right', dx > 0);
  const armed = Math.abs(dx) > 90;
  if (armed !== sw.row.classList.contains('armed')) { sw.row.classList.toggle('armed', armed); if (armed) hapt(8); }
}, { passive: false });
document.addEventListener('touchend', () => {
  if (!sw || sw.lock !== 'x') { sw = null; return; }
  const { row, dx } = sw, id = row.dataset.tid, task = row.querySelector('.task');
  sw = null; swipeEndedAt = Date.now();
  task.style.transition = 'transform .25s cubic-bezier(.2,.8,.2,1)';
  if (dx > 90) { task.style.transform = ''; setTimeout(() => { row.classList.remove('swiping', 'armed', 'right'); toggleTask(id); }, 150); }
  else if (dx < -90) { task.style.transform = 'translateX(-110%)'; setTimeout(() => removeWithUndo('tasks', id, 'Task'), 220); }
  else { task.style.transform = ''; setTimeout(() => row.classList.remove('swiping', 'armed', 'right'), 250); }
});

/* =========================================================
   VIEWS
   ========================================================= */
const FOCUS_GOAL = 4;
function viewHome() {
  rollDay();
  const now = new Date(), h = now.getHours(), t = dkey();
  const greet = h < 5 ? 'Up late' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : h < 22 ? 'Good evening' : 'Good night';
  const tt = todayTasks();
  const dueH = dueHabits(), nDone = dueH.filter(hOk).length;
  const total = tt.total + dueH.length, done = tt.done.length + nDone;
  const pct = total ? done / total : 0;
  const sessions = S.focus.sessions[t] || 0;

  const upNext = S.tasks.filter(x => !x.done).sort(taskSort).slice(0, 4), late = S.tasks.filter(x => !x.done && x.due && x.due < t);
  const f = S.focus, left = focusLeft();
  const cds = S.countdowns.map(c => ({ ...c, next: nextDate(c) })).sort((a, b) => a.next.localeCompare(b.next));

  const hero = `
  <header class="hero">
    <div style="flex:1">
      <div class="eyebrow">${now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</div>
      <h1>${greet}${S.name ? `,<br><span class="accent">${esc(S.name)}</span>` : ''}</h1>
    </div>
    <button class="icon-btn" data-a="openSearch" aria-label="Search">${I.search}</button>
    <button class="icon-btn" data-a="goSettings" aria-label="Settings">${I.gear}${SY.vault ? `<span class="sync-dot" data-sync-dot="${syncStatus}"></span>` : ''}</button>
  </header>

  ${!S.hideInstall && !isStandalone() ? `<div class="banner"><span style="font-size:24px">📲</span><div><b>Add to Home Screen</b>${isIOS() ? 'Tap Share, then “Add to Home Screen”.' : 'Use your browser menu → Install app.'}</div><button class="x" data-a="hideInstall" aria-label="Dismiss">${I.x}</button></div>` : ''}`;
  const P = {
    weather: () => weatherCard(),
    routine: () => routineCard(),
    work: () => (drawn.work = workCard()),
    week: () => weekCard() || '<span id="week" hidden></span>',
    pay: () => payOrSetup(),
    paychecks: () => paychecksCard(),
    budget: () => budgetCard(),
    monthSpend: () => monthSpendCard(),
    agenda: () => agendaCard(),
    spend: () => spendCard(),
    mood: () => moodCard(),
    bills: () => billsOrSetup(),
    nba: () => nbaCard(),
    anime: () => animeCard(),
    stocks: () => stocksCard(),
    portfolio: () => portfolioCard(),
    spotify: () => spotifyCard(),
    sleep: () => sleepCard(),
    releases: () => releasesCard(),
    gta: () => gtaCard(),
    fortnite: () => fortniteCard(),
    free: () => freeCard(),
    movies: () => moviesCard(),
    tv: () => tvCard(),
    stream: () => streamCard(),
    trailers: () => trailersCard(),
    apple: () => appleCard(),
    sticky: () => stickyCard(),
    qr: () => qrCard(),
    wxalert: () => alertCard(),
    ufc: () => ufcCard(),
    today: () => `<section class="card">
    <div class="today ${ringsDrawn ? '' : 'draw'}">
      <div class="ring-wrap">${rings([tt.total ? tt.done.length / tt.total : 0, dueH.length ? nDone / dueH.length : 0, sessions / FOCUS_GOAL])}</div>
      <div class="today-stats">
        <div class="ts" style="--rc:${RING_C[0]}"><small>Tasks</small><b>${tt.done.length}<i>/${tt.total}</i></b></div>
        <div class="ts" style="--rc:${RING_C[1]}"><small>Habits</small><b>${nDone}<i>/${dueH.length}</i></b></div>
        <div class="ts" style="--rc:${RING_C[2]}"><small>Focus</small><b>${sessions}<i>/${FOCUS_GOAL}</i></b></div>
      </div>
    </div>${pct >= 1 && total ? '<div class="all-closed">🎉 Every ring closed today</div>' : ''}
    <label class="intention"><span>🎯</span><input data-input="intention" value="${esc(S.intention.text)}" placeholder="Today’s one big thing…" enterkeyhint="done"></label>
  </section>`,
    tasks: () => `<section class="card">
    ${secHead('Up next', `<button class="link-btn" data-a="tab" data-tab="tasks">See all</button>`)}
    ${late.length > 1 ? `<button class="late-bar" data-a="moveOverdue"><span>${late.length} overdue</span><b>Move to today</b></button>` : ''}
    ${upNext.length ? `<div class="task-list">${upNext.map(taskRow).join('')}</div>`
      : `<div class="empty"><div class="big">✨</div><b>All clear</b>Nothing on your plate.</div>`}
  </section>`,
    habits: () => dueH.length ? `<section class="card">
    ${secHead('Habits', `<button class="link-btn" data-a="tab" data-tab="habits">${nDone}/${dueH.length}</button>`)}
    <div class="chip-row">${[...dueH].sort((a, b) => hDone(a, t) - hDone(b, t) || byWhen(a, b)).map(x => `<button class="habit-chip ${hDone(x, t) ? 'on' : ''}" data-a="toggleHabit" data-id="${x.id}" data-day="${t}"><span>${esc(x.emoji)}</span>${esc(x.name)}${hTarget(x) > 1 ? `<small>${hCount(x, t)}/${hTarget(x)}</small>` : ''}</button>`).join('')}</div>
  </section>` : '',
    links: () => `<section class="card">
    ${secHead('Quick links', `<button class="link-btn" data-a="goSettings">Edit</button>`)}
    <div class="links">
      ${S.links.map(l => `<a class="qlink" href="${esc(l.url)}" target="_blank" rel="noopener"><span class="tile">${l.emoji || esc((l.title || '?')[0])}</span><span class="t">${esc(l.title)}</span></a>`).join('')}
      <button class="qlink" data-a="addLink"><span class="tile add">${I.plus}</span><span class="t">Add</span></button>
    </div>
  </section>`,
    tools: () => `<div class="grid2">
    <section class="card mini ${f.mode === 'break' ? 'mode-break' : ''}">
      <h3>${I.timer} ${f.mode === 'focus' ? 'Focus' : 'Break'}</h3>
      <div class="focus-time" id="focus-time">${mmss(left)}</div>
      <div class="focus-sub">${sessions} done today</div>
      <div class="progress"><i id="focus-bar" style="width:${100 - left / focusLen(f.mode) * 100}%"></i></div>
      <div class="mini-btns">
        <button class="primary" data-a="focusToggle" aria-label="${f.running ? 'Pause' : 'Start'}">${f.running ? I.pause : I.play}</button>
        <button data-a="${left === focusLen(f.mode) && !f.running ? 'focusSkip' : 'focusReset'}" aria-label="Reset">${left === focusLen(f.mode) && !f.running ? I.skip : I.reset}</button>
      </div>
    </section>
    <section class="card mini">
      <h3>${I.drop} Water</h3>
      <div class="water-count">${S.water.count}<small> / ${S.waterGoal}</small></div>
      <div class="focus-sub">${S.water.count >= S.waterGoal ? 'Goal hit 🎉' : `${S.waterGoal - S.water.count} to go`}</div>
      <div class="drops">${Array.from({ length: S.waterGoal }, (_, i) => `<i class="${i < S.water.count ? 'on' : ''}"></i>`).join('')}</div>
      <div class="mini-btns"><button data-a="water" data-n="-1" aria-label="Remove glass">${I.minus}</button><button class="primary" data-a="water" data-n="1" aria-label="Add glass" style="background:#4aa8ff">${I.plus}</button></div>
    </section>
  </div>`,
    countdowns: () => `<section class="card">
    ${secHead('Countdowns')}
    <div class="cd-row">
      ${cds.map(c => { const n = dayDiff(new Date(), parseKey(c.next)); return `<button class="cd ${n <= 7 && n >= 0 ? 'soon' : ''}" data-a="editCountdown" data-id="${c.id}">
        <span class="e">${esc(c.emoji)}</span>
        <span class="n">${n === 0 ? 'Today' : Math.abs(n)}${n === 0 ? '' : `<small>${n < 0 ? 'days ago' : n === 1 ? 'day' : 'days'}</small>`}</span>
        <span class="t">${esc(c.title)}</span><span class="d">${fmtDate(c.next, { month: 'short', day: 'numeric', year: 'numeric' })}</span></button>`; }).join('')}
      <button class="cd add" data-a="addCountdown" aria-label="Add countdown">${I.plus}</button>
    </div>
  </section>`,
  };
  P.moneySum = () => moneySummary();
  // Home is split into tabs so you only scroll through one part of your day at a time.
  const L = layout(), hidden = new Set(L.hidden), secs = sectionOrder(), cur = homeTab();
  const cardsOf = ids => secs.filter(x => ids.includes(x[0])).flatMap(x => x[2]).filter(c => !hidden.has(c) && P[c]);
  const tabs = HTABS.map(t => ({ t, n: cardsOf(t[2]).length, at: Math.min(...t[2].map(id => secs.findIndex(x => x[0] === id)).filter(i => i >= 0)) }))
    .filter(x => x.n).sort((a, b) => (a.t[0] === 'today' ? -1 : b.t[0] === 'today' ? 1 : a.at - b.at));
  const pick = tabs.find(x => x.t[0] === cur) || tabs[0];
  const ids = pick ? cardsOf(pick.t[2]) : [], parts = ids.map(c => [c, P[c]()]).filter(([, x]) => x && !/^<span id="week" hidden>/.test(x));
  let html = parts.map(x => x[1]).join('\n');
  const some = /<(section|div|a|button)\b/.test(html);
  if (some) html = parts.map(([c, x]) => `<div class="hc" data-c="${c}">${x}</div>`).join('\n');
  const bar = `<nav class="htabs" role="tablist">${tabs.map(({ t }) => `<button role="tab" class="htab ${t === pick.t ? 'on' : ''}" aria-selected="${t === pick.t}" data-a="homeTab" data-v="${t[0]}">${t[1]}</button>`).join('')}</nav>`;
  const body = `${tabs.length > 1 ? bar : ''}<div id="hpane" data-tab="${pick ? pick.t[0] : ''}">${html && some ? html : '<div class="card muted" style="text-align:center">Nothing here yet. Turn cards on in Customize home.</div>'}</div>`;
  return hero + (drawn.brief = brief()) + body + `
  <div class="home-foot"><button class="chip" data-a="weeklyReview">📊 Weekly review</button><button class="chip" data-a="customizeHome">⚙️ Customize home</button></div>`;
}

// One row at the top of home: the few things that matter right now.
const HTABS = [['today', 'Today', ['top', 'today']], ['work', 'Work', ['work']], ['fun', 'Fun', ['fun', 'gta']], ['money', 'Money', ['money']], ['tools', 'Tools', ['tools']]];
/* Neat home cards: a long card is cut to one standard height with a "Show more" arrow, and cards side by side share a height.
   Which cards you opened is remembered on this device. */
const CARD_CAP = 340, CARD_FULL = new Set(['sticky', 'wxalert', 'moneySum', 'tools']);
const openCards = () => { try { return new Set(JSON.parse(localStorage.getItem('dash.opencards')) || []); } catch { return new Set(); } };
function tidyCards() {
  const all = $$('#hpane .hc'); if (!all.length) return;
  const open = openCards();
  for (const w of all) {
    const card = w.firstElementChild, c = w.dataset.c; let btn = w.querySelector(':scope > .hc-more');
    let long = false;
    if (card && card !== btn && !card.hidden && !CARD_FULL.has(c)) { w.classList.add('measure'); long = card.offsetHeight > CARD_CAP + 70; w.classList.remove('measure'); }
    const isOpen = long && open.has(c), clip = long && !isOpen;
    if (w.classList.contains('clip') !== clip) w.classList.toggle('clip', clip);
    if (w.classList.contains('open') !== isOpen) w.classList.toggle('open', isOpen);
    if (!long) { if (btn) btn.remove(); continue; }
    const label = isOpen ? 'Show less' : 'Show more';
    if (!btn) { btn = document.createElement('button'); btn.className = 'hc-more'; btn.dataset.a = 'cardMore'; btn.dataset.c = c; w.appendChild(btn); }
    if (btn.dataset.l !== label) { btn.dataset.l = label; btn.setAttribute('aria-expanded', String(isOpen)); btn.innerHTML = `<span>${label}</span><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${isOpen ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6'}"/></svg>`; }
  }
  // A card opened in full shouldn't stretch its neighbours in the same row.
  const tops = new Set(all.filter(w => w.classList.contains('open')).map(w => w.offsetTop));
  for (const w of all) { const ns = !w.classList.contains('open') && tops.has(w.offsetTop); if (w.classList.contains('ns') !== ns) w.classList.toggle('ns', ns); }
}
{ let t; new MutationObserver(() => { if (t) return; t = setTimeout(() => { t = 0; if (S.tab === 'home') tidyCards(); }, 60); }).observe(document.documentElement, { childList: true, subtree: true });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => S.tab === 'home' && tidyCards(), 150); }); }
function homeTab() { try { return localStorage.getItem('dash.htab') || 'today'; } catch { return 'today'; } }
function setHomeTab(v) { try { localStorage.setItem('dash.htab', v); } catch { } }
function brief() {
  const now = Date.now(), out = [], all = shifts(), sh = all.find(e => !e.allDay && (e.end || e.start) > now);
  if (sh && dkey(new Date(sh.start)) === dkey()) out.push(['home', sh.start <= now ? `💼 On shift till ${tm(sh.end)}` : `💼 Work ${tm(sh.start)}${fromPlace().mins ? ` · leave ${tm(leaveAt(sh.start))}` : ''}`]);
  else if (all.length) out.push(['home', '🏖️ No shift today']);
  const due = todayTasks().open.length; if (due) out.push(['tasks', `✅ ${due} task${due === 1 ? '' : 's'} due`]);
  const dh = dueHabits(); if (dh.length) { const left = dh.filter(h => !hOk(h)).length; out.push(['habits', left ? `🔥 ${left} habit${left === 1 ? '' : 's'} left` : '🔥 Habits done']); }
  const bill = (S.bills || []).map(b => ({ b, d: billDue(b).days })).filter(x => x.d <= 3).sort((x, y) => x.d - y.d)[0];
  if (bill) out.push(['money', `🧾 ${esc(bill.b.name)} ${bill.d < 0 ? 'overdue' : bill.d === 0 ? 'due today' : `due in ${bill.d}d`}`]);
  const pd = nextPayday(); if (pd && dayDiff(new Date(), pd) <= 2) out.push(['money', `💵 Payday ${dayDiff(new Date(), pd) === 0 ? 'today' : dayDiff(new Date(), pd) === 1 ? 'tomorrow' : 'in 2d'}`]);
  return out.length ? `<div class="chip-row brief" id="brief">${out.map(([tab, text]) => `<button class="habit-chip" data-a="tab" data-tab="${tab}">${text}</button>`).join('')}</div>` : '<div id="brief" hidden></div>';
}
/* Keep the clock-driven parts of home right while Dash sits open: the leave-by countdown, the shift
   status and the brief row are redrawn when their text changes, and a new day starts over on today. */
const drawn = {};
let seenDay = dkey(), hiddenAt = 0;
const idle = () => !$('#sheet-root').innerHTML && !document.activeElement?.matches?.('input, textarea, select');
function redraw(key, html) {
  const el = $('#' + key); if (!el || !html || html === drawn[key]) return;
  const rows = r => [r, ...$$('.chip-row', r)].filter(x => x.classList.contains('chip-row')), xs = rows(el).map(r => r.scrollLeft);
  el.outerHTML = html; drawn[key] = html;
  rows($('#' + key)).forEach((r, i) => { r.scrollLeft = xs[i] || 0; });
}
function newDay() {
  if (dkey() === seenDay) return false;
  seenDay = dkey(); calReset(); logShifts(); return true;
}
function freshen() {
  if (document.visibilityState !== 'visible') return;
  if (newDay()) { if (idle()) render(); return; }
  if (S.tab !== 'home' || !idle()) return;
  redraw('work', workCard()); redraw('brief', brief());
}
setInterval(freshen, 20e3);

/* ---------- money tab: pay, spending, bills and stocks in one place ---------- */
// The Money cards live in Home's Money tab (there used to be a separate Money page in the bottom bar).
function payOrSetup() {
  return `${S.rate ? payCard() : `<section class="card">${secHead('💵 Pay estimate')}<div class="muted" style="margin-bottom:12px">Add your hourly pay to see what each week and paycheck comes to.</div><button class="btn" data-a="goSettings">Set it up</button></section>`}`;
}
function paychecksCard() {
  const checks = S.rate ? paychecks(Date.now(), 3).filter(c => c.h) : [], fmt = t => new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  return `${checks.length ? `<section class="card">${secHead('Next paychecks', `<button class="link-btn" data-a="openPay">Calendar</button>`)}<div class="stock-list">${checks.map(c => `<div class="stock"><span style="font-size:22px">💵</span>
    <div><b style="font-size:15px">${c.date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</b><small>${fmt(c.from)} – ${fmt(c.to)} · ${+c.h.toFixed(1)}h</small></div>
    <div class="px"><b>${money(c.gross)}</b>${S.taxPct ? `<small>~${money(takeHome(c.gross))} net</small>` : ''}</div></div>`).join('')}</div></section>` : ''}`;
}
function monthSpendCard() {
  const d = new Date(), ms = new Date(d.getFullYear(), d.getMonth(), 1).getTime();
  const list = [...(S.spend || [])].filter(x => x.ts >= ms).sort((a, b) => b.ts - a.ts);
  return `${list.length > 3 ? `<section class="card">${secHead(d.toLocaleDateString(undefined, { month: 'long' }) + ' spending', `<span class="muted" style="font-size:14px;font-weight:650">${money(list.reduce((t, x) => t + x.amt, 0))}</span>`)}
    <div class="shift-list" style="margin:0">${list.slice(0, 30).map(x => `<div class="shift-row" data-a="delSpend" data-id="${x.id}" style="cursor:pointer;grid-template-columns:1fr auto auto"><b>${catIcon(x.cat || guessCat(x.note))} ${esc(x.note || 'Expense')}</b><span class="muted" style="font-size:13px">${fmt(x.ts)}</span><span>$${(+x.amt).toFixed(2)}</span></div>`).join('')}</div></section>` : ''}`;
}
function billsOrSetup() {
  return `${billsCard() || `<section class="card">${secHead('🧾 Bills', `<button class="link-btn" data-a="addBill">Add</button>`)}<div class="muted">Add rent, phone or subscriptions and Dash tracks what’s due next.</div></section>`}`;
}

/* ---------- search everything ---------- */
function searchSheet() {
  openSheet(`<div class="sheet-head"><div class="sheet-title" style="margin:0">Search</div><div class="spacer"></div><button class="ghost" data-a="closeSheet">Done</button></div>
    <div class="search">${I.search}<input class="input" type="search" data-input="globalSearch" placeholder="Tasks, notes, habits, bills…" autocapitalize="off"></div>
    <div id="gs" style="margin-top:12px;min-height:240px"><div class="muted">Type at least two letters.</div></div>`, { onMount: el => setTimeout(() => $('input', el).focus(), 350) });
}
function searchResults(q) {
  q = q.toLowerCase().trim(); if (q.length < 2) return '<div class="muted">Type at least two letters.</div>';
  const hit = v => String(v || '').toLowerCase().includes(q), rows = [];
  S.tasks.filter(t => hit(t.text) || hit(t.tag)).sort((a, b) => a.done - b.done).slice(0, 8).forEach(t => rows.push(['editTask', t.id, t.done ? '☑️' : '✅', t.text, t.done ? 'Done' : (dueLabel(t.due) || { t: 'Task' }).t]));
  S.notes.filter(n => hit(n.title) || hit(n.body)).slice(0, 6).forEach(n => rows.push(['openNote', n.id, '📝', n.title || n.body.slice(0, 40), 'Note']));
  S.habits.filter(h => hit(h.name)).forEach(h => rows.push(['habitDetail', h.id, h.emoji, h.name, 'Habit']));
  (S.bills || []).filter(b => hit(b.name)).forEach(b => rows.push(['editBill', b.id, b.emoji || '🧾', b.name, 'Bill']));
  S.countdowns.filter(c => hit(c.title)).forEach(c => rows.push(['editCountdown', c.id, c.emoji, c.title, 'Countdown']));
  S.links.filter(l => hit(l.title) || hit(l.url)).forEach(l => rows.push(['editLink', l.id, l.emoji || '🔗', l.title, 'Link']));
  return rows.length ? `<div class="list" style="box-shadow:none">${rows.map(([a, id, ic, t, sub]) => `<button class="row" data-a="${a}" data-id="${id}"><span class="ic">${esc(ic)}</span><span class="row-title" style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(t)}</span><span class="v">${esc(sub)}</span></button>`).join('')}</div>` : '<div class="muted">Nothing found.</div>';
}

/* ---------- home layout: sections you can collapse, reorder, and hide cards in ---------- */
const CARD_LABEL = { routine: '🌅 Morning & night routine', weather: '🌤️ Weather', work: '💼 Shifts', week: '🗓️ Calendar', today: '🎯 Today progress', tasks: '✅ Up next', portfolio: '🤖 StockBot portfolio', spotify: '🎧 Spotify', sleep: '😴 Sleep', releases: '🍿 Coming soon', gta: '🎮 Game news', fortnite: '🛒 Fortnite shop', free: '🎁 Free games', stream: '📡 Streaming', trailers: '🎞️ New trailers', apple: '🍎 Apple software & news', sticky: '📌 Sticky note', qr: '🔳 QR maker', wxalert: '⚠️ Severe weather alerts', ufc: '🥊 UFC', movies: '🎬 Movies', tv: '📺 Next episodes', habits: '🔥 Habits', agenda: '📅 Coming up', mood: '🙂 Mood',
  moneySum: '💳 Money summary', pay: '💵 Pay estimate', paychecks: '📅 Next paychecks', budget: '🎯 Budget', monthSpend: '🧾 This month’s spending', spend: '💸 Spending', bills: '🧾 Bills', stocks: '📈 Watchlist', nba: '🏀 Scores (NBA / NFL)', anime: '📺 Anime', links: '🔗 Quick links', tools: '⏱️ Focus & water', countdowns: '⏳ Countdowns' };
const SECTIONS = [['top', '', ['sticky', 'routine', 'wxalert', 'weather']], ['work', 'Work & sleep', ['work', 'sleep', 'week']], ['today', 'Today', ['today', 'tasks', 'habits', 'agenda', 'mood']],
  ['money', 'Money', ['pay', 'paychecks', 'spend', 'budget', 'monthSpend', 'bills', 'stocks', 'portfolio', 'moneySum']], ['fun', 'For fun', ['nba', 'ufc', 'movies', 'trailers', 'stream', 'tv', 'fortnite', 'free', 'anime', 'spotify', 'releases']], ['tools', 'Tools', ['links', 'apple', 'qr', 'tools', 'countdowns']], ['gta', 'Game news', ['gta']]];
// Home's Money tab holds all the money cards; the one-line summary is off by default since the full cards are right there.
const LAYOUT_DEFAULT = () => ({ v: 3, sections: [], hidden: ['moneySum'], collapsed: [] });
function layout() {
  if (S.layout && S.layout.v === 2) { // the Money page moved into home: show its cards, keep everything else you set
    S.layout = { ...S.layout, v: 3, hidden: [...S.layout.hidden.filter(c => !['pay', 'spend', 'bills', 'stocks'].includes(c)), 'moneySum'] }; resnap('layout');
  }
  if (!S.layout || S.layout.v !== 3) { S.layout = LAYOUT_DEFAULT(); resnap('layout'); }
  return S.layout;
}
function sectionOrder() {
  const ids = SECTIONS.map(x => x[0]), saved = (layout().sections || []).filter(id => ids.includes(id));
  return [...saved, ...ids.filter(id => !saved.includes(id))].map(id => SECTIONS.find(x => x[0] === id));
}
function moneySummary() {
  const ws = weekStart(), spent = spendBetween(ws, addDays(new Date(ws), 7).getTime()), wp = S.rate ? weekPay(ws) : null;
  const bill = (S.bills || []).map(b => ({ b, d: billDue(b).days })).sort((x, y) => x.d - y.d)[0], pd = nextPayday();
  if (!wp && !spent && !bill) return '';
  const cell = (label, value, sub = '') => `<div><small>${label}</small><b>${value}</b>${sub ? `<em>${sub}</em>` : ''}</div>`;
  return `<section class="card pressable" id="msum" data-a="tab" data-tab="money" style="cursor:pointer">
    <div class="msum">
      ${wp ? cell('This week', money(wp.gross), `${+wp.h.toFixed(1)}h${pd ? ` · payday ${dayDiff(new Date(), pd) === 0 ? 'today' : 'in ' + dayDiff(new Date(), pd) + 'd'}` : ''}`) : ''}
      ${cell('Spent', money(spent), wp ? (takeHome(wp.gross) - spent >= 0 ? money(takeHome(wp.gross) - spent) + ' left' : 'over') : 'this week')}
      ${bill ? cell('Next bill', esc(bill.b.name), bill.d < 0 ? 'overdue' : bill.d === 0 ? 'today' : `in ${bill.d}d`) : ''}
    </div></section>`;
}
function customizeSheet() {
  const L = layout(), hidden = new Set(L.hidden), order = sectionOrder();
  openSheet(`
    <div class="sheet-head"><div class="sheet-title" style="margin:0">Customize home</div><div class="spacer"></div><button class="ghost" data-a="closeSheet">Done</button></div>
    <p class="muted" style="font-size:13px;margin-bottom:4px">Move whole sections up or down, and switch individual cards on or off. On the home screen, tap a section’s name to fold it away.</p>
    ${order.map(([id, title, cards], i) => `
      <div class="lay-head"><b>${title || 'Top'}</b><span><button class="mv" data-a="secMove" data-id="${id}" data-n="-1" ${i === 0 ? 'disabled' : ''} aria-label="Move section up">↑</button><button class="mv" data-a="secMove" data-id="${id}" data-n="1" ${i === order.length - 1 ? 'disabled' : ''} aria-label="Move section down">↓</button></span></div>
      <div class="list" style="box-shadow:none">${cards.map(c => `<label class="row lay"><span class="row-title" style="${hidden.has(c) ? 'opacity:.45' : ''}">${CARD_LABEL[c]}</span>
        <span class="toggle" style="margin-left:auto"><input type="checkbox" data-change="layToggle" data-id="${c}" ${hidden.has(c) ? '' : 'checked'}><i></i></span></label>`).join('')}</div>`).join('')}
    <div class="btn-row"><button class="btn secondary" data-a="layReset">Reset to default</button></div>`, { onClose: () => setTimeout(() => S.tab === 'home' && render(), 0) });
}

/* ---------- coming up: everything in your calendar that isn't work ---------- */
function agendaCard() {
  const now = Date.now(), seen = new Set(), rows = [], feed = !S.calUrl && CAL.url === calSrc(), day0 = parseKey(dkey()).getTime();
  for (const e of eventOccs(day0, day0 + 45 * 864e5)) if (e.end >= now && !seen.has('mine' + e.id) && seen.add('mine' + e.id)) rows.push({ title: e.title, start: e.start, end: e.end, allDay: e.allDay, icon: e.emoji || '📅', mine: e.id });
  for (const e of feed ? CAL.events || [] : []) {
    if (e.cal === S.workCal || (e.end || e.start) < now) continue;
    const key = (e.title || '').toLowerCase().replace(/[^a-z0-9]/g, '') + dkey(new Date(e.start)); if (seen.has(key)) continue; seen.add(key);
    const t = `${e.title} ${e.cal}`.toLowerCase();
    rows.push({ ...e, icon: /pay\s*day/.test(t) ? '💵' : /birthday|bday/.test(t) ? '🎂' : /holiday/.test(t) ? '🎉' : '📅' });
  }
  if (!rows.length) return '';
  rows.sort((a, b) => a.start - b.start);
  return `<section class="card" id="agenda">${secHead('📅 Coming up', `<button class="link-btn" data-a="openCal">Calendar ›</button>`)}
    <div class="stock-list">${rows.slice(0, 6).map(e => { const n = dayDiff(new Date(), new Date(e.start)); return `<div class="stock" ${e.mine ? `data-a="editEvent" data-id="${e.mine}" style="cursor:pointer"` : ''}>
      <span style="font-size:22px">${esc(e.icon)}</span><div><b style="font-size:15px">${esc(e.title)}</b><small>${new Date(e.start).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}${e.allDay || e.icon === '💵' ? '' : ' · ' + tm(e.start)}</small></div>
      <span class="pill ${n <= 1 ? 'live' : ''}">${n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : `in ${n}d`}</span></div>`; }).join('')}</div>
  </section>`;
}

/* ---------- spending: quick log, compared with what you're earning this week ---------- */
const SPEND_CATS = [['Food', '🍔'], ['Gas', '⛽'], ['Shopping', '🛍️'], ['Fun', '🎮'], ['Bills', '🧾'], ['Other', '💸']];
const catIcon = c => (SPEND_CATS.find(x => x[0] === c) || SPEND_CATS[5])[1];
// Guess a category from what you typed, so most entries need no extra tap.
function guessCat(note) {
  const n = (note || '').toLowerCase();
  if (/food|lunch|dinner|breakfast|coffee|mcdonald|chick|subway|taco|wendy|bojang|cane|crumbl|chipotle|pizza|uber ?eats|doordash|grocer|starbucks|snack|drink/.test(n)) return 'Food';
  if (/gas|fuel|shell|exxon|bp\b|sheetz|wawa|speedway|car ?wash|parking|toll|uber\b|lyft/.test(n)) return 'Gas';
  if (/movie|amc|santikos|steam|game|psn|playstation|xbox|nintendo|twitch|concert|ticket|card|pok[eé]mon|one piece|bowling/.test(n)) return 'Fun';
  if (/amazon|tiktok|target|walmart|shop|clothes|shoes|nike|best ?buy|apple store/.test(n)) return 'Shopping';
  if (/bill|rent|phone|t-?mobile|insurance|subscription|spotify|netflix|hulu|apple ?care|klarna|afterpay|sezzle|affirm|loan/.test(n)) return 'Bills';
  return 'Other';
}
const monthStart = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), 1).getTime();
function budgetCard() {
  const d = new Date(), ms = monthStart(d), me = new Date(d.getFullYear(), d.getMonth() + 1, 1).getTime(), B = S.budgets || {};
  const by = {}; (S.spend || []).filter(x => x.ts >= ms && x.ts < me).forEach(x => { const c = x.cat || guessCat(x.note); by[c] = (by[c] || 0) + (+x.amt || 0); });
  const cats = SPEND_CATS.filter(([c]) => by[c] || B[c]);
  const daysLeft = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() - d.getDate() + 1;
  const total = Object.values(by).reduce((a, b) => a + b, 0), totalB = Object.values(B).reduce((a, b) => a + (+b || 0), 0);
  return `<section class="card" id="budgets">${secHead(`📊 ${d.toLocaleDateString(undefined, { month: 'long' })} budget`, `<button class="link-btn" data-a="editBudgets">${totalB ? 'Edit' : 'Set budgets'}</button>`)}
    ${totalB ? `<div class="shift-meta" style="margin:0 0 12px"><span class="muted">${money(total)} of ${money(totalB)} · ${daysLeft} day${daysLeft === 1 ? '' : 's'} left${totalB > total ? ` · ${money((totalB - total) / daysLeft)}/day to stay on track` : ''}</span></div>` : ''}
    ${cats.length ? `<div class="bud-list">${cats.map(([c, ic]) => { const spent = by[c] || 0, lim = +B[c] || 0, pc = lim ? spent / lim : 0; return `<div class="bud">
      <div class="bud-top"><span>${ic} ${c}</span><span><b>${money(spent)}</b>${lim ? `<span class="muted"> / ${money(lim)}</span>` : ''}</span></div>
      ${lim ? `<div class="progress" style="margin:6px 0 0"><i style="width:${Math.min(100, pc * 100)}%;${pc > 1 ? 'background:var(--danger)' : pc > .85 ? 'background:var(--warn)' : ''}"></i></div>` : ''}</div>`; }).join('')}</div>`
    : `<div class="muted">Log spending and it’s sorted into Food, Gas, Fun and more. Set a monthly limit for each to see how you’re doing.</div>`}
  </section>`;
}
function budgetSheet() {
  const B = S.budgets || {};
  openSheet(`<form data-form="budgets" autocomplete="off">
    <div class="sheet-title">Monthly budgets</div>
    <p class="muted" style="font-size:13px;margin-bottom:6px">Leave a category empty for no limit.</p>
    <div class="list" style="box-shadow:none">${SPEND_CATS.map(([c, ic]) => `<label class="row"><span class="ic">${esc(ic)}</span><span class="row-title">${c}</span>
      <input class="inline num" type="number" inputmode="decimal" min="0" step="1" name="${c}" value="${B[c] || ''}" placeholder="$" style="width:90px"></label>`).join('')}</div>
    <div class="btn-row"><button class="btn">Save budgets</button></div></form>`);
}
const spendBetween = (a, b) => (S.spend || []).filter(x => x.ts >= a && x.ts < b).reduce((t, x) => t + (+x.amt || 0), 0);
function spendCard() {
  const ws = weekStart(), we = addDays(new Date(ws), 7).getTime(), spent = spendBetween(ws, we), earn = S.rate ? takeHome(weekPay(ws).gross) : 0;
  const recent = [...(S.spend || [])].sort((a, b) => b.ts - a.ts).slice(0, 3);
  return `<section class="card" id="spend">${secHead('💸 Spending', `<span class="muted" style="font-size:13px;font-weight:600">this week</span>`)}
    <div class="shift-when" style="margin-bottom:8px"><b style="font-size:28px">${money(spent)}</b>${earn ? `<span class="muted" style="font-size:14px;font-weight:600">${earn - spent >= 0 ? money(earn - spent) + ' left of ' + money(earn) : money(spent - earn) + ' over ' + money(earn)}</span>` : ''}</div>
    ${earn ? `<div class="progress" style="margin:0 0 12px"><i style="width:${Math.min(100, spent / earn * 100)}%;${spent > earn ? 'background:var(--danger)' : ''}"></i></div>` : ''}
    <form class="quick-add" data-form="spend" autocomplete="off">
      <input class="input" name="amt" type="number" inputmode="decimal" min="0" step="0.01" placeholder="$" style="flex:0 0 84px" required>
      <input class="input" name="note" placeholder="What for?" maxlength="30" enterkeyhint="done">
      <button class="add-btn" aria-label="Add expense">${I.plus}</button>
      <input type="hidden" name="cat" value="">
    </form>
    <div class="chips cat-chips" data-group="cat">${SPEND_CATS.map(([c, ic]) => `<button type="button" class="chip" data-a="pickCat" data-v="${c}">${ic} ${c}</button>`).join('')}</div>
    ${recent.length ? `<div class="shift-list">${recent.map(x => `<div class="shift-row" data-a="delSpend" data-id="${x.id}" style="cursor:pointer;grid-template-columns:1fr auto auto"><b>${catIcon(x.cat || guessCat(x.note))} ${esc(x.note || 'Expense')}</b><span class="muted" style="font-size:13px">${ago(x.ts)}</span><span>$${(+x.amt).toFixed(2)}</span></div>`).join('')}</div>` : ''}
  </section>`;
}

/* ---------- weekly review ---------- */
function weeklyReview() {
  const stats = off => {
    const a = addDays(new Date(weekStart()), off * 7).getTime(), b = addDays(new Date(a), 7).getTime(), days = Array.from({ length: 7 }, (_, i) => dkey(addDays(new Date(a), i)));
    const past = days.filter(k => k <= dkey());
    const hab = S.habits.length && past.length ? past.reduce((t, k) => t + S.habits.filter(h => hDone(h, k)).length, 0) / (S.habits.length * past.length) : 0;
    const moods = days.map(k => S.moods[k]).filter(Boolean), wp = weekPay(a);
    return { a, b, days, tasks: S.tasks.filter(t => t.done && days.includes(t.doneAt)).length, hab, focus: days.reduce((t, k) => t + (S.focus.sessions[k] || 0), 0),
      hours: wp.h, gross: wp.gross, spent: spendBetween(a, b), mood: moods.length ? moods.reduce((x, y) => x + y, 0) / moods.length : 0 };
  };
  const cur = stats(0), prev = stats(-1), fmt = t => new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  const delta = (x, y, unit = '') => !y && !x ? '' : `<em class="${x >= y ? 'up' : 'down'}">${x >= y ? '▲' : '▼'} ${Math.abs(+(x - y).toFixed(1))}${unit} vs last week</em>`;
  const tile = (label, value, d = '') => `<div class="stat rv"><small>${label}</small><b>${value}</b>${d}</div>`;
  const best = [...S.habits].map(h => ({ h, n: cur.days.filter(k => hDone(h, k)).length })).sort((x, y) => y.n - x.n)[0];
  openSheet(`
    <div class="sheet-head"><div><div class="sheet-title" style="margin:0">Weekly review</div><div class="muted" style="font-size:13px">${fmt(cur.a)} – ${fmt(cur.b - 864e5)} so far</div></div><div class="spacer"></div><button class="ghost" data-a="closeSheet">Done</button></div>
    <div class="stat-grid" style="grid-template-columns:1fr 1fr">
      ${tile('Tasks done', cur.tasks, delta(cur.tasks, prev.tasks))}
      ${tile('Habits kept', Math.round(cur.hab * 100) + '%', delta(Math.round(cur.hab * 100), Math.round(prev.hab * 100), '%'))}
      ${tile('Hours scheduled', +cur.hours.toFixed(1) + 'h', delta(cur.hours, prev.hours, 'h'))}
      ${S.rate ? tile('Pay (est.)', money(cur.gross), delta(Math.round(cur.gross), Math.round(prev.gross))) : ''}
      ${tile('Spent', money(cur.spent), cur.spent || prev.spent ? `<em>${money(prev.spent)} last week</em>` : '')}
      ${tile('Focus sessions', cur.focus, delta(cur.focus, prev.focus))}
      ${tile('Mood', cur.mood ? MOODS[Math.round(cur.mood) - 1][0] + ' ' + MOODS[Math.round(cur.mood) - 1][1] : '—')}
      ${best && best.n ? tile('Best habit', `${best.h.emoji} ${best.n}/7`, `<em>${esc(best.h.name)}</em>`) : ''}
    </div>
    <label class="label">Habits each day</label>
    <div class="rv-days">${cur.days.map(k => { const n = S.habits.filter(h => hDone(h, k)).length, pc = S.habits.length ? n / S.habits.length : 0; return `<div><div class="rv-bar"><i style="height:${Math.round(pc * 100)}%"></i></div><small>${parseKey(k).toLocaleDateString(undefined, { weekday: 'narrow' })}</small></div>`; }).join('')}</div>`);
}

function moodCard() {
  const t = dkey(), cur = S.moods[t];
  const days = Array.from({ length: 14 }, (_, i) => dkey(addDays(new Date(), i - 13)));
  const logged = days.filter(k => S.moods[k]);
  const avg = logged.length ? logged.reduce((a, k) => a + S.moods[k], 0) / logged.length : 0;
  return `<section class="card">
    ${secHead(cur ? `Feeling ${MOODS[cur - 1][1].toLowerCase()} today` : 'How are you feeling?', logged.length > 2 ? `<span class="muted" style="font-size:13px;font-weight:600">2-wk avg ${MOODS[Math.round(avg) - 1][0]}</span>` : '')}
    <div class="moods ${cur ? 'has' : ''}">${MOODS.map(([e, l], i) => `<button class="mood ${cur === i + 1 ? 'on' : ''}" data-a="setMood" data-v="${i + 1}" aria-label="${l}">${e}</button>`).join('')}</div>
    ${logged.length ? `<div class="mood-strip">${days.map(k => `<span class="${k === t ? 't' : ''}" title="${k}">${S.moods[k] ? MOODS[S.moods[k] - 1][0] : ''}</span>`).join('')}</div>` : ''}
  </section>`;
}

function viewTasks() {
  const t = dkey(), f = S.taskFilter, used = (S.tags || []).filter(g => S.tasks.some(x => x.tag === g));
  if (S.tagFilter && !used.includes(S.tagFilter)) S.tagFilter = '';
  const pool = S.tagFilter ? S.tasks.filter(x => x.tag === S.tagFilter) : S.tasks;
  const open = pool.filter(x => !x.done).sort(taskSort);
  let body = '';
  const group = (label, list, cls = '') => list.length ? `<div class="group-label ${cls}">${label}</div><section class="card" style="padding:4px 16px"><div class="task-list">${list.map(taskRow).join('')}</div></section>` : '';
  if (f === 'today') {
    const over = open.filter(x => x.due && x.due < t), today = open.filter(x => x.due === t);
    const doneToday = pool.filter(x => x.done && x.doneAt === t);
    body = group('Overdue', over, 'over') + group('Today', today) + group('Completed', doneToday);
    if (!over.length && !today.length) body = `<div class="empty card"><div class="big">🌤️</div><b>Nothing due today</b>Add something above, or enjoy the free time.</div>` + group('Completed', doneToday);
  } else if (f === 'upcoming') {
    const up = open.filter(x => x.due && x.due > t);
    const byDay = {}; up.forEach(x => (byDay[x.due] ||= []).push(x));
    body = Object.keys(byDay).sort().map(k => group(dueLabel(k).t + (dayDiff(new Date(), parseKey(k)) < 7 ? ` · ${fmtDate(k)}` : ''), byDay[k])).join('')
      || `<div class="empty card"><div class="big">📅</div><b>Nothing scheduled</b>Tasks with a future date show up here.</div>`;
  } else if (f === 'all') {
    body = group('Scheduled', open.filter(x => x.due)) + group('Someday', open.filter(x => !x.due));
    if (!open.length) body = `<div class="empty card"><div class="big">🗂️</div><b>No open tasks</b>Your list is empty.</div>`;
  } else {
    const done = pool.filter(x => x.done).sort((a, b) => (b.doneTs || 0) - (a.doneTs || 0));
    body = done.length ? group(`${done.length} completed`, done) + `<button class="btn danger" data-a="clearDone" style="margin-top:8px">Clear completed</button>`
      : `<div class="empty card"><div class="big">🏁</div><b>Nothing completed yet</b>Checked-off tasks land here.</div>`;
  }
  return `
  <header class="page-head"><h1>Tasks</h1>${open.length ? `<span class="count-pill">${open.length}</span>` : ''}</header>
  <form class="quick-add" data-form="quickTask" autocomplete="off">
    <input class="input" id="qt" name="text" placeholder="Add a task… try “essay tmr #school !”" enterkeyhint="done">
    <button class="add-btn" aria-label="Add task">${I.plus}</button>
  </form>
  <div class="seg">${[['today', 'Today'], ['upcoming', 'Upcoming'], ['all', 'All'], ['done', 'Done']].map(([k, l]) => `<button class="${f === k ? 'on' : ''}" data-a="taskFilter" data-f="${k}">${l}</button>`).join('')}</div>
  ${used.length ? `<div class="chip-row tagbar">${['', ...used].map(g => `<button class="habit-chip ${(S.tagFilter || '') === g ? 'on' : ''}" data-a="tagFilter" data-v="${esc(g)}">${g ? esc(g) : 'All'}<small>${S.tasks.filter(x => !x.done && (!g || x.tag === g)).length}</small></button>`).join('')}</div>` : ''}
  <div>${body}</div>`;
}

function viewHabits() {
  const t = new Date(), tk = dkey();
  const week = Array.from({ length: 7 }, (_, i) => addDays(t, i - 6));
  const dueT = dueHabits(tk), nDone = dueT.filter(hOk).length;
  let wk = 0, wkOf = 0; S.habits.forEach(h => week.forEach(d => { const k = dkey(d); if (hDone(h, k)) { wk++; wkOf++; } else if (hDue(h, k) && !hSkip(h, k) && k !== tk) wkOf++; }));
  const wkPct = wkOf ? Math.round(wk / wkOf * 100) : 0;
  const card = h => {
    const s = streak(h), tg = hTarget(h), c = hCount(h, tk), done = c >= tg;
    return `<section class="card habit ${done ? 'is-done' : ''}">
      <div class="habit-top">
        <button class="habit-emoji" data-a="habitDetail" data-id="${h.id}" aria-label="Details">${esc(h.emoji)}</button>
        <div class="habit-info" data-a="habitDetail" data-id="${h.id}"><div class="habit-name">${esc(h.name)}</div>
          <div class="habit-sub">${isWeekly(h) ? `<b class="wk-goal ${weekMet(h) ? 'met' : ''}">${weekDone(h)}/${weekGoal(h)} this week</b> ` : ''}${[s ? `🔥 ${s} ${isWeekly(h) ? 'wk' : 'day'}${s === 1 ? '' : 's'}` : '', strength(h) ? `💪 ${strength(h)}%` : '', h.remind ? `🔔 ${tm(atTime(tk, h.remind))}` : ''].filter(Boolean).join(' · ') || (isWeekly(h) ? '' : 'Not started yet')}</div></div>
        <button class="habit-go ${done ? 'on' : ''}" data-a="toggleHabit" data-id="${h.id}" data-day="${tk}" aria-label="${done ? 'Undo' : 'Mark done'}">${done ? I.check : tg > 1 ? `<b>${c}/${tg}</b>` : I.check}</button>
      </div>
      <div class="week">${week.map(d => { const k = dkey(d), today = k === tk, part = hCount(h, k) > 0 && !hDone(h, k); return `<div class="wd ${today ? 'is-today' : ''}">${today ? 'Today' : d.toLocaleDateString(undefined, { weekday: 'narrow' })}
        <button class="${hDone(h, k) ? 'on' : part ? 'part' : ''}" data-a="toggleHabit" data-id="${h.id}" data-day="${k}" aria-label="${k}">${I.check}</button></div>`; }).join('')}</div>
    </section>`;
  };
  const todo = (a, b) => hOk(a) - hOk(b) || (a.remind || '99').localeCompare(b.remind || '99');
  const group = (label, list) => list.length ? `<div class="group-label">${label} <span class="muted" style="font-weight:600">· ${list.filter(hOk).length}/${list.length}</span></div>${[...list].sort(todo).map(card).join('')}` : '';
  const daily = dueT.filter(h => !isWeekly(h)), notToday = S.habits.filter(h => !dueT.includes(h));
  const groups = Object.entries(WHEN).map(([k, [label, icon]]) => group(`${icon} ${label}`, daily.filter(h => (h.when || 'any') === k))
      + (ROUT[k] && daily.some(h => (h.when || 'any') === k && !hDone(h, tk)) ? `<button class="chip rt-mini" data-a="routineAll" data-w="${k}">✓ Mark all ${label.toLowerCase()} done</button>` : '')).join('')
    + group('📆 Weekly goals', dueT.filter(isWeekly))
    + (notToday.length ? `<div class="group-label">😌 Not today</div><div class="chip-row" style="margin-top:0">${notToday.map(h => `<button class="habit-chip" data-a="habitDetail" data-id="${h.id}"><span>${esc(h.emoji)}</span>${esc(h.name)}<small>${hSkip(h, tk) ? 'skipped' : HDAYS[h.days || ''].toLowerCase()}</small></button>`).join('')}</div>` : '');
  const have = new Set(S.habits.map(h => h.name.toLowerCase()));
  const ideas = HABIT_IDEAS.map((x, i) => [x, i]).filter(([x]) => !have.has(x[1].toLowerCase()));
  return `
  <header class="page-head"><h1>Habits</h1><div class="spacer"></div><button class="icon-btn on" data-a="addHabit" aria-label="New habit">${I.plus}</button></header>
  ${S.habits.length ? `<section class="card"><div class="today">
    <div class="ring-wrap">${ring(dueT.length ? nDone / dueT.length : 1, 72, 8)}<div class="ring-label"><div style="font-size:16px">${nDone}/${dueT.length}</div></div></div>
    <div class="today-stats"><div class="ts">${nDone === dueT.length ? 'All done today 🎉' : 'Left today'}<b>${nDone === dueT.length ? '' : dueT.length - nDone}</b></div><div class="ts">Last 7 days<b>${wkPct}%</b></div><div class="ts">Longest streak<b>${Math.max(0, ...S.habits.map(streak))} 🔥</b></div></div>
  </div></section>` : `<div class="empty card"><div class="big">🌱</div><b>No habits yet</b>Pick a few below or tap + to make your own.</div>`}
  ${groups}
  ${ideas.length ? `<div class="group-label">✨ Quick add</div>
  <div class="chip-row" style="margin-top:0">${ideas.map(([x, i]) => `<button class="habit-chip idea" data-a="addIdea" data-i="${i}"><span>${x[0]}</span>${x[1]}</button>`).join('')}</div>` : ''}`;
}

let noteQuery = '';
function notesList() {
  const q = noteQuery.toLowerCase().trim();
  const list = S.notes.filter(n => !q || (n.title + ' ' + n.body).toLowerCase().includes(q))
    .sort((a, b) => (b.pinned - a.pinned) || b.updated - a.updated);
  if (!list.length) return `<div class="empty card"><div class="big">📝</div><b>${q ? 'No matches' : 'No notes yet'}</b>${q ? 'Try another search.' : 'Tap + to jot something down.'}</div>`;
  return `<div class="notes-grid">${list.map(n => `<button class="note-card pressable" data-a="openNote" data-id="${n.id}">
    ${n.title ? `<h4>${esc(n.title)}</h4>` : ''}<p>${esc(n.body.slice(0, 280)) || '<i>Empty</i>'}</p>
    <div class="when">${n.pinned ? I.pin : ''}${ago(n.updated)}</div></button>`).join('')}</div>`;
}
function ago(ts) {
  const s = (Date.now() - ts) / 1000;
  if (s < 60) return 'Just now'; if (s < 3600) return `${Math.floor(s / 60)}m ago`; if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 604800) return `${Math.floor(s / 86400)}d ago`;
  return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
function viewNotes() {
  return `
  <header class="page-head"><h1>Notes</h1>${S.notes.length ? `<span class="count-pill">${S.notes.length}</span>` : ''}<div class="spacer"></div><button class="icon-btn on" data-a="openNote" aria-label="New note">${I.plus}</button></header>
  ${S.notes.length ? `<div class="search">${I.search}<input class="input" type="search" data-input="noteSearch" value="${esc(noteQuery)}" placeholder="Search notes"></div>` : ''}
  <div id="notes-list">${notesList()}</div>`;
}

function viewSettings() {
  const row = (ic, title, right, a = '', attrs = '') => `<${a ? 'button' : 'div'} class="row" ${a ? `data-a="${a}"` : ''} ${attrs}><span class="ic">${esc(ic)}</span><span class="row-title">${title}</span>${right}</${a ? 'button' : 'div'}>`;
  return `
  <header class="page-head"><button class="icon-btn" data-a="tab" data-tab="home" aria-label="Back" style="transform:scaleX(-1)">${I.chev}</button><h1>Settings</h1></header>

  <div class="settings-label">Account</div>
  <div class="list">
    ${SY.account ? `
      ${row('👤', esc(SY.account.name || 'Signed in'), `<span class="v">${['google', 'github'].filter(k => SY.account[k]).map(k => AUTH_ICONS[k]).join(' ')}</span>`)}
      ${!SY.account.google ? `<button class="row" data-a="googleSignIn"><span class="ic">${AUTH_ICONS.google}</span><span class="row-title">Also sign in with Google</span><span class="v">${I.chev}</span></button>` : ''}
      ${!SY.account.github ? `<button class="row" data-a="githubSignIn"><span class="ic">${AUTH_ICONS.github}</span><span class="row-title">Also sign in with GitHub</span><span class="v">${I.chev}</span></button>` : ''}
      ${row('🚪', '<span style="color:var(--danger)">Sign out on this device</span>', '', 'signOut')}`
    : `
      <div class="pad muted" style="font-size:14px">Sign in to back up your Dash and get it on every device, without codes.</div>
      <div class="pad auth-btns" style="padding-top:0">
        <button class="auth-btn" data-a="googleSignIn">${AUTH_ICONS.google}Continue with Google</button>
        <button class="auth-btn" data-a="githubSignIn">${AUTH_ICONS.github}Continue with GitHub</button>
      </div>`}
  </div>

  <div class="settings-label">Cloud sync</div>
  <div class="list">
    ${SY.vault ? `
      ${row('☁️', 'Status', `<span class="v"><span class="sync-dot inline" data-sync-dot="${syncStatus}"></span><span id="sync-text">${syncLabel()}</span></span>`)}
      ${row('🔄', 'Sync now', `<span class="v">${I.chev}</span>`, 'syncNow')}
      ${row('📲', 'Add another device', `<span class="v">Share code${I.chev}</span>`, 'shareCode')}
      ${row('🔌', '<span style="color:var(--danger)">Turn off on this device</span>', '', 'disableSync')}`
    : `
      <div class="pad muted" style="font-size:14px">Prefer no account? Sync with a private code instead.</div>
      <div class="pad" style="padding-top:0"><button class="btn" data-a="enableSync">Turn on cloud sync</button></div>
      <form class="pad quick-add" data-form="joinSync" style="padding-top:0" autocomplete="off">
        <input class="input" name="code" placeholder="Have a code? Paste it here" autocapitalize="off" autocorrect="off" spellcheck="false">
        <button class="add-btn" aria-label="Join">${I.chev}</button>
      </form>`}
  </div>

  <div class="settings-label">Profile</div>
  <div class="list">${row('👋', 'Your name', `<input class="inline" data-change="name" value="${esc(S.name)}" placeholder="Optional" autocomplete="given-name">`)}</div>

  <div class="settings-label">Appearance</div>
  <div class="list">
    <div class="pad"><div class="seg">${[['auto', 'Auto'], ['dark', 'Dark'], ['light', 'Light']].map(([k, l]) => `<button class="${S.theme === k ? 'on' : ''}" data-a="setTheme" data-v="${k}">${l}</button>`).join('')}</div></div>
    <div class="swatches" style="padding-top:0">${Object.entries(ACCENTS).map(([k, c]) => `<button class="swatch ${S.accent === k ? 'on' : ''}" style="background:${c};color:${c}" data-a="setAccent" data-v="${k}" aria-label="${k}"></button>`).join('')}</div>
  </div>

  <div class="settings-label">Notifications</div>
  <div class="list">
    ${pushHere() && S.notify.on ? `
      ${row('🔔', 'On for this device', `<span class="v">${buildReminders().length} coming up</span>`)}
      ${[['brief', '🌅', 'Morning brief'], ['work', '💼', 'Work: leave-by and night before'], ['habits', '🔥', 'Habit reminders'], ['tasks', '✅', 'Tasks due'], ['bills', '🧾', 'Bills due tomorrow'], ['bed', '😴', 'Bedtime (30 min before)']].map(([k, ic, l]) =>
        row(ic, l, `<span class="toggle" style="margin-left:auto"><input type="checkbox" data-change="ntf" data-k="${k}" ${S.notify[k] ? 'checked' : ''}><i></i></span>`)).join('')}
      ${row('⏰', 'Morning brief at', `<input class="inline" type="time" data-change="ntfTime" data-k="morning" value="${esc(S.notify.morning)}" style="width:auto">`)}
      ${row('🌙', 'Evening check-in at', `<input class="inline" type="time" data-change="ntfTime" data-k="evening" value="${esc(S.notify.evening)}" style="width:auto">`)}
      ${row('🚗', 'Warn me before leaving (min)', `<input class="inline num" type="number" inputmode="numeric" min="0" max="120" data-change="ntfLead" value="${S.notify.lead}">`)}
      ${row('📨', 'Send a test', `<span class="v">${I.chev}</span>`, 'pushTest')}
      ${row('🔕', '<span style="color:var(--danger)">Turn off on this device</span>', '', 'pushOff')}
      <div class="pad muted" style="font-size:13px">Give any habit its own reminder time by editing the habit.</div>`
    : `
      <div class="pad muted" style="font-size:14px">Get reminders on your phone: when to leave for work, your shift tomorrow, medicine and other habits, tasks and bills due.</div>
      <div class="pad" style="padding-top:0"><button class="btn" data-a="pushOn">Turn on notifications</button></div>
      ${isIOS() && !isStandalone() ? `<div class="pad muted" style="font-size:13px;padding-top:0">On iPhone this only works from the Dash icon on your Home Screen, not in Safari.</div>` : ''}`}
  </div>

  <div class="settings-label">Home screen</div>
  <div class="list">
    ${row('⚙️', 'Customize home', `<span class="v">Hide or reorder cards${I.chev}</span>`, 'customizeHome')}
    ${row('📊', 'Weekly review', `<span class="v">${I.chev}</span>`, 'weeklyReview')}
  </div>

  <div class="settings-label">Home widgets</div>
  <div class="list">
    ${row('🏀', 'NBA scores', `<span class="toggle" style="margin-left:auto"><input type="checkbox" data-change="wNba" ${S.widgets.nba ? 'checked' : ''}><i></i></span>`)}
    ${row('⭐', 'My team', `<select class="inline-select" data-change="team"><option value="">None</option>${NBA_TEAMS.map(t => `<option ${S.team === t ? 'selected' : ''}>${t}</option>`).join('')}</select>`)}
    ${row('📺', 'Anime airing today', `<span class="toggle" style="margin-left:auto"><input type="checkbox" data-change="wAnime" ${S.widgets.anime ? 'checked' : ''}><i></i></span>`)}
    ${row('🤖', 'StockBot portfolio', `<span class="toggle" style="margin-left:auto"><input type="checkbox" data-change="wPortfolio" ${S.widgets.portfolio ? 'checked' : ''}><i></i></span>`)}
    ${row('📈', 'Stocks', `<input class="inline" data-change="stocks" value="${esc(S.stocks || '')}" placeholder="SPY, AAPL" autocapitalize="characters" autocorrect="off" spellcheck="false">`)}
  </div>

  <div class="settings-label">Spotify</div>
  <div class="list">
    ${SPT.rt ? `${row('🎧', 'Now playing on home', `<span class="toggle" style="margin-left:auto"><input type="checkbox" data-change="wSpotify" ${spOn() ? 'checked' : ''}><i></i></span>`)}
      ${row('🔌', '<span style="color:var(--danger)">Disconnect Spotify</span>', '', 'spDisconnect')}` : `
      <div class="pad muted" style="font-size:14px">One time: at developer.spotify.com, open your app (or create one with Web API checked), add the redirect URI below, save, then paste the Client ID here.</div>
      ${row('↩️', 'Redirect URI', `<span class="v" style="font-size:13px">${esc(spRedirect())}</span>`, 'copyVal', `data-v="${esc(spRedirect())}"`)}
      ${row('🔑', 'Client ID', `<input class="inline" data-change="spotifyId" value="${esc(S.spotifyId || '')}" placeholder="Paste it here" autocapitalize="off" autocorrect="off" spellcheck="false">`)}
      <div class="pad"><button class="btn" data-a="spConnect">Connect Spotify</button></div>`}
  </div>

  <div class="settings-label">Work schedule</div>
  <div class="list">
    ${row('💼', 'Status', `<span class="v">${S.calUrl ? (CAL.error ? 'Link not working' : `${(CAL.events || []).length} upcoming`) : !SY.vault ? 'Not set up yet' : CAL.at ? `${(CAL.events || []).length} shifts · sent ${ago(CAL.at).toLowerCase()}` : 'Waiting for your iPhone'}</span>`)}
    <a class="row" href="${SB_URL}/functions/v1/dash-shortcut" target="_blank" rel="noopener"><span class="ic">1️⃣</span><span class="row-title">Add the shortcut</span><span class="v">One time${I.chev}</span></a>
    ${row('2️⃣', 'Update shifts', `<span class="v">${I.chev}</span>`, 'updateShifts')}
    ${!S.calUrl && shiftCals().length > 1 ? `<div class="pad"><div class="muted" style="font-size:13px;margin-bottom:8px">Calendar with your shifts</div><div class="chips">${shiftCals().map(c => `<button class="chip ${S.workCal === c ? 'on' : ''}" data-a="setWorkCal" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div></div>` : ''}
    <div class="pad muted" style="font-size:13px">Tap 1 on your iPhone, tap <b>Download</b>, then open the downloaded file and tap <b>Add Shortcut</b>. After that, tap 2 whenever you want fresh shifts. The first run asks to allow Calendar access.</div>
    <div class="pad muted" style="font-size:13px"><b>Schedule in UKG Pro?</b> First send it to your iPhone calendar: in the UKG app open <b>Main Menu → Edit Profile → Sync My Schedule</b>, tick <b>Shifts</b>, tap <b>Save</b>, then <b>Subscribe</b> and pick <b>Apple Calendar</b>. A calendar called “ESS Schedule” appears; then tap 2 above. Dash picks that calendar and joins split shifts and breaks into one shift. If your UKG doesn’t show Sync My Schedule (some employers turn it off), tap 📷 Update on the work card and pick screenshots of your UKG schedule instead.</div>
    <div class="pad" style="padding-bottom:8px"><input class="input" data-change="calUrl" value="${esc(S.calUrl || '')}" placeholder="Or paste a public calendar link" inputmode="url" autocapitalize="off" autocorrect="off" spellcheck="false"></div>
    <div class="pad muted" style="font-size:13px;padding-top:0">Only for normal calendar feeds (school, Google, iCloud). Leave empty to use the shortcut.</div>
  </div>

  <div class="settings-label">Work & pay</div>
  <div class="list">
    ${row('🪪', 'Job title', `<input class="inline" data-change="job" value="${esc(S.job || '')}" placeholder="Optional" maxlength="30">`)}
    ${row('💵', 'Hourly pay ($)', `<input class="inline num" type="number" inputmode="decimal" min="0" step="0.01" data-change="rate" value="${S.rate || ''}" placeholder="0">`)}
    ${row('🥪', 'Unpaid break (min)', `<input class="inline num" type="number" inputmode="numeric" min="0" max="120" data-change="unpaidBreak" value="${S.unpaidBreak || ''}" placeholder="0">`)}
    ${row('🏛️', 'Taxes withheld (%)', `<input class="inline num" type="number" inputmode="decimal" min="0" max="60" data-change="taxPct" value="${S.taxPct || ''}" placeholder="0">`)}
    ${row('📆', 'A payday', `<input class="inline" type="date" data-change="payday" value="${esc(S.payday || S.paydaySeen || '')}" style="width:auto">`)}
    ${row('🎯', 'Arrive early (min)', `<input class="inline num" type="number" inputmode="numeric" min="0" max="60" data-change="early" value="${S.early || ''}" placeholder="0">`)}
    ${row('🧭', 'Work address', `<input class="inline" data-change="workAddr" value="${esc(S.workAddr || '')}" placeholder="For directions" maxlength="80" style="width:170px">`)}
    <div class="pad muted" style="font-size:13px;padding:10px 16px 2px">Places you leave from</div>
    ${allPlaces().map(x => row(x.icon, esc(x.name) + (x.lat != null ? ' <span class="muted" style="font-weight:400">· pinned</span>' : ''), `<span class="muted">${x.mins ? x.mins + ' min' : 'Set drive time'}</span>${I.chev}`, 'editPlace', `data-id="${x.id}"`)).join('')}
    ${row('➕', '<span class="accent">Add a place</span>', '', 'addPlace')}
    <div class="pad" style="padding-bottom:6px"><div class="muted" style="font-size:13px;margin-bottom:8px">Before-work checklist (comma separated)</div><input class="input" data-change="kit" value="${esc(S.kit || '')}" placeholder="Badge, Water bottle, Lunch"></div>
    <div class="pad muted" style="font-size:13px;padding-top:4px">Pay weeks run Sunday to Saturday, with time and a half past 40 hours. Unpaid break comes off shifts of 6 hours or more. Pick any one payday and Dash counts every two weeks from it. Set “Taxes withheld” from a real pay stub to see take-home.</div>
  </div>

  <div class="settings-label">Bills</div>
  <div class="list">
    ${(S.bills || []).map(b => row(b.emoji || '🧾', esc(b.name), `<span class="v">${b.amount ? '$' + esc(b.amount) + ' · ' : ''}day ${b.day}${I.chev}</span>`, 'editBill', `data-id="${b.id}"`)).join('')}
    ${row('➕', '<span class="accent">Add a bill or subscription</span>', '', 'addBill')}
  </div>

  <div class="settings-label">Weather</div>
  <div class="list">
    ${row('📍', 'Location', `<span class="v">${S.location ? esc(S.location.name) : 'Not set'}</span>`)}
    ${row('🛰️', 'Use my current location', `<span class="v">${I.chev}</span>`, 'useLocation')}
    <div class="pad" style="padding-bottom:8px"><div class="search">${I.search}<input class="input" type="search" data-input="city" placeholder="Search a city"></div></div>
    <div class="city-results" id="city-results"></div>
    <div class="pad"><div class="seg">${[['F', '°F · mph'], ['C', '°C · km/h']].map(([k, l]) => `<button class="${S.units === k ? 'on' : ''}" data-a="setUnits" data-v="${k}">${l}</button>`).join('')}</div></div>
  </div>

  <div class="settings-label">Focus & water</div>
  <div class="list">
    ${row('🎯', 'Focus minutes', `<input class="inline num" type="number" inputmode="numeric" min="1" max="180" data-change="focusMin" value="${S.focus.focusMin}">`)}
    ${row('☕', 'Break minutes', `<input class="inline num" type="number" inputmode="numeric" min="1" max="60" data-change="breakMin" value="${S.focus.breakMin}">`)}
    ${row('💧', 'Daily water goal', `<input class="inline num" type="number" inputmode="numeric" min="1" max="20" data-change="waterGoal" value="${S.waterGoal}">`)}
  </div>

  <div class="settings-label">Quick links</div>
  <div class="list">
    ${S.links.map(l => row(l.emoji || '🔗', esc(l.title), `<span class="v">${esc(l.url.replace(/^https?:\/\/(www\.)?/, '').slice(0, 22))}${I.chev}</span>`, 'editLink', `data-id="${l.id}"`)).join('')}
    ${row('➕', '<span class="accent">Add link</span>', '', 'addLink')}
  </div>

  <div class="settings-label">Countdowns</div>
  <div class="list">
    ${S.countdowns.map(c => row(c.emoji, esc(c.title), `<span class="v">${fmtDate(nextDate(c))}${I.chev}</span>`, 'editCountdown', `data-id="${c.id}"`)).join('')}
    ${row('➕', '<span class="accent">Add countdown</span>', '', 'addCountdown')}
  </div>

  <div class="settings-label">Your data</div>
  <div class="list">
    ${row('📤', 'Export backup', `<span class="v">${I.chev}</span>`, 'exportData')}
    ${row('📥', 'Import backup', `<span class="v">${I.chev}</span>`, 'importData')}
    ${row('🗑️', '<span style="color:var(--danger)">Erase everything</span>', '', 'resetAll')}
  </div>
  <p class="foot">Dash · everything is stored only on this device.<br>Export a backup now and then.</p>
  <input type="file" id="import-file" accept="application/json,.json" hidden>`;
}

/* =========================================================
   RENDER / NAV
   ========================================================= */
const VIEWS = { home: viewHome, tasks: viewTasks, habits: viewHabits, notes: viewNotes, settings: viewSettings };
const SET_ICON = { 'Notifications': '🔔', 'Account': '👤', 'Cloud sync': '☁️', 'Profile': '👋', 'Appearance': '🎨', 'Home screen': '🏠', 'Home widgets': '🧩', 'Spotify': '🎧', 'Work schedule': '💼', 'Work & pay': '💵',
  'Bills': '🧾', 'Weather': '🌤️', 'Focus & water': '⏱️', 'Quick links': '🔗', 'Countdowns': '⏳', 'Your data': '📦' };
const setOpen = new Set();
// Settings is a menu: each group's heading opens and closes its list.
function tidySettings(root) {
  $$('.settings-label', root).forEach(el => {
    const name = el.textContent.trim();
    el.dataset.a = 'setToggle'; el.dataset.name = name; el.setAttribute('role', 'button');
    el.innerHTML = `<span class="ic">${SET_ICON[name] || '⚙️'}</span><span>${esc(name)}</span>${I.chev}`;
    el.classList.toggle('shut', !setOpen.has(name));
  });
  // Group the menu like iOS Settings: a small caption, then related rows joined in one rounded block.
  const pairs = new Map(); let anchor = null;
  $$('.settings-label', root).forEach(el => { const list = el.nextElementSibling; if (!anchor) { anchor = document.createComment('groups'); el.before(anchor); } pairs.set(el.dataset.name, [el, list && list.classList.contains('list') ? list : null]); });
  if (!anchor) return;
  const known = new Set(SET_GROUPS.flatMap(g => g[1])), extra = [...pairs.keys()].filter(n => !known.has(n));
  const frag = document.createDocumentFragment();
  for (const [title, names] of [...SET_GROUPS, ['More', extra]]) {
    const have = names.filter(n => pairs.has(n)); if (!have.length) continue;
    const cap = document.createElement('div'); cap.className = 'set-group'; cap.textContent = title; frag.append(cap);
    have.forEach((n, i) => { const [el, list] = pairs.get(n); el.dataset.pos = have.length === 1 ? 'only' : i === 0 ? 'first' : i === have.length - 1 ? 'last' : 'mid'; frag.append(el); if (list) frag.append(list); });
  }
  anchor.replaceWith(frag);
}
const SET_GROUPS = [['You', ['Account', 'Cloud sync', 'Profile']], ['App', ['Appearance', 'Notifications', 'Home screen', 'Home widgets']],
  ['Work & money', ['Work schedule', 'Work & pay', 'Bills']], ['Cards', ['Spotify', 'Weather', 'Focus & water', 'Quick links', 'Countdowns']], ['Data', ['Your data']]];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
function render(animate = false) {
  if (animate === 'tab' && document.startViewTransition && !calm.matches && !render.vt) {
    render.vt = true;
    return document.startViewTransition(() => { render.vt = false; draw(true, true); }).finished.catch(() => { }).finally(() => { render.vt = false; });
  }
  draw(animate, false);
}
function draw(animate, vt) {
  const v = $('#view');
  const y = scrollY;
  v.innerHTML = (VIEWS[S.tab] || viewHome)();
  if (S.tab === 'settings') tidySettings(v);
  v.querySelectorAll('.toggle input[type=checkbox]').forEach(i => i.setAttribute('switch', ''));
  if (S.tab === 'home') ringsDrawn = true;
  if (animate) { v.classList.remove('enter'); if (!vt) { void v.offsetWidth; v.classList.add('enter'); } scrollTo(0, 0); }
  else scrollTo(0, y);
  renderTabs(); loadWidgets(); setBadge(); navTitle();
}
// The number on the home-screen icon: tasks due today or overdue (iOS 16.4+, needs notifications allowed).
function setBadge() {
  const n = todayTasks().open.length;
  if (setBadge.n === n || !navigator.setAppBadge) return; setBadge.n = n;
  (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => { });
}
// iOS large titles: once the big title scrolls away, a small one sits in a frosted bar at the top.
function navTitle() {
  let bar = $('#navbar');
  if (!bar) { bar = document.createElement('div'); bar.id = 'navbar'; bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar); }
  const h = $('#view h1');
  bar.textContent = !h ? '' : S.tab === 'home' ? new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' }) : h.textContent.trim();
  navScroll();
}
function navScroll() {
  const h = $('#view h1'), bar = $('#navbar'); if (!bar) return;
  bar.classList.toggle('on', !!h && h.getBoundingClientRect().bottom < 8);
}
addEventListener('scroll', navScroll, { passive: true });
// Swipe left or right on home to move between its tabs.
{
  let sx = 0, sy = 0, st = 0, ok = false;
  addEventListener('touchstart', e => { const t = e.touches[0]; ok = S.tab === 'home' && e.touches.length === 1 && !!e.target.closest('#hpane') && !e.target.closest('input, textarea, select, .sheet, .swipe');
    for (let n = e.target; ok && n && n.id !== 'hpane'; n = n.parentElement) if (n.scrollWidth > n.clientWidth + 4 && /auto|scroll/.test(getComputedStyle(n).overflowX)) ok = false;
    sx = t.clientX; sy = t.clientY; st = Date.now(); }, { passive: true });
  addEventListener('touchend', e => {
    if (!ok) return; ok = false; const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) < 90 || Math.abs(dx) < Math.abs(dy) * 3 || Date.now() - st > 600) return;
    const btns = $$('.htabs .htab'), i = btns.findIndex(b => b.classList.contains('on')), next = btns[i + (dx < 0 ? 1 : -1)];
    if (next) { A.homeTab(next); const nb = $('.htabs .htab.on'); if (nb) nb.scrollIntoView({ inline: 'center', block: 'nearest' }); }
  }, { passive: true });
}
function renderTabs() {
  const due = todayTasks().open.length;
  const tab = (k, label, icon, badge = 0) => `<button class="tab ${S.tab === k ? 'on' : ''}" data-a="tab" data-tab="${k}" aria-label="${label}">${icon}<span>${label}</span>${badge ? `<span class="badge">${badge}</span>` : ''}</button>`;
  $('#tabs').innerHTML = tab('home', 'Home', I.home) + tab('tasks', 'Tasks', I.tasks, due) +
    `<button class="fab" data-a="quickAdd" aria-label="Quick add">${I.plus}</button>` +
    tab('habits', 'Habits', I.flame) + tab('notes', 'Notes', I.note);
}
function go(tab) {
  if (tab === 'money') { setHomeTab('money'); if (S.tab === 'home') { render(); return scrollTo({ top: 0, behavior: 'smooth' }); } tab = 'home'; }
  if (S.tab === tab) return scrollTo({ top: 0, behavior: 'smooth' });
  S.tab = tab; persist(); render('tab');
}

/* =========================================================
   SHEETS & TOAST
   ========================================================= */
function openSheet(html, { full = false, onMount, onClose } = {}) {
  const root = $('#sheet-root');
  if (root.innerHTML) { root._onClose?.(); }
  root.innerHTML = `<div class="sheet-backdrop" data-a="closeSheet"></div><div class="sheet ${full ? 'full' : ''}" role="dialog" aria-modal="true"><div class="grabber"></div>${html}</div>`;
  root._onClose = onClose;
  const sheet = $('.sheet', root);
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('open')));
  dragToClose(sheet);
  onMount?.(sheet);
}
function closeSheet() {
  const root = $('#sheet-root'); if (!root.innerHTML) return;
  const cb = root._onClose; root._onClose = null; cb?.();
  document.activeElement?.blur?.();
  root.classList.remove('open');
  setTimeout(() => { if (!root.classList.contains('open')) root.innerHTML = ''; }, 380);
}
function dragToClose(sheet) {
  let y0 = null, dy = 0;
  sheet.addEventListener('touchstart', e => {
    if (sheet.scrollTop > 0 || e.target.closest('textarea, input, .chip-row, .chips')) { y0 = null; return; }
    y0 = e.touches[0].clientY; dy = 0;
  }, { passive: true });
  sheet.addEventListener('touchmove', e => {
    if (y0 === null) return;
    dy = e.touches[0].clientY - y0;
    if (dy > 0) { sheet.classList.add('dragging'); sheet.style.transform = `translateY(${dy}px)`; }
  }, { passive: true });
  sheet.addEventListener('touchend', () => {
    if (y0 === null) return;
    sheet.classList.remove('dragging'); sheet.style.transform = '';
    if (dy > 110) closeSheet();
    y0 = null;
  });
}
let undoFn = null;
function toast(msg, undo) {
  const t = $('#toast');
  undoFn = undo || null;
  t.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button data-a="undo">Undo</button>' : ''}`;
  t.classList.add('show');
  clearTimeout(t._h); t._h = setTimeout(() => { t.classList.remove('show'); undoFn = null; }, undo ? 4500 : 2400);
}
function removeWithUndo(listName, id, label) {
  const list = S[listName], i = list.findIndex(x => x.id === id); if (i < 0) return;
  const [item] = list.splice(i, 1); tombstone(id); save(); closeSheet(); render();
  toast(`${label} deleted`, () => { delete S._deleted[id]; S[listName].splice(i, 0, item); save(); render(); });
}

/* ---------- sheet forms ---------- */
function taskSheet(t) {
  const isNew = !t || !t.id;
  t = t || { text: '', due: S.taskFilter === 'today' || S.tab === 'home' ? dkey() : '', priority: 0, tag: S.tab === 'tasks' ? S.tagFilter : '' };
  const opts = [['', 'No date'], [dkey(), 'Today'], [dkey(addDays(new Date(), 1)), 'Tomorrow'], [dkey(addDays(new Date(), 7)), 'Next week']];
  openSheet(`
  <form data-form="task" data-id="${t.id || ''}" autocomplete="off">
    <div class="sheet-title">${isNew ? 'New task' : 'Edit task'}</div>
    <input class="input lg" name="text" value="${esc(t.text)}" placeholder="What needs doing?" required enterkeyhint="done">
    <label class="label">Due</label>
    <div class="chips" data-group="due">
      ${opts.map(([v, l]) => `<button type="button" class="chip ${(t.due || '') === v ? 'on' : ''}" data-a="pickChip" data-v="${v}">${l}</button>`).join('')}
      <input type="date" class="chip" data-input="pickDate" value="${t.due || ''}" aria-label="Pick date">
    </div>
    <input type="hidden" name="due" value="${t.due || ''}">
    <label class="label">Priority</label>
    <div class="chips" data-group="priority">
      ${[[0, 'None'], [1, '! Medium'], [2, '!! High']].map(([v, l]) => `<button type="button" class="chip ${(t.priority || 0) === v ? 'on' : ''}" data-a="pickChip" data-v="${v}">${l}</button>`).join('')}
    </div>
    <input type="hidden" name="priority" value="${t.priority || 0}">
    <label class="label">Tag</label>
    <div class="chips" data-group="tag">
      ${['', ...(S.tags || [])].map(v => `<button type="button" class="chip ${(t.tag || '') === v ? 'on' : ''}" data-a="pickChip" data-v="${esc(v)}">${v ? esc(v) : 'None'}</button>`).join('')}
    </div>
    <input type="hidden" name="tag" value="${esc(t.tag || '')}">
    <label class="label">Repeat</label>
    <div class="chips" data-group="repeat">
      ${[['', 'Never'], ...Object.entries(REPEATS)].map(([v, l]) => `<button type="button" class="chip ${(t.repeat || '') === v ? 'on' : ''}" data-a="pickChip" data-v="${v}">${l}</button>`).join('')}
    </div>
    <input type="hidden" name="repeat" value="${t.repeat || ''}">
    <div class="btn-row">
      <button class="btn">${isNew ? 'Add task' : 'Save'}</button>
      ${isNew ? '' : `<button type="button" class="btn danger" data-a="deleteTask" data-id="${t.id}">Delete task</button>`}
    </div>
  </form>`, { onMount: el => isNew && setTimeout(() => $('[name=text]', el).focus(), 350) });
}

function habitSheet(h) {
  const isNew = !h; h = h || { name: '', emoji: HABIT_EMOJI[0], when: 'any', target: 1 };
  openSheet(`
  <form data-form="habit" data-id="${h.id || ''}" autocomplete="off">
    <div class="sheet-title">${isNew ? 'New habit' : 'Edit habit'}</div>
    <input class="input lg" name="name" value="${esc(h.name)}" placeholder="e.g. Meditate 10 min" required>
    <label class="label">When</label>
    <div class="chips" data-group="when">${Object.entries(WHEN).map(([k, [l, ic]]) => `<button type="button" class="chip ${(h.when || 'any') === k ? 'on' : ''}" data-a="pickChip" data-v="${k}">${ic} ${l}</button>`).join('')}</div>
    <input type="hidden" name="when" value="${h.when || 'any'}">
    <label class="label">How often</label>
    <div class="chips" data-group="freq">${[['d', 'Every day'], ...[1, 2, 3, 4, 5, 6].map(n => ['w' + n, n + '× a week'])].map(([v, l]) => `<button type="button" class="chip ${(isWeekly(h) ? 'w' + weekGoal(h) : 'd') === v ? 'on' : ''}" data-a="pickChip" data-v="${v}">${l}</button>`).join('')}</div>
    <input type="hidden" name="freq" value="${isWeekly(h) ? 'w' + weekGoal(h) : 'd'}">
    <label class="label">Which days</label>
    <div class="chips" data-group="days">${Object.entries(HDAYS).map(([v, l]) => `<button type="button" class="chip ${(h.days || '') === v ? 'on' : ''}" data-a="pickChip" data-v="${v}">${l}</button>`).join('')}</div>
    <input type="hidden" name="days" value="${h.days || ''}">
    <label class="label">Times per day</label>
    <div class="chips" data-group="target">${[1, 2, 3, 4].map(n => `<button type="button" class="chip ${hTarget(h) === n ? 'on' : ''}" data-a="pickChip" data-v="${n}">${n}×</button>`).join('')}</div>
    <input type="hidden" name="target" value="${hTarget(h)}">
    <label class="label">Remind me at</label>
    <div class="quick-add"><input class="input" type="time" name="remind" value="${esc(h.remind || '')}"><button type="button" class="chip" data-a="clearRemind" style="flex:none">No reminder</button></div>
    <label class="label">Icon</label>${emojiPicker(HABIT_EMOJI, h.emoji)}
    <div class="btn-row"><button class="btn">${isNew ? 'Create habit' : 'Save'}</button></div>
  </form>`, { onMount: el => isNew && setTimeout(() => $('[name=name]', el).focus(), 350) });
}

function habitDetail(h) {
  const end = new Date(), weeks = 17;
  const start = addDays(end, -((weeks - 1) * 7 + end.getDay()));
  const cells = []; for (let d = start; dkey(d) <= dkey(end); d = addDays(d, 1)) { const k = dkey(d); cells.push(`<i class="${hDone(h, k) ? 'on' : hCount(h, k) ? 'part' : ''} ${k === dkey() ? 't' : ''}" title="${k}"></i>`); }
  openSheet(`
    <div class="habit-top" style="margin-bottom:16px"><div class="habit-emoji" style="width:52px;height:52px;font-size:26px">${esc(h.emoji)}</div>
      <div><div class="sheet-title" style="margin:0">${esc(h.name)}</div><div class="habit-sub">${isWeekly(h) ? `${weekGoal(h)}× a week · ` : h.days ? HDAYS[h.days] + ' · ' : ''}Since ${Object.keys(h.log).filter(k => hCount(h, k)).sort()[0] ? fmtDate(Object.keys(h.log).filter(k => hCount(h, k)).sort()[0]) : 'today'} · best ${bestStreak(h)}${isWeekly(h) ? ' wk' : ''}</div></div></div>
    <div class="stat-grid">
      <div class="stat"><small>Strength</small><b>${strength(h)}%</b></div>
      <div class="stat"><small>Streak</small><b>${streak(h)}${isWeekly(h) ? ' wk' : ''} 🔥</b></div>
      <div class="stat"><small>${isWeekly(h) ? 'This week' : '30 days'}</small><b>${isWeekly(h) ? `${weekDone(h)}/${weekGoal(h)}` : rate(h) + '%'}</b></div>
    </div>
    <label class="label" style="margin-top:4px">Last ${weeks} weeks</label>
    <div class="heat">${cells.join('')}</div>
    <div class="btn-row">
      ${hDone(h) ? '' : `<button class="btn secondary" data-a="skipHabit" data-id="${h.id}">${hSkip(h) ? 'Undo skip' : 'Skip today (keeps your streak)'}</button>`}
      <button class="btn secondary" data-a="editHabit" data-id="${h.id}">Edit</button>
      <button class="btn danger" data-a="deleteHabit" data-id="${h.id}">Delete habit</button>
    </div>`);
}

function linkSheet(l) {
  const isNew = !l; l = l || { title: '', url: '', emoji: '🔗' };
  openSheet(`
  <form data-form="link" data-id="${l.id || ''}" autocomplete="off">
    <div class="sheet-title">${isNew ? 'New link' : 'Edit link'}</div>
    <input class="input lg" name="title" value="${esc(l.title)}" placeholder="Name" required maxlength="20">
    <input class="input" name="url" value="${esc(l.url)}" placeholder="https://…" required inputmode="url" autocapitalize="off" style="margin-top:10px">
    <label class="label">Icon</label>${emojiPicker(LINK_EMOJI, l.emoji)}
    <div class="btn-row"><button class="btn">${isNew ? 'Add link' : 'Save'}</button>
      ${isNew ? '' : `<button type="button" class="btn danger" data-a="deleteLink" data-id="${l.id}">Delete link</button>`}</div>
  </form>`);
}

function countdownSheet(c) {
  const isNew = !c; c = c || { title: '', date: dkey(addDays(new Date(), 30)), emoji: '🎉', yearly: false };
  openSheet(`
  <form data-form="countdown" data-id="${c.id || ''}" autocomplete="off">
    <div class="sheet-title">${isNew ? 'New countdown' : 'Edit countdown'}</div>
    <input class="input lg" name="title" value="${esc(c.title)}" placeholder="Vacation, birthday, launch…" required maxlength="30">
    <label class="label">Date</label>
    <input class="input" type="date" name="date" value="${c.date}" required>
    <label class="switch-row">Repeats every year<span class="toggle"><input type="checkbox" name="yearly" ${c.yearly ? 'checked' : ''}><i></i></span></label>
    <label class="label">Icon</label>${emojiPicker(CD_EMOJI, c.emoji)}
    <div class="btn-row"><button class="btn">${isNew ? 'Add countdown' : 'Save'}</button>
      ${isNew ? '' : `<button type="button" class="btn danger" data-a="deleteCountdown" data-id="${c.id}">Delete countdown</button>`}</div>
  </form>`);
}

function noteSheet(id) {
  let n = S.notes.find(x => x.id === id), isNew = !n, deleted = false;
  if (!n) n = { id: uid(), title: '', body: '', pinned: false, updated: Date.now() };
  openSheet(`
    <div class="sheet-head">
      <button class="ghost" data-a="closeSheet">Done</button><div class="spacer"></div>
      <button class="icon-btn ${n.pinned ? 'on' : ''}" id="pin-btn" aria-label="Pin">${I.pin}</button>
      <button class="icon-btn danger" id="del-btn" aria-label="Delete note">${I.trash}</button>
    </div>
    <input class="note-title" placeholder="Title" value="${esc(n.title)}">
    <textarea class="note-body" placeholder="Start writing…">${esc(n.body)}</textarea>`, {
    full: true,
    onMount: el => {
      const persist = () => {
        n.updated = Date.now();
        if (isNew && (n.title.trim() || n.body.trim())) { S.notes.unshift(n); isNew = false; }
        save();
      };
      $('.note-title', el).addEventListener('input', e => { n.title = e.target.value; persist(); });
      $('.note-body', el).addEventListener('input', e => { n.body = e.target.value; persist(); });
      $('#pin-btn', el).addEventListener('click', e => { n.pinned = !n.pinned; e.currentTarget.classList.toggle('on', n.pinned); if (!isNew) save(); });
      $('#del-btn', el).addEventListener('click', () => { deleted = true; if (!isNew) removeWithUndo('notes', n.id, 'Note'); else closeSheet(); });
      if (isNew) setTimeout(() => $('.note-body', el).focus(), 350);
    },
    onClose: () => {
      if (deleted) return;
      if (!isNew && !n.title.trim() && !n.body.trim()) { S.notes = S.notes.filter(x => x.id !== n.id); tombstone(n.id); }
      save(); if (S.tab === 'notes') setTimeout(() => render(), 0);
    },
  });
}

/* ---------- add shifts from schedule screenshots (read on the phone; pictures never leave it) ---------- */
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const MON_RE = '(january|february|march|april|may|june|july|august|september|october|november|december)';
// Reads a work-schedule list ("Sat / 28 / 9:30 AM-4:00 PM [6.50]") into one shift per day.
// A day with several time ranges (segments, breaks) keeps the longest one, which is the whole shift.
function parseSchedule(txt) {
  const out = {}, WD = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  let y = new Date().getFullYear(), mo = null, last = 0, lastDate = null, day = null, pendWd = -1;
  const hdr = txt.match(new RegExp(`\\b${MON_RE}\\s+(\\d{4})\\b`, 'i'));
  if (hdr) { mo = MONTHS.indexOf(hdr[1].toLowerCase()); y = +hdr[2]; }
  const mins = (t, ap) => { let [h, m] = t.split(/[:.]/).map(Number); if (/p/i.test(ap) && h < 12) h += 12; if (/a/i.test(ap) && h === 12) h = 0; return h * 60 + m; };
  // The weekday printed beside each date is the check: text reading can drop or merge digits ("11" → "1"),
  // so a date that doesn't fall on that weekday moves to the next one that does.
  const setDay = (d, wd) => {
    if (wd >= 0 && d.getDay() !== wd && lastDate) { d = addDays(lastDate, 1); while (d.getDay() !== wd) d = addDays(d, 1); }
    lastDate = d; y = d.getFullYear(); mo = d.getMonth(); last = d.getDate(); day = dkey(d);
  };
  for (let ln of txt.replace(/[–—−~]/g, '-').split(/\r?\n/)) {
    ln = ln.trim(); if (!ln) continue;
    const wk = ln.match(new RegExp(`^${MON_RE}\\s+(\\d{1,2})\\s*-`, 'i'));
    if (wk) {
      const m2 = MONTHS.indexOf(wk[1].toLowerCase());
      if (mo != null && m2 < mo && mo - m2 > 6) y++;
      mo = m2; last = +wk[2] - 1; lastDate = new Date(y, mo, last); day = null; pendWd = -1; continue;
    }
    const m = ln.match(/^(?:(sun|mon|tue|wed|thu|fri|sat)[a-z]*\.?\s*)?(?:(\d{1,2})(?![\d:.]))?/i);
    const w = m[1] ? WD.indexOf(m[1].slice(0, 3).toLowerCase()) : -1, wd = w >= 0 ? w : pendWd;
    const n = m[2] && wd >= 0 ? +m[2] : null;
    pendWd = w >= 0 && !m[2] ? w : -1;
    const r = ln.match(/(\d{1,2}[:.]\d{2})\s*([AP])\.?\s*M\.?\s*-\s*(\d{1,2}[:.]\d{2})\s*([AP])\.?\s*M/i);
    if (n != null && n >= 1 && n <= 31 && mo != null) {
      let mm = mo, yy = y; if (n < last - 7) { mm++; if (mm > 11) { mm = 0; yy++; } }
      setDay(new Date(yy, mm, n), wd);
    } else if (w < 0 && wd >= 0 && r && lastDate) setDay(addDays(lastDate, 1), wd); // the date itself didn't come through
    if (r && day) {
      const a = mins(r[1], r[2]), b = mins(r[3], r[4]), len = (b - a + 1440) % 1440;
      if (len && (!out[day] || len > out[day].len)) out[day] = { day, a, b, len };
    }
  }
  return out;
}
let IMP = [];
function importSheet() {
  IMP = [];
  openSheet(`
    <div class="sheet-head"><div class="sheet-title" style="margin:0">Shifts from screenshots</div><div class="spacer"></div><button class="ghost" data-a="closeSheet">Cancel</button></div>
    <p class="muted" style="font-size:14px;margin:0 0 14px">Screenshot your schedule (scroll and take a few to cover more weeks), then pick them here. Dash reads them on your phone — the pictures aren’t uploaded.</p>
    <label class="btn" style="display:block;text-align:center;cursor:pointer">📷 Choose screenshots<input type="file" id="imp-files" accept="image/*" multiple hidden></label>
    <details style="margin-top:14px"><summary class="muted" style="font-size:14px">Or paste the schedule as text</summary>
      <textarea class="input" id="imp-text" rows="6" style="margin-top:8px" placeholder="November 2026&#10;Sat 28  9:30 AM-4:00 PM"></textarea>
      <button type="button" class="btn secondary" data-a="impText" style="margin-top:8px">Read it</button></details>
    <div id="imp-out" style="margin-top:14px"></div>
    <label class="label">Called off some days?</label>
    <div class="grid2"><div><label class="label" style="margin-top:0">From</label><input class="input" type="date" id="off-from" value="${dkey(addDays(new Date(), -7))}"></div>
      <div><label class="label" style="margin-top:0">Through</label><input class="input" type="date" id="off-to" value="${dkey()}"></div></div>
    <button type="button" class="btn secondary" data-a="callOffRange" style="margin-top:10px">Mark these days as called off</button>
    <p class="muted" style="font-size:13px;margin-top:8px">Their shifts leave your pay estimate and reminders. Undo any day from the calendar.</p>`);
}
const impOut = html => { const el = $('#imp-out'); if (el) el.innerHTML = html; };
let tessP = null;
const loadTess = () => tessP || (tessP = new Promise((ok, bad) => {
  const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
  sc.onload = ok; sc.onerror = () => { tessP = null; bad(new Error('load')); }; document.head.appendChild(sc);
}));
async function importImages(files) {
  files = [...files].slice(0, 12); if (!files.length) return;
  impOut(`<div class="muted">Getting the reader ready…</div>`);
  const texts = [];
  try {
    await loadTess();
    const w = await Tesseract.createWorker('eng');
    for (let i = 0; i < files.length; i++) {
      impOut(`<div class="muted">Reading screenshot ${i + 1} of ${files.length}…</div><div class="progress" style="margin-top:8px"><i style="width:${Math.round(i / files.length * 100)}%"></i></div>`);
      texts.push((await w.recognize(files[i])).data.text);
    }
    await w.terminate();
  } catch { return impOut(`<div class="muted">Couldn’t read the screenshots — check your connection and try again, or paste the text instead.</div>`); }
  showImport(texts);
}
function showImport(texts) {
  const found = {}; for (const t of texts) Object.assign(found, parseSchedule(t));
  const have = new Set(shifts().filter(e => !e.allDay).map(e => dkey(new Date(e.start))));
  IMP = Object.values(found).sort((a, b) => a.day.localeCompare(b.day));
  if (!IMP.length) return impOut(`<div class="muted">No shifts found. Make sure the screenshots show the dates and times, like “Sat 28 · 9:30 AM–4:00 PM”.</div>`);
  const hm = v => tm(parseKey(dkey()).getTime() + v * 6e4), off = k => !!(S.calledOff && S.calledOff[k]);
  impOut(`<label class="label" style="margin-top:0">Found ${IMP.length} shift${IMP.length === 1 ? '' : 's'} — untick any you’re not working</label>
    <div class="list" style="box-shadow:none">${IMP.map((x, i) => `<label class="row"><span class="row-title" style="flex:1">${parseKey(x.day).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}<small class="muted" style="display:block;font-weight:500">${hm(x.a)} – ${hm(x.b)} · ${+(x.len / 60).toFixed(2)}h${off(x.day) ? ' · you called off' : have.has(x.day) ? ' · replaces what Dash has' : ''}</small></span>
      <span class="toggle"><input type="checkbox" data-imp="${i}" ${off(x.day) ? '' : 'checked'}><i></i></span></label>`).join('')}</div>
    <div class="btn-row"><button class="btn" data-a="impSave">Add shifts</button></div>`);
}
function saveImport() {
  const pick = IMP.filter((x, i) => $(`[data-imp="${i}"]`)?.checked); if (!pick.length) return toast('Nothing selected');
  const t = v => `${pad(Math.floor(v / 60))}:${pad(v % 60)}`, days = new Set(pick.map(x => x.day));
  S.xShifts = S.xShifts || [];
  for (const x of S.xShifts.filter(x => days.has(x.start.slice(0, 10)))) unlogShift(x);
  S.xShifts = S.xShifts.filter(x => !days.has(x.start.slice(0, 10)));
  if (S.calledOff) { S.calledOff = { ...S.calledOff }; pick.forEach(x => delete S.calledOff[x.day]); }
  for (const x of pick) S.xShifts.push({ id: uid(), start: `${x.day}T${t(x.a)}`, end: `${x.b <= x.a ? dkey(addDays(parseKey(x.day), 1)) : x.day}T${t(x.b)}` });
  save(); logShifts(); closeSheet(); render(); toast(`Added ${pick.length} shift${pick.length === 1 ? '' : 's'}`);
}

function shiftSheet(x) {
  const isNew = !x || !x.id; x = x || { start: `${dkey()}T09:00`, end: `${dkey()}T17:00` };
  openSheet(`
  <form data-form="shift" data-id="${x.id || ''}" autocomplete="off">
    <div class="sheet-title">${isNew ? 'Add a shift' : 'Edit shift'}</div>
    ${isNew ? `<button type="button" class="btn secondary" data-a="openImport" style="margin:0 0 14px">📷 Add several from screenshots</button>` : ''}
    <label class="label" style="margin-top:0">Day</label>
    <input class="input" type="date" name="day" value="${x.start.slice(0, 10)}" required>
    <div class="grid2" style="margin-top:10px">
      <div><label class="label" style="margin-top:6px">Starts</label><input class="input" type="time" name="from" value="${x.start.slice(11, 16)}" required></div>
      <div><label class="label" style="margin-top:6px">Ends</label><input class="input" type="time" name="to" value="${x.end.slice(11, 16)}" required></div>
    </div>
    <p class="muted" style="font-size:13px;margin-top:12px">For shifts your calendar doesn’t show yet. If the calendar later has a shift that day, Dash uses the calendar’s.</p>
    <div class="btn-row"><button class="btn">${isNew ? 'Add shift' : 'Save'}</button>
      ${isNew ? '' : `<button type="button" class="btn secondary" data-a="callOffDay" data-k="${x.start.slice(0, 10)}" onclick="closeSheet()">Called off</button><button type="button" class="btn danger" data-a="deleteShift" data-id="${x.id}">Delete shift</button>`}</div>
  </form>`);
}

function billSheet(b) {
  const isNew = !b; b = b || { name: '', amount: '', day: new Date().getDate(), emoji: '🧾' };
  openSheet(`
  <form data-form="bill" data-id="${b.id || ''}" autocomplete="off">
    <div class="sheet-title">${isNew ? 'New bill' : 'Edit bill'}</div>
    <input class="input lg" name="name" value="${esc(b.name)}" placeholder="Phone, rent, Spotify…" required maxlength="30">
    <div class="grid2" style="margin-top:10px">
      <div><label class="label" style="margin-top:6px">Amount ($)</label><input class="input" name="amount" type="number" inputmode="decimal" min="0" step="0.01" value="${esc(b.amount)}" placeholder="Optional"></div>
      <div><label class="label" style="margin-top:6px">Due day of month</label><input class="input" name="day" type="number" inputmode="numeric" min="1" max="31" value="${b.day}" required></div>
    </div>
    <label class="label">Icon</label>${emojiPicker(['🧾', '📱', '🏠', '🚗', '⛽', '💳', '🎵', '📺', '🎮', '🛡️', '💪', '☁️', '🎓', '⚡', '🌐', '🍎'], b.emoji)}
    <div class="btn-row"><button class="btn">${isNew ? 'Add bill' : 'Save'}</button>
      ${isNew ? '' : `<button type="button" class="btn danger" data-a="deleteBill" data-id="${b.id}">Delete bill</button>`}</div>
  </form>`, { onMount: el => isNew && setTimeout(() => $('[name=name]', el).focus(), 350) });
}

function quickAddSheet() {
  openSheet(`
  <form data-form="quick" autocomplete="off">
    <div class="sheet-title">Quick add</div>
    <div class="quick-add"><input class="input lg" name="text" placeholder="New task for today…" enterkeyhint="done"><button class="add-btn" aria-label="Add">${I.plus}</button></div>
  </form>
  <div class="qa-grid">
    <button data-a="openNote"><span>📝</span>Note</button>
    <button data-a="addHabit"><span>🔥</span>Habit</button>
    <button data-a="addLink"><span>🔗</span>Link</button>
    <button data-a="addCountdown"><span>⏳</span>Countdown</button>
    <button data-a="addBill"><span>🧾</span>Bill</button>
  </div>`, { onMount: el => setTimeout(() => $('input', el).focus(), 350) });
}

/* =========================================================
   ACTIONS (event delegation)
   ========================================================= */
const byId = (list, id) => (S[list] || []).find(x => x.id === id);
const A = {
  tab: el => go(el.dataset.tab),
  goSettings: () => { closeSheet(); go('settings'); },
  closeSheet,
  undo: () => { undoFn?.(); undoFn = null; $('#toast').classList.remove('show'); },
  quickAdd: quickAddSheet,
  hideInstall: () => { S.hideInstall = true; save(); render(); },
  setMood: el => {
    const t = dkey(), v = +el.dataset.v;
    if (S.moods[t] === v) delete S.moods[t]; else { S.moods[t] = v; hapt(); }
    save(); render();
  },

  toggleTask: el => toggleTask(el.dataset.id),
  moveOverdue: () => {
    const t = dkey(), late = S.tasks.filter(x => !x.done && x.due && x.due < t), was = late.map(x => [x, x.due]);
    late.forEach(x => { x.due = t; }); save(); hapt(); render();
    toast(`Moved ${late.length} to today`, () => { was.forEach(([x, d]) => { x.due = d; }); save(); render(); });
  },
  editTask: el => taskSheet(byId('tasks', el.dataset.id)),
  deleteTask: el => removeWithUndo('tasks', el.dataset.id, 'Task'),
  taskFilter: el => { S.taskFilter = el.dataset.f; persist(); render(); },
  clearDone: () => {
    const before = S.tasks, gone = S.tasks.filter(x => x.done);
    gone.forEach(x => tombstone(x.id)); S.tasks = S.tasks.filter(x => !x.done); save(); render();
    toast('Cleared completed', () => { gone.forEach(x => delete S._deleted[x.id]); S.tasks = before; save(); render(); });
  },

  toggleHabit: el => {
    const h = byId('habits', el.dataset.id), k = el.dataset.day; if (!h) return;
    const done = bumpHabit(h, k); if (hCount(h, k)) hapt();
    save(); el.classList.toggle('on', done);
    const left = dueHabits().filter(x => !hOk(x)).length;
    if (done && k === dkey() && !left && S.habits.length > 1) toast('Every habit done today 🎉');
    setTimeout(() => { render(); const rs = $('#rt-sheet'); if (rs) rs.innerHTML = routineRows(rs.dataset.w); }, 200);
  },
  addIdea: el => {
    const [emoji, name, when, target, wk] = HABIT_IDEAS[+el.dataset.i];
    S.habits.push({ id: uid(), name, emoji, when, target, ...(wk ? { per: 'week', weekGoal: wk } : {}), log: {} }); save(); render(); toast(`Added ${emoji} ${name}`);
  },
  addHabit: () => habitSheet(),
  openRoutine: el => routineSheet(el.dataset.w),
  routineAll: el => {
    const w = el.dataset.w, k = dkey(), prev = {};
    for (const h of routineList(w)) if (!hDone(h, k)) { prev[h.id] = h.log[k]; h.log[k] = hTarget(h); }
    if (!Object.keys(prev).length) return;
    save(); hapt(15); closeSheet(); render();
    toast(`${ROUT[w][1]} done ✓`, () => { for (const [id, v] of Object.entries(prev)) { const h = byId('habits', id); if (h) h.log[k] = v === undefined ? 0 : v; } save(); render(); });
  },
  skipHabit: el => {
    const h = byId('habits', el.dataset.id); if (!h) return; const k = dkey();
    h.log[k] = hSkip(h, k) ? 0 : -1; save(); closeSheet(); render(); toast(hSkip(h, k) ? 'Skipped today — streak kept' : 'Back on for today');
  },
  editHabit: el => habitSheet(byId('habits', el.dataset.id)),
  habitDetail: el => habitDetail(byId('habits', el.dataset.id)),
  deleteHabit: el => removeWithUndo('habits', el.dataset.id, 'Habit'),

  openNote: el => noteSheet(el.dataset.id),

  addLink: () => linkSheet(),
  editLink: el => linkSheet(byId('links', el.dataset.id)),
  deleteLink: el => removeWithUndo('links', el.dataset.id, 'Link'),
  addCountdown: () => countdownSheet(),
  openCal: el => calendarSheet(el.dataset.k || dkey()),
  calNav: el => calShift(+el.dataset.n),
  calPick: el => { calView.sel = el.dataset.k; calView.ym = calView.sel.slice(0, 7); calRedraw(); },
  calToday: () => { calReset(); calRedraw(); },
  calAddShift: () => shiftSheet({ start: `${calView.sel}T09:00`, end: `${calView.sel}T17:00` }),
  calAddTask: () => taskSheet({ text: '', due: calView.sel, priority: 0, tag: '' }),
  calAddEvent: () => eventSheet({ title: '', day: calView.sel, allDay: false, from: '18:00', to: '19:00', emoji: '📅', repeat: '', note: '' }),
  editEvent: el => { const x = byId('events', el.dataset.id); if (x) eventSheet(x); },
  deleteEvent: el => { removeWithUndo('events', el.dataset.id, 'Event'); render(); },
  calSend: () => { hapt(); calSendSheet(); },
  csGo: () => {
    const items = calItems().filter(x => csSent()[x.uid] !== x.sig); if (!items.length) return;
    const sent = csSent(), cut = Date.now() - 864e5; items.forEach(x => { sent[x.uid] = x.sig; });
    try { localStorage.setItem(CS_KEY, JSON.stringify(sent)); } catch { }
    hapt(); toast(`Sending ${items.length} to Apple Calendar…`); csRun(items.slice(0, 60)); setTimeout(calSendSheet, 600);
  },
  csTest: () => { const st = Date.now() + 36e5; hapt(); csRun([{ title: 'Dash test event', start: st, end: st + 30 * 6e4 }]); },
  csReset: () => { try { localStorage.removeItem(CS_KEY); } catch { } hapt(); calSendSheet(); },
  csFile: () => {
    const items = calItems(); if (!items.length) return;
    const a = document.createElement('a'); a.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(buildICS(items)); a.download = 'dash-calendar.ics';
    document.body.appendChild(a); a.click(); a.remove(); toast('Calendar file ready');
  },
  wxView: el => { if (el.classList.contains('on')) return; try { localStorage.setItem('dash.wxv', el.dataset.v); } catch { } hapt(); refreshWeather(); },
  addPlace: () => placeSheet(),
  editPlace: el => placeSheet(allPlaces().find(x => x.id === el.dataset.id)),
  deletePlace: el => { const id = el.dataset.id; if (S.from === id) S.from = 'home'; closeSheet(); removeWithUndo('places', id, 'Place'); },
  unpinPlace: el => { setPlaceLL(el.dataset.id, null); save(); closeSheet(); render(); toast('Pin removed'); },
  setFrom: el => { S.from = el.dataset.id; save(); render(); },
  editCountdown: el => countdownSheet(byId('countdowns', el.dataset.id)),
  sleepSheet: () => sleepSheet(),
  sleepGoal: el => { S.sleep = { ...sleepCfg(), goal: +el.dataset.v }; save(); hapt(); document.querySelectorAll('#sl-goal .chip').forEach(b => b.classList.toggle('on', b === el)); },
  gtaRefresh: async () => { hapt(); await loadGTA(true); toast(GTA.err ? 'Couldn’t reach the news feed' : `${curGame() || 'GTA 6'} news updated`); },
  league: el => { if (el.classList.contains('on')) return; try { localStorage.setItem('dash.lg', el.dataset.v); } catch { } hapt(); loadNBA(true); const c = $('#nba'); if (c) c.outerHTML = nbaCard(); },
  theaters: () => { hapt(); theatersSheet(); },
  theaterAdd: () => {
    const name = $('#th-name').value.trim(), url = $('#th-url').value.trim(); if (!name) return toast('Add a theater name');
    if (url && !/^https:\/\//.test(url)) return toast('The link should start with https://');
    S.theaters = [...(S.theaters || []), { name: name.slice(0, 40), url }]; save(); hapt(); theatersSheet();
  },
  theaterDel: el => { S.theaters = (S.theaters || []).filter((_, i) => i !== +el.dataset.i); save(); hapt(); theatersSheet(); },
  tvAdd: () => { hapt(); tvSearchSheet(); },
  svMode: el => { if (el.classList.contains('on')) return; lset('dash.svm', el.dataset.v); hapt(); const c = $('#stream'); if (c) c.outerHTML = streamCard(); },
  svPick: el => { if (el.classList.contains('on')) return; lset('dash.svc', el.dataset.v); hapt(); const c = $('#stream'); if (c) c.outerHTML = streamCard(); loadStream(); },
  svEdit: () => { hapt(); svcSheet(); },
  stickyClear: () => { S.sticky = ''; save(); hapt(); const c = $('#sticky'); if (c) c.outerHTML = stickyCard(); },
  qrOpen: el => { hapt(); qrSheet(el.dataset.v); },
  anFilter: el => { lset('dash.anf', el.dataset.v); hapt(); const c = $('#apple'); if (c) c.outerHTML = appleCard();
    const box = $('#an-sheet'); if (box && APL._anSheet) box.innerHTML = APL._anSheet();
    $$('.an-chips .habit-chip.on').forEach(b => { const row = b.parentElement; row.scrollLeft = b.offsetLeft - (row.clientWidth - b.offsetWidth) / 2; }); },
  anAll: () => { hapt(); appleNewsSheet(); },
  cardMore: el => { hapt(); const o = openCards(), c = el.dataset.c, w = el.closest('.hc'); o.has(c) ? o.delete(c) : o.add(c);
    try { localStorage.setItem('dash.opencards', JSON.stringify([...o])); } catch { }
    tidyCards(); if (w && !o.has(c) && w.getBoundingClientRect().top < 90) w.scrollIntoView({ block: 'start' }); scrollBy(0, !o.has(c) && w && w.getBoundingClientRect().top < 100 ? -100 : 0); },
  aplView: el => { if (el.classList.contains('on')) return; lset('dash.apv', el.dataset.v); hapt(); const c = $('#apple'); if (c) c.outerHTML = appleCard(); loadAppleNews(); },
  gamePick: el => {
    if (el.classList.contains('on')) return; try { localStorage.setItem('dash.gm', el.dataset.v); } catch { } hapt();
    GTA = gameSaved(curGame()); const c = $('#gta'); if (c) c.outerHTML = gtaCard(); loadGTA();
  },
  gameEdit: () => { hapt(); gamesSheet(); },
  gameAdd: el => {
    const name = (el.dataset.v || $('#gm-name').value).trim().replace(/["\\]/g, '').slice(0, 40); if (!name) return toast('Type a game name');
    if (/^(gta ?6|gta ?vi|grand theft auto (6|vi))$/i.test(name)) return toast('GTA 6 is already there');
    if ((S.games || []).some(x => x.toLowerCase() === name.toLowerCase())) return toast('Already added');
    S.games = [...(S.games || []), name].slice(0, 8); save(); hapt(); try { localStorage.setItem('dash.gm', name); } catch { } GTA = gameSaved(name); gamesSheet();
  },
  gameDel: el => { const x = (S.games || [])[+el.dataset.i]; S.games = (S.games || []).filter((_, i) => i !== +el.dataset.i); save(); try { localStorage.removeItem(gameKey(x)); } catch { } GTA = gameSaved(curGame()); hapt(); gamesSheet(); },
  wxAlert: el => {
    const x = WXA.list[+el.dataset.i]; if (!x) return; hapt();
    const para = t => esc(t).replace(/\n\n+/g, '</p><p style="margin:10px 0 0;font-size:14px">').replace(/\n/g, ' ');
    openSheet(`<div class="sheet-title">${esc(x.ev)}</div>
      <p class="muted" style="font-size:13px;margin:0 0 8px">${esc([x.sev, x.end && 'until ' + new Date(x.end).toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }), x.by].filter(Boolean).join(' · '))}</p>
      ${x.todo ? `<div class="mv-win"><b>What to do</b><br>${para(x.todo)}</div>` : ''}
      <p style="margin:10px 0 0;font-size:14px">${para(x.desc || x.head)}</p>`);
  },
  svToggle: el => {
    const k = el.dataset.v, cur = mySvcs(), on = cur.includes(k);
    if (on && cur.length === 1) return toast('Keep at least one service');
    S.streams = on ? cur.filter(x => x !== k) : [...cur, k]; save(); hapt();
    el.classList.toggle('on', !on); el.textContent = (!on ? '✓ ' : '') + SVCS[k];
  },
  tvPick: el => {
    const id = +el.dataset.id; if ((S.shows || []).some(x => x.id === id)) return;
    S.shows = [...(S.shows || []), { id, name: el.dataset.n }]; save(); hapt(); toast(`📺 Added ${el.dataset.n}`);
    el.outerHTML = '<span class="rel-add on">✓</span>'; TV.at = 0;
  },
  tvShow: el => {
    const s = (S.shows || []).find(x => x.id === +el.dataset.id), d = TV[+el.dataset.id]; if (!s) return; hapt();
    openSheet(`<div class="sheet-title">${esc(d?.name || s.name)}</div>
      ${d?.next ? `<p style="margin:0 0 6px">Next: <b>S${d.next.s}E${d.next.n}${d.next.name ? ' · ' + esc(d.next.name) : ''}</b><br>${new Date(d.next.at).toLocaleString(undefined, { weekday: 'long', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</p>` : ''}
      ${d?.prev ? `<p class="muted" style="margin:0 0 12px;font-size:13px">Last aired: S${d.prev.s}E${d.prev.n} on ${new Date(d.prev.at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</p>` : ''}
      <div class="btn-row">${d?.url ? `<a class="btn secondary" href="${esc(d.url)}" target="_blank" rel="noopener" style="text-align:center">Show details</a>` : ''}<button class="btn danger" data-a="tvDel" data-id="${s.id}">Remove from your shows</button></div>`);
  },
  tvDel: el => { S.shows = (S.shows || []).filter(x => x.id !== +el.dataset.id); save(); closeSheet(); render(); toast('Removed'); },
  fnItem: el => { const it = (FN.items || []).find(x => x.k === el.dataset.k); if (it) { hapt(); fnItemSheet(it); } },
  fnAll: () => { hapt(); fnAllSheet(); },
  fnSec: el => { FNQ.sec = el.dataset.v; hapt(); const b = $('#fn-all'); if (b) b.innerHTML = fnAllBody(); },
  fnWish: el => {
    const it = (FN.items || []).find(x => x.k === el.dataset.k); if (!it) return;
    const on = fnWished(it); S.fnWish = on ? fnWish().filter(w => !(it.ids.includes(w.id) || w.name === it.name)) : [...fnWish(), { id: it.ids[0] || '', name: it.name }];
    save(); hapt(); toast(on ? 'Removed from your wishlist' : `⭐ Watching for ${it.name}`); fnItemSheet(it); const c = $('#fortnite'); if (c) c.outerHTML = fortniteCard();
  },
  gtaOnly: el => { GTA.only = !!el.dataset.v; GTA.more = false; hapt(); const c = $('#gta'); if (c) c.outerHTML = gtaCard(); },
  gtaMore: () => { GTA.more = !GTA.more; const el = $('#gta'); if (el) el.outerHTML = gtaCard(); },
  relCountdown: el => { S.countdowns.push({ id: uid(), title: el.dataset.t.slice(0, 30), date: el.dataset.k, emoji: el.dataset.e, yearly: false }); save(); hapt(); render(); toast(`Counting down to ${el.dataset.t}`); },
  deleteCountdown: el => removeWithUndo('countdowns', el.dataset.id, 'Countdown'),

  pickChip: el => {
    const g = el.closest('[data-group]'), f = el.closest('form');
    $$('.chip', g).forEach(c => c.classList.toggle('on', c === el));
    f.elements[g.dataset.group].value = el.dataset.v;
    const d = $('input[type=date]', g); if (d) d.value = el.dataset.v;
  },

  focusToggle: () => {
    const f = S.focus;
    if (f.running) { f.remaining = focusLeft(); f.running = false; }
    else { f.endsAt = Date.now() + f.remaining * 1000; f.running = true; try { audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); audioCtx.resume(); } catch { } }
    save(); render();
  },
  focusReset: () => { S.focus.running = false; S.focus.remaining = focusLen(S.focus.mode); save(); render(); },
  focusSkip: () => { S.focus.mode = S.focus.mode === 'focus' ? 'break' : 'focus'; S.focus.remaining = focusLen(S.focus.mode); save(); render(); },
  water: el => {
    S.water.count = Math.max(0, Math.min(30, S.water.count + +el.dataset.n)); save(); render();
    if (+el.dataset.n > 0 && S.water.count === S.waterGoal) toast('Hydration goal hit 💧');
  },

  weatherSheet: () => W.data && W.sig === locSig() ? weatherSheet() : loadWeather(true),
  refreshWeather: () => { closeSheet(); loadWeather(true); },
  useLocation,
  pickCity: el => {
    S.location = { name: el.dataset.name, lat: +(+el.dataset.lat).toFixed(3), lon: +(+el.dataset.lon).toFixed(3) };
    save(); render(); loadWeather(true); toast(`Weather set to ${el.dataset.name}`);
  },
  setTheme: el => { S.theme = el.dataset.v; save(); applyTheme(); render(); },
  setAccent: el => { S.accent = el.dataset.v; save(); applyTheme(); render(); },
  setUnits: el => { S.units = el.dataset.v; save(); render(); loadWeather(true); },

  exportData: () => {
    const blob = new Blob([JSON.stringify({ app: 'dash', version: 1, exported: new Date().toISOString(), data: S }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `dash-backup-${dkey()}.json`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    toast('Backup exported');
  },
  importData: () => $('#import-file').click(),
  enableSync: () => enableSync(),
  googleSignIn: () => googleSignIn(),
  githubSignIn: () => githubSignIn(),
  ghOpen: async el => {
    try { await navigator.clipboard.writeText(el.dataset.code); toast('Code copied'); } catch { }
    window.open('https://github.com/login/device', '_blank', 'noopener');
  },
  signOut: () => {
    if (!confirm('Sign out on this device? Your data stays here and in your account.')) return;
    SY = {}; saveSY(); syncStatus = 'off'; CAL = {}; render(); toast('Signed out');
  },
  spConnect: () => spConnect(),
  spDisconnect: () => spDisconnect(),
  spPrev: () => spCtl('previous', 'POST'),
  spNext: () => spCtl('next', 'POST'),
  spToggle: () => {
    const was = SP.playing; SP.pos = spPos(); SP.at = Date.now(); SP.playing = !was;
    const el = $('#spotify'); if (el) el.outerHTML = spotifyCard();
    spCtl(was ? 'pause' : 'play', 'PUT');
  },
  syncNow: () => { toast('Syncing…'); syncNow(); },
  shareCode: async () => {
    try { await navigator.clipboard.writeText(SY.vault); toast('Code copied. On the other device: Settings → Cloud sync → paste it.'); }
    catch { prompt('Your sync code. Paste it on the other device in Settings → Cloud sync:', SY.vault); }
  },
  copyVal: async el => { try { await navigator.clipboard.writeText(el.dataset.v); toast('Copied'); } catch { prompt('Copy this:', el.dataset.v); } },
  updateShifts: async () => {
    if (S.calUrl) return loadCal(true);
    if (!SY.vault) { await enableSync(); if (!SY.vault || syncStatus !== 'ok') return toast('Couldn’t turn on sync — try again'); }
    CAL.ts = 0; runShortcut();
  },
  setWorkCal: el => { S.workCal = el.dataset.v; save(); logShifts(); render(); },
  kitToggle: el => {
    const t = dkey(), v = el.dataset.v, cur = S.kitDone && S.kitDone.date === t ? S.kitDone.items : [];
    S.kitDone = { date: t, items: cur.includes(v) ? cur.filter(x => x !== v) : [...cur, v] }; save(); render();
  },
  openPay: () => { payMonth = 0; paySheet(); },
  payNav: el => { payMonth += +el.dataset.n; const y = $('.sheet')?.scrollTop || 0; paySheet(); const sh = $('.sheet'); if (sh) { sh.style.transition = 'none'; sh.scrollTop = y; requestAnimationFrame(() => sh.style.transition = ''); } },
  openSearch: () => searchSheet(),
  clearRemind: el => { const i = el.closest('form')?.elements.remind; if (i) i.value = ''; },
  pushOn: () => enablePush(),
  pushOff: () => disablePush(),
  pushTest: async () => { try { const r = await pushCall({ action: 'test', vault: SY.vault }); toast(r.sent ? 'Test sent — it should arrive in a few seconds' : 'No device is signed up yet'); } catch { toast('Couldn’t send the test'); } },
  editBudgets: () => budgetSheet(),
  // Category chips sit outside the form, so set the form's hidden field directly. Tap again to go back to auto.
  pickCat: el => {
    const f = el.closest('section')?.querySelector('form[data-form=spend]'); if (!f) return;
    const on = !el.classList.contains('on');
    $$('.chip', el.parentElement).forEach(c => c.classList.toggle('on', on && c === el));
    f.elements.cat.value = on ? el.dataset.v : '';
  },
  setToggle: el => { const n = el.dataset.name; setOpen.has(n) ? setOpen.delete(n) : setOpen.add(n); el.classList.toggle('shut', !setOpen.has(n)); },
  tagFilter: el => { S.tagFilter = el.dataset.v; persist(); render(); },
  weeklyReview: () => weeklyReview(),
  customizeHome: () => customizeSheet(),
  homeTab: el => {
    if (el.classList.contains('on')) return; hapt(); setHomeTab(el.dataset.v);
    const bar = $('.htabs'), top = bar ? bar.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(bar).top) || 0) : 0;
    draw(false, false); if (scrollY > top) scrollTo(0, top);
    const p = $('#hpane'); if (p && !calm.matches) { p.classList.remove('swap'); void p.offsetWidth; p.classList.add('swap'); }
  },
  secToggle: el => {
    const L = layout(), id = el.dataset.id; L.collapsed = L.collapsed.includes(id) ? L.collapsed.filter(x => x !== id) : [...L.collapsed, id];
    save(); render();
  },
  secMove: el => {
    const L = layout(), order = sectionOrder().map(x => x[0]), i = order.indexOf(el.dataset.id), j = i + +el.dataset.n; if (j < 0 || j >= order.length) return;
    [order[i], order[j]] = [order[j], order[i]]; L.sections = order; save();
    const y = $('.sheet')?.scrollTop || 0; customizeSheet(); const sh = $('.sheet'); if (sh) sh.scrollTop = y;
  },
  layReset: () => { S.layout = LAYOUT_DEFAULT(); save(); customizeSheet(); },
  delSpend: el => removeWithUndo('spend', el.dataset.id, 'Expense'),
  addShift: () => shiftSheet(),
  openImport: () => importSheet(),
  callOffRange: () => {
    const a = $('#off-from')?.value, b = $('#off-to')?.value; if (!a || !b || a > b) return toast('Pick a start and end date');
    const n = callOff(a, b); closeSheet(); render(); toast(n ? `Called off ${n} shift${n === 1 ? '' : 's'}` : 'Marked as called off');
  },
  callOffDay: el => { const k = el.dataset.k; callOff(k, k); render(); toast('Called off', () => { undoCallOff(k); render(); }); },
  undoCallOff: el => { undoCallOff(el.dataset.k); render(); toast('Shift is back on'); },
  impText: () => showImport([$('#imp-text')?.value || '']),
  impSave: () => saveImport(),
  editShift: el => shiftSheet(byId('xShifts', el.dataset.id)),
  deleteShift: el => { unlogShift(byId('xShifts', el.dataset.id)); removeWithUndo('xShifts', el.dataset.id, 'Shift'); logShifts(); render(); },
  addBill: () => billSheet(),
  editBill: el => billSheet(byId('bills', el.dataset.id)),
  deleteBill: el => removeWithUndo('bills', el.dataset.id, 'Bill'),
  payBill: el => {
    const id = el.dataset.id, prev = (S.billPaid || {})[id];
    S.billPaid = { ...(S.billPaid || {}), [id]: el.dataset.ym }; save(); render();
    toast('Marked paid', () => { if (prev) S.billPaid[id] = prev; else delete S.billPaid[id]; save(); render(); });
  },
  disableSync: () => {
    if (!confirm('Stop syncing on this device? Your data stays here and in the cloud.')) return;
    SY = {}; saveSY(); syncStatus = 'off'; render(); toast('Sync turned off here');
  },
  resetAll: () => {
    if (!confirm(`Erase all tasks, habits, notes and settings${SY.vault ? ' on every device that syncs with this one' : ' on this device'}? This can’t be undone.`)) return;
    const gone = LISTS.flatMap(l => (S[l] || []).map(x => x.id)), dead = { ...(S._deleted || {}) }, now = Date.now();
    gone.forEach(id => { dead[id] = now; });
    localStorage.removeItem(KEY); localStorage.removeItem('dash.weather'); const mk = S._mk; S = DEFAULTS(); S._deleted = dead; S._mk = mk; W = {}; save(); applyTheme(); render(true); toast('Fresh start');
  },
};

const FORMS = {
  budgets: f => {
    const B = {}; SPEND_CATS.forEach(([c]) => { const v = +f.elements[c].value; if (v > 0) B[c] = Math.round(v); });
    S.budgets = B; save(); closeSheet(); render(); toast('Budgets saved');
  },
  spend: f => {
    const amt = +f.elements.amt.value; if (!(amt > 0)) return;
    const cutoff = Date.now() - 120 * 864e5;
    const note = f.elements.note.value.trim(), cat = f.elements.cat.value || guessCat(note);
    S.spend = [...(S.spend || []).filter(x => x.ts > cutoff), { id: uid(), amt: +amt.toFixed(2), note, cat, ts: Date.now() }];
    save(); render(); toast(`Logged $${amt.toFixed(2)} · ${catIcon(cat)} ${cat}`);
  },
  event: f => {
    const d = Object.fromEntries(new FormData(f)), id = f.dataset.id, title = (d.title || '').trim(); if (!title || !d.day) return;
    const allDay = !!d.allDay || !d.from, v = { title, day: d.day, allDay, from: allDay ? '' : d.from, to: allDay ? '' : d.to || '', repeat: EV_REP[d.repeat] ? d.repeat : '', note: (d.note || '').trim(), emoji: d.emoji || '📅' };
    S.events = S.events || [];
    if (id && byId('events', id)) Object.assign(byId('events', id), v); else S.events.push({ id: uid(), ...v });
    save(); closeSheet(); calView.sel = d.day; calView.ym = d.day.slice(0, 7); render(); toast(id ? 'Event saved' : 'Event added');
  },
  shift: f => {
    const d = Object.fromEntries(new FormData(f)), id = f.dataset.id;
    if (!d.day || !d.from || !d.to) return;
    // An end time at or before the start means the shift runs past midnight.
    const endDay = d.to <= d.from ? dkey(addDays(parseKey(d.day), 1)) : d.day;
    const v = { start: `${d.day}T${d.from}`, end: `${endDay}T${d.to}` };
    S.xShifts = S.xShifts || [];
    if (id) { unlogShift(byId('xShifts', id)); Object.assign(byId('xShifts', id), v); } else S.xShifts.push({ id: uid(), ...v });
    save(); logShifts(); closeSheet(); render();
  },
  bill: f => {
    const d = Object.fromEntries(new FormData(f)), id = f.dataset.id;
    const v = { name: d.name.trim(), amount: d.amount ? String(+d.amount) : '', day: Math.max(1, Math.min(31, +d.day || 1)), emoji: d.emoji || '🧾' };
    S.bills = S.bills || [];
    if (id) Object.assign(byId('bills', id), v);
    else {
      const nb = { id: uid(), ...v }; S.bills.push(nb);
      // A new bill whose day already passed this month starts counting from next month.
      const due = billDue(nb); if (due.days < 0) S.billPaid = { ...(S.billPaid || {}), [nb.id]: due.ym };
    }
    save(); closeSheet(); render();
  },
  joinSync: f => joinSync(f.elements.code.value),
  quickTask: f => { addTask(f.elements.text.value, S.taskFilter === 'today' ? dkey() : ''); render(); $('#qt')?.focus(); },
  quick: f => { const v = f.elements.text.value; if (!v.trim()) return; addTask(v, dkey()); closeSheet(); render(); toast('Task added'); },
  task: f => {
    const d = Object.fromEntries(new FormData(f)), id = f.dataset.id;
    if (!d.text.trim()) return;
    const due = d.repeat && !d.due ? dkey() : d.due;
    if (id) Object.assign(byId('tasks', id), { text: d.text.trim(), due, priority: +d.priority, repeat: d.repeat, tag: d.tag });
    else S.tasks.push({ id: uid(), text: d.text.trim(), done: false, due, priority: +d.priority, repeat: d.repeat, tag: d.tag, created: Date.now() });
    save(); closeSheet(); render();
  },
  habit: f => {
    const d = Object.fromEntries(new FormData(f)), id = f.dataset.id;
    const wk = /^w[1-6]$/.test(d.freq || '');
    const v = { name: d.name.trim(), emoji: d.emoji || '✅', when: d.when, target: +d.target || 1, per: wk ? 'week' : 'day', weekGoal: wk ? +d.freq.slice(1) : undefined, remind: d.remind || '', days: HDAYS[d.days] ? d.days : '' };
    if (id) Object.assign(byId('habits', id), v); else S.habits.push({ id: uid(), ...v, log: {} });
    save(); closeSheet(); render();
  },
  link: f => {
    const d = Object.fromEntries(new FormData(f)), id = f.dataset.id;
    let url = d.url.trim(); if (!/^[a-z][a-z0-9+.-]*:/i.test(url)) url = 'https://' + url;
    const v = { title: d.title.trim(), url, emoji: d.emoji };
    if (id) Object.assign(byId('links', id), v); else S.links.push({ id: uid(), ...v });
    save(); closeSheet(); render();
  },
  place: f => {
    const d = Object.fromEntries(new FormData(f)), mins = Math.max(0, Math.min(240, +d.mins || 0));
    let id = f.dataset.id;
    if (id === 'home') S.commute = mins;
    else if (id) Object.assign(byId('places', id), { name: d.name.trim(), icon: d.emoji || '📍', mins });
    else { id = 'pl-' + uid(); (S.places = S.places || []).push({ id, name: d.name.trim(), icon: d.emoji || '📍', mins }); }
    save(); closeSheet(); render();
    if (d.pin) {
      if (!navigator.geolocation) return toast('Location isn’t available here');
      toast('Finding you…');
      navigator.geolocation.getCurrentPosition(pos => {
        setPlaceLL(id, { lat: +pos.coords.latitude.toFixed(4), lon: +pos.coords.longitude.toFixed(4) }); save(); render(); toast('Pinned here');
      }, () => toast('Location blocked — allow it for Dash to pin'), { timeout: 12000 });
    }
  },
  countdown: f => {
    const d = Object.fromEntries(new FormData(f)), id = f.dataset.id;
    const v = { title: d.title.trim(), date: d.date, emoji: d.emoji || '⏳', yearly: !!d.yearly };
    if (id) Object.assign(byId('countdowns', id), v); else S.countdowns.push({ id: uid(), ...v });
    save(); closeSheet(); render();
  },
};

const INPUTS = {
  sticky: el => { S.sticky = el.value.slice(0, 400); stickyFit(el); const c = el.closest('.sticky'); if (c) c.classList.toggle('empty', !S.sticky.trim()); clearTimeout(INPUTS.stT); INPUTS.stT = setTimeout(save, 500); },
  globalSearch: el => { const box = $('#gs'); if (box) box.innerHTML = searchResults(el.value); },
  intention: el => { S.intention = { date: dkey(), text: el.value }; save(); },
  noteSearch: el => { noteQuery = el.value; $('#notes-list').innerHTML = notesList(); },
  city: el => citySearch(el.value),
  pickDate: el => {
    const g = el.closest('[data-group]'); el.closest('form').elements.due.value = el.value;
    $$('.chip', g).forEach(c => c.tagName === 'BUTTON' && c.classList.toggle('on', c.dataset.v === el.value));
  },
};
const CHANGES = {
  csOpt: el => { try { localStorage.setItem('dash.calopts', JSON.stringify({ ...csOpts(), [el.dataset.k]: el.checked })); } catch { } calSendSheet(); },
  ntf: el => { S.notify = { ...S.notify, [el.dataset.k]: el.checked }; save(); },
  ntfTime: el => { if (el.value) { S.notify = { ...S.notify, [el.dataset.k]: el.value }; save(); } },
  ntfLead: el => { S.notify = { ...S.notify, lead: Math.max(0, Math.min(120, +el.value || 0)) }; save(); },
  layToggle: el => {
    const L = layout(), hidden = new Set(L.hidden); el.checked ? hidden.delete(el.dataset.id) : hidden.add(el.dataset.id);
    L.hidden = [...hidden]; save();
    el.closest('.row').querySelector('.row-title').style.opacity = el.checked ? '' : '.45';
  },
  rate: el => { S.rate = Math.max(0, +el.value || 0); save(); },
  job: el => { S.job = el.value.trim().slice(0, 30); save(); },
  taxPct: el => { S.taxPct = Math.max(0, Math.min(60, +el.value || 0)); save(); },
  unpaidBreak: el => { S.unpaidBreak = Math.max(0, Math.min(120, +el.value || 0)); save(); },
  commute: el => { S.commute = Math.max(0, Math.min(180, +el.value || 0)); save(); },
  sleepWake: el => { if (el.value) { S.sleep = { ...sleepCfg(), wake: el.value }; save(); } },
  sleepNum: el => { const k = el.dataset.k, max = k === 'buffer' ? 90 : 180; S.sleep = { ...sleepCfg(), [k]: Math.max(0, Math.min(max, Math.round(+el.value || 0))) }; save(); },
  early: el => { S.early = Math.max(0, Math.min(60, +el.value || 0)); save(); },
  workAddr: el => { S.workAddr = el.value.trim(); save(); },
  payday: el => { S.payday = el.value; save(); },
  kit: el => { S.kit = el.value.split(',').map(x => x.trim()).filter(Boolean).join(', '); el.value = S.kit; save(); },
  wNba: el => { S.widgets.nba = el.checked; save(); },
  wAnime: el => { S.widgets.anime = el.checked; save(); },
  team: el => { S.team = el.value; save(); },
  stocks: el => { S.stocks = el.value; S.stocks = stockList().join(', '); el.value = S.stocks; save(); },
  wSpotify: el => { S.widgets = { ...S.widgets, spotify: el.checked }; SP = {}; save(); },
  spotifyId: el => { S.spotifyId = el.value.trim(); save(); },
  wPortfolio: el => { S.widgets = { ...S.widgets, portfolio: el.checked }; PF = {}; save(); },
  calUrl: el => {
    const v = el.value.trim();
    if (v && !/^(https|webcal):\/\//i.test(v)) return toast('That doesn’t look like a calendar link');
    S.calUrl = v; save(); CAL = {}; try { localStorage.removeItem('dash.cal'); } catch { }
    if (v) loadCal(true).then(() => S.tab === 'settings' && render()); else render();
  },
  name: el => { S.name = el.value.trim().slice(0, 24); save(); },
  focusMin: el => { S.focus.focusMin = Math.max(1, Math.min(180, +el.value || 25)); if (!S.focus.running && S.focus.mode === 'focus') S.focus.remaining = focusLen('focus'); save(); },
  breakMin: el => { S.focus.breakMin = Math.max(1, Math.min(60, +el.value || 5)); if (!S.focus.running && S.focus.mode === 'break') S.focus.remaining = focusLen('break'); save(); },
  waterGoal: el => { S.waterGoal = Math.max(1, Math.min(20, +el.value || 8)); save(); },
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  if (Date.now() - swipeEndedAt < 350 && el.closest('.swipe')) return;
  const fn = A[el.dataset.a]; if (!fn) return;
  if (el.tagName !== 'A') e.preventDefault();
  fn(el, e);
});
document.addEventListener('submit', e => { e.preventDefault(); FORMS[e.target.dataset.form]?.(e.target); });
document.addEventListener('input', e => INPUTS[e.target.dataset.input]?.(e.target));
document.addEventListener('change', e => {
  CHANGES[e.target.dataset.change]?.(e.target);
  if (e.target.id === 'imp-files' && e.target.files.length) { importImages(e.target.files); e.target.value = ''; }
  if (e.target.id === 'import-file' && e.target.files[0]) {
    e.target.files[0].text().then(txt => {
      const j = JSON.parse(txt), data = j.data || j;
      if (!Array.isArray(data.tasks) || !Array.isArray(data.habits)) throw new Error('bad');
      if (!confirm('Replace everything on this device with this backup?')) return;
      const d = DEFAULTS(); S = { ...d, ...data, focus: { ...d.focus, ...data.focus }, widgets: { ...d.widgets, ...data.widgets }, notify: { ...d.notify, ...data.notify } }; SNAP = { keys: {}, items: {} }; save(); applyTheme(); render(true); toast('Backup restored');
    }).catch(() => toast('That file isn’t a Dash backup'));
    e.target.value = '';
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.dataset.input === 'intention') e.target.blur();
  if (e.key === 'Escape') closeSheet();
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') { hiddenAt = Date.now(); return; }
  // Back after a while (or on a new day): the calendar goes back to today.
  if (!newDay() && hiddenAt && Date.now() - hiddenAt > 30 * 60e3 && idle()) calReset();
  if (S.focus.running && focusLeft() <= 0) focusComplete();
  if (!$('#sheet-root').innerHTML && !document.activeElement?.matches('input, textarea')) render();
  if (ghPoll) pollGithub();
  if (!S.calUrl && SY.vault) { CAL.ts = 0; loadCal().then(() => S.tab === 'settings' && softRender()); }
  loadWeather(); syncNow(); autoFrom();
});
addEventListener('online', syncNow);
setInterval(() => document.visibilityState === 'visible' && (syncNow(), loadWidgets()), 60e3);

/* =========================================================
   BOOT
   ========================================================= */
if (S.tab === 'settings') S.tab = 'home';
if (S.tab === 'money') { S.tab = 'home'; setHomeTab('money'); }
if (S.focus.running && focusLeft() <= 0) focusComplete(true);
applyTheme();
logShifts();
render(true);
queueReminders(6000);
setTimeout(autoFrom, 1500);
loadWeather();
syncNow();
// Returning from Google sign-in: the ID token arrives in the URL fragment.
if (location.hash.includes('id_token=') || location.hash.includes('error=')) {
  const h = new URLSearchParams(location.hash.slice(1));
  history.replaceState(null, '', location.pathname);
  if (h.get('id_token')) finishGoogle(h.get('id_token')); else toast('Google sign-in was cancelled');
}
// Returning from Spotify sign-in: ?code=…&state=… (or ?error=access_denied).
{ const q = new URLSearchParams(location.search);
  if (SPT.pending && (q.get('code') || q.get('error'))) { history.replaceState(null, '', location.pathname); q.get('code') ? spFinish(q.get('code'), q.get('state')) : (SPT = {}, spSave(), toast('Spotify sign-in was cancelled')); } }
// Notification taps arrive as ?routine=am / ?go=tasks (new window) or a message (Dash already open).
if (/[?&](routine|go)=/.test(location.search)) { const q = location.search; history.replaceState(null, '', location.pathname); setTimeout(() => openFromLink(q), 350); }
navigator.serviceWorker?.addEventListener('message', e => { if (e.data && e.data.open) openFromLink(e.data.open); });
// Home-screen shortcuts: ?add=task / ?add=note
const addParam = new URLSearchParams(location.search).get('add');
if (addParam) { history.replaceState(null, '', location.pathname); setTimeout(() => addParam === 'note' ? noteSheet() : quickAddSheet(), 350); }
setInterval(() => loadWeather(), 15 * 60e3);
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  // Pick up new versions by themselves: check whenever the app comes back to the front, and reload once the new files are ready.
  const hadSW = !!navigator.serviceWorker.controller; let swReloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadSW || swReloaded) return; swReloaded = true;
    const busy = () => { const el = document.activeElement; return el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName); };
    const go = () => { if (busy()) setTimeout(go, 3000); else location.reload(); }; go();
  });
  addEventListener('load', () => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
    const check = () => { if (document.visibilityState === 'visible') reg.update().catch(() => { }); };
    document.addEventListener('visibilitychange', check); setInterval(check, 30 * 6e4);
  }).catch(() => { }));
}

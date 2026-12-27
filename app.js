'use strict';

const $ = (s) => document.querySelector(s);
const audioA = new Audio(); audioA.preload = 'metadata';
const audioB = new Audio(); audioB.preload = 'metadata';
const onlineAudio = new Audio(); onlineAudio.preload = 'metadata';
let activeAudio = audioA;
let activeLocal = audioA;
let inactiveLocal = audioB;

const IC = {
  play: '<svg class="ic" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
  pause: '<svg class="ic" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>',
  repeat: '<svg class="ic" viewBox="0 0 24 24"><path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z"/></svg>',
  repeatOne: '<svg class="ic" viewBox="0 0 24 24"><path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4zM13 15V9h-1l-2 1v1h1.5v4H13z"/></svg>',
  prev: '<svg class="ic" viewBox="0 0 24 24"><path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/></svg>',
  next: '<svg class="ic" viewBox="0 0 24 24"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>'
};

const FONTS = {
  system: '-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text",system-ui,sans-serif',
  rounded: '"SF Pro Rounded",ui-rounded,"Hiragino Maru Gothic ProN","Nunito",system-ui,sans-serif',
  serif: 'Georgia,"Times New Roman","PT Serif",serif',
  mono: 'ui-monospace,"SF Mono","JetBrains Mono",Menlo,Consolas,monospace'
};

const I18N = {
  ru: {
    nav_home:'главная', nav_library:'медиатека', nav_search:'поиск', nav_settings:'настройки',
    home_shuffle:'перемешать', home_eq:'эквалайзер', home_quick:'quick play', home_recent:'недавние',
    home_empty:'добавь треки в медиатеку или найди в поиске',
    library_title:'медиатека',
    library_empty:'пока пусто. импортируй треки через папку или найди в поиске.',
    search_title:'поиск', search_placeholder:'трек, артист, альбом...', search_loading:'поиск...', search_nothing:'ничего не найдено',
    settings_title:'настройки', settings_appearance:'внешний вид', settings_theme:'тема', settings_accent:'акцент', settings_accent_color:'цвет акцента',
    settings_bg:'фон', settings_card_rounding:'скругление карточек', settings_mini:'мини-плеер', settings_mini_shape:'форма',
    settings_mini_buttons:'кнопки', settings_mini_progress:'прогресс', settings_scrub_wave:'амплитуда волны',
    settings_speed:'скорость', settings_crossfade:'кроссфейд', settings_library:'медиатека', settings_clear:'очистить медиатеку',
    settings_export:'экспорт медиатеки', settings_quality_badge:'бейдж качества', settings_cloud:'облако',
    settings_cloud_url:'url воркера', settings_cloud_token:'токен', settings_cloud_id:'id пользователя',
    settings_cloud_push:'↑ загрузить в облако', settings_cloud_pull:'↓ скачать из облака',
    settings_language:'язык', settings_remote:'remote json', settings_remote_btn:'загрузить',
    player_now:'сейчас играет', player_menu_title:'плеер', eq_title:'эквалайзер', sleep_title:'таймер сна',
    lyrics_loading:'загрузка...', lyrics_none:'текст не найден', lyrics_retry:'повторить',
    greeting_morning:'доброе утро', greeting_day:'добрый день', greeting_evening:'добрый вечер', greeting_night:'доброй ночи',
    toast_added:'добавлено', toast_error:'ошибка', toast_cleared:'очищено', toast_loaded:'загружено', toast_stream:'поток недоступен',
    toast_exported:'экспортировано', toast_pushed:'отправлено', toast_pulled:'получено', toast_sleep:'таймер сна выключен',
    confirm_clear:'удалить все треки из медиатеки?',
    sleep_off:'выкл', sleep_15:'15 мин', sleep_30:'30 мин', sleep_45:'45 мин', sleep_60:'1 час', sleep_end:'конец трека'
  },
  en: {
    nav_home:'home', nav_library:'library', nav_search:'search', nav_settings:'settings',
    home_shuffle:'shuffle', home_eq:'equalizer', home_quick:'quick play', home_recent:'recent',
    home_empty:'import tracks in library or search in search',
    library_title:'library',
    library_empty:'empty. tap folder icon to import or search in search.',
    search_title:'search', search_placeholder:'track, artist, album...', search_loading:'searching...', search_nothing:'nothing found',
    settings_title:'settings', settings_appearance:'appearance', settings_theme:'theme', settings_accent:'accent', settings_accent_color:'accent color',
    settings_bg:'background', settings_card_rounding:'card rounding', settings_mini:'mini player', settings_mini_shape:'shape',
    settings_mini_buttons:'buttons', settings_mini_progress:'progress', settings_scrub_wave:'wave amplitude',
    settings_speed:'speed', settings_crossfade:'crossfade', settings_library:'library', settings_clear:'clear library',
    settings_export:'export library', settings_quality_badge:'quality badge', settings_cloud:'cloud',
    settings_cloud_url:'worker url', settings_cloud_token:'token', settings_cloud_id:'user id',
    settings_cloud_push:'↑ push to cloud', settings_cloud_pull:'↓ pull from cloud',
    settings_language:'language', settings_remote:'remote json', settings_remote_btn:'load',
    player_now:'now playing', player_menu_title:'player', eq_title:'equalizer', sleep_title:'sleep timer',
    lyrics_loading:'loading...', lyrics_none:'lyrics not found', lyrics_retry:'retry',
    greeting_morning:'good morning', greeting_day:'good afternoon', greeting_evening:'good evening', greeting_night:'good night',
    toast_added:'added', toast_error:'error', toast_cleared:'cleared', toast_loaded:'loaded', toast_stream:'stream unavailable',
    toast_exported:'exported', toast_pushed:'pushed', toast_pulled:'pulled', toast_sleep:'sleep timer off',
    confirm_clear:'delete all tracks from library?',
    sleep_off:'off', sleep_15:'15 min', sleep_30:'30 min', sleep_45:'45 min', sleep_60:'1 hour', sleep_end:'end of track'
  }
};

let lang = 'ru';
const t = (k) => (I18N[lang] && I18N[lang][k]) || I18N.ru[k] || k;

const DEFAULT_SETTINGS = {
  theme: 'dark', accentMode: 'auto', accentColor: '#d8c7ff',
  bgStyle: 'charcoal', cardRounding: 22,
  buttonShape: 'pill', trackAlign: 'left',
  fontHead: 'system', fontHeadItalic: false, fontHeadBold: true,
  fontLyrics: 'system', fontLyricsItalic: false, fontLyricsBold: true,
  fontTime: 'mono', fontTimeItalic: false, fontTimeBold: true,
  miniShape: 'island', miniButtons: 'pause-next', miniProgress: 'wave',
  libView: 'list',
  scrubThick: 4, scrubThumb: 'dot', scrubWave: 1,
  activeLyric: 'glow', lyricsSize: 'medium',
  crossfade: 0, speed: 1, pitchWithSpeed: true, eqPreset: 'flat',
  eqBands: [0,0,0,0,0,0,0],
  qualityBadge: 'lossless',
  cloudUrl: '', cloudToken: '', cloudUserId: '', remoteUrl: '',
  lang: 'ru'
};

const state = {
  library: [], queue: [], index: -1,
  playing: false, shuffle: false, repeat: 0,
  lyricsOn: false, seeking: false,
  lyrics: null, lyricsTrackId: null,
  searchHistory: [],
  settings: { ...DEFAULT_SETTINGS },
  sleep: { mode: 'off', until: 0 }
};

const fmt = (s) => { if (!isFinite(s) || s < 0) s = 0; return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'); };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => crypto.randomUUID ? crypto.randomUUID() : (Date.now() + Math.random()).toString(36);
const withTimeout = (p, ms) => Promise.race([Promise.resolve(p).catch(() => null), new Promise(r => setTimeout(() => r(null), ms))]);
const colorCss = (c) => !c ? '#2d2246' : (typeof c === 'string' ? c : `hsl(${c.h},${c.s}%,${c.l}%)`);
const hashColor = (str) => { let h=0; for (let i=0;i<(str||'').length;i++) h=(h*31+str.charCodeAt(i))>>>0; return { h:255+(h%45), s:72, l:62 }; };

function greetingText() {
  const h = new Date().getHours();
  if (h < 5) return t('greeting_night');
  if (h < 12) return t('greeting_morning');
  if (h < 18) return t('greeting_day');
  return t('greeting_evening');
}
function monthLabel(ts) {
  const d = new Date(ts), now = new Date();
  if (d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth())
    return lang === 'ru' ? 'в этом месяце' : 'this month';
  return d.toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'en-US', { month: 'long', year: 'numeric' });
}

let toastTimer;
function showToast(msg) {
  const el = $('#toast'); if (!el) return;
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

function parseName(fn) {
  let b = fn.replace(/\.[^.]+$/, '').replace(/_/g, ' ').trim();
  const i = b.indexOf(' - ');
  if (i > 0) return { artists: b.slice(0, i).trim(), name: b.slice(i + 3).trim() };
  return { artists: '', name: b };
}
const readTags = (file) => new Promise(r => {
  if (!window.jsmediatags) return r(null);
  try { window.jsmediatags.read(file, { onSuccess: t => r(t.tags || null), onError: () => r(null) }); } catch { r(null); }
});
const dataURL = (blob) => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(blob); });
const probeDuration = (url) => new Promise(res => {
  const a = new Audio(); a.preload = 'metadata'; a.src = url;
  a.addEventListener('loadedmetadata', () => res(a.duration || 0), { once: true });
  a.addEventListener('error', () => res(0), { once: true });
});

async function fetchJSON(url, opts) {
  try { const r = await fetch(url, opts); if (!r.ok) return null; return await r.json(); } catch { return null; }
}
const CORS_PROXIES = [
  u => 'https://api.codetabs.com/v1/proxy?quest=' + encodeURIComponent(u),
  u => 'https://corsproxy.io/?url=' + encodeURIComponent(u),
  u => 'https://api.allorigins.win/raw?url=' + encodeURIComponent(u)
];
async function fetchJSONProxy(url) {
  const direct = await fetchJSON(url);
  if (direct) return direct;
  for (const p of CORS_PROXIES) { const res = await fetchJSON(p(url)); if (res) return res; }
  return null;
}
async function fetchBlob(src) {
  try { const r = await fetch(src, { mode: 'cors' }); if (r.ok) return await r.blob(); } catch {}
  for (const p of CORS_PROXIES) { try { const r = await fetch(p(src)); if (r.ok) return await r.blob(); } catch {} }
  return null;
}

async function colorFrom(src) {
  if (!src) return null;
  try {
    const blob = await fetchBlob(src); if (!blob) return null;
    const url = URL.createObjectURL(blob);
    const img = new Image(); img.src = url; await img.decode();
    const c = document.createElement('canvas'); c.width = c.height = 24;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0, 24, 24);
    const d = x.getImageData(0, 0, 24, 24).data;
    let R=0,G=0,B=0,n=0;
    for (let i=0;i<d.length;i+=4){ R+=d[i]; G+=d[i+1]; B+=d[i+2]; n++; }
    R/=n*255; G/=n*255; B/=n*255;
    const mx=Math.max(R,G,B), mn=Math.min(R,G,B);
    let h=0,s=0,l=(mx+mn)/2;
    if (mx!==mn) {
      const d0=mx-mn;
      s = l>.5 ? d0/(2-mx-mn) : d0/(mx+mn);
      if (mx===R) h=((G-B)/d0)%6;
      else if (mx===G) h=(B-R)/d0+2;
      else h=(R-G)/d0+4;
      h=(h*60+360)%360;
    }
    s=Math.min(1,Math.max(.45,s)); l=Math.min(.76,Math.max(.62,l));
    URL.revokeObjectURL(url);
    return { h:Math.round(h), s:Math.round(s*100), l:Math.round(l*100) };
  } catch { return null; }
}
function bgBase() { return state.settings.theme === 'light' ? '#f6f1ff' : '#000000'; }
function applyAccentFromColor(c) {
  if (!c) return;
  const col = typeof c === 'string' ? hashColor(c) : c;
  const base = bgBase();
  document.documentElement.style.setProperty('--primary', `hsl(${col.h},${col.s}%,${col.l}%)`);
  document.documentElement.style.setProperty('--primary-container', `hsl(${col.h},${Math.round(col.s*.55)}%,${Math.round(col.l*.42)}%)`);
  document.documentElement.style.setProperty('--on-primary', `hsl(${col.h},${Math.round(col.s*.6)}%,${Math.round(col.l*.22)}%)`);
  document.documentElement.style.setProperty('--on-primary-container', `hsl(${col.h},${Math.round(col.s*.7)}%,${Math.round(Math.min(92,col.l+22))}%)`);
  const fb=$('#fullBg'); if(fb) fb.style.background=`radial-gradient(circle at 50% 25%,hsl(${col.h},${col.s}%,${col.l}%),${base} 72%)`;
}
function applyAccentPreset(hex) {
  const base = bgBase();
  document.documentElement.style.setProperty('--primary', hex);
  document.documentElement.style.setProperty('--primary-container', '#4f378b');
  document.documentElement.style.setProperty('--on-primary', '#2b1558');
  document.documentElement.style.setProperty('--on-primary-container', '#eaddff');
  const fb=$('#fullBg'); if(fb) fb.style.background=`radial-gradient(circle at 50% 25%,${hex},${base} 72%)`;
}

let db;
const DB_NAME = 'lume-v3';
const openDB = () => new Promise((res, rej) => {
  const r = indexedDB.open(DB_NAME, 1);
  r.onupgradeneeded = () => {
    const d = r.result;
    if (!d.objectStoreNames.contains('meta')) d.createObjectStore('meta', { keyPath: 'id' });
    if (!d.objectStoreNames.contains('audio')) d.createObjectStore('audio', { keyPath: 'id' });
  };
  r.onsuccess = () => res(r.result);
  r.onerror = () => rej(r.error);
});
const dbMetaAll = () => new Promise(r => { if (!db) return r([]); try { const q = db.transaction('meta','readonly').objectStore('meta').getAll(); q.onsuccess = () => r(q.result||[]); q.onerror = () => r([]); } catch { r([]); } });
const dbMetaPut = (m) => new Promise((res, rej) => { if (!db) return res(); try { const q = db.transaction('meta','readwrite').objectStore('meta').put(m); q.onsuccess = () => res(); q.onerror = () => rej(q.error); } catch (e) { rej(e); } });
const dbMetaClear = () => new Promise(r => { if (!db) return r(); try { const q = db.transaction('meta','readwrite').objectStore('meta').clear(); q.onsuccess = () => r(); q.onerror = () => r([]); } catch { r([]); } });
const dbAudioPut = (a) => new Promise((res, rej) => { if (!db) return res(); try { const q = db.transaction('audio','readwrite').objectStore('audio').put(a); q.onsuccess = () => res(); q.onerror = () => rej(q.error); } catch (e) { rej(e); } });
const dbAudioGet = (id) => new Promise(r => { if (!db) return r(null); try { const q = db.transaction('audio','readonly').objectStore('audio').get(id); q.onsuccess = () => r(q.result||null); q.onerror = () => r(null); } catch { r(null); } });
const dbAudioClear = () => new Promise(r => { if (!db) return r(); try { const q = db.transaction('audio','readwrite').objectStore('audio').clear(); q.onsuccess = () => r(); q.onerror = () => r([]); } catch { r([]); } });

let audioCtx, srcA, srcB, srcOnline, gainA, gainB, gainOnline, eqFilters=[], masterGain;
let audioReady = false, onlineCorsBypass = false;
function ensureAudioGraph() {
  if (audioReady) return;
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    srcA = audioCtx.createMediaElementSource(audioA);
    srcB = audioCtx.createMediaElementSource(audioB);
    gainA = audioCtx.createGain(); gainA.gain.value = 1;
    gainB = audioCtx.createGain(); gainB.gain.value = 1;
    const mix = audioCtx.createGain();
    srcA.connect(gainA).connect(mix);
    srcB.connect(gainB).connect(mix);
    try {
      onlineAudio.crossOrigin = 'anonymous';
      srcOnline = audioCtx.createMediaElementSource(onlineAudio);
      gainOnline = audioCtx.createGain(); gainOnline.gain.value = 1;
      srcOnline.connect(gainOnline).connect(mix);
    } catch {
      onlineCorsBypass = true;
    }
    const freqs = [60, 170, 310, 600, 1000, 3000, 12000];
    let node = mix;
    eqFilters = freqs.map((f, i) => {
      const bq = audioCtx.createBiquadFilter();
      bq.type = i===0 ? 'lowshelf' : i===freqs.length-1 ? 'highshelf' : 'peaking';
      bq.frequency.value = f; bq.Q.value = 1; bq.gain.value = state.settings.eqBands[i] || 0;
      node.connect(bq); node = bq; return bq;
    });
    masterGain = audioCtx.createGain(); masterGain.gain.value = 1;
    node.connect(masterGain).connect(audioCtx.destination);
    audioReady = true;
  } catch {
    onlineCorsBypass = true;
  }
}
function setEqBand(i, v) { state.settings.eqBands[i] = v; if (eqFilters[i]) eqFilters[i].gain.value = v; }
function applySpeed() {
  const rate = Number(state.settings.speed) || 1;
  const preserve = !state.settings.pitchWithSpeed;
  [audioA, audioB, onlineAudio].forEach(a => {
    a.defaultPlaybackRate = rate;
    a.playbackRate = rate;
    a.preservesPitch = preserve;
    a.webkitPreservesPitch = preserve;
  });
}
function resumeCtx() { if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(()=>{}); }

function normalizeStreamUrl(tr) {
  let u = tr?.url || tr?.streamUrl || tr?.audioUrl || '';
  if (!u && tr?.cloudKey && state.settings.cloudUrl) {
    u = `${state.settings.cloudUrl.replace(/\/$/, '')}/stream/${encodeURIComponent(tr.cloudKey)}`;
  }
  if (typeof u === 'string' && u.startsWith('http://')) {
    u = 'https://' + u.slice(7);
  }
  return u || null;
}

let crossfadeToken = 0;
async function switchTrack(track) {
  if (!track) return;
  const old = activeAudio;
  const cf = state.settings.crossfade || 0;
  ensureAudioGraph();
  resumeCtx();

  if (track.online) {
    try { old.pause(); } catch {}
    const streamUrl = normalizeStreamUrl(track);
    if (!streamUrl) { state.playing = false; updatePlayUI(); showToast(t('toast_stream')); return; }
    track.url = streamUrl;
    onlineAudio.src = streamUrl;
    onlineAudio.volume = 1;
    activeAudio = onlineAudio;
    applySpeed();
    try {
      await onlineAudio.play();
      state.playing = true;
    } catch {
      try {
        onlineAudio.removeAttribute('crossorigin');
        onlineAudio.src = streamUrl;
        onlineCorsBypass = true;
        await onlineAudio.play();
        state.playing = true;
      } catch {
        state.playing = false;
        showToast(t('toast_stream'));
      }
    }
    updatePlayUI();
    return;
  }

  const oldLocal = activeLocal;
  const next = inactiveLocal;
  next.src = track.url; next.volume = 1;
  applySpeed();
  const token = ++crossfadeToken;
  const running = audioReady && audioCtx && audioCtx.state === 'running';
  const now = audioCtx ? audioCtx.currentTime : 0;
  const doCrossfade = cf > 0 && running && old === oldLocal && !old.paused && oldLocal !== next;
  if (audioReady && gainA && gainB) {
    const oldGain = oldLocal === audioA ? gainA : gainB;
    const newGain = next === audioA ? gainA : gainB;
    oldGain.gain.cancelScheduledValues(now);
    newGain.gain.cancelScheduledValues(now);
    if (doCrossfade) {
      newGain.gain.setValueAtTime(0, now);
      newGain.gain.linearRampToValueAtTime(1, now + cf);
      oldGain.gain.setValueAtTime(1, now);
      oldGain.gain.linearRampToValueAtTime(0, now + cf);
    } else {
      newGain.gain.setValueAtTime(1, now);
      oldGain.gain.setValueAtTime(1, now);
      try { old.pause(); } catch {}
    }
  } else {
    try { old.pause(); } catch {}
  }
  activeLocal = next; inactiveLocal = oldLocal; activeAudio = next;
  try {
    await next.play();
    state.playing = true;
  } catch {
    resumeCtx();
    try { await next.play(); state.playing = true; }
    catch { state.playing = false; showToast(t('toast_stream')); }
  }
  updatePlayUI();
  if (doCrossfade) {
    setTimeout(() => { if (crossfadeToken === token) { try { old.pause(); } catch {} } }, cf * 1000 + 100);
  }
}

const parseLRC = (lrc) => {
  const out = []; let offset = 0;
  for (const raw of lrc.split('\n')) {
    const line = raw.trim(); if (!line) continue;
    const off = line.match(/^\[offset:([+-]?\d+)\]$/i);
    if (off) { offset = parseInt(off[1], 10) / 1000; continue; }
    const tags = [...line.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)];
    if (!tags.length) continue;
    const text = line.replace(/\[(\d+):(\d+(?:\.\d+)?)\]/g, '').trim();
    if (!text) continue;
    for (const m of tags) { const time = parseInt(m[1], 10) * 60 + parseFloat(m[2]) + offset; out.push({ t: time, text }); }
  }
  return out.sort((a, b) => a.t - b.t);
};
async function lyricsLRCLIB(track) {
  const artist = (track.artists || '').split(',')[0].trim();
  const title = (track.name || '').replace(/\(.*?\)|\[.*?\]/g, '').trim();
  const p = new URLSearchParams({ track_name: title || track.name, artist_name: artist });
  if (track.duration) p.set('duration', String(Math.round(track.duration)));
  const direct = await withTimeout(fetchJSON('https://lrclib.net/api/get?' + p.toString()), 4500);
  const data = direct || await withTimeout(fetchJSONProxy('https://lrclib.net/api/get?' + p.toString()), 4500);
  if (data?.syncedLyrics) return { synced: true, lines: parseLRC(data.syncedLyrics) };
  if (data?.plainLyrics) return { synced: false, lines: data.plainLyrics.split('\n').filter(Boolean).map(text => ({ t: null, text })) };
  const search = await withTimeout(fetchJSON('https://lrclib.net/api/search?' + new URLSearchParams({ q: `${artist} ${title}`.trim() })), 4500);
  const hit = Array.isArray(search) ? search.find(x => x.syncedLyrics || x.plainLyrics) : null;
  if (hit?.syncedLyrics) return { synced: true, lines: parseLRC(hit.syncedLyrics) };
  if (hit?.plainLyrics) return { synced: false, lines: hit.plainLyrics.split('\n').filter(Boolean).map(text => ({ t: null, text })) };
  return null;
}
async function lyricsOVH(track) {
  const artist = encodeURIComponent((track.artists || '').split(',')[0].trim());
  const title = encodeURIComponent((track.name || '').replace(/\(.*?\)|\[.*?\]/g, '').trim());
  if (!artist || !title) return null;
  const data = await withTimeout(fetchJSON(`https://api.lyrics.ovh/v1/${artist}/${title}`), 4500);
  if (data?.lyrics) {
    return {
      synced: false,
      lines: data.lyrics.split('\n').map(l => l.trim()).filter(Boolean).map(text => ({ t: null, text }))
    };
  }
  return null;
}

let lyricsRaf = null, lyricsState = null, lyricsReqToken = 0, lyricsScrollY = 0;
function stopLyricsLoop() { if (lyricsRaf) cancelAnimationFrame(lyricsRaf); lyricsRaf = null; }
function startLyricsLoop() {
  stopLyricsLoop();
  if (!state.lyrics?.synced || !lyricsState || !state.lyricsOn) return;
  const el = $('#lyricsContent'), view = $('#lyricsView');
  if (!el || !view) return;
  const lines = state.lyrics.lines;
  const tick = () => {
    if (!state.lyricsOn || !state.lyrics?.synced || !lyricsState) { lyricsRaf = null; return; }
    const tr = state.queue[state.index];
    const time = (activeAudio.currentTime || 0) + (tr?.lyricsOffset || 0);
    const firstT = lines[0]?.t ?? 0;
    const beforeIntro = time < firstT - 0.35;
    let idx = -1;
    if (!beforeIntro) {
      idx = 0;
      for (let i = 0; i < lines.length; i++) { if (lines[i].t <= time) idx = i; else break; }
    }
    const cur = idx >= 0 ? lyricsState.offsets[idx] : null;
    if (cur) {
      const targetY = Math.min(0, view.clientHeight * 0.24 - cur.top);
      lyricsScrollY += (targetY - lyricsScrollY) * 0.14;
      el.style.transform = `translate3d(0,${lyricsScrollY.toFixed(2)}px,0)`;
    } else {
      lyricsScrollY += (0 - lyricsScrollY) * 0.14;
      el.style.transform = `translate3d(0,${lyricsScrollY.toFixed(2)}px,0)`;
    }
    if (idx !== lyricsState.active) {
      lyricsState.active = idx;
      lyricsState.els.forEach((n, i) => n.classList.toggle('active', i === idx));
    }
    lyricsRaf = requestAnimationFrame(tick);
  };
  lyricsRaf = requestAnimationFrame(tick);
}
function renderLyrics(msg) {
  const el = $('#lyricsContent'), view = $('#lyricsView');
  if (!el || !view) return;
  stopLyricsLoop(); lyricsState = null; lyricsScrollY = 0;
  if (msg === t('lyrics_loading')) {
    el.innerHTML = `<div class="lyric-skel">${Array.from({length:7},()=>'<div class="lyric-skel-line"></div>').join('')}</div>`;
    view.classList.remove('synced'); view.classList.add('unsynced'); return;
  }
  if (msg) {
    el.innerHTML = `<div class="lyric-empty">${esc(msg)}<br><button class="lyric-retry pressable" id="retryLyrics">${esc(t('lyrics_retry'))}</button></div>`;
    $('#retryLyrics')?.addEventListener('click', () => { if (state.index >= 0) loadLyrics(state.queue[state.index], true); });
    view.classList.remove('synced'); view.classList.add('unsynced'); return;
  }
  if (!state.lyrics?.lines?.length) {
    el.innerHTML = `<div class="lyric-empty">${esc(t('lyrics_none'))}<br><button class="lyric-retry pressable" id="retryLyrics">${esc(t('lyrics_retry'))}</button></div>`;
    $('#retryLyrics')?.addEventListener('click', () => { if (state.index >= 0) loadLyrics(state.queue[state.index], true); });
    return;
  }
  const synced = !!state.lyrics.synced;
  el.innerHTML = state.lyrics.lines.map((l) => `<div class="lyric-line" data-t="${l.t ?? ''}">${esc(l.text)}</div>`).join('');
  view.classList.toggle('synced', synced); view.classList.toggle('unsynced', !synced);
  el.style.transform = 'translate3d(0,0,0)';
  requestAnimationFrame(async () => {
    if (document.fonts?.ready) { try { await document.fonts.ready; } catch {} }
    const els = [...el.querySelectorAll('.lyric-line')];
    lyricsState = { els, offsets: els.map(e => ({ top: e.offsetTop, height: e.offsetHeight })), active: -999 };
    if (synced) {
      els.forEach(n => n.addEventListener('click', () => { const tt = parseFloat(n.dataset.t); if (!isNaN(tt) && activeAudio.duration) activeAudio.currentTime = tt; }));
      if (state.lyricsOn) startLyricsLoop();
    }
  });
}
async function loadLyrics(track, force) {
  if (!track) return;
  if (!force && state.lyricsTrackId === track.id && state.lyrics) { renderLyrics(); return; }
  const token = ++lyricsReqToken;
  state.lyrics = null; state.lyricsTrackId = track.id;
  renderLyrics(t('lyrics_loading'));
  const guard = setTimeout(() => {
    if (token === lyricsReqToken && !state.lyrics) renderLyrics(t('lyrics_none'));
  }, 8000);
  for (const fn of [lyricsLRCLIB, lyricsOVH]) {
    try {
      const res = await fn(track);
      if (token !== lyricsReqToken) { clearTimeout(guard); return; }
      if (res?.lines?.length) {
        clearTimeout(guard);
        state.lyrics = res;
        renderLyrics();
        return;
      }
    } catch {}
  }
  clearTimeout(guard);
  if (token === lyricsReqToken) renderLyrics(t('lyrics_none'));
}

async function itunesSearch(q) {
  const data = await new Promise(resolve => {
    const cb = '__jp_' + Math.random().toString(36).slice(2);
    const s = document.createElement('script');
    let done = false;
    const finish = (v) => { if (done) return; done = true; try { delete window[cb]; } catch {} s.remove(); resolve(v); };
    setTimeout(() => finish(null), 7000);
    window[cb] = (d) => finish(d);
    s.onerror = () => finish(null);
    s.src = `https://itunes.apple.com/search?term=${encodeURIComponent(q)}&media=music&entity=song&limit=12&callback=${cb}`;
    document.body.appendChild(s);
  });
  return data?.results || [];
}
async function deezerSearch(q) { return (await fetchJSONProxy(`https://api.deezer.com/search?q=${encodeURIComponent(q)}&limit=10`))?.data || []; }
async function archiveSearch(q) {
  const url = `https://archive.org/advancedsearch.php?q=${encodeURIComponent(q+' AND mediatype:(audio)')}&fl[]=identifier&fl[]=title&fl[]=creator&fl[]=year&rows=12&page=1&output=json&sort[]=downloads desc`;
  const docs = (await fetchJSONProxy(url))?.response?.docs || [];
  return docs.map(d => ({
    name: d.title || d.identifier, artists: Array.isArray(d.creator)? d.creator.join(', ') : (d.creator||''),
    album: d.year || '', duration: 0, cover: `https://archive.org/services/img/${encodeURIComponent(d.identifier)}`,
    source: 'Archive', iaId: d.identifier, online: true
  }));
}
const PIPED = ['https://pipedapi.kavin.rocks','https://pipedapi.adminforge.de','https://api.piped.private.coffee'];
async function youtubeSearch(q) {
  for (const base of PIPED) {
    const data = await withTimeout(fetchJSONProxy(`${base}/search?q=${encodeURIComponent(q)}&filter=music_songs`), 4500);
    if (data?.items?.length) {
      return data.items.filter(x => x.url && x.url.includes('watch')).slice(0,10).map(x => {
        const id = (x.url.match(/[?&]v=([^&]+)/)||[])[1] || x.url.split('/').pop();
        return { name:x.title, artists:x.uploaderName||'', album:'', duration:x.duration||0,
          cover:x.thumbnail||`https://i.ytimg.com/vi/${id}/mqdefault.jpg`, source:'YouTube', ytId:id, online:true };
      });
    }
  }
  return [];
}
async function resolveArchive(id) {
  const files = (await withTimeout(fetchJSONProxy(`https://archive.org/metadata/${encodeURIComponent(id)}`), 8000))?.files || [];
  const audio = files.filter(f => /\.(mp3|m4a|ogg|oga|flac|wav)$/i.test(f.name||''));
  const pick = audio.find(f => /\.mp3$/i.test(f.name)) || audio.find(f => /\.m4a$/i.test(f.name)) || audio[0];
  if (!pick) return null;
  return `https://archive.org/download/${encodeURIComponent(id)}/${pick.name.split('/').map(encodeURIComponent).join('/')}`;
}
async function resolveYouTube(id) {
  for (const base of PIPED) {
    const streams = (await withTimeout(fetchJSONProxy(`${base}/streams/${id}`), 5000))?.audioStreams || [];
    if (streams.length) {
      const s = streams.sort((a,b)=>(b.bitrate||0)-(a.bitrate||0))[0];
      if (s?.url) return s.url;
    }
  }
  return null;
}

function getQuality(tr) {
  if (tr.online) return null;
  const ext = (tr.fileName || '').split('.').pop().toUpperCase();
  const lossless = ['FLAC','WAV','ALAC','AIFF'].includes(ext);
  return { ext, lossless, bitrate: tr.bitrate || null };
}
function estimateBitrate(sizeBytes, duration) { return (!sizeBytes || !duration) ? null : Math.round((sizeBytes * 8 / duration) / 1000); }
function playFromLibrary(i) { state.queue = state.library.slice(); playIndex(i); }

function renderHome() {
  const g = $('#greeting'); if (g) g.textContent = greetingText();
  const qg = $('#quickGrid'), rec = $('#recentList');
  if (!qg || !rec) return;
  if (!state.library.length) {
    qg.innerHTML = `<div class="empty-mini">${esc(t('home_empty'))}</div>`;
    rec.innerHTML = ''; return;
  }
  qg.innerHTML = state.library.slice(0,6).map((tr,i)=>`
    <div class="quick-item pressable" data-i="${i}">
      <div class="quick-cover" style="background:${colorCss(tr.color)}">${tr.cover?`<img src="${tr.cover}" loading="lazy">`:esc((tr.name||'?')[0].toUpperCase())}</div>
      <div class="quick-name">${esc(tr.name)}</div>
    </div>`).join('');
  qg.querySelectorAll('.quick-item').forEach(el => el.addEventListener('click', () => playFromLibrary(+el.dataset.i)));

  rec.innerHTML = state.library.slice(0,5).map((tr,i)=>`
    <div class="recent-item pressable" data-i="${i}">
      <div class="recent-cover" style="background:${colorCss(tr.color)}">${tr.cover?`<img src="${tr.cover}" loading="lazy">`:esc((tr.name||'?')[0].toUpperCase())}</div>
      <div class="recent-info">
        <div class="recent-name">${esc(tr.name)}${tr.online?`<span class="src-tag">${esc(tr.source||'cloud')}</span>`:''}</div>
        <div class="recent-artist">${esc(tr.artists||'—')}</div>
      </div>
    </div>`).join('');
  rec.querySelectorAll('.recent-item').forEach(el => el.addEventListener('click', () => playFromLibrary(+el.dataset.i)));
  bindPressables();
}

function qualityBadgeInline(tr) {
  const mode = state.settings.qualityBadge;
  if (mode === 'hidden' || tr.online) return '';
  const q = getQuality(tr); if (!q) return '';
  if (mode === 'lossless' && !q.lossless) return '';
  if (mode === 'bitrate' && q.bitrate) return ` · ${q.ext} ${q.bitrate}kbps`;
  return ` · ${q.ext}`;
}
function qualityBadgeFull(tr) {
  const mode = state.settings.qualityBadge;
  if (mode === 'hidden' || tr.online) return null;
  const q = getQuality(tr); if (!q) return null;
  if (mode === 'lossless' && !q.lossless) return null;
  if (mode === 'bitrate') return q.bitrate ? `${q.ext} · ${q.bitrate}kbps` : q.ext;
  return q.ext;
}

function renderLibrary() {
  const el = $('#libraryList'); if (!el) return;
  if (!state.library.length) {
    el.innerHTML = `<div class="empty-mini" style="margin-top:20px">${esc(t('library_empty'))}</div>`; return;
  }
  const activeId = state.queue[state.index]?.id;
  const isGrid = state.settings.libView === 'grid3';
  const groups = []; let curKey = null, cur = null;
  state.library.forEach((tr,i) => {
    const key = tr.addedAt ? monthLabel(tr.addedAt) : (lang==='ru'?'ранее':'earlier');
    if (key !== curKey) { cur = { title:key, items:[] }; groups.push(cur); curKey = key; }
    cur.items.push({ tr, i });
  });
  el.innerHTML = groups.map(g => {
    if (isGrid) {
      return `<div class="group-title">${esc(g.title)}</div><div class="lib-group-grid">${g.items.map(({tr,i})=>`
        <div class="lib-card pressable ${tr.id===activeId?'playing':''}" data-i="${i}">
          <div class="lib-card-cover" style="background:${colorCss(tr.color)}">${tr.cover?`<img src="${tr.cover}" loading="lazy">`:esc((tr.name||'?')[0].toUpperCase())}</div>
          <div class="lib-card-title">${esc(tr.name)}</div>
          <div class="lib-card-sub">${esc(tr.artists || (tr.online ? (tr.source||'cloud') : '—'))}</div>
        </div>`).join('')}</div>`;
    }
    return `<div class="group-title">${esc(g.title)}</div>${g.items.map(({tr,i})=>`
      <div class="lib-row pressable ${tr.id===activeId?'playing':''}" data-i="${i}">
        <div class="lib-cover" style="background:${colorCss(tr.color)}">${tr.cover?`<img src="${tr.cover}" loading="lazy">`:esc((tr.name||'?')[0].toUpperCase())}</div>
        <div class="lib-info">
          <div class="lib-name">${esc(tr.name)}${tr.online?`<span class="src-tag">${esc(tr.source||'cloud')}</span>`:''}</div>
          <div class="lib-sub">${esc(tr.artists||'—')}${qualityBadgeInline(tr)}</div>
        </div>
        <button class="lib-play pressable">${IC.play}</button>
      </div>`).join('')}`;
  }).join('');
  el.querySelectorAll('.lib-row,.lib-card').forEach(row => {
    const i = +row.dataset.i;
    row.addEventListener('click', () => playFromLibrary(i));
    row.querySelector('.lib-play')?.addEventListener('click', e => { e.stopPropagation(); playFromLibrary(i); });
  });
  bindPressables();
}

function renderAll() {
  try { renderHome(); } catch (e) { console.error(e); }
  try { renderLibrary(); } catch (e) { console.error(e); }
}

function updatePlayUI() {
  const mp=$('#miniPlay'), pb=$('#playBtn'), fp=$('#fullPlayer');
  if (mp) mp.innerHTML = state.playing ? IC.pause : IC.play;
  if (pb) pb.innerHTML = state.playing ? IC.pause : IC.play;
  if (fp) fp.classList.toggle('paused', !state.playing);
}
function updateRepeatUI() {
  const rb = $('#repeatBtn'); if (!rb) return;
  rb.innerHTML = state.repeat===2 ? IC.repeatOne : IC.repeat;
  rb.classList.toggle('on', state.repeat>0);
}
function applyMiniButtons() {
  const mode = state.settings.miniButtons;
  const playBtn = $('#miniPlay'), nextBtn = $('#miniNext');
  if (!playBtn || !nextBtn) return;
  if (mode === 'none') { playBtn.classList.add('hide'); nextBtn.classList.add('hide'); return; }
  playBtn.classList.remove('hide');
  if (mode === 'pause-only') { nextBtn.classList.add('hide'); return; }
  nextBtn.classList.remove('hide');
  nextBtn.innerHTML = mode === 'pause-prev' ? IC.prev : IC.next;
  nextBtn.dataset.action = mode === 'pause-prev' ? 'prev' : 'next';
}
function updateMediaSession(track) {
  if (!('mediaSession' in navigator) || !track) return;
  try {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.name || '', artist: track.artists || '', album: track.album || '',
      artwork: track.cover ? [{ src: track.cover, sizes: '512x512', type: 'image/jpeg' }] : []
    });
    navigator.mediaSession.setActionHandler('play', () => togglePlay());
    navigator.mediaSession.setActionHandler('pause', () => togglePlay());
    navigator.mediaSession.setActionHandler('previoustrack', () => prevTrack());
    navigator.mediaSession.setActionHandler('nexttrack', () => nextTrack(false));
  } catch {}
}
function updateNowPlaying() {
  const tr = state.queue[state.index]; if (!tr) return;
  $('#miniPlayer')?.classList.remove('hidden');
  const cover = tr.cover || '';
  const mc = $('#miniCover'); if (mc) { if (cover) mc.src = cover; else mc.removeAttribute('src'); mc.style.background = colorCss(tr.color); }
  const fc = $('#fullCover'); if (fc) { if (cover) fc.src = cover; else fc.removeAttribute('src'); fc.style.background = colorCss(tr.color); }
  if ($('#miniTitle')) $('#miniTitle').textContent = tr.name;
  if ($('#miniArtist')) $('#miniArtist').textContent = tr.artists || (tr.online ? (tr.source||'cloud') : '—');
  if ($('#fullTitle')) $('#fullTitle').textContent = tr.name;
  if ($('#fullArtist')) $('#fullArtist').textContent = tr.artists || (tr.online ? (tr.source||'cloud') : '—');
  const qb = $('#qualityBadge');
  if (qb) { const q = qualityBadgeFull(tr); qb.textContent = q || ''; qb.classList.toggle('hidden', !q); }
  const fbb = $('#fullBgBlur'); if (fbb) fbb.style.backgroundImage = cover ? `url(${cover})` : 'none';
  updatePlayUI(); applyMiniButtons(); updateMediaSession(tr);
}

let waveAnimRaf = null, wavePhase = 0;
function drawMiniWave() {
  const canvas = $('#miniWave'); if (!canvas) return;
  const progress = activeAudio.duration ? Math.max(0, Math.min(1, activeAudio.currentTime / activeAudio.duration)) : 0;
  const amp = state.settings.miniProgress === 'wave' ? (state.settings.scrubWave ?? 1) : 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.clientWidth * dpr, h = canvas.clientHeight * dpr;
  if (!w || !h) return;
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, w, h);
  const primary = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#d8c7ff';
  const trackCol = getComputedStyle(document.documentElement).getPropertyValue('--line-track').trim() || 'rgba(255,255,255,.2)';
  const midY = h / 2;
  const px = w * progress;
  if (state.settings.miniProgress === 'wave' && amp > 0) {
    const period = 28 * dpr, ampPx = amp * dpr;
    const drawWave = (color, clipW) => {
      ctx.save();
      if (clipW != null) { ctx.beginPath(); ctx.rect(0, 0, clipW, h); ctx.clip(); }
      ctx.strokeStyle = color; ctx.lineWidth = 1.6 * dpr; ctx.lineCap = 'round';
      ctx.beginPath();
      for (let x = 0; x <= w + period; x += period / 8) {
        const y = midY + Math.sin(x / period * Math.PI * 2 + wavePhase) * ampPx;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke(); ctx.restore();
    };
    drawWave(trackCol, null);
    drawWave(primary, px);
  } else if (state.settings.miniProgress === 'line') {
    ctx.fillStyle = trackCol;
    ctx.fillRect(0, midY - 1 * dpr, w, 2 * dpr);
    ctx.fillStyle = primary;
    ctx.fillRect(0, midY - 1 * dpr, px, 2 * dpr);
  }
}
function startWaveAnim() {
  if (waveAnimRaf || state.settings.miniProgress !== 'wave') return;
  const tick = () => {
    if (!state.playing || state.settings.miniProgress !== 'wave') { waveAnimRaf = null; return; }
    wavePhase += 0.08;
    drawMiniWave();
    waveAnimRaf = requestAnimationFrame(tick);
  };
  waveAnimRaf = requestAnimationFrame(tick);
}
function stopWaveAnim() { if (waveAnimRaf) cancelAnimationFrame(waveAnimRaf); waveAnimRaf = null; }

let playToken = 0;
async function playIndex(i) {
  const tr = state.queue[i]; if (!tr) return;
  const token = ++playToken;
  state.index = i;
  ensureAudioGraph(); resumeCtx();
  updateNowPlaying();
  if (tr.online) {
    let u = normalizeStreamUrl(tr);
    if (!u) {
      if (tr.ytId) u = await resolveYouTube(tr.ytId);
      else if (tr.iaId) u = await resolveArchive(tr.iaId);
      if (token !== playToken) return;
      if (!u) { showToast(t('toast_stream')); return; }
      tr.url = u;
    }
  } else if (!tr.url && tr.id) {
    const a = await dbAudioGet(tr.id);
    if (a?.data) {
      const blob = new Blob([a.data], { type: a.mime || 'audio/mpeg' });
      tr.url = URL.createObjectURL(blob);
      tr.blob = new File([blob], a.fileName || tr.name, { type: a.mime || 'audio/mpeg' });
    }
  }
  await switchTrack(tr);
  if (state.settings.accentMode === 'auto') applyAccentFromColor(tr.color || hashColor(tr.name + (tr.artists||'')));
  else applyAccentPreset(state.settings.accentColor);
  renderAll();
  if (state.lyricsOn) loadLyrics(tr);
  savePlaybackState();
  startWaveAnim(); drawMiniWave();
}
function togglePlay() {
  if (state.index < 0) return;
  ensureAudioGraph(); resumeCtx();
  if (activeAudio.paused) {
    activeAudio.play().then(() => { state.playing = true; applySpeed(); startWaveAnim(); updatePlayUI(); })
      .catch(() => { state.playing = false; updatePlayUI(); showToast(t('toast_stream')); });
  } else {
    activeAudio.pause(); state.playing = false; stopWaveAnim(); updatePlayUI();
  }
}
function nextTrack(auto) {
  if (!state.queue.length) return;
  if (state.repeat === 2 && auto) { playIndex(state.index); return; }
  if (state.shuffle) {
    let i; do { i = Math.floor(Math.random()*state.queue.length); } while (state.queue.length>1 && i===state.index);
    playIndex(i); return;
  }
  let i = state.index + 1;
  if (i >= state.queue.length) {
    if (state.repeat === 1) i = 0;
    else { activeAudio.pause(); state.playing = false; updateNowPlaying(); stopWaveAnim(); return; }
  }
  playIndex(i);
}
function prevTrack() {
  if (activeAudio.currentTime > 3) { activeAudio.currentTime = 0; return; }
  let i = state.index - 1; if (i < 0) i = state.queue.length - 1;
  playIndex(i);
}

const seekBar = $('#seekBar');
function updateSeek(p) {
  const pct = (Math.max(0, Math.min(1, p)) * 100) + '%';
  if ($('#seekFill')) $('#seekFill').style.width = pct;
  if ($('#seekThumb')) $('#seekThumb').style.left = pct;
}
function seekFromEvent(e) {
  if (!seekBar) return;
  const r = seekBar.getBoundingClientRect();
  const p = Math.max(0, Math.min(1, ((e.clientX ?? 0) - r.left) / r.width));
  if (isFinite(activeAudio.duration) && activeAudio.duration > 0) activeAudio.currentTime = p * activeAudio.duration;
  updateSeek(p);
  if ($('#curTime') && isFinite(activeAudio.duration) && activeAudio.duration > 0) {
    $('#curTime').textContent = fmt(p * activeAudio.duration);
  }
}
if (seekBar) {
  seekBar.addEventListener('pointerdown', e => { state.seeking = true; seekBar.classList.add('dragging'); seekBar.setPointerCapture(e.pointerId); seekFromEvent(e); });
  seekBar.addEventListener('pointermove', e => { if (state.seeking) seekFromEvent(e); });
  const endSeek = () => { state.seeking = false; seekBar.classList.remove('dragging'); };
  seekBar.addEventListener('pointerup', endSeek);
  seekBar.addEventListener('pointercancel', endSeek);
}

const volTrack = $('#volTrack');
function updateVolUI(v) {
  const p = Math.max(0, Math.min(1, v));
  if ($('#volFill')) $('#volFill').style.width = (p * 100) + '%';
  if ($('#volThumb')) $('#volThumb').style.left = (p * 100) + '%';
}
if (volTrack) {
  const setVol = (e) => {
    const r = volTrack.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, ((e.clientX ?? 0) - r.left) / r.width));
    if (audioReady && masterGain) masterGain.gain.value = p;
    [audioA, audioB, onlineAudio].forEach(a => { a.volume = p; });
    updateVolUI(p);
  };
  let dragging = false;
  volTrack.addEventListener('pointerdown', e => { dragging = true; volTrack.setPointerCapture(e.pointerId); setVol(e); });
  volTrack.addEventListener('pointermove', e => { if (dragging) setVol(e); });
  volTrack.addEventListener('pointerup', () => { dragging = false; });
  volTrack.addEventListener('pointercancel', () => { dragging = false; });
}

function sanitizeMeta(tr) {
  const m = { ...tr };
  delete m.blob; delete m.data; delete m._duration;
  if (!tr.online) delete m.url;
  return m;
}
function attachAudio(a) {
  a.addEventListener('canplay', () => { if (a===activeAudio) applySpeed(); });
  a.addEventListener('loadeddata', () => { if (a===activeAudio) applySpeed(); });
  a.addEventListener('play', () => { if (a===activeAudio){ state.playing=true; updateNowPlaying(); applySpeed(); resumeCtx(); startWaveAnim(); } });
  a.addEventListener('pause', () => { if (a===activeAudio){ state.playing=false; updateNowPlaying(); stopWaveAnim(); } });
  a.addEventListener('ended', () => { if (a===activeAudio){ if (state.sleep.mode==='end'){ state.sleep.mode='off'; showToast(t('toast_sleep')); } nextTrack(true); } });
  a.addEventListener('loadedmetadata', () => {
    if (a!==activeAudio) return;
    applySpeed();
    const tr = state.queue[state.index];
    if (tr && !tr.online && isFinite(a.duration) && Math.abs((tr.duration||0)-a.duration)>0.5) {
      tr.duration = a.duration;
      if (tr.fileSize) tr.bitrate = estimateBitrate(tr.fileSize, a.duration);
      dbMetaPut(sanitizeMeta(tr)).catch(()=>{});
    }
    if ($('#durTime')) $('#durTime').textContent = fmt(a.duration);
    drawMiniWave();
  });
  a.addEventListener('timeupdate', () => {
    if (a!==activeAudio) return;
    if (!state.seeking && isFinite(a.duration) && a.duration > 0) {
      updateSeek(a.currentTime / a.duration);
      if ($('#curTime')) $('#curTime').textContent = fmt(a.currentTime);
    }
    if (state.settings.miniProgress === 'line') drawMiniWave();
  });
  a.addEventListener('error', () => { if (a===activeAudio){ state.playing=false; updatePlayUI(); stopWaveAnim(); showToast(t('toast_stream')); } });
}
[audioA,audioB,onlineAudio].forEach(attachAudio);

$('#fileInput')?.addEventListener('change', async (e) => {
  const files = Array.from(e.target.files||[]).filter(f => f.type.startsWith('audio/') || /\.(mp3|m4a|aac|wav|flac|ogg|opus|webm)$/i.test(f.name));
  for (const file of files) {
    try {
      const parsed = parseName(file.name);
      const tags = await readTags(file);
      let name = tags?.title || parsed.name, artists = tags?.artist || parsed.artists, album = tags?.album || '', cover = null;
      if (tags?.picture?.data) cover = await dataURL(new Blob([new Uint8Array(tags.picture.data)], { type: tags.picture.format || 'image/jpeg' }));
      const color = (cover && await colorFrom(cover)) || hashColor(name + artists);
      const id = uid(), url = URL.createObjectURL(file), dur = await probeDuration(url), data = await file.arrayBuffer();
      const meta = { id, name, artists, album, cover, color, duration: dur, fileSize: file.size, bitrate: estimateBitrate(file.size, dur), mime: file.type || 'audio/mpeg', fileName: file.name, addedAt: Date.now() };
      await dbMetaPut(meta); await dbAudioPut({ id, data, mime: meta.mime, fileName: meta.fileName });
      state.library.unshift({ ...meta, blob: file, url });
      renderAll();
    } catch { showToast(t('toast_error')); }
  }
  e.target.value = '';
});

function renderSearchHistory() {
  const box = $('#searchHistory'); if (!box) return;
  if (!state.searchHistory.length) { box.innerHTML = ''; return; }
  box.innerHTML = state.searchHistory.map(q => `<button class="history-chip pressable" data-q="${esc(q)}">${esc(q)}</button>`).join('');
  box.querySelectorAll('.history-chip').forEach(b => b.addEventListener('click', () => { $('#searchInput').value = b.dataset.q; doSearch(); }));
  bindPressables();
}
async function doSearch() {
  const inp = $('#searchInput'), el = $('#searchResults'); if (!inp || !el) return;
  const q = inp.value.trim(); if (!q) return;
  state.searchHistory = [q, ...state.searchHistory.filter(x => x !== q)].slice(0, 6);
  localStorage.setItem('lume-search-history', JSON.stringify(state.searchHistory));
  renderSearchHistory();
  el.innerHTML = `<div class="empty-mini">${esc(t('search_loading'))}</div>`;
  const [itRes,dzRes,arRes,ytRes] = await Promise.all([
    withTimeout(itunesSearch(q),7000), withTimeout(deezerSearch(q),8000),
    withTimeout(archiveSearch(q),9000), withTimeout(youtubeSearch(q),6000)
  ]);
  const items = [];
  (itRes||[]).forEach(r => { if (r.previewUrl && r.trackName) items.push({ name:r.trackName, artists:r.artistName, album:r.collectionName, duration:30, cover:r.artworkUrl100?.replace('100x100bb','600x600bb'), url:r.previewUrl, source:'iTunes', online:true }); });
  (dzRes||[]).forEach(r => { if (r.preview && r.title) items.push({ name:r.title, artists:r.artist?.name||'', album:r.album?.title||'', duration:30, cover:r.album?.cover_xl, url:r.preview, source:'Deezer', online:true }); });
  items.push(...(arRes||[]), ...(ytRes||[]));
  const seen = new Set();
  const unique = items.filter(x => { const k = (x.name+'|'+x.artists+'|'+x.source).toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
  if (!unique.length) { el.innerHTML = `<div class="empty-mini">${esc(t('search_nothing'))}</div>`; return; }
  const inLib = (x) => state.library.some(l => l.name === x.name && l.artists === (x.artists||''));
  el.innerHTML = unique.map((x,i)=>`
    <div class="search-item pressable" data-i="${i}">
      <div class="search-item-cover">${x.cover?`<img src="${x.cover}" loading="lazy">`:''}</div>
      <div class="search-item-info"><div class="search-item-name">${esc(x.name)}</div><div class="search-item-artist">${esc(x.artists||'—')} · ${esc(x.source)}</div></div>
      <button class="search-add pressable ${inLib(x)?'in':''}" data-add="${i}">${inLib(x)?'✓':'+'}</button>
    </div>`).join('');
  el.querySelectorAll('.search-item').forEach(item => item.addEventListener('click', e => {
    if (e.target.closest('.search-add')) return;
    const tr = { ...unique[+item.dataset.i], id: uid(), color: hashColor(unique[+item.dataset.i].name) };
    state.queue = [tr]; playIndex(0);
  }));
  el.querySelectorAll('.search-add').forEach(btn => btn.addEventListener('click', async e => {
    e.stopPropagation();
    const x = unique[+btn.dataset.add];
    const tr = { ...x, id: uid(), color: hashColor(x.name+(x.artists||'')), addedAt: Date.now() };
    if (!tr.url) tr.url = tr.ytId ? await resolveYouTube(tr.ytId) : (tr.iaId ? await resolveArchive(tr.iaId) : null);
    state.library.unshift(tr);
    await dbMetaPut(sanitizeMeta(tr)).catch(()=>{});
    btn.textContent = '✓'; btn.classList.add('in');
    showToast(t('toast_added')); renderAll();
  }));
  bindPressables();
}

async function cloudPush() {
  const s = state.settings;
  if (!s.cloudUrl || !s.cloudUserId) { showToast(t('toast_error')); return; }
  const tracks = state.library.map(tr => ({
    name: tr.name, artists: tr.artists, album: tr.album, cover: tr.cover,
    duration: tr.duration, color: tr.color, addedAt: tr.addedAt,
    url: tr.online ? normalizeStreamUrl(tr) : null,
    streamUrl: tr.online ? normalizeStreamUrl(tr) : null,
    cloudKey: tr.cloudKey || null, online: !!tr.online,
    source: tr.source || null, iaId: tr.iaId || null, ytId: tr.ytId || null
  }));
  try {
    const res = await fetch(`${s.cloudUrl.replace(/\/$/,'')}/library/${encodeURIComponent(s.cloudUserId)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(s.cloudToken ? { Authorization: `Bearer ${s.cloudToken}` } : {}) },
      body: JSON.stringify({ tracks, ts: Date.now() })
    });
    if (!res.ok) throw new Error();
    showToast(t('toast_pushed'));
  } catch { showToast(t('toast_error')); }
}
async function cloudPull() {
  const s = state.settings;
  if (!s.cloudUrl || !s.cloudUserId) { showToast(t('toast_error')); return; }
  try {
    const res = await fetch(`${s.cloudUrl.replace(/\/$/,'')}/library/${encodeURIComponent(s.cloudUserId)}`, {
      headers: s.cloudToken ? { Authorization: `Bearer ${s.cloudToken}` } : {}
    });
    if (!res.ok) throw new Error();
    const data = await res.json();
    const list = Array.isArray(data) ? data : (data.tracks || data.items || []);
    let added = 0;
    for (const tr of list) {
      if (!tr?.name) continue;
      const url = tr.url || tr.streamUrl || tr.audioUrl || null;
      if (state.library.some(l => l.name === tr.name && l.artists === (tr.artists||''))) continue;
      const item = {
        id: uid(), name: tr.name, artists: tr.artists||tr.artist||'', album: tr.album||'',
        duration: tr.duration||0, cover: tr.cover||null, color: tr.color || hashColor(tr.name+(tr.artists||'')),
        url, streamUrl: url, cloudKey: tr.cloudKey || tr.key || null,
        online: true, source: tr.source || 'cloud', iaId: tr.iaId || null, ytId: tr.ytId || null, addedAt: tr.addedAt || Date.now()
      };
      state.library.unshift(item);
      await dbMetaPut(sanitizeMeta(item)).catch(()=>{});
      added++;
    }
    renderAll();
    showToast(`${t('toast_pulled')} ${added}`);
  } catch { showToast(t('toast_error')); }
}
async function loadRemoteLibrary(url) {
  showToast(t('search_loading'));
  const data = await withTimeout(fetchJSONProxy(url), 10000);
  const list = Array.isArray(data) ? data : (data?.tracks || data?.items || []);
  if (!Array.isArray(list)) { showToast(t('toast_error')); return; }
  let n = 0;
  for (const item of list) {
    const u = item?.url || item?.streamUrl || item?.audioUrl;
    if (!item?.name || !u) continue;
    const tr = { id: uid(), name: item.name, artists: item.artists||item.artist||'', album: item.album||'', duration: item.duration||0, cover: item.cover||null, color: hashColor(item.name), url: u, streamUrl: u, online: true, source: 'remote', addedAt: Date.now() };
    state.library.unshift(tr);
    await dbMetaPut(sanitizeMeta(tr)).catch(()=>{});
    n++;
  }
  renderAll(); showToast(`${t('toast_loaded')} ${n}`);
}

function applySettings() {
  const s = state.settings, root = document.documentElement.style;
  document.body.classList.toggle('theme-light', s.theme === 'light');
  root.setProperty('--full-scrim-top', s.theme === 'light' ? 'rgba(246,241,255,.15)' : 'rgba(0,0,0,.22)');
  root.setProperty('--full-scrim-bot', s.theme === 'light' ? 'rgba(246,241,255,.94)' : 'rgba(0,0,0,.94)');
  if (s.accentMode === 'preset') applyAccentPreset(s.accentColor);
  else if (state.index >= 0 && state.queue[state.index]) applyAccentFromColor(state.queue[state.index].color || hashColor(state.queue[state.index].name));
  document.body.dataset.bg = s.bgStyle;
  document.body.dataset.btnShape = s.buttonShape;
  document.body.dataset.align = s.trackAlign;
  document.body.dataset.miniShape = s.miniShape === 'flat' ? 'full' : s.miniShape;
  document.body.dataset.libView = s.libView;
  root.setProperty('--card-r', s.cardRounding + 'px');
  root.setProperty('--scrub-thick', s.scrubThick + 'px');
  root.setProperty('--font-head', FONTS[s.fontHead] || FONTS.system);
  root.setProperty('--font-lyrics', FONTS[s.fontLyrics] || FONTS.system);
  root.setProperty('--font-time', FONTS[s.fontTime] || FONTS.mono);
  if ($('#miniPlayer')) $('#miniPlayer').dataset.progress = s.miniProgress;
  applyMiniButtons(); applySpeed();
  if (s.miniProgress === 'wave' && state.playing) startWaveAnim(); else stopWaveAnim();
  drawMiniWave();
}
function loadSettings() {
  try { Object.assign(state.settings, DEFAULT_SETTINGS, JSON.parse(localStorage.getItem('lume-settings-v4') || '{}')); } catch {}
  try { state.searchHistory = JSON.parse(localStorage.getItem('lume-search-history') || '[]') || []; } catch {}
  lang = state.settings.lang || 'ru';
}
function saveSettings() { try { localStorage.setItem('lume-settings-v4', JSON.stringify(state.settings)); } catch {} }
function savePlaybackState() {
  try { const tr = state.queue[state.index]; localStorage.setItem('lume-playback', JSON.stringify({ trackId: tr?.id || null, time: activeAudio.currentTime || 0 })); } catch {}
}
function applyI18n() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(el => el.textContent = t(el.dataset.i18n));
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => el.placeholder = t(el.dataset.i18nPlaceholder));
}

const HOLD_LABELS = {
  playBtn: 'воспроизвести / пауза',
  miniPlay: 'воспроизвести / пауза',
  nextBtn: 'следующий трек',
  miniNext: 'следующий трек',
  prevBtn: 'предыдущий трек',
  lyricsBottomBtn: 'текст песни',
  shuffleBtn: 'перемешать',
  repeatBtn: 'повтор трека',
  eqSheetBtn: 'эквалайзер'
};
let holdTipEl = null, holdTipTimer = null;
function showHoldTip(text) {
  if (!holdTipEl) {
    holdTipEl = document.createElement('div');
    holdTipEl.className = 'hold-tip';
    document.body.appendChild(holdTipEl);
  }
  holdTipEl.textContent = text;
  holdTipEl.classList.add('show');
  clearTimeout(holdTipTimer);
  holdTipTimer = setTimeout(() => holdTipEl?.classList.remove('show'), 1100);
}
function bindRangeHold(inp) {
  if (!inp || inp.dataset.rangeHold) return;
  inp.dataset.rangeHold = '1';
  let timer = null;
  const clear = () => { clearTimeout(timer); inp.classList.remove('is-holding'); };
  inp.addEventListener('pointerdown', () => {
    clearTimeout(timer);
    timer = setTimeout(() => inp.classList.add('is-holding'), 280);
  });
  inp.addEventListener('pointerup', clear);
  inp.addEventListener('pointercancel', clear);
  inp.addEventListener('pointerleave', clear);
}
function bindPressables() {
  document.querySelectorAll('.range').forEach(bindRangeHold);
  document.querySelectorAll('.pressable:not([data-press])').forEach(el => {
    el.dataset.press = '1';
    let holdTimer = null, held = false;
    const clearHold = () => {
      clearTimeout(holdTimer);
      el.classList.remove('is-pressed', 'is-holding');
    };
    const down = () => {
      held = false;
      el.classList.add('is-pressed');
      holdTimer = setTimeout(() => {
        held = true;
        el.classList.remove('is-pressed');
        el.classList.add('is-holding');
        const label = HOLD_LABELS[el.id] || el.getAttribute('aria-label') || el.textContent?.trim();
        if (label) showHoldTip(label);
      }, 340);
    };
    const up = (e) => {
      if (held && e && e.type === 'pointerup') el.dataset.skipClick = '1';
      clearHold();
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', clearHold);
    el.addEventListener('pointerleave', clearHold);
    el.addEventListener('click', e => {
      if (el.dataset.skipClick === '1') {
        el.dataset.skipClick = '';
        e.stopImmediatePropagation();
        e.preventDefault();
      }
    }, true);
  });
}

function segHtml(id, options, current) {
  return `<div class="seg" id="${id}">${options.map(([v,l])=>`<button class="pressable ${current===v?'on':''}" data-v="${v}">${esc(l)}</button>`).join('')}</div>`;
}
function bindSeg(id, key, cb) {
  const el = $('#' + id); if (!el) return;
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b?.dataset.v) return;
    state.settings[key] = b.dataset.v;
    applySettings(); saveSettings();
    el.querySelectorAll('button').forEach(btn => btn.classList.toggle('on', btn === b));
    if (cb) cb();
  });
}
function renderSettings() {
  const s = state.settings, el = $('#settingsContent'); if (!el) return;
  el.innerHTML = `
    <div class="settings-group"><div class="group-title">${esc(t('settings_appearance'))}</div><div class="card">
      <div class="setting-row"><div class="setting-text"><div class="setting-label">${esc(t('settings_theme'))}</div></div>${segHtml('segTheme',[['dark','dark'],['light','light']],s.theme)}</div>
      <div class="setting-row"><div class="setting-text"><div class="setting-label">${esc(t('settings_bg'))}</div></div>${segHtml('segBg',[['black','black'],['charcoal','charcoal'],['tint','tint'],['outline','outline']],s.bgStyle)}</div>
      <div class="setting-row"><div class="setting-text"><div class="setting-label">${esc(t('settings_card_rounding'))}</div><div class="setting-sub" id="valCardRound">${s.cardRounding} px</div></div><input type="range" min="0" max="32" step="2" value="${s.cardRounding}" id="setCardRound" class="range"></div>
      <div class="setting-row"><div class="setting-text"><div class="setting-label">${esc(t('settings_accent'))}</div></div>${segHtml('segAccent',[['auto','auto'],['preset','preset']],s.accentMode)}</div>
      <div class="setting-row"><div class="setting-text"><div class="setting-label">${esc(t('settings_accent_color'))}</div></div><input type="color" id="accentColor" value="${s.accentColor}" style="width:44px;height:34px;border:0;background:none"></div>
    </div></div>
    <div class="settings-group"><div class="group-title">${esc(t('settings_mini'))}</div><div class="card">
      <div class="setting-row"><div class="setting-text"><div class="setting-label">${esc(t('settings_mini_shape'))}</div></div>${segHtml('segMiniShape',[['island','island'],['full','full'],['capsule','capsule']],s.miniShape)}</div>
      <div class="setting-row"><div class="setting-text"><div class="setting-label">${esc(t('settings_mini_buttons'))}</div></div>${segHtml('segMiniButtons',[['pause-next','⏸ ⏭'],['pause-prev','⏸ ⏮'],['pause-only','⏸'],['none','off']],s.miniButtons)}</div>
      <div class="setting-row"><div class="setting-text"><div class="setting-label">${esc(t('settings_mini_progress'))}</div></div>${segHtml('segMiniProgress',[['line','line'],['wave','wave'],['none','off']],s.miniProgress)}</div>
      <div class="setting-row"><div class="setting-text"><div class="setting-label">${esc(t('settings_scrub_wave'))}</div><div class="setting-sub" id="valScrubWave">${s.scrubWave} px</div></div><input type="range" min="0" max="10" step="1" value="${s.scrubWave}" id="setScrubWave" class="range"></div>
    </div></div>
    <div class="settings-group"><div class="group-title">${esc(t('settings_cloud'))}</div><div class="card">
      <div class="setting-row"><div class="setting-text"><div class="setting-label">${esc(t('settings_cloud_url'))}</div></div><input class="input-sm" id="cloudUrlInput" value="${esc(s.cloudUrl||'')}" placeholder="https://worker.dev"></div>
      <div class="setting-row"><div class="setting-text"><div class="setting-label">${esc(t('settings_cloud_id'))}</div></div><input class="input-sm" id="cloudIdInput" value="${esc(s.cloudUserId||'')}" placeholder="user-1"></div>
      <div class="setting-row"><div class="setting-text"><div class="setting-label">${esc(t('settings_cloud_token'))}</div></div><input class="input-sm" type="password" id="cloudTokenInput" value="${esc(s.cloudToken||'')}" placeholder="token"></div>
      <div class="setting-row"><button class="pill-btn pressable" id="cloudPushBtn" style="flex:1">${esc(t('settings_cloud_push'))}</button><button class="pill-btn pressable" id="cloudPullBtn" style="flex:1">${esc(t('settings_cloud_pull'))}</button></div>
    </div></div>
    <div class="settings-group"><div class="group-title">${esc(t('settings_remote'))}</div><div class="card">
      <div class="setting-row"><input class="input-sm" id="remoteUrlInput" value="${esc(s.remoteUrl||'')}" placeholder="https://.../tracks.json"><button class="pill-btn pressable" id="remoteLoadBtn">${esc(t('settings_remote_btn'))}</button></div>
    </div></div>
    <div class="settings-group"><div class="group-title">${esc(t('settings_library'))}</div><div class="card">
      <div class="setting-row clickable" id="exportLibRow"><div class="setting-text"><div class="setting-label">${esc(t('settings_export'))}</div></div></div>
      <div class="setting-row clickable" id="clearLibRow"><div class="setting-text"><div class="setting-label">${esc(t('settings_clear'))}</div></div></div>
    </div></div>
    <div class="settings-group"><div class="group-title">${esc(t('settings_language'))}</div><div class="card">
      <div class="setting-row">${segHtml('segLang',[['ru','ru'],['en','en']],s.lang)}</div>
    </div></div>
  `;
  bindSeg('segTheme','theme'); bindSeg('segBg','bgStyle');
  bindSeg('segAccent','accentMode',()=>{ if (s.accentMode==='preset') applyAccentPreset(s.accentColor); });
  bindSeg('segMiniShape','miniShape'); bindSeg('segMiniButtons','miniButtons'); bindSeg('segMiniProgress','miniProgress');
  bindSeg('segLang','lang',()=>{ lang = s.lang; applyI18n(); renderAll(); renderSettings(); });
  $('#accentColor')?.addEventListener('input', e => { s.accentColor = e.target.value; if (s.accentMode==='preset') applyAccentPreset(s.accentColor); saveSettings(); });
  $('#setCardRound')?.addEventListener('input', e => {
    s.cardRounding = +e.target.value;
    if ($('#valCardRound')) $('#valCardRound').textContent = s.cardRounding + ' px';
    applySettings(); saveSettings();
  });
  $('#setScrubWave')?.addEventListener('input', e => {
    s.scrubWave = +e.target.value;
    if ($('#valScrubWave')) $('#valScrubWave').textContent = s.scrubWave + ' px';
    saveSettings(); drawMiniWave();
  });
  $('#cloudUrlInput')?.addEventListener('input', e => { s.cloudUrl = e.target.value.trim(); saveSettings(); });
  $('#cloudIdInput')?.addEventListener('input', e => { s.cloudUserId = e.target.value.trim(); saveSettings(); });
  $('#cloudTokenInput')?.addEventListener('input', e => { s.cloudToken = e.target.value.trim(); saveSettings(); });
  $('#cloudPushBtn')?.addEventListener('click', cloudPush);
  $('#cloudPullBtn')?.addEventListener('click', cloudPull);
  $('#remoteUrlInput')?.addEventListener('input', e => { s.remoteUrl = e.target.value.trim(); saveSettings(); });
  $('#remoteLoadBtn')?.addEventListener('click', () => s.remoteUrl && loadRemoteLibrary(s.remoteUrl));
  $('#exportLibRow')?.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state.library.map(sanitizeMeta), null, 2)], { type:'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'lume-library.json'; a.click();
    showToast(t('toast_exported'));
  });
  $('#clearLibRow')?.addEventListener('click', async () => {
    if (!confirm(t('confirm_clear'))) return;
    await dbMetaClear(); await dbAudioClear();
    state.library = []; state.queue = []; state.index = -1;
    $('#miniPlayer')?.classList.add('hidden');
    renderAll(); showToast(t('toast_cleared'));
  });
  bindPressables();
}

let activeTab = 'home';
function updateNavIndicator(tab = activeTab) {
  const nav = $('#bottomNav'), ind = $('#navIndicator'); if (!nav || !ind) return;
  const btn = nav.querySelector(`.nav-item[data-tab="${tab}"]`); if (!btn || !btn.offsetWidth) return;
  const nr = nav.getBoundingClientRect(), br = btn.getBoundingClientRect();
  const pad = parseFloat(getComputedStyle(nav).paddingLeft) || 0;
  ind.style.width = br.width + 'px';
  ind.style.transform = `translate3d(${br.left - nr.left - pad}px,0,0)`;
}
function showPage(tab) {
  activeTab = tab;
  const map = { home:'pageHome', library:'pageLibrary', search:'pageSearch', settings:'pageSettings' };
  document.querySelectorAll('.page').forEach(p => {
    const isTarget = p.id === map[tab];
    p.classList.remove('page-enter');
    p.classList.toggle('active', isTarget);
    if (isTarget) {
      void p.offsetWidth;
      p.classList.add('page-enter');
    }
  });
  document.querySelectorAll('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.tab === tab));
  if (tab === 'home') renderHome();
  if (tab === 'library') renderLibrary();
  if (tab === 'search') renderSearchHistory();
  if (tab === 'settings') renderSettings();
  requestAnimationFrame(() => updateNavIndicator(tab));
}
document.querySelectorAll('.nav-item').forEach(n => n.addEventListener('click', () => showPage(n.dataset.tab)));
window.addEventListener('resize', () => updateNavIndicator());

function openFullPlayer() { $('#fullPlayer')?.classList.add('open'); }
let lyricsCloseTimer = null;
function closeFullPlayer() {
  const fp = $('#fullPlayer'); if (!fp) return;
  clearTimeout(lyricsCloseTimer);
  fp.classList.remove('open', 'lyrics-on', 'lyrics-closing');
  $('#lyricsBottomBtn')?.classList.remove('on');
  state.lyricsOn = false; stopLyricsLoop();
}
let swipeY = 0;
$('#fullPlayer')?.addEventListener('pointerdown', e => { if (e.target.closest('.full-top,.controls,.seek,.lyrics,.vol-track,.bottom-row')) return; swipeY = e.clientY; });
$('#fullPlayer')?.addEventListener('pointerup', e => { if (swipeY && e.clientY - swipeY > 110) closeFullPlayer(); swipeY = 0; });

function openSheet(id) { $(id)?.classList.remove('hidden'); $('#sheetBackdrop')?.classList.remove('hidden'); setTimeout(()=>$(id)?.classList.add('open'),10); }
function closeSheet(id) { $(id)?.classList.remove('open'); $('#sheetBackdrop')?.classList.add('hidden'); setTimeout(()=>$(id)?.classList.add('hidden'),350); }
function renderEQ() {
  const body = $('#eqBody'); if (!body) return;
  const freqs = ['60','170','310','600','1k','3k','12k'];
  const presets = { flat:[0,0,0,0,0,0,0], bass:[8,5,2,0,0,0,0], vocal:[0,2,5,6,4,1,0], rock:[5,3,1,-1,2,4,5], electronic:[6,4,1,0,2,5,6] };
  body.innerHTML = `
    <div class="eq-presets">${Object.keys(presets).map(k=>`<button class="eq-preset pressable ${state.settings.eqPreset===k?'on':''}" data-p="${k}">${k}</button>`).join('')}</div>
    <div class="eq-bands">${freqs.map((f,i)=>`<div class="eq-band"><input type="range" min="-12" max="12" step="1" value="${state.settings.eqBands[i]||0}" data-b="${i}"><label>${f}hz</label></div>`).join('')}</div>`;
  body.querySelectorAll('.eq-preset').forEach(btn => btn.addEventListener('click', () => {
    const p = presets[btn.dataset.p]; state.settings.eqPreset = btn.dataset.p; state.settings.eqBands = [...p];
    p.forEach((v,i)=>setEqBand(i,v)); saveSettings(); renderEQ();
  }));
  body.querySelectorAll('input[data-b]').forEach(inp => inp.addEventListener('input', () => { setEqBand(+inp.dataset.b, +inp.value); state.settings.eqPreset = 'custom'; saveSettings(); }));
  bindPressables();
}

function toggleLyrics() {
  const fp = $('#fullPlayer');
  clearTimeout(lyricsCloseTimer);
  if (state.lyricsOn) {
    state.lyricsOn = false;
    fp?.classList.remove('lyrics-on');
    fp?.classList.add('lyrics-closing');
    $('#lyricsBottomBtn')?.classList.remove('on');
    stopLyricsLoop();
    lyricsCloseTimer = setTimeout(() => fp?.classList.remove('lyrics-closing'), 440);
  } else {
    state.lyricsOn = true;
    fp?.classList.remove('lyrics-closing');
    fp?.classList.add('lyrics-on');
    $('#lyricsBottomBtn')?.classList.add('on');
    if (state.index >= 0) loadLyrics(state.queue[state.index]);
  }
}

$('#homeSettingsBtn')?.addEventListener('click', () => showPage('settings'));
$('#settingsBack')?.addEventListener('click', () => showPage('home'));
$('#libViewBtn')?.addEventListener('click', () => {
  state.settings.libView = state.settings.libView === 'list' ? 'grid3' : 'list';
  applySettings(); saveSettings(); renderLibrary();
});
$('#libSearchBtn')?.addEventListener('click', () => { showPage('search'); setTimeout(()=>$('#searchInput')?.focus(),100); });
$('#searchGo')?.addEventListener('click', doSearch);
$('#searchInput')?.addEventListener('keydown', e => { if (e.key==='Enter'){ e.preventDefault(); doSearch(); } });
$('#shuffleAllBtn')?.addEventListener('click', () => { if (!state.library.length) return; state.queue = state.library.slice(); state.shuffle = true; playIndex(Math.floor(Math.random()*state.library.length)); });
$('#homeEqBtn')?.addEventListener('click', () => { renderEQ(); openSheet('#eqSheet'); });
$('#eqSheetBtn')?.addEventListener('click', () => { renderEQ(); openSheet('#eqSheet'); });
$('#sleepTimerBtn')?.addEventListener('click', () => {
  const opts = [['off',t('sleep_off'),0],['15',t('sleep_15'),9e5],['30',t('sleep_30'),18e5],['45',t('sleep_45'),27e5],['60',t('sleep_60'),36e5],['end',t('sleep_end'),0]];
  $('#sleepBody').innerHTML = `<div class="sleep-grid">${opts.map(([v,l])=>`<button class="sleep-btn pressable ${state.sleep.mode===v?'on':''}" data-s="${v}">${esc(l)}</button>`).join('')}</div>`;
  $('#sleepBody').querySelectorAll('.sleep-btn').forEach(b => b.addEventListener('click', () => {
    const v = b.dataset.s;
    state.sleep = v==='off'?{mode:'off',until:0}:v==='end'?{mode:'end',until:0}:{mode:'min',until:Date.now()+opts.find(o=>o[0]===v)[2]};
    closeSheet('#sleepSheet'); showToast(v==='off'?t('toast_sleep'):`⏾ ${v}`);
  }));
  openSheet('#sleepSheet'); bindPressables();
});
$('#miniPlayer')?.addEventListener('click', e => { if (!e.target.closest('button')) openFullPlayer(); });
$('#closeFull')?.addEventListener('click', closeFullPlayer);
$('#miniPlay')?.addEventListener('click', e => { e.stopPropagation(); togglePlay(); });
$('#miniNext')?.addEventListener('click', e => { e.stopPropagation(); ($('#miniNext').dataset.action==='prev'?prevTrack:()=>nextTrack(false))(); });
$('#playBtn')?.addEventListener('click', togglePlay);
$('#nextBtn')?.addEventListener('click', () => nextTrack(false));
$('#prevBtn')?.addEventListener('click', prevTrack);
$('#shuffleBtn')?.addEventListener('click', e => { state.shuffle = !state.shuffle; e.currentTarget.classList.toggle('on', state.shuffle); });
$('#repeatBtn')?.addEventListener('click', () => { state.repeat = (state.repeat+1)%3; updateRepeatUI(); });
$('#lyricsBottomBtn')?.addEventListener('click', toggleLyrics);
$('#playerMoreBtn')?.addEventListener('click', () => {
  const s = state.settings;
  $('#playerMenuBody').innerHTML = `
    <div class="setting-row"><div class="setting-text"><div class="setting-label">${esc(t('settings_speed'))}</div><div class="setting-sub" id="pSpdVal">${Number(s.speed).toFixed(1)}×</div></div><input type="range" min="0.5" max="2" step="0.1" value="${s.speed}" id="pSpd" class="range"></div>
    <div class="setting-row"><div class="setting-text"><div class="setting-label">${esc(t('settings_crossfade'))}</div><div class="setting-sub" id="pCfVal">${s.crossfade} s</div></div><input type="range" min="0" max="12" step="1" value="${s.crossfade}" id="pCf" class="range"></div>`;
  $('#pSpd')?.addEventListener('input', e => {
    s.speed = +e.target.value;
    const val = $('#pSpdVal'); if (val) val.textContent = `${s.speed.toFixed(1)}×`;
    applySpeed(); saveSettings();
  });
  $('#pCf')?.addEventListener('input', e => {
    s.crossfade = +e.target.value;
    const val = $('#pCfVal'); if (val) val.textContent = `${s.crossfade} s`;
    saveSettings();
  });
  bindPressables();
  openSheet('#playerMenuSheet');
});
$('#closePlayerMenu')?.addEventListener('click', () => closeSheet('#playerMenuSheet'));
$('#closeEq')?.addEventListener('click', () => closeSheet('#eqSheet'));
$('#closeSleep')?.addEventListener('click', () => closeSheet('#sleepSheet'));
$('#sheetBackdrop')?.addEventListener('click', () => ['#eqSheet','#playerMenuSheet','#sleepSheet'].forEach(closeSheet));
$('#lyricsOffsetMinus')?.addEventListener('click', () => { const tr = state.queue[state.index]; if (tr) tr.lyricsOffset = (tr.lyricsOffset||0) - 0.5; });
$('#lyricsOffsetPlus')?.addEventListener('click', () => { const tr = state.queue[state.index]; if (tr) tr.lyricsOffset = (tr.lyricsOffset||0) + 0.5; });
$('#lyricsOffsetReset')?.addEventListener('click', () => { const tr = state.queue[state.index]; if (tr) tr.lyricsOffset = 0; });

setInterval(() => {
  if (state.sleep.mode === 'min' && Date.now() >= state.sleep.until) {
    activeAudio.pause(); onlineAudio.pause(); state.sleep = { mode:'off', until:0 }; showToast(t('toast_sleep'));
  }
}, 5000);

(async () => {
  loadSettings(); applyI18n(); applySettings(); updateRepeatUI(); updatePlayUI();
  try {
    db = await openDB();
    const metas = await dbMetaAll();
    metas.sort((a,b) => (b.addedAt||0) - (a.addedAt||0));
    for (const m of metas) {
      if (!m.online) {
        const a = await dbAudioGet(m.id);
        if (a?.data) m.url = URL.createObjectURL(new Blob([a.data], { type: a.mime || 'audio/mpeg' }));
      }
      state.library.push(m);
    }
  } catch {}
  renderAll(); renderSearchHistory(); bindPressables();
  requestAnimationFrame(() => updateNavIndicator('home'));
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
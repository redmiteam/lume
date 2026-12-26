'use strict';

const $ = (s) => document.querySelector(s);
const audioA = new Audio(); audioA.preload = 'metadata';
const audioB = new Audio(); audioB.preload = 'metadata';
const onlineAudio = new Audio(); onlineAudio.preload = 'metadata';
audioA.crossOrigin = 'anonymous';
audioB.crossOrigin = 'anonymous';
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
  system: 'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif',
  rounded: '"SF Pro Rounded", ui-rounded, "Hiragino Maru Gothic ProN", "Nunito", system-ui, sans-serif',
  serif: 'Georgia, "Times New Roman", "PT Serif", serif',
  mono: 'ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace'
};

const I18N = {
  ru: {
    nav_home:'Главная', nav_library:'Медиатека', nav_search:'Поиск', nav_settings:'Настройки',
    home_shuffle:'Перемешать', home_eq:'Эквалайзер', home_quick:'Quick play', home_recent:'Недавние',
    home_empty:'Добавь треки в «Медиатека» или найди в «Поиск»',
    library_title:'Медиатека',
    library_empty:'Пока пусто. Нажми иконку папки справа вверху, чтобы импортировать треки, или найди в «Поиск».',
    search_title:'Поиск', search_placeholder:'Трек, артист, альбом...', search_loading:'Поиск...', search_nothing:'Ничего не найдено',
    settings_title:'Настройки', settings_appearance:'Внешний вид', settings_theme:'Тема', settings_theme_sub:'Тёмная / светлая / AMOLED',
    settings_accent:'Акцент', settings_accent_sub:'Из обложки или свой цвет', settings_accent_color:'Цвет акцента', settings_accent_color_sub:'Если выбран Preset',
    settings_lyrics_size:'Размер текста', settings_playback:'Воспроизведение', settings_crossfade:'Кроссфейд', settings_crossfade_sub:'сек',
    settings_speed:'Скорость', settings_pitch:'Питч следует за скоростью', settings_pitch_sub:'Как на виниле, без артефактов',
    settings_eq:'Эквалайзер', settings_eq_sub:'7 полос, пресеты', settings_library:'Медиатека', settings_import:'Импорт треков', settings_import_sub:'Из Файлов',
    settings_clear:'Очистить медиатеку', settings_clear_sub:'Удалить все треки', settings_language:'Язык / Language', settings_language_sub:'Переключение интерфейса',
    settings_remote:'Remote JSON', settings_remote_sub:'URL плейлиста (R2/Worker)', settings_remote_btn:'Загрузить',
    settings_version:'Версия', settings_version_sub:'lume 2.1.0',
    settings_player:'Плеер', settings_btnshape:'Форма кнопок', settings_track_align:'Выравнивание трека',
    settings_mini:'Мини-плеер', settings_mini_shape:'Форма', settings_mini_buttons:'Кнопки', settings_mini_progress:'Прогресс',
    settings_typography:'Типографика', settings_font_title:'Шрифт заголовков', settings_font_lyrics:'Шрифт лирики', settings_font_time:'Шрифт таймкодов',
    settings_style:'Жирный / курсив', settings_lyric_color:'Цвет активной строки',
    settings_advanced:'Продвинутое', settings_card_bg:'Фон карточек', settings_card_radius:'Скругление карточек',
    settings_quality_badge:'Бейдж качества',
    player_now:'Сейчас играет', player_menu_title:'Плеер', eq_title:'Эквалайзер',
    lyrics_loading:'Загрузка...', lyrics_none:'Текст не найден', lyrics_retry:'Повторить',
    greeting_morning:'Доброе утро', greeting_day:'Добрый день', greeting_evening:'Добрый вечер', greeting_night:'Доброй ночи',
    toast_added:'Добавлено', toast_error:'Ошибка', toast_cleared:'Очищено', toast_loaded:'Загружено', toast_stream:'Поток недоступен',
    toast_quota:'Хранилище заполнено', toast_exported:'Экспортировано', toast_imported:'Импортировано',
    confirm_clear:'Удалить все треки из медиатеки?', done:'✓', fail:'×',
    settings_export:'Экспорт медиатеки', settings_export_sub:'JSON-файл', settings_import_lib:'Импорт медиатеки', settings_import_lib_sub:'Из JSON'
  },
  en: {
    nav_home:'Home', nav_library:'Library', nav_search:'Search', nav_settings:'Settings',
    home_shuffle:'Shuffle', home_eq:'Equalizer', home_quick:'Quick play', home_recent:'Recent',
    home_empty:'Import tracks in Library or search in Search',
    library_title:'Library',
    library_empty:'Empty. Tap the folder icon top right to import tracks, or search in Search.',
    search_title:'Search', search_placeholder:'Track, artist, album...', search_loading:'Searching...', search_nothing:'Nothing found',
    settings_title:'Settings', settings_appearance:'Appearance', settings_theme:'Theme', settings_theme_sub:'Dark / light / AMOLED',
    settings_accent:'Accent', settings_accent_sub:'From cover or custom', settings_accent_color:'Accent color', settings_accent_color_sub:'If Preset is chosen',
    settings_lyrics_size:'Text size', settings_playback:'Playback', settings_crossfade:'Crossfade', settings_crossfade_sub:'sec',
    settings_speed:'Speed', settings_pitch:'Pitch follows speed', settings_pitch_sub:'Vinyl-like, no artifacts',
    settings_eq:'Equalizer', settings_eq_sub:'7 bands, presets', settings_library:'Library', settings_import:'Import tracks', settings_import_sub:'From Files',
    settings_clear:'Clear library', settings_clear_sub:'Remove all tracks', settings_language:'Language', settings_language_sub:'Interface switch',
    settings_remote:'Remote JSON', settings_remote_sub:'Playlist URL (R2/Worker)', settings_remote_btn:'Load',
    settings_version:'Version', settings_version_sub:'lume 2.1.0',
    settings_player:'Player', settings_btnshape:'Button shape', settings_track_align:'Track alignment',
    settings_mini:'Mini player', settings_mini_shape:'Shape', settings_mini_buttons:'Buttons', settings_mini_progress:'Progress',
    settings_typography:'Typography', settings_font_title:'Title font', settings_font_lyrics:'Lyrics font', settings_font_time:'Timecodes font',
    settings_style:'Bold / italic', settings_lyric_color:'Active line color',
    settings_advanced:'Advanced', settings_card_bg:'Card background', settings_card_radius:'Card radius',
    settings_quality_badge:'Quality badge',
    player_now:'Now playing', player_menu_title:'Player', eq_title:'Equalizer',
    lyrics_loading:'Loading...', lyrics_none:'Lyrics not found', lyrics_retry:'Retry',
    greeting_morning:'Good morning', greeting_day:'Good afternoon', greeting_evening:'Good evening', greeting_night:'Good night',
    toast_added:'Added', toast_error:'Error', toast_cleared:'Cleared', toast_loaded:'Loaded', toast_stream:'Stream unavailable',
    toast_quota:'Storage full', toast_exported:'Exported', toast_imported:'Imported',
    confirm_clear:'Delete all tracks from library?', done:'✓', fail:'×',
    settings_export:'Export library', settings_export_sub:'JSON file', settings_import_lib:'Import library', settings_import_lib_sub:'From JSON'
  }
};

let lang = 'ru';
const t = (k) => (I18N[lang] && I18N[lang][k]) || I18N.ru[k] || k;

const state = {
  library: [], queue: [], index: -1,
  playing: false, shuffle: false, repeat: 0,
  lyricsOn: false, seeking: false,
  lyrics: null,
  settings: {
    theme: 'dark', accentMode: 'preset', accentColor: '#d0bcff',
    crossfade: 0, speed: 1, pitchWithSpeed: true, eqPreset: 'flat',
    eqBands: [0,0,0,0,0,0,0], lyricsSize: 'medium', lang: 'ru', remoteUrl: '',
    buttonShape: 'pill', trackAlign: 'center',
    miniShape: 'island', miniButtons: 'playNext', miniProgress: 'wave',
    lyricColor: 'glow', qualityBadge: 'off',
    cardBg: 'surface', cardRadius: 20,
    fontTitle: 'system', titleBold: true, titleItalic: false,
    fontLyrics: 'system', lyricsBold: false, lyricsItalic: false,
    fontTime: 'mono', timeBold: true, timeItalic: false
  }
};

/* ===== UTILS ===== */
const fmt = (s) => { if (!isFinite(s) || s < 0) s = 0; return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'); };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => crypto.randomUUID ? crypto.randomUUID() : (Date.now() + Math.random()).toString(36);
const withTimeout = (p, ms) => Promise.race([Promise.resolve(p).catch(() => null), new Promise(r => setTimeout(() => r(null), ms))]);
const colorCss = (c) => !c ? '#333' : (typeof c === 'string' ? c : `hsl(${c.h},${c.s}%,${c.l}%)`);
const colorFromColor = (c) => typeof c === 'string' ? hashColor(c) : c;

let toastTimer;
function showToast(msg) {
  const el = $('#toast'); if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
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
async function fetchText(url) {
  try { const r = await fetch(url); if (!r.ok) return null; return await r.text(); } catch { return null; }
}
const CORS_PROXIES = [
  u => 'https://api.codetabs.com/v1/proxy?quest=' + encodeURIComponent(u),
  u => 'https://corsproxy.io/?url=' + encodeURIComponent(u),
  u => 'https://api.allorigins.win/raw?url=' + encodeURIComponent(u)
];
async function fetchJSONProxy(url) {
  const direct = await fetchJSON(url);
  if (direct) return direct;
  for (const p of CORS_PROXIES) {
    const res = await fetchJSON(p(url));
    if (res) return res;
  }
  return null;
}
async function fetchTextProxy(url) {
  const direct = await fetchText(url);
  if (direct) return direct;
  for (const p of CORS_PROXIES) {
    const res = await fetchText(p(url));
    if (res) return res;
  }
  return null;
}
function jsonp(url, timeout = 7000) {
  return new Promise(resolve => {
    const cb = '__jp_' + Math.random().toString(36).slice(2);
    const s = document.createElement('script');
    let done = false, timer = null;
    const finish = (val) => {
      if (done) return; done = true;
      if (timer) clearTimeout(timer);
      try { delete window[cb]; } catch {}
      s.remove(); resolve(val);
    };
    timer = setTimeout(() => finish(null), timeout);
    window[cb] = (data) => finish(data);
    s.onerror = () => finish(null);
    s.src = url + (url.includes('?') ? '&' : '?') + 'callback=' + cb;
    document.body.appendChild(s);
  });
}

async function fetchBlob(src) {
  try { const r = await fetch(src, { mode: 'cors' }); if (r.ok) return await r.blob(); } catch {}
  for (const p of CORS_PROXIES) {
    try { const r = await fetch(p(src)); if (r.ok) return await r.blob(); } catch {}
  }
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
    s=Math.min(1,Math.max(.5,s)); l=Math.min(.62,Math.max(.46,l));
    URL.revokeObjectURL(url);
    return { h:Math.round(h), s:Math.round(s*100), l:Math.round(l*100) };
  } catch { return null; }
}

function applyAccentFromColor(c) {
  if (!c) return;
  const col = colorFromColor(c);
  if (!col || typeof col === 'string') return;
  document.documentElement.style.setProperty('--primary', `hsl(${col.h},${col.s}%,${col.l}%)`);
  document.documentElement.style.setProperty('--primary-container', `hsl(${col.h},${Math.round(col.s*.55)}%,${Math.round(col.l*.42)}%)`);
  document.documentElement.style.setProperty('--on-primary', `hsl(${col.h},${Math.round(col.s*.6)}%,${Math.round(col.l*.22)}%)`);
  document.documentElement.style.setProperty('--on-primary-container', `hsl(${col.h},${Math.round(col.s*.7)}%,${Math.round(Math.min(92,col.l+30))}%)`);
  const fb=$('#fullBg'); if(fb) fb.style.background=`hsl(${col.h},${col.s}%,${col.l}%)`;
}
function applyAccentPreset(hex) {
  document.documentElement.style.setProperty('--primary', hex);
  document.documentElement.style.setProperty('--primary-container', '#4f378b');
  document.documentElement.style.setProperty('--on-primary', '#381e72');
  document.documentElement.style.setProperty('--on-primary-container', '#eaddff');
  const fb=$('#fullBg'); if(fb) fb.style.background=hex;
}
const hashColor = (str) => {
  let h=0;
  for (let i=0;i<(str||'').length;i++) h=(h*31+str.charCodeAt(i))>>>0;
  return { h:h%360, s:70, l:60 };
};

/* ===== AUDIO GRAPH ===== */
let audioCtx, srcA, srcB, srcOnline, gainA, gainB, gainOnline, eqFilters=[], masterGain;
let audioReady = false;
function ensureAudioGraph() {
  if (audioReady) return;
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    srcA = audioCtx.createMediaElementSource(audioA);
    srcB = audioCtx.createMediaElementSource(audioB);
    try { srcOnline = audioCtx.createMediaElementSource(onlineAudio); } catch { srcOnline = null; }
    gainA = audioCtx.createGain(); gainB = audioCtx.createGain();
    gainA.gain.value=1; gainB.gain.value=1;
    const mix = audioCtx.createGain();
    srcA.connect(gainA); gainA.connect(mix);
    srcB.connect(gainB); gainB.connect(mix);
    if (srcOnline) {
      gainOnline = audioCtx.createGain(); gainOnline.gain.value = 1;
      srcOnline.connect(gainOnline); gainOnline.connect(mix);
    }
    const freqs=[60,170,310,600,1000,3000,12000];
    let node = mix;
    eqFilters = freqs.map((f, i) => {
      const bq = audioCtx.createBiquadFilter();
      bq.type = i===0 ? 'lowshelf' : i===freqs.length-1 ? 'highshelf' : 'peaking';
      bq.frequency.value=f; bq.Q.value=1; bq.gain.value=state.settings.eqBands[i]||0;
      node.connect(bq); node = bq; return bq;
    });
    masterGain = audioCtx.createGain(); masterGain.gain.value = 1;
    node.connect(masterGain); masterGain.connect(audioCtx.destination);
    audioReady = true;
  } catch (e) { console.warn('audio graph', e); }
}
function setEqBand(i,v){ state.settings.eqBands[i]=v; if(eqFilters[i]) eqFilters[i].gain.value=v; }
function applySpeed() {
  const preserve = !state.settings.pitchWithSpeed;
  [audioA,audioB,onlineAudio].forEach(a=>{
    a.playbackRate = state.settings.speed;
    a.preservesPitch = preserve;
    a.webkitPreservesPitch = preserve;
  });
}
function resumeCtx() { if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(()=>{}); }

/* ===== CROSSFADE + SWITCH ===== */
let crossfadeToken = 0;
function switchTrack(track) {
  if (!track) return;
  const old = activeAudio;
  const cf = state.settings.crossfade || 0;
  if (track.online) {
    try { old.pause(); } catch {}
    ensureAudioGraph();
    onlineAudio.src = track.url;
    onlineAudio.volume = 1;
    activeAudio = onlineAudio;
    applySpeed();
    resumeCtx();
    onlineAudio.play().catch(()=>{});
    state.playing = true;
    return;
  }
  ensureAudioGraph();
  const oldLocal = activeLocal;
  const next = inactiveLocal;
  next.src = track.url; next.volume = 1;
  applySpeed();
  const token = ++crossfadeToken;
  const running = audioReady && audioCtx && audioCtx.state === 'running';
  const now = audioCtx ? audioCtx.currentTime : 0;
  const doCrossfade = cf > 0 && running && old === oldLocal && !old.paused && oldLocal !== next;
  if (audioReady) {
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
  resumeCtx();
  next.play().catch(()=>{});
  state.playing = true;
  if (doCrossfade) {
    setTimeout(() => {
      if (crossfadeToken !== token) return;
      try { old.pause(); } catch {}
    }, cf * 1000 + 80);
  }
}

/* ===== DB ===== */
let db;
const openDB = (name, version = 2) => new Promise((res, rej) => {
  const r = indexedDB.open(name, version);
  r.onupgradeneeded = () => {
    const d = r.result;
    if (!d.objectStoreNames.contains('tracks')) d.createObjectStore('tracks', { keyPath: 'id' });
    if (!d.objectStoreNames.contains('audio')) d.createObjectStore('audio', { keyPath: 'id' });
  };
  r.onsuccess = () => res(r.result);
  r.onerror = () => rej(r.error);
});
const dbAllTracks = () => new Promise(r => {
  if (!db) return r([]);
  try {
    const q = db.transaction('tracks', 'readonly').objectStore('tracks').getAll();
    q.onsuccess = () => r(q.result || []);
    q.onerror = () => r([]);
  } catch { r([]); }
});
const dbAllAudio = () => new Promise(r => {
  if (!db) return r([]);
  try {
    const q = db.transaction('audio', 'readonly').objectStore('audio').getAll();
    q.onsuccess = () => r(q.result || []);
    q.onerror = () => r([]);
  } catch { r([]); }
});
const dbPutTrack = (tr) => new Promise(r => {
  if (!db) return r(false);
  const p = {...tr}; delete p.blob; delete p.url; delete p.data;
  try {
    const tx = db.transaction('tracks', 'readwrite');
    tx.objectStore('tracks').put(p);
    tx.oncomplete = () => r(true);
    tx.onerror = () => { showToast(t('toast_quota')); r(false); };
    tx.onabort = () => { r(false); };
  } catch { r(false); }
});
const dbPutAudio = (id, data, mime, fileName) => new Promise(r => {
  if (!db) return r(false);
  try {
    const tx = db.transaction('audio', 'readwrite');
    tx.objectStore('audio').put({ id, data, mime, fileName });
    tx.oncomplete = () => r(true);
    tx.onerror = () => { showToast(t('toast_quota')); r(false); };
    tx.onabort = () => { r(false); };
  } catch { r(false); }
});
const dbClearAll = () => new Promise(r => {
  if (!db) return r();
  try {
    const tx = db.transaction(['tracks','audio'], 'readwrite');
    tx.objectStore('tracks').clear();
    tx.objectStore('audio').clear();
    tx.oncomplete = () => r();
    tx.onerror = () => r();
  } catch { r(); }
});
async function migrateToV2() {
  try {
    const tracks = await dbAllTracks();
    let count = 0;
    for (const tr of tracks) {
      if (tr.data) {
        await dbPutAudio(tr.id, tr.data, tr.mime || 'audio/mpeg', tr.fileName || 'track');
        await dbPutTrack(tr);
        count++;
      }
    }
    if (count) console.log(`Migrated ${count} legacy tracks`);
  } catch {}
}

/* ===== LYRICS ===== */
const parseLRC = (lrc) => {
  const out=[]; let offset=0;
  for (const raw of lrc.split('\n')) {
    const line=raw.trim(); if(!line) continue;
    const off=line.match(/^\[offset:([+-]?\d+)\]$/i);
    if(off){ offset=parseInt(off[1],10)/1000; continue; }
    const tags=[...line.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)];
    if(!tags.length) continue;
    const text=line.replace(/\[(\d+):(\d+(?:\.\d+)?)\]/g,'').trim();
    if(!text) continue;
    for(const m of tags){ const t=parseInt(m[1],10)*60+parseFloat(m[2])+offset; out.push({t,text}); }
  }
  return out.sort((a,b)=>a.t-b.t);
};

async function lyricsLRCLIB(track) {
  const p = new URLSearchParams({ track_name: track.name, artist_name: track.artists || '' });
  if (track.album) p.set('album_name', track.album);
  const arr = await fetchJSONProxy('https://lrclib.net/api/search?' + p.toString());
  if (!Array.isArray(arr) || !arr.length) return null;
  const synced = arr.find(x => x.syncedLyrics);
  if (synced) return { synced:true, lines: parseLRC(synced.syncedLyrics), provider:'LRCLIB' };
  const plain = arr.find(x => x.plainLyrics);
  if (plain) return { synced:false, lines: plain.plainLyrics.split('\n').map(text=>({t:null,text})), provider:'LRCLIB' };
  return null;
}

async function lyricsGenius(track) {
  const q = `${track.name} ${track.artists || ''}`.trim();
  const search = await fetchJSONProxy(`https://genius.com/api/search/multi?q=${encodeURIComponent(q)}`);
  const hit = search?.response?.sections?.find(s => s.type === 'song')?.hits?.[0]?.result;
  if (!hit?.url) return null;
  const html = await fetchTextProxy(hit.url);
  if (!html) return null;
  const m = html.match(/<div[^>]*data-lyrics-container="true"[^>]*>([\s\S]*?)<\/div>\s*<\/div>/);
  if (!m) return null;
  let text = m[1]
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/^\d+\s*Contributors.*$/gm, '')
    .replace(/\[\d+\]/g, '')
    .trim();
  if (text.length < 30) return null;
  return { synced:false, lines: text.split('\n').map(l => ({t:null, text:l})).filter(l=>l.text.trim()), provider:'Genius' };
}

async function lyricsOVH(track) {
  const data = await fetchJSONProxy(`https://api.lyrics.ovh/v1/${encodeURIComponent(track.artists || '')}/${encodeURIComponent(track.name)}`);
  if (data?.lyrics) return { synced:false, lines: data.lyrics.split('\n').map(text=>({t:null,text})), provider:'lyrics.ovh' };
  return null;
}

let lyricsRaf = null;
let lyricsState = null;
function stopLyricsLoop() {
  if (lyricsRaf) cancelAnimationFrame(lyricsRaf);
  lyricsRaf = null;
}
function startLyricsLoop() {
  stopLyricsLoop();
  if (!state.lyrics?.synced || !lyricsState) return;
  const el = $('#lyricsContent');
  const view = $('#lyricsView');
  const lines = state.lyrics.lines;
  const tick = () => {
    if (!state.lyricsOn || !state.lyrics?.synced || !lyricsState || !el || !view) { lyricsRaf = null; return; }
    const track = state.queue[state.index];
    const offset = track?.lyricsOffset || 0;
    const time = (activeAudio.currentTime || 0) - offset;
    let idx = -1;
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].t <= time) idx = i; else break;
    }
    if (idx < 0) idx = 0;
    const cur = lyricsState.offsets[idx];
    const next = lyricsState.offsets[idx + 1];
    if (!cur) { lyricsRaf = requestAnimationFrame(tick); return; }
    const center = view.clientHeight * 0.42;
    let y;
    if (next && lines[idx + 1]) {
      const span = lines[idx + 1].t - lines[idx].t;
      const p = span > 0 ? Math.max(0, Math.min(1, (time - lines[idx].t) / span)) : 1;
      const y1 = center - (cur.top + cur.height / 2);
      const y2 = center - (next.top + next.height / 2);
      y = y1 + (y2 - y1) * p;
    } else {
      y = center - (cur.top + cur.height / 2);
    }
    el.style.transform = `translate3d(0,${y.toFixed(2)}px,0)`;
    if (idx !== lyricsState.active) {
      lyricsState.active = idx;
      lyricsState.els.forEach((node, i) => node.classList.toggle('active', i === idx));
    }
    lyricsRaf = requestAnimationFrame(tick);
  };
  lyricsRaf = requestAnimationFrame(tick);
}

function renderLyrics(msg) {
  const el = $('#lyricsContent');
  const view = $('#lyricsView');
  if (!el || !view) return;
  stopLyricsLoop();
  lyricsState = null;
  if (msg) {
    el.innerHTML = `<div class="lyric-empty">${esc(msg)}</div>`;
    view.classList.remove('synced'); view.classList.add('unsynced');
    return;
  }
  if (!state.lyrics || !state.lyrics.lines?.length) {
    el.innerHTML = `<div class="lyric-empty">${esc(t('lyrics_none'))}<br><button class="lyric-retry" id="retryLyrics">${esc(t('lyrics_retry'))}</button></div>`;
    view.classList.remove('synced'); view.classList.add('unsynced');
    const rb = $('#retryLyrics');
    if (rb) rb.addEventListener('click', () => { if (state.index >= 0) loadLyrics(state.queue[state.index]); });
    return;
  }
  el.innerHTML = state.lyrics.lines.map((l, i) => `<div class="lyric-line" data-i="${i}" data-t="${l.t ?? ''}">${esc(l.text)}</div>`).join('');
  view.classList.toggle('synced', !!state.lyrics.synced);
  view.classList.toggle('unsynced', !state.lyrics.synced);
  el.style.transform = 'translate3d(0,0,0)';
  requestAnimationFrame(() => {
    const els = [...el.querySelectorAll('.lyric-line')];
    const parentRect = el.getBoundingClientRect();
    const offsets = els.map(e => {
      const r = e.getBoundingClientRect();
      return { top: r.top - parentRect.top, height: r.height };
    });
    lyricsState = { els, offsets, active: -1 };
    els.forEach((node, i) => node.addEventListener('click', () => {
      const tt = parseFloat(node.dataset.t);
      if (!isNaN(tt) && activeAudio.duration) activeAudio.currentTime = tt;
    }));
    if (state.lyrics.synced && state.lyricsOn) startLyricsLoop();
  });
}

async function loadLyrics(track) {
  state.lyrics = null;
  renderLyrics(t('lyrics_loading'));
  const providers = [lyricsLRCLIB, lyricsGenius, lyricsOVH];
  for (const fn of providers) {
    try {
      const res = await fn(track);
      if (res && res.lines?.length) {
        state.lyrics = res;
        renderLyrics();
        return;
      }
    } catch {}
  }
  renderLyrics(t('lyrics_none'));
}

/* ===== METADATA SEARCH ===== */
async function itunesSearch(q) {
  const data = await jsonp(`https://itunes.apple.com/search?term=${encodeURIComponent(q)}&media=music&entity=song&limit=12`);
  return data?.results || [];
}
async function deezerSearch(q) {
  const data = await fetchJSONProxy(`https://api.deezer.com/search?q=${encodeURIComponent(q)}&limit=10`);
  return data?.data || [];
}
async function archiveSearch(q) {
  const url = `https://archive.org/advancedsearch.php?q=${encodeURIComponent(q+' AND mediatype:(audio)')}&fl[]=identifier&fl[]=title&fl[]=creator&fl[]=year&fl[]=downloads&rows=12&page=1&output=json&sort[]=downloads desc`;
  const data = await fetchJSONProxy(url);
  const docs = data?.response?.docs || [];
  return docs.map(d=>({
    name: d.title || d.identifier,
    artists: Array.isArray(d.creator)? d.creator.join(', ') : (d.creator||''),
    album: d.year || '', duration: 0,
    cover: `https://archive.org/services/img/${encodeURIComponent(d.identifier)}`,
    source: 'Archive', iaId: d.identifier, online: true
  }));
}
async function radioSearch(q) {
  const url = `https://de1.api.radio-browser.info/json/stations/search?name=${encodeURIComponent(q)}&limit=8&hidebroken=true&order=clickcount&reverse=true`;
  const data = await fetchJSONProxy(url);
  if (!Array.isArray(data)) return [];
  return data.filter(s=>s.url_resolved && /^https:/i.test(s.url_resolved)).map(s=>({
    name: s.name, artists: s.tags || s.country || 'Radio', album:'', duration:0,
    cover: s.favicon || null, url: s.url_resolved, source:'Radio', online:true
  }));
}
const PIPED = ['https://pipedapi.kavin.rocks','https://pipedapi.adminforge.de','https://api.piped.private.coffee'];
async function youtubeSearch(q) {
  for (const base of PIPED) {
    const data = await withTimeout(fetchJSONProxy(`${base}/search?q=${encodeURIComponent(q)}&filter=music_songs`), 4500);
    if (data?.items?.length) {
      return data.items.filter(x=>x.url && x.url.includes('watch')).slice(0,10).map(x=>{
        const id = (x.url.match(/[?&]v=([^&]+)/)||[])[1] || x.url.split('/').pop();
        return {
          name:x.title, artists:x.uploaderName||'', album:'', duration:x.duration||0,
          cover:x.thumbnail||`https://i.ytimg.com/vi/${id}/mqdefault.jpg`,
          source:'YouTube', ytId:id, online:true
        };
      });
    }
  }
  return [];
}
async function resolveArchive(id) {
  const data = await withTimeout(fetchJSONProxy(`https://archive.org/metadata/${encodeURIComponent(id)}`), 8000);
  const files = data?.files || [];
  const audio = files.filter(f=>/\.(mp3|m4a|ogg|oga|flac|wav)$/i.test(f.name||''));
  const pick = audio.find(f=>/\.mp3$/i.test(f.name)) || audio.find(f=>/\.m4a$/i.test(f.name)) || audio[0];
  if (!pick) return null;
  const path = pick.name.split('/').map(encodeURIComponent).join('/');
  return `https://archive.org/download/${encodeURIComponent(id)}/${path}`;
}
async function resolveYouTube(id) {
  for (const base of PIPED) {
    const data = await withTimeout(fetchJSONProxy(`${base}/streams/${id}`), 5000);
    const streams = data?.audioStreams || [];
    if (streams.length) {
      const s = streams.sort((a,b)=>(b.bitrate||0)-(a.bitrate||0))[0];
      if (s?.url) return s.url;
    }
  }
  return null;
}
async function musicBrainzSearch(title, artist) {
  const q = `recording:"${(title||'').replace(/"/g,'')}"${artist?` AND artist:"${artist.replace(/"/g,'')}"`:''}`;
  const url = `https://musicbrainz.org/ws/2/recording?query=${encodeURIComponent(q)}&fmt=json&limit=3`;
  const data = await fetchJSONProxy(url);
  const rec = data?.recordings?.[0]; if(!rec) return null;
  const rel = rec.releases?.[0];
  return {
    artist: (rec['artist-credit']||[]).map(a=>a.name).join(', '),
    title: rec.title, album: rel?.title, releaseId: rel?.id, date: rel?.date
  };
}
async function theAudioDbSearch(artist, title) {
  if

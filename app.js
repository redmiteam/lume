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
    nav_home:'Главная', nav_library:'Медиатека', nav_search:'Поиск', nav_settings:'Настройки',
    home_shuffle:'Перемешать', home_eq:'Эквалайзер', home_quick:'Quick play', home_recent:'Недавние',
    home_empty:'Добавь треки в «Медиатека» или найди в «Поиск»',
    library_title:'Медиатека',
    library_empty:'Пока пусто. Нажми иконку папки справа вверху, чтобы импортировать треки, или найди в «Поиск».',
    search_title:'Поиск', search_placeholder:'Трек, артист, альбом...', search_loading:'Поиск...', search_nothing:'Ничего не найдено',
    settings_title:'Настройки', settings_appearance:'Внешний вид', settings_theme:'Тема', settings_theme_sub:'Тёмная / светлая / AMOLED',
    settings_accent:'Акцент', settings_accent_sub:'Из обложки или свой цвет', settings_accent_color:'Цвет акцента', settings_accent_color_sub:'Если выбран Preset',
    settings_bg:'Фон', settings_bg_sub:'Чистый чёрный / угольный / тинт / рамки',
    settings_card_rounding:'Скругление карточек', settings_card_rounding_sub:'px',
    settings_player:'Плеер', settings_btn_shape:'Форма кнопок', settings_btn_shape_sub:'Таблетки / круги / квадраты / острые',
    settings_track_align:'Выравнивание трека', settings_track_align_sub:'Центр / слева / к низу',
    settings_typography:'Типографика', settings_font_head:'Шрифт заголовков', settings_font_lyrics:'Шрифт лирики', settings_font_time:'Шрифт таймкодов',
    settings_lyrics_size:'Размер лирики',
    settings_mini:'Мини-плеер', settings_mini_shape:'Форма', settings_mini_shape_sub:'Остров / во всю ширину / капсула / плоский',
    settings_mini_buttons:'Кнопки', settings_mini_buttons_sub:'Пауза + некст / пауза + прев / только пауза / выкл',
    settings_mini_progress:'Прогресс', settings_mini_progress_sub:'Волна / линия / выкл',
    settings_lyrics:'Лирика', settings_active_lyric:'Цвет активной строки', settings_active_lyric_sub:'Глоу / белый / акцент / чип',
    settings_scrubber:'Скраббер', settings_scrub_thick:'Толщина линии', settings_scrub_thumb:'Форма бегунка', settings_scrub_thumb_sub:'Точка / палка / капсула', settings_scrub_wave:'Амплитуда волны',
    settings_playback:'Воспроизведение', settings_crossfade:'Кроссфейд', settings_crossfade_sub:'сек',
    settings_speed:'Скорость', settings_pitch:'Питч следует за скоростью', settings_pitch_sub:'Как на виниле',
    settings_eq:'Эквалайзер', settings_eq_sub:'7 полос, пресеты',
    settings_library:'Медиатека', settings_import:'Импорт треков', settings_import_sub:'Из Файлов',
    settings_clear:'Очистить медиатеку', settings_clear_sub:'Удалить все треки',
    settings_export:'Экспорт медиатеки', settings_export_sub:'JSON-файл',
    settings_import_lib:'Импорт медиатеки', settings_import_lib_sub:'Из JSON',
    settings_quality_badge:'Бейдж качества', settings_quality_badge_sub:'Скрыть / Lossless / Битрейт / Формат',
    settings_cloud:'Облако', settings_cloud_sub:'Синхронизация метаданных', settings_cloud_url:'URL воркера', settings_cloud_token:'Токен', settings_cloud_id:'ID пользователя',
    settings_cloud_push:'↑ Загрузить в облако', settings_cloud_pull:'↓ Скачать из облака',
    settings_language:'Язык / Language', settings_language_sub:'Переключение интерфейса',
    settings_remote:'Remote JSON', settings_remote_sub:'URL плейлиста (R2/Worker)', settings_remote_btn:'Загрузить',
    settings_version:'Версия', settings_version_sub:'lume 2.2.0',
    player_now:'Сейчас играет', player_menu_title:'Плеер', eq_title:'Эквалайзер', sleep_title:'Таймер сна',
    lyrics_loading:'Загрузка...', lyrics_none:'Текст не найден', lyrics_retry:'Повторить',
    greeting_morning:'Доброе утро', greeting_day:'Добрый день', greeting_evening:'Добрый вечер', greeting_night:'Доброй ночи',
    toast_added:'Добавлено', toast_error:'Ошибка', toast_cleared:'Очищено', toast_loaded:'Загружено', toast_stream:'Поток недоступен',
    toast_exported:'Экспортировано', toast_imported:'Импортировано', toast_pushed:'Отправлено', toast_pulled:'Получено',
    toast_quota:'Хранилище заполнено', toast_sleep:'Таймер сна выключен',
    confirm_clear:'Удалить все треки из медиатеки?', done:'✓', fail:'×',
    sleep_off:'Выкл', sleep_15:'15 мин', sleep_30:'30 мин', sleep_45:'45 мин', sleep_60:'1 час', sleep_end:'Конец трека'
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
    settings_bg:'Background', settings_bg_sub:'Pure black / charcoal / tint / outline',
    settings_card_rounding:'Card rounding', settings_card_rounding_sub:'px',
    settings_player:'Player', settings_btn_shape:'Button shape', settings_btn_shape_sub:'Pills / circles / squares / sharp',
    settings_track_align:'Track alignment', settings_track_align_sub:'Center / left / bottom',
    settings_typography:'Typography', settings_font_head:'Headers font', settings_font_lyrics:'Lyrics font', settings_font_time:'Timecodes font',
    settings_lyrics_size:'Lyrics size',
    settings_mini:'Mini player', settings_mini_shape:'Shape', settings_mini_shape_sub:'Island / full / capsule / flat',
    settings_mini_buttons:'Buttons', settings_mini_buttons_sub:'Pause + next / pause + prev / pause only / off',
    settings_mini_progress:'Progress', settings_mini_progress_sub:'Wave / line / off',
    settings_lyrics:'Lyrics', settings_active_lyric:'Active line color', settings_active_lyric_sub:'Glow / white / accent / chip',
    settings_scrubber:'Scrubber', settings_scrub_thick:'Line thickness', settings_scrub_thumb:'Thumb shape', settings_scrub_thumb_sub:'Dot / bar / capsule', settings_scrub_wave:'Wave amplitude',
    settings_playback:'Playback', settings_crossfade:'Crossfade', settings_crossfade_sub:'sec',
    settings_speed:'Speed', settings_pitch:'Pitch follows speed', settings_pitch_sub:'Vinyl-like',
    settings_eq:'Equalizer', settings_eq_sub:'7 bands, presets',
    settings_library:'Library', settings_import:'Import tracks', settings_import_sub:'From Files',
    settings_clear:'Clear library', settings_clear_sub:'Remove all tracks',
    settings_export:'Export library', settings_export_sub:'JSON file',
    settings_import_lib:'Import library', settings_import_lib_sub:'From JSON',
    settings_quality_badge:'Quality badge', settings_quality_badge_sub:'Hidden / Lossless / Bitrate / Format',
    settings_cloud:'Cloud', settings_cloud_sub:'Metadata sync', settings_cloud_url:'Worker URL', settings_cloud_token:'Token', settings_cloud_id:'User ID',
    settings_cloud_push:'↑ Push to cloud', settings_cloud_pull:'↓ Pull from cloud',
    settings_language:'Language', settings_language_sub:'Interface switch',
    settings_remote:'Remote JSON', settings_remote_sub:'Playlist URL (R2/Worker)', settings_remote_btn:'Load',
    settings_version:'Version', settings_version_sub:'lume 2.2.0',
    player_now:'Now playing', player_menu_title:'Player', eq_title:'Equalizer', sleep_title:'Sleep timer',
    lyrics_loading:'Loading...', lyrics_none:'Lyrics not found', lyrics_retry:'Retry',
    greeting_morning:'Good morning', greeting_day:'Good afternoon', greeting_evening:'Good evening', greeting_night:'Good night',
    toast_added:'Added', toast_error:'Error', toast_cleared:'Cleared', toast_loaded:'Loaded', toast_stream:'Stream unavailable',
    toast_exported:'Exported', toast_imported:'Imported', toast_pushed:'Pushed', toast_pulled:'Pulled',
    toast_quota:'Storage full', toast_sleep:'Sleep timer off',
    confirm_clear:'Delete all tracks from library?', done:'✓', fail:'×',
    sleep_off:'Off', sleep_15:'15 min', sleep_30:'30 min', sleep_45:'45 min', sleep_60:'1 hour', sleep_end:'End of track'
  }
};

let lang = 'ru';
const t = (k) => (I18N[lang] && I18N[lang][k]) || I18N.ru[k] || k;

/* ===== DEFAULT SETTINGS ===== */
const DEFAULT_SETTINGS = {
  theme: 'dark', accentMode: 'auto', accentColor: '#d0bcff',
  bgStyle: 'charcoal', cardRounding: 20,
  buttonShape: 'pill', trackAlign: 'center',
  fontHead: 'system', fontHeadItalic: false, fontHeadBold: true,
  fontLyrics: 'system', fontLyricsItalic: false, fontLyricsBold: true,
  fontTime: 'mono', fontTimeItalic: false, fontTimeBold: true,
  miniShape: 'island', miniButtons: 'pause-next', miniProgress: 'wave',
  scrubThick: 4, scrubThumb: 'dot', scrubWave: 6,
  activeLyric: 'glow', lyricsSize: 'medium',
  crossfade: 0, speed: 1, pitchWithSpeed: true, eqPreset: 'flat',
  eqBands: [0,0,0,0,0,0,0],
  qualityBadge: 'lossless',
  cloudUrl: '', cloudToken: '', cloudUserId: '', remoteUrl: '',
  lang: 'ru', sleepTimer: 0
};

const state = {
  library: [], queue: [], index: -1,
  playing: false, shuffle: false, repeat: 0,
  lyricsOn: false, seeking: false,
  lyrics: null, lyricsTrackId: null,
  settings: { ...DEFAULT_SETTINGS },
  sleep: { mode: 'off', until: 0 }
};

/* ===== UTILS ===== */
const fmt = (s) => { if (!isFinite(s) || s < 0) s = 0; return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'); };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => crypto.randomUUID ? crypto.randomUUID() : (Date.now() + Math.random()).toString(36);
const withTimeout = (p, ms) => Promise.race([Promise.resolve(p).catch(() => null), new Promise(r => setTimeout(() => r(null), ms))]);
const colorCss = (c) => !c ? '#333' : (typeof c === 'string' ? c : `hsl(${c.h},${c.s}%,${c.l}%)`);
const hashColor = (str) => { let h=0; for (let i=0;i<(str||'').length;i++) h=(h*31+str.charCodeAt(i))>>>0; return { h:h%360, s:70, l:60 }; };

function greetingText() {
  const h = new Date().getHours();
  if (h < 5)  return t('greeting_night');
  if (h < 12) return t('greeting_morning');
  if (h < 18) return t('greeting_day');
  return t('greeting_evening');
}

function monthLabel(ts) {
  const d = new Date(ts), now = new Date();
  if (d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth())
    return lang === 'ru' ? 'В этом месяце' : 'This month';
  return d.toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'en-US',
    { month: 'long', year: 'numeric' });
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
    s=Math.min(1,Math.max(.5,s)); l=Math.min(.62,Math.max(.46,l));
    URL.revokeObjectURL(url);
    return { h:Math.round(h), s:Math.round(s*100), l:Math.round(l*100) };
  } catch { return null; }
}
function applyAccentFromColor(c) {
  if (!c) return;
  const col = typeof c === 'string' ? hashColor(c) : c;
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

/* ===== DB: split stores ===== */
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
const dbMetaAll = () => new Promise(r => {
  if (!db) return r([]);
  try { const q = db.transaction('meta', 'readonly').objectStore('meta').getAll(); q.onsuccess = () => r(q.result || []); q.onerror = () => r([]); } catch { r([]); }
});
const dbMetaPut = (m) => new Promise((res, rej) => {
  if (!db) return res();
  try { const q = db.transaction('meta', 'readwrite').objectStore('meta').put(m); q.onsuccess = () => res(); q.onerror = () => rej(q.error); } catch (e) { rej(e); }
});
const dbMetaClear = () => new Promise(r => {
  if (!db) return r();
  try { const q = db.transaction('meta', 'readwrite').objectStore('meta').clear(); q.onsuccess = () => r(); q.onerror = () => r(); } catch { r(); }
});
const dbAudioPut = (a) => new Promise((res, rej) => {
  if (!db) return res();
  try { const q = db.transaction('audio', 'readwrite').objectStore('audio').put(a); q.onsuccess = () => res(); q.onerror = () => rej(q.error); } catch (e) { rej(e); }
});
const dbAudioGet = (id) => new Promise(r => {
  if (!db) return r(null);
  try { const q = db.transaction('audio', 'readonly').objectStore('audio').get(id); q.onsuccess = () => r(q.result || null); q.onerror = () => r(null); } catch { r(null); }
});
const dbAudioClear = () => new Promise(r => {
  if (!db) return r();
  try { const q = db.transaction('audio', 'readwrite').objectStore('audio').clear(); q.onsuccess = () => r(); q.onerror = () => r(); } catch { r(); }
});

async function migrateOld() {
  try {
    const old = await new Promise((res, rej) => {
      const r = indexedDB.open('m9xvii-music');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    if (!old.objectStoreNames.contains('tracks')) return;
    const rows = await new Promise(r => {
      const q = old.transaction('tracks', 'readonly').objectStore('tracks').getAll();
      q.onsuccess = () => r(q.result || []);
      q.onerror = () => r([]);
    });
    if (!rows.length) return;
    for (const row of rows) {
      const meta = { ...row };
      delete meta.data; delete meta.mime; delete meta.fileName; delete meta.blob; delete meta.url;
      try { await dbMetaPut(meta); } catch {}
      if (row.data) {
        try { await dbAudioPut({ id: row.id, data: row.data, mime: row.mime || 'audio/mpeg', fileName: row.fileName || 'track' }); } catch {}
      }
    }
    old.close();
  } catch {}
}

/* ===== AUDIO GRAPH ===== */
let audioCtx, srcA, srcB, srcOnline, gainA, gainB, gainOnline, eqFilters=[], masterGain;
let audioReady = false;
function ensureAudioGraph() {
  if (audioReady) return;
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    srcA = audioCtx.createMediaElementSource(audioA);
    srcB = audioCtx.createMediaElementSource(audioB);
    srcOnline = audioCtx.createMediaElementSource(onlineAudio);
    gainA = audioCtx.createGain(); gainA.gain.value = 1;
    gainB = audioCtx.createGain(); gainB.gain.value = 1;
    gainOnline = audioCtx.createGain(); gainOnline.gain.value = 1;
    const mix = audioCtx.createGain();
    srcA.connect(gainA).connect(mix);
    srcB.connect(gainB).connect(mix);
    srcOnline.connect(gainOnline).connect(mix);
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
  } catch (e) { console.warn('audio graph', e); }
}
function setEqBand(i, v) { state.settings.eqBands[i] = v; if (eqFilters[i]) eqFilters[i].gain.value = v; }
function applySpeed() {
  const preserve = !state.settings.pitchWithSpeed;
  [audioA, audioB, onlineAudio].forEach(a => {
    a.playbackRate = state.settings.speed;
    a.preservesPitch = preserve;
    a.webkitPreservesPitch = preserve;
  });
}
function resumeCtx() { if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(()=>{}); }

/* ===== CROSSFADE WITH TOKEN ===== */
let crossfadeToken = 0;
async function switchTrack(track) {
  if (!track) return;
  const old = activeAudio;
  const cf = state.settings.crossfade || 0;
  ensureAudioGraph();
  resumeCtx();

  if (track.online) {
    try { old.pause(); } catch {}
    onlineAudio.src = track.url;
    onlineAudio.volume = 1;
    activeAudio = onlineAudio;
    applySpeed();
    try {
      await onlineAudio.play();
      state.playing = true;
    } catch {
      resumeCtx();
      try { await onlineAudio.play(); state.playing = true; }
      catch { state.playing = false; showToast(t('toast_stream')); }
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

/* ===== LYRICS ===== */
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
    for (const m of tags) { const t = parseInt(m[1], 10) * 60 + parseFloat(m[2]) + offset; out.push({ t, text }); }
  }
  return out.sort((a, b) => a.t - b.t);
};

async function lyricsLRCLIB(track) {
  if (track.duration) {
    const p = new URLSearchParams({
      track_name: track.name, artist_name: track.artists || '',
      album_name: track.album || '', duration: Math.round(track.duration)
    });
    const data = await withTimeout(fetchJSONProxy('https://lrclib.net/api/get?' + p.toString()), 6000);
    if (data?.syncedLyrics) return { synced:true, lines: parseLRC(data.syncedLyrics), provider:'LRCLIB' };
    if (data?.plainLyrics) return { synced:false, lines: data.plainLyrics.split('\n').map(text=>({t:null,text})), provider:'LRCLIB' };
  }
  const p = new URLSearchParams({ track_name: track.name, artist_name: track.artists || '' });
  if (track.album) p.set('album_name', track.album);
  const arr = await withTimeout(fetchJSONProxy('https://lrclib.net/api/search?' + p.toString()), 7000);
  if (!Array.isArray(arr) || !arr.length) return null;
  const synced = arr.find(x => x.syncedLyrics);
  if (synced?.syncedLyrics) return { synced:true, lines: parseLRC(synced.syncedLyrics), provider:'LRCLIB' };
  const plain = arr.find(x => x.plainLyrics);
  if (plain?.plainLyrics) return { synced:false, lines: plain.plainLyrics.split('\n').map(text=>({t:null,text})), provider:'LRCLIB' };
  return null;
}

async function lyricsOVH(track) {
  const data = await withTimeout(fetchJSONProxy(`https://api.lyrics.ovh/v1/${encodeURIComponent(track.artists || '')}/${encodeURIComponent(track.name)}`), 7000);
  if (data?.lyrics) {
    const lines = data.lyrics.split('\n').map(l => l.trim()).filter(Boolean).map(text => ({ t: null, text }));
    if (lines.length) return { synced:false, lines, provider:'lyrics.ovh' };
  }
  return null;
}

async function lyricsLyrist(track) {
  const slug = `${track.name}/${track.artists || ''}`.replace(/\s+/g, '%20');
  const data = await withTimeout(fetchJSONProxy(`https://lyrist.vercel.app/api/${slug}`), 6000);
  if (data?.lyrics) {
    const lines = data.lyrics.split('\n').map(l => l.trim()).filter(Boolean).map(text => ({ t: null, text }));
    if (lines.length) return { synced:false, lines, provider:'lyrist' };
  }
  return null;
}

let lyricsRaf = null;
let lyricsState = null;
function stopLyricsLoop() { if (lyricsRaf) cancelAnimationFrame(lyricsRaf); lyricsRaf = null; }

function startLyricsLoop() {
  stopLyricsLoop();
  if (!state.lyrics?.synced || !lyricsState || !state.lyricsOn) return;
  const el = $('#lyricsContent');
  const view = $('#lyricsView');
  if (!el || !view) return;
  const lines = state.lyrics.lines;
  const tick = () => {
    if (!state.lyricsOn || !state.lyrics?.synced || !lyricsState) { lyricsRaf = null; return; }
    const tr = state.queue[state.index];
    const time = (activeAudio.currentTime || 0) + (tr?.lyricsOffset || 0);
    let idx = -1;
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].t <= time) idx = i; else break;
    }
    if (idx < 0) idx = 0;
    const cur = lyricsState.offsets[idx];
    if (!cur) { lyricsRaf = requestAnimationFrame(tick); return; }
    const next = lyricsState.offsets[idx + 1];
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
  if (msg === t('lyrics_loading')) {
    el.innerHTML = `<div class="lyric-skel">${
      Array.from({length: 7}, () => '<div class="lyric-skel-line"></div>').join('')
    }</div>`;
    view.classList.remove('synced'); view.classList.add('unsynced');
    return;
  }
  if (msg) {
    el.innerHTML = `<div class="lyric-empty">${esc(msg)}</div>`;
    view.classList.remove('synced'); view.classList.add('unsynced');
    return;
  }
  if (!state.lyrics || !state.lyrics.lines?.length) {
    el.innerHTML = `<div class="lyric-empty">${esc(t('lyrics_none'))}<br><button class="lyric-retry" id="retryLyrics">${esc(t('lyrics_retry'))}</button></div>`;
    view.classList.remove('synced'); view.classList.add('unsynced');
    const rb = $('#retryLyrics');
    if (rb) rb.addEventListener('click', () => { if (state.index >= 0) loadLyrics(state.queue[state.index], true); });
    return;
  }
  const synced = !!state.lyrics.synced;
  el.innerHTML = state.lyrics.lines.map((l, i) =>
    `<div class="lyric-line" data-i="${i}" data-t="${l.t ?? ''}">${esc(l.text)}</div>`
  ).join('');
  view.classList.toggle('synced', synced);
  view.classList.toggle('unsynced', !synced);
  el.style.transform = 'translate3d(0,0,0)';
  requestAnimationFrame(async () => {
    if (document.fonts?.ready) { try { await document.fonts.ready; } catch {} }
    const els = [...el.querySelectorAll('.lyric-line')];
    const offsets = els.map(e => ({ top: e.offsetTop, height: e.offsetHeight }));
    lyricsState = { els, offsets, active: -1 };
    if (synced) {
      els.forEach((node) => node.addEventListener('click', () => {
        const tt = parseFloat(node.dataset.t);
        if (!isNaN(tt) && activeAudio.duration) activeAudio.currentTime = tt;
      }));
      if (state.lyricsOn) startLyricsLoop();
    }
  });
}

async function loadLyrics(track, force) {
  if (!force && state.lyricsTrackId === track.id && state.lyrics) {
    renderLyrics();
    return;
  }
  state.lyrics = null;
  state.lyricsTrackId = track.id;
  renderLyrics(t('lyrics_loading'));
  const providers = [lyricsLRCLIB, lyricsOVH, lyricsLyrist];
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

/* ===== METADATA / SEARCH ===== */
async function itunesSearch(q) {
  const data = await new Promise(resolve => {
    const cb = '__jp_' + Math.random().toString(36).slice(2);
    const s = document.createElement('script');
    let done = false;
    const finish = (val) => { if (done) return; done = true; try { delete window[cb]; } catch {} s.remove(); resolve(val); };
    setTimeout(() => finish(null), 7000);
    window[cb] = (data) => finish(data);
    s.onerror = () => finish(null);
    s.src = `https://itunes.apple.com/search?term=${encodeURIComponent(q)}&media=music&entity=song&limit=12&callback=${cb}`;
    document.body.appendChild(s);
  });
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
        return { name:x.title, artists:x.uploaderName||'', album:'', duration:x.duration||0,
          cover:x.thumbnail||`https://i.ytimg.com/vi/${id}/mqdefault.jpg`, source:'YouTube', ytId:id, online:true };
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
  return { artist:(rec['artist-credit']||[]).map(a=>a.name).join(', '), title:rec.title, album:rel?.title, releaseId:rel?.id };
}
async function theAudioDbSearch(artist, title) {
  if (!artist) return null;
  const url = `https://www.theaudiodb.com/api/v1/json/2/searchtrack.php?s=${encodeURIComponent(artist)}&t=${encodeURIComponent(title)}`;
  const data = await fetchJSONProxy(url);
  const tr = data?.track?.[0]; if(!tr) return null;
  return { cover: tr.strAlbumThumb || tr.strTrackThumb, album: tr.strAlbum, artist: tr.strArtist };
}

/* ===== QUALITY ===== */
function getQuality(tr) {
  if (tr.online) return null;
  const name = tr.fileName || '';
  const ext = name.split('.').pop().toUpperCase();
  const lossless = ['FLAC','WAV','ALAC','AIFF'].includes(ext);
  return { ext, lossless, bitrate: tr.bitrate || null, sampleRate: tr.sampleRate || null };
}
function estimateBitrate(sizeBytes, duration) {
  if (!sizeBytes || !duration) return null;
  return Math.round((sizeBytes * 8 / duration) / 1000);
}

/* ===== RENDER ===== */
function playFromLibrary(i) { state.queue = state.library.slice(); playIndex(i); }

function renderHome() {
  const g = $('#greeting'); if (g) g.textContent = greetingText();
  const qg = $('#quickGrid'), rec = $('#recentList');
  if (!qg || !rec) return;
  if (!state.library.length) {
    qg.innerHTML = `<div class="empty-mini">${esc(t('home_empty'))}</div>`;
    rec.innerHTML = '';
    return;
  }
  qg.innerHTML = state.library.slice(0,6).map((tr,i)=>`
    <div class="quick-item" data-i="${i}">
      <div class="quick-cover" style="background:${colorCss(tr.color)}">${tr.cover ? `<img src="${tr.cover}" loading="lazy">` : esc((tr.name||'?')[0].toUpperCase())}</div>
      <div class="quick-name">${esc(tr.name)}</div>
    </div>`).join('');
  qg.querySelectorAll('.quick-item').forEach(el => el.addEventListener('click', () => playFromLibrary(+el.dataset.i)));
  rec.innerHTML = state.library.slice(0,5).map((tr,i)=>`
    <div class="recent-item" data-i="${i}">
      <div class="recent-cover" style="background:${colorCss(tr.color)}">${tr.cover ? `<img src="${tr.cover}" loading="lazy">` : esc((tr.name||'?')[0].toUpperCase())}</div>
      <div class="recent-info"><div class="recent-name">${esc(tr.name)}</div><div class="recent-artist">${esc(tr.artists||'—')}</div></div>
    </div>`).join('');
  rec.querySelectorAll('.recent-item').forEach(el => el.addEventListener('click', () => playFromLibrary(+el.dataset.i)));
}

function renderLibrary() {
  const el = $('#libraryList');
  if (!el) return;
  if (!state.library.length) {
    el.innerHTML = `<div class="empty-mini" style="margin-top:20px">${esc(t('library_empty'))}</div>`;
    return;
  }
  const groups=[]; let curKey=null, cur=null;
  state.library.forEach((tr,i)=>{
    const key = tr.addedAt ? monthLabel(tr.addedAt) : (lang==='ru'?'Ранее':'Earlier');
    if (key !== curKey) { cur = { title:key, items:[] }; groups.push(cur); curKey=key; }
    cur.items.push({ tr, i });
  });
  el.innerHTML = groups.map(g=>`
    <div class="group-title">${esc(g.title)}</div>
    ${g.items.map(({tr,i})=>`
      <div class="lib-row" data-i="${i}">
        <div class="lib-cover" style="background:${colorCss(tr.color)}">${tr.cover ? `<img src="${tr.cover}" loading="lazy">` : esc((tr.name||'?')[0].toUpperCase())}</div>
        <div class="lib-info">
          <div class="lib-name">${esc(tr.name)}</div>
          <div class="lib-sub">${esc(tr.artists||'—')}${qualityBadgeInline(tr)}</div>
        </div>
        <button class="lib-play">${IC.play}</button>
      </div>`).join('')}
  `).join('');
  el.querySelectorAll('.lib-row').forEach(row=>{
    const i = +row.dataset.i;
    row.addEventListener('click', ()=>playFromLibrary(i));
    row.querySelector('.lib-play').addEventListener('click', e=>{ e.stopPropagation(); playFromLibrary(i); });
  });
}

function qualityBadgeInline(tr) {
  const mode = state.settings.qualityBadge;
  if (mode === 'hidden' || tr.online) return '';
  const q = getQuality(tr);
  if (!q) return '';
  if (mode === 'lossless' && !q.lossless) return '';
  if (mode === 'lossless') return ` · ${q.ext}`;
  if (mode === 'bitrate' && q.bitrate) return ` · ${q.ext} ${q.bitrate}kbps`;
  if (mode === 'format') return ` · ${q.ext}`;
  return '';
}
function qualityBadgeFull(tr) {
  const mode = state.settings.qualityBadge;
  if (mode === 'hidden' || tr.online) return null;
  const q = getQuality(tr);
  if (!q) return null;
  if (mode === 'lossless' && !q.lossless) return null;
  if (mode === 'lossless') return q.ext;
  if (mode === 'bitrate') return q.bitrate ? `${q.ext} · ${q.bitrate}kbps` : q.ext;
  if (mode === 'format') return q.ext;
  return null;
}

function renderAll() {
  try { renderHome(); } catch (e) { console.error('renderHome', e); }
  try { renderLibrary(); } catch (e) { console.error('renderLibrary', e); }
}

/* ===== MINI PLAYER ===== */
function updatePlayUI() {
  const mp=$('#miniPlay'), pb=$('#playBtn'), fp=$('#fullPlayer');
  if(mp) mp.innerHTML = state.playing ? IC.pause : IC.play;
  if(pb) pb.innerHTML = state.playing ? IC.pause : IC.play;
  if(fp) fp.classList.toggle('paused', !state.playing);
}
function updateRepeatUI() {
  const rb=$('#repeatBtn'); if(!rb) return;
  rb.innerHTML = state.repeat===2 ? IC.repeatOne : IC.repeat;
  rb.classList.toggle('on', state.repeat>0);
}
function applyMiniButtons() {
  const mode = state.settings.miniButtons;
  const playBtn = $('#miniPlay');
  const nextBtn = $('#miniNext');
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
    navigator.mediaSession.setActionHandler('play', ()=>togglePlay());
    navigator.mediaSession.setActionHandler('pause', ()=>togglePlay());
    navigator.mediaSession.setActionHandler('previoustrack', ()=>prevTrack());
    navigator.mediaSession.setActionHandler('nexttrack', ()=>nextTrack(false));
  } catch {}
}
function updateNowPlaying() {
  const tr = state.queue[state.index]; if(!tr) return;
  const mp=$('#miniPlayer'); if(mp) mp.classList.remove('hidden');
  const cover=tr.cover||'';
  const set=(id,prop,val)=>{ const el=$(id); if(el) el[prop]=val; };
  const mc=$('#miniCover');
  if(mc){ if(cover) mc.src=cover; else mc.removeAttribute('src'); mc.style.background=colorCss(tr.color); }
  set('#miniTitle','textContent',tr.name);
  set('#miniArtist','textContent',tr.artists||'—');
  const fc=$('#fullCover');
  if(fc){ if(cover) fc.src=cover; else fc.removeAttribute('src'); fc.style.background=colorCss(tr.color); }
  set('#fullTitle','textContent',tr.name);
  set('#fullArtist','textContent',tr.artists||'—');
  const qb = $('#qualityBadge');
  if (qb) {
    const q = qualityBadgeFull(tr);
    if (q) { qb.textContent = q; qb.classList.remove('hidden'); }
    else qb.classList.add('hidden');
  }
  const fbb=$('#fullBgBlur'); if(fbb) fbb.style.backgroundImage = cover ? `url(${cover})` : 'none';
  updatePlayUI();
  applyMiniButtons();
  updateMediaSession(tr);
}

/* ===== WAVY MINI PROGRESS (canvas) ===== */
let waveAnimRaf = null;
function drawMiniWave() {
  const canvas = $('#miniWave'); if (!canvas) return;
  const progress = activeAudio.duration ? activeAudio.currentTime / activeAudio.duration : 0;
  const amp = state.settings.scrubWave || 6;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.clientWidth * dpr;
  const h = canvas.clientHeight * dpr;
  if (!w || !h) return;
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, w, h);
  const primary = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#d0bcff';
  const period = 24 * dpr;
  const ampPx = amp * dpr;
  const midY = h / 2;
  const drawWave = (color, clipW) => {
    ctx.save();
    if (clipW != null) { ctx.beginPath(); ctx.rect(0, 0, clipW, h); ctx.clip(); }
    ctx.strokeStyle = color; ctx.lineWidth = 1.5 * dpr; ctx.lineCap = 'round';
    ctx.beginPath();
    for (let x = 0; x <= w + period; x += period / 8) {
      const y = midY + Math.sin(x / period * Math.PI * 2) * ampPx;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  };
  if (state.settings.miniProgress === 'wave') {
    drawWave('rgba(255,255,255,0.16)', null);
    drawWave(primary, w * progress);
  } else if (state.settings.miniProgress === 'line') {
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(0, midY - 1 * dpr, w, 2 * dpr);
    ctx.fillStyle = primary;
    ctx.fillRect(0, midY - 1 * dpr, w * progress, 2 * dpr);
  }
}
function startWaveAnim() {
  if (waveAnimRaf) return;
  const tick = () => {
    if (!state.playing) { waveAnimRaf = null; return; }
    drawMiniWave();
    waveAnimRaf = requestAnimationFrame(tick);
  };
  waveAnimRaf = requestAnimationFrame(tick);
}
function stopWaveAnim() { if (waveAnimRaf) cancelAnimationFrame(waveAnimRaf); waveAnimRaf = null; }

/* ===== PLAYBACK ===== */
let playToken = 0;
async function playIndex(i) {
  const tr = state.queue[i]; if(!tr) return;
  const token = ++playToken;
  state.index = i;

  ensureAudioGraph();
  resumeCtx();
  updateNowPlaying();

  if (tr.online) {
    if (!tr.url) {
      let u = null;
      if (tr.ytId)      u = await resolveYouTube(tr.ytId);
      else if (tr.iaId) u = await resolveArchive(tr.iaId);
      if (token !== playToken) return;
      if (!u) { showToast(t('toast_stream')); return; }
      tr.url = u;
    }
  } else {
    if (!tr.url && tr.id) {
      const a = await dbAudioGet(tr.id);
      if (a?.data) {
        const blob = new Blob([a.data], { type: a.mime || 'audio/mpeg' });
        tr.url = URL.createObjectURL(blob);
        tr.blob = new File([blob], a.fileName || tr.name, { type: a.mime || 'audio/mpeg' });
      }
    }
    if (!tr.url) { showToast(t('toast_stream')); return; }
  }

  await switchTrack(tr);

  if (state.settings.accentMode === 'auto') {
    if (tr.color) applyAccentFromColor(tr.color);
    else applyAccentFromColor(hashColor(tr.name + (tr.artists||'')));
  } else applyAccentPreset(state.settings.accentColor);
  updateNowPlaying();
  renderLibrary(); renderHome();
  if (state.lyricsOn) loadLyrics(tr);
  applySpeed();
  savePlaybackState();
  startWaveAnim();
  drawMiniWave();
}

function togglePlay() {
  if (state.index < 0) return;
  ensureAudioGraph();
  resumeCtx();
  if (activeAudio.paused) {
    activeAudio.play().then(() => {
      state.playing = true; startWaveAnim(); updatePlayUI();
    }).catch(() => {
      state.playing = false; updatePlayUI(); showToast(t('toast_stream'));
    });
  } else {
    activeAudio.pause();
    state.playing = false;
    stopWaveAnim();
    updatePlayUI();
  }
  applySpeed();
}
function nextTrack(auto) {
  if (!state.queue.length) return;
  if (state.repeat===2 && auto) { playIndex(state.index); return; }
  if (state.shuffle) {
    let i; do { i = Math.floor(Math.random()*state.queue.length); } while (state.queue.length>1 && i===state.index);
    playIndex(i); return;
  }
  let i = state.index + 1;
  if (i >= state.queue.length) {
    if (state.repeat===1) i = 0;
    else { activeAudio.pause(); state.playing=false; updateNowPlaying(); stopWaveAnim(); return; }
  }
  playIndex(i);
}
function prevTrack() {
  if (activeAudio.currentTime > 3) { activeAudio.currentTime = 0; return; }
  let i = state.index - 1; if (i < 0) i = state.queue.length - 1;
  playIndex(i);
}

/* ===== SEEK ===== */
const seekBar = $('#seekBar');
function updateSeek(p) {
  const f=$('#seekFill'), th=$('#seekThumb');
  if(f) f.style.width=(p*100)+'%';
  if(th) th.style.left=(p*100)+'%';
}
function seekFromEvent(e) {
  if(!seekBar) return;
  const r=seekBar.getBoundingClientRect();
  const x=(e.clientX ?? (e.touches && e.touches[0] ? e.touches[0].clientX : 0)) - r.left;
  const p=Math.max(0,Math.min(1,x/r.width));
  if(isFinite(activeAudio.duration) && activeAudio.duration > 0) activeAudio.currentTime = p*activeAudio.duration;
  updateSeek(p);
}
if(seekBar){
  seekBar.addEventListener('pointerdown', e=>{ state.seeking=true; seekBar.setPointerCapture(e.pointerId); seekFromEvent(e); });
  seekBar.addEventListener('pointermove', e=>{ if(state.seeking) seekFromEvent(e); });
  seekBar.addEventListener('pointerup', ()=>{ state.seeking=false; });
  seekBar.addEventListener('pointercancel', ()=>{ state.seeking=false; });
}

/* ===== AUDIO EVENTS ===== */
function attachAudio(a) {
  a.addEventListener('play', ()=>{ if(a===activeAudio){ state.playing=true; updateNowPlaying(); applySpeed(); resumeCtx(); startWaveAnim(); } });
  a.addEventListener('pause', ()=>{ if(a===activeAudio){ state.playing=false; updateNowPlaying(); stopWaveAnim(); } });
  a.addEventListener('ended', ()=>{ if(a===activeAudio) { if (state.sleep.mode === 'end') { state.sleep.mode = 'off'; showToast(t('toast_sleep')); } nextTrack(true); } });
  a.addEventListener('loadedmetadata', ()=>{
    if(a!==activeAudio) return;
    const tr=state.queue[state.index];
    if(tr && !tr.online && isFinite(a.duration) && Math.abs((tr.duration||0)-a.duration)>0.5){
      tr.duration=a.duration;
      if (tr.fileSize) tr.bitrate = estimateBitrate(tr.fileSize, a.duration);
      dbMetaPut(sanitizeMeta(tr)).catch(()=>{});
      renderLibrary(); renderHome();
    }
    const dt=$('#durTime'); if(dt) dt.textContent=fmt(a.duration);
    drawMiniWave();
  });
  a.addEventListener('timeupdate', ()=>{
    if(a!==activeAudio) return;
    if(!state.seeking && isFinite(a.duration) && a.duration > 0){
      updateSeek(a.currentTime / a.duration);
      const ct=$('#curTime'); if(ct) ct.textContent = fmt(a.currentTime);
    }
    drawMiniWave();
  });
  a.addEventListener('error', () => {
    if (a !== activeAudio) return;
    state.playing = false;
    updatePlayUI();
    stopWaveAnim();
    showToast(t('toast_stream'));
  });
  a.addEventListener('stalled', () => {
    if (a === activeAudio) console.warn('audio stalled');
  });
}
[audioA,audioB,onlineAudio].forEach(attachAudio);

function sanitizeMeta(tr) {
  const m = { ...tr };
  delete m.blob; delete m.data; delete m._duration;
  if (!tr.online) delete m.url;
  return m;
}

/* ===== FILE IMPORT ===== */
$('#fileInput')?.addEventListener('change', async (e) => {
  const files = Array.from(e.target.files||[]).filter(f =>
    (f.type && f.type.startsWith('audio/')) ||
    /\.(mp3|m4a|mp4|aac|wav|flac|ogg|oga|opus|weba|webm)$/i.test(f.name)
  );
  if (!files.length) { e.target.value=''; return; }
  for (const file of files) {
    try {
      const parsed = parseName(file.name);
      const tags = await readTags(file);
      let name=parsed.name, artists=parsed.artists, album='', cover=null;
      if (tags) {
        if (tags.title) name = tags.title;
        if (tags.artist) artists = tags.artist;
        if (tags.album) album = tags.album;
        if (tags.picture?.data) {
          try {
            const bytes = new Uint8Array(tags.picture.data);
            const blob = new Blob([bytes], { type: tags.picture.format || 'image/jpeg' });
            cover = await dataURL(blob);
          } catch {}
        }
      }
      let color = null;
      if (cover) color = await colorFrom(cover);
      if (!color) color = hashColor(name + (artists||''));
      const id = uid();
      const url = URL.createObjectURL(file);
      const dur = await probeDuration(url);
      const data = await file.arrayBuffer();
      const meta = {
        id, name, artists, album, cover, color,
        duration: dur, fileSize: file.size,
        bitrate: estimateBitrate(file.size, dur),
        mime: file.type || 'audio/mpeg',
        fileName: file.name, addedAt: Date.now()
      };
      try { await dbMetaPut(meta); } catch (err) { console.error('meta put failed', err); showToast(t('toast_quota')); }
      try { await dbAudioPut({ id, data, mime: meta.mime, fileName: meta.fileName }); } catch (err) { console.error('audio put failed', err); showToast(t('toast_quota')); }
      const track = { ...meta, blob: file, url };
      state.library.unshift(track);
      renderAll();
      if (!cover || !artists) enrichMetadata(track);
    } catch (err) {
      console.error('import failed', err);
      showToast(t('toast_error'));
    }
  }
  e.target.value='';
});

async function enrichMetadata(track) {
  let changed = false;
  if (!track.cover || !track.artists) {
    const mb = await withTimeout(musicBrainzSearch(track.name, track.artists), 7000);
    if (mb) {
      if (!track.artists && mb.artist) { track.artists = mb.artist; changed = true; }
      if (!track.album && mb.album) { track.album = mb.album; changed = true; }
      if (mb.releaseId && !track.cover) { track.cover = `https://coverartarchive.org/release/${mb.releaseId}/front-500`; changed = true; }
    }
  }
  if (!track.cover) {
    const tadb = await withTimeout(theAudioDbSearch(track.artists, track.name), 6000);
    if (tadb?.cover) { track.cover = tadb.cover; changed = true; if (!track.album && tadb.album) track.album = tadb.album; }
  }
  if (!track.cover) {
    const it = await withTimeout(itunesSearch(`${track.name} ${track.artists||''}`.trim()), 6000);
    if (it?.[0]?.artworkUrl100) { track.cover = it[0].artworkUrl100.replace('100x100bb','600x600bb'); changed = true; }
  }
  if (!track.cover) {
    const dz = await withTimeout(deezerSearch(`${track.name} ${track.artists||''}`.trim()), 7000);
    if (dz?.[0]?.album?.cover_xl) { track.cover = dz[0].album.cover_xl; changed = true; }
  }
  if (changed) {
    if (track.cover) { const c = await colorFrom(track.cover); if (c) track.color = c; }
    try { await dbMetaPut(sanitizeMeta(track)); } catch {}
    renderAll();
    if (state.queue[state.index]?.id === track.id) updateNowPlaying();
  }
}

/* ===== ONLINE ITEMS ===== */
async function addOnlineItem(item, btn) {
  const track = {
    id: uid(), name: item.name, artists: item.artists||'', album: item.album||'',
    duration: item.duration||0, cover: item.cover||null,
    color: item.color||hashColor(item.name+(item.artists||'')),
    url: item.url||null, online: true, source: item.source||'Stream',
    iaId: item.iaId||null, ytId: item.ytId||null, addedAt: Date.now()
  };
  if (!track.url) {
    try {
      if (track.ytId) track.url = await resolveYouTube(track.ytId) || null;
      else if (track.iaId) track.url = await resolveArchive(track.iaId) || null;
    } catch {}
  }
  state.library.unshift(track);
  renderAll();
  if (btn) { btn.textContent = '...'; btn.classList.add('in'); }
  try { await dbMetaPut(sanitizeMeta(track)); } catch {}
  if (track.cover) {
    colorFrom(track.cover).then(async c => {
      if (c) { track.color = c; try { await dbMetaPut(sanitizeMeta(track)); } catch {} renderAll(); if (state.queue[state.index]?.id === track.id) updateNowPlaying(); }
    });
  }
  if (btn) btn.textContent = t('done');
  showToast(t('toast_added'));
}
function playOnlineItem(item) {
  const track = {
    id: uid(), name: item.name, artists: item.artists||'', album: item.album||'',
    duration: item.duration||0, cover: item.cover||null,
    color: item.color||hashColor(item.name+(item.artists||'')),
    url: item.url||null, online: true, source: item.source||'Stream',
    iaId: item.iaId||null, ytId: item.ytId||null, addedAt: Date.now()
  };
  state.queue = [track];
  playIndex(0);
}

/* ===== SEARCH ===== */
async function doSearch() {
  const inp=$('#searchInput'), el=$('#searchResults');
  if(!inp || !el) return;
  const q=inp.value.trim(); if(!q) return;
  el.innerHTML = `<div class="empty-mini">${esc(t('search_loading'))}</div>`;
  const [itRes,dzRes,arRes,raRes,ytRes] = await Promise.all([
    withTimeout(itunesSearch(q),7000),
    withTimeout(deezerSearch(q),8000),
    withTimeout(archiveSearch(q),9000),
    withTimeout(radioSearch(q),8000),
    withTimeout(youtubeSearch(q),6000)
  ]);
  const items=[];
  (itRes||[]).forEach(r=>{ if(r.previewUrl && r.trackName) items.push({
    name:r.trackName, artists:r.artistName, album:r.collectionName, duration:30,
    cover:r.artworkUrl100?.replace('100x100bb','600x600bb'), url:r.previewUrl, source:'iTunes', online:true
  });});
  (dzRes||[]).forEach(r=>{ if(r.preview && r.title) items.push({
    name:r.title, artists:r.artist?.name||'', album:r.album?.title||'', duration:30,
    cover:r.album?.cover_xl, url:r.preview, source:'Deezer', online:true
  });});
  (arRes||[]).forEach(x=>items.push(x));
  (raRes||[]).forEach(x=>items.push(x));
  (ytRes||[]).forEach(x=>items.push(x));
  const seen=new Set();
  const unique=items.filter(x=>{
    const k=(x.name+'|'+x.artists+'|'+x.source).toLowerCase();
    if(seen.has(k)) return false; seen.add(k); return true;
  });
  if(!unique.length){ el.innerHTML=`<div class="empty-mini">${esc(t('search_nothing'))}</div>`; return; }
  const inLib = (x) => state.library.some(l =>
    l.name === x.name && l.artists === (x.artists||'') && (l.source||'') === (x.source||'')
  );
  el.innerHTML = unique.map((x,i)=>`
    <div class="search-item" data-i="${i}">
      <div class="search-item-cover">${x.cover?`<img src="${x.cover}" alt="" loading="lazy">`:''}</div>
      <div class="search-item-info">
        <div class="search-item-name">${esc(x.name)}</div>
        <div class="search-item-artist">${esc(x.artists||'—')} · ${esc(x.source)}</div>
      </div>
      <button class="search-add ${inLib(x)?'in':''}" data-add="${i}">${inLib(x)?'✓':'+'}</button>
    </div>`).join('');
  el.querySelectorAll('.search-item').forEach(item=>{
    item.addEventListener('click', e=>{
      if(e.target.closest('.search-add')) return;
      item.classList.add('loading');
      playOnlineItem(unique[+item.dataset.i]);
      setTimeout(()=>item.classList.remove('loading'), 800);
    });
  });
  el.querySelectorAll('.search-add').forEach(btn=>{
    btn.addEventListener('click', async e=>{
      e.stopPropagation();
      await addOnlineItem(unique[+btn.dataset.add], btn);
    });
  });
}

/* ===== CLOUD SYNC ===== */
async function cloudPush() {
  const s = state.settings;
  if (!s.cloudUrl || !s.cloudUserId) { showToast(t('toast_error')); return; }
  const tracks = state.library.map(tr => ({
    name: tr.name, artists: tr.artists, album: tr.album, cover: tr.cover,
    duration: tr.duration, color: tr.color, addedAt: tr.addedAt,
    url: tr.online ? tr.url : null, online: !!tr.online,
    source: tr.source || null, iaId: tr.iaId || null, ytId: tr.ytId || null
  }));
  try {
    const res = await fetch(`${s.cloudUrl.replace(/\/$/, '')}/library/${encodeURIComponent(s.cloudUserId)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(s.cloudToken ? { 'Authorization': `Bearer ${s.cloudToken}` } : {})
      },
      body: JSON.stringify({ tracks, ts: Date.now() })
    });
    if (!res.ok) throw new Error('push failed');
    showToast(t('toast_pushed'));
  } catch { showToast(t('toast_error')); }
}
async function cloudPull() {
  const s = state.settings;
  if (!s.cloudUrl || !s.cloudUserId) { showToast(t('toast_error')); return; }
  try {
    const res = await fetch(`${s.cloudUrl.replace(/\/$/, '')}/library/${encodeURIComponent(s.cloudUserId)}`, {
      headers: s.cloudToken ? { 'Authorization': `Bearer ${s.cloudToken}` } : {}
    });
    if (!res.ok) throw new Error('pull failed');
    const data = await res.json();
    const tracks = data.tracks || [];
    let added = 0;
    for (const tr of tracks) {
      if (!tr?.name) continue;
      if (state.library.some(l => l.name === tr.name && l.artists === tr.artists)) continue;
      const track = {
        id: uid(), name: tr.name, artists: tr.artists||'', album: tr.album||'',
        duration: tr.duration||0, cover: tr.cover||null,
        color: tr.color || hashColor(tr.name+(tr.artists||'')),
        url: tr.url||null, online: !!tr.online, source: tr.source||'Cloud',
        iaId: tr.iaId||null, ytId: tr.ytId||null, addedAt: tr.addedAt || Date.now()
      };
      state.library.unshift(track);
      try { await dbMetaPut(sanitizeMeta(track)); } catch {}
      added++;
    }
    renderAll();
    showToast(`${t('toast_pulled')} ${added}`);
  } catch { showToast(t('toast_error')); }
}

/* ===== EXPORT / IMPORT LIBRARY ===== */
function exportLibrary() {
  const data = state.library.map(tr => ({
    name: tr.name, artists: tr.artists, album: tr.album, cover: tr.cover,
    duration: tr.duration, color: tr.color, addedAt: tr.addedAt,
    url: tr.online ? tr.url : null, online: !!tr.online,
    source: tr.source || null, iaId: tr.iaId || null, ytId: tr.ytId || null
  }));
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'lume-library.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  showToast(t('toast_exported'));
}
function importLibrary() {
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = '.json,application/json';
  inp.onchange = async () => {
    const file = inp.files?.[0]; if (!file) return;
    try {
      const arr = JSON.parse(await file.text());
      if (!Array.isArray(arr)) return;
      let n = 0;
      for (const item of arr) {
        if (!item?.name) continue;
        const track = {
          id: uid(), name: item.name, artists: item.artists||'', album: item.album||'',
          duration: item.duration||0, cover: item.cover||null,
          color: item.color||hashColor(item.name+(item.artists||'')),
          url: item.url||null, online: !!item.online, source: item.source||'Import',
          iaId: item.iaId||null, ytId: item.ytId||null, addedAt: item.addedAt||Date.now()
        };
        state.library.unshift(track);
        try { await dbMetaPut(sanitizeMeta(track)); } catch {}
        n++;
      }
      renderAll();
      showToast(`${t('toast_imported')} ${n}`);
    } catch { showToast(t('toast_error')); }
  };
  inp.click();
}

async function loadRemoteLibrary(url) {
  showToast(t('search_loading'));
  const data = await withTimeout(fetchJSONProxy(url), 10000);
  if (!Array.isArray(data)) { showToast(t('toast_error')); return; }
  let n = 0;
  for (const item of data) {
    if (!item || !item.url || !item.name) continue;
    const track = {
      id: uid(), name: item.name, artists: item.artists||item.artist||'', album: item.album||'',
      duration: item.duration||0, cover: item.cover||null,
      color: hashColor(item.name+(item.artists||'')), url: item.url, online:true,
      source: 'Remote', addedAt: Date.now()
    };
    state.library.unshift(track);
    try { await dbMetaPut(sanitizeMeta(track)); } catch {}
    n++;
  }
  renderAll();
  showToast(`${t('toast_loaded')} ${n}`);
}

/* ===== APPLY SETTINGS ===== */
function applySettings() {
  const s = state.settings;
  const root = document.documentElement.style;
  if (s.theme === 'light') {
    root.setProperty('--bg', '#fef7ff'); root.setProperty('--surface', '#fef7ff');
    root.setProperty('--surface-2', '#f3edf7'); root.setProperty('--surface-3', '#ece6f0'); root.setProperty('--surface-4', '#e6e0e9');
    root.setProperty('--on-surface', '#1d1b20'); root.setProperty('--on-surface-var', '#49454f'); root.setProperty('--outline', '#79747e');
  } else if (s.theme === 'amoled') {
    root.setProperty('--bg', '#000'); root.setProperty('--surface', '#000');
    root.setProperty('--surface-2', '#0e0e10'); root.setProperty('--surface-3', '#161618'); root.setProperty('--surface-4', '#1e1e22');
    root.setProperty('--on-surface', '#fff'); root.setProperty('--on-surface-var', '#9a9aa0'); root.setProperty('--outline', '#2a2a2f');
  } else {
    root.setProperty('--bg', '#141218'); root.setProperty('--surface', '#1d1b20');
    root.setProperty('--surface-2', '#211f26'); root.setProperty('--surface-3', '#2b2930'); root.setProperty('--surface-4', '#36343b');
    root.setProperty('--on-surface', '#e6e0e9'); root.setProperty('--on-surface-var', '#cac4d0'); root.setProperty('--outline', '#49454f');
  }
  if (s.accentMode === 'preset') applyAccentPreset(s.accentColor);

  document.body.dataset.bg = s.bgStyle;
  document.body.dataset.btnShape = s.buttonShape;
  document.body.dataset.align = s.trackAlign;
  document.body.dataset.lyricColor = s.activeLyric;
  document.body.dataset.scrubThumb = s.scrubThumb;
  document.body.dataset.miniShape = s.miniShape;

  root.setProperty('--card-r', s.cardRounding + 'px');
  root.setProperty('--scrub-thick', s.scrubThick + 'px');
  root.setProperty('--scrub-thumb-size', '16px');

  root.setProperty('--font-head', FONTS[s.fontHead] || FONTS.system);
  root.setProperty('--font-head-style', s.fontHeadItalic ? 'italic' : 'normal');
  root.setProperty('--font-head-weight', s.fontHeadBold ? '700' : '400');
  root.setProperty('--font-lyrics', FONTS[s.fontLyrics] || FONTS.system);
  root.setProperty('--font-lyrics-style', s.fontLyricsItalic ? 'italic' : 'normal');
  root.setProperty('--font-lyrics-weight', s.fontLyricsBold ? '700' : '400');
  root.setProperty('--font-time', FONTS[s.fontTime] || FONTS.system);
  root.setProperty('--font-time-style', s.fontTimeItalic ? 'italic' : 'normal');
  root.setProperty('--font-time-weight', s.fontTimeBold ? '700' : '400');

  const sizes = { small: 17, medium: 21, large: 25 };
  document.querySelectorAll('.lyric-line').forEach(el => el.style.fontSize = (sizes[s.lyricsSize] || 21) + 'px');

  const mini = $('#miniPlayer');
  if (mini) mini.dataset.progress = s.miniProgress;

  if (s.activeLyric === 'glow') {
    root.setProperty('--lyric-active-color', '#fff');
    root.setProperty('--lyric-active-shadow', `0 0 14px var(--primary),0 0 34px color-mix(in srgb,var(--primary) 70%,transparent)`);
  } else {
    root.setProperty('--lyric-active-shadow', 'none');
  }
  applyMiniButtons();
  applySpeed();
}

function loadSettings() {
  try {
    const s = JSON.parse(localStorage.getItem('lume-settings-v4') || '{}');
    Object.assign(state.settings, { ...DEFAULT_SETTINGS, ...s });
  } catch { state.settings = { ...DEFAULT_SETTINGS }; }
  lang = state.settings.lang || 'ru';
}
function saveSettings() {
  try { localStorage.setItem('lume-settings-v4', JSON.stringify(state.settings)); } catch {}
}
function savePlaybackState() {
  try {
    const tr = state.queue[state.index];
    localStorage.setItem('lume-playback', JSON.stringify({
      trackId: tr?.id || null,
      time: activeAudio.currentTime || 0,
      queue: state.queue.map(t => t.id),
      index: state.index
    }));
  } catch {}
}
function applyI18n() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(el => el.textContent = t(el.dataset.i18n));
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => el.placeholder = t(el.dataset.i18nPlaceholder));
}

/* ===== SETTINGS UI ===== */
function segHtml(id, options, current) {
  return `<div class="seg" id="${id}">${options.map(([v, label]) => `<button data-v="${v}" class="${current===v?'on':''}">${esc(label)}</button>`).join('')}</div>`;
}
function bindSeg(id, key, onChange) {
  const el = $('#' + id); if (!el) return;
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !b.dataset.v) return;
    state.settings[key] = b.dataset.v;
    applySettings(); saveSettings();
    renderSettings();
    if (onChange) onChange();
  });
}
function fontSelect(id, key) {
  const opts = [['system','System'],['rounded','Rounded'],['serif','Serif'],['mono','Mono']];
  const cur = state.settings[key];
  return `<select class="input-sm" id="${id}" style="max-width:140px">${opts.map(([v,l]) => `<option value="${v}" ${cur===v?'selected':''}>${l}</option>`).join('')}</select>`;
}
function toggleBtn(id, key, label) {
  return `<button class="mini-toggle ${state.settings[key]?'on':''}" id="${id}">${label}</button>`;
}

function renderSettings() {
  const s = state.settings;
  const el = $('#settingsContent'); if (!el) return;
  el.innerHTML = `
    <div class="settings-group">
      <div class="group-title">${esc(t('settings_appearance'))}</div>
      <div class="card">
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_theme'))}</div><div class="setting-sub">${esc(t('settings_theme_sub'))}</div></div>
          ${segHtml('segTheme', [['dark','Dark'],['light','Light'],['amoled','AMOLED']], s.theme)}
        </div>
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_bg'))}</div><div class="setting-sub">${esc(t('settings_bg_sub'))}</div></div>
          ${segHtml('segBg', [['black','Black'],['charcoal','Charcoal'],['tint','Tint'],['outline','Outline']], s.bgStyle)}
        </div>
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_card_rounding'))}</div><div class="setting-sub"><span id="cardRoundVal">${s.cardRounding}</span> ${esc(t('settings_card_rounding_sub'))}</div></div>
          <input type="range" min="0" max="32" step="2" value="${s.cardRounding}" id="setCardRound" class="range">
        </div>
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_accent'))}</div><div class="setting-sub">${esc(t('settings_accent_sub'))}</div></div>
          ${segHtml('segAccent', [['auto','Auto'],['preset','Preset']], s.accentMode)}
        </div>
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_accent_color'))}</div></div>
          <input type="color" id="accentColor" value="${s.accentColor}" style="width:44px;height:34px;border:0;background:none;padding:0">
        </div>
      </div>
    </div>

    <div class="settings-group">
      <div class="group-title">${esc(t('settings_player'))}</div>
      <div class="card">
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_btn_shape'))}</div><div class="setting-sub">${esc(t('settings_btn_shape_sub'))}</div></div>
          ${segHtml('segBtnShape', [['pill','Pill'],['circle','Circle'],['square','Square'],['sharp','Sharp']], s.buttonShape)}
        </div>
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_track_align'))}</div><div class="setting-sub">${esc(t('settings_track_align_sub'))}</div></div>
          ${segHtml('segAlign', [['center','Center'],['left','Left'],['bottom','Bottom']], s.trackAlign)}
        </div>
      </div>
    </div>

    <div class="settings-group">
      <div class="group-title">${esc(t('settings_mini'))}</div>
      <div class="card">
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_mini_shape'))}</div><div class="setting-sub">${esc(t('settings_mini_shape_sub'))}</div></div>
          ${segHtml('segMiniShape', [['island','Island'],['full','Full'],['capsule','Capsule'],['flat','Flat']], s.miniShape)}
        </div>
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_mini_buttons'))}</div><div class="setting-sub">${esc(t('settings_mini_buttons_sub'))}</div></div>
          ${segHtml('segMiniButtons', [['pause-next','⏸ + ⏭'],['pause-prev','⏸ + ⏮'],['pause-only','⏸'],['none','—']], s.miniButtons)}
        </div>
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_mini_progress'))}</div><div class="setting-sub">${esc(t('settings_mini_progress_sub'))}</div></div>
          ${segHtml('segMiniProgress', [['wave','Wave'],['line','Line'],['none','Off']], s.miniProgress)}
        </div>
      </div>
    </div>

    <div class="settings-group">
      <div class="group-title">${esc(t('settings_typography'))}</div>
      <div class="card">
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_font_head'))}</div></div>
          <div class="font-row">
            ${fontSelect('selFontHead', 'fontHead')}
            ${toggleBtn('btnHeadBold', 'fontHeadBold', 'B')}
            ${toggleBtn('btnHeadItalic', 'fontHeadItalic', 'I')}
          </div>
        </div>
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_font_lyrics'))}</div></div>
          <div class="font-row">
            ${fontSelect('selFontLyrics', 'fontLyrics')}
            ${toggleBtn('btnLyricsBold', 'fontLyricsBold', 'B')}
            ${toggleBtn('btnLyricsItalic', 'fontLyricsItalic', 'I')}
          </div>
        </div>
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_font_time'))}</div></div>
          <div class="font-row">
            ${fontSelect('selFontTime', 'fontTime')}
            ${toggleBtn('btnTimeBold', 'fontTimeBold', 'B')}
            ${toggleBtn('btnTimeItalic', 'fontTimeItalic', 'I')}
          </div>
        </div>
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_lyrics_size'))}</div></div>
          ${segHtml('segLyricsSize', [['small','S'],['medium','M'],['large','L']], s.lyricsSize)}
        </div>
      </div>
    </div>

    <div class="settings-group">
      <div class="group-title">${esc(t('settings_lyrics'))}</div>
      <div class="card">
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_active_lyric'))}</div><div class="setting-sub">${esc(t('settings_active_lyric_sub'))}</div></div>
          ${segHtml('segActiveLyric', [['glow','Glow'],['white','White'],['accent','Accent'],['word','Chip']], s.activeLyric)}
        </div>
      </div>
    </div>

    <div class="settings-group">
      <div class="group-title">${esc(t('settings_scrubber'))}</div>
      <div class="card">
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_scrub_thick'))}</div><div class="setting-sub"><span id="scrubThickVal">${s.scrubThick}</span> px</div></div>
          <input type="range" min="2" max="8" step="1" value="${s.scrubThick}" id="setScrubThick" class="range">
        </div>
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_scrub_thumb'))}</div><div class="setting-sub">${esc(t('settings_scrub_thumb_sub'))}</div></div>
          ${segHtml('segScrubThumb', [['dot','Dot'],['bar','Bar'],['capsule','Capsule']], s.scrubThumb)}
        </div>
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_scrub_wave'))}</div><div class="setting-sub"><span id="scrubWaveVal">${s.scrubWave}</span> px</div></div>
          <input type="range" min="0" max="10" step="1" value="${s.scrubWave}" id="setScrubWave" class="range">
        </div>
      </div>
    </div>

    <div class="settings-group">
      <div class="group-title">${esc(t('settings_playback'))}</div>
      <div class="card">
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_crossfade'))}</div><div class="setting-sub"><span id="cfVal">${s.crossfade}</span> ${esc(t('settings_crossfade_sub'))}</div></div>
          <input type="range" min="0" max="12" step="1" value="${s.crossfade}" id="setCrossfade" class="range">
        </div>
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_speed'))}</div><div class="setting-sub"><span id="speedVal">${s.speed}</span>×</div></div>
          <input type="range" min="0.5" max="2" step="0.05" value="${s.speed}" id="setSpeed" class="range">
        </div>
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_pitch'))}</div><div class="setting-sub">${esc(t('settings_pitch_sub'))}</div></div>
          <div class="switch ${s.pitchWithSpeed?'on':''}" id="setPitch"></div>
        </div>
        <div class="setting-row clickable" id="openEqRow">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_eq'))}</div><div class="setting-sub">${esc(t('settings_eq_sub'))}</div></div>
          <svg class="ic chev" viewBox="0 0 24 24"><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>
        </div>
      </div>
    </div>

    <div class="settings-group">
      <div class="group-title">${esc(t('settings_library'))}</div>
      <div class="card">
        <label for="fileInput" class="setting-row clickable">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_import'))}</div><div class="setting-sub">${esc(t('settings_import_sub'))}</div></div>
          <svg class="ic chev" viewBox="0 0 24 24"><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>
        </label>
        <div class="setting-row clickable" id="exportLibRow">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_export'))}</div><div class="setting-sub">${esc(t('settings_export_sub'))}</div></div>
          <svg class="ic chev" viewBox="0 0 24 24"><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>
        </div>
        <div class="setting-row clickable" id="importLibRow">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_import_lib'))}</div><div class="setting-sub">${esc(t('settings_import_lib_sub'))}</div></div>
          <svg class="ic chev" viewBox="0 0 24 24"><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>
        </div>
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_quality_badge'))}</div><div class="setting-sub">${esc(t('settings_quality_badge_sub'))}</div></div>
          ${segHtml('segQualityBadge', [['hidden','Off'],['lossless','Lossless'],['bitrate','Bitrate'],['format','Format']], s.qualityBadge)}
        </div>
        <div class="setting-row clickable" id="clearLibRow">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_clear'))}</div><div class="setting-sub">${esc(t('settings_clear_sub'))}</div></div>
          <svg class="ic chev" viewBox="0 0 24 24"><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>
        </div>
      </div>
    </div>

    <div class="settings-group">
      <div class="group-title">${esc(t('settings_cloud'))}</div>
      <div class="card">
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_cloud_url'))}</div></div>
          <input class="input-sm" id="cloudUrlInput" value="${esc(s.cloudUrl||'')}" placeholder="https://your-worker.workers.dev">
        </div>
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_cloud_id'))}</div></div>
          <input class="input-sm" id="cloudIdInput" value="${esc(s.cloudUserId||'')}" placeholder="auto">
        </div>
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_cloud_token'))}</div></div>
          <input class="input-sm" id="cloudTokenInput" value="${esc(s.cloudToken||'')}" placeholder="bearer token" type="password">
        </div>
        <div class="setting-row">
          <button class="pill-btn" id="cloudPushBtn" style="flex:1">${esc(t('settings_cloud_push'))}</button>
          <button class="pill-btn" id="cloudPullBtn" style="flex:1">${esc(t('settings_cloud_pull'))}</button>
        </div>
      </div>
    </div>

    <div class="settings-group">
      <div class="group-title">${esc(t('settings_remote'))}</div>
      <div class="card">
        <div class="setting-row">
          <input class="input-sm" id="remoteUrlInput" value="${esc(s.remoteUrl||'')}" placeholder="https://.../tracks.json">
          <button class="pill-btn" id="remoteLoadBtn">${esc(t('settings_remote_btn'))}</button>
        </div>
      </div>
    </div>

    <div class="settings-group">
      <div class="group-title">${esc(t('settings_language'))}</div>
      <div class="card">
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_language'))}</div></div>
          ${segHtml('segLang', [['ru','RU'],['en','EN']], s.lang)}
        </div>
      </div>
    </div>

    <div class="settings-group">
      <div class="group-title">${esc(t('settings_version'))}</div>
      <div class="card">
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_version'))}</div><div class="setting-sub">${esc(t('settings_version_sub'))}</div></div>
        </div>
      </div>
    </div>
    <div class="about">lume · Material You 3</div>
  `;

  bindSeg('segTheme', 'theme');
  bindSeg('segBg', 'bgStyle');
  bindSeg('segAccent', 'accentMode', () => {
    if (state.settings.accentMode === 'preset') applyAccentPreset(state.settings.accentColor);
  });
  bindSeg('segBtnShape', 'buttonShape');
  bindSeg('segAlign', 'trackAlign');
  bindSeg('segMiniShape', 'miniShape');
  bindSeg('segMiniButtons', 'miniButtons', () => applyMiniButtons());
  bindSeg('segMiniProgress', 'miniProgress', () => drawMiniWave());
  bindSeg('segLyricsSize', 'lyricsSize');
  bindSeg('segActiveLyric', 'activeLyric');
  bindSeg('segScrubThumb', 'scrubThumb');
  bindSeg('segQualityBadge', 'qualityBadge', () => renderAll());
  bindSeg('segLang', 'lang', () => { lang = state.settings.lang; applyI18n(); renderAll(); });

  $('#accentColor')?.addEventListener('input', e => {
    state.settings.accentColor = e.target.value;
    if (state.settings.accentMode === 'preset') applyAccentPreset(state.settings.accentColor);
    saveSettings();
  });

  $('#setCardRound')?.addEventListener('input', e => {
    state.settings.cardRounding = +e.target.value;
    const v = $('#cardRoundVal'); if (v) v.textContent = state.settings.cardRounding;
    applySettings(); saveSettings();
  });
  $('#setScrubThick')?.addEventListener('input', e => {
    state.settings.scrubThick = +e.target.value;
    const v = $('#scrubThickVal'); if (v) v.textContent = state.settings.scrubThick;
    applySettings(); saveSettings();
  });
  $('#setScrubWave')?.addEventListener('input', e => {
    state.settings.scrubWave = +e.target.value;
    const v = $('#scrubWaveVal'); if (v) v.textContent = state.settings.scrubWave;
    saveSettings(); drawMiniWave();
  });
  $('#setCrossfade')?.addEventListener('input', e => {
    state.settings.crossfade = +e.target.value;
    const v = $('#cfVal'); if (v) v.textContent = state.settings.crossfade;
    saveSettings();
  });
  $('#setSpeed')?.addEventListener('input', e => {
    state.settings.speed = +e.target.value;
    const v = $('#speedVal'); if (v) v.textContent = state.settings.speed;
    applySpeed(); saveSettings();
  });
  $('#setPitch')?.addEventListener('click', e => {
    state.settings.pitchWithSpeed = !state.settings.pitchWithSpeed;
    e.currentTarget.classList.toggle('on', state.settings.pitchWithSpeed);
    applySpeed(); saveSettings();
  });

  $('#selFontHead')?.addEventListener('change', e => { state.settings.fontHead = e.target.value; applySettings(); saveSettings(); });
  $('#selFontLyrics')?.addEventListener('change', e => { state.settings.fontLyrics = e.target.value; applySettings(); saveSettings(); });
  $('#selFontTime')?.addEventListener('change', e => { state.settings.fontTime = e.target.value; applySettings(); saveSettings(); });
  $('#btnHeadBold')?.addEventListener('click', e => { state.settings.fontHeadBold = !state.settings.fontHeadBold; e.currentTarget.classList.toggle('on', state.settings.fontHeadBold); applySettings(); saveSettings(); });
  $('#btnHeadItalic')?.addEventListener('click', e => { state.settings.fontHeadItalic = !state.settings.fontHeadItalic; e.currentTarget.classList.toggle('on', state.settings.fontHeadItalic); applySettings(); saveSettings(); });
  $('#btnLyricsBold')?.addEventListener('click', e => { state.settings.fontLyricsBold = !state.settings.fontLyricsBold; e.currentTarget.classList.toggle('on', state.settings.fontLyricsBold); applySettings(); saveSettings(); });
  $('#btnLyricsItalic')?.addEventListener('click', e => { state.settings.fontLyricsItalic = !state.settings.fontLyricsItalic; e.currentTarget.classList.toggle('on', state.settings.fontLyricsItalic); applySettings(); saveSettings(); });
  $('#btnTimeBold')?.addEventListener('click', e => { state.settings.fontTimeBold = !state.settings.fontTimeBold; e.currentTarget.classList.toggle('on', state.settings.fontTimeBold); applySettings(); saveSettings(); });
  $('#btnTimeItalic')?.addEventListener('click', e => { state.settings.fontTimeItalic = !state.settings.fontTimeItalic; e.currentTarget.classList.toggle('on', state.settings.fontTimeItalic); applySettings(); saveSettings(); });

  $('#openEqRow')?.addEventListener('click', openEq);
  $('#exportLibRow')?.addEventListener('click', exportLibrary);
  $('#importLibRow')?.addEventListener('click', importLibrary);
  $('#clearLibRow')?.addEventListener('click', async () => {
    if (!confirm(t('confirm_clear'))) return;
    try { await dbMetaClear(); await dbAudioClear(); } catch {}
    state.library = []; state.queue = []; state.index = -1;
    activeAudio.pause(); onlineAudio.pause();
    stopLyricsLoop(); stopWaveAnim();
    closeFullPlayer();
    const mp = $('#miniPlayer'); if (mp) mp.classList.add('hidden');
    renderAll();
    showToast(t('toast_cleared'));
  });

  $('#cloudUrlInput')?.addEventListener('input', e => { state.settings.cloudUrl = e.target.value.trim(); saveSettings(); });
  $('#cloudIdInput')?.addEventListener('input', e => { state.settings.cloudUserId = e.target.value.trim(); saveSettings(); });
  $('#cloudTokenInput')?.addEventListener('input', e => { state.settings.cloudToken = e.target.value.trim(); saveSettings(); });
  $('#cloudPushBtn')?.addEventListener('click', cloudPush);
  $('#cloudPullBtn')?.addEventListener('click', cloudPull);
  $('#remoteUrlInput')?.addEventListener('input', e => { state.settings.remoteUrl = e.target.value.trim(); saveSettings(); });
  $('#remoteLoadBtn')?.addEventListener('click', async () => {
    if (state.settings.remoteUrl) await loadRemoteLibrary(state.settings.remoteUrl);
  });
}

/* ===== EQ SHEET ===== */
function openEq() {
  renderEQ();
  const es = $('#eqSheet'), bd = $('#sheetBackdrop');
  if (!es || !bd) return;
  es.classList.remove('hidden'); bd.classList.remove('hidden');
  setTimeout(() => es.classList.add('open'), 10);
}
function closeEq() {
  saveSettings();
  const es = $('#eqSheet'), bd = $('#sheetBackdrop');
  if (!es || !bd) return;
  es.classList.remove('open'); bd.classList.add('hidden');
  setTimeout(() => es.classList.add('hidden'), 350);
}
function renderEQ() {
  const body = $('#eqBody'); if (!body) return;
  const freqs = ['60','170','310','600','1k','3k','12k'];
  const presets = {
    flat:[0,0,0,0,0,0,0], bass:[8,5,2,0,0,0,0], vocal:[0,2,5,6,4,1,0],
    rock:[5,3,1,-1,2,4,5], pop:[2,1,0,2,3,4,3], electronic:[6,4,1,0,2,5,6]
  };
  body.innerHTML = `
    <div class="eq-presets">${Object.keys(presets).map(k => `<button class="eq-preset ${state.settings.eqPreset===k?'on':''}" data-preset="${k}">${k}</button>`).join('')}</div>
    <div class="eq-bands">${freqs.map((f, i) => `<div class="eq-band"><input type="range" min="-12" max="12" step="1" value="${state.settings.eqBands[i]||0}" data-band="${i}"><label>${f}Hz</label></div>`).join('')}</div>
    <div style="text-align:center;color:var(--on-surface-var);font-size:12px">Web Audio BiquadFilter · 3 элементов</div>
  `;
  body.querySelectorAll('.eq-preset').forEach(btn => {
    btn.addEventListener('click', () => {
      const p = presets[btn.dataset.preset];
      state.settings.eqPreset = btn.dataset.preset;
      state.settings.eqBands = [...p];
      p.forEach((v, i) => setEqBand(i, v));
      renderEQ(); saveSettings();
    });
  });
  body.querySelectorAll('input[data-band]').forEach(inp => {
    inp.addEventListener('input', () => {
      setEqBand(+inp.dataset.band, +inp.value);
      state.settings.eqPreset = 'custom';
      saveSettings();
    });
  });
}

/* ===== PLAYER MENU ===== */
function openPlayerMenu() {
  const s = state.settings;
  const body = $('#playerMenuBody'); if (!body) return;
  body.innerHTML = `
    <div class="setting-row">
      <div class="setting-text"><div class="setting-label">${esc(t('settings_speed'))}</div><div class="setting-sub"><span id="pSpeedVal">${s.speed}</span>×</div></div>
      <input type="range" min="0.5" max="2" step="0.05" value="${s.speed}" id="pSetSpeed" class="range">
    </div>
    <div class="setting-row">
      <div class="setting-text"><div class="setting-label">${esc(t('settings_pitch'))}</div></div>
      <div class="switch ${s.pitchWithSpeed?'on':''}" id="pSetPitch"></div>
    </div>
    <div class="setting-row">
      <div class="setting-text"><div class="setting-label">${esc(t('settings_crossfade'))}</div><div class="setting-sub"><span id="pCfVal">${s.crossfade}</span> ${esc(t('settings_crossfade_sub'))}</div></div>
      <input type="range" min="0" max="12" step="1" value="${s.crossfade}" id="pSetCrossfade" class="range">
    </div>
  `;
  $('#pSetSpeed')?.addEventListener('input', e => { s.speed = +e.target.value; const v = $('#pSpeedVal'); if (v) v.textContent = s.speed; applySpeed(); saveSettings(); });
  $('#pSetPitch')?.addEventListener('click', e => { s.pitchWithSpeed = !s.pitchWithSpeed; e.currentTarget.classList.toggle('on', s.pitchWithSpeed); applySpeed(); saveSettings(); });
  $('#pSetCrossfade')?.addEventListener('input', e => { s.crossfade = +e.target.value; const v = $('#pCfVal'); if (v) v.textContent = s.crossfade; saveSettings(); });
  const ps = $('#playerMenuSheet'), bd = $('#sheetBackdrop');
  if (!ps || !bd) return;
  ps.classList.remove('hidden'); bd.classList.remove('hidden');
  setTimeout(() => ps.classList.add('open'), 10);
}
function closePlayerMenu() {
  saveSettings();
  const ps = $('#playerMenuSheet'), bd = $('#sheetBackdrop');
  if (!ps || !bd) return;
  ps.classList.remove('open'); bd.classList.add('hidden');
  setTimeout(() => ps.classList.add('hidden'), 350);
}

/* ===== SLEEP TIMER ===== */
function openSleep() {
  const body = $('#sleepBody'); if (!body) return;
  const opts = [
    ['off', t('sleep_off'), 0],
    ['15', t('sleep_15'), 15*60*1000],
    ['30', t('sleep_30'), 30*60*1000],
    ['45', t('sleep_45'), 45*60*1000],
    ['60', t('sleep_60'), 60*60*1000],
    ['end', t('sleep_end'), 0]
  ];
  body.innerHTML = `<div class="sleep-grid">${opts.map(([v, l]) => `<button class="sleep-btn ${state.sleep.mode===v?'on':''}" data-sleep="${v}">${esc(l)}</button>`).join('')}</div>
    <div style="text-align:center;color:var(--on-surface-var);font-size:12px;padding:8px">${state.sleep.mode!=='off' && state.sleep.mode!=='end' && state.sleep.until ? '⏰ ' + new Date(state.sleep.until).toLocaleTimeString() : ''}</div>`;
  body.querySelectorAll('.sleep-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const v = btn.dataset.sleep;
      if (v === 'off') { state.sleep = { mode: 'off', until: 0 }; showToast(t('toast_sleep')); }
      else if (v === 'end') { state.sleep = { mode: 'end', until: 0 }; showToast('⏾ end'); }
      else { const ms = opts.find(o => o[0] === v)[2]; state.sleep = { mode: 'min', until: Date.now() + ms }; showToast(`⏾ ${v} min`); }
      closeSleep();
    });
  });
  const ss = $('#sleepSheet'), bd = $('#sheetBackdrop');
  if (!ss || !bd) return;
  ss.classList.remove('hidden'); bd.classList.remove('hidden');
  setTimeout(() => ss.classList.add('open'), 10);
}
function closeSleep() {
  const ss = $('#sleepSheet'), bd = $('#sheetBackdrop');
  if (!ss || !bd) return;
  ss.classList.remove('open'); bd.classList.add('hidden');
  setTimeout(() => ss.classList.add('hidden'), 350);
}
setInterval(() => {
  if (state.sleep.mode === 'min' && state.sleep.until && Date.now() >= state.sleep.until) {
    activeAudio.pause(); onlineAudio.pause();
    state.sleep = { mode: 'off', until: 0 };
    showToast(t('toast_sleep'));
  }
}, 5000);

/* ===== NAVIGATION ===== */
let activeTab = 'home';
let navRO = null;
function updateNavIndicator(tab = activeTab) {
  const nav = $('#bottomNav'), ind = $('#navIndicator');
  if (!nav || !ind) return;
  const btn = nav.querySelector(`.nav-item[data-tab="${tab}"]`);
  if (!btn || !btn.offsetWidth) return;
  const nr = nav.getBoundingClientRect();
  const br = btn.getBoundingClientRect();
  const pad = parseFloat(getComputedStyle(nav).paddingLeft) || 0;
  ind.style.width = br.width + 'px';
  ind.style.transform = `translate3d(${br.left - nr.left - pad}px,0,0)`;
}
function showPage(tab) {
  activeTab = tab;
  const map = { home:'pageHome', library:'pageLibrary', search:'pageSearch', settings:'pageSettings' };
  document.querySelectorAll('.page').forEach(p => p.classList.toggle('active', p.id === map[tab]));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.tab === tab));
  if (tab === 'home') renderHome();
  if (tab === 'library') renderLibrary();
  if (tab === 'settings') renderSettings();
  requestAnimationFrame(() => {
    updateNavIndicator(tab);
    requestAnimationFrame(() => updateNavIndicator(tab));
  });
}
document.querySelectorAll('.nav-item').forEach(n => n.addEventListener('click', () => showPage(n.dataset.tab)));
window.addEventListener('resize', () => updateNavIndicator());
window.addEventListener('orientationchange', () => setTimeout(() => updateNavIndicator(), 150));

/* ===== FULL PLAYER ANIMATION ===== */
let fullOpen = false;
function openFullPlayer() {
  const fp = $('#fullPlayer'); if (!fp || fp.classList.contains('open')) return;
  const mini = $('#miniPlayer');
  const miniVisible = mini && !mini.classList.contains('hidden');
  const fr = fp.getBoundingClientRect();
  const mr = miniVisible ? mini.getBoundingClientRect() : { left: 16, top: window.innerHeight - 140, width: window.innerWidth - 32, height: 64 };
  const dx = mr.left - fr.left;
  const dy = mr.top - fr.top;
  const sx = mr.width / fr.width;
  const sy = mr.height / fr.height;
  fp.classList.add('open');
  fullOpen = true;
  if (fp.animate) {
    const a = fp.animate([
      { transform: `translate(${dx}px,${dy}px) scale(${sx},${sy})`, opacity: 0, borderRadius: '26px' },
      { transform: 'translate(0,0) scale(1,1)', opacity: 1, borderRadius: '0px' }
    ], { duration: 520, easing: 'cubic-bezier(.22,.9,.2,1)', fill: 'both' });
    a.onfinish = () => {
      fp.style.transform = ''; fp.style.opacity = ''; fp.style.borderRadius = '';
      a.cancel();
    };
  }
  if (miniVisible && mini.animate) {
    const ma = mini.animate([
      { transform: 'translateY(0) scale(1)', opacity: 1 },
      { transform: 'translateY(30px) scale(.9)', opacity: 0 }
    ], { duration: 280, easing: 'cubic-bezier(.2,0,0,1)', fill: 'both' });
    ma.onfinish = () => { mini.style.transform = ''; mini.style.opacity = ''; ma.cancel(); };
  }
}
function closeFullPlayer() {
  const fp = $('#fullPlayer'); if (!fp || !fp.classList.contains('open')) return;
  const mini = $('#miniPlayer');
  const miniVisible = mini && !mini.classList.contains('hidden');
  const fr = fp.getBoundingClientRect();
  const mr = miniVisible ? mini.getBoundingClientRect() : { left: 16, top: window.innerHeight - 140, width: window.innerWidth - 32, height: 64 };
  const dx = mr.left - fr.left;
  const dy = mr.top - fr.top;
  const sx = mr.width / fr.width;
  const sy = mr.height / fr.height;
  const finish = () => { fp.classList.remove('open'); fullOpen = false; fp.style.transform = ''; fp.style.opacity = ''; fp.style.borderRadius = ''; };
  if (fp.animate) {
    const a = fp.animate([
      { transform: 'translate(0,0) scale(1,1)', opacity: 1, borderRadius: '0px' },
      { transform: `translate(${dx}px,${dy}px) scale(${sx},${sy})`, opacity: 0, borderRadius: '26px' }
    ], { duration: 420, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'both' });
    a.onfinish = () => { finish(); a.cancel(); };
  } else finish();
  if (miniVisible && mini.animate) {
    const ma = mini.animate([
      { transform: 'translateY(30px) scale(.9)', opacity: 0 },
      { transform: 'translateY(0) scale(1)', opacity: 1 }
    ], { duration: 380, delay: 120, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'both' });
    ma.onfinish = () => { mini.style.transform = ''; mini.style.opacity = ''; ma.cancel(); };
  }
  state.lyricsOn = false;
  $('#fullPlayer')?.classList.remove('lyrics-on');
  $('#lyricsToggle')?.classList.remove('on');
  stopLyricsLoop();
}

/* ===== EVENTS ===== */
$('#homeSettingsBtn')?.addEventListener('click', () => showPage('settings'));
$('#settingsBack')?.addEventListener('click', () => showPage('home'));
$('#libSearchBtn')?.addEventListener('click', () => { showPage('search'); setTimeout(() => $('#searchInput')?.focus(), 100); });
$('#searchGo')?.addEventListener('click', doSearch);
$('#searchInput')?.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); doSearch(); } });
$('#sleepTimerBtn')?.addEventListener('click', openSleep);

$('#shuffleAllBtn')?.addEventListener('click', () => {
  if (!state.library.length) return;
  state.queue = state.library.slice();
  state.shuffle = true;
  $('#shuffleBtn')?.classList.add('on');
  playIndex(Math.floor(Math.random() * state.library.length));
});
$('#homeEqBtn')?.addEventListener('click', openEq);

$('#miniPlayer')?.addEventListener('click', e => {
  if (e.target.closest('button')) return;
  openFullPlayer();
});
$('#closeFull')?.addEventListener('click', closeFullPlayer);
$('#miniPlay')?.addEventListener('click', e => { e.stopPropagation(); togglePlay(); });
$('#miniNext')?.addEventListener('click', e => {
  e.stopPropagation();
  const action = e.currentTarget.dataset.action || 'next';
  if (action === 'prev') prevTrack(); else nextTrack(false);
});
$('#playBtn')?.addEventListener('click', togglePlay);
$('#nextBtn')?.addEventListener('click', () => nextTrack(false));
$('#prevBtn')?.addEventListener('click', prevTrack);
$('#shuffleBtn')?.addEventListener('click', e => { state.shuffle = !state.shuffle; e.currentTarget.classList.toggle('on', state.shuffle); });
$('#repeatBtn')?.addEventListener('click', () => { state.repeat = (state.repeat + 1) % 3; updateRepeatUI(); });
$('#lyricsToggle')?.addEventListener('click', e => {
  state.lyricsOn = !state.lyricsOn;
  $('#fullPlayer')?.classList.toggle('lyrics-on', state.lyricsOn);
  e.currentTarget.classList.toggle('on', state.lyricsOn);
  if (state.lyricsOn && state.index >= 0) loadLyrics(state.queue[state.index]);
  else stopLyricsLoop();
});
$('#closeLyrics')?.addEventListener('click', () => {
  state.lyricsOn = false;
  $('#fullPlayer')?.classList.remove('lyrics-on');
  $('#lyricsToggle')?.classList.remove('on');
  stopLyricsLoop();
});
$('#playerMoreBtn')?.addEventListener('click', openPlayerMenu);
$('#closePlayerMenu')?.addEventListener('click', closePlayerMenu);
$('#closeEq')?.addEventListener('click', closeEq);
$('#closeSleep')?.addEventListener('click', closeSleep);
$('#sheetBackdrop')?.addEventListener('click', () => {
  const eq = $('#eqSheet'), pm = $('#playerMenuSheet'), sl = $('#sleepSheet');
  if (eq && !eq.classList.contains('hidden')) closeEq();
  if (pm && !pm.classList.contains('hidden')) closePlayerMenu();
  if (sl && !sl.classList.contains('hidden')) closeSleep();
});
$('#lyricsOffsetMinus')?.addEventListener('click', () => adjustLyricsOffset(-0.5));
$('#lyricsOffsetPlus')?.addEventListener('click', () => adjustLyricsOffset(0.5));
$('#lyricsOffsetReset')?.addEventListener('click', () => adjustLyricsOffset(0, true));
function adjustLyricsOffset(delta, reset) {
  const tr = state.queue[state.index]; if (!tr) return;
  tr.lyricsOffset = reset ? 0 : Math.max(-10, Math.min(10, (tr.lyricsOffset || 0) + delta));
  try { dbMetaPut(sanitizeMeta(tr)); } catch {}
}

/* ===== ICON GENERATION ===== */
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function setupIcons() {
  try {
    const off = document.createElement('canvas'); off.width = off.height = 512;
    const x = off.getContext('2d');
    x.fillStyle = '#1a0b2e'; roundRect(x, 0, 0, 512, 512, 116); x.fill();
    const g = x.createLinearGradient(0, 0, 512, 512);
    g.addColorStop(0, '#7b4dff'); g.addColorStop(1, '#c58bff');
    x.fillStyle = g;
    x.fill(new Path2D('M156 118c0-30 32-48 58-33l216 125c26 15 26 49 0 64L214 399c-26 15-58-3-58-33V118z'));
    x.fillStyle = '#f6efff';
    x.fill(new Path2D('M320 130c10 80 30 100 110 110-80 10-100 30-110 110-10-80-30-100-110-110 80-10 100-30 110-110z'));
    const c = document.createElement('canvas'); c.width = c.height = 180;
    c.getContext('2d').drawImage(off, 0, 0, 180, 180);
    const dataUrl = c.toDataURL('image/png');
    document.querySelectorAll('link[rel="apple-touch-icon"]').forEach(l => l.href = dataUrl);
    const fav = document.querySelector('link[rel="icon"]'); if (fav) fav.href = dataUrl;
  } catch {}
}

/* ===== RESTORE PLAYBACK ===== */
async function restorePlayback() {
  try {
    const saved = JSON.parse(localStorage.getItem('lume-playback') || 'null');
    if (!saved?.trackId) return;
    const idx = state.library.findIndex(tr => tr.id === saved.trackId);
    if (idx < 0) return;
    state.queue = state.library.slice();
    state.index = idx;
    updateNowPlaying();
    const tr = state.queue[idx];
    if (!tr.online && tr.id) {
      const a = await dbAudioGet(tr.id);
      if (a?.data) {
        const blob = new Blob([a.data], { type: a.mime || 'audio/mpeg' });
        tr.url = URL.createObjectURL(blob);
        tr.blob = new File([blob], a.fileName || tr.name, { type: a.mime || 'audio/mpeg' });
        if (activeLocal) {
          activeLocal.src = tr.url;
          activeLocal.currentTime = saved.time || 0;
          activeAudio = activeLocal;
        }
      }
    } else if (tr.online && tr.url) {
      onlineAudio.src = tr.url;
      onlineAudio.currentTime = saved.time || 0;
      activeAudio = onlineAudio;
    }
    const ct = $('#curTime'); if (ct) ct.textContent = fmt(saved.time || 0);
    const dt = $('#durTime'); if (dt) dt.textContent = fmt(tr.duration || 0);
    updateSeek(tr.duration ? (saved.time || 0) / tr.duration : 0);
    drawMiniWave();
  } catch {}
}

/* ===== INIT ===== */
(async () => {
  try { if (navigator.storage?.persist) await navigator.storage.persist(); } catch {}

  loadSettings();
  lang = state.settings.lang || 'ru';
  applyI18n();
  applySettings();
  setupIcons();
  updateRepeatUI();
  updatePlayUI();
  applyMiniButtons();

  try {
    db = await openDB();
    await migrateOld();
    const metas = await dbMetaAll();
    metas.sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0));
    const concurrency = 6;
    let i = 0;
    while (i < metas.length) {
      const batch = metas.slice(i, i + concurrency);
      await Promise.all(batch.map(async (meta) => {
        try {
          const audio = await dbAudioGet(meta.id);
          if (audio?.data) {
            const blob = new Blob([audio.data], { type: audio.mime || 'audio/mpeg' });
            meta.url = URL.createObjectURL(blob);
            meta.blob = new File([blob], audio.fileName || meta.name || 'track', { type: audio.mime || 'audio/mpeg' });
          }
          state.library.push(meta);
        } catch (e) {
          console.warn('hydrate failed', meta.id, e);
        }
      }));
      i += concurrency;
    }
    state.library.sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0));
  } catch (e) {
    console.error('DB init failed', e);
    showToast(t('toast_error'));
  }

  renderAll();
  if (window.ResizeObserver) {
    navRO = new ResizeObserver(() => updateNavIndicator());
    const nav = $('#bottomNav'); if (nav) navRO.observe(nav);
  }
  requestAnimationFrame(() => updateNavIndicator(activeTab));
  await restorePlayback();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
})();
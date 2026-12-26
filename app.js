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
  repeatOne: '<svg class="ic" viewBox="0 0 24 24"><path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4zM13 15V9h-1l-2 1v1h1.5v4H13z"/></svg>'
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
    settings_version:'Версия', settings_version_sub:'lume 2.0.0',
    player_now:'Сейчас играет', player_menu_title:'Плеер', eq_title:'Эквалайзер',
    lyrics_loading:'Загрузка...', lyrics_none:'Текст не найден', lyrics_retry:'Повторить',
    greeting_morning:'Доброе утро', greeting_day:'Добрый день', greeting_evening:'Добрый вечер', greeting_night:'Доброй ночи',
    toast_added:'Добавлено', toast_error:'Ошибка', toast_cleared:'Очищено', toast_loaded:'Загружено', toast_stream:'Поток недоступен',
    confirm_clear:'Удалить все треки из медиатеки?', done:'✓', fail:'×'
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
    settings_version:'Version', settings_version_sub:'lume 2.0.0',
    player_now:'Now playing', player_menu_title:'Player', eq_title:'Equalizer',
    lyrics_loading:'Loading...', lyrics_none:'Lyrics not found', lyrics_retry:'Retry',
    greeting_morning:'Good morning', greeting_day:'Good afternoon', greeting_evening:'Good evening', greeting_night:'Good night',
    toast_added:'Added', toast_error:'Error', toast_cleared:'Cleared', toast_loaded:'Loaded', toast_stream:'Stream unavailable',
    confirm_clear:'Delete all tracks from library?', done:'✓', fail:'×'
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
    eqBands: [0,0,0,0,0,0,0], lyricsSize: 'medium', lang: 'ru', remoteUrl: ''
  }
};

let db;
const openDB = (name) => new Promise((res, rej) => {
  const r = indexedDB.open(name, 1);
  r.onupgradeneeded = () => {
    if (!r.result.objectStoreNames.contains('tracks'))
      r.result.createObjectStore('tracks', { keyPath: 'id' });
  };
  r.onsuccess = () => res(r.result);
  r.onerror = () => rej(r.error);
});
const store = (m) => db.transaction('tracks', m).objectStore('tracks');
const dbAll = () => new Promise(r => { const q = store('readonly').getAll(); q.onsuccess = () => r(q.result || []); q.onerror = () => r([]); });
const dbPut = (t) => new Promise(r => { const q = store('readwrite').put(t); q.onsuccess = r; q.onerror = r; });
const dbClear = () => new Promise(r => { const q = store('readwrite').clear(); q.onsuccess = r; q.onerror = r; });

const fmt = (s) => { if (!isFinite(s) || s < 0) s = 0; return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'); };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => crypto.randomUUID ? crypto.randomUUID() : (Date.now() + Math.random()).toString(36);
const withTimeout = (p, ms) => Promise.race([Promise.resolve(p).catch(() => null), new Promise(r => setTimeout(() => r(null), ms))]);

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
async function fetchJSONProxy(url) {
  const direct = await fetchJSON(url);
  if (direct) return direct;
  const targets = [
    'https://api.codetabs.com/v1/proxy?quest=' + encodeURIComponent(url),
    'https://corsproxy.io/?url=' + encodeURIComponent(url),
    'https://api.allorigins.win/raw?url=' + encodeURIComponent(url)
  ];
  for (const u of targets) {
    const res = await fetchJSON(u);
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
  for (const p of [
    'https://api.codetabs.com/v1/proxy?quest=' + encodeURIComponent(src),
    'https://corsproxy.io/?url=' + encodeURIComponent(src),
    'https://api.allorigins.win/raw?url=' + encodeURIComponent(src)
  ]) {
    try { const r = await fetch(p); if (r.ok) return await r.blob(); } catch {}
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
  document.documentElement.style.setProperty('--primary', `hsl(${c.h},${c.s}%,${c.l}%)`);
  document.documentElement.style.setProperty('--primary-container', `hsl(${c.h},${Math.round(c.s*.55)}%,${Math.round(c.l*.42)}%)`);
  document.documentElement.style.setProperty('--on-primary', `hsl(${c.h},${Math.round(c.s*.6)}%,${Math.round(c.l*.22)}%)`);
  document.documentElement.style.setProperty('--on-primary-container', `hsl(${c.h},${Math.round(c.s*.7)}%,${Math.round(Math.min(92,c.l+30))}%)`);
  const fb=$('#fullBg'); if(fb) fb.style.background=`hsl(${c.h},${c.s}%,${c.l}%)`;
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

let audioCtx, srcA, srcB, gainA, gainB, eqFilters=[], masterGain;
let audioReady = false;
function ensureAudioGraph() {
  if (audioReady) return;
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    srcA = audioCtx.createMediaElementSource(audioA);
    srcB = audioCtx.createMediaElementSource(audioB);
    gainA = audioCtx.createGain(); gainB = audioCtx.createGain();
    gainA.gain.value=1; gainB.gain.value=1;
    srcA.connect(gainA); srcB.connect(gainB);
    const freqs=[60,170,310,600,1000,3000,12000];
    const mix=audioCtx.createGain();
    gainA.connect(mix); gainB.connect(mix);
    let node=mix;
    eqFilters=freqs.map((f,i)=>{
      const bq=audioCtx.createBiquadFilter();
      bq.type = i===0?'lowshelf':i===freqs.length-1?'highshelf':'peaking';
      bq.frequency.value=f; bq.Q.value=1; bq.gain.value=state.settings.eqBands[i]||0;
      node.connect(bq); node=bq; return bq;
    });
    masterGain=audioCtx.createGain(); masterGain.gain.value=1;
    node.connect(masterGain); masterGain.connect(audioCtx.destination);
    audioReady=true;
  } catch(e){ console.warn('audio graph',e); }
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

function switchTrack(track) {
  if (!track) return;
  const old = activeAudio;
  if (track.online) {
    try{ old.pause(); }catch{}
    onlineAudio.src = track.url;
    onlineAudio.volume = 1;
    activeAudio = onlineAudio;
    applySpeed();
    onlineAudio.play().catch(()=>{});
    state.playing = true;
    return;
  }
  ensureAudioGraph();
  const cf = state.settings.crossfade || 0;
  const oldLocal = activeLocal;
  const next = inactiveLocal;
  next.src = track.url; next.volume = 1;
  applySpeed();
  if (audioReady) {
    const oldGain = oldLocal===audioA?gainA:gainB;
    const newGain = next===audioA?gainA:gainB;
    newGain.gain.cancelScheduledValues(audioCtx.currentTime);
    oldGain.gain.cancelScheduledValues(audioCtx.currentTime);
    if (cf>0 && old===oldLocal && !old.paused) {
      newGain.gain.setValueAtTime(0,audioCtx.currentTime);
      newGain.gain.linearRampToValueAtTime(1,audioCtx.currentTime+cf);
      oldGain.gain.setValueAtTime(1,audioCtx.currentTime);
      oldGain.gain.linearRampToValueAtTime(0,audioCtx.currentTime+cf);
      setTimeout(()=>{ try{ old.pause(); }catch{} }, cf*1000+60);
    } else {
      newGain.gain.value=1; oldGain.gain.value=1;
      try{ old.pause(); }catch{}
    }
  } else { try{ old.pause(); }catch{} }
  activeLocal=next; inactiveLocal=oldLocal; activeAudio=next;
  next.play().catch(()=>{});
  state.playing=true;
  applySpeed();
}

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
  for (const base of ['https://inv.nadeko.net','https://yewtu.be']) {
    const data = await withTimeout(fetchJSONProxy(`${base}/api/v1/search?q=${encodeURIComponent(q)}&type=video`), 4500);
    if (Array.isArray(data) && data.length) {
      return data.slice(0,10).map(x=>({
        name:x.title, artists:x.author||'', album:'', duration:x.lengthSeconds||0,
        cover: x.videoThumbnails?.[0]?.url || `https://i.ytimg.com/vi/${x.videoId}/mqdefault.jpg`,
        source:'YouTube', ytId:x.videoId, online:true
      }));
    }
  }
  return [];
}

async function resolveArchive(id) {
  const data = await withTimeout(fetchJSONProxy(`https://archive.org/metadata/${encodeURIComponent(id)}`), 8000);
  const files = data?.files || [];
  const audio = files.filter(f=>/\.(mp3|m4a|ogg|oga|flac|wav)$/i.test(f.name||''));
  const pick = audio.find(f=>/\.mp3$/i.test(f.name)) || audio.find(f=>/\.m4a$/i.test(f.name)) || audio.find(f=>/\.ogg$/i.test(f.name)) || audio[0];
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
  for (const base of ['https://inv.nadeko.net','https://yewtu.be']) {
    const data = await withTimeout(fetchJSONProxy(`${base}/api/v1/videos/${id}`), 5000);
    const fmts = (data?.adaptiveFormats||[]).filter(f=>/audio/i.test(f.type||''));
    if (fmts.length) {
      const s = fmts.sort((a,b)=>(b.bitrate||0)-(a.bitrate||0))[0];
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
  if (!artist) return null;
  const url = `https://www.theaudiodb.com/api/v1/json/2/searchtrack.php?s=${encodeURIComponent(artist)}&t=${encodeURIComponent(title)}`;
  const data = await fetchJSONProxy(url);
  const tr = data?.track?.[0]; if(!tr) return null;
  return { cover: tr.strAlbumThumb || tr.strTrackThumb, album: tr.strAlbum, artist: tr.strArtist };
}

async function lyricsLRCLIB(track) {
  const p = new URLSearchParams({ track_name: track.name, artist_name: track.artists || '' });
  if (track.album) p.set('album_name', track.album);
  const arr = await fetchJSONProxy('https://lrclib.net/api/search?' + p);
  if (!Array.isArray(arr) || !arr.length) return null;
  const best = arr.find(x=>x.syncedLyrics) || arr.find(x=>x.plainLyrics) || arr[0];
  if (best.syncedLyrics) return { synced:true, lines: parseLRC(best.syncedLyrics), provider:'LRCLIB' };
  if (best.plainLyrics) return { synced:false, lines: best.plainLyrics.split('\n').map(text=>({t:null,text})), provider:'LRCLIB' };
  return null;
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
  if (!state.lyrics?.synced || !state.lyricsOn || !lyricsState) return;
  const el = $('#lyricsContent');
  const view = $('#lyricsView');
  const tick = () => {
    if (!state.lyricsOn || !state.lyrics?.synced || !lyricsState || !el || !view) { lyricsRaf = null; return; }
    const track = state.queue[state.index];
    const offset = track?.lyricsOffset || 0;
    const time = activeAudio.currentTime - offset;
    const lines = state.lyrics.lines;
    let idx = -1;
    for (let i=0;i<lines.length;i++) { if (lines[i].t <= time) idx = i; else break; }
    if (idx < 0) idx = 0;
    const cur = lyricsState.offsets[idx];
    const next = lyricsState.offsets[idx+1];
    const center = view.clientHeight * 0.42;
    let y;
    if (next && lines[idx+1]) {
      const p = Math.max(0, Math.min(1, (time - lines[idx].t) / (lines[idx+1].t - lines[idx].t)));
      const y1 = center - (cur.top + cur.height/2);
      const y2 = center - (next.top + next.height/2);
      y = y1 + (y2 - y1) * p;
    } else {
      y = center - (cur.top + cur.height/2);
    }
    el.style.transform = `translate3d(0,${y.toFixed(2)}px,0)`;
    if (idx !== lyricsState.active) {
      lyricsState.active = idx;
      lyricsState.els.forEach((node,i)=>node.classList.toggle('active', i===idx));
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
    if (rb) rb.addEventListener('click', () => { if (state.index>=0) loadLyrics(state.queue[state.index]); });
    return;
  }
  el.innerHTML = state.lyrics.lines.map((l,i)=>`<div class="lyric-line" data-i="${i}" data-t="${l.t ?? ''}">${esc(l.text)}</div>`).join('') +
    (state.lyrics.provider ? `<div style="text-align:center;color:var(--on-surface-var);font-size:11px;margin-top:16px">${esc(state.lyrics.provider)}</div>` : '');
  view.classList.toggle('synced', !!state.lyrics.synced);
  view.classList.toggle('unsynced', !state.lyrics.synced);
  el.style.transform = 'translate3d(0,0,0)';
  requestAnimationFrame(() => {
    const els = [...el.querySelectorAll('.lyric-line')];
    const offsets = els.map(e => ({ top: e.offsetTop, height: e.offsetHeight }));
    lyricsState = { els, offsets, active: -1 };
    els.forEach((node,i) => node.addEventListener('click', () => {
      const tt = parseFloat(node.dataset.t);
      if (!isNaN(tt) && activeAudio.duration) {
        activeAudio.currentTime = tt;
      }
    }));
    if (state.lyrics.synced && state.lyricsOn) startLyricsLoop();
  });
}

async function loadLyrics(track) {
  state.lyrics = null;
  renderLyrics(t('lyrics_loading'));
  for (const fn of [lyricsLRCLIB, lyricsOVH]) {
    try {
      const res = await fn(track);
      if (res) { state.lyrics = res; renderLyrics(); applyLyricsSize(); return; }
    } catch {}
  }
  renderLyrics(t('lyrics_none'));
}

function trackQuality(track) {
  if (track.online) return track.source || 'Stream';
  const name = track.fileName || track.blob?.name || '';
  const ext = name.split('.').pop().toUpperCase();
  if (['FLAC','WAV','ALAC','AIFF'].includes(ext)) return 'Lossless';
  return ext || 'Audio';
}
function monthLabel(ts) {
  if (!ts) return lang==='ru'?'Ранее':'Earlier';
  try { return new Intl.DateTimeFormat(lang==='ru'?'ru-RU':'en-US', { month:'long', year:'numeric' }).format(new Date(ts)); } catch { return lang==='ru'?'Ранее':'Earlier'; }
}
function greetingText() {
  const h = new Date().getHours();
  if (h>=5 && h<12) return t('greeting_morning');
  if (h>=12 && h<17) return t('greeting_day');
  if (h>=17 && h<22) return t('greeting_evening');
  return t('greeting_night');
}

function playFromLibrary(i) { state.queue = state.library; playIndex(i); }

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
      <div class="quick-cover" style="background:${tr.color||'#333'}">${tr.cover ? `<img src="${tr.cover}">` : esc((tr.name||'?')[0].toUpperCase())}</div>
      <div class="quick-name">${esc(tr.name)}</div>
    </div>`).join('');
  qg.querySelectorAll('.quick-item').forEach(el => el.addEventListener('click', () => playFromLibrary(+el.dataset.i)));
  rec.innerHTML = state.library.slice(0,5).map((tr,i)=>`
    <div class="recent-item" data-i="${i}">
      <div class="recent-cover" style="background:${tr.color||'#333'}">${tr.cover ? `<img src="${tr.cover}">` : esc((tr.name||'?')[0].toUpperCase())}</div>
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
        <div class="lib-cover" style="background:${tr.color||'#333'}">${tr.cover ? `<img src="${tr.cover}">` : esc((tr.name||'?')[0].toUpperCase())}</div>
        <div class="lib-info">
          <div class="lib-name">${esc(tr.name)}</div>
          <div class="lib-sub">${esc(tr.artists||'—')} · ${esc(trackQuality(tr))}</div>
        </div>
        <button class="lib-play">${IC.play}</button>
      </div>`).join('')}
  `).join('');
  el.querySelectorAll('.lib-row').forEach(row=>{
    const i=+row.dataset.i;
    row.addEventListener('click', ()=>playFromLibrary(i));
    row.querySelector('.lib-play').addEventListener('click', e=>{ e.stopPropagation(); playFromLibrary(i); });
  });
}

function renderAll(){ renderHome(); renderLibrary(); }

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

function updateMediaSession(track) {
  if (!('mediaSession' in navigator) || !track) return;
  try {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.name || '',
      artist: track.artists || '',
      album: track.album || '',
      artwork: track.cover ? [{ src: track.cover, sizes: '512x512', type: 'image/jpeg' }] : []
    });
    navigator.mediaSession.setActionHandler('play', ()=>togglePlay());
    navigator.mediaSession.setActionHandler('pause', ()=>togglePlay());
    navigator.mediaSession.setActionHandler('previoustrack', ()=>prevTrack());
    navigator.mediaSession.setActionHandler('nexttrack', ()=>nextTrack(false));
    try { navigator.mediaSession.setActionHandler('seekto', d => { if (activeAudio.duration && d.seekTime != null) activeAudio.currentTime = d.seekTime; }); } catch {}
  } catch {}
}

function updateNowPlaying() {
  const tr = state.queue[state.index]; if(!tr) return;
  const mp=$('#miniPlayer'); if(mp) mp.classList.remove('hidden');
  const cover=tr.cover||'';
  const set=(id,prop,val)=>{ const el=$(id); if(el) el[prop]=val; };
  const mc=$('#miniCover');
  if(mc){ if(cover) mc.src=cover; else mc.removeAttribute('src'); mc.style.background=tr.color||'#333'; }
  set('#miniTitle','textContent',tr.name);
  set('#miniArtist','textContent',tr.artists||'—');
  const fc=$('#fullCover');
  if(fc){ if(cover) fc.src=cover; else fc.removeAttribute('src'); fc.style.background=tr.color||'#333'; }
  set('#fullTitle','textContent',tr.name);
  set('#fullArtist','textContent',tr.artists||'—');
  const fbb=$('#fullBgBlur'); if(fbb) fbb.style.backgroundImage = cover ? `url(${cover})` : 'none';
  updatePlayUI();
  updateMediaSession(tr);
}

let playToken = 0;
async function playIndex(i) {
  const tr = state.queue[i]; if(!tr) return;
  const token = ++playToken;
  state.index = i;
  updateNowPlaying();
  if (tr.online) {
    if (tr.ytId) {
      const u = await resolveYouTube(tr.ytId);
      if (token !== playToken) return;
      if (!u) { showToast(t('toast_stream')); return; }
      tr.url = u;
    } else if (tr.iaId && !tr.url) {
      const u = await resolveArchive(tr.iaId);
      if (token !== playToken) return;
      if (!u) { showToast(t('toast_stream')); return; }
      tr.url = u;
    }
    if (!tr.url) { showToast(t('toast_stream')); return; }
  }
  switchTrack(tr);
  if (state.settings.accentMode === 'auto') {
    if (tr.color) applyAccentFromColor(tr.color);
    else applyAccentFromColor(hashColor(tr.name + (tr.artists||'')));
  } else applyAccentPreset(state.settings.accentColor);
  updateNowPlaying();
  renderLibrary(); renderHome();
  if (state.lyricsOn) loadLyrics(tr);
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  applySpeed();
}

function togglePlay() {
  if (state.index < 0) return;
  if (activeAudio === audioA || activeAudio === audioB) ensureAudioGraph();
  if (activeAudio.paused) { activeAudio.play().catch(()=>{}); state.playing = true; }
  else { activeAudio.pause(); state.playing = false; }
  updateNowPlaying();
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
    else { activeAudio.pause(); state.playing=false; updateNowPlaying(); return; }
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
  const f=$('#seekFill'), th=$('#seekThumb');
  if(f) f.style.width=(p*100)+'%';
  if(th) th.style.left=(p*100)+'%';
}
function seekFromEvent(e) {
  if(!seekBar) return;
  const r=seekBar.getBoundingClientRect();
  const x=(e.clientX ?? (e.touches && e.touches[0] ? e.touches[0].clientX : 0)) - r.left;
  const p=Math.max(0,Math.min(1,x/r.width));
  if(activeAudio.duration) activeAudio.currentTime = p*activeAudio.duration;
  updateSeek(p);
}
if(seekBar){
  seekBar.addEventListener('pointerdown', e=>{ state.seeking=true; seekBar.setPointerCapture(e.pointerId); seekFromEvent(e); });
  seekBar.addEventListener('pointermove', e=>{ if(state.seeking) seekFromEvent(e); });
  seekBar.addEventListener('pointerup', ()=>{ state.seeking=false; });
  seekBar.addEventListener('pointercancel', ()=>{ state.seeking=false; });
}

function attachAudio(a) {
  a.addEventListener('play', ()=>{ if(a===activeAudio){ state.playing=true; updateNowPlaying(); applySpeed(); } });
  a.addEventListener('pause', ()=>{ if(a===activeAudio){ state.playing=false; updateNowPlaying(); } });
  a.addEventListener('ended', ()=>{ if(a===activeAudio) nextTrack(true); });
  a.addEventListener('loadedmetadata', ()=>{
    if(a!==activeAudio) return;
    const tr=state.queue[state.index];
    if(tr && !tr.online && isFinite(a.duration) && Math.abs((tr.duration||0)-a.duration)>0.5){
      tr.duration=a.duration;
      const p={...tr}; delete p.blob; delete p.url;
      dbPut(p).catch(()=>{});
      renderLibrary(); renderHome();
    }
    const dt=$('#durTime'); if(dt) dt.textContent=fmt(a.duration);
  });
  a.addEventListener('timeupdate', ()=>{
    if(a!==activeAudio) return;
    if(!state.seeking && a.duration){
      updateSeek(a.currentTime/a.duration);
      const ct=$('#curTime'); if(ct) ct.textContent=fmt(a.currentTime);
    }
  });
}
[audioA,audioB,onlineAudio].forEach(attachAudio);

$('#fileInput')?.addEventListener('change', async (e) => {
  const files = Array.from(e.target.files||[]).filter(f => (f.type && f.type.startsWith('audio/')) || /\.(mp3|m4a|mp4|aac|wav|flac|ogg|oga|opus|weba|webm)$/i.test(f.name));
  if(!files.length){ e.target.value=''; return; }
  for(const file of files){
    const parsed = parseName(file.name);
    const tags = await readTags(file);
    let name=parsed.name, artists=parsed.artists, album='', cover=null;
    if(tags){
      if(tags.title) name=tags.title;
      if(tags.artist) artists=tags.artist;
      if(tags.album) album=tags.album;
      if(tags.picture?.data){
        try{
          const bytes=new Uint8Array(tags.picture.data);
          const blob=new Blob([bytes],{type:tags.picture.format||'image/jpeg'});
          cover=await dataURL(blob);
        }catch{}
      }
    }
    let color=null;
    if(cover) color=await colorFrom(cover);
    if(!color) color=hashColor(name+(artists||''));
    const id=uid();
    const url=URL.createObjectURL(file);
    const dur=await probeDuration(url);
    const data = await file.arrayBuffer();
    const track = {
      id, name, artists, album, cover, color, duration:dur,
      data, mime: file.type || 'audio/mpeg', fileName: file.name,
      addedAt: Date.now(), url, blob: file
    };
    state.library.unshift(track);
    renderAll();
    const p={...track}; delete p.blob; delete p.url;
    try { await dbPut(p); } catch { showToast(t('toast_error')); }
    if (!cover || !artists) enrichMetadata(track);
  }
  e.target.value='';
});

async function enrichMetadata(track) {
  let changed=false;
  if(!track.cover || !track.artists){
    const mb = await withTimeout(musicBrainzSearch(track.name, track.artists), 7000);
    if(mb){
      if(!track.artists && mb.artist){ track.artists=mb.artist; changed=true; }
      if(!track.album && mb.album){ track.album=mb.album; changed=true; }
      if(mb.releaseId && !track.cover){ track.cover=`https://coverartarchive.org/release/${mb.releaseId}/front-500`; changed=true; }
    }
  }
  if(!track.cover){
    const tadb = await withTimeout(theAudioDbSearch(track.artists, track.name), 6000);
    if(tadb?.cover){ track.cover=tadb.cover; changed=true; if(!track.album && tadb.album) track.album=tadb.album; if(!track.artists && tadb.artist) track.artists=tadb.artist; }
  }
  if(!track.cover){
    const it = await withTimeout(itunesSearch(`${track.name} ${track.artists||''}`.trim()), 6000);
    if(it?.[0]?.artworkUrl100){ track.cover=it[0].artworkUrl100.replace('100x100bb','600x600bb'); changed=true; }
  }
  if(!track.cover){
    const dz = await withTimeout(deezerSearch(`${track.name} ${track.artists||''}`.trim()), 7000);
    if(dz?.[0]?.album?.cover_xl){ track.cover=dz[0].album.cover_xl; changed=true; }
  }
  if(changed){
    if(track.cover){ const c=await colorFrom(track.cover); if(c) track.color=c; }
    else track.color = track.color || hashColor(track.name+(track.artists||''));
    const p={...track}; delete p.blob; delete p.url;
    await dbPut(p).catch(()=>{});
    renderAll();
    if(state.queue[state.index]?.id===track.id) updateNowPlaying();
  }
}

async function addOnlineItem(item, btn) {
  const track = {
    id: uid(), name: item.name, artists: item.artists||'', album: item.album||'',
    duration: item.duration||0, cover: item.cover||null,
    color: item.color||hashColor(item.name+(item.artists||'')),
    url: item.url||null, online: true, source: item.source||'Stream',
    iaId: item.iaId||null, ytId: item.ytId||null, addedAt: Date.now()
  };
  state.library.unshift(track);
  renderAll();
  if(btn) btn.textContent='...';
  try { await dbPut(track); } catch { showToast(t('toast_error')); }
  if(track.cover){
    colorFrom(track.cover).then(c=>{
      if(c){ track.color=c; dbPut({...track}).catch(()=>{}); renderAll(); if(state.queue[state.index]?.id===track.id) updateNowPlaying(); }
    });
  }
  if(btn) btn.textContent=t('done');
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
  state.queue=[track];
  playIndex(0);
}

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
    cover:r.artworkUrl100?.replace('100x100bb','600x600bb'), url:r.previewUrl, source:'iTunes'
  });});
  (dzRes||[]).forEach(r=>{ if(r.preview && r.title) items.push({
    name:r.title, artists:r.artist?.name||'', album:r.album?.title||'', duration:30,
    cover:r.album?.cover_xl, url:r.preview, source:'Deezer'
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
  el.innerHTML = unique.map((x,i)=>`
    <div class="search-item" data-i="${i}">
      <div class="search-item-cover">${x.cover?`<img src="${x.cover}" alt="" loading="lazy">`:''}</div>
      <div class="search-item-info">
        <div class="search-item-name">${esc(x.name)}</div>
        <div class="search-item-artist">${esc(x.artists||'—')} · ${esc(x.source)}</div>
      </div>
      <button class="search-add" data-add="${i}">+</button>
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

async function loadRemoteLibrary(url) {
  showToast(t('search_loading'));
  const data = await withTimeout(fetchJSONProxy(url), 10000);
  if (!Array.isArray(data)) { showToast(t('toast_error')); return; }
  let n=0;
  for (const item of data) {
    if (!item || !item.url || !item.name) continue;
    const track = {
      id: uid(), name: item.name, artists: item.artists||item.artist||'', album: item.album||'',
      duration: item.duration||0, cover: item.cover||null,
      color: hashColor(item.name+(item.artists||'')), url: item.url, online:true,
      source: 'Remote', addedAt: Date.now()
    };
    state.library.unshift(track);
    await dbPut(track).catch(()=>{});
    n++;
  }
  renderAll();
  showToast(`${t('toast_loaded')} ${n}`);
}

function renderSettings() {
  const s=state.settings;
  const el=$('#settingsContent'); if(!el) return;
  el.innerHTML = `
    <div class="settings-group">
      <div class="group-title">${esc(t('settings_appearance'))}</div>
      <div class="card">
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_theme'))}</div><div class="setting-sub">${esc(t('settings_theme_sub'))}</div></div>
          <div class="seg" id="segTheme"><button data-v="dark" class="${s.theme==='dark'?'on':''}">Dark</button><button data-v="light" class="${s.theme==='light'?'on':''}">Light</button><button data-v="amoled" class="${s.theme==='amoled'?'on':''}">AMOLED</button></div>
        </div>
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_accent'))}</div><div class="setting-sub">${esc(t('settings_accent_sub'))}</div></div>
          <div class="seg" id="segAccent"><button data-v="auto" class="${s.accentMode==='auto'?'on':''}">Auto</button><button data-v="preset" class="${s.accentMode==='preset'?'on':''}">Preset</button></div>
        </div>
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_accent_color'))}</div><div class="setting-sub">${esc(t('settings_accent_color_sub'))}</div></div>
          <input type="color" id="accentColor" value="${s.accentColor}" style="width:44px;height:34px;border:0;background:none;padding:0">
        </div>
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_lyrics_size'))}</div></div>
          <div class="seg" id="segLyrics"><button data-v="small" class="${s.lyricsSize==='small'?'on':''}">S</button><button data-v="medium" class="${s.lyricsSize==='medium'?'on':''}">M</button><button data-v="large" class="${s.lyricsSize==='large'?'on':''}">L</button></div>
        </div>
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_language'))}</div><div class="setting-sub">${esc(t('settings_language_sub'))}</div></div>
          <div class="seg" id="segLang"><button data-v="ru" class="${s.lang==='ru'?'on':''}">RU</button><button data-v="en" class="${s.lang==='en'?'on':''}">EN</button></div>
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
        <div class="setting-row clickable" id="clearLibRow">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_clear'))}</div><div class="setting-sub">${esc(t('settings_clear_sub'))}</div></div>
          <svg class="ic chev" viewBox="0 0 24 24"><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>
        </div>
      </div>
    </div>
    <div class="settings-group">
      <div class="group-title">${esc(t('settings_remote'))}</div>
      <div class="card">
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">${esc(t('settings_remote'))}</div><div class="setting-sub">${esc(t('settings_remote_sub'))}</div></div>
        </div>
        <div style="display:flex;gap:8px;padding:0 0 14px">
          <input id="remoteUrlInput" class="search-input" style="height:44px;font-size:13px" value="${esc(s.remoteUrl||'')}" placeholder="https://.../tracks.json">
          <button class="pill-btn" id="remoteLoadBtn">${esc(t('settings_remote_btn'))}</button>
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
  $('#segTheme')?.addEventListener('click', e=>{ const b=e.target.closest('button'); if(!b) return; s.theme=b.dataset.v; applyTheme(); saveSettings(); renderSettings(); });
  $('#segAccent')?.addEventListener('click', e=>{ const b=e.target.closest('button'); if(!b) return; s.accentMode=b.dataset.v; if(s.accentMode==='preset') applyAccentPreset(s.accentColor); saveSettings(); renderSettings(); });
  $('#accentColor')?.addEventListener('input', e=>{ s.accentColor=e.target.value; if(s.accentMode==='preset') applyAccentPreset(s.accentColor); saveSettings(); });
  $('#segLyrics')?.addEventListener('click', e=>{ const b=e.target.closest('button'); if(!b) return; s.lyricsSize=b.dataset.v; applyLyricsSize(); saveSettings(); renderSettings(); });
  $('#segLang')?.addEventListener('click', e=>{
    const b=e.target.closest('button'); if(!b) return;
    s.lang=b.dataset.v; lang=s.lang; saveSettings(); applyI18n(); renderSettings(); renderAll();
  });
  $('#setCrossfade')?.addEventListener('input', e=>{ s.crossfade=+e.target.value; const v=$('#cfVal'); if(v) v.textContent=s.crossfade; saveSettings(); });
  $('#setSpeed')?.addEventListener('input', e=>{ s.speed=+e.target.value; const v=$('#speedVal'); if(v) v.textContent=s.speed; applySpeed(); saveSettings(); });
  $('#setPitch')?.addEventListener('click', e=>{ s.pitchWithSpeed=!s.pitchWithSpeed; e.currentTarget.classList.toggle('on', s.pitchWithSpeed); applySpeed(); saveSettings(); });
  $('#openEqRow')?.addEventListener('click', openEq);
  $('#clearLibRow')?.addEventListener('click', async ()=>{
    if(!confirm(t('confirm_clear'))) return;
    await dbClear();
    state.library=[]; state.queue=[]; state.index=-1;
    activeAudio.pause();
    stopLyricsLoop();
    closeFullPlayer();
    const mp=$('#miniPlayer'); if(mp) mp.classList.add('hidden');
    renderAll();
    showToast(t('toast_cleared'));
  });
  $('#remoteLoadBtn')?.addEventListener('click', async ()=>{
    const inp=$('#remoteUrlInput');
    if(!inp) return;
    s.remoteUrl=inp.value.trim(); saveSettings();
    if(s.remoteUrl) await loadRemoteLibrary(s.remoteUrl);
  });
}

function openEq() {
  renderEQ();
  const es=$('#eqSheet'), bd=$('#sheetBackdrop');
  if(!es || !bd) return;
  es.classList.remove('hidden'); bd.classList.remove('hidden');
  setTimeout(()=>es.classList.add('open'),10);
}
function closeEq() {
  saveSettings();
  const es=$('#eqSheet'), bd=$('#sheetBackdrop');
  if(!es || !bd) return;
  es.classList.remove('open'); bd.classList.add('hidden');
  setTimeout(()=>es.classList.add('hidden'),350);
}
function openPlayerMenu() {
  const s=state.settings;
  const body=$('#playerMenuBody'); if(!body) return;
  body.innerHTML = `
    <div class="setting-row">
      <div class="setting-text"><div class="setting-label">${esc(t('settings_speed'))}</div><div class="setting-sub"><span id="pSpeedVal">${s.speed}</span>×</div></div>
      <input type="range" min="0.5" max="2" step="0.05" value="${s.speed}" id="pSetSpeed" class="range">
    </div>
    <div class="setting-row">
      <div class="setting-text"><div class="setting-label">${esc(t('settings_pitch'))}</div></div>
      <div class="switch ${s.pitchWithSpeed?'on':''}" id="pSetPitch"></div>
    </div>
    <div class="setting-row clickable" id="pOpenEq">
      <div class="setting-text"><div class="setting-label">${esc(t('settings_eq'))}</div></div>
      <svg class="ic chev" viewBox="0 0 24 24"><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>
    </div>
    <div class="setting-row">
      <div class="setting-text"><div class="setting-label">${esc(t('settings_crossfade'))}</div><div class="setting-sub"><span id="pCfVal">${s.crossfade}</span> ${esc(t('settings_crossfade_sub'))}</div></div>
      <input type="range" min="0" max="12" step="1" value="${s.crossfade}" id="pSetCrossfade" class="range">
    </div>
  `;
  $('#pSetSpeed')?.addEventListener('input', e=>{ s.speed=+e.target.value; const v=$('#pSpeedVal'); if(v) v.textContent=s.speed; applySpeed(); saveSettings(); });
  $('#pSetPitch')?.addEventListener('click', e=>{ s.pitchWithSpeed=!s.pitchWithSpeed; e.currentTarget.classList.toggle('on', s.pitchWithSpeed); applySpeed(); saveSettings(); });
  $('#pOpenEq')?.addEventListener('click', ()=>{ closePlayerMenu(); setTimeout(openEq,350); });
  $('#pSetCrossfade')?.addEventListener('input', e=>{ s.crossfade=+e.target.value; const v=$('#pCfVal'); if(v) v.textContent=s.crossfade; saveSettings(); });
  const ps=$('#playerMenuSheet'), bd=$('#sheetBackdrop');
  if(!ps || !bd) return;
  ps.classList.remove('hidden'); bd.classList.remove('hidden');
  setTimeout(()=>ps.classList.add('open'),10);
}
function closePlayerMenu() {
  saveSettings();
  const ps=$('#playerMenuSheet'), bd=$('#sheetBackdrop');
  if(!ps || !bd) return;
  ps.classList.remove('open'); bd.classList.add('hidden');
  setTimeout(()=>ps.classList.add('hidden'),350);
}

function applyLyricsSize() {
  const map={small:17,medium:21,large:25};
  document.querySelectorAll('.lyric-line').forEach(el=>el.style.fontSize=(map[state.settings.lyricsSize]||21)+'px');
}

function renderEQ() {
  const body=$('#eqBody'); if(!body) return;
  const freqs=['60','170','310','600','1k','3k','12k'];
  const presets={flat:[0,0,0,0,0,0,0],bass:[8,5,2,0,0,0,0],vocal:[0,2,5,6,4,1,0],rock:[5,3,1,-1,2,4,5],pop:[2,1,0,2,3,4,3],electronic:[6,4,1,0,2,5,6]};
  body.innerHTML = `
    <div class="eq-presets">${Object.keys(presets).map(k=>`<button class="eq-preset ${state.settings.eqPreset===k?'on':''}" data-preset="${k}">${k}</button>`).join('')}</div>
    <div class="eq-bands">${freqs.map((f,i)=>`<div class="eq-band"><input type="range" min="-12" max="12" step="1" value="${state.settings.eqBands[i]||0}" data-band="${i}"><label>${f}Hz</label></div>`).join('')}</div>
    <div style="text-align:center;color:var(--on-surface-var);font-size:12px">Web Audio BiquadFilter</div>
  `;
  body.querySelectorAll('.eq-preset').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const p=presets[btn.dataset.preset];
      state.settings.eqPreset=btn.dataset.preset;
      state.settings.eqBands=[...p];
      p.forEach((v,i)=>setEqBand(i,v));
      renderEQ(); saveSettings();
    });
  });
  body.querySelectorAll('input[data-band]').forEach(inp=>{
    inp.addEventListener('input', ()=>{ setEqBand(+inp.dataset.band,+inp.value); state.settings.eqPreset='custom'; saveSettings(); });
  });
}

function applyTheme() {
  const t0=state.settings.theme;
  if(t0==='light'){
    document.documentElement.style.setProperty('--bg','#fef7ff');
    document.documentElement.style.setProperty('--surface','#fef7ff');
    document.documentElement.style.setProperty('--surface-2','#f3edf7');
    document.documentElement.style.setProperty('--surface-3','#ece6f0');
    document.documentElement.style.setProperty('--surface-4','#e6e0e9');
    document.documentElement.style.setProperty('--on-surface','#1d1b20');
    document.documentElement.style.setProperty('--on-surface-var','#49454f');
    document.documentElement.style.setProperty('--outline','#79747e');
  } else if(t0==='amoled'){
    document.documentElement.style.setProperty('--bg','#000');
    document.documentElement.style.setProperty('--surface','#000');
    document.documentElement.style.setProperty('--surface-2','#0e0e10');
    document.documentElement.style.setProperty('--surface-3','#161618');
    document.documentElement.style.setProperty('--surface-4','#1e1e22');
    document.documentElement.style.setProperty('--on-surface','#fff');
    document.documentElement.style.setProperty('--on-surface-var','#9a9aa0');
    document.documentElement.style.setProperty('--outline','#2a2a2f');
  } else {
    document.documentElement.style.setProperty('--bg','#141218');
    document.documentElement.style.setProperty('--surface','#1d1b20');
    document.documentElement.style.setProperty('--surface-2','#211f26');
    document.documentElement.style.setProperty('--surface-3','#2b2930');
    document.documentElement.style.setProperty('--surface-4','#36343b');
    document.documentElement.style.setProperty('--on-surface','#e6e0e9');
    document.documentElement.style.setProperty('--on-surface-var','#cac4d0');
    document.documentElement.style.setProperty('--outline','#49454f');
  }
}

function loadSettings() {
  try { const s=JSON.parse(localStorage.getItem('lume-settings-v3')||'{}'); Object.assign(state.settings,s); } catch {}
  lang = state.settings.lang || 'ru';
  if(state.settings.accentMode==='preset') applyAccentPreset(state.settings.accentColor);
  applySpeed();
}
function saveSettings() { try { localStorage.setItem('lume-settings-v3', JSON.stringify(state.settings)); } catch {} }

function applyI18n() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(el=>{ el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el=>{ el.placeholder = t(el.dataset.i18nPlaceholder); });
}

let activeTab='home';
function updateNavIndicator(tab=activeTab) {
  const nav=$('#bottomNav'), ind=$('#navIndicator');
  if(!nav || !ind) return;
  const btn=nav.querySelector(`.nav-item[data-tab="${tab}"]`);
  if(!btn) return;
  const nr=nav.getBoundingClientRect(), br=btn.getBoundingClientRect();
  if(!br.width) return;
  ind.style.width=br.width+'px';
  ind.style.transform=`translateX(${br.left - nr.left - 6}px)`;
}
function showPage(tab) {
  activeTab=tab;
  const map={home:'pageHome',library:'pageLibrary',search:'pageSearch',settings:'pageSettings'};
  document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active', p.id===map[tab]));
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.toggle('active', n.dataset.tab===tab));
  if(tab==='home') renderHome();
  if(tab==='library') renderLibrary();
  if(tab==='settings') renderSettings();
  requestAnimationFrame(()=>updateNavIndicator(tab));
}
document.querySelectorAll('.nav-item').forEach(n=>n.addEventListener('click', ()=>showPage(n.dataset.tab)));
window.addEventListener('resize', ()=>updateNavIndicator());
window.addEventListener('orientationchange', ()=>setTimeout(()=>updateNavIndicator(),150));

let fullOpen=false;
function openFullPlayer() {
  const fp=$('#fullPlayer'); if(!fp || fp.classList.contains('open')) return;
  const mini=$('#miniPlayer');
  const fr=fp.getBoundingClientRect();
  const mr=(mini && !mini.classList.contains('hidden')) ? mini.getBoundingClientRect() : { left: fr.left+16, top: fr.bottom-80, width: fr.width-32, height: 64 };
  const dx=mr.left-fr.left, dy=mr.top-fr.top;
  const sx=mr.width/fr.width, sy=mr.height/fr.height;
  fp.classList.add('open');
  fullOpen=true;
  if (fp.animate) {
    const a=fp.animate([
      { transform:`translate(${dx}px,${dy}px) scale(${sx},${sy})`, opacity:0.7, borderRadius:'26px' },
      { transform:'translate(0,0) scale(1,1)', opacity:1, borderRadius:'0px' }
    ],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)',fill:'both'});
    a.onfinish=()=>{ a.cancel(); fp.style.transform=''; fp.style.opacity=''; fp.style.borderRadius=''; };
  }
}
function closeFullPlayer() {
  const fp=$('#fullPlayer'); if(!fp || !fp.classList.contains('open')) return;
  const mini=$('#miniPlayer');
  const fr=fp.getBoundingClientRect();
  const mr=(mini && !mini.classList.contains('hidden')) ? mini.getBoundingClientRect() : { left: fr.left+16, top: fr.bottom-80, width: fr.width-32, height: 64 };
  const dx=mr.left-fr.left, dy=mr.top-fr.top;
  const sx=mr.width/fr.width, sy=mr.height/fr.height;
  const finish=()=>{ fp.classList.remove('open'); fullOpen=false; fp.style.transform=''; fp.style.opacity=''; fp.style.borderRadius=''; };
  if (fp.animate) {
    const a=fp.animate([
      { transform:'translate(0,0) scale(1,1)', opacity:1, borderRadius:'0px' },
      { transform:`translate(${dx}px,${dy}px) scale(${sx},${sy})`, opacity:0.25, borderRadius:'26px' }
    ],{duration:360,easing:'cubic-bezier(.4,0,.2,1)',fill:'both'});
    a.onfinish=()=>{ a.cancel(); finish(); };
  } else finish();
  state.lyricsOn=false;
  $('#fullPlayer')?.classList.remove('lyrics-on');
  $('#lyricsToggle')?.classList.remove('on');
  stopLyricsLoop();
}

$('#homeSettingsBtn')?.addEventListener('click', ()=>showPage('settings'));
$('#settingsBack')?.addEventListener('click', ()=>showPage('home'));
$('#libSearchBtn')?.addEventListener('click', ()=>{ showPage('search'); setTimeout(()=>$('#searchInput')?.focus(),100); });
$('#searchGo')?.addEventListener('click', doSearch);
$('#searchInput')?.addEventListener('keydown', e=>{ if(e.key==='Enter'){ e.preventDefault(); doSearch(); } });

$('#shuffleAllBtn')?.addEventListener('click', ()=>{
  if(!state.library.length) return;
  state.queue=state.library; state.shuffle=true;
  $('#shuffleBtn')?.classList.add('on');
  playIndex(Math.floor(Math.random()*state.library.length));
});
$('#homeEqBtn')?.addEventListener('click', openEq);

$('#miniPlayer')?.addEventListener('click', e=>{ if(e.target.closest('button')) return; openFullPlayer(); });
$('#closeFull')?.addEventListener('click', closeFullPlayer);
$('#miniPlay')?.addEventListener('click', e=>{ e.stopPropagation(); togglePlay(); });
$('#miniNext')?.addEventListener('click', e=>{ e.stopPropagation(); nextTrack(false); });
$('#playBtn')?.addEventListener('click', togglePlay);
$('#nextBtn')?.addEventListener('click', ()=>nextTrack(false));
$('#prevBtn')?.addEventListener('click', prevTrack);
$('#shuffleBtn')?.addEventListener('click', e=>{ state.shuffle=!state.shuffle; e.currentTarget.classList.toggle('on', state.shuffle); });
$('#repeatBtn')?.addEventListener('click', ()=>{ state.repeat=(state.repeat+1)%3; updateRepeatUI(); });
$('#lyricsToggle')?.addEventListener('click', e=>{
  state.lyricsOn=!state.lyricsOn;
  $('#fullPlayer')?.classList.toggle('lyrics-on', state.lyricsOn);
  e.currentTarget.classList.toggle('on', state.lyricsOn);
  if(state.lyricsOn && state.index>=0) loadLyrics(state.queue[state.index]);
  else stopLyricsLoop();
});
$('#closeLyrics')?.addEventListener('click', ()=>{
  state.lyricsOn=false;
  $('#fullPlayer')?.classList.remove('lyrics-on');
  $('#lyricsToggle')?.classList.remove('on');
  stopLyricsLoop();
});
$('#playerMoreBtn')?.addEventListener('click', openPlayerMenu);
$('#closePlayerMenu')?.addEventListener('click', closePlayerMenu);
$('#closeEq')?.addEventListener('click', closeEq);
$('#sheetBackdrop')?.addEventListener('click', ()=>{
  const eq=$('#eqSheet'), pm=$('#playerMenuSheet');
  if(eq && !eq.classList.contains('hidden')) closeEq();
  if(pm && !pm.classList.contains('hidden')) closePlayerMenu();
});

function adjustLyricsOffset(delta) {
  const tr=state.queue[state.index]; if(!tr) return;
  tr.lyricsOffset = Math.max(-10, Math.min(10, (tr.lyricsOffset||0) + delta));
  const p={...tr}; delete p.blob; delete p.url;
  dbPut(p).catch(()=>{});
}
$('#lyricsOffsetMinus')?.addEventListener('click', ()=>adjustLyricsOffset(-0.5));
$('#lyricsOffsetPlus')?.addEventListener('click', ()=>adjustLyricsOffset(0.5));
$('#lyricsOffsetReset')?.addEventListener('click', ()=>{ const tr=state.queue[state.index]; if(tr){ tr.lyricsOffset=0; const p={...tr}; delete p.blob; delete p.url; dbPut(p).catch(()=>{}); } });

async function migrateDB() {
  try {
    const old=await openDB('lume-music');
    const tx=old.transaction('tracks','readonly');
    const os=tx.objectStore('tracks');
    const rows=await new Promise(r=>{ const q=os.getAll(); q.onsuccess=()=>r(q.result||[]); q.onerror=()=>r([]); });
    if(!rows.length) return;
    for(const row of rows) await dbPut(row);
  } catch {}
}

function roundRect(ctx,x,y,w,h,r){
  ctx.beginPath();
  ctx.moveTo(x+r,y);
  ctx.arcTo(x+w,y,x+w,y+h,r);
  ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r);
  ctx.arcTo(x,y,x+w,y,r);
  ctx.closePath();
}
function setupIcons() {
  try {
    const off=document.createElement('canvas'); off.width=off.height=512;
    const x=off.getContext('2d');
    x.fillStyle='#1a0b2e'; roundRect(x,0,0,512,512,116); x.fill();
    const g=x.createLinearGradient(0,0,512,512);
    g.addColorStop(0,'#7b4dff'); g.addColorStop(1,'#c58bff');
    x.fillStyle=g;
    x.fill(new Path2D('M156 118c0-30 32-48 58-33l216 125c26 15 26 49 0 64L214 399c-26 15-58-3-58-33V118z'));
    x.fillStyle='#f6efff';
    x.fill(new Path2D('M320 130c10 80 30 100 110 110-80 10-100 30-110 110-10-80-30-100-110-110 80-10 100-30 110-110z'));
    const c=document.createElement('canvas'); c.width=c.height=180;
    c.getContext('2d').drawImage(off,0,0,180,180);
    const dataUrl=c.toDataURL('image/png');
    document.querySelectorAll('link[rel="apple-touch-icon"]').forEach(l=>l.href=dataUrl);
    const fav=document.querySelector('link[rel="icon"]'); if(fav) fav.href=dataUrl;
  } catch {}
}

(async () => {
  loadSettings();
  applyI18n();
  applyTheme();
  setupIcons();
  updateRepeatUI();
  updatePlayUI();
  try {
    db=await openDB('m9xvii-music');
    await migrateDB();
    const rows=await dbAll();
    for(const row of rows){
      if(row.data){
        const blob=new Blob([row.data],{type:row.mime||'audio/mpeg'});
        row.blob=new File([blob], row.fileName||'track', {type:row.mime||'audio/mpeg'});
        row.url=URL.createObjectURL(blob);
      } else if(row.blob){
        row.url=URL.createObjectURL(row.blob);
      }
      if(!row.addedAt) row.addedAt=0;
      state.library.push(row);
    }
    state.library.sort((a,b)=>(b.addedAt||0)-(a.addedAt||0));
    renderAll();
  } catch(e){ renderAll(); }
  requestAnimationFrame(()=>updateNavIndicator(activeTab));
  if('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
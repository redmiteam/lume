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

const state = {
  library: [], queue: [], index: -1,
  playing: false, shuffle: false, repeat: 0,
  lyricsOn: false, seeking: false, touchStartY: 0,
  lyrics: null,
  settings: {
    theme: 'dark', accentMode: 'preset', accentColor: '#d0bcff',
    crossfade: 0, speed: 1, pitchWithSpeed: true, eqPreset: 'flat',
    eqBands: [0,0,0,0,0,0,0], lyricsSize: 'medium',
    scClientId: ''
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
const withTimeout = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r(null), ms))]);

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

async function fetchBlob(src) {
  try {
    const r = await fetch(src, { mode: 'cors' });
    if (r.ok) return await r.blob();
  } catch {}
  const proxies = [
    'https://api.codetabs.com/v1/proxy?quest=' + encodeURIComponent(src),
    'https://corsproxy.io/?url=' + encodeURIComponent(src),
    'https://api.allorigins.win/raw?url=' + encodeURIComponent(src)
  ];
  for (const p of proxies) {
    try {
      const r = await fetch(p);
      if (r.ok) return await r.blob();
    } catch {}
  }
  return null;
}

async function colorFrom(src) {
  if (!src) return null;
  try {
    const blob = await fetchBlob(src);
    if (!blob) return null;
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.src = url;
    await img.decode();
    const c = document.createElement('canvas'); c.width = c.height = 24;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0, 24, 24);
    const d = x.getImageData(0, 0, 24, 24).data;
    let R = 0, G = 0, B = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) { R += d[i]; G += d[i + 1]; B += d[i + 2]; n++; }
    R /= n * 255; G /= n * 255; B /= n * 255;
    const mx = Math.max(R, G, B), mn = Math.min(R, G, B);
    let h = 0, s = 0, l = (mx + mn) / 2;
    if (mx !== mn) {
      const d0 = mx - mn;
      s = l > .5 ? d0 / (2 - mx - mn) : d0 / (mx + mn);
      if (mx === R) h = ((G - B) / d0) % 6;
      else if (mx === G) h = (B - R) / d0 + 2;
      else h = (R - G) / d0 + 4;
      h = (h * 60 + 360) % 360;
    }
    s = Math.min(1, Math.max(.5, s));
    l = Math.min(.62, Math.max(.46, l));
    URL.revokeObjectURL(url);
    return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
  } catch { return null; }
}

function applyAccentFromColor(c) {
  if (!c) return;
  document.documentElement.style.setProperty('--primary', `hsl(${c.h},${c.s}%,${c.l}%)`);
  document.documentElement.style.setProperty('--primary-container', `hsl(${c.h},${Math.round(c.s * .55)}%,${Math.round(c.l * .42)}%)`);
  document.documentElement.style.setProperty('--on-primary', `hsl(${c.h},${Math.round(c.s * .6)}%,${Math.round(c.l * .22)}%)`);
  document.documentElement.style.setProperty('--on-primary-container', `hsl(${c.h},${Math.round(c.s * .7)}%,${Math.round(Math.min(92, c.l + 30))}%)`);
  const fb = $('#fullBg'); if (fb) fb.style.background = `hsl(${c.h},${c.s}%,${c.l}%)`;
}
function applyAccentPreset(hex) {
  document.documentElement.style.setProperty('--primary', hex);
  document.documentElement.style.setProperty('--primary-container', '#4f378b');
  document.documentElement.style.setProperty('--on-primary', '#381e72');
  document.documentElement.style.setProperty('--on-primary-container', '#eaddff');
  const fb = $('#fullBg'); if (fb) fb.style.background = hex;
}
const hashColor = (str) => {
  let h = 0;
  for (let i = 0; i < (str || '').length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return { h: h % 360, s: 70, l: 60 };
};

let audioCtx, srcA, srcB, gainA, gainB, eqFilters = [], masterGain;
let audioReady = false;

function ensureAudioGraph() {
  if (audioReady) return;
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    srcA = audioCtx.createMediaElementSource(audioA);
    srcB = audioCtx.createMediaElementSource(audioB);
    gainA = audioCtx.createGain(); gainB = audioCtx.createGain();
    gainA.gain.value = 1; gainB.gain.value = 1;
    srcA.connect(gainA); srcB.connect(gainB);
    const freqs = [60, 170, 310, 600, 1000, 3000, 12000];
    const mix = audioCtx.createGain();
    gainA.connect(mix); gainB.connect(mix);
    let node = mix;
    eqFilters = freqs.map((f, i) => {
      const bq = audioCtx.createBiquadFilter();
      bq.type = i === 0 ? 'lowshelf' : i === freqs.length - 1 ? 'highshelf' : 'peaking';
      bq.frequency.value = f; bq.Q.value = 1;
      bq.gain.value = state.settings.eqBands[i] || 0;
      node.connect(bq); node = bq; return bq;
    });
    masterGain = audioCtx.createGain(); masterGain.gain.value = 1;
    node.connect(masterGain);
    masterGain.connect(audioCtx.destination);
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

function switchTrack(track) {
  if (!track) return;
  const old = activeAudio;

  if (track.online) {
    try { old.pause(); } catch {}
    onlineAudio.src = track.url;
    onlineAudio.volume = 1;
    activeAudio = onlineAudio;
    applySpeed();
    onlineAudio.play().catch(() => {});
    state.playing = true;
    return;
  }

  ensureAudioGraph();
  const cf = state.settings.crossfade || 0;
  const oldLocal = activeLocal;
  const next = inactiveLocal;
  next.src = track.url;
  next.volume = 1;
  applySpeed();

  if (audioReady) {
    const oldGain = oldLocal === audioA ? gainA : gainB;
    const newGain = next === audioA ? gainA : gainB;
    newGain.gain.cancelScheduledValues(audioCtx.currentTime);
    oldGain.gain.cancelScheduledValues(audioCtx.currentTime);
    if (cf > 0 && old === oldLocal && !old.paused) {
      newGain.gain.setValueAtTime(0, audioCtx.currentTime);
      newGain.gain.linearRampToValueAtTime(1, audioCtx.currentTime + cf);
      oldGain.gain.setValueAtTime(1, audioCtx.currentTime);
      oldGain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + cf);
      setTimeout(() => { try { old.pause(); } catch {} }, cf * 1000 + 60);
    } else {
      newGain.gain.value = 1;
      oldGain.gain.value = 1;
      try { old.pause(); } catch {}
    }
  } else { try { old.pause(); } catch {} }

  activeLocal = next;
  inactiveLocal = oldLocal;
  activeAudio = next;
  next.play().catch(() => {});
  state.playing = true;
  applySpeed();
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
    for (const m of tags) {
      const t = parseInt(m[1], 10) * 60 + parseFloat(m[2]) + offset;
      out.push({ t, text });
    }
  }
  return out.sort((a, b) => a.t - b.t);
};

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
    let done = false;
    let t = null;
    const finish = (val) => {
      if (done) return;
      done = true;
      if (t) clearTimeout(t);
      try { delete window[cb]; } catch {}
      s.remove();
      resolve(val);
    };
    t = setTimeout(() => finish(null), timeout);
    window[cb] = (data) => finish(data);
    s.onerror = () => finish(null);
    s.src = url + (url.includes('?') ? '&' : '?') + 'callback=' + cb;
    document.body.appendChild(s);
  });
}

async function itunesSearch(q) {
  const data = await jsonp(`https://itunes.apple.com/search?term=${encodeURIComponent(q)}&media=music&entity=song&limit=12`);
  return data?.results || [];
}

async function deezerSearch(q) {
  const data = await fetchJSONProxy(`https://api.deezer.com/search?q=${encodeURIComponent(q)}&limit=10`);
  return data?.data || [];
}

async function lyricsLRCLIB(track) {
  const p = new URLSearchParams({ track_name: track.name, artist_name: track.artists || '' });
  if (track.album) p.set('album_name', track.album);
  const arr = await fetchJSONProxy('https://lrclib.net/api/search?' + p);
  if (!Array.isArray(arr) || !arr.length) return null;
  const best = arr.find(x => x.syncedLyrics) || arr.find(x => x.plainLyrics) || arr[0];
  if (best.syncedLyrics) return { synced: true, lines: parseLRC(best.syncedLyrics), provider: 'LRCLIB' };
  if (best.plainLyrics) return { synced: false, lines: best.plainLyrics.split('\n').map(text => ({ t: null, text })), provider: 'LRCLIB' };
  return null;
}
async function lyricsOVH(track) {
  const data = await fetchJSONProxy(`https://api.lyrics.ovh/v1/${encodeURIComponent(track.artists || '')}/${encodeURIComponent(track.name)}`);
  if (data?.lyrics) return { synced: false, lines: data.lyrics.split('\n').map(text => ({ t: null, text })), provider: 'lyrics.ovh' };
  return null;
}

async function loadLyrics(track) {
  state.lyrics = null;
  renderLyrics('Загрузка...');
  const chain = [lyricsLRCLIB, lyricsOVH];
  for (const fn of chain) {
    try {
      const res = await fn(track);
      if (res) { state.lyrics = res; renderLyrics(); applyLyricsSize(); return; }
    } catch {}
  }
  renderLyrics('Текст не найден');
}

function renderLyrics(msg) {
  const el = $('#lyricsContent');
  if (!el) return;
  if (msg) { el.innerHTML = `<div class="lyric-empty">${esc(msg)}</div>`; return; }
  if (!state.lyrics || !state.lyrics.lines?.length) {
    el.innerHTML = `<div class="lyric-empty">Текст не найден<br><button class="lyric-retry" id="retryLyrics">Повторить</button></div>`;
    const rb = $('#retryLyrics');
    if (rb) rb.addEventListener('click', () => { if (state.index >= 0) loadLyrics(state.queue[state.index]); });
    return;
  }
  el.innerHTML = state.lyrics.lines.map((l, i) => `<div class="lyric-line" data-i="${i}" data-t="${l.t ?? ''}">${esc(l.text)}</div>`).join('') +
    (state.lyrics.provider ? `<div style="text-align:center;color:var(--on-surface-var);font-size:11px;margin-top:16px">${esc(state.lyrics.provider)}</div>` : '');
  el.querySelectorAll('.lyric-line').forEach(node => {
    node.addEventListener('click', () => {
      const t = parseFloat(node.dataset.t);
      if (!isNaN(t) && activeAudio.duration) {
        activeAudio.currentTime = t;
        syncLyrics();
      }
    });
  });
}

function syncLyrics() {
  if (!state.lyrics?.synced) return;
  const lines = state.lyrics.lines, t = activeAudio.currentTime;
  let idx = -1;
  for (let i = 0; i < lines.length; i++) { if (lines[i].t <= t) idx = i; else break; }
  const els = $('#lyricsContent')?.querySelectorAll('.lyric-line') || [];
  els.forEach((el, i) => {
    const wasActive = el.classList.contains('active');
    const nowActive = i === idx;
    if (nowActive && !wasActive) {
      el.classList.add('active');
      el.style.animation = 'none';
      void el.offsetWidth;
      el.style.animation = '';
    } else if (!nowActive && wasActive) {
      el.classList.remove('active');
    }
  });
  if (idx >= 0 && els[idx]) els[idx].scrollIntoView({ block: 'center', behavior: 'smooth' });
}

function trackQuality(t) {
  if (t.online) return t.source || 'Stream';
  const name = t.blob?.name || '';
  const ext = name.split('.').pop().toUpperCase();
  if (['FLAC','WAV','ALAC','AIFF'].includes(ext)) return 'Lossless';
  return ext || 'Audio';
}
function monthLabel(ts) {
  if (!ts) return 'Ранее';
  try { return new Intl.DateTimeFormat('ru-RU', { month: 'long', year: 'numeric' }).format(new Date(ts)); } catch { return 'Ранее'; }
}
function greetingText() {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return 'Доброе утро';
  if (h >= 12 && h < 17) return 'Добрый день';
  if (h >= 17 && h < 22) return 'Добрый вечер';
  return 'Доброй ночи';
}

function playFromLibrary(i) { state.queue = state.library; playIndex(i); }

function renderHome() {
  const g = $('#greeting'); if (g) g.textContent = greetingText();
  const qg = $('#quickGrid'), rec = $('#recentList');
  if (!qg || !rec) return;
  if (!state.library.length) {
    qg.innerHTML = `<div class="empty-mini">Добавь треки в «Медиатека» или найди в «Поиск»</div>`;
    rec.innerHTML = '';
    return;
  }
  qg.innerHTML = state.library.slice(0, 6).map((t, i) => `
    <div class="quick-item" data-i="${i}">
      <div class="quick-cover" style="background:${t.color || '#333'}">${t.cover ? `<img src="${t.cover}">` : esc((t.name || '?')[0].toUpperCase())}</div>
      <div class="quick-name">${esc(t.name)}</div>
    </div>`).join('');
  qg.querySelectorAll('.quick-item').forEach(el => el.addEventListener('click', () => playFromLibrary(+el.dataset.i)));
  rec.innerHTML = state.library.slice(0, 5).map((t, i) => `
    <div class="recent-item" data-i="${i}">
      <div class="recent-cover" style="background:${t.color || '#333'}">${t.cover ? `<img src="${t.cover}">` : esc((t.name || '?')[0].toUpperCase())}</div>
      <div class="recent-info"><div class="recent-name">${esc(t.name)}</div><div class="recent-artist">${esc(t.artists || '—')}</div></div>
    </div>`).join('');
  rec.querySelectorAll('.recent-item').forEach(el => el.addEventListener('click', () => playFromLibrary(+el.dataset.i)));
}

function renderLibrary() {
  const el = $('#libraryList');
  if (!el) return;
  if (!state.library.length) {
    el.innerHTML = `<div class="empty-mini" style="margin-top:20px">Пока пусто. Нажми иконку папки справа вверху, чтобы импортировать треки, или найди в «Поиск».</div>`;
    return;
  }
  const groups = []; let curKey = null, cur = null;
  state.library.forEach((t, i) => {
    const key = t.addedAt ? monthLabel(t.addedAt) : 'Ранее';
    if (key !== curKey) { cur = { title: key, items: [] }; groups.push(cur); curKey = key; }
    cur.items.push({ t, i });
  });
  el.innerHTML = groups.map(g => `
    <div class="group-title">${esc(g.title)}</div>
    ${g.items.map(({ t, i }) => `
      <div class="lib-row" data-i="${i}">
        <div class="lib-cover" style="background:${t.color || '#333'}">${t.cover ? `<img src="${t.cover}">` : esc((t.name || '?')[0].toUpperCase())}</div>
        <div class="lib-info">
          <div class="lib-name">${esc(t.name)}</div>
          <div class="lib-sub">${esc(t.artists || '—')} · ${esc(trackQuality(t))}</div>
        </div>
        <button class="lib-play">${IC.play}</button>
      </div>`).join('')}
  `).join('');
  el.querySelectorAll('.lib-row').forEach(row => {
    const i = +row.dataset.i;
    row.addEventListener('click', () => playFromLibrary(i));
    row.querySelector('.lib-play').addEventListener('click', (e) => { e.stopPropagation(); playFromLibrary(i); });
  });
}

function renderAll() { renderHome(); renderLibrary(); }

function updatePlayUI() {
  const mp = $('#miniPlay'), pb = $('#playBtn'), fp = $('#fullPlayer');
  if (mp) mp.innerHTML = state.playing ? IC.pause : IC.play;
  if (pb) pb.innerHTML = state.playing ? IC.pause : IC.play;
  if (fp) fp.classList.toggle('paused', !state.playing);
}
function updateRepeatUI() {
  const rb = $('#repeatBtn');
  if (!rb) return;
  rb.innerHTML = state.repeat === 2 ? IC.repeatOne : IC.repeat;
  rb.classList.toggle('on', state.repeat > 0);
}

function updateNowPlaying() {
  const t = state.queue[state.index]; if (!t) return;
  const mp = $('#miniPlayer'); if (mp) mp.classList.remove('hidden');
  const cover = t.cover || '';
  const set = (id, prop, val) => { const el = $(id); if (el) el[prop] = val; };
  const mc = $('#miniCover');
  if (mc) { if (cover) mc.src = cover; else mc.removeAttribute('src'); mc.style.background = t.color || '#333'; }
  set('#miniTitle', 'textContent', t.name);
  set('#miniArtist', 'textContent', t.artists || '—');
  const fc = $('#fullCover');
  if (fc) { if (cover) fc.src = cover; else fc.removeAttribute('src'); fc.style.background = t.color || '#333'; }
  set('#fullTitle', 'textContent', t.name);
  set('#fullArtist', 'textContent', t.artists || '—');
  const fbb = $('#fullBgBlur'); if (fbb) fbb.style.backgroundImage = cover ? `url(${cover})` : 'none';
  updatePlayUI();
}

function playIndex(i) {
  const t = state.queue[i]; if (!t) return;
  state.index = i;
  switchTrack(t);
  if (state.settings.accentMode === 'auto') {
    if (t.color) applyAccentFromColor(t.color);
    else applyAccentFromColor(hashColor(t.name + (t.artists || '')));
  } else applyAccentPreset(state.settings.accentColor);
  updateNowPlaying();
  renderLibrary();
  renderHome();
  loadLyrics(t);
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  applySpeed();
}

function togglePlay() {
  if (state.index < 0) return;
  if (activeAudio === audioA || activeAudio === audioB) ensureAudioGraph();
  if (activeAudio.paused) { activeAudio.play().catch(() => {}); state.playing = true; }
  else { activeAudio.pause(); state.playing = false; }
  updateNowPlaying();
  applySpeed();
}

function nextTrack(auto) {
  if (!state.queue.length) return;
  if (state.repeat === 2 && auto) { playIndex(state.index); return; }
  if (state.shuffle) {
    let i; do { i = Math.floor(Math.random() * state.queue.length); } while (state.queue.length > 1 && i === state.index);
    playIndex(i); return;
  }
  let i = state.index + 1;
  if (i >= state.queue.length) {
    if (state.repeat === 1) i = 0;
    else { activeAudio.pause(); state.playing = false; updateNowPlaying(); return; }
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
  const f = $('#seekFill'), th = $('#seekThumb');
  if (f) f.style.width = (p * 100) + '%';
  if (th) th.style.left = (p * 100) + '%';
}
function seekFromEvent(e) {
  if (!seekBar) return;
  const r = seekBar.getBoundingClientRect();
  const x = (e.clientX ?? (e.touches && e.touches[0] ? e.touches[0].clientX : 0)) - r.left;
  const p = Math.max(0, Math.min(1, x / r.width));
  if (activeAudio.duration) activeAudio.currentTime = p * activeAudio.duration;
  updateSeek(p);
}
if (seekBar) {
  seekBar.addEventListener('pointerdown', e => { state.seeking = true; seekBar.setPointerCapture(e.pointerId); seekFromEvent(e); });
  seekBar.addEventListener('pointermove', e => { if (state.seeking) seekFromEvent(e); });
  seekBar.addEventListener('pointerup', () => { state.seeking = false; });
  seekBar.addEventListener('pointercancel', () => { state.seeking = false; });
}

function attachAudio(a) {
  a.addEventListener('play', () => { if (a === activeAudio) { state.playing = true; updateNowPlaying(); applySpeed(); } });
  a.addEventListener('pause', () => { if (a === activeAudio) { state.playing = false; updateNowPlaying(); } });
  a.addEventListener('ended', () => { if (a === activeAudio) nextTrack(true); });
  a.addEventListener('loadedmetadata', () => {
    if (a !== activeAudio) return;
    const t = state.queue[state.index];
    if (t && !t.online && isFinite(a.duration) && Math.abs((t.duration || 0) - a.duration) > 0.5) {
      t.duration = a.duration;
      dbPut(t).catch(() => {});
      renderLibrary(); renderHome();
    }
    const dt = $('#durTime'); if (dt) dt.textContent = fmt(a.duration);
  });
  a.addEventListener('timeupdate', () => {
    if (a !== activeAudio) return;
    if (!state.seeking && a.duration) {
      updateSeek(a.currentTime / a.duration);
      const ct = $('#curTime'); if (ct) ct.textContent = fmt(a.currentTime);
    }
    syncLyrics();
  });
}
[audioA, audioB, onlineAudio].forEach(attachAudio);

$('#fileInput')?.addEventListener('change', async (e) => {
  const files = Array.from(e.target.files || []).filter(f => (f.type && f.type.startsWith('audio/')) || /\.(mp3|m4a|mp4|aac|wav|flac|ogg|oga|opus|weba|webm)$/i.test(f.name));
  if (!files.length) { e.target.value = ''; return; }
  for (const file of files) {
    const parsed = parseName(file.name);
    const tags = await readTags(file);
    let name = parsed.name, artists = parsed.artists, album = '', cover = null;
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
    if (!color) color = hashColor(name + (artists || ''));
    const id = uid();
    const url = URL.createObjectURL(file);
    const dur = await probeDuration(url);
    const addedAt = Date.now();
    const track = { id, name, artists, album, cover, color, duration: dur, blob: file, url, addedAt };
    state.library.push(track);
    await dbPut(track);
    if (!cover) enrichCover(track);
  }
  state.library.sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0));
  e.target.value = '';
  renderAll();
});

async function enrichCover(track) {
  const q = `${track.name} ${track.artists || ''}`.trim();
  let cover = null;
  const it = await withTimeout(itunesSearch(q), 6000);
  if (it?.[0]?.artworkUrl100) cover = it[0].artworkUrl100.replace('100x100bb', '600x600bb');
  if (!cover) {
    const dz = await withTimeout(deezerSearch(q), 7000);
    if (dz?.[0]?.album?.cover_xl) cover = dz[0].album.cover_xl;
  }
  if (cover) {
    track.cover = cover;
    track.color = await colorFrom(cover) || hashColor(track.name);
    await dbPut(track);
    renderAll();
    if (state.queue[state.index]?.id === track.id) updateNowPlaying();
  }
}

async function getSoundCloudClientId() {
  const saved = (state.settings.scClientId || '').trim();
  if (saved) return saved;
  const cached = localStorage.getItem('sc_client_id');
  if (cached) return cached;
  const fallbacks = ['a3e059563d7fd3372b50484219fe24c', 'iZIs9mchVcX5lhVRyQGGH76t5KbyqYkQ'];
  for (const id of fallbacks) {
    const test = await withTimeout(fetchJSONProxy(`https://api-v2.soundcloud.com/search/tracks?q=test&client_id=${id}&limit=1`), 3500);
    if (test && Array.isArray(test.collection)) {
      localStorage.setItem('sc_client_id', id);
      return id;
    }
  }
  return null;
}

async function searchSoundCloud(q) {
  try {
    const cid = await getSoundCloudClientId();
    if (!cid) return [];
    const url = `https://api-v2.soundcloud.com/search/tracks?q=${encodeURIComponent(q)}&client_id=${cid}&limit=10`;
    const data = await fetchJSONProxy(url);
    if (!data?.collection) return [];
    return data.collection.map(t => ({
      name: t.title,
      artists: t.user?.username || '',
      album: '',
      duration: Math.round((t.duration || 0) / 1000),
      cover: t.artwork_url ? t.artwork_url.replace('-large', '-t500x500') : null,
      url: null,
      scId: t.id,
      source: 'SoundCloud'
    }));
  } catch { return []; }
}

async function scStream(id) {
  try {
    const cid = await getSoundCloudClientId();
    if (!cid) return null;
    const trackData = await withTimeout(fetchJSONProxy(`https://api-v2.soundcloud.com/tracks/${id}?client_id=${cid}`), 6000);
    const transcodings = trackData?.media?.transcodings || [];
    const prog = transcodings.find(t => t.format?.protocol === 'progressive') || transcodings[0];
    if (!prog) return null;
    const streamData = await withTimeout(fetchJSONProxy(prog.url + '?client_id=' + cid), 6000);
    const direct = streamData?.url;
    if (!direct) return null;
    return 'https://api.allorigins.win/raw?url=' + encodeURIComponent(direct);
  } catch { return null; }
}

async function playOnlineItem(x, btn) {
  let url = x.url;
  if (!url && x.scId) {
    if (btn) btn.textContent = '...';
    url = await scStream(x.scId);
    if (btn) btn.textContent = '+';
  }
  if (!url) return false;
  const cover = x.cover || null;
  const color = cover ? await colorFrom(cover) : hashColor(x.name);
  const track = {
    id: uid(), name: x.name, artists: x.artists, album: x.album,
    duration: x.duration, cover, color, url, online: true,
    source: x.source, addedAt: Date.now()
  };
  state.queue = [track];
  playIndex(0);
  return true;
}

async function addOnlineItem(x, btn) {
  btn.textContent = '...';
  let url = x.url;
  if (!url && x.scId) {
    const scUrl = await scStream(x.scId);
    if (scUrl) { url = scUrl; x.source = 'SoundCloud'; }
  }
  if (!url) { btn.textContent = '×'; return; }
  const cover = x.cover || null;
  const color = cover ? await colorFrom(cover) : hashColor(x.name);
  const track = {
    id: uid(), name: x.name, artists: x.artists, album: x.album,
    duration: x.duration, cover, color, url, online: true,
    source: x.source, addedAt: Date.now()
  };
  state.library.push(track);
  await dbPut(track);
  state.library.sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0));
  renderAll();
  btn.textContent = '✓';
}

async function doSearch() {
  const inp = $('#searchInput'); const el = $('#searchResults');
  if (!inp || !el) return;
  const q = inp.value.trim();
  if (!q) return;
  el.innerHTML = `<div class="empty-mini">Поиск...</div>`;
  const [itRes, dzRes, scRes] = await Promise.all([
    withTimeout(itunesSearch(q), 7000),
    withTimeout(deezerSearch(q), 8000),
    withTimeout(searchSoundCloud(q), 4500)
  ]);
  const items = [];
  (itRes || []).forEach(r => {
    if (r.previewUrl && r.trackName) items.push({
      name: r.trackName, artists: r.artistName, album: r.collectionName, duration: 30,
      cover: r.artworkUrl100?.replace('100x100bb', '600x600bb'),
      url: r.previewUrl, source: 'iTunes'
    });
  });
  (dzRes || []).forEach(r => {
    if (r.preview && r.title) items.push({
      name: r.title, artists: r.artist?.name || '', album: r.album?.title || '', duration: 30,
      cover: r.album?.cover_xl, url: r.preview, source: 'Deezer'
    });
  });
  (scRes || []).forEach(x => items.push(x));
  const seen = new Set();
  const unique = items.filter(x => { const k = (x.name + '|' + x.artists).toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
  if (!unique.length) { el.innerHTML = `<div class="empty-mini">Ничего не найдено</div>`; return; }
  el.innerHTML = unique.map((x, i) => `
    <div class="search-item" data-i="${i}">
      <div class="search-item-cover">${x.cover ? `<img src="${x.cover}" alt="">` : ''}</div>
      <div class="search-item-info">
        <div class="search-item-name">${esc(x.name)}</div>
        <div class="search-item-artist">${esc(x.artists)} · ${esc(x.source)}</div>
      </div>
      <button class="search-add" data-add="${i}">+</button>
    </div>`).join('');
  el.querySelectorAll('.search-item').forEach(item => {
    item.addEventListener('click', async (e) => {
      if (e.target.closest('.search-add')) return;
      const x = unique[+item.dataset.i];
      item.classList.add('loading');
      await playOnlineItem(x, null);
      item.classList.remove('loading');
    });
  });
  el.querySelectorAll('.search-add').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      await addOnlineItem(unique[+btn.dataset.add], btn);
    });
  });
}

function renderSettings() {
  const s = state.settings;
  const el = $('#settingsContent'); if (!el) return;
  el.innerHTML = `
    <div class="settings-group">
      <div class="group-title">Внешний вид</div>
      <div class="card">
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">Тема</div><div class="setting-sub">Тёмная / светлая / AMOLED</div></div>
          <div class="seg" id="segTheme"><button data-v="dark" class="${s.theme==='dark'?'on':''}">Dark</button><button data-v="light" class="${s.theme==='light'?'on':''}">Light</button><button data-v="amoled" class="${s.theme==='amoled'?'on':''}">AMOLED</button></div>
        </div>
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">Акцент</div><div class="setting-sub">Из обложки или свой цвет</div></div>
          <div class="seg" id="segAccent"><button data-v="auto" class="${s.accentMode==='auto'?'on':''}">Auto</button><button data-v="preset" class="${s.accentMode==='preset'?'on':''}">Preset</button></div>
        </div>
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">Цвет акцента</div><div class="setting-sub">Если выбран Preset</div></div>
          <input type="color" id="accentColor" value="${s.accentColor}" style="width:44px;height:34px;border:0;background:none;padding:0">
        </div>
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">Размер текста</div></div>
          <div class="seg" id="segLyrics"><button data-v="small" class="${s.lyricsSize==='small'?'on':''}">S</button><button data-v="medium" class="${s.lyricsSize==='medium'?'on':''}">M</button><button data-v="large" class="${s.lyricsSize==='large'?'on':''}">L</button></div>
        </div>
      </div>
    </div>
    <div class="settings-group">
      <div class="group-title">Воспроизведение</div>
      <div class="card">
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">Кроссфейд</div><div class="setting-sub"><span id="cfVal">${s.crossfade}</span> сек</div></div>
          <input type="range" min="0" max="12" step="1" value="${s.crossfade}" id="setCrossfade" class="range">
        </div>
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">Скорость</div><div class="setting-sub"><span id="speedVal">${s.speed}</span>×</div></div>
          <input type="range" min="0.5" max="2" step="0.05" value="${s.speed}" id="setSpeed" class="range">
        </div>
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">Питч следует за скоростью</div><div class="setting-sub">Как на виниле, без артефактов</div></div>
          <div class="switch ${s.pitchWithSpeed?'on':''}" id="setPitch"></div>
        </div>
        <div class="setting-row clickable" id="openEqRow">
          <div class="setting-text"><div class="setting-label">Эквалайзер</div><div class="setting-sub">7 полос, пресеты</div></div>
          <svg class="ic chev" viewBox="0 0 24 24"><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>
        </div>
      </div>
    </div>
    <div class="settings-group">
      <div class="group-title">Медиатека</div>
      <div class="card">
        <label for="fileInput" class="setting-row clickable">
          <div class="setting-text"><div class="setting-label">Импорт треков</div><div class="setting-sub">Из Файлов</div></div>
          <svg class="ic chev" viewBox="0 0 24 24"><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>
        </label>
        <div class="setting-row clickable" id="clearLibRow">
          <div class="setting-text"><div class="setting-label">Очистить медиатеку</div><div class="setting-sub">Удалить все треки</div></div>
          <svg class="ic chev" viewBox="0 0 24 24"><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>
        </div>
      </div>
    </div>
    <div class="settings-group">
      <div class="group-title">SoundCloud</div>
      <div class="card">
        <div class="setting-row">
          <div class="setting-text"><div class="setting-label">Client ID</div><div class="setting-sub">Свой ID, если стандартный не работает</div></div>
          <input id="scIdInput" class="search-input" style="width:180px;height:40px;font-size:13px" value="${esc(s.scClientId || '')}" placeholder="необязательно">
        </div>
      </div>
    </div>
    <div class="about">lume · Material You 3</div>
  `;
  $('#segTheme')?.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; s.theme = b.dataset.v; applyTheme(); saveSettings(); renderSettings(); });
  $('#segAccent')?.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; s.accentMode = b.dataset.v; if (s.accentMode === 'preset') applyAccentPreset(s.accentColor); saveSettings(); renderSettings(); });
  $('#accentColor')?.addEventListener('input', e => { s.accentColor = e.target.value; if (s.accentMode === 'preset') applyAccentPreset(s.accentColor); saveSettings(); });
  $('#segLyrics')?.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; s.lyricsSize = b.dataset.v; applyLyricsSize(); saveSettings(); renderSettings(); });
  $('#setCrossfade')?.addEventListener('input', e => { s.crossfade = +e.target.value; const v = $('#cfVal'); if (v) v.textContent = s.crossfade; saveSettings(); });
  $('#setSpeed')?.addEventListener('input', e => { s.speed = +e.target.value; const v = $('#speedVal'); if (v) v.textContent = s.speed; applySpeed(); saveSettings(); });
  $('#setPitch')?.addEventListener('click', e => { s.pitchWithSpeed = !s.pitchWithSpeed; e.currentTarget.classList.toggle('on', s.pitchWithSpeed); applySpeed(); saveSettings(); });
  $('#openEqRow')?.addEventListener('click', openEq);
  $('#clearLibRow')?.addEventListener('click', async () => {
    if (!confirm('Удалить все треки из медиатеки?')) return;
    await dbClear();
    state.library = [];
    state.queue = [];
    state.index = -1;
    activeAudio.pause();
    const mp = $('#miniPlayer'); if (mp) mp.classList.add('hidden');
    renderAll();
  });
  $('#scIdInput')?.addEventListener('change', e => { s.scClientId = e.target.value.trim(); saveSettings(); });
}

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

function openPlayerMenu() {
  const s = state.settings;
  const body = $('#playerMenuBody'); if (!body) return;
  body.innerHTML = `
    <div class="setting-row">
      <div class="setting-text"><div class="setting-label">Скорость</div><div class="setting-sub"><span id="pSpeedVal">${s.speed}</span>×</div></div>
      <input type="range" min="0.5" max="2" step="0.05" value="${s.speed}" id="pSetSpeed" class="range">
    </div>
    <div class="setting-row">
      <div class="setting-text"><div class="setting-label">Питч следует за скоростью</div></div>
      <div class="switch ${s.pitchWithSpeed?'on':''}" id="pSetPitch"></div>
    </div>
    <div class="setting-row clickable" id="pOpenEq">
      <div class="setting-text"><div class="setting-label">Эквалайзер</div></div>
      <svg class="ic chev" viewBox="0 0 24 24"><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>
    </div>
    <div class="setting-row">
      <div class="setting-text"><div class="setting-label">Кроссфейд</div><div class="setting-sub"><span id="pCfVal">${s.crossfade}</span> сек</div></div>
      <input type="range" min="0" max="12" step="1" value="${s.crossfade}" id="pSetCrossfade" class="range">
    </div>
  `;
  $('#pSetSpeed')?.addEventListener('input', e => { s.speed = +e.target.value; const v = $('#pSpeedVal'); if (v) v.textContent = s.speed; applySpeed(); saveSettings(); });
  $('#pSetPitch')?.addEventListener('click', e => { s.pitchWithSpeed = !s.pitchWithSpeed; e.currentTarget.classList.toggle('on', s.pitchWithSpeed); applySpeed(); saveSettings(); });
  $('#pOpenEq')?.addEventListener('click', () => { closePlayerMenu(); setTimeout(openEq, 350); });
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

function applyLyricsSize() {
  const map = { small: 17, medium: 21, large: 25 };
  document.querySelectorAll('.lyric-line').forEach(el => el.style.fontSize = (map[state.settings.lyricsSize] || 21) + 'px');
}

function renderEQ() {
  const body = $('#eqBody'); if (!body) return;
  const freqs = ['60', '170', '310', '600', '1k', '3k', '12k'];
  const presets = { flat: [0,0,0,0,0,0,0], bass: [8,5,2,0,0,0,0], vocal: [0,2,5,6,4,1,0], rock: [5,3,1,-1,2,4,5], pop: [2,1,0,2,3,4,3], electronic: [6,4,1,0,2,5,6] };
  body.innerHTML = `
    <div class="eq-presets">${Object.keys(presets).map(k => `<button class="eq-preset ${state.settings.eqPreset===k?'on':''}" data-preset="${k}">${k}</button>`).join('')}</div>
    <div class="eq-bands">${freqs.map((f, i) => `<div class="eq-band"><input type="range" min="-12" max="12" step="1" value="${state.settings.eqBands[i]||0}" data-band="${i}"><label>${f}Hz</label></div>`).join('')}</div>
    <div style="text-align:center;color:var(--on-surface-var);font-size:12px">Web Audio BiquadFilter</div>
  `;
  body.querySelectorAll('.eq-preset').forEach(btn => {
    btn.addEventListener('click', () => {
      const p = presets[btn.dataset.preset];
      state.settings.eqPreset = btn.dataset.preset;
      state.settings.eqBands = [...p];
      p.forEach((v, i) => setEqBand(i, v));
      renderEQ();
      saveSettings();
    });
  });
  body.querySelectorAll('input[data-band]').forEach(inp => {
    inp.addEventListener('input', () => { setEqBand(+inp.dataset.band, +inp.value); state.settings.eqPreset = 'custom'; saveSettings(); });
  });
}

function applyTheme() {
  const t = state.settings.theme;
  if (t === 'light') {
    document.documentElement.style.setProperty('--bg', '#fef7ff');
    document.documentElement.style.setProperty('--surface', '#fef7ff');
    document.documentElement.style.setProperty('--surface-2', '#f3edf7');
    document.documentElement.style.setProperty('--surface-3', '#ece6f0');
    document.documentElement.style.setProperty('--surface-4', '#e6e0e9');
    document.documentElement.style.setProperty('--on-surface', '#1d1b20');
    document.documentElement.style.setProperty('--on-surface-var', '#49454f');
    document.documentElement.style.setProperty('--outline', '#79747e');
  } else if (t === 'amoled') {
    document.documentElement.style.setProperty('--bg', '#000');
    document.documentElement.style.setProperty('--surface', '#000');
    document.documentElement.style.setProperty('--surface-2', '#0e0e10');
    document.documentElement.style.setProperty('--surface-3', '#161618');
    document.documentElement.style.setProperty('--surface-4', '#1e1e22');
    document.documentElement.style.setProperty('--on-surface', '#fff');
    document.documentElement.style.setProperty('--on-surface-var', '#9a9aa0');
    document.documentElement.style.setProperty('--outline', '#2a2a2f');
  } else {
    document.documentElement.style.setProperty('--bg', '#141218');
    document.documentElement.style.setProperty('--surface', '#1d1b20');
    document.documentElement.style.setProperty('--surface-2', '#211f26');
    document.documentElement.style.setProperty('--surface-3', '#2b2930');
    document.documentElement.style.setProperty('--surface-4', '#36343b');
    document.documentElement.style.setProperty('--on-surface', '#e6e0e9');
    document.documentElement.style.setProperty('--on-surface-var', '#cac4d0');
    document.documentElement.style.setProperty('--outline', '#49454f');
  }
}

function loadSettings() {
  try { const s = JSON.parse(localStorage.getItem('lume-settings-v3') || '{}'); Object.assign(state.settings, s); } catch {}
  if (state.settings.accentMode === 'preset') applyAccentPreset(state.settings.accentColor);
  applySpeed();
}
function saveSettings() { try { localStorage.setItem('lume-settings-v3', JSON.stringify(state.settings)); } catch {} }

let activeTab = 'home';

function updateNavIndicator(tab = activeTab) {
  const nav = $('#bottomNav'), ind = $('#navIndicator');
  if (!nav || !ind) return;
  const btn = nav.querySelector(`.nav-item[data-tab="${tab}"]`);
  if (!btn) return;
  const nr = nav.getBoundingClientRect(), br = btn.getBoundingClientRect();
  if (!br.width) return;
  ind.style.width = br.width + 'px';
  ind.style.transform = `translateX(${br.left - nr.left - 6}px)`;
}

function showPage(tab) {
  activeTab = tab;
  const map = { home: 'pageHome', library: 'pageLibrary', search: 'pageSearch', settings: 'pageSettings' };
  document.querySelectorAll('.page').forEach(p => p.classList.toggle('active', p.id === map[tab]));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.tab === tab));
  if (tab === 'home') renderHome();
  if (tab === 'library') renderLibrary();
  if (tab === 'settings') renderSettings();
  requestAnimationFrame(() => updateNavIndicator(tab));
}
document.querySelectorAll('.nav-item').forEach(n => n.addEventListener('click', () => showPage(n.dataset.tab)));
window.addEventListener('resize', () => updateNavIndicator());
window.addEventListener('orientationchange', () => setTimeout(() => updateNavIndicator(), 150));

$('#homeSettingsBtn')?.addEventListener('click', () => showPage('settings'));
$('#settingsBack')?.addEventListener('click', () => showPage('home'));
$('#libSearchBtn')?.addEventListener('click', () => { showPage('search'); setTimeout(() => $('#searchInput')?.focus(), 100); });
$('#searchGo')?.addEventListener('click', doSearch);
$('#searchInput')?.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); doSearch(); } });

$('#shuffleAllBtn')?.addEventListener('click', () => {
  if (!state.library.length) return;
  state.queue = state.library;
  state.shuffle = true;
  $('#shuffleBtn')?.classList.add('on');
  playIndex(Math.floor(Math.random() * state.library.length));
});
$('#homeEqBtn')?.addEventListener('click', openEq);

$('#miniPlayer')?.addEventListener('click', (e) => { if (e.target.closest('button')) return; $('#fullPlayer')?.classList.add('open'); });
$('#closeFull')?.addEventListener('click', () => $('#fullPlayer')?.classList.remove('open'));
$('#miniPlay')?.addEventListener('click', (e) => { e.stopPropagation(); togglePlay(); });
$('#miniNext')?.addEventListener('click', (e) => { e.stopPropagation(); nextTrack(false); });
$('#playBtn')?.addEventListener('click', togglePlay);
$('#nextBtn')?.addEventListener('click', () => nextTrack(false));
$('#prevBtn')?.addEventListener('click', prevTrack);
$('#shuffleBtn')?.addEventListener('click', (e) => { state.shuffle = !state.shuffle; e.currentTarget.classList.toggle('on', state.shuffle); });
$('#repeatBtn')?.addEventListener('click', () => { state.repeat = (state.repeat + 1) % 3; updateRepeatUI(); });
$('#lyricsToggle')?.addEventListener('click', (e) => {
  state.lyricsOn = !state.lyricsOn;
  $('#fullPlayer')?.classList.toggle('lyrics-on', state.lyricsOn);
  e.currentTarget.classList.toggle('on', state.lyricsOn);
  if (state.lyricsOn && state.index >= 0) loadLyrics(state.queue[state.index]);
});
$('#closeLyrics')?.addEventListener('click', () => {
  state.lyricsOn = false;
  $('#fullPlayer')?.classList.remove('lyrics-on');
  $('#lyricsToggle')?.classList.remove('on');
});
$('#playerMoreBtn')?.addEventListener('click', openPlayerMenu);
$('#closePlayerMenu')?.addEventListener('click', closePlayerMenu);
$('#closeEq')?.addEventListener('click', closeEq);
$('#sheetBackdrop')?.addEventListener('click', () => {
  const eq = $('#eqSheet'), pm = $('#playerMenuSheet');
  if (eq && !eq.classList.contains('hidden')) closeEq();
  if (pm && !pm.classList.contains('hidden')) closePlayerMenu();
});

const lyricsView = $('#lyricsView');
if (lyricsView) {
  lyricsView.addEventListener('touchstart', (e) => { state.touchStartY = e.touches[0].clientY; }, { passive: true });
  lyricsView.addEventListener('touchend', (e) => {
    const dy = e.changedTouches[0].clientY - state.touchStartY;
    if (dy > 70) { state.lyricsOn = false; $('#fullPlayer')?.classList.remove('lyrics-on'); $('#lyricsToggle')?.classList.remove('on'); }
  }, { passive: true });
}

async function migrateDB() {
  try {
    const old = await openDB('lume-music');
    const tx = old.transaction('tracks', 'readonly');
    const os = tx.objectStore('tracks');
    const rows = await new Promise(r => { const q = os.getAll(); q.onsuccess = () => r(q.result || []); q.onerror = () => r([]); });
    if (!rows.length) return;
    for (const row of rows) await dbPut(row);
  } catch {}
}

(async () => {
  loadSettings();
  applyTheme();
  updateRepeatUI();
  updatePlayUI();
  try {
    db = await openDB('m9xvii-music');
    await migrateDB();
    const rows = await dbAll();
    for (const row of rows) {
      if (row.blob) row.url = URL.createObjectURL(row.blob);
      if (!row.addedAt) row.addedAt = 0;
      state.library.push(row);
    }
    state.library.sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0));
    renderAll();
  } catch (e) { renderAll(); }
  requestAnimationFrame(() => updateNavIndicator(activeTab));
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
})();
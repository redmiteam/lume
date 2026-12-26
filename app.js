'use strict';

const $ = (s) => document.querySelector(s);
const audioA = new Audio(); audioA.preload = 'metadata';
const audioB = new Audio(); audioB.preload = 'metadata';
let activeAudio = audioA;
let inactiveAudio = audioB;

const state = {
  library: [], queue: [], index: -1,
  playing: false, shuffle: false, repeat: 0,
  full: false, lyricsOn: false,
  lyrics: null, lyricsTrack: '', seeking: false,
  touchStartY: 0,
  settings: {
    theme: 'dark', accentMode: 'auto', accentColor: '#d0bcff',
    crossfade: 0, speed: 1, eqPreset: 'flat',
    eqBands: [0,0,0,0,0,0,0],
    showViz: true, lyricsSize: 'medium', spicyKey: ''
  }
};

let db;
const openDB = () => new Promise((res, rej) => {
  const r = indexedDB.open('m9xvii-music', 2);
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
const dbDel = (id) => new Promise(r => { const q = store('readwrite').delete(id); q.onsuccess = r; q.onerror = r; });

const fmt = (s) => { if (!isFinite(s) || s < 0) s = 0; return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'); };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => crypto.randomUUID ? crypto.randomUUID() : (Date.now() + Math.random()).toString(36);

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

async function colorFrom(src) {
  try {
    const res = await fetch(src, { mode: 'cors' });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const img = new Image(); img.src = url; await img.decode();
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
  const accent = `hsl(${c.h},${c.s}%,${c.l}%)`;
  const container = `hsl(${c.h},${Math.round(c.s * .55)}%,${Math.round(c.l * .42)}%)`;
  const onAccent = `hsl(${c.h},${Math.round(c.s * .6)}%,${Math.round(c.l * .22)}%)`;
  document.documentElement.style.setProperty('--accent', accent);
  document.documentElement.style.setProperty('--accent-container', container);
  document.documentElement.style.setProperty('--on-accent', onAccent);
  $('#fullBg').style.background = accent;
}

function applyAccentPreset(hex) {
  document.documentElement.style.setProperty('--accent', hex);
  document.documentElement.style.setProperty('--accent-container', hex);
  document.documentElement.style.setProperty('--on-accent', '#1a1a1a');
  $('#fullBg').style.background = hex;
}

const hashColor = (str) => {
  let h = 0;
  for (let i = 0; i < (str || '').length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return { h: h % 360, s: 70, l: 55 };
};

let audioCtx, srcA, srcB, gainA, gainB, eqFilters = [], masterGain, analyser, vizData;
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
      bq.frequency.value = f;
      bq.Q.value = 1;
      bq.gain.value = state.settings.eqBands[i] || 0;
      node.connect(bq);
      node = bq;
      return bq;
    });
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 1;
    node.connect(masterGain);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 128;
    masterGain.connect(analyser);
    analyser.connect(audioCtx.destination);
    vizData = new Uint8Array(analyser.frequencyBinCount);
    audioReady = true;
    requestAnimationFrame(drawViz);
  } catch (e) { console.warn('audio graph', e); }
}

function setEqBand(i, v) {
  state.settings.eqBands[i] = v;
  if (eqFilters[i]) eqFilters[i].gain.value = v;
}

function applySpeed() {
  [audioA, audioB].forEach(a => {
    a.playbackRate = state.settings.speed;
    a.preservesPitch = true;
    a.webkitPreservesPitch = true;
  });
}

function switchTrack(track, auto) {
  if (!track) return;
  ensureAudioGraph();
  applySpeed();
  const cf = state.settings.crossfade || 0;
  const old = activeAudio;
  const next = inactiveAudio;
  next.src = track.url;
  next.volume = 1;
  if (audioReady) {
    const oldGain = activeAudio === audioA ? gainA : gainB;
    const newGain = next === audioA ? gainA : gainB;
    newGain.gain.cancelScheduledValues(audioCtx.currentTime);
    oldGain.gain.cancelScheduledValues(audioCtx.currentTime);
    if (cf > 0 && !old.paused) {
      newGain.gain.setValueAtTime(0, audioCtx.currentTime);
      newGain.gain.linearRampToValueAtTime(1, audioCtx.currentTime + cf);
      oldGain.gain.setValueAtTime(1, audioCtx.currentTime);
      oldGain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + cf);
      setTimeout(() => { try { old.pause(); } catch {} }, cf * 1000 + 60);
    } else {
      oldGain.gain.value = 1;
      newGain.gain.value = 1;
      old.pause();
    }
  } else {
    old.pause();
  }
  activeAudio = next;
  inactiveAudio = old;
  next.play().catch(() => {});
  state.playing = true;
}

function drawViz() {
  requestAnimationFrame(drawViz);
  const c = $('#viz');
  if (!c || !state.settings.showViz) { if (c) c.getContext('2d').clearRect(0,0,c.width,c.height); return; }
  const w = c.width = c.clientWidth * devicePixelRatio;
  const h = c.height = c.clientHeight * devicePixelRatio;
  if (!w || !h) return;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, w, h);
  if (!analyser || !state.playing) return;
  analyser.getByteFrequencyData(vizData);
  const bars = 24, step = Math.floor(vizData.length / bars), bw = w / bars;
  const acc = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#d0bcff';
  ctx.fillStyle = acc; ctx.globalAlpha = .85;
  for (let i = 0; i < bars; i++) {
    let sum = 0; for (let j = 0; j < step; j++) sum += vizData[i * step + j];
    const v = sum / step / 255; const bh = v * h * .9;
    const x = i * bw + bw * .15, y = h - bh;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, bw * .7, bh, Math.min(bw * .35, 6));
    else ctx.rect(x, y, bw * .7, bh);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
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

async function fetchJSON(url) {
  try { const r = await fetch(url); if (!r.ok) return null; return await r.json(); } catch { return null; }
}
async function fetchText(url) {
  try { const r = await fetch(url); if (!r.ok) return null; return await r.text(); } catch { return null; }
}

async function lyricsLRCLIB(track) {
  const p = new URLSearchParams({ track_name: track.name, artist_name: track.artists || '' });
  const arr = await fetchJSON('https://lrclib.net/api/search?' + p);
  if (!Array.isArray(arr) || !arr.length) return null;
  const best = arr.find(x => x.syncedLyrics) || arr.find(x => x.plainLyrics) || arr[0];
  if (best.syncedLyrics) return { synced: true, lines: parseLRC(best.syncedLyrics), provider: 'LRCLIB' };
  if (best.plainLyrics) return { synced: false, lines: best.plainLyrics.split('\n').map(text => ({ t: null, text })), provider: 'LRCLIB' };
  return null;
}

async function lyricsMusixmatch(track) {
  const url = `https://apic-desktop.musixmatch.com/ws/1.1/macro.subtitles.get?format=json&q_track=${encodeURIComponent(track.name)}&q_artist=${encodeURIComponent(track.artists || '')}&app_id=web-desktop-app-v1.0`;
  const proxied = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;
  const data = await fetchJSON(proxied);
  if (!data) return null;
  const calls = data?.message?.body?.macro_calls || {};
  const sub = calls['track.subtitles.get']?.message?.body?.subtitle_list?.[0]?.subtitle?.subtitle_body;
  if (sub) return { synced: true, lines: parseLRC(sub), provider: 'Musixmatch' };
  return null;
}

async function lyricsSpicy(track) {
  const key = (state.settings.spicyKey || '').trim();
  if (!key) return null;
  const deezer = await fetchJSON(`https://api.deezer.com/search?q=${encodeURIComponent(track.name + ' ' + (track.artists || ''))}&limit=1`);
  const isrc = deezer?.data?.[0]?.isrc;
  if (!isrc) return null;
  const url = `https://spicy-proxy.zxcmonpip.workers.dev/v1/lyrics/${encodeURIComponent(isrc)}?key=${encodeURIComponent(key)}`;
  const data = await fetchJSON(url);
  if (!data || !data.Body) return null;
  const body = data.Body;
  if (body.Instrumental) return { synced: false, lines: [], instrumental: true, provider: 'Spicy' };
  const lines = [];
  for (const line of body.Content || []) {
    if (!line.Lead || !line.Lead.Syllables) continue;
    let text = '', start = 0, first = true;
    for (const syl of line.Lead.Syllables) {
      if (!syl.Text) continue;
      if (first) { start = Math.round((syl.StartTime || 0) * 1000); first = false; }
      if (text.length > 0 && !syl.IsPartOfWord) text += ' ';
      text += syl.Text;
    }
    if (text.trim()) lines.push({ t: start / 1000, text: text.trim() });
  }
  if (lines.length) return { synced: true, lines, provider: 'Spicy' };
  return null;
}

async function lyricsOVH(track) {
  const data = await fetchJSON(`https://api.lyrics.ovh/v1/${encodeURIComponent(track.artists || '')}/${encodeURIComponent(track.name)}`);
  if (data?.lyrics) return { synced: false, lines: data.lyrics.split('\n').map(text => ({ t: null, text })), provider: 'lyrics.ovh' };
  return null;
}

async function lyricsGenius(track) {
  const q = encodeURIComponent(`${track.name} ${track.artists || ''}`.trim());
  const searchUrl = `https://genius.com/api/search/multi?q=${q}`;
  const data = await fetchJSON(`https://api.allorigins.win/raw?url=${encodeURIComponent(searchUrl)}`);
  const hits = data?.response?.sections?.flatMap(s => s.hits || []) || [];
  const hit = hits.find(h => h.result?.url);
  if (!hit) return null;
  const html = await fetchText(`https://api.allorigins.win/raw?url=${encodeURIComponent(hit.result.url)}`);
  if (!html) return null;
  const blocks = [...html.matchAll(/data-lyrics-container="true"[^>]*>([\s\S]*?)<\/div>/g)].map(m => m[1]);
  if (!blocks.length) return null;
  const text = blocks.join('\n').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;/g, "'");
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean).map(text => ({ t: null, text }));
  return lines.length ? { synced: false, lines, provider: 'Genius' } : null;
}

async function loadLyrics(track) {
  state.lyricsTrack = track.id;
  state.lyrics = null;
  renderLyrics('Загрузка...');
  const chain = [lyricsSpicy, lyricsMusixmatch, lyricsLRCLIB, lyricsOVH, lyricsGenius];
  for (const fn of chain) {
    try {
      const res = await fn(track);
      if (res) { state.lyrics = res; renderLyrics(); return; }
    } catch {}
  }
  renderLyrics('Текст не найден');
}

function renderLyrics(msg) {
  const el = $('#lyricsContent');
  if (msg) { el.innerHTML = `<div class="lyric-empty">${esc(msg)}</div>`; return; }
  if (!state.lyrics || !state.lyrics.lines?.length) {
    el.innerHTML = `<div class="lyric-empty">Текст не найден<br><button class="lyric-retry" id="retryLyrics">Повторить</button></div>`;
    $('#retryLyrics')?.addEventListener('click', () => loadLyrics(state.queue[state.index]));
    return;
  }
  el.innerHTML = state.lyrics.lines.map((l, i) => `<div class="lyric-line" data-i="${i}">${esc(l.text)}</div>`).join('');
  if (state.lyrics.provider) {
    el.innerHTML += `<div style="text-align:center;color:var(--on-surface-var);font-size:11px;margin-top:16px">${esc(state.lyrics.provider)}</div>`;
  }
}

function syncLyrics() {
  if (!state.lyrics?.synced) return;
  const lines = state.lyrics.lines, t = activeAudio.currentTime;
  let idx = -1;
  for (let i = 0; i < lines.length; i++) { if (lines[i].t <= t) idx = i; else break; }
  const els = $('#lyricsContent').querySelectorAll('.lyric-line');
  els.forEach((el, i) => el.classList.toggle('active', i === idx));
  if (idx >= 0 && els[idx]) els[idx].scrollIntoView({ block: 'center', behavior: 'smooth' });
}

function renderLibrary() {
  const el = $('#library');
  if (!state.library.length) {
    el.innerHTML = `<div class="empty"><div class="empty-icon">♪</div><div class="empty-title">Пока пусто</div><div class="empty-sub">Нажми «+» или найди трек в поиске</div></div>`;
    return;
  }
  el.innerHTML = state.library.map((t, i) => `
    <div class="track ${i === state.index ? 'active' : ''}" data-i="${i}">
      <div class="track-cover" style="background:${t.color || '#333'}">${t.cover ? `<img src="${t.cover}" alt="">` : esc((t.name || '?')[0].toUpperCase())}</div>
      <div class="track-info">
        <div class="track-name">${esc(t.name)}${t.online ? '<span class="track-badge">PREVIEW</span>' : ''}</div>
        <div class="track-artist">${esc(t.artists || '—')}</div>
      </div>
      <div class="track-dur">${fmt(t.duration || 0)}</div>
    </div>`).join('');
  el.querySelectorAll('.track').forEach(node => {
    node.addEventListener('click', () => {
      state.queue = state.library;
      playIndex(+node.dataset.i);
    });
  });
}

function updateNowPlaying() {
  const t = state.queue[state.index]; if (!t) return;
  $('#miniPlayer').classList.remove('hidden');
  const cover = t.cover || '';
  $('#miniCover').src = cover; $('#miniCover').style.background = t.color || '#333';
  $('#miniTitle').textContent = t.name; $('#miniArtist').textContent = t.artists || '—';
  $('#fullCover').src = cover; $('#fullCover').style.background = t.color || '#333';
  $('#fullTitle').textContent = t.name; $('#fullArtist').textContent = t.artists || '—';
  $('#fullBgBlur').style.backgroundImage = cover ? `url(${cover})` : 'none';
  $('#miniPlay').textContent = state.playing ? '⏸' : '▶';
  $('#playBtn').textContent = state.playing ? '⏸' : '▶';
  $('#fullPlayer').classList.toggle('paused', !state.playing);
  $('#speedBtn').textContent = state.settings.speed === 1 ? '1×' : state.settings.speed + '×';
}

function playIndex(i) {
  const t = state.queue[i]; if (!t) return;
  state.index = i;
  switchTrack(t);
  if (state.settings.accentMode === 'auto') {
    if (t.color) applyAccentFromColor(t.color);
    else applyAccentFromColor(hashColor(t.name + (t.artists || '')));
  } else {
    applyAccentPreset(state.settings.accentColor);
  }
  updateNowPlaying();
  renderLibrary();
  loadLyrics(t);
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}

function togglePlay() {
  if (state.index < 0) return;
  ensureAudioGraph();
  if (activeAudio.paused) { activeAudio.play().catch(() => {}); state.playing = true; }
  else { activeAudio.pause(); state.playing = false; }
  updateNowPlaying();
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
function updateSeek(p) { $('#seekFill').style.width = (p * 100) + '%'; $('#seekThumb').style.left = (p * 100) + '%'; }
function seekFromEvent(e) {
  const r = seekBar.getBoundingClientRect();
  const x = (e.clientX ?? (e.touches && e.touches[0] ? e.touches[0].clientX : 0)) - r.left;
  const p = Math.max(0, Math.min(1, x / r.width));
  if (activeAudio.duration) activeAudio.currentTime = p * activeAudio.duration;
  updateSeek(p);
}
seekBar.addEventListener('pointerdown', e => { state.seeking = true; seekBar.setPointerCapture(e.pointerId); seekFromEvent(e); });
seekBar.addEventListener('pointermove', e => { if (state.seeking) seekFromEvent(e); });
seekBar.addEventListener('pointerup', () => { state.seeking = false; });

[audioA, audioB].forEach(a => {
  a.addEventListener('play', () => { state.playing = true; updateNowPlaying(); });
  a.addEventListener('pause', () => { if (a === activeAudio) { state.playing = false; updateNowPlaying(); } });
  a.addEventListener('ended', () => { if (a === activeAudio) nextTrack(true); });
  a.addEventListener('loadedmetadata', () => { if (a === activeAudio) $('#durTime').textContent = fmt(a.duration); });
  a.addEventListener('timeupdate', () => {
    if (a !== activeAudio) return;
    if (!state.seeking && a.duration) {
      updateSeek(a.currentTime / a.duration);
      $('#curTime').textContent = fmt(a.currentTime);
    }
    syncLyrics();
  });
});

$('#fileInput').addEventListener('change', async (e) => {
  const files = Array.from(e.target.files || []).filter(f => (f.type && f.type.startsWith('audio/')) || /\.(mp3|m4a|aac|wav|flac|ogg|opus)$/i.test(f.name));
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
    const track = { id, name, artists, album, cover, color, duration: 0, blob: file, url };
    state.library.push(track);
    await dbPut({ id, name, artists, album, cover, color, duration: 0, blob: file });
    if (!cover) enrichCover(track);
  }
  e.target.value = '';
  renderLibrary();
});

async function enrichCover(track) {
  const q = encodeURIComponent(`${track.name} ${track.artists || ''}`.trim());
  let cover = null;
  const it = await fetchJSON(`https://itunes.apple.com/search?term=${q}&media=music&entity=song&limit=1`);
  if (it?.results?.[0]?.artworkUrl100) cover = it.results[0].artworkUrl100.replace('100x100bb', '600x600bb');
  if (!cover) {
    const dz = await fetchJSON(`https://api.deezer.com/search?q=${q}&limit=1`);
    if (dz?.data?.[0]?.album?.cover_xl) cover = dz.data[0].album.cover_xl;
  }
  if (cover) {
    track.cover = cover;
    track.color = await colorFrom(cover) || hashColor(track.name);
    await dbPut({ ...track, blob: track.blob });
    renderLibrary();
    if (state.queue[state.index]?.id === track.id) updateNowPlaying();
  }
}

async function doSearch() {
  const q = $('#searchInput').value.trim();
  if (!q) return;
  const el = $('#searchResults');
  el.innerHTML = `<div class="empty" style="padding:20px"><div class="empty-sub">Поиск...</div></div>`;
  const [it, dz] = await Promise.all([
    fetchJSON(`https://itunes.apple.com/search?term=${encodeURIComponent(q)}&media=music&entity=song&limit=15`),
    fetchJSON(`https://api.deezer.com/search?q=${encodeURIComponent(q)}&limit=15`)
  ]);
  const items = [];
  (it?.results || []).forEach(r => {
    if (r.previewUrl && r.trackName) items.push({ name: r.trackName, artists: r.artistName, album: r.collectionName, duration: Math.round((r.trackTimeMillis || 0) / 1000), cover: r.artworkUrl100?.replace('100x100bb', '600x600bb'), url: r.previewUrl, source: 'iTunes' });
  });
  (dz?.data || []).forEach(r => {
    if (r.preview && r.title) items.push({ name: r.title, artists: r.artist?.name || '', album: r.album?.title || '', duration: r.duration || 0, cover: r.album?.cover_xl, url: r.preview, source: 'Deezer' });
  });
  const seen = new Set();
  const unique = items.filter(x => { const k = (x.name + '|' + x.artists).toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
  if (!unique.length) { el.innerHTML = `<div class="empty" style="padding:20px"><div class="empty-sub">Ничего не найдено</div></div>`; return; }
  el.innerHTML = unique.map((x, i) => `
    <div class="search-item" data-i="${i}">
      <div class="search-item-cover">${x.cover ? `<img src="${x.cover}" alt="">` : ''}</div>
      <div class="search-item-info">
        <div class="search-item-name">${esc(x.name)}</div>
        <div class="search-item-artist">${esc(x.artists)} · ${x.source}</div>
      </div>
      <button class="search-add" data-add="${i}">+</button>
    </div>`).join('');
  el.querySelectorAll('.search-add').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const x = unique[+btn.dataset.add];
      const id = uid();
      const track = { id, name: x.name, artists: x.artists, album: x.album, duration: x.duration, cover: x.cover, color: x.cover ? await colorFrom(x.cover) : hashColor(x.name), url: x.url, online: true };
      state.library.push(track);
      await dbPut(track);
      renderLibrary();
      btn.textContent = '✓';
    });
  });
}

function renderSettings() {
  const s = state.settings;
  $('#settingsBody').innerHTML = `
    <div class="setting-row"><div><div class="setting-label">Тема</div><div class="setting-sub">Тёмная / светлая / AMOLED</div></div>
      <div class="seg" id="segTheme"><button data-v="dark" class="${s.theme==='dark'?'on':''}">Dark</button><button data-v="light" class="${s.theme==='light'?'on':''}">Light</button><button data-v="amoled" class="${s.theme==='amoled'?'on':''}">AMOLED</button></div></div>
    <div class="setting-row"><div><div class="setting-label">Акцент</div><div class="setting-sub">Авто из обложки или свой цвет</div></div>
      <div class="seg" id="segAccent"><button data-v="auto" class="${s.accentMode==='auto'?'on':''}">Auto</button><button data-v="preset" class="${s.accentMode==='preset'?'on':''}">Preset</button></div></div>
    <div class="setting-row"><div><div class="setting-label">Цвет акцента</div><div class="setting-sub">Если выбран Preset</div></div>
      <input type="color" id="accentColor" value="${s.accentColor}" class="range" style="width:48px;height:36px;padding:0;border:0;background:none"></div>
    <div class="setting-row"><div><div class="setting-label">Кроссфейд</div><div class="setting-sub">${s.crossfade} сек</div></div>
      <input type="range" min="0" max="12" step="1" value="${s.crossfade}" id="setCrossfade" class="range"></div>
    <div class="setting-row"><div><div class="setting-label">Скорость</div><div class="setting-sub">${s.speed}×</div></div>
      <input type="range" min="0.5" max="2" step="0.05" value="${s.speed}" id="setSpeed" class="range"></div>
    <div class="setting-row"><div><div class="setting-label">Визуализатор</div></div><div class="switch ${s.showViz?'on':''}" id="setViz"></div></div>
    <div class="setting-row"><div><div class="setting-label">Размер текста</div></div>
      <div class="seg" id="segLyrics"><button data-v="small" class="${s.lyricsSize==='small'?'on':''}">S</button><button data-v="medium" class="${s.lyricsSize==='medium'?'on':''}">M</button><button data-v="large" class="${s.lyricsSize==='large'?'on':''}">L</button></div></div>
    <div class="setting-row"><div><div class="setting-label">Spicy Lyrics Key</div><div class="setting-sub">Для провайдера Spicy</div></div></div>
    <input id="spicyKey" class="search-input" style="width:100%;margin-bottom:12px" value="${esc(s.spicyKey)}" placeholder="sl_pk_...">
  `;
  $('#segTheme').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; s.theme = b.dataset.v; applyTheme(); renderSettings(); });
  $('#segAccent').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; s.accentMode = b.dataset.v; if (s.accentMode === 'preset') applyAccentPreset(s.accentColor); renderSettings(); });
  $('#accentColor').addEventListener('input', e => { s.accentColor = e.target.value; if (s.accentMode === 'preset') applyAccentPreset(s.accentColor); });
  $('#setCrossfade').addEventListener('input', e => { s.crossfade = +e.target.value; renderSettings(); });
  $('#setSpeed').addEventListener('input', e => { s.speed = +e.target.value; applySpeed(); updateNowPlaying(); renderSettings(); });
  $('#setViz').addEventListener('click', e => { s.showViz = !s.showViz; e.currentTarget.classList.toggle('on', s.showViz); });
  $('#segLyrics').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; s.lyricsSize = b.dataset.v; applyLyricsSize(); renderSettings(); });
  $('#spicyKey').addEventListener('change', e => { s.spicyKey = e.target.value.trim(); saveSettings(); });
}

function applyLyricsSize() {
  const map = { small: 17, medium: 21, large: 25 };
  document.querySelectorAll('.lyric-line').forEach(el => el.style.fontSize = (map[state.settings.lyricsSize] || 21) + 'px');
}

function renderEQ() {
  const freqs = ['60', '170', '310', '600', '1k', '3k', '12k'];
  const presets = { flat: [0,0,0,0,0,0,0], bass: [8,5,2,0,0,0,0], vocal: [0,2,5,6,4,1,0], rock: [5,3,1,-1,2,4,5], pop: [2,1,0,2,3,4,3], electronic: [6,4,1,0,2,5,6] };
  $('#eqBody').innerHTML = `
    <div class="eq-presets">${Object.keys(presets).map(k => `<button class="eq-preset ${state.settings.eqPreset===k?'on':''}" data-preset="${k}">${k}</button>`).join('')}</div>
    <div class="eq-bands">${freqs.map((f, i) => `<div class="eq-band"><input type="range" min="-12" max="12" step="1" value="${state.settings.eqBands[i]||0}" data-band="${i}"><label>${f}Hz</label></div>`).join('')}</div>
    <div style="text-align:center;color:var(--on-surface-var);font-size:12px">Web Audio BiquadFilter</div>
  `;
  $('#eqBody').querySelectorAll('.eq-preset').forEach(btn => {
    btn.addEventListener('click', () => {
      const p = presets[btn.dataset.preset];
      state.settings.eqPreset = btn.dataset.preset;
      state.settings.eqBands = [...p];
      p.forEach((v, i) => setEqBand(i, v));
      renderEQ();
    });
  });
  $('#eqBody').querySelectorAll('input[data-band]').forEach(inp => {
    inp.addEventListener('input', () => { setEqBand(+inp.dataset.band, +inp.value); state.settings.eqPreset = 'custom'; });
  });
}

function applyTheme() {
  const t = state.settings.theme;
  if (t === 'light') { document.documentElement.style.setProperty('--bg', '#f7f5fa'); document.documentElement.style.setProperty('--surface', '#ffffff'); document.documentElement.style.setProperty('--on-surface', '#1a1a1a'); document.documentElement.style.setProperty('--on-surface-var', '#555'); document.documentElement.style.setProperty('--surface-2', '#eee'); document.documentElement.style.setProperty('--surface-3', '#e5e5e5'); document.documentElement.style.setProperty('--surface-4', '#ddd'); }
  else if (t === 'amoled') { document.documentElement.style.setProperty('--bg', '#000'); document.documentElement.style.setProperty('--surface', '#000'); document.documentElement.style.setProperty('--on-surface', '#fff'); document.documentElement.style.setProperty('--on-surface-var', '#aaa'); document.documentElement.style.setProperty('--surface-2', '#111'); document.documentElement.style.setProperty('--surface-3', '#161616'); document.documentElement.style.setProperty('--surface-4', '#1c1c1c'); }
  else { document.documentElement.style.setProperty('--bg', '#131316'); document.documentElement.style.setProperty('--surface', '#1c1b1f'); document.documentElement.style.setProperty('--on-surface', '#e6e1e5'); document.documentElement.style.setProperty('--on-surface-var', '#cac4d0'); document.documentElement.style.setProperty('--surface-2', '#26242a'); document.documentElement.style.setProperty('--surface-3', '#2b2930'); document.documentElement.style.setProperty('--surface-4', '#302d37'); }
}

function loadSettings() {
  try { const s = JSON.parse(localStorage.getItem('m9xvii-settings') || '{}'); Object.assign(state.settings, s); } catch {}
  if (state.settings.accentMode === 'preset') applyAccentPreset(state.settings.accentColor);
  applySpeed();
}

function saveSettings() {
  try { localStorage.setItem('m9xvii-settings', JSON.stringify(state.settings)); } catch {}
}

$('#searchBtn').addEventListener('click', () => { $('#searchSheet').classList.remove('hidden'); $('#sheetBackdrop').classList.remove('hidden'); setTimeout(() => $('#searchSheet').classList.add('open'), 10); });
$('#closeSearch').addEventListener('click', () => { $('#searchSheet').classList.remove('open'); $('#sheetBackdrop').classList.add('hidden'); setTimeout(() => $('#searchSheet').classList.add('hidden'), 300); });
$('#searchGo').addEventListener('click', doSearch);
$('#searchInput').addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(); });
$('#settingsBtn').addEventListener('click', () => { renderSettings(); $('#settingsSheet').classList.remove('hidden'); $('#sheetBackdrop').classList.remove('hidden'); setTimeout(() => $('#settingsSheet').classList.add('open'), 10); });
$('#closeSettings').addEventListener('click', () => { saveSettings(); $('#settingsSheet').classList.remove('open'); $('#sheetBackdrop').classList.add('hidden'); setTimeout(() => $('#settingsSheet').classList.add('hidden'), 300); });
$('#eqBtn').addEventListener('click', () => { renderEQ(); $('#eqSheet').classList.remove('hidden'); $('#sheetBackdrop').classList.remove('hidden'); setTimeout(() => $('#eqSheet').classList.add('open'), 10); });
$('#closeEq').addEventListener('click', () => { saveSettings(); $('#eqSheet').classList.remove('open'); $('#sheetBackdrop').classList.add('hidden'); setTimeout(() => $('#eqSheet').classList.add('hidden'), 300); });
$('#sheetBackdrop').addEventListener('click', () => { ['searchSheet','settingsSheet','eqSheet'].forEach(id => { const s = $('#'+id); if (!s.classList.contains('hidden')) { s.classList.remove('open'); $('#sheetBackdrop').classList.add('hidden'); setTimeout(() => s.classList.add('hidden'), 300); } }); saveSettings(); });

$('#speedBtn').addEventListener('click', () => {
  const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2];
  const i = speeds.indexOf(state.settings.speed);
  state.settings.speed = speeds[(i + 1) % speeds.length];
  applySpeed(); updateNowPlaying(); saveSettings();
});

$('#miniPlayer').addEventListener('click', (e) => { if (e.target.closest('button')) return; $('#fullPlayer').classList.add('open'); state.full = true; });
$('#closeFull').addEventListener('click', () => { $('#fullPlayer').classList.remove('open'); state.full = false; });
$('#miniPlay').addEventListener('click', (e) => { e.stopPropagation(); togglePlay(); });
$('#miniNext').addEventListener('click', (e) => { e.stopPropagation(); nextTrack(false); });
$('#playBtn').addEventListener('click', togglePlay);
$('#nextBtn').addEventListener('click', () => nextTrack(false));
$('#prevBtn').addEventListener('click', prevTrack);
$('#shuffleBtn').addEventListener('click', (e) => { state.shuffle = !state.shuffle; e.currentTarget.classList.toggle('on', state.shuffle); });
$('#repeatBtn').addEventListener('click', (e) => { state.repeat = (state.repeat + 1) % 3; e.currentTarget.classList.toggle('on', state.repeat > 0); e.currentTarget.textContent = state.repeat === 2 ? '🔂' : '↻'; });
$('#lyricsToggle').addEventListener('click', (e) => { state.lyricsOn = !state.lyricsOn; $('#fullPlayer').classList.toggle('lyrics-on', state.lyricsOn); e.currentTarget.classList.toggle('on', state.lyricsOn); if (state.lyricsOn && state.index >= 0) loadLyrics(state.queue[state.index]); });
$('#closeLyrics').addEventListener('click', () => { state.lyricsOn = false; $('#fullPlayer').classList.remove('lyrics-on'); $('#lyricsToggle').classList.remove('on'); });

const lyricsView = $('#lyricsView');
lyricsView.addEventListener('touchstart', (e) => { state.touchStartY = e.touches[0].clientY; }, { passive: true });
lyricsView.addEventListener('touchend', (e) => { const dy = e.changedTouches[0].clientY - state.touchStartY; if (dy > 70) { state.lyricsOn = false; $('#fullPlayer').classList.remove('lyrics-on'); $('#lyricsToggle').classList.remove('on'); } }, { passive: true });

(async () => {
  loadSettings();
  applyTheme();
  if (state.settings.lyricsSize) applyLyricsSize();
  try {
    db = await openDB();
    const rows = await dbAll();
    for (const row of rows) {
      if (row.blob) row.url = URL.createObjectURL(row.blob);
      state.library.push(row);
    }
    renderLibrary();
  } catch (e) { renderLibrary(); }
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
})();
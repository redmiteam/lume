'use strict';

const $ = (s) => document.querySelector(s);
const audio = new Audio();
audio.preload = 'metadata';

const state = {
  library: [], queue: [], index: -1,
  playing: false, shuffle: false, repeat: 0,
  full: false, lyricsOn: false,
  lyrics: null, lyricsTrack: '', seeking: false,
  touchStartY: 0,
};

let db;
const openDB = () => new Promise((res, rej) => {
  const r = indexedDB.open('m9xvii-music', 1);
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

const fmt = (s) => {
  if (!isFinite(s) || s < 0) s = 0;
  return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
};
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
  try {
    window.jsmediatags.read(file, {
      onSuccess: t => r(t.tags || null),
      onError: () => r(null)
    });
  } catch { r(null); }
});

const dataURL = (blob) => new Promise(r => {
  const f = new FileReader();
  f.onload = () => r(f.result);
  f.readAsDataURL(blob);
});

async function colorFrom(src) {
  try {
    const img = new Image(); img.src = src; await img.decode();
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
    return `hsl(${Math.round(h)},${Math.round(s * 100)}%,${Math.round(l * 100)}%)`;
  } catch { return null; }
}

const hashColor = (str) => {
  let h = 0;
  for (let i = 0; i < (str || '').length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return `hsl(${h % 360},70%,55%)`;
};

const parseLRC = (lrc) => {
  const out = [];
  let offset = 0;
  for (const raw of lrc.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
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

async function loadLyrics(track, force) {
  state.lyricsTrack = track.id;
  state.lyrics = null;
  renderLyrics('Загрузка...');
  try {
    const p = new URLSearchParams({
      track_name: track.name,
      artist_name: track.artists || '',
      ...(track.album ? { album_name: track.album } : {}),
      ...(track.duration ? { duration: Math.round(track.duration) } : {}),
    });
    const r = await fetch('https://lrclib.net/api/search?' + p);
    if (r.ok) {
      const arr = await r.json();
      if (Array.isArray(arr) && arr.length) {
        const best = arr.find(x => x.syncedLyrics) || arr.find(x => x.plainLyrics) || arr[0];
        if (best.syncedLyrics) state.lyrics = { synced: true, lines: parseLRC(best.syncedLyrics) };
        else if (best.plainLyrics) state.lyrics = { synced: false, lines: best.plainLyrics.split('\n').map(text => ({ t: null, text })) };
      }
    }
    if (!state.lyrics) {
      const r2 = await fetch(`https://api.lyrics.ovh/v1/${encodeURIComponent(track.artists || '')}/${encodeURIComponent(track.name)}`);
      if (r2.ok) {
        const d2 = await r2.json();
        if (d2.lyrics) state.lyrics = { synced: false, lines: d2.lyrics.split('\n').map(text => ({ t: null, text })) };
      }
    }
    if (!state.lyrics) state.lyrics = null;
  } catch {}
  renderLyrics();
}

function renderLyrics(msg) {
  const el = $('#lyricsContent');
  if (msg) { el.innerHTML = `<div class="lyric-empty">${esc(msg)}</div>`; return; }
  if (!state.lyrics || !state.lyrics.lines || !state.lyrics.lines.length) {
    el.innerHTML = `<div class="lyric-empty">Текст не найден<br><button class="lyric-retry" id="retryLyrics">Повторить</button></div>`;
    const btn = $('#retryLyrics');
    if (btn) btn.addEventListener('click', () => {
      const t = state.queue[state.index];
      if (t) loadLyrics(t, true);
    });
    return;
  }
  el.innerHTML = state.lyrics.lines.map((l, i) => `<div class="lyric-line" data-i="${i}">${esc(l.text)}</div>`).join('');
}

function syncLyrics() {
  if (!state.lyrics || !state.lyrics.synced) return;
  const lines = state.lyrics.lines;
  const t = audio.currentTime;
  let idx = -1;
  for (let i = 0; i < lines.length; i++) { if (lines[i].t <= t) idx = i; else break; }
  const els = $('#lyricsContent').querySelectorAll('.lyric-line');
  els.forEach((el, i) => el.classList.toggle('active', i === idx));
  if (idx >= 0 && els[idx]) els[idx].scrollIntoView({ block: 'center', behavior: 'smooth' });
}

let audioCtx, analyser, source, vizData;
const vizCanvas = $('#viz');
const vizCtx = vizCanvas.getContext('2d');

function initViz() {
  if (audioCtx) return;
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    source = audioCtx.createMediaElementSource(audio);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 128;
    source.connect(analyser);
    analyser.connect(audioCtx.destination);
    vizData = new Uint8Array(analyser.frequencyBinCount);
    requestAnimationFrame(drawViz);
  } catch {}
}

function drawViz() {
  requestAnimationFrame(drawViz);
  const w = vizCanvas.width = vizCanvas.clientWidth * devicePixelRatio;
  const h = vizCanvas.height = vizCanvas.clientHeight * devicePixelRatio;
  if (!w || !h) return;
  vizCtx.clearRect(0, 0, w, h);
  if (!analyser || !state.playing) return;
  analyser.getByteFrequencyData(vizData);
  const bars = 24;
  const step = Math.floor(vizData.length / bars);
  const bw = w / bars;
  const acc = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#d0bcff';
  vizCtx.fillStyle = acc;
  vizCtx.globalAlpha = .85;
  for (let i = 0; i < bars; i++) {
    let sum = 0;
    for (let j = 0; j < step; j++) sum += vizData[i * step + j];
    const v = sum / step / 255;
    const bh = v * h * .9;
    const x = i * bw + bw * .15;
    const y = h - bh;
    const r = Math.min(bw * .35, 6);
    vizCtx.beginPath();
    if (vizCtx.roundRect) vizCtx.roundRect(x, y, bw * .7, bh, r);
    else vizCtx.rect(x, y, bw * .7, bh);
    vizCtx.fill();
  }
  vizCtx.globalAlpha = 1;
}

function renderLibrary() {
  const el = $('#library');
  if (!state.library.length) {
    el.innerHTML = `<div class="empty">
      <div class="empty-icon">♪</div>
      <div class="empty-title">Пока пусто</div>
      <div class="empty-sub">Нажми «+» и выбери треки из Файлов</div>
    </div>`;
    return;
  }
  el.innerHTML = state.library.map((t, i) => `
    <div class="track ${i === state.index ? 'active' : ''}" data-i="${i}">
      <div class="track-cover" style="background:${t.color || '#333'}">${t.cover ? `<img src="${t.cover}" alt="">` : esc((t.name || '?')[0].toUpperCase())}</div>
      <div class="track-info">
        <div class="track-name">${esc(t.name)}</div>
        <div class="track-artist">${esc(t.artists || '—')}</div>
      </div>
      <div class="track-dur">${fmt(t.duration || 0)}</div>
    </div>
  `).join('');
  el.querySelectorAll('.track').forEach(node => {
    node.addEventListener('click', () => {
      state.queue = state.library;
      playIndex(+node.dataset.i);
    });
  });
}

function applyAccent(color) {
  document.documentElement.style.setProperty('--accent', color);
  $('#fullBg').style.background = color;
}

function updateNowPlaying() {
  const t = state.queue[state.index];
  if (!t) return;
  $('#miniPlayer').classList.remove('hidden');
  const cover = t.cover || '';
  $('#miniCover').src = cover;
  $('#miniCover').style.background = t.color || '#333';
  $('#miniTitle').textContent = t.name;
  $('#miniArtist').textContent = t.artists || '—';
  $('#fullCover').src = cover;
  $('#fullCover').style.background = t.color || '#333';
  $('#fullTitle').textContent = t.name;
  $('#fullArtist').textContent = t.artists || '—';
  $('#fullBgBlur').style.backgroundImage = cover ? `url(${cover})` : 'none';
  $('#miniPlay').textContent = state.playing ? '⏸' : '▶';
  $('#playBtn').textContent = state.playing ? '⏸' : '▶';
  $('#fullPlayer').classList.toggle('paused', !state.playing);
}

function playIndex(i) {
  const t = state.queue[i];
  if (!t) return;
  state.index = i;
  audio.src = t.url;
  audio.play().catch(() => {});
  state.playing = true;
  applyAccent(t.color || hashColor(t.name));
  updateNowPlaying();
  renderLibrary();
  loadLyrics(t);
  initViz();
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}

function togglePlay() {
  if (state.index < 0) return;
  if (audio.paused) { audio.play().catch(() => {}); state.playing = true; }
  else { audio.pause(); state.playing = false; }
  updateNowPlaying();
}

function nextTrack(auto) {
  if (!state.queue.length) return;
  if (state.repeat === 2 && auto) { playIndex(state.index); return; }
  if (state.shuffle) {
    let i;
    do { i = Math.floor(Math.random() * state.queue.length); }
    while (state.queue.length > 1 && i === state.index);
    playIndex(i);
    return;
  }
  let i = state.index + 1;
  if (i >= state.queue.length) {
    if (state.repeat === 1) i = 0;
    else { audio.pause(); state.playing = false; updateNowPlaying(); return; }
  }
  playIndex(i);
}

function prevTrack() {
  if (audio.currentTime > 3) { audio.currentTime = 0; return; }
  let i = state.index - 1;
  if (i < 0) i = state.queue.length - 1;
  playIndex(i);
}

const seekBar = $('#seekBar');
function updateSeek(p) {
  $('#seekFill').style.width = (p * 100) + '%';
  $('#seekThumb').style.left = (p * 100) + '%';
}
function seekFromEvent(e) {
  const r = seekBar.getBoundingClientRect();
  const x = (e.clientX ?? (e.touches && e.touches[0] ? e.touches[0].clientX : 0)) - r.left;
  const p = Math.max(0, Math.min(1, x / r.width));
  if (audio.duration) audio.currentTime = p * audio.duration;
  updateSeek(p);
}
seekBar.addEventListener('pointerdown', e => {
  state.seeking = true;
  seekBar.setPointerCapture(e.pointerId);
  seekFromEvent(e);
});
seekBar.addEventListener('pointermove', e => { if (state.seeking) seekFromEvent(e); });
seekBar.addEventListener('pointerup', () => { state.seeking = false; });

audio.addEventListener('play', () => { state.playing = true; updateNowPlaying(); });
audio.addEventListener('pause', () => { state.playing = false; updateNowPlaying(); });
audio.addEventListener('ended', () => nextTrack(true));
audio.addEventListener('loadedmetadata', () => {
  const t = state.queue[state.index];
  if (t) { t.duration = audio.duration; renderLibrary(); }
  $('#durTime').textContent = fmt(audio.duration);
});
audio.addEventListener('timeupdate', () => {
  if (!state.seeking && audio.duration) {
    const p = audio.currentTime / audio.duration;
    updateSeek(p);
    $('#curTime').textContent = fmt(audio.currentTime);
  }
  syncLyrics();
});

$('#fileInput').addEventListener('change', async (e) => {
  const all = Array.from(e.target.files || []);
  const files = all.filter(f =>
    (f.type && f.type.startsWith('audio/')) ||
    /\.(mp3|m4a|aac|wav|flac|ogg|opus)$/i.test(f.name)
  );
  if (!files.length) { e.target.value = ''; return; }
  for (const file of files) {
    const parsed = parseName(file.name);
    const tags = await readTags(file);
    let name = parsed.name, artists = parsed.artists, album = '';
    let cover = null;
    if (tags) {
      if (tags.title) name = tags.title;
      if (tags.artist) artists = tags.artist;
      if (tags.album) album = tags.album;
      if (tags.picture && tags.picture.data) {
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
  }
  e.target.value = '';
  renderLibrary();
});

$('#miniPlayer').addEventListener('click', (e) => {
  if (e.target.closest('button')) return;
  $('#fullPlayer').classList.add('open');
  state.full = true;
});
$('#closeFull').addEventListener('click', () => {
  $('#fullPlayer').classList.remove('open');
  state.full = false;
});
$('#miniPlay').addEventListener('click', (e) => { e.stopPropagation(); togglePlay(); });
$('#miniNext').addEventListener('click', (e) => { e.stopPropagation(); nextTrack(false); });
$('#playBtn').addEventListener('click', togglePlay);
$('#nextBtn').addEventListener('click', () => nextTrack(false));
$('#prevBtn').addEventListener('click', prevTrack);
$('#shuffleBtn').addEventListener('click', (e) => {
  state.shuffle = !state.shuffle;
  e.currentTarget.classList.toggle('on', state.shuffle);
});
$('#repeatBtn').addEventListener('click', (e) => {
  state.repeat = (state.repeat + 1) % 3;
  e.currentTarget.classList.toggle('on', state.repeat > 0);
  e.currentTarget.textContent = state.repeat === 2 ? '🔂' : '↻';
});
$('#lyricsToggle').addEventListener('click', (e) => {
  state.lyricsOn = !state.lyricsOn;
  $('#fullPlayer').classList.toggle('lyrics-on', state.lyricsOn);
  e.currentTarget.classList.toggle('on', state.lyricsOn);
  if (state.lyricsOn && state.index >= 0) loadLyrics(state.queue[state.index]);
});

$('#closeLyrics').addEventListener('click', () => {
  state.lyricsOn = false;
  $('#fullPlayer').classList.remove('lyrics-on');
  $('#lyricsToggle').classList.remove('on');
});

const lyricsView = $('#lyricsView');
lyricsView.addEventListener('touchstart', (e) => {
  state.touchStartY = e.touches[0].clientY;
}, { passive: true });
lyricsView.addEventListener('touchend', (e) => {
  const dy = e.changedTouches[0].clientY - state.touchStartY;
  if (dy > 60) {
    state.lyricsOn = false;
    $('#fullPlayer').classList.remove('lyrics-on');
    $('#lyricsToggle').classList.remove('on');
  }
}, { passive: true });

(async () => {
  try {
    db = await openDB();
    const rows = await dbAll();
    for (const row of rows) {
      if (!row.blob) continue;
      row.url = URL.createObjectURL(row.blob);
      state.library.push(row);
    }
    renderLibrary();
  } catch (e) { renderLibrary(); }
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
})();
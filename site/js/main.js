// Aspen — scroll-scrubbed build film. Vanilla ES modules, one pinned canvas, one rAF loop.
const $ = (s) => document.querySelector(s);
const canvas = $('#film'), ctx = canvas.getContext('2d', { alpha: false });
const track = $('#track'), copyEl = $('#copy'), copyH = $('#copy-h'), copyP = $('#copy-p');
const stylesNav = $('#styles'), playBtn = $('#play'), scrub = $('#scrub'), clock = $('#clock');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const COPY = [
  [0, 1.6, 'Cleared + staked', 'A Palisades-style bluff lot, graded and ready.'],
  [1.6, 4.6, 'Helical steel piles', 'Screwed into the earth: no concrete pour, minimal digging.'],
  [4.6, 9.75, 'All-steel frame', 'Non-combustible structure from the very first beam.'],
  [9.75, 13, 'Rough-ins', 'Power, plumbing and HVAC routed through the frame.'],
  [13, 16.25, 'Weather-tight fast', 'Insulated panels close the house in within days.'],
  [16.25, 20, 'Your style goes on', 'Cladding, roofing and deck, in the look you choose.'],
  [20, 26, 'Glass + doors', 'Wide sliders open the great room to the deck.'],
  [26, 40, 'Built in 30-60 days', 'From first pile to front door. Pick your style.'],
  [40, 54, 'Make it yours', 'Style, palette, finishes and furniture, room by room.'],
];
let M, T, style = 'coastal', keyFrom = null, keyFade = 1;
const NAMES = { farmhouse: 'Farmhouse Modern', coastal: 'Coastal Modern', midcentury: 'Mid-Century Modern' };
const CFG = {
  ext: [{ id: 'warm', name: 'Sand', c: '#d9c3a0' }, { id: 'fog', name: 'Fog', c: '#b9bec2' }, { id: 'char', name: 'Charcoal', c: '#33363a' }],
  kit: [{ id: 'oak', name: 'Oak + travertine', c: '#c9a875' }, { id: 'wal', name: 'Walnut + dark stone', c: '#4a3a30' }, { id: 'wht', name: 'White + terrazzo', c: '#ece8e1' }],
  liv: [{ id: 'soft', name: 'Soft modern', c: '#e4dccf' }, { id: 'lea', name: 'Leather + walnut', c: '#7a4b2c' }, { id: 'lin', name: 'Linen minimal', c: '#cfc8b8' }],
};
const pick = { tab: 'ext', ext: 'warm', kit: 'oak', liv: 'soft' };
const keyOf = () => pick.tab === 'ext' ? `ext-${style}-${pick.ext}` : `${pick.tab}-${pick[pick.tab]}`;
const urlOf = (k) => { const [t, a, b] = k.split('-'); return t === 'ext' ? (b === 'warm' ? `frames/hold/${a}.webp` : `frames/cfg/${a}-${b}.webp`) : `frames/cfg/${t}-${a}.webp`; };
const bank = {};                       // segment id -> array of ImageBitmap|null
const stills = {};                     // style -> ImageBitmap
let dpr = 1, W = 0, H = 0;

const img = async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(url); return createImageBitmap(await r.blob()); };

function resize() {
  dpr = Math.min(devicePixelRatio || 1, 2);
  W = canvas.width = Math.round(innerWidth * dpr); H = canvas.height = Math.round(innerHeight * dpr);
  track.style.height = (T ? 22 * innerHeight : 0) + 'px';
}
function drawCover(bm, alpha = 1, zoom = 1, bw = bm && bm.width, bh = bm && bm.height) {
  if (!bm) return;
  const portrait = H > W * 1.15;
  // portrait phones: the 16:9 film is framed in the upper ~60% of the screen (house centred) instead of being cropped to a sliver
  const s = (portrait ? Math.max(W / bw, (H * 0.6) / bh) : Math.max(W / bw, H / bh)) * zoom;
  const w = bw * s, h = bh * s, y = portrait ? H * 0.1 : (H - h) / 2;
  ctx.globalAlpha = alpha; ctx.drawImage(bm, (W - w) / 2, y, w, h); ctx.globalAlpha = 1;
}
function nearest(arr, i) { for (let d = 0; d < arr.length; d++) { const a = arr[i - d], b = arr[i + d]; if (a) return a; if (b) return b; } return null; }

const vb = document.createElement('video'), vf = document.createElement('video');
for (const [v, src] of [[vb, 'video/build.mp4'], [vf, 'video/fly.mp4']]) { v.muted = true; v.playsInline = true; v.preload = 'auto'; v.setAttribute('playsinline', ''); v.src = src; }
const shared = /[#&]s=/.test(location.hash);   // a shared link lands straight in the configurator (read before the configurator rewrites the hash)
const SEG = { build: [0, 26], hold: [26, 40], fly: [40, 54] };
function seek(v, local) { // keep the decoded frame close to the timeline without flooding the decoder
  local = Math.max(0, Math.min(v.duration ? v.duration - 0.04 : local, local));
  if (!v.seeking && Math.abs(v.currentTime - local) > 0.03) v.currentTime = local;
}
function render(t) {
  if (H > W * 1.15) { ctx.fillStyle = '#0e0f11'; ctx.fillRect(0, 0, W, H); }
  if (t < SEG.build[1]) { if (!playing) seek(vb, t); if (vb.readyState >= 2) { lastB = vb; drawCover(vb, 1, 1, vb.videoWidth, vb.videoHeight); } }
  else if (t < SEG.hold[1]) {
    const k = (t - SEG.hold[0]) / (SEG.hold[1] - SEG.hold[0]), z = 1 + 0.025 * k;
    const cur = stills[keyOf()] || stills[`ext-${style}-warm`];
    if (cmp.on && stills[cmp.base] && stills[keyOf()]) {       // before / after: yours left of the divider, the original right
      drawCover(stills[cmp.base], 1, z); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, cmp.x * W, H); ctx.clip(); drawCover(stills[keyOf()], 1, z); ctx.restore(); drawCmpUI();
    }
    else if (keyFrom && keyFade < 1 && stills[keyFrom]) { drawCover(stills[keyFrom], 1, z); drawCover(cur, keyFade, z); }
    else drawCover(cur, 1, z);
    if (t - SEG.hold[0] < 1 && lastB) { const a = 1 - (t - SEG.hold[0]); drawCover(lastB, a, 1, lastB.videoWidth, lastB.videoHeight); }   // build -> still crossfade
  } else { if (!playing) seek(vf, t - SEG.fly[0]); if (vf.readyState >= 2) drawCover(vf, 1, 1, vf.videoWidth, vf.videoHeight); }
}
let lastB = null;
const cmp = { on: false, x: 0.5, base: '' };
function drawCmpUI() {
  const x = cmp.x * W, r = 20 * dpr;
  ctx.save(); ctx.fillStyle = '#e08a3a'; ctx.fillRect(x - dpr, 0, 2 * dpr, H);
  ctx.beginPath(); ctx.arc(x, H / 2, r, 0, 7); ctx.fillStyle = 'rgba(14,15,17,.72)'; ctx.fill(); ctx.lineWidth = 2 * dpr; ctx.strokeStyle = '#e08a3a'; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.font = `600 ${13 * dpr}px "Chakra Petch",sans-serif`; ctx.textAlign = 'center'; ctx.fillText('◂▸', x, H / 2);
  ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 8 * dpr; ctx.font = `600 ${11 * dpr}px "Chakra Petch",sans-serif`;
  const ly = H * 0.3; if (x > 90 * dpr) { ctx.textAlign = 'right'; ctx.fillText('YOURS', x - 14 * dpr, ly); } if (W - x > 110 * dpr) { ctx.textAlign = 'left'; ctx.fillText('ORIGINAL', x + 14 * dpr, ly); }
  ctx.restore();
}

// ---- timeline state -------------------------------------------------------
let tNow = 0, tTarget = 0, playing = false, userPaused = false, idleTimer = 0, autoTimer = 0, lastTs = 0, selfScroll = false;
const maxScroll = () => Math.max(1, track.offsetHeight - innerHeight);
const inHold = () => tTarget >= SEG.build[1] && tTarget < SEG.hold[1];
function setPlaying(v) { playing = v; playBtn.textContent = v ? '❚❚' : '▶'; playBtn.setAttribute('aria-label', v ? 'Pause' : 'Play'); }
function stopAuto() { setPlaying(false); clearTimeout(autoTimer); clearTimeout(idleTimer); }
function armResume() {
  clearTimeout(idleTimer); if (userPaused || (configuring && inHold())) return;
  idleTimer = setTimeout(() => { if (tTarget >= T - 0.05) tTarget = tNow = 0; setPlaying(true); }, 3000);
}
const cue = $('#cue');
function userInput() { stopAuto(); armResume(); cue.classList.remove('on'); }

function loop(ts) {
  const dt = Math.min(0.1, (ts - lastTs) / 1000 || 0); lastTs = ts;
  if (playing) {
    const inB = tTarget < SEG.build[1] - 0.05, inF = tTarget >= SEG.fly[0] && tTarget < T - 0.05, v = inB ? vb : inF ? vf : null;
    if (v && v.readyState >= 3) { if (v.paused) { v.currentTime = Math.max(0, tTarget - (inB ? 0 : SEG.fly[0])); v.play().catch(() => {}); }
      tTarget = (inB ? 0 : SEG.fly[0]) + v.currentTime; }                 // the video clock drives time: continuous playback
    else if (!v) { vb.pause(); vf.pause(); tTarget = Math.min(T, tTarget + dt); }
    else tTarget = tTarget;                                               // buffering: wait
    tNow = tTarget; if (tTarget >= T - 0.02) setPlaying(false); syncScroll();
  } else { if (!vb.paused) vb.pause(); if (!vf.paused) vf.pause(); }
  if (!playing) tNow += (tTarget - tNow) * Math.min(1, dt * 9);
  render(tNow); hud(tNow);
  requestAnimationFrame(loop);
}
function syncScroll() { selfScroll = true; scrollTo(0, (tTarget / T) * maxScroll()); requestAnimationFrame(() => selfScroll = false); }
addEventListener('scroll', () => { if (selfScroll) return; tTarget = Math.min(T, (scrollY / maxScroll()) * T); userInput(); }, { passive: true });
for (const ev of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(ev, (e) => { if (e.target === playBtn) return; userInput(); }, { passive: true });
playBtn.addEventListener('click', () => {
  if (playing) { userPaused = true; stopAuto(); }
  else { userPaused = false; configuring = false; if (tTarget >= T - 0.05) tTarget = tNow = 0; setPlaying(true); }
});
scrub.addEventListener('input', () => { tTarget = (scrub.value / 1000) * T; syncScroll(); userInput(); });

let lastCopy = -1;
function hud(t) {
  scrub.value = Math.round((t / T) * 1000);
  const s = Math.floor(t); clock.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const i = COPY.findIndex(c => t >= c[0] && t < c[1]);
  if (i !== lastCopy) {
    lastCopy = i; copyEl.classList.remove('on');
    setTimeout(() => { if (i === lastCopy && i >= 0) { copyH.textContent = COPY[i][2]; copyP.textContent = COPY[i][3]; copyEl.classList.add('on'); } }, 450);
  }
  stylesNav.classList.toggle('on', t >= SEG.build[1]);
  const cOn = t >= SEG.build[1] && t < SEG.hold[1]; cfgEl.classList.toggle('on', cOn); document.body.classList.toggle('cfg-on', cOn);
}

// ---- style carousel -------------------------------------------------------
function loadKey(k) { if (stills[k] || stills['_' + k]) return Promise.resolve(); stills['_' + k] = 1; return img(urlOf(k)).then(bm => { stills[k] = bm; }).catch(() => { delete stills['_' + k]; }); }
function showKey(prev) {
  const k = keyOf(); keyFrom = prev; keyFade = 0; if (tTarget < SEG.build[1] || tTarget >= SEG.hold[1]) { tTarget = SEG.hold[0] + 1; syncScroll(); }
  loadKey(k).then(() => { const t0 = performance.now(); (function f() { keyFade = Math.min(1, (performance.now() - t0) / 700); if (keyFade < 1) requestAnimationFrame(f); })(); });
  renderCfg();
}
stylesNav.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b || b.dataset.style === style) return;
  const prev = keyOf(); style = b.dataset.style; pick.tab = 'ext'; pick.ext = pick.ext;
  stylesNav.querySelectorAll('button').forEach(x => x.setAttribute('aria-current', String(x === b)));
  configuring = true; showKey(prev);
});
// ---- configurator ---------------------------------------------------------
const cfgEl = $('#config'), optsEl = $('#opts'), sumEl = $('#sum');
let configuring = false;
const baseKeyOf = () => pick.tab === 'ext' ? `ext-${style}-warm` : pick.tab === 'kit' ? 'kit-oak' : 'liv-soft';
const nameOf = (t, id) => CFG[t].find(o => o.id === id).name;
function summary() { return `${NAMES[style]} · ${nameOf('ext', pick.ext)} exterior · ${nameOf('kit', pick.kit)} kitchen · ${nameOf('liv', pick.liv)} living`; }
const thumbKey = (t, id) => t === 'ext' ? `ext-${style}-${id}` : `${t}-${id}`;
function paintThumb(cv, k) { // cover-crop the generated still into the option chip
  const bm = stills[k]; if (!bm) return; const c = cv.getContext('2d'), s = Math.max(cv.width / bm.width, cv.height / bm.height);
  c.drawImage(bm, (cv.width - bm.width * s) / 2, (cv.height - bm.height * s) / 2, bm.width * s, bm.height * s);
}
const hashOf = () => `#s=${style}&t=${pick.tab}&e=${pick.ext}&k=${pick.kit}&l=${pick.liv}`;
function readHash() {
  const q = new URLSearchParams(location.hash.slice(1)); if (![...q.keys()].length) return;
  if (NAMES[q.get('s')]) style = q.get('s');
  if (['ext', 'kit', 'liv'].includes(q.get('t'))) pick.tab = q.get('t');
  for (const [p, key] of [['e', 'ext'], ['k', 'kit'], ['l', 'liv']]) if (CFG[key].some(o => o.id === q.get(p))) pick[key] = q.get(p);
  stylesNav.querySelectorAll('button').forEach(x => x.setAttribute('aria-current', String(x.dataset.style === style)));
}
function renderCfg() {
  cfgEl.querySelectorAll('.tabs button').forEach(b => { const on = b.dataset.tab === pick.tab; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
  optsEl.replaceChildren(...CFG[pick.tab].map(o => {
    const on = pick[pick.tab] === o.id, b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; b.dataset.id = o.id;
    const k = thumbKey(pick.tab, o.id), cv = document.createElement('canvas'); cv.width = 104; cv.height = 64; cv.className = 'th'; cv.style.background = o.c;
    paintThumb(cv, k); loadKey(k).then(() => paintThumb(cv, k));
    const sw = document.createElement('i'); sw.className = 'sw'; sw.style.background = o.c; b.append(cv, o.name, sw); return b;
  }));
  const rows = [['Style', NAMES[style]], ['Exterior', nameOf('ext', pick.ext)], ['Kitchen', nameOf('kit', pick.kit)], ['Living', nameOf('liv', pick.liv)]];
  sumEl.replaceChildren(...rows.flatMap(([a, v]) => { const l = document.createElement('b'), s = document.createElement('span'); l.textContent = a; s.textContent = v; return [l, s]; }));
  cmp.base = baseKeyOf(); const same = keyOf() === cmp.base; cmpBtn.disabled = same; if (same && cmp.on) setCmp(false);
  cmpLabel(same);
  if (configuring || shared) try { history.replaceState(null, '', hashOf()); } catch (_) {}
}
const cmpBtn = $('#cmp'), cmpX = $('#cmpx');
const cmpLabel = (same = cmpBtn.disabled) => { cmpBtn.textContent = same ? 'Pick an option to compare' : cmp.on ? 'Hide comparison' : 'Compare with original'; };
function setCmp(v) { cmp.on = v; cmpLabel(); cmpBtn.setAttribute('aria-pressed', String(v)); cmpX.hidden = !v; if (v) { configuring = true; if (!inHold()) { tTarget = SEG.hold[0] + 1; syncScroll(); } } }
cmpBtn.addEventListener('click', () => setCmp(!cmp.on));
cmpX.addEventListener('input', () => { cmp.x = cmpX.value / 100; });
let dragging = false; const moveCmp = (e) => { cmp.x = Math.min(0.98, Math.max(0.02, e.clientX / innerWidth)); cmpX.value = Math.round(cmp.x * 100); };
canvas.addEventListener('pointerdown', (e) => { if (!cmp.on || !inHold()) return; dragging = true; canvas.setPointerCapture(e.pointerId); moveCmp(e); });
canvas.addEventListener('pointermove', (e) => { if (dragging) moveCmp(e); });
for (const ev of ['pointerup', 'pointercancel']) canvas.addEventListener(ev, () => { dragging = false; });
function roving(container, sel, e) { // arrow-key navigation for tabs and radios
  const bs = [...container.querySelectorAll(sel)], i = bs.indexOf(document.activeElement); if (i < 0) return;
  const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault();
  const n = bs[(i + d + bs.length) % bs.length]; n.click(); requestAnimationFrame(() => (container.querySelector(sel + '[aria-checked=true],' + sel + '[aria-selected=true]') || n).focus());
}
cfgEl.querySelector('.tabs').addEventListener('keydown', (e) => roving(e.currentTarget, 'button', e));
optsEl.addEventListener('keydown', (e) => roving(optsEl, 'button', e));
cfgEl.querySelector('.tabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const prev = keyOf(); pick.tab = b.dataset.tab; configuring = true; showKey(prev); });
optsEl.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const prev = keyOf(); pick[pick.tab] = b.dataset.id; configuring = true; showKey(prev); });
$('#copyspec').addEventListener('click', async (e) => { const el = e.currentTarget; try { await navigator.clipboard.writeText('Aspen — ' + summary() + '\n' + location.href); el.textContent = 'Copied'; } catch (_) { el.textContent = 'Copy failed'; } setTimeout(() => el.textContent = 'Copy spec + link', 1600); });
readHash(); renderCfg();
stylesNav.addEventListener('keydown', (e) => {
  const bs = [...stylesNav.querySelectorAll('button')], i = bs.indexOf(document.activeElement);
  if (e.key === 'ArrowRight' && i < bs.length - 1) bs[i + 1].focus(); if (e.key === 'ArrowLeft' && i > 0) bs[i - 1].focus();
});


// ---- opener: laptop on the kitchen island, real plan composited by homography, then wipe to the lot ----
const openerEl = $('#opener'), plate = $('#plate'), planEl = $('#plan'), edge = $('#edge');
function homography(w, h, q) { // maps (0,0),(w,0),(w,h),(0,h) -> q ; returns CSS matrix3d
  const src = [[0, 0], [w, 0], [w, h], [0, h]], A = [], b = [];
  src.forEach(([x, y], i) => { const [u, v] = q[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u); A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v); });
  for (let i = 0; i < 8; i++) { let m = i; for (let r = i + 1; r < 8; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r;
    [A[i], A[m]] = [A[m], A[i]]; [b[i], b[m]] = [b[m], b[i]];
    for (let r = 0; r < 8; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let c = i; c < 8; c++) A[r][c] -= f * A[i][c]; b[r] -= f * b[i]; } }
  const [a, bb, c, d, e, f, g, hh] = b.map((v, i) => v / A[i][i]);
  return `matrix3d(${a},${d},0,${g},${bb},${e},0,${hh},0,0,1,0,${c},${f},0,1)`;
}
const ease = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
async function runOpener(firstFrameReady) {
  if (reduce) { openerEl.hidden = true; return; }
  const q = await (await fetch('opener/quad.json')).json();
  const quad = q.quad.map(([x, y]) => [x / q.w * 1920, y / q.h * 1080]);
  await Promise.all([planEl.decode(), $('#lap').decode()].map(p => p.catch(() => {})));
  planEl.style.width = planEl.naturalWidth + 'px'; planEl.style.height = planEl.naturalHeight + 'px';
  planEl.style.transform = homography(planEl.naturalWidth, planEl.naturalHeight, quad);
  const cx = (quad[0][0] + quad[2][0]) / 2, cy = (quad[0][1] + quad[2][1]) / 2;
  let done = false, skipped = false;
  const finish = () => { if (done) return; done = true; openerEl.hidden = true; plate.style.transform = ''; };
  const place = (k) => { // k: push-in 0..1 toward the screen centre
    const vw = innerWidth, vh = innerHeight, base = Math.max(vw / 1920, vh / 1080), sc = base * (1 + 0.55 * k);
    const t0x = vw < 1920 * base ? Math.min(0, Math.max(vw - 1920 * base, vw / 2 - cx * base)) : (vw - 1920 * base) / 2, t0y = (vh - 1080 * base) / 2, t1x = vw / 2 - cx * sc, t1y = vh / 2 - cy * sc;
    plate.style.transform = `translate(${t0x + (t1x - t0x) * k}px,${t0y + (t1y - t0y) * k}px) scale(${sc})`;
  };
  place(0);
  await firstFrameReady;
  const t0 = performance.now(), HOLD = 1300, PUSH = 1000, WIPE = 800;
  document.getElementById('skip').addEventListener('click', () => { skipped = true; });
  await new Promise((res) => {
    (function step(now) {
      const t = now - t0;
      planEl.style.opacity = String(Math.min(1, Math.max(0, (t - 200) / 500)));
      const k = ease(Math.min(1, Math.max(0, (t - HOLD) / PUSH))); place(k);
      const w = Math.min(1, Math.max(0, (t - HOLD - PUSH) / WIPE));
      if (w > 0) { const y = ease(w) * 100; openerEl.style.clipPath = `inset(${y}% 0 0 0)`; edge.style.opacity = '1'; edge.style.top = y + '%'; }
      if (skipped || t >= HOLD + PUSH + WIPE) return res();
      requestAnimationFrame(step);
    })(performance.now());
  });
  finish();
}

// ---- loading --------------------------------------------------------------
async function pool(items, fn, n = 6) { let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; try { await fn(items[k], k); } catch (_) {} } })); }
async function boot() {
  M = { duration: 54 }; T = 54; resize(); addEventListener('resize', resize);
  const opened = runOpener(new Promise((r) => { if (vb.readyState >= 2) r(); else vb.addEventListener('loadeddata', r, { once: true }); }));
  vb.load(); vf.load();
  const stillsReady = Promise.all(['coastal', 'farmhouse', 'midcentury'].map(k => loadKey(`ext-${k}-warm`)));
  stillsReady.then(() => opened).then(() => { const ks = []; for (const st of Object.keys(NAMES)) for (const o of CFG.ext) ks.push(`ext-${st}-${o.id}`); for (const t of ['kit', 'liv']) for (const o of CFG[t]) ks.push(`${t}-${o.id}`); return pool(ks, loadKey, 2); });
  if (reduce) { // no opener, no autoplay: first frame + stills, scrub only
    document.body.classList.add('reduced'); openerEl.hidden = true; tTarget = tNow = 0; stylesNav.classList.add('on');
    copyH.textContent = COPY[0][2]; copyP.textContent = COPY[0][3]; copyEl.classList.add('on'); requestAnimationFrame(loop); return;
  }
  requestAnimationFrame(loop);
  opened.then(() => { if (shared) { configuring = true; tTarget = tNow = SEG.hold[0] + 1; syncScroll(); return; } cue.classList.add('on'); setTimeout(() => cue.classList.remove('on'), 5000); autoTimer = setTimeout(() => setPlaying(true), 3000); });
}
boot();

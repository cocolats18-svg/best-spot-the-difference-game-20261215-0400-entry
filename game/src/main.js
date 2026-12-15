// Second Look Lagoon — a spot-the-difference game in four postcard scenes.
// Click either picture where they differ. Find them all before time runs out.
import { SCENES } from './scenes.js';
import { drawScene } from './draw.js';
import { ensureAudio, sfx } from './audio.js';

const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
const PANEL = { y: 148, w: 570, h: 500, left: 40, right: 670 };
const params = new URLSearchParams(location.search);

const game = {
  mode: 'start', sceneIndex: 0, found: new Set(), score: 0, totalScore: 0,
  mistakes: 0, combo: 0, hints: 3, timeLeft: 0, message: '', shake: 0,
  hintAt: -1, hintUntil: 0, particles: [], marks: [], startedAt: 0,
  unlocked: 1, best: Number(localStorage.getItem('second-look-best') || 0),
  hover: null, lastTickSecond: -1,
};

function scene() { return SCENES[game.sceneIndex]; }

// The right-hand copy: same props, with each difference applied.
function alteredProps() {
  const props = scene().props.map(p => ({ ...p }));
  for (const d of scene().diffs) {
    const p = props[d.at];
    if (d.kind === 'colour') p.c = d.to;
    else if (d.kind === 'hide') p.hidden = true;
    else if (d.kind === 'grow') p.s *= 1.55;
    else if (d.kind === 'shrink') p.s *= 0.6;
    else if (d.kind === 'flip') p.f = p.f ? 0 : 1;
    else if (d.kind === 'move') { p.x += d.dx || 34; p.y += d.dy || 0; }
  }
  return props.filter(p => !p.hidden);
}

function startScene(index, keepTotal = true) {
  game.sceneIndex = index;
  game.found = new Set();
  game.mistakes = 0; game.combo = 0; game.hints = 3;
  game.timeLeft = scene().time;
  game.mode = 'play';
  game.message = `Find ${scene().diffs.length} differences — click either picture.`;
  game.particles = []; game.marks = []; game.hintAt = -1;
  if (!keepTotal) game.totalScore = 0;
  game.score = 0;
}

function remaining() { return scene().diffs.length - game.found.size; }

function clickPicture(px, py) {
  if (game.mode !== 'play') return;
  const diffs = scene().diffs;
  let best = -1, bestDist = 1e9;
  diffs.forEach((d, i) => {
    if (game.found.has(i)) return;
    const p = scene().props[d.at];
    const dist = Math.hypot(px - p.x, py - p.y);
    if (dist < bestDist) { bestDist = dist; best = i; }
  });
  const target = scene().props[diffs[best].at];
  if (bestDist <= Math.max(42, target.s + 18)) {
    game.found.add(best);
    game.combo += 1;
    const gained = 100 + (game.combo - 1) * 25;
    game.score += gained;
    game.message = `Found: ${diffs[best].label}  (+${gained})${game.combo >= 3 ? '  🔥 streak!' : ''}`;
    sfx.found(game.combo);
    if (game.combo >= 3) sfx.streak();
    burst(target.x, target.y);
    if (remaining() === 0) finishScene(true);
  } else {
    game.mistakes += 1; game.combo = 0; game.shake = 9;
    game.timeLeft = Math.max(0, game.timeLeft - 5);
    game.score = Math.max(0, game.score - 30);
    game.marks.push({ x: px, y: py, until: performance.now() + 650 });
    game.message = 'Not there — minus 5 seconds.';
    sfx.miss();
    if (game.timeLeft <= 0) finishScene(false);
  }
}

function burst(x, y) {
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2, v = 0.6 + Math.random() * 2.4;
    game.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, life: 1,
      col: ['#ffd166', '#ef476f', '#06d6a0', '#ffffff'][i % 4] });
  }
}

function finishScene(won) {
  game.mode = won ? 'won' : 'lost';
  if (won) {
    const bonus = Math.round(game.timeLeft) * 5 + game.hints * 50;
    game.score += bonus;
    game.totalScore += game.score;
    game.unlocked = Math.min(SCENES.length, Math.max(game.unlocked, game.sceneIndex + 2));
    game.message = `Scene complete! Time & hint bonus +${bonus}.`;
    sfx.win();
    for (let i = 0; i < 5; i++) burst(90 + i * 100, 110 + (i % 2) * 70);
  } else {
    game.message = `${remaining()} difference${remaining() === 1 ? '' : 's'} stayed hidden.`;
    sfx.lose();
  }
  if (game.totalScore > game.best) {
    game.best = game.totalScore;
    localStorage.setItem('second-look-best', String(game.best));
  }
}

function useHint() {
  if (game.mode !== 'play' || game.hints <= 0) return;
  const open = scene().diffs.map((d, i) => i).filter(i => !game.found.has(i));
  if (!open.length) return;
  game.hints -= 1;
  game.score = Math.max(0, game.score - 60);
  game.hintAt = open[0];
  game.hintUntil = performance.now() + 2200;
  game.message = 'Hint: watch the pulsing corner… (−60)';
  sfx.hint();
}

// ---- drawing the frame -------------------------------------------------

function roundRect(x, y, w, h, r, fill) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
}
function text(str, x, y, size, fill, align = 'left', weight = '700') {
  ctx.fillStyle = fill; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.fillText(str, x, y);
}

function drawPanel(x, props, label) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  roundRect(x - 6, PANEL.y - 6, PANEL.w + 12, PANEL.h + 12, 18, '#f7f0dd');
  ctx.restore();
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, PANEL.y, PANEL.w, PANEL.h, 12); ctx.clip();
  ctx.translate(x, PANEL.y);
  drawScene(ctx, scene(), props);
  // found rings
  for (const i of game.found) {
    const p = scene().props[scene().diffs[i].at];
    const r = Math.min(56, Math.max(30, p.s + 14));
    ctx.strokeStyle = '#e63946'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(p.x, p.y, r + 5, 0, 7); ctx.stroke();
    roundRect(p.x + r - 13, p.y - r - 13, 26, 26, 13, '#e63946');
    text('✓', p.x + r, p.y - r + 1, 17, '#fff', 'center');
  }
  // hint pulse
  if (game.hintAt >= 0 && performance.now() < game.hintUntil) {
    const p = scene().props[scene().diffs[game.hintAt].at];
    const r = 58 + Math.sin(performance.now() / 130) * 12;
    ctx.strokeStyle = 'rgba(255,209,102,.95)'; ctx.lineWidth = 5; ctx.setLineDash([12, 9]);
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.restore();
  roundRect(x + 14, PANEL.y + 12, 118, 34, 17, 'rgba(16,34,46,.78)');
  text(label, x + 73, PANEL.y + 30, 19, '#fff', 'center');
}

function drawHud() {
  text('SECOND LOOK LAGOON', 40, 42, 34, '#f7f0dd');
  text(scene().name, 42, 82, 22, '#9fd8e8', 'left', '400');
  // scene progress dots: filled = cleared or current
  SCENES.forEach((s, i) => {
    ctx.fillStyle = i < game.sceneIndex ? '#06d6a0' : i === game.sceneIndex ? '#ffd166' : 'rgba(255,255,255,.28)';
    ctx.beginPath(); ctx.arc(268 + i * 30, 82, 9, 0, 7); ctx.fill();
    text(String(i + 1), 268 + i * 30, 83, 12, '#10222e', 'center');
  });
  // remaining counter — the heart of the game, kept big
  roundRect(468, 18, 344, 62, 31, remaining() ? '#e63946' : '#2a9d8f');
  text(game.mode === 'start' ? `${scene().diffs.length} differences to find`
    : `${remaining()} remaining  ·  ${game.found.size}/${scene().diffs.length} found`,
    640, 50, 27, '#ffffff', 'center');
  text(`Score ${game.totalScore + game.score}`, 1240, 36, 25, '#f7f0dd', 'right');
  text(`Best ${game.best}   ·   Mistakes ${game.mistakes}`, 1240, 70, 19, '#9fd8e8', 'right', '400');
  // timer bar
  const frac = Math.max(0, game.timeLeft / scene().time);
  roundRect(40, 112, 1200, 16, 8, 'rgba(255,255,255,.16)');
  if (frac > 0) roundRect(40, 112, 1200 * frac, 16, 8, game.timeLeft < 20 ? '#e63946' : '#ffd166');
  text(game.mode === 'play' || game.mode === 'paused' ? `${Math.ceil(game.timeLeft)}s` : '',
    640, 120, 15, '#10222e', 'center');
}

const BUTTONS = [
  { id: 'hint', label: '💡 Hint (H)', x: 40, w: 190 },
  { id: 'pause', label: '⏸ Pause (P)', x: 246, w: 190 },
  { id: 'restart', label: '↻ Restart (R)', x: 452, w: 200 },
  { id: 'menu', label: '☰ Scenes', x: 1050, w: 190 },
];
function drawFooter() {
  text(game.message, 640, 678, 23, '#f7f0dd', 'center', '400');
  for (const b of BUTTONS) {
    const label = b.id === 'hint' ? `💡 Hint ×${game.hints} (H)`
      : b.id === 'pause' && game.mode === 'paused' ? '▶ Resume (P)' : b.label;
    roundRect(b.x, 706, b.w, 56, 14, '#1d4257');
    ctx.strokeStyle = 'rgba(159,216,232,.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(b.x, 706, b.w, 56, 14); ctx.stroke();
    text(label, b.x + b.w / 2, 735, 21, '#eaf6fb', 'center');
  }
  text('Click either picture where they differ', 851, 735, 19, '#9fd8e8', 'center', '400');
}

function drawOverlay() {
  if (game.mode === 'play') return;
  ctx.fillStyle = 'rgba(10,24,34,.42)'; ctx.fillRect(0, 140, 1280, 528);
  roundRect(375, 248, 530, 314, 24, 'rgba(247,240,221,.96)');
  ctx.strokeStyle = '#e4572e'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(375, 248, 530, 314, 24); ctx.stroke();
  if (game.mode === 'start') {
    text('Spot the Difference', 640, 292, 44, '#173a4d', 'center');
    text('Two postcards, almost twins. Click every place', 640, 342, 22, '#33566b', 'center', '400');
    text('they disagree — before the tide-clock runs out.', 640, 372, 22, '#33566b', 'center', '400');
    text('Wrong clicks cost 5 seconds · Hints cost 60 points', 640, 412, 19, '#8a5a3b', 'center', '400');
    roundRect(490, 446, 300, 64, 32, '#e63946');
    text('▶  Start Scene 1', 640, 479, 27, '#fff', 'center');
    text('Keys 1–4 pick a scene · Enter starts', 640, 540, 18, '#33566b', 'center', '400');
  } else if (game.mode === 'paused') {
    text('Paused', 640, 350, 48, '#173a4d', 'center');
    text('Press P or click Resume to keep looking.', 640, 420, 22, '#33566b', 'center', '400');
  } else {
    const won = game.mode === 'won';
    const last = game.sceneIndex === SCENES.length - 1;
    text(won ? (last ? '🏆 Lagoon Master!' : '🎉 Scene Complete!') : '🌊 Time\'s Up!',
      640, 300, 42, '#173a4d', 'center');
    text(game.message, 640, 356, 21, '#33566b', 'center', '400');
    text(`Found ${game.found.size}/${scene().diffs.length} · Mistakes ${game.mistakes} · Score ${game.totalScore + (won ? 0 : game.score)}`,
      640, 398, 22, '#173a4d', 'center');
    roundRect(460, 438, 360, 64, 32, '#e63946');
    text(won && !last ? '▶  Next Scene' : '↻  Play Again', 640, 471, 27, '#fff', 'center');
    text('Enter continues · R restarts this scene', 640, 540, 18, '#33566b', 'center', '400');
  }
}

function line2(x1, y1, x2, y2) {
  ctx.strokeStyle = 'rgba(255,209,102,.9)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

function draw() {
  const grad = ctx.createLinearGradient(0, 0, 0, 800);
  grad.addColorStop(0, '#14384d'); grad.addColorStop(1, '#0c2231');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1280, 800);
  ctx.save();
  if (game.shake > 0) ctx.translate((Math.random() - .5) * game.shake, (Math.random() - .5) * game.shake);
  drawPanel(PANEL.left, scene().props, 'ORIGINAL');
  drawPanel(PANEL.right, alteredProps(), 'TWIN');
  // particles + miss marks, mirrored on both panels
  for (const x0 of [PANEL.left, PANEL.right]) {
    for (const p of game.particles) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.col;
      ctx.beginPath(); ctx.arc(x0 + p.x, PANEL.y + p.y, 4.5, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (const m of game.marks) {
      ctx.strokeStyle = '#e63946'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      const x = x0 + m.x, y = PANEL.y + m.y;
      ctx.beginPath();
      ctx.moveTo(x - 14, y - 14); ctx.lineTo(x + 14, y + 14);
      ctx.moveTo(x + 14, y - 14); ctx.lineTo(x - 14, y + 14);
      ctx.stroke();
    }
  }
  // hover lens: a brass ring mirrored on both pictures so eyes can compare
  if (game.hover && game.mode === 'play') {
    for (const x0 of [PANEL.left, PANEL.right]) {
      const x = x0 + game.hover.x, y = PANEL.y + game.hover.y;
      ctx.strokeStyle = 'rgba(255,209,102,.95)'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(x, y, 34, 0, 7); ctx.stroke();
      ctx.strokeStyle = 'rgba(16,34,46,.65)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(x, y, 38, 0, 7); ctx.stroke();
      line2(x - 10, y, x + 10, y); line2(x, y - 10, x, y + 10);
    }
  }
  ctx.restore();
  drawHud();
  drawFooter();
  drawOverlay();
}

// ---- input & loop ------------------------------------------------------

function toGame(ev) {
  const r = cv.getBoundingClientRect();
  return { x: (ev.clientX - r.left) * 1280 / r.width, y: (ev.clientY - r.top) * 800 / r.height };
}

cv.addEventListener('pointermove', ev => {
  const { x, y } = toGame(ev);
  game.hover = null;
  for (const x0 of [PANEL.left, PANEL.right]) {
    if (x >= x0 && x <= x0 + PANEL.w && y >= PANEL.y && y <= PANEL.y + PANEL.h) {
      game.hover = { x: x - x0, y: y - PANEL.y };
    }
  }
});
cv.addEventListener('pointerleave', () => { game.hover = null; });

cv.addEventListener('pointerdown', ev => {
  ensureAudio();
  const { x, y } = toGame(ev);
  if (game.mode === 'start' || game.mode === 'won' || game.mode === 'lost') {
    if (x > 440 && x < 840 && y > 430 && y < 530) { advance(); return; }
  }
  if (y > 700 && y < 770) {
    const b = BUTTONS.find(b => x >= b.x && x <= b.x + b.w);
    if (b) { pressButton(b.id); return; }
  }
  for (const x0 of [PANEL.left, PANEL.right]) {
    if (x >= x0 && x <= x0 + PANEL.w && y >= PANEL.y && y <= PANEL.y + PANEL.h) {
      clickPicture(x - x0, y - PANEL.y);
      return;
    }
  }
});

function pressButton(id) {
  sfx.click();
  if (id === 'hint') useHint();
  else if (id === 'pause') togglePause();
  else if (id === 'restart') startScene(game.sceneIndex);
  else if (id === 'menu') { game.mode = 'start'; game.found = new Set(); }
}
function togglePause() {
  if (game.mode === 'play') game.mode = 'paused';
  else if (game.mode === 'paused') game.mode = 'play';
}
function advance() {
  sfx.click();
  if (game.mode === 'won' && game.sceneIndex < SCENES.length - 1) startScene(game.sceneIndex + 1);
  else if (game.mode === 'won') startScene(0, false);
  else if (game.mode === 'lost') startScene(game.sceneIndex);
  else startScene(game.sceneIndex, false);
}

window.addEventListener('keydown', ev => {
  ensureAudio();
  const k = ev.key.toLowerCase();
  if (k === 'h') useHint();
  else if (k === 'p' || k === ' ') { ev.preventDefault(); togglePause(); }
  else if (k === 'r') startScene(game.sceneIndex);
  else if (k === 'enter') { if (game.mode !== 'play') advance(); }
  else if (['1', '2', '3', '4'].includes(k)) {
    const i = Number(k) - 1;
    if (i < SCENES.length) startScene(i, false);
  }
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (game.mode === 'play' && !params.has('shot')) {
    game.timeLeft -= dt;
    const whole = Math.ceil(game.timeLeft);
    if (whole <= 10 && whole > 0 && whole !== game.lastTickSecond) {
      game.lastTickSecond = whole; sfx.tick();
    }
    if (game.timeLeft <= 0) { game.timeLeft = 0; finishScene(false); }
  }
  if (game.shake > 0) game.shake = Math.max(0, game.shake - dt * 26);
  game.marks = game.marks.filter(m => m.until > now);
  for (const p of game.particles) { p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.life -= dt * 1.1; }
  game.particles = game.particles.filter(p => p.life > 0);
  draw();
  requestAnimationFrame(frame);
}

// Deterministic staging for screenshots: ?shot=start|play|end
function stageShot(kind) {
  game.sceneIndex = 0;
  game.timeLeft = 96; game.hints = 2; game.mistakes = 1; game.best = 1425;
  if (kind === 'start') {
    game.mode = 'start'; game.mistakes = 0; game.hints = 3;
    game.found = new Set([0, 2, 5]);
    game.message = 'Two postcards, almost twins — can you spot every difference?';
  } else if (kind === 'play') {
    game.mode = 'play';
    game.found = new Set([0, 2, 5]);
    game.score = 350; game.combo = 3;
    game.message = 'Found: the harbour cat is now cream  (+150)';
  } else if (kind === 'end') {
    game.mode = 'won';
    game.found = new Set(scene().diffs.map((_, i) => i));
    game.score = 0; game.totalScore = 1425; game.timeLeft = 54;
    game.message = 'Scene complete! Time & hint bonus +370.';
  }
}
if (params.has('shot')) stageShot(params.get('shot'));
else game.message = 'Two postcards, almost twins — can you spot every difference?';
game.timeLeft = game.timeLeft || scene().time;
requestAnimationFrame(frame);

// Exposed for automated play-testing.
window.__secondLook = { game, startScene, clickPicture, SCENES };

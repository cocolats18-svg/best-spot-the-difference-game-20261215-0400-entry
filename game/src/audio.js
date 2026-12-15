// Tiny WebAudio chimes, created on first user gesture. No audio files.
let ctx = null;
export function ensureAudio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}
function tone(freq, at, dur, type = 'sine', gain = 0.12) {
  if (!ctx) return;
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
export const sfx = {
  found(combo = 1) { tone(660 + combo * 60, 0, 0.16); tone(990 + combo * 60, 0.07, 0.2); },
  miss() { tone(180, 0, 0.18, 'triangle', 0.1); },
  hint() { tone(520, 0, 0.12); tone(780, 0.1, 0.14); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.12, 0.3)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.3, 'triangle')); },
  click() { tone(440, 0, 0.07, 'triangle', 0.06); },
  tick() { tone(1180, 0, 0.05, 'square', 0.035); },
  streak() { [784, 988, 1319].forEach((f, i) => tone(f, i * 0.06, 0.14)); },
};

/** Procedural audio via Web Audio (no audio files, no copyrighted music). Everything is OFF until the user turns it on. */
let ctx;
const ac = () => (ctx ||= new (window.AudioContext || window.webkitAudioContext)());
export function tone(freq, { dur = 0.18, type = 'sine', gain = 0.06, delay = 0 } = {}) {
  try {
    const a = ac(); const o = a.createOscillator(); const g = a.createGain(); const t = a.currentTime + delay;
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
  } catch { /* audio unavailable */ }
}
export const SFX = {
  pop: () => tone(660, { dur: 0.1 }), flip: () => tone(440, { dur: 0.08 }), bad: () => tone(170, { type: 'triangle', dur: 0.25 }),
  good: () => { tone(523, { dur: 0.14 }); tone(784, { dur: 0.22, delay: 0.09 }); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, { delay: i * 0.1, dur: 0.3 })),
};
let timer;
const SCALE = [523.25, 587.33, 659.25, 783.99, 880];
export function startAmbient() {
  if (timer) return;
  const bell = () => tone(SCALE[(Math.random() * SCALE.length) | 0] / (Math.random() < 0.3 ? 2 : 1), { dur: 2.4, gain: 0.022 });
  bell(); timer = setInterval(bell, 1900);
}
export function stopAmbient() { clearInterval(timer); timer = null; }

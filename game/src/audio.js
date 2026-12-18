// EMBERFALL LANTERNS — tiny WebAudio harbour: card flicks, counter chimes,
// burn crackle, weather swells and a soft lantern hum. No audio files;
// everything is synthesised so the game stays offline and self-contained.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); }
    catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensure(); if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.05, freq = 900, delay = 0) {
  if (muted) return;
  const ac = ensure(); if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buffer;
  const filter = ac.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
  const amp = ac.createGain(); amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  play(suit) {
    noise(0.12, 0.05, 1600);
    const base = { ember: 392, tide: 262, gale: 523, stone: 196 }[suit] || 330;
    tone(base, 0.18, 'triangle', 0.07, base * 1.5);
  },
  counter() { tone(880, 0.22, 'sine', 0.09); tone(1318, 0.3, 'sine', 0.07, null, 0.07); },
  chain(n) { for (let i = 0; i < Math.min(n, 5); i++) tone(440 * Math.pow(1.25, i), 0.14, 'triangle', 0.06, null, i * 0.06); },
  hurt() { tone(140, 0.25, 'sawtooth', 0.05, 70); noise(0.15, 0.04, 400); },
  ward() { tone(330, 0.2, 'sine', 0.06, 495); },
  mend() { tone(523, 0.25, 'sine', 0.06); tone(784, 0.3, 'sine', 0.05, null, 0.09); },
  weather() { noise(0.7, 0.045, 600); tone(196, 0.7, 'sine', 0.04, 294); },
  read() { tone(1046, 0.16, 'square', 0.035); tone(1046, 0.16, 'square', 0.035, null, 0.18); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.4, 'triangle', 0.08, null, i * 0.13)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.45, 'sine', 0.08, null, i * 0.16)); },
  click() { tone(700, 0.06, 'triangle', 0.04); },
  draft() { tone(659, 0.2, 'triangle', 0.07); tone(988, 0.3, 'triangle', 0.06, null, 0.1); },
};

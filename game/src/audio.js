// Tidebinder — synthesized WebAudio sound effects. No audio files: every
// sound is a few oscillators / filtered noise, created on first user gesture.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (muted) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, { type = 'sine', gain = 0.16, slide = 0, delay = 0 } = {}) {
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur, { gain = 0.14, freq = 900, delay = 0 } = {}) {
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const g = ac.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t);
}

export const sfx = {
  click: () => tone(620, 0.06, { type: 'triangle', gain: 0.08 }),
  select: () => { tone(520, 0.08, { type: 'triangle', gain: 0.1 }); tone(780, 0.09, { type: 'triangle', gain: 0.08, delay: 0.05 }); },
  playCard: () => noise(0.18, { gain: 0.12, freq: 1600 }),
  hit: () => { noise(0.16, { gain: 0.2, freq: 420 }); tone(150, 0.18, { type: 'sine', gain: 0.22, slide: -70 }); },
  bigHit: () => { noise(0.3, { gain: 0.26, freq: 300 }); tone(96, 0.34, { type: 'sine', gain: 0.3, slide: -40 }); },
  block: () => { tone(880, 0.12, { type: 'triangle', gain: 0.12 }); tone(1320, 0.1, { type: 'sine', gain: 0.07, delay: 0.03 }); },
  hurt: () => tone(220, 0.22, { type: 'sawtooth', gain: 0.1, slide: -90 }),
  venom: () => { tone(340, 0.2, { type: 'sine', gain: 0.1, slide: 160 }); noise(0.14, { gain: 0.06, freq: 2400 }); },
  buff: () => { tone(440, 0.14, { type: 'triangle', gain: 0.1 }); tone(660, 0.16, { type: 'triangle', gain: 0.1, delay: 0.09 }); },
  coin: () => { tone(1245, 0.09, { type: 'square', gain: 0.05 }); tone(1865, 0.16, { type: 'square', gain: 0.045, delay: 0.07 }); },
  heal: () => { tone(523, 0.22, { type: 'sine', gain: 0.1 }); tone(784, 0.3, { type: 'sine', gain: 0.1, delay: 0.12 }); },
  draw: () => noise(0.1, { gain: 0.07, freq: 2100 }),
  turn: () => tone(392, 0.14, { type: 'triangle', gain: 0.1, slide: 60 }),
  die: () => { tone(300, 0.4, { type: 'sawtooth', gain: 0.1, slide: -210 }); noise(0.3, { gain: 0.1, freq: 500 }); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.32, { type: 'triangle', gain: 0.12, delay: i * 0.13 })),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.36, { type: 'triangle', gain: 0.11, delay: i * 0.16 })),
};

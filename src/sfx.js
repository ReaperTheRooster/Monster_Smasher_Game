// Procedural SFX — Web Audio API, no audio files required

let ctx = null;

function getCtx() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); }
    catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function playNoise(c, duration, vol) {
  const len = Math.ceil(c.sampleRate * duration);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  const g = c.createGain();
  const t = c.currentTime;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  src.connect(g); g.connect(c.destination);
  src.start(t); src.stop(t + duration);
}

function playTone(c, freq, endFreq, type, vol, duration, filterHz) {
  const o = c.createOscillator();
  const g = c.createGain();
  const t = c.currentTime;
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(endFreq, 1), t + duration);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  if (filterHz) {
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = filterHz;
    o.connect(f); f.connect(g);
  } else {
    o.connect(g);
  }
  g.connect(c.destination);
  o.start(t); o.stop(t + duration + 0.01);
}

// Hammer swing + crack — plays on every attack hit
export function sfxSmash() {
  const c = getCtx(); if (!c) return;
  playTone(c, 200, 40, 'sine', 0.65, 0.18);
  playNoise(c, 0.07, 0.2);
}

// Wet splat — plays once per enemy killed
export function sfxKill() {
  const c = getCtx(); if (!c) return;
  playTone(c, 270, 55, 'sawtooth', 0.5, 0.25, 900);
  playNoise(c, 0.1, 0.3);
}

// Heavy metallic thud — boss takes damage but survives
export function sfxBossHit() {
  const c = getCtx(); if (!c) return;
  playTone(c, 130, 35, 'square', 0.55, 0.4);
  playNoise(c, 0.16, 0.45);
}

// Big explosion rumble — boss dies
export function sfxBossDie() {
  const c = getCtx(); if (!c) return;
  playNoise(c, 1.4, 0.8);
  playTone(c, 80, 18, 'sine', 0.7, 1.3);
}

// Harsh buzz — player takes damage
export function sfxPlayerHurt() {
  const c = getCtx(); if (!c) return;
  playTone(c, 440, 440, 'square', 0.28, 0.3);
  playTone(c, 450, 450, 'square', 0.2, 0.3);
}

// Ascending ding trio — combo achieved
export function sfxCombo() {
  const c = getCtx(); if (!c) return;
  const now = c.currentTime;
  [440, 554, 659].forEach((freq, i) => {
    const o = c.createOscillator();
    const g = c.createGain();
    const t = now + i * 0.08;
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.28, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + 0.22);
  });
}

// Four-note ascending fanfare — level complete
export function sfxLevelClear() {
  const c = getCtx(); if (!c) return;
  const now = c.currentTime;
  [523, 659, 784, 1047].forEach((freq, i) => {
    const o = c.createOscillator();
    const g = c.createGain();
    const t = now + i * 0.13;
    o.type = 'square'; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.2, t + 0.03);
    g.gain.setValueAtTime(0.18, t + 0.09);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + 0.38);
  });
}

// Sharp gun pop — bullet fired (Level 4)
export function sfxShoot() {
  const c = getCtx(); if (!c) return;
  playTone(c, 1000, 200, 'square', 0.2, 0.06);
  playNoise(c, 0.04, 0.25);
}

// Small thump — bullet hits enemy (Level 4)
export function sfxBulletHit() {
  const c = getCtx(); if (!c) return;
  playTone(c, 300, 80, 'sine', 0.35, 0.12);
  playNoise(c, 0.05, 0.16);
}

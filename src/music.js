// Procedural creepy theme — Web Audio API, no audio files required

let ctx = null;
let master = null;
let running = false;
let loopTimer = null;

// Frequencies (Hz) for a descending A-minor horror melody
const N = {
  A1: 55, E2: 82.4, A2: 110, Bb2: 116.54, C3: 130.81,
  D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61,
  G3: 196, Ab3: 207.65, A3: 220,
};

// [frequency, beats]
const MELODY = [
  [N.A3,  1.5], [N.G3,  0.5], [N.F3,  1],   [N.E3, 1],
  [N.Eb3, 2],
  [N.D3,  1.5], [N.C3,  0.5], [N.Bb2, 1],
  [N.A2,  3],
  [N.F3,  1],   [N.Ab3, 0.5], [N.G3,  0.5], [N.E3, 1],
  [N.Eb3, 1],   [N.D3,  1],
  [N.C3,  1],   [N.Bb2, 0.5], [N.A2,  0.5],
  [N.A2,  2.5],
];

const BPM = 52;
const BEAT = 60 / BPM;
const TOTAL_BEATS = MELODY.reduce((s, [, b]) => s + b, 0);
const TOTAL_SEC   = TOTAL_BEATS * BEAT;

// ── helpers ──────────────────────────────────────────────────────

function makeReverb(len = 3.5, decay = 1.8) {
  const conv = ctx.createConvolver();
  const buf  = ctx.createBuffer(2, Math.floor(ctx.sampleRate * len), ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < d.length; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, decay);
    }
  }
  conv.buffer = buf;
  return conv;
}

function note(freq, start, dur, dest, type = 'sine', vol = 0.28, detune = 0) {
  if (!running || !ctx) return;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  osc.detune.value = detune;
  env.gain.setValueAtTime(0, start);
  env.gain.linearRampToValueAtTime(vol, start + Math.min(0.1, dur * 0.12));
  env.gain.setValueAtTime(vol * 0.65, start + dur * 0.55);
  env.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(env);
  env.connect(dest);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

// ── layers ───────────────────────────────────────────────────────

function scheduleBass(t0) {
  const g = ctx.createGain();
  g.gain.value = 0.18;
  g.connect(master);

  // deep A1 drone
  note(N.A1, t0, TOTAL_SEC + 1, g, 'sine', 0.18);
  // hollow fifth
  note(N.E2, t0 + 1.5, TOTAL_SEC - 1, g, 'sine', 0.10);

  // slow tremolo via LFO
  const lfo     = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.frequency.value = 0.35;
  lfoGain.gain.value  = 0.06;
  lfo.connect(lfoGain);
  lfoGain.connect(g.gain);
  lfo.start(t0);
  lfo.stop(t0 + TOTAL_SEC + 1.5);
}

function scheduleMelody(t0) {
  const rev = makeReverb(3.5, 1.8);
  const wet = ctx.createGain();
  wet.gain.value = 0.45;
  rev.connect(wet);
  wet.connect(master);

  const dry = ctx.createGain();
  dry.gain.value = 0.22;
  dry.connect(master);

  let t = t0;
  for (const [freq, beats] of MELODY) {
    const dur = beats * BEAT;
    note(freq, t,        dur * 0.88, rev, 'sine', 0.32);
    note(freq, t + 0.02, dur * 0.65, dry, 'sine', 0.10, 5); // slight detune layer
    t += dur;
  }
}

function scheduleAmbient(t0) {
  const rev = makeReverb(6, 1.2);
  const g   = ctx.createGain();
  g.gain.value = 0.05;
  rev.connect(g);
  g.connect(master);

  // Very high eerie overtones — barely audible shimmer
  note(N.A3 * 3,  t0,       TOTAL_SEC,       rev, 'sine', 0.04);
  note(N.E3 * 4,  t0 + 2,   TOTAL_SEC - 2,   rev, 'sine', 0.03);
  note(N.Eb3 * 5, t0 + 4.5, TOTAL_SEC - 4.5, rev, 'sine', 0.025);

  // Mid-loop dissonant stab for unease
  const stabAt = t0 + TOTAL_SEC * 0.55;
  note(N.Eb3, stabAt, BEAT * 0.4, rev, 'sawtooth', 0.06);
}

// ── public API ───────────────────────────────────────────────────

function startLoop() {
  if (!running || !ctx) return;
  const t0 = ctx.currentTime + 0.05;
  scheduleBass(t0);
  scheduleMelody(t0);
  scheduleAmbient(t0);
  loopTimer = setTimeout(startLoop, (TOTAL_SEC - 0.15) * 1000);
}

export function startMusic() {
  if (running) return;
  running = true;

  try {
    ctx    = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.setValueAtTime(0, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.65, ctx.currentTime + 3);
    master.connect(ctx.destination);

    const tryStart = () => {
      if (ctx.state === 'running') {
        startLoop();
      } else {
        ctx.resume().then(startLoop).catch(() => {
          const go = () => { ctx.resume().then(startLoop); };
          window.addEventListener('keydown', go, { once: true });
          window.addEventListener('click',   go, { once: true });
        });
      }
    };
    tryStart();
  } catch {
    running = false;
  }
}

export function stopMusic() {
  running = false;
  clearTimeout(loopTimer);
  if (master && ctx) {
    master.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.8);
    setTimeout(() => {
      try { ctx.close(); } catch {}
      ctx = null;
      master = null;
    }, 2200);
  }
}

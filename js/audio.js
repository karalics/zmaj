window.ZmajAudio = (() => {
  let ctx = null;
  let muted = false;
  let masterGain = null;
  let engineNodes = null;

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : 0.42;
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function setMuted(val) {
    muted = !!val;
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(muted ? 0 : 0.42, ctx.currentTime, 0.05);
    }
  }

  function isMuted() {
    return muted;
  }

  function startEngine() {
    const c = ensureContext();
    if (!c || engineNodes) return;

    const osc1 = c.createOscillator();
    const osc2 = c.createOscillator();
    const throb = c.createOscillator();
    const throbGain = c.createGain();
    const filter = c.createBiquadFilter();
    const engGain = c.createGain();

    osc1.type = 'sawtooth';
    osc2.type = 'triangle';
    throb.type = 'sine';

    osc1.frequency.value = 74;
    osc2.frequency.value = 148;
    throb.frequency.value = 22;
    throbGain.gain.value = 12;

    throb.connect(throbGain);
    throbGain.connect(osc1.frequency);

    filter.type = 'lowpass';
    filter.frequency.value = 290;
    filter.Q.value = 1.6;

    engGain.gain.value = 0.001;

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(engGain);
    engGain.connect(masterGain);

    osc1.start();
    osc2.start();
    throb.start();

    engGain.gain.setTargetAtTime(0.22, c.currentTime, 0.25);
    engineNodes = { osc1, osc2, throb, filter, engGain };
  }

  function stopEngine() {
    if (!engineNodes || !ctx) return;
    const now = ctx.currentTime;
    try {
      engineNodes.engGain.gain.setTargetAtTime(0.0001, now, 0.12);
      const nodes = engineNodes;
      engineNodes = null;
      setTimeout(() => {
        try {
          nodes.osc1.stop();
          nodes.osc2.stop();
          nodes.throb.stop();
        } catch (_) {}
      }, 350);
    } catch (_) {
      engineNodes = null;
    }
  }

  function updateEngine(speedRatio, climbing, damaged, rolling) {
    if (!engineNodes || !ctx) return;
    const now = ctx.currentTime;
    const base = 64 + speedRatio * 54 + (climbing ? 8 : 0) + (rolling ? 18 : 0);
    const jitter = damaged ? (Math.random() - 0.5) * 16 : 0;
    engineNodes.osc1.frequency.setTargetAtTime(base + jitter, now, 0.06);
    engineNodes.osc2.frequency.setTargetAtTime((base + jitter) * 2.02, now, 0.06);
    engineNodes.throb.frequency.setTargetAtTime(14 + speedRatio * 16, now, 0.08);
    engineNodes.filter.frequency.setTargetAtTime(220 + speedRatio * 260 + (damaged ? -40 : 0), now, 0.08);
    const targetVol = damaged ? 0.15 + Math.random() * 0.06 : 0.22 + speedRatio * 0.07;
    engineNodes.engGain.gain.setTargetAtTime(targetVol, now, 0.08);
  }

  function createNoiseBuffer(duration) {
    const length = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  function playMG() {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;

    // Punchy percussion click + short filtered crack for twin Darne MGs
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(190 + Math.random() * 45, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.055);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

    const noise = c.createBufferSource();
    noise.buffer = createNoiseBuffer(0.07);
    const nf = c.createBiquadFilter();
    nf.type = 'bandpass';
    nf.frequency.value = 1400 + Math.random() * 500;
    nf.Q.value = 0.9;
    const ng = c.createGain();
    ng.gain.setValueAtTime(0.16, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

    osc.connect(gain).connect(masterGain);
    noise.connect(nf).connect(ng).connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.07);
    noise.start(now);
  }

  function playEnemyMG() {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(145 + Math.random() * 35, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.06);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain).connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.075);
  }

  function playHit() {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520 + Math.random() * 220, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.06);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(g).connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.075);
  }

  function playPlayerHit() {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.16);
    g.gain.setValueAtTime(0.28, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(g).connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  function playExplosion(large = false) {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const dur = large ? 0.72 : 0.42;

    const noise = c.createBufferSource();
    noise.buffer = createNoiseBuffer(dur);
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(large ? 680 : 950, now);
    filter.frequency.exponentialRampToValueAtTime(65, now + dur);

    const ng = c.createGain();
    ng.gain.setValueAtTime(large ? 0.48 : 0.32, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + dur);

    const sub = c.createOscillator();
    const sg = c.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(large ? 110 : 135, now);
    sub.frequency.exponentialRampToValueAtTime(28, now + (large ? 0.45 : 0.28));
    sg.gain.setValueAtTime(large ? 0.45 : 0.32, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + (large ? 0.48 : 0.3));

    noise.connect(filter).connect(ng).connect(masterGain);
    sub.connect(sg).connect(masterGain);
    noise.start(now);
    sub.start(now);
    sub.stop(now + dur);
  }

  function playRoll() {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const noise = c.createBufferSource();
    noise.buffer = createNoiseBuffer(0.36);
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(420, now);
    filter.frequency.exponentialRampToValueAtTime(1550, now + 0.16);
    filter.frequency.exponentialRampToValueAtTime(280, now + 0.36);
    filter.Q.value = 1.8;
    const g = c.createGain();
    g.gain.setValueAtTime(0.01, now);
    g.gain.linearRampToValueAtTime(0.24, now + 0.09);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    noise.connect(filter).connect(g).connect(masterGain);
    noise.start(now);
  }

  function playLoop() {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const noise = c.createBufferSource();
    noise.buffer = createNoiseBuffer(0.85);
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(280, now);
    filter.frequency.exponentialRampToValueAtTime(1150, now + 0.42);
    filter.frequency.exponentialRampToValueAtTime(240, now + 0.85);
    filter.Q.value = 2.1;
    const g = c.createGain();
    g.gain.setValueAtTime(0.02, now);
    g.gain.linearRampToValueAtTime(0.26, now + 0.25);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
    noise.connect(filter).connect(g).connect(masterGain);
    noise.start(now);
  }

  function playDodge() {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.setValueAtTime(920, now + 0.06);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g).connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  function playPickup() {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const freqs = [440, 554.37, 659.25];
    freqs.forEach((f, idx) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + idx * 0.06);
      g.gain.setValueAtTime(0.14, now + idx * 0.06);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.18);
      osc.connect(g).connect(masterGain);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.2);
    });
  }

  function playRadioBeep() {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    [880, 1180].forEach((f, i) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(f, now + i * 0.07);
      g.gain.setValueAtTime(0.06, now + i * 0.07);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.06);
      osc.connect(g).connect(masterGain);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.07);
    });
  }

  function playBombImpact() {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const sub = c.createOscillator();
    const g = c.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(95, now);
    sub.frequency.exponentialRampToValueAtTime(24, now + 0.65);
    g.gain.setValueAtTime(0.5, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
    sub.connect(g).connect(masterGain);
    sub.start(now);
    sub.stop(now + 0.72);
    playExplosion(true);
  }

  function playUiClick() {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.05);
    g.gain.setValueAtTime(0.1, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(g).connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  return {
    ensureContext,
    setMuted,
    isMuted,
    startEngine,
    stopEngine,
    updateEngine,
    playMG,
    playEnemyMG,
    playHit,
    playPlayerHit,
    playExplosion,
    playRoll,
    playLoop,
    playDodge,
    playPickup,
    playRadioBeep,
    playBombImpact,
    playUiClick
  };
})();

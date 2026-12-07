// All sound is synthesised with WebAudio: no audio files, no network.
// A tiny synth: blips, chimes, footsteps, a winding ratchet and a win fanfare.
// Mute is a plain flag; nothing is fetched or decoded.

export function createAudio() {
  let ctx = null;
  let muted = false;
  let ambientNodes = null;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = null) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, vol, when = 0, lowpass = 1200) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + when;
    const len = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start(t0);
  }

  return {
    unlock() { ensure(); },
    get muted() { return muted; },
    toggleMute() {
      muted = !muted;
      if (muted && ambientNodes) {
        try { ambientNodes.osc.stop(); } catch { /* already stopped */ }
        ambientNodes = null;
      }
      return muted;
    },
    click() { tone(660, 0.07, 'triangle', 0.12); },
    step() { noise(0.05, 0.05, 0, 500); },
    pickup() { tone(520, 0.09, 'sine', 0.16); tone(780, 0.12, 'sine', 0.14, 0.07); },
    error() { tone(180, 0.16, 'square', 0.07, 0, 140); },
    chime() { tone(880, 0.3, 'sine', 0.14); tone(1318, 0.4, 'sine', 0.1, 0.1); },
    unlockDoor() {
      tone(240, 0.1, 'square', 0.08);
      tone(320, 0.1, 'square', 0.08, 0.12);
      tone(480, 0.22, 'triangle', 0.12, 0.24);
    },
    water() { noise(0.5, 0.09, 0, 2400); tone(300, 0.4, 'sine', 0.05, 0.05, 520); },
    grow() {
      tone(392, 0.18, 'sine', 0.12);
      tone(523, 0.18, 'sine', 0.12, 0.12);
      tone(659, 0.3, 'sine', 0.12, 0.24);
      tone(784, 0.5, 'sine', 0.1, 0.36);
    },
    wind() {
      for (let i = 0; i < 8; i++) tone(500 + i * 60, 0.06, 'square', 0.06, i * 0.09);
    },
    fanfare() {
      const notes = [523, 659, 784, 1046, 784, 1046, 1318];
      notes.forEach((n, i) => tone(n, 0.35, 'triangle', 0.16, i * 0.16));
      tone(262, 1.2, 'sine', 0.08, 0);
      tone(523, 1.2, 'sine', 0.06, 0.2);
    },
    startAmbient() {
      if (muted || ambientNodes) return;
      const ac = ensure();
      if (!ac) return;
      const osc = ac.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = 55;
      const gain = ac.createGain();
      gain.gain.value = 0.02;
      const lfo = ac.createOscillator();
      lfo.frequency.value = 0.12;
      const lfoGain = ac.createGain();
      lfoGain.gain.value = 0.01;
      lfo.connect(lfoGain).connect(gain.gain);
      osc.connect(gain).connect(ac.destination);
      osc.start();
      lfo.start();
      ambientNodes = { osc, lfo };
    },
  };
}

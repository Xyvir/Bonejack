// Web Audio API Audio Synthesizer for Domino SFX

let audioCtx: AudioContext | null = null;
let isMuted = false;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function toggleAudioMute(): boolean {
  isMuted = !isMuted;
  return isMuted;
}

export function getAudioIsMuted(): boolean {
  return isMuted;
}

/**
 * Plays a realistic domino clack sound on tile draw/placement.
 */
export function playClackSound() {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;

    // 1. Transient click/impact (noise burst through bandpass)
    const bufferSize = Math.floor(ctx.sampleRate * 0.035); // 35ms noise
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(2200 + (Math.random() * 400 - 200), now);
    noiseFilter.Q.setValueAtTime(3.5, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.35, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(ctx.destination);

    noise.start(now);
    noise.stop(now + 0.035);

    // 2. High Ceramic/Wood Body Resonance
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(1300 + Math.random() * 250, now);
    osc1.frequency.exponentialRampToValueAtTime(550, now + 0.045);

    gain1.gain.setValueAtTime(0.25, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    osc1.connect(gain1);
    gain1.connect(ctx.destination);

    osc1.start(now);
    osc1.stop(now + 0.045);

    // 3. Secondary quick echo/bounce clack
    const now2 = now + 0.018 + Math.random() * 0.008;
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(1700 + Math.random() * 300, now2);
    gain2.gain.setValueAtTime(0.18, now2);
    gain2.gain.exponentialRampToValueAtTime(0.001, now2 + 0.025);

    osc2.connect(gain2);
    gain2.connect(ctx.destination);

    osc2.start(now2);
    osc2.stop(now2 + 0.03);
  } catch (e) {
    console.warn('Error playing clack sound:', e);
  }
}

/**
 * Plays a low brassy horn SFX when busting.
 */
export function playBustSound() {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const duration = 0.65;

    // Dual detuned sawtooth oscillators + sub oscillator
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const subOsc = ctx.createOscillator();

    osc1.type = 'sawtooth';
    osc2.type = 'sawtooth';
    subOsc.type = 'sine';

    // Pitch droop down (foghorn / low warning horn)
    const startFreq = 85; // ~F2
    const endFreq = 60; // ~B1

    osc1.frequency.setValueAtTime(startFreq, now);
    osc1.frequency.exponentialRampToValueAtTime(endFreq, now + duration);

    osc2.frequency.setValueAtTime(startFreq * 1.018, now); // detune
    osc2.frequency.exponentialRampToValueAtTime(endFreq * 1.018, now + duration);

    subOsc.frequency.setValueAtTime(startFreq / 2, now);
    subOsc.frequency.exponentialRampToValueAtTime(endFreq / 2, now + duration);

    // Filter sweep for brassy "wah" effect
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.setValueAtTime(4.5, now);
    filter.frequency.setValueAtTime(250, now);
    filter.frequency.exponentialRampToValueAtTime(850, now + 0.1);
    filter.frequency.exponentialRampToValueAtTime(150, now + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.3, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc1.connect(filter);
    osc2.connect(filter);
    subOsc.connect(gain);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    subOsc.start(now);

    osc1.stop(now + duration);
    osc2.stop(now + duration);
    subOsc.stop(now + duration);
  } catch (e) {
    console.warn('Error playing bust sound:', e);
  }
}

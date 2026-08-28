// Web Audio API & Speech Synthesis based Emergency Seismic Alarm System

let audioCtx: AudioContext | null = null;
let sirenOscillator1: OscillatorNode | null = null;
let sirenOscillator2: OscillatorNode | null = null;
let sirenGain: GainNode | null = null;
let lfoOscillator: OscillatorNode | null = null;
let lfoGain: GainNode | null = null;
let isPlaying = false;
let speechInterval: any = null;

function getAudioContext(): AudioContext {
  if (!audioCtx || audioCtx.state === 'closed') {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Starts the realistic continuous Seismic Emergency Siren with voice warning
 */
export function startSeismicAlertSound(): void {
  if (isPlaying) return;

  try {
    const ctx = getAudioContext();
    isPlaying = true;

    // Master gain
    sirenGain = ctx.createGain();
    sirenGain.gain.setValueAtTime(0.15, ctx.currentTime);
    sirenGain.connect(ctx.destination);

    // Primary oscillating siren (Two-tone modulated wave between 600Hz and 1000Hz)
    sirenOscillator1 = ctx.createOscillator();
    sirenOscillator1.type = 'sawtooth';
    sirenOscillator1.frequency.setValueAtTime(750, ctx.currentTime);

    // Secondary sub-oscillator for dramatic acoustic depth (375Hz)
    sirenOscillator2 = ctx.createOscillator();
    sirenOscillator2.type = 'sine';
    sirenOscillator2.frequency.setValueAtTime(375, ctx.currentTime);

    // LFO (Low Frequency Oscillator) to modulate pitch up and down like an emergency civil defense siren
    lfoOscillator = ctx.createOscillator();
    lfoOscillator.type = 'sine';
    lfoOscillator.frequency.setValueAtTime(0.7, ctx.currentTime); // 0.7 Hz cycle (approx 1.4s per whoop)

    lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(250, ctx.currentTime); // Frequency variation of ±250 Hz

    // Connect LFO to pitch of primary oscillator
    lfoOscillator.connect(lfoGain);
    lfoGain.connect(sirenOscillator1.frequency);

    // Connect oscillators to master gain
    sirenOscillator1.connect(sirenGain);
    sirenOscillator2.connect(sirenGain);

    const now = ctx.currentTime;
    sirenOscillator1.start(now);
    sirenOscillator2.start(now);
    lfoOscillator.start(now);

    // Voice announcement using Spanish Speech Synthesis
    speakSeismicWarning();
    speechInterval = setInterval(() => {
      if (isPlaying) {
        speakSeismicWarning();
      }
    }, 9000);
  } catch (err) {
    console.error('Failed to start seismic sound via Web Audio:', err);
  }
}

function speakSeismicWarning(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(
        '¡Alerta sísmica! ¡Alerta sísmica! Inicie protocolo de evacuación hacia los puntos de encuentro de inmediato.'
      );
      utterance.lang = 'es-ES';
      utterance.rate = 1.05;
      utterance.pitch = 1.1;
      utterance.volume = 0.9;
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn('Speech synthesis error:', e);
    }
  }
}

/**
 * Stops the siren and cancels any speech synthesis
 */
export function stopSeismicAlertSound(): void {
  isPlaying = false;

  if (speechInterval) {
    clearInterval(speechInterval);
    speechInterval = null;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch (_) {}
  }

  if (sirenGain && audioCtx) {
    try {
      sirenGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.05);
    } catch (_) {}
  }

  setTimeout(() => {
    try {
      if (sirenOscillator1) {
        sirenOscillator1.stop();
        sirenOscillator1.disconnect();
        sirenOscillator1 = null;
      }
      if (sirenOscillator2) {
        sirenOscillator2.stop();
        sirenOscillator2.disconnect();
        sirenOscillator2 = null;
      }
      if (lfoOscillator) {
        lfoOscillator.stop();
        lfoOscillator.disconnect();
        lfoOscillator = null;
      }
      if (lfoGain) {
        lfoGain.disconnect();
        lfoGain = null;
      }
      if (sirenGain) {
        sirenGain.disconnect();
        sirenGain = null;
      }
    } catch (err) {
      console.warn('Error stopping sound nodes:', err);
    }
  }, 100);
}

export function isSeismicAlertPlaying(): boolean {
  return isPlaying;
}

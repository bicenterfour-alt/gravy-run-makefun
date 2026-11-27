// Sound, made on the fly with oscillators: no audio files, so the game stays small and loads offline. The browser
// only lets sound start after a gesture, so the context is built on the first flap.

let context = null;

/** Build the audio context on the first player gesture; silent and harmless if the browser refuses. */
export function wakeAudio() {
  if (context !== null) return;
  try {
    context = new (window.AudioContext || window.webkitAudioContext)();
  } catch {
    context = null;
  }
}

/** One short tone. */
function tone(startFrequency, endFrequency, seconds, type, gain) {
  if (context === null) return;
  const now = context.currentTime;
  const oscillator = context.createOscillator();
  const level = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(startFrequency, now);
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), now + seconds);
  level.gain.setValueAtTime(gain, now);
  level.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  oscillator.connect(level).connect(context.destination);
  oscillator.start(now);
  oscillator.stop(now + seconds);
}

/** Wings beating. */
export function playFlap() {
  tone(420, 760, 0.12, 'square', 0.05);
}

/** Corn collected. */
export function playCorn() {
  tone(880, 1320, 0.14, 'triangle', 0.07);
}

/** A hit: the farmer gains. */
export function playHit() {
  tone(240, 70, 0.3, 'sawtooth', 0.09);
}

/** The run is over. */
export function playCaught() {
  tone(300, 60, 0.7, 'sawtooth', 0.1);
}

/** Over the fence. */
export function playEscaped() {
  tone(520, 1180, 0.5, 'triangle', 0.09);
}

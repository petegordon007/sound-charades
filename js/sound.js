// The game's sounds and vibration. Knows nothing about the rules or the page.
//
// There are no sound files: the browser makes each note itself, using a feature
// called Web Audio. An "oscillator" makes a steady tone, and a "gain" is its
// volume control. Each note goes: oscillator → gain → speakers.

let audio = null;     // the browser's sound system, made on the first tap
let soundOn = true;   // the choice in Settings

export function setSoundOn(isOn) {
  soundOn = isOn;
}

// Browsers stay silent until the player taps something, and iPhones can pause
// sound again when the screen locks. So main.js calls this on every tap.
export function wakeSound() {
  if (!window.AudioContext) return; // a very old browser: stay silent
  if (!audio) audio = new AudioContext();
  if (audio.state !== 'running') audio.resume();
}

// A short, quiet tick for each of the last seconds.
export function playTick() {
  playNote({ pitch: 880, length: 0.07, volume: 0.15, wave: 'triangle' });
  vibrate(40);
}

// Two low notes, going down: time's up.
export function playTimeUp() {
  playNote({ pitch: 392, length: 0.25, volume: 0.12, wave: 'square' });
  playNote({ pitch: 262, length: 0.6, volume: 0.12, wave: 'square', delay: 0.22 });
  vibrate([200, 100, 400]); // buzz, pause, long buzz
}

// Two bright notes, going up: a correct guess.
export function playGotIt() {
  playNote({ pitch: 660, length: 0.12, volume: 0.25, wave: 'triangle' });
  playNote({ pitch: 990, length: 0.25, volume: 0.25, wave: 'triangle', delay: 0.09 });
}

// A fanfare for the final scores: C, E, G, then a long high C.
export function playFanfare() {
  const notes = [523, 659, 784];
  notes.forEach((pitch, index) => {
    playNote({ pitch: pitch, length: 0.2, volume: 0.25, wave: 'triangle', delay: index * 0.15 });
  });
  playNote({ pitch: 1047, length: 0.9, volume: 0.25, wave: 'triangle', delay: 0.45 });
}

// Play one note.
//   pitch   how high it is, in hertz (vibrations per second)
//   length  in seconds
//   volume  from 0 (silent) to 1 (as loud as possible)
//   wave    the tone: 'triangle' is soft, 'square' is buzzy
//   delay   seconds to wait before it starts
function playNote({ pitch, length, volume, wave, delay = 0 }) {
  if (!soundOn || !audio || audio.state !== 'running') return;

  const start = audio.currentTime + delay;
  const end = start + length;

  const oscillator = audio.createOscillator();
  oscillator.type = wave;
  oscillator.frequency.value = pitch;

  // Fade in very quickly, then fade out. A sudden start or stop would click.
  const gain = audio.createGain();
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, end);

  oscillator.connect(gain);
  gain.connect(audio.destination);
  oscillator.start(start);
  oscillator.stop(end);
}

// Buzz the phone, if it can. iPhone browsers can't, so this is only an extra.
// `pattern` is in milliseconds.
function vibrate(pattern) {
  if (navigator.vibrate) navigator.vibrate(pattern);
}

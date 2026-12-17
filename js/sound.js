// The game's sounds. Knows nothing about the rules or the page.
//
// There are no sound files: the browser makes each note itself, using a feature
// called Web Audio. An "oscillator" makes a steady tone, and a "gain" is its
// volume control. Each note goes: oscillator → gain → speakers. Drums and
// fireworks use random noise instead of a tone.

let audio = null;     // the browser's sound system, made on the first tap
let speakers = null;  // where every sound is sent (see connectSpeakers)
let soundOn = true;   // the choice in Settings

export function setSoundOn(isOn) {
  soundOn = isOn;
}

// Browsers stay silent until the player taps something, and iPhones can pause
// sound again when the screen locks. So main.js calls this on every tap.
export function wakeSound() {
  if (!window.AudioContext) return; // a very old browser: stay silent
  if (!audio) {
    audio = new AudioContext();
    connectSpeakers();
  }
  if (audio.state !== 'running') audio.resume();
}

// A short, quiet tick for each of the last seconds.
export function playTick() {
  playNote({ pitch: 880, length: 0.07, volume: 0.15, wave: 'triangle' });
}

// Two low notes, going down: time's up.
export function playTimeUp() {
  playNote({ pitch: 392, length: 0.25, volume: 0.12, wave: 'square' });
  playNote({ pitch: 262, length: 0.6, volume: 0.12, wave: 'square', delay: 0.22 });
}

// Two bright notes, going up: a correct guess.
export function playGotIt() {
  playNote({ pitch: 660, length: 0.12, volume: 0.25, wave: 'triangle' });
  playNote({ pitch: 990, length: 0.25, volume: 0.25, wave: 'triangle', delay: 0.09 });
}

// A drum roll that gets louder, lasting this many seconds. It's made of lots of
// short, quiet drum hits, one every 0.05 seconds.
export function playDrumRoll(seconds) {
  const gap = 0.05;
  const hits = Math.round(seconds / gap);
  for (let i = 0; i < hits; i++) {
    const progress = i / hits; // from 0 at the start to nearly 1 at the end
    playNoise({ pitch: 1400, length: 0.07, volume: 0.2 + 0.6 * progress, delay: i * gap });
  }
}

// How high some notes are, in hertz.
const C5 = 523, E5 = 659, G5 = 784, C6 = 1047;

// The winner's fanfare. Five notes run upwards while the rainbow shoots across
// (the first second). Then, as the name lands: ta, da, da, daaa!
export function playFanfare() {
  [G5 / 2, C5, E5, G5, C6].forEach((pitch, index) => {
    playNote({ pitch: pitch, length: 0.3, volume: 0.15, wave: 'triangle', delay: index * 0.17 });
  });

  // Chords: several notes at once. Half a note's pitch is an octave lower.
  for (const time of [1, 1.22, 1.44]) {
    playChord([C5 / 2, C5, E5, G5], time, 0.2);
  }
  playChord([C5 / 2, C5, E5, G5, C6], 1.75, 2);
}

function playChord(pitches, time, length) {
  for (const pitch of pitches) {
    playNote({ pitch: pitch, length: length, volume: 0.13, wave: 'triangle', delay: time });
  }
}

// A soft pop for each firework. `times` says when, in seconds from now.
export function playFireworks(times) {
  for (const time of times) {
    playNoise({ pitch: 500, length: 0.4, volume: 0.5, delay: time });
  }
}

// Cut off anything still playing, or waiting to play.
export function stopSounds() {
  if (!audio) return;
  speakers.disconnect();
  connectSpeakers();
}

// Every sound goes through this one volume control on its way to the speakers,
// so unplugging it silences them all at once.
function connectSpeakers() {
  speakers = audio.createGain();
  speakers.connect(audio.destination);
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

  oscillator.connect(createFade(start, end, volume));
  oscillator.start(start);
  oscillator.stop(end);
}

// Play a burst of noise, for drums and fireworks. Noise is just random numbers.
// A filter keeps the part around `pitch`: low is a thud, high is a hiss.
// The other choices are the same as for playNote.
function playNoise({ pitch, length, volume, delay = 0 }) {
  if (!soundOn || !audio || audio.state !== 'running') return;

  const start = audio.currentTime + delay;
  const end = start + length;

  // A buffer holds the sound as a long list of numbers from -1 to 1.
  const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * length), audio.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) {
    samples[i] = Math.random() * 2 - 1;
  }
  const noise = audio.createBufferSource();
  noise.buffer = buffer;

  const filter = audio.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = pitch;

  noise.connect(filter);
  filter.connect(createFade(start, end, volume));
  noise.start(start);
}

// A volume control for one sound: it fades in very quickly, then fades out.
// A sudden start or stop would click.
function createFade(start, end, volume) {
  const gain = audio.createGain();
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, end);
  gain.connect(speakers);
  return gain;
}

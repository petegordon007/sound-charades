// Draws each screen from the game state. All DOM updates live here.

import { TURN_SECONDS } from './game.js';

// Find the parts of the page we update, once, when the file loads.
const screens = {
  ready: document.getElementById('screen-ready'),
  acting: document.getElementById('screen-acting'),
  turnEnd: document.getElementById('screen-turn-end'),
};
const promptText = document.getElementById('prompt-text');
const secondsLeft = document.getElementById('seconds-left');
const timerProgress = document.getElementById('timer-progress');
const turnScore = document.getElementById('turn-score');
const resultPoints = document.getElementById('result-points');
const resultUnit = document.getElementById('result-unit');
const resultDetail = document.getElementById('result-detail');

// The ring's full length is its circumference: 2 × π × radius (116).
// Drawing a dash that long, then sliding it along, makes the ring shrink.
const RING_LENGTH = 2 * Math.PI * 116;
timerProgress.style.strokeDasharray = RING_LENGTH;

// Make the page match the state. Called after every change.
export function render(state) {
  // Show only the screen for the current phase.
  for (const phase in screens) {
    screens[phase].hidden = phase !== state.phase;
  }

  // Acting screen
  if (state.prompt) {
    promptText.textContent = state.prompt.text;
  }
  secondsLeft.textContent = state.secondsLeft;
  const fractionUsed = 1 - state.secondsLeft / TURN_SECONDS;
  timerProgress.style.strokeDashoffset = RING_LENGTH * fractionUsed;
  turnScore.textContent = '+' + state.score;

  // Turn-end screen
  resultPoints.textContent = '+' + state.score;
  resultUnit.textContent = state.score === 1 ? 'point' : 'points';
  resultDetail.textContent = `${state.guessed} guessed · ${state.skipped} skipped`;
}

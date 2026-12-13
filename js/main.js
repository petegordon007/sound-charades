// Connects the page (DOM) to the game rules in game.js.

import {
  createGame,
  startPick,
  pickLevel,
  gotIt,
  skip,
  setSecondsLeft,
  endTurn,
  nextTurn,
  playAgain,
  TURN_SECONDS,
} from './game.js';
import { startTimer } from './timer.js';
import { render } from './ui.js';

let state;       // the current game state

const playAgainButton = document.getElementById('play-again-button');

// The one place the state changes: save the new state, then redraw.
function update(newState) {
  state = newState;
  render(state);
}

function handleReady() {
  update(startPick(state));
}

function handlePickLevel(level) {
  if (state.phase !== 'pick') return; // a second tap must not start a second timer
  update(pickLevel(state, level));
  startTimer(
    TURN_SECONDS,
    (seconds) => update(setSecondsLeft(state, seconds)),
    () => update(endTurn(state)),
  );
}

function handleGotIt() {
  update(gotIt(state));
}

function handleSkip() {
  update(skip(state));
}

function handleNextTurn() {
  update(nextTurn(state));

  // "Play again" appears right where "See final scores" was. Switch it off
  // for a second so a double tap can't wipe the final scores.
  if (state.phase === 'gameOver') {
    playAgainButton.disabled = true;
    setTimeout(() => { playAgainButton.disabled = false; }, 1000);
  }
}

function handlePlayAgain() {
  update(playAgain(state));
}

// Load the prompts, show the first screen, then start listening for taps.
const response = await fetch('data/prompts.json');
const prompts = await response.json();
update(createGame(prompts));

document.getElementById('ready-button').addEventListener('click', handleReady);
// Each card says which level it is in its data-level attribute.
for (const card of document.querySelectorAll('.level-card')) {
  card.addEventListener('click', () => handlePickLevel(card.dataset.level));
}
document.getElementById('got-it-button').addEventListener('click', handleGotIt);
document.getElementById('skip-button').addEventListener('click', handleSkip);
document.getElementById('next-turn-button').addEventListener('click', handleNextTurn);
playAgainButton.addEventListener('click', handlePlayAgain);

// Connects the page (DOM) to the game rules in game.js.

import {
  createTurn,
  startTurn,
  gotIt,
  skip,
  setSecondsLeft,
  endTurn,
  TURN_SECONDS,
} from './game.js';
import { startTimer } from './timer.js';
import { render } from './ui.js';

let deck = [];   // the easy prompts, once loaded
let state;       // the current game state

// The one place the state changes: save the new state, then redraw.
function update(newState) {
  state = newState;
  render(state);
}

function handleStart() {
  if (state.phase !== 'ready') return; // ignore a second tap
  update(startTurn(state));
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

function handlePlayAgain() {
  update(createTurn(deck));
}

// Load the prompts, show the first screen, then start listening for taps.
const response = await fetch('data/prompts.json');
const prompts = await response.json();
deck = prompts.easy;
update(createTurn(deck));

document.getElementById('start-button').addEventListener('click', handleStart);
document.getElementById('got-it-button').addEventListener('click', handleGotIt);
document.getElementById('skip-button').addEventListener('click', handleSkip);
document.getElementById('play-again-button').addEventListener('click', handlePlayAgain);

// Draws each screen from the game state. All DOM updates live here.

import { TURN_SECONDS } from './game.js';

// The CSS class that colours things for each team, by team index.
const TEAM_CLASSES = ['team-red', 'team-blue'];

// Find the parts of the page we update, once, when the file loads.
const app = document.getElementById('app');
const screens = {
  pass: document.getElementById('screen-pass'),
  acting: document.getElementById('screen-acting'),
  turnEnd: document.getElementById('screen-turn-end'),
};
const passTeamName = document.getElementById('pass-team-name');
const promptText = document.getElementById('prompt-text');
const secondsLeft = document.getElementById('seconds-left');
const timerProgress = document.getElementById('timer-progress');
const turnScore = document.getElementById('turn-score');
const resultTeamName = document.getElementById('result-team-name');
const resultPoints = document.getElementById('result-points');
const resultUnit = document.getElementById('result-unit');
const resultDetail = document.getElementById('result-detail');
const scoreNames = [
  document.getElementById('score-name-0'),
  document.getElementById('score-name-1'),
];
const scoreValues = [
  document.getElementById('score-value-0'),
  document.getElementById('score-value-1'),
];

// The ring's full length is its circumference: 2 × π × radius (116).
// Drawing a dash that long, then sliding it along, makes the ring shrink.
const RING_LENGTH = 2 * Math.PI * 116;
timerProgress.style.strokeDasharray = RING_LENGTH;

// Make the page match the state. Called after every change.
export function render(state) {
  const team = state.teams[state.currentTeam];
  const turn = state.turn;

  // Show only the screen for the current phase.
  for (const phase in screens) {
    screens[phase].hidden = phase !== state.phase;
  }

  // Colour the screens in the current team's colour.
  app.className = TEAM_CLASSES[state.currentTeam];

  // Pass screen
  passTeamName.textContent = team.name;

  // Acting screen
  if (turn.prompt) {
    promptText.textContent = turn.prompt.text;
  }
  secondsLeft.textContent = turn.secondsLeft;
  const fractionUsed = 1 - turn.secondsLeft / TURN_SECONDS;
  timerProgress.style.strokeDashoffset = RING_LENGTH * fractionUsed;
  turnScore.textContent = '+' + turn.score;

  // Turn-end screen: this turn's result, then both team totals
  resultTeamName.textContent = team.name;
  resultPoints.textContent = '+' + turn.score;
  resultUnit.textContent = turn.score === 1 ? 'point' : 'points';
  resultDetail.textContent = `${turn.guessed} guessed · ${turn.skipped} skipped`;
  state.teams.forEach((t, index) => {
    scoreNames[index].textContent = t.name;
    scoreValues[index].textContent = t.score;
  });
}

// Connects the page (DOM) to the game rules in game.js.

import {
  createHome,
  isUnfinished,
  getGameToSave,
  resumeGame,
  openSetup,
  openTeams,
  backToSettings,
  openHowTo,
  setRulesMode,
  closeHowTo,
  openSettings,
  setTurnSeconds,
  setMode,
  goHome,
  addTeam,
  removeTeam,
  renameTeam,
  setEndMode,
  setTargetScore,
  setTotalRounds,
  startGame,
  startPick,
  pickLevel,
  gotIt,
  skip,
  setSecondsLeft,
  timeUp,
  endTurn,
  showWinner,
  nextTurn,
  playAgain,
} from './game.js';
import { startTimer } from './timer.js';
import { save, load } from './storage.js';
import {
  setSoundOn,
  wakeSound,
  playTick,
  playTimeUp,
  playGotIt,
  playDrumRoll,
  playFanfare,
  playFireworks,
  stopSounds,
} from './sound.js';
import { keepScreenOn, letScreenSleep } from './wakelock.js';
import { render, showMessage, showSoundChoice, setCommentary, getBurstTimes } from './ui.js';

// The timer ticks out loud for this many seconds at the end of a turn.
const TICKING_SECONDS = 5;

// How long "And the winner is…" stays on screen before the winner appears,
// in milliseconds (1000 is one second).
const REVEAL_DELAY = 2200;

// The drum roll starts this long after that screen appears, so the "got it"
// ding has finished, and it ends as the winner appears.
const DRUM_ROLL_WAIT = 400;

let state;       // the current game state
let messages;    // the list of messages for the Home screen

const teamList = document.getElementById('team-list');
const howToBackButton = document.getElementById('how-to-back-button');
const settingsBackButton = document.getElementById('settings-back-button');
const addTeamButton = document.getElementById('add-team-button');
const nextButton = document.getElementById('next-button');
const startGameButton = document.getElementById('start-game-button');
const readyButton = document.getElementById('ready-button');
const nextTurnButton = document.getElementById('next-turn-button');
const playAgainButton = document.getElementById('play-again-button');

// Save the new state, then redraw. Every change goes through here,
// except typing a team name (see handleTeamTyping).
function update(newState) {
  // game.js makes a new list each time a prompt is drawn, so a different list
  // means there is a new prompt to remember for future games.
  if (newState.used !== state.used) save('usedPrompts', newState.used);

  // Arriving on the Home screen from somewhere else: show a different message.
  if (newState.phase === 'home' && state.phase !== 'home') showMessage(pickMessage());

  state = newState;
  render(state);

  // Keep the saved game up to date, and forget it once the game is over.
  // On the other screens, leave it alone: it can still be resumed.
  if (isUnfinished(state)) save('game', getGameToSave(state));
  if (state.phase === 'gameOver') save('game', null);
}

// Pick a random message, but never the same one twice in a row. The last one
// is saved, so that's true even after a refresh.
function pickMessage() {
  const last = load('lastMessage');
  const others = messages.filter((message) => message !== last);
  const choices = others.length > 0 ? others : messages; // there may be only one
  const message = choices[Math.floor(Math.random() * choices.length)];
  save('lastMessage', message);
  return message;
}

// The messages are only decoration, so a typing mistake in messages.json
// must not stop the game: show one ordinary message instead.
async function loadMessages() {
  try {
    const response = await fetch('data/messages.json');
    return await response.json();
  } catch (error) {
    console.warn('Could not load data/messages.json', error);
    return ['Make the sound. Beat the clock.'];
  }
}

// Commentary is decoration too. If commentary.json can't be read, the game
// carries on with no commentary line.
async function loadCommentary() {
  try {
    const response = await fetch('data/commentary.json');
    return await response.json();
  } catch (error) {
    console.warn('Could not load data/commentary.json', error);
    return {};
  }
}

// Switch a button off for a second. Used when a new screen puts a button
// right where the last one was, so a double tap can't press both.
function pauseButton(button) {
  button.disabled = true;
  setTimeout(() => { button.disabled = false; }, 1000);
}

function handleResume() {
  update(resumeGame(state));
  // After a refresh during the suspense, this goes straight to the winner.
  if (state.phase === 'gameOver') pauseButton(playAgainButton);
}

function handlePlay() {
  update(openSetup(state));
}

function handleHowTo() {
  update(openHowTo(state));
  pauseButton(howToBackButton); // on Home, it appears right where "How to play" was
}

function handleRulesMode(mode) {
  update(setRulesMode(state, mode));
}

function handleHowToBack() {
  update(closeHowTo(state));
  pauseButton(readyButton); // between turns, it appears right where Back was
}

function handleSettings() {
  update(openSettings(state));
  pauseButton(settingsBackButton); // it appears right where "Settings" was
}

// Teams or Players. Not saved: the app always opens on Teams.
function handlePlayMode(mode) {
  update(setMode(state, mode));
}

// Save the turn length straight away, so it's remembered next time.
function handleTurnLength(seconds) {
  update(setTurnSeconds(state, seconds));
  save('turnSeconds', state.turnSeconds);
}

// Switch the sound on or off, here and on the Settings screen.
function chooseSound(isOn) {
  setSoundOn(isOn);
  showSoundChoice(isOn);
}

function handleSound(isOn) {
  chooseSound(isOn);
  save('soundOn', isOn);
  playGotIt(); // let the player hear that it's on (silent if it's off)
}

function handleBack() {
  update(goHome(state));
}

// Save the name on every key press, but don't redraw: that would replace
// the text box being typed in, and the phone's keyboard would close.
function handleTeamTyping(event) {
  const index = Number(event.target.dataset.index);
  state = renameTeam(state, index, event.target.value);
}

// The "Done" key on the phone's keyboard closes the keyboard.
function handleTeamKey(event) {
  if (event.key === 'Enter') event.target.blur();
}

function handleTeamListTap(event) {
  const removeButton = event.target.closest('.remove-team');
  if (!removeButton) return; // tapped something else in the list
  update(removeTeam(state, Number(removeButton.dataset.index)));
  // The × that was pressed is gone, so give keyboard users somewhere to be.
  addTeamButton.focus();
}

function handleAddTeam() {
  update(addTeam(state));
}

// Next on Game settings: on to Who's playing.
function handleNext() {
  update(openTeams(state));
  pauseButton(startGameButton); // it appears right where Next was
}

function handleBackToSettings() {
  update(backToSettings(state));
}

function handleStartGame() {
  update(startGame(state));
}

function handleReady() {
  update(startPick(state));
}

function handlePickLevel(level) {
  if (state.phase !== 'pick') return; // a second tap must not start a second timer
  update(pickLevel(state, level));
  keepScreenOn();
  startTimer(
    state.turnSeconds,
    handleTick,
    handleTimeUp,
  );
}

// The timer calls this every second, down to 0.
function handleTick(seconds) {
  update(setSecondsLeft(state, seconds));
  if (seconds > 0 && seconds <= TICKING_SECONDS) playTick();
}

function handleTimeUp() {
  update(timeUp(state));
  playTimeUp();
}

// When time is up, the Got it button becomes Yes and Skip becomes No. They are
// the same two buttons, so a tap that lands a moment late still counts.
function handleGotIt() {
  playGotIt();
  if (state.phase === 'timeUp') {
    finishTurn(true);
  } else {
    update(gotIt(state));
  }
}

// Players mode: a name button was tapped. `guesser` is that player's row.
// When time is up the name buttons stay put, so a late tap still counts.
function handleGuesser(guesser) {
  playGotIt();
  if (state.phase === 'timeUp') {
    finishTurn(true, guesser);
  } else {
    update(gotIt(state, guesser));
  }
}

function handleSkip() {
  if (state.phase === 'timeUp') {
    finishTurn(false);
  } else {
    update(skip(state));
  }
}

// `inTime` says whether the team guessed the last prompt in time.
// In Players mode, `guesser` says who guessed it.
function finishTurn(inTime, guesser) {
  update(endTurn(state, inTime, guesser));
  letScreenSleep();

  if (state.phase === 'reveal') {
    startReveal();
  } else {
    pauseButton(nextTurnButton); // it appears right where Yes and No were
  }
}

// "And the winner is…" is on screen. Wait a moment, then show the winner.
// setTimeout runs a function once, after a delay in milliseconds.
function startReveal() {
  setTimeout(() => playDrumRoll((REVEAL_DELAY - DRUM_ROLL_WAIT) / 1000), DRUM_ROLL_WAIT);
  setTimeout(() => {
    update(showWinner(state));
    pauseButton(playAgainButton); // in case someone is still tapping
    playFanfare();
    playFireworks(getBurstTimes());
  }, REVEAL_DELAY);
}

function handleNextTurn() {
  update(nextTurn(state));

  // Only a game saved by an older version of the app can get here: it was
  // saved on the last turn's result screen.
  if (state.phase === 'reveal') startReveal();
}

function handlePlayAgain() {
  stopSounds(); // the tune may not have finished
  update(playAgain(state));
  pauseButton(nextButton); // it appears right where "Play again" was
}

// Load the prompts, show the first screen, then start listening for taps.
const response = await fetch('data/prompts.json');
const prompts = await response.json();
messages = await loadMessages();
setCommentary(await loadCommentary());
state = createHome(prompts, {
  turnSeconds: load('turnSeconds'),
  used: load('usedPrompts'),
  game: load('game'),
});
chooseSound(load('soundOn') !== false); // on, unless it was switched off
showMessage(pickMessage());
render(state);

// "capture" means this runs before the tapped button's own code, so the sound
// is awake by the time the button needs it.
document.addEventListener('click', wakeSound, { capture: true });

document.getElementById('resume-button').addEventListener('click', handleResume);
document.getElementById('play-button').addEventListener('click', handlePlay);
document.getElementById('how-to-button').addEventListener('click', handleHowTo);
document.getElementById('pass-how-to-button').addEventListener('click', handleHowTo);
for (const button of document.querySelectorAll('[data-rules-mode]')) {
  button.addEventListener('click', () => handleRulesMode(button.dataset.rulesMode));
}
document.getElementById('settings-button').addEventListener('click', handleSettings);
// In HTML it's data-play-mode; in JavaScript, dataset.playMode.
for (const button of document.querySelectorAll('[data-play-mode]')) {
  button.addEventListener('click', () => handlePlayMode(button.dataset.playMode));
}
for (const button of document.querySelectorAll('[data-seconds]')) {
  button.addEventListener('click', () => handleTurnLength(Number(button.dataset.seconds)));
}
for (const button of document.querySelectorAll('[data-sound]')) {
  button.addEventListener('click', () => handleSound(button.dataset.sound === 'on'));
}
settingsBackButton.addEventListener('click', handleBack);
howToBackButton.addEventListener('click', handleHowToBack);
document.getElementById('setup-back-button').addEventListener('click', handleBack);
document.getElementById('teams-back-button').addEventListener('click', handleBackToSettings);
document.getElementById('pass-home-button').addEventListener('click', handleBack);

// The team rows come and go, so listen on the list that holds them. Taps and
// typing inside a row "bubble up" to the list. This is called event delegation.
teamList.addEventListener('input', handleTeamTyping);
teamList.addEventListener('keydown', handleTeamKey);
teamList.addEventListener('click', handleTeamListTap);
addTeamButton.addEventListener('click', handleAddTeam);
for (const button of document.querySelectorAll('[data-mode]')) {
  button.addEventListener('click', () => update(setEndMode(state, button.dataset.mode)));
}
// Data attributes are always text, so Number() turns "15" into 15.
for (const button of document.querySelectorAll('[data-target]')) {
  button.addEventListener('click', () => {
    update(setTargetScore(state, Number(button.dataset.target)));
  });
}
for (const button of document.querySelectorAll('[data-rounds]')) {
  button.addEventListener('click', () => {
    update(setTotalRounds(state, Number(button.dataset.rounds)));
  });
}
nextButton.addEventListener('click', handleNext);
startGameButton.addEventListener('click', handleStartGame);

readyButton.addEventListener('click', handleReady);
// Each card says which level it is in its data-level attribute.
for (const card of document.querySelectorAll('.level-card')) {
  card.addEventListener('click', () => handlePickLevel(card.dataset.level));
}
document.getElementById('got-it-button').addEventListener('click', handleGotIt);
document.getElementById('skip-button').addEventListener('click', handleSkip);
// The name buttons are rebuilt for each sound-maker, so listen on the row
// around them instead. A click "bubbles up" from the button to the row, and
// closest() finds which name button (if any) it started on.
document.getElementById('acting-buttons').addEventListener('click', (event) => {
  const button = event.target.closest('[data-guesser]');
  if (button) handleGuesser(Number(button.dataset.guesser));
});
nextTurnButton.addEventListener('click', handleNextTurn);
playAgainButton.addEventListener('click', handlePlayAgain);

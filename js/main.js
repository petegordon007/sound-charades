// Connects the page (DOM) to the game rules in game.js.

import {
  createHome,
  isUnfinished,
  getGameToSave,
  resumeGame,
  openSetup,
  openStyle,
  openTeams,
  backToStyle,
  backToSetup,
  openHowTo,
  openHelpPage,
  closeHowTo,
  openSettings,
  setTurnSeconds,
  setMode,
  goHome,
  backToTeams,
  isFirstTurn,
  addTeam,
  removeTeam,
  renameTeam,
  setEndMode,
  setTargetScore,
  setTotalRounds,
  setPlayersPerTeam,
  SETTING_RANGES,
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
  getPromptLogRow,
} from './game.js';
import { logPrompt } from './log.js';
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
import { holdToRepeat } from './hold.js';
import {
  render,
  showMessage,
  showSoundChoice,
  setCommentary,
  getBurstTimes,
  pauseButton,
  focusAddTeam,
} from './ui.js';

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

function handleResume() {
  update(resumeGame(state));
  // After a refresh during the suspense, this goes straight to the winner.
  if (state.phase === 'gameOver') pauseButton('playAgain');
}

// Play on Home: on to What play style?.
function handlePlay() {
  update(openStyle(state));
}

// Let's go! on What play style?: on to Who's playing?.
function handleStyleNext() {
  update(openTeams(state));
  pauseButton('next'); // it appears right where the last Let's go! was
}

// Back on Who's playing?: return to What play style?.
function handleBackToStyle() {
  update(backToStyle(state));
}

function handleHowTo() {
  update(openHowTo(state));
}

// A card on the How to play contents, or ‹ Contents on one of its pages.
function handleHelpPage(page) {
  update(openHelpPage(state, page));
}

function handleHowToBack() {
  update(closeHowTo(state));
}

function handleSettings() {
  update(openSettings(state));
}

// Teams or Players. Not saved: the app always opens on Teams.
function handlePlayMode(mode) {
  update(setMode(state, mode));
}

// The function in game.js that changes each setting on How does the game end?.
const SETTERS = {
  targetScore: setTargetScore,
  totalRounds: setTotalRounds,
  turnSeconds: setTurnSeconds,
  playersPerTeam: setPlayersPerTeam,
};

// One tap of a stepper's − (change -1) or + (change 1). game.js refuses a
// value past either end, so the number just stays put there.
function handleSettingStep(setting, change) {
  const value = state[setting] + change * SETTING_RANGES[setting].step;
  update(SETTERS[setting](state, value));
  // Save the turn length straight away, so it's remembered next time.
  if (setting === 'turnSeconds') save('turnSeconds', state.turnSeconds);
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

// Back on the Pass screen. Before the first turn it returns to How does the game end?,
// and the game that hadn't started is forgotten, so Home doesn't offer to
// resume it. After that it's Pause game: Home, ready to resume.
function handlePassBack() {
  if (isFirstTurn(state)) {
    update(backToSetup(state));
    save('game', null);
  } else {
    update(goHome(state));
  }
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
  focusAddTeam();
}

function handleAddTeam() {
  update(addTeam(state));
}

// Let's go! on Who's playing?: on to How does the game end?.
function handleNext() {
  update(openSetup(state));
  pauseButton('startGame'); // it appears right where the last Let's go! was
}

// Back on How does the game end?: return to Who's playing?.
function handleBackToTeams() {
  update(backToTeams(state));
}

function handleStartGame() {
  update(startGame(state));
  pauseButton('ready'); // it appears right where Let's go! was
}

function handleReady() {
  update(startPick(state));
}

function handlePickLevel(level) {
  if (state.phase !== 'pick') return; // a second tap must not start a second timer
  update(pickLevel(state, level));
  if (state.phase !== 'acting') return; // the level was refused, e.g. it has no prompts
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
  logPrompt(getPromptLogRow(state, 'Got it'));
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
  logPrompt(getPromptLogRow(state, 'Got it'));
  if (state.phase === 'timeUp') {
    finishTurn(true, guesser);
  } else {
    update(gotIt(state, guesser));
  }
}

// When time is up, No (Nobody) means the last prompt wasn't guessed in time.
function handleSkip() {
  logPrompt(getPromptLogRow(state, state.phase === 'timeUp' ? 'Time up' : 'Skip'));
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
    pauseButton('nextTurn'); // it appears right where Yes and No were
  }
}

// "And the winner is…" is on screen. Wait a moment, then show the winner.
// setTimeout runs a function once, after a delay in milliseconds.
function startReveal() {
  setTimeout(() => playDrumRoll((REVEAL_DELAY - DRUM_ROLL_WAIT) / 1000), DRUM_ROLL_WAIT);
  setTimeout(() => {
    update(showWinner(state));
    pauseButton('playAgain'); // in case someone is still tapping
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
  pauseButton('next'); // it appears right where "Play again" was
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
document.getElementById('setup-how-to-button').addEventListener('click', handleHowTo);
document.getElementById('style-how-to-button').addEventListener('click', handleHowTo);
document.getElementById('teams-how-to-button').addEventListener('click', handleHowTo);
document.getElementById('pass-how-to-button').addEventListener('click', handleHowTo);
// In HTML it's data-help-page; in JavaScript, dataset.helpPage.
for (const button of document.querySelectorAll('[data-help-page]')) {
  button.addEventListener('click', () => handleHelpPage(button.dataset.helpPage));
}
for (const button of document.querySelectorAll('.help-close')) {
  button.addEventListener('click', handleHowToBack);
}
document.getElementById('settings-button').addEventListener('click', handleSettings);
// In HTML it's data-play-mode; in JavaScript, dataset.playMode.
for (const button of document.querySelectorAll('[data-play-mode]')) {
  button.addEventListener('click', () => handlePlayMode(button.dataset.playMode));
}
for (const button of document.querySelectorAll('[data-sound]')) {
  button.addEventListener('click', () => handleSound(button.dataset.sound === 'on'));
}
document.getElementById('settings-back-button').addEventListener('click', handleBack);
document.getElementById('setup-back-button').addEventListener('click', handleBackToTeams);
document.getElementById('style-back-button').addEventListener('click', handleBack);
document.getElementById('teams-back-button').addEventListener('click', handleBackToStyle);
document.getElementById('pass-back-button').addEventListener('click', handlePassBack);

// The team rows come and go, so listen on the list that holds them. Taps and
// typing inside a row "bubble up" to the list. This is called event delegation.
const teamList = document.getElementById('team-list');
teamList.addEventListener('input', handleTeamTyping);
teamList.addEventListener('keydown', handleTeamKey);
teamList.addEventListener('click', handleTeamListTap);
document.getElementById('add-team-button').addEventListener('click', handleAddTeam);
// How does the game end?: a tap anywhere on a card chooses that ending,
// except on its stepper.
for (const card of document.querySelectorAll('.end-card')) {
  card.addEventListener('click', (event) => {
    if (event.target.closest('.stepper')) return;
    update(setEndMode(state, card.dataset.end));
  });
}
// Each stepper button says which setting it changes, and which way.
// Data attributes are always text, so Number() turns "-1" into -1.
for (const button of document.querySelectorAll('[data-setting]')) {
  holdToRepeat(button, () => handleSettingStep(button.dataset.setting, Number(button.dataset.change)));
}
document.getElementById('style-next-button').addEventListener('click', handleStyleNext);
document.getElementById('next-button').addEventListener('click', handleNext);
document.getElementById('start-game-button').addEventListener('click', handleStartGame);

document.getElementById('ready-button').addEventListener('click', handleReady);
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
document.getElementById('next-turn-button').addEventListener('click', handleNextTurn);
document.getElementById('play-again-button').addEventListener('click', handlePlayAgain);

// Draws each screen from the game state. All DOM updates live here.

import {
  POINTS,
  DEFAULT_TEAMS,
  getMinTeams,
  getMaxTeams,
  isEveryoneForThemselves,
  getDefaultName,
  getGameMinutes,
  getTotalRounds,
  SETTING_RANGES,
  isLastTurn,
  isLastTurnOfRound,
  getTopTeams,
  getCommentary,
  getTurnPoints,
  isFirstTurn,
  MAX_NAME_LENGTH,
  canPickLevel,
} from './game.js';

// Find the parts of the page we update, once, when the file loads.
const app = document.getElementById('app');
const screens = {
  home: document.getElementById('screen-home'),
  howTo: document.getElementById('screen-how-to'),
  settings: document.getElementById('screen-settings'),
  style: document.getElementById('screen-style'),
  setup: document.getElementById('screen-setup'),
  teams: document.getElementById('screen-teams'),
  pass: document.getElementById('screen-pass'),
  pick: document.getElementById('screen-pick'),
  acting: document.getElementById('screen-acting'),
  timeUp: document.getElementById('screen-acting'), // same screen, new question
  turnEnd: document.getElementById('screen-turn-end'),
  reveal: document.getElementById('screen-reveal'),
  gameOver: document.getElementById('screen-game-over'),
};
const homeMessage = document.getElementById('home-message');
const resumeButton = document.getElementById('resume-button');
const playButton = document.getElementById('play-button');
const helpPages = document.querySelectorAll('.help-page');
const soundButtons = document.querySelectorAll('[data-sound]');
const teamsHeading = document.getElementById('teams-heading');
const teamList = document.getElementById('team-list');
const addTeamButton = document.getElementById('add-team-button');
const playModeButtons = document.querySelectorAll('[data-play-mode]');
const startEstimate = document.getElementById('start-estimate');
const passBackLabel = document.getElementById('pass-back-label');
// How does the game end?: the cards, the steppers, the numbers they show
// (data-show names the setting), and the three pictures.
const endCards = document.querySelectorAll('.end-card');
const stepperButtons = document.querySelectorAll('[data-setting]');
const settingNumbers = document.querySelectorAll('[data-show]');
const turnsWords = document.querySelectorAll('[data-turns-word]');
const raceLanes = document.querySelector('.end-lanes');
const racePicture = document.querySelector('.end-race');
const dotsPicture = document.querySelector('.end-dots');
const figuresPicture = document.querySelector('.end-figures');
// "Round 2 of 5" appears on two screens, so it has a class instead of an id.
const roundLabels = document.querySelectorAll('.round-label');
const passTeamName = document.getElementById('pass-team-name');
const pickTeamName = document.getElementById('pick-team-name');
const levelCards = document.querySelectorAll('.level-card');
const levelChip = document.getElementById('level-chip');
const promptText = document.getElementById('prompt-text');
const promptHint = document.getElementById('prompt-hint');
const actingButtons = document.getElementById('acting-buttons');
const skipButton = document.getElementById('skip-button');
const gotItButton = document.getElementById('got-it-button');
const secondsLeft = document.getElementById('seconds-left');
const timer = document.getElementById('timer');
const timerProgress = document.getElementById('timer-progress');
const turnScore = document.getElementById('turn-score');
const resultTeamName = document.getElementById('result-team-name');
const resultPoints = document.getElementById('result-points');
const resultUnit = document.getElementById('result-unit');
const resultDetail = document.getElementById('result-detail');
const commentaryText = document.getElementById('commentary');
const scoreboardRows = document.getElementById('scoreboard-rows');
const nextTurnButton = document.getElementById('next-turn-button');
const revealTeamName = document.getElementById('reveal-team-name');
const revealPoints = document.getElementById('reveal-points');
const revealUnit = document.getElementById('reveal-unit');
const revealDetail = document.getElementById('reveal-detail');
const finalCommentary = document.getElementById('final-commentary');
const finalHeading = document.getElementById('final-heading');
const fireworks = document.getElementById('fireworks');
const finalPoints = document.getElementById('final-points');
const finalScoreboard = document.getElementById('final-scoreboard');
const finalRows = document.getElementById('final-rows');

// Buttons that can appear right where the last screen's button was. main.js
// pauses one by name, so a double tap can't press both (see pauseButton).
const pausableButtons = {
  next: document.getElementById('next-button'),
  startGame: document.getElementById('start-game-button'),
  ready: document.getElementById('ready-button'),
  nextTurn: nextTurnButton,
  playAgain: document.getElementById('play-again-button'),
};

// The words to show for each level.
const LEVEL_NAMES = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };

// The ring's full length is its circumference: 2 × π × radius (116).
// Drawing a dash that long, then sliding it along, makes the ring shrink.
const RING_LENGTH = 2 * Math.PI * 116;
timerProgress.style.strokeDasharray = RING_LENGTH;

// Some people turn on "reduce motion" on their phone, because movement on
// screen can make them feel ill. styles.css checks the same setting.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// The timer turns red when this many seconds are left.
const LOW_SECONDS = 10;

// The biggest the letters on the final screen can be, in pixels.
const MAX_WIN_SIZE = 124;
const MAX_DRAW_SIZE = 62;

// How long the letters wait for each other as they bounce in, in seconds. A
// long title has a shorter wait, so its last letter starts within MAX_WAIT.
const LETTER_GAP = 0.06;
const MAX_WAIT = 0.6;

// The fireworks on the final screen: where each one bursts (x across, y down,
// on a drawing 375 wide), how big it is, and when its rocket launches, in
// seconds after the screen appears. They all stay in the top half.
const FIREWORKS = [
  { x: 62, y: 92, size: 130, launch: 1.5 },
  { x: 312, y: 84, size: 130, launch: 1.8 },
  { x: 186, y: 66, size: 110, launch: 2.15 },
  { x: 44, y: 196, size: 110, launch: 2.5 },
  { x: 334, y: 190, size: 110, launch: 2.65 },
  { x: 92, y: 62, size: 140, launch: 3.1 },
  { x: 286, y: 62, size: 140, launch: 3.2 },
];

// How long a rocket flies before it bursts, in seconds, as in styles.css.
const FLIGHT_SECONDS = 0.55;

// Room for the letters' dark outline and shadow, above and below them.
const OUTLINE_SPACE = 12;

// With this many rows or more, the final screen makes room for them.
const MANY_SCORES = 4;

// The wording for each kind of commentary, from data/commentary.json.
// main.js loads it once, when the app opens.
let commentary = {};

export function setCommentary(lines) {
  commentary = lines;
}

// Make the page match the state. Called after every change.
export function render(state) {
  const isNewScreen = showScreen(screens[state.phase]);

  // Before a game starts there is no current team or turn, so stop here.
  // showSoundChoice() looks after Settings.
  if (state.phase === 'settings') return;
  if (state.phase === 'howTo') {
    drawHelp(state, isNewScreen);
    return;
  }
  if (state.phase === 'home') {
    drawHome(state);
    return;
  }
  if (state.phase === 'setup') {
    drawGameSettings(state);
    return;
  }
  if (state.phase === 'style') {
    drawPlayStyle(state);
    return;
  }
  if (state.phase === 'teams') {
    drawWhoIsPlaying(state);
    return;
  }

  const team = state.teams[state.currentTeam];
  const turn = state.turn;

  // Colour the screens in the current team's colour, e.g. "team-red".
  app.className = 'team-' + team.color;

  // Only a game with a set number of rounds shows which round it is.
  for (const label of roundLabels) {
    label.hidden = state.endMode === 'target';
    label.textContent = `Round ${state.round} of ${getTotalRounds(state)}`;
  }

  // Pass screen. Before the first turn, Back changes who's playing; after it,
  // the game can be paused and resumed from Home.
  passTeamName.textContent = team.name;
  passBackLabel.textContent = isFirstTurn(state) ? 'Back' : 'Pause game';

  // Pick level screen. A level with no prompts can't be picked.
  pickTeamName.textContent = team.name;
  for (const card of levelCards) {
    card.disabled = !canPickLevel(state, card.dataset.level);
  }

  // Acting screen
  if (turn.level) {
    const points = POINTS[turn.level];
    const unit = points === 1 ? 'pt' : 'pts';
    levelChip.textContent = `${LEVEL_NAMES[turn.level]} · ${points} ${unit}`;
  }
  if (turn.prompt) {
    drawPrompt(turn.prompt.text);
  }
  secondsLeft.textContent = turn.secondsLeft;
  const fractionUsed = 1 - turn.secondsLeft / state.turnSeconds;
  timerProgress.style.strokeDashoffset = RING_LENGTH * fractionUsed;
  timer.classList.toggle('timer-low', turn.secondsLeft <= LOW_SECONDS);
  turnScore.textContent = '+' + turn.score;

  // In Players and 1v1, a name button for each guesser takes the place of Got it.
  if (state.phase === 'acting' || state.phase === 'timeUp') {
    drawGuesserButtons(state);
  }

  // When time runs out, the same screen asks about the last prompt.
  const isTimeUp = state.phase === 'timeUp';
  const isPlayers = isEveryoneForThemselves(state);
  if (!isTimeUp) {
    promptHint.textContent = 'No words. No miming.';
  } else if (isPlayers) {
    promptHint.textContent = 'Who got it in time?';
  } else {
    promptHint.textContent = 'Did they get it in time?';
  }
  promptHint.classList.toggle('question', isTimeUp);
  if (!isTimeUp) {
    skipButton.textContent = 'Skip';
  } else if (isPlayers) {
    skipButton.textContent = 'Nobody';
  } else {
    skipButton.textContent = 'No';
  }
  gotItButton.textContent = isTimeUp ? 'Yes' : 'Got it!';
  // Yes and No are an even choice, so Yes looks just like No: same size,
  // shape and colour. Got it! is the bright main button while acting.
  gotItButton.classList.toggle('button-action', !isTimeUp);
  gotItButton.classList.toggle('button-quiet', isTimeUp);

  // Only rebuild a scoreboard when it's on screen, not on every timer tick.
  if (state.phase === 'turnEnd') {
    // Turn-end screen: this turn's result, then every team's total
    drawTurnResult(team, turn, [resultTeamName, resultPoints, resultUnit, resultDetail]);
    drawCommentary(state, commentaryText);
    drawNextButton(state);
    drawScoreboard(scoreboardRows, getScoreRows(state));
  }
  if (state.phase === 'reveal') {
    // The suspense: the last turn's result, above "And the winner is…"
    drawTurnResult(team, turn, [revealTeamName, revealPoints, revealUnit, revealDetail]);
  }
  if (state.phase === 'gameOver') {
    drawGameOver(state);
  }
}

// Which help page is showing, so drawHelp knows when it changes.
// '' means none yet.
let shownHelpPage = '';

// How to play: show one page, and hide the others.
function drawHelp(state, isNewScreen) {
  for (const page of helpPages) {
    page.hidden = page.dataset.page !== state.helpPage;
  }

  // A new page starts at the top, with its heading focused, so screen
  // readers read it out. Not when nothing changed on the page.
  if (!isNewScreen && state.helpPage === shownHelpPage) return;
  shownHelpPage = state.helpPage;
  window.scrollTo(0, 0);
  const headings = screens.howTo.querySelectorAll('h1');
  const heading = [...headings].find((h1) => h1.offsetParent !== null);
  if (heading) heading.focus({ preventScroll: true });
}

// A turn's result, e.g. "Time's up · Blue", "+6 points", "3 guessed · 1 skipped".
// Both the turn-end screen and the suspense screen show it, each with its own
// four elements. [a, b] = list puts the first item in a, the second in b, …
function drawTurnResult(team, turn, [nameText, pointsText, unitText, detailText]) {
  nameText.textContent = team.name;
  nameText.className = 'team-name team-' + team.color;
  pointsText.textContent = '+' + turn.score;
  unitText.textContent = turn.score === 1 ? 'point' : 'points';
  detailText.textContent = `${turn.guessed} guessed · ${turn.skipped} skipped`;
}

// Show one screen and hide the others. Gives back true if the screen changed.
function showScreen(newScreen) {
  // Two phases can share a screen, so there may be nothing to do.
  if (!newScreen.hidden) return false;

  for (const screen of Object.values(screens)) {
    screen.hidden = screen !== newScreen;
  }

  // The button that was just pressed is now hidden. Move to the new screen's
  // heading, so screen readers read it out and the Tab key starts from there.
  window.scrollTo(0, 0);
  newScreen.querySelector('h1').focus({ preventScroll: true });
  return true;
}

// The smallest a name may shrink to, in pixels. The widest name (16 W's)
// needs 10 px to fit on a half-width name button at 375 px.
const MIN_NAME_SIZE = 10;

// Which buttons are on screen now, e.g. "players|2|Sam,Alex,Jo". render()
// runs every second, and a button rebuilt in the middle of a tap would lose
// the tap, so the buttons are only rebuilt when this changes.
let guesserButtonsKey = '';

// In Players and 1v1: one button per player except the sound-maker, in their
// colour, before Skip. In Teams mode: no name buttons, just Got it.
function drawGuesserButtons(state) {
  const isPlayers = isEveryoneForThemselves(state);
  const names = state.teams.map((team) => team.name).join(',');
  const key = `${state.mode}|${state.currentTeam}|${names}`;
  if (key === guesserButtonsKey) return;
  guesserButtonsKey = key;

  screens.acting.classList.toggle('players', isPlayers);
  gotItButton.hidden = isPlayers;
  for (const old of actingButtons.querySelectorAll('[data-guesser]')) {
    old.remove();
  }
  if (!isPlayers) return;

  state.teams.forEach((team, index) => {
    if (index === state.currentTeam) return; // you can't guess your own sound

    const button = document.createElement('button');
    button.className = 'button button-name team-' + team.color;
    button.dataset.guesser = index; // main.js reads this to know who guessed
    button.textContent = team.name;
    button.setAttribute('aria-label', `${team.name} got it`);
    // insertBefore puts it in front of Skip, so Skip stays last.
    actingButtons.insertBefore(button, skipButton);
    fitName(button);
  });
}

// Make a long name smaller until it fits on one line, on a name button or
// in a score row, and return the size it ended at, in pixels. It only works
// while the name is on screen, because a hidden element has no width.
function fitName(element) {
  element.style.fontSize = ''; // start from the normal size in styles.css
  let size = parseFloat(getComputedStyle(element).fontSize);
  while (isTooWide(element) && size > MIN_NAME_SIZE) {
    size -= 1;
    element.style.fontSize = size + 'px';
  }
  return size;
}

// Is the text wider than the room inside its element? A Range covers the
// text itself and measures it to a fraction of a pixel. (scrollWidth rounds
// to whole pixels, so it could miss a name half a pixel too wide, which the
// browser then cut with "…".)
function isTooWide(element) {
  const range = document.createRange();
  range.selectNodeContents(element);
  const textWidth = range.getBoundingClientRect().width;

  // clientWidth includes the padding, so take that off to get the room.
  const style = getComputedStyle(element);
  const room = element.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  return textWidth > room;
}

// Show the secret prompt. A new one pops in, so it's clear that it changed.
function drawPrompt(text) {
  if (promptText.textContent === text) return; // render() also runs every second
  promptText.textContent = text;
  if (reduceMotion.matches) return;
  promptText.animate(
    [{ transform: 'scale(0.7)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }],
    { duration: 250, easing: 'ease-out' },
  );
}

// The Home screen: with a game to resume, that becomes the bright main
// button, and Play turns into a quieter "New game".
function drawHome(state) {
  const canResume = state.savedGame !== null;
  resumeButton.hidden = !canResume;
  playButton.textContent = canResume ? 'New game' : 'Play';
  playButton.classList.toggle('button-action', !canResume);
  playButton.classList.toggle('button-quiet', canResume);
}

// The line under the title. It's separate from render() because it isn't part
// of the game state: main.js picks a new one each time Home appears.
export function showMessage(text) {
  homeMessage.textContent = text;
}

// Switch a button off for a second. main.js calls this when a new screen puts
// a button right where the last one was. `name` is a key of pausableButtons.
export function pauseButton(name) {
  const button = pausableButtons[name];
  button.disabled = true;
  setTimeout(() => { button.disabled = false; }, 1000);
}

// After a team's × is tapped, that × is gone, so give keyboard users
// somewhere to be.
export function focusAddTeam() {
  addTeamButton.focus();
}

// The settings screen: sound on or off. Like the Home message, it isn't part
// of the game state.
export function showSoundChoice(isOn) {
  for (const button of soundButtons) {
    markChosen(button, (button.dataset.sound === 'on') === isOn);
  }
}

// How does the game end?: one card per ending (the chosen one is open), the
// steppers, and the turn length.
function drawGameSettings(state) {
  app.className = '';

  for (const card of endCards) {
    const isChosen = card.dataset.end === state.endMode;
    // Everyone goes once is for Teams only.
    card.hidden = card.dataset.end === 'once' && state.mode !== 'teams';
    card.classList.toggle('chosen', isChosen);
    markChosen(card.querySelector('.end-pick'), isChosen);
    // "inert" makes a part of the page untouchable and silent to screen
    // readers: here, the folded-away part of each card.
    card.querySelector('.end-open').inert = !isChosen;
    card.querySelector('.end-short').inert = isChosen;
  }

  // Every number on the screen that follows a setting, e.g. "First to 15 points".
  for (const number of settingNumbers) {
    number.textContent = state[number.dataset.show];
  }
  for (const word of turnsWords) {
    word.textContent = state.totalRounds === 1 ? 'turn' : 'turns';
  }

  // − fades at the smallest value, + at the largest.
  for (const button of stepperButtons) {
    const { min, max } = SETTING_RANGES[button.dataset.setting];
    const value = state[button.dataset.setting];
    button.disabled = Number(button.dataset.change) < 0 ? value <= min : value >= max;
  }

  drawEndPictures(state);

  // The whole game's length, on the button that starts it. Who's playing?
  // came first, so the number of teams is known.
  // Everyone goes once also says how many people play, and for how many rounds,
  // e.g. "6 players · 3 rounds · about 8 min".
  if (state.endMode === 'once') {
    const people = state.teams.length * state.playersPerTeam;
    const rounds = getTotalRounds(state);
    startEstimate.textContent = `${people} players · ${rounds} rounds · about ${getGameMinutes(state)} min`;
  } else {
    startEstimate.textContent = getMinutesText(getGameMinutes(state));
  }
}

// How far along each team's lane is in the race picture, as if mid-game.
const RACE_PROGRESS = { red: 72, blue: 48, yellow: 62, green: 34, orange: 54, purple: 42 };

// The pictures of how each ending plays, in the teams' (or players') colours.
// With 3 or more they're drawn smaller, side by side, so the screen still
// fits a small phone.
function drawEndPictures(state) {
  const colors = state.teams.map((team) => team.color);
  const count = colors.length;
  // 3 rows to a column (6 as 3 + 3), but 4 as 2 + 2.
  const rows = count === 4 ? 2 : 3;
  const columns = Math.ceil(count / rows);

  racePicture.classList.toggle('three', count === 3);
  racePicture.classList.toggle('many', count > 3);
  dotsPicture.classList.toggle('many', count > 2);
  dotsPicture.style.setProperty('--rows', rows);
  dotsPicture.style.setProperty('--cols', columns);
  figuresPicture.classList.toggle('many', count > 2);
  figuresPicture.style.setProperty('--cols', count === 4 ? 2 : 3);

  // First to 15 points: a lane per team, racing to the finish line.
  drawPicture(raceLanes, colors.join(), () => colors.map((color) =>
    `<span class="end-lane team-${color}"><span style="--progress: ${RACE_PROGRESS[color]}%"></span></span>`
  ).join(''));

  // 5 turns each: a dot per turn, about 2 in 5 filled in as played.
  // --n staggers the dots, so they pop in one after another.
  const turns = state.totalRounds;
  const played = Math.floor(turns * 0.4);
  drawPicture(dotsPicture, `${colors.join()} ${turns}`, () => colors.map((color) => {
    const dots = Array.from({ length: turns }, (_, i) =>
      `<span class="${i < played ? 'played' : ''}" style="--n: ${i}"></span>`).join('');
    return `<div class="team-${color}">${dots}</div>`;
  }).join(''));

  // Everyone goes once: a figure for each player in each team.
  const players = state.playersPerTeam;
  drawPicture(figuresPicture, `${colors.join()} ${players}`, () => colors.map((color, team) => {
    const figures = Array.from({ length: players }, (_, i) =>
      `<span style="--n: ${count > 2 ? team + i : team * players + i}"></span>`).join('');
    return `<div class="team-${color}">${figures}</div>`;
  }).join(''));
}

// Draw a picture only when what it shows has changed (`key`). Drawing it
// again would replace the pieces, and new pieces appear at once instead of
// growing when their card opens.
function drawPicture(element, key, makeHtml) {
  if (element.dataset.drawn === key) return;
  element.dataset.drawn = key;
  element.innerHTML = makeHtml();
}

// What play style?: one card per style; the chosen one is lit up.
function drawPlayStyle(state) {
  app.className = '';
  for (const button of playModeButtons) {
    markChosen(button, button.dataset.playMode === state.mode);
  }
}

// The heading of Who's playing?, for each play style.
const TEAMS_HEADINGS = {
  teams: 'Name your Teams',
  players: 'Add your Players',
  duel: "Who's playing?",
};

// Who's playing?: one row per team (or player).
function drawWhoIsPlaying(state) {
  app.className = '';
  teamsHeading.textContent = TEAMS_HEADINGS[state.mode];

  // In Players and 1v1, each row is a player, so the words change.
  const rowKind = isEveryoneForThemselves(state) ? 'player' : 'team';
  addTeamButton.textContent = `+ Add ${rowKind}`;

  const canRemove = state.teams.length > getMinTeams(state);
  const rows = state.teams.map((team, index) => createTeamRow(team, index, canRemove, rowKind));
  teamList.replaceChildren(...rows);
  // 1v1 is always 2 players, so it never shows + Add player.
  addTeamButton.hidden = state.teams.length >= getMaxTeams(state);
}

// "About 1 minute" or "About 5 minutes", for the go button on How does the game end?.
function getMinutesText(minutes) {
  return minutes === 1 ? 'About 1 minute' : `About ${minutes} minutes`;
}

// aria-pressed tells screen readers which one is chosen; the CSS uses it too.
function markChosen(button, isChosen) {
  button.setAttribute('aria-pressed', isChosen);
}

// A small pencil drawn in code (SVG), so it can take the team's colour.
// "currentColor" means: use the CSS colour of the element it sits in.
const PENCIL_ICON = `
  <svg class="team-pencil" viewBox="0 0 24 24" aria-hidden="true"
       fill="none" stroke="currentColor" stroke-width="2.5"
       stroke-linecap="round" stroke-linejoin="round">
    <path d="M4 20h4L19 9l-4-4L4 16z" />
    <path d="M13 7l4 4" />
  </svg>`;

// Each row looks like this (the × only when there are 3 or more teams):
//   <div class="team-row team-red">
//     <div class="team-name-box can-remove">
//       <input class="team-input" data-index="0" placeholder="Red">
//       <svg class="team-pencil">…</svg>
//       <button class="remove-team" data-index="0">×</button>
//     </div>
//   </div>
// `rowKind` is 'team' or 'player', for screen readers.
function createTeamRow(team, index, canRemove, rowKind) {
  const defaultName = getDefaultName(team.color);

  const row = document.createElement('div');
  row.className = 'team-row team-' + team.color;

  const nameBox = document.createElement('div');
  nameBox.className = 'team-name-box';

  const input = document.createElement('input');
  input.className = 'team-input';
  input.dataset.index = index;
  input.value = team.name;
  input.placeholder = defaultName;
  input.maxLength = MAX_NAME_LENGTH; // longer names get cut off ("…") on the scoreboard of a small phone
  input.autocomplete = 'off';
  input.enterKeyHint = 'done';
  input.setAttribute('aria-label', `Name for ${rowKind} ${defaultName}`);
  input.setAttribute('aria-describedby', 'team-hint');

  nameBox.append(input);
  nameBox.insertAdjacentHTML('beforeend', PENCIL_ICON);
  row.append(nameBox);

  if (canRemove) {
    const button = document.createElement('button');
    button.className = 'remove-team';
    button.dataset.index = index;
    button.textContent = '×';
    button.setAttribute('aria-label', `Remove ${rowKind} ${defaultName}`);
    nameBox.append(button);
    nameBox.classList.add('can-remove'); // the CSS makes room for the ×
  }

  return row;
}

// A line about the race, for players to read out if they want to, in
// `element`. game.js decides the situation; this picks the words for it.
function drawCommentary(state, element) {
  const facts = getCommentary(state);
  const versions = facts ? commentary[facts.type] : null;

  // Nobody has scored yet, or commentary.json didn't load.
  element.hidden = !versions;
  if (!versions) return;

  // Pick a version from the round and team, not at random, so it stays the
  // same if the screen is drawn again. It changes from one turn to the next.
  const version = versions[(state.round + state.currentTeam) % versions.length];
  element.textContent = fillIn(version, facts);
}

// Swap each {placeholder} in a line for the real value,
// e.g. "{team} leads by {points}." → "Red leads by 3 points."
function fillIn(line, facts) {
  let text = line;
  if (facts.team) text = text.replaceAll('{team}', facts.team.name);
  if (facts.other) text = text.replaceAll('{other}', facts.other.name);
  if (facts.teams) text = text.replaceAll('{teams}', joinNames(facts.teams));
  if (facts.points !== undefined) {
    text = text.replaceAll('{points}', facts.points === 1 ? '1 point' : `${facts.points} points`);
  }
  if (facts.score !== undefined) text = text.replaceAll('{score}', facts.score);
  if (facts.target !== undefined) text = text.replaceAll('{target}', facts.target);
  if (facts.count !== undefined) text = text.replaceAll('{count}', facts.count);
  // A line can start with a placeholder, e.g. "{points} more and …".
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// The button under the scores: a new turn, a new round, or (for a game saved
// by an older version on its last turn) the final scores.
function drawNextButton(state) {
  const lastTurn = isLastTurn(state);

  if (lastTurn) {
    nextTurnButton.textContent = 'See final scores';
  } else if (isLastTurnOfRound(state)) {
    nextTurnButton.textContent = 'Next round';
  } else {
    nextTurnButton.textContent = 'Next turn';
  }
}

// The final screen: who won in big letters, their points, then everyone else.
function drawGameOver(state) {
  const topTeams = getTopTeams(state);
  const isDraw = topTeams.length > 1;
  if (!isDraw) app.className = 'team-' + topTeams[0].color;

  // Highest score first. (sort() changes the list it's given, but map() makes
  // a new one, so the game's teams keep their order.) No "+N" here: at the end,
  // only the totals matter, and the suspense screen showed the last turn.
  const ranked = state.teams
    .map((team) => ({ team: team, gained: 0 }))
    .sort((a, b) => b.team.score - a.team.score);

  // One or two names fit in the big letters, so they don't need a row as
  // well. With three or more at the top, everyone goes in the rows.
  const named = topTeams.length <= 2 ? topTeams : [];
  const others = ranked.filter((row) => !named.includes(row.team));
  finalScoreboard.hidden = others.length === 0;
  screens.gameOver.classList.toggle('many-scores', others.length >= MANY_SCORES);
  drawScoreboard(finalRows, others);

  // e.g. "24 points", or "18 points each" for a draw.
  const score = topTeams[0].score;
  const unit = score === 1 ? 'point' : 'points';
  finalPoints.textContent = isDraw ? `${score} ${unit} each` : `${score} ${unit}`;

  // Under the points, e.g. "Won by just 2 points. What a finish!"
  drawCommentary(state, finalCommentary);

  // Last, because the letters fill whatever space is left.
  drawWinnerTitle(topTeams);
  drawFireworks(topTeams);
}

// The first and last fireworks are in the winner's colour (in a draw, the
// first two winners' colours). The five between use the other team colours.
function drawFireworks(topTeams) {
  const first = topTeams[0].color;
  const last = topTeams[1]?.color ?? first; // ?. and ?? cope with no second team
  const others = DEFAULT_TEAMS.map((team) => team.color).filter((color) => color !== first);
  const colors = [first, ...others, last];
  fireworks.innerHTML = FIREWORKS.map((place, index) => createFirework(place, colors[index])).join('');
}

// When each firework bursts, in seconds after the final screen appears, so
// main.js can play a pop for each. With "reduce motion" on there are none.
export function getBurstTimes() {
  if (reduceMotion.matches) return [];
  return FIREWORKS.map((firework) => firework.launch + FLIGHT_SECONDS);
}

// One rocket and its burst, as SVG. styles.css does the moving. The burst is
// drawn 200 wide, then scaled to its size. pathLength="1200" makes each of
// its 12 lines count as 100 long, whatever their real length.
function createFirework({ x, y, size, launch }, color) {
  const outer = getBurstLines(8, 96, 0);
  const inner = getBurstLines(4, 62, 15);
  return `
    <g class="team-${color}" style="--launch: ${launch}s" transform="translate(${x} ${y})">
      <g class="rocket">
        <path class="rocket-flame" d="M-4 34H4L0 64Z" />
        <path class="rocket-body" d="M0 3Q8 12 7 34H-7Q-8 12 0 3Z" />
      </g>
      <g transform="scale(${size / 200})">
        <g class="burst">
          <path class="burst-outline" pathLength="1200" d="${outer}" />
          <path pathLength="1200" d="${outer}" />
          <path class="burst-outline" pathLength="1200" d="${inner}" />
          <path class="burst-inner" pathLength="1200" d="${inner}" />
        </g>
      </g>
    </g>`;
}

// 12 lines pointing out from the middle, like the hours on a clock. Each goes
// from `start` to `end` away from the middle; `turn` turns them all, in degrees.
// Math.cos and Math.sin turn an angle into how far across and down to go.
function getBurstLines(start, end, turn) {
  let path = '';
  for (let i = 0; i < 12; i++) {
    const angle = (i * 30 + turn) * Math.PI / 180;
    const across = Math.cos(angle);
    const down = Math.sin(angle);
    path += `M${across * start} ${down * start}L${across * end} ${down * end}`;
  }
  return path;
}

// "Red wins!", "Red & Blue draw!" or "3-way draw!" in big cartoon letters.
function drawWinnerTitle(topTeams) {
  const isDraw = topTeams.length > 1;
  let words; // each word is { text, style }, where style is its colour's CSS class

  if (topTeams.length > 2) {
    words = [{ text: `${topTeams.length}-way` }];
    finalHeading.setAttribute('aria-label', `${topTeams.length}-way draw!`);
  } else if (isDraw) {
    words = [...getNameWords(topTeams[0]), { text: '&' }, ...getNameWords(topTeams[1])];
    finalHeading.setAttribute('aria-label', joinNames(topTeams) + ' draw!');
  } else {
    words = getNameWords(topTeams[0]);
    finalHeading.setAttribute('aria-label', topTeams[0].name + ' wins!');
  }

  // The last word gets its own line, except after a name with several words:
  // there it carries on from the name, to save space.
  const lines = [{ words: words }];
  if (isDraw) {
    lines.push({ words: [{ text: 'draw!' }], style: 'lettering-big' });
  } else if (words.length > 1) {
    words.push({ text: 'wins!' });
  } else {
    lines.push({ words: [{ text: 'wins!' }], style: 'lettering-small' });
  }

  // Two copies: the outlines, then the colours on top (see styles.css).
  finalHeading.replaceChildren(
    createLettering(lines, 'lettering-outline'),
    createLettering(lines, 'lettering-front'),
  );
  const letterCount = finalHeading.querySelectorAll('.lettering-front .letter').length;
  const gap = Math.min(LETTER_GAP, MAX_WAIT / letterCount);
  finalHeading.style.setProperty('--letter-gap', gap + 's');
  fitTitle(isDraw ? MAX_DRAW_SIZE : MAX_WIN_SIZE);
}

// "Thundering Hippo" → two words, both in the team's colour.
function getNameWords(team) {
  return team.name.split(' ').filter((word) => word !== '')
    .map((word) => ({ text: word, style: 'team-' + team.color }));
}

// One copy of the title. Screen readers skip it: they read the heading's
// aria-label instead, not one letter at a time.
function createLettering(lines, style) {
  const lettering = document.createElement('span');
  lettering.className = 'lettering ' + style;
  lettering.setAttribute('aria-hidden', 'true');

  let order = 0; // counts the letters, so they bounce in from first to last

  for (const { words, style: lineStyle } of lines) {
    const line = document.createElement('span');
    if (lineStyle) line.classList.add(lineStyle);
    for (const { text, style: wordStyle } of words) {
      const word = document.createElement('span');
      word.className = 'lettering-word';
      if (wordStyle) word.classList.add(wordStyle);
      for (const piece of splitLetters(text)) {
        const letter = document.createElement('span');
        letter.className = 'letter';
        letter.textContent = piece;
        letter.style.setProperty('--order', order);
        order += 1;
        word.append(letter);
      }
      line.append(word, ' '); // the space lets a long name wrap between words
    }
    lettering.append(line);
  }
  return lettering;
}

// "Red" → ['R', 'e', 'd']. Emoji, and letters that join up (as in Arabic),
// would break if they were split, so a word with any of those stays whole.
// \p{…} matches a kind of character: Latin letters, punctuation and numbers.
function splitLetters(word) {
  return /^[\p{Script=Latin}\p{P}\p{N}]+$/u.test(word) ? [...word] : [word];
}

// Find the biggest size where every word fits across the screen, and all the
// lines fit in the space above the points.
function fitTitle(maxSize) {
  const lettering = finalHeading.firstElementChild;
  const words = [...lettering.querySelectorAll('.lettering-word')];
  const lines = [...lettering.children];

  function isTooBig() {
    const height = lines.reduce((total, line) => total + line.offsetHeight, 0);
    return height + OUTLINE_SPACE > finalHeading.clientHeight
      || words.some((word) => word.offsetWidth > finalHeading.clientWidth);
  }

  let size = maxSize;
  finalHeading.style.setProperty('--title-size', size + 'px');
  while (isTooBig() && size > MIN_NAME_SIZE) {
    size -= 1;
    finalHeading.style.setProperty('--title-size', size + 'px');
  }
}

// Turn a list of teams into "Red and Blue" or "Red, Blue and Purple".
function joinNames(teams) {
  const names = teams.map((team) => team.name);
  const lastName = names.pop(); // takes the last name off the list
  return names.join(', ') + ' and ' + lastName;
}

// Each team with the points it scored this turn, in the game's order,
// e.g. [{ team: {…Red…}, gained: 0 }, { team: {…Blue…}, gained: 6 }].
function getScoreRows(state) {
  const points = getTurnPoints(state);
  return state.teams.map((team, index) => ({ team: team, gained: points[index] }));
}

// Make one row per team and put them in `container`, replacing old rows.
// `rows` comes from getScoreRows. A team that scored this turn looks like:
//   <div class="score-row team-red">
//     <span class="score-name team-name">Red</span>
//     <span class="score-right">
//       <span class="score-gain">+6<span class="visually-hidden"> this turn, total</span></span>
//       <span class="score-value">10</span>
//     </span>
//   </div>
// A screen reader says "Red, +6 this turn, total 10".
function drawScoreboard(container, rows) {
  const rowElements = rows.map(({ team, gained }) => {
    const row = document.createElement('div');
    row.className = 'score-row team-' + team.color;

    const name = document.createElement('span');
    name.className = 'score-name team-name';
    name.textContent = team.name;

    const right = document.createElement('span');
    right.className = 'score-right';

    // Only a team that scored this turn gets a "+N".
    if (gained > 0) {
      const gain = document.createElement('span');
      gain.className = 'score-gain';
      gain.textContent = '+' + gained;
      // Screen readers only: say what the two numbers mean.
      const meaning = document.createElement('span');
      meaning.className = 'visually-hidden';
      meaning.textContent = ' this turn, total';
      gain.append(meaning);
      right.append(gain);
    }

    const value = document.createElement('span');
    value.className = 'score-value';
    value.textContent = team.score;
    right.append(value);

    row.append(name, right);
    return { row: row, name: name };
  });

  container.replaceChildren(...rowElements.map((item) => item.row));
  // Now the rows are on screen and have a width, shrink any long names.
  // Then give every name the size the longest one needed, so the list reads
  // as one tidy block. With short names, they all keep the normal size.
  const sizes = rowElements.map((item) => fitName(item.name));
  const smallest = Math.min(...sizes);
  for (const item of rowElements) {
    item.name.style.fontSize = smallest + 'px';
  }
}

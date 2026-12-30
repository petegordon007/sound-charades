// Game rules and state. No DOM code in this file.
//
// Every function takes the current state and returns a NEW state object.
// Nothing here changes the old state, touches the page or runs a timer.
//
// The app opens on:
//   'home'    → the title, Play, How to play and Settings
// From there, players can go to any of these, and back again:
//   'howTo'   → read the rules (also reached from 'pass', during a game)
//   'settings' → switch the sound on or off
//   'style'   → What play style?: Teams, Players or 1v1 (Play goes here)
//   'teams'   → Who's playing?: the names
//               (only reached from 'style', with Let's go!; Back returns there)
//   'setup'   → How does the game end?: how the game ends, how long a turn lasts
//               (only reached from 'teams', with Let's go!; Back returns there)
// Then a game moves through these phases, over and over:
//   'pass'    → hand the phone to the next team's player
//   'pick'    → that player chooses Easy, Medium or Hard
//   'acting'  → the timer is running; Got it (Players and 1v1: who got it) / Skip
//   'timeUp'  → the timer ran out; did they guess the last prompt in time?
//   'turnEnd' → show this turn's points and every team's score
// then back to 'pass' for the next team. The last turn of the game skips
// 'turnEnd' and goes from 'timeUp' to:
//   'reveal'  → that turn's points and "And the winner is…", for a moment of
//               suspense; it moves on by itself
//   'gameOver' → who won or drew, and every score; Play again goes back to 'teams'

// How many points a correct guess is worth at each level.
export const POINTS = { easy: 1, medium: 2, hard: 3 };

// In Players and 1v1, the player who guesses a prompt scores this many points,
// whatever its level. The sound-maker still scores the level's points.
export const GUESSER_POINTS = 1;

// How long a turn lasts, in seconds, when the app opens.
const DEFAULT_TURN_SECONDS = 60;

// Reaching the target score makes the current round the last one.
// This is the target chosen when the app opens; players can change it.
export const TARGET_SCORE = 15;

// The same, for a game with a fixed number of rounds.
export const TOTAL_ROUNDS = 5;

// Everyone goes once (Teams only): every player makes one sound, so a team of 3
// plays 3 rounds. Players choose the team size; this is where it starts.
const PLAYERS_PER_TEAM = 3;
export const MIN_PLAYERS_PER_TEAM = 2;
export const MAX_PLAYERS_PER_TEAM = 6;

// Each setting on How does the game end? is a stepper (− 15 +). These are
// the smallest and largest values, and how much one tap changes them.
// ui.js greys out − and + at the ends; the setters below refuse anything else.
export const SETTING_RANGES = {
  targetScore: { min: 5, max: 50, step: 1 },     // Points to win
  totalRounds: { min: 1, max: 10, step: 1 },     // Turns each
  turnSeconds: { min: 15, max: 120, step: 15 },  // Seconds per turn: 15, 30, 45 … 120
  playersPerTeam: { min: MIN_PLAYERS_PER_TEAM, max: MAX_PLAYERS_PER_TEAM, step: 1 },
};

// Is this a value the setting's stepper can show? It must be a whole number,
// inside the range, and a whole number of steps from the smallest value.
// (% gives what's left over after dividing: 45 % 15 is 0, 50 % 15 is 5.)
export function isAllowed(setting, value) {
  const { min, max, step } = SETTING_RANGES[setting];
  return Number.isInteger(value) && value >= min && value <= max && (value - min) % step === 0;
}

// The ways a game can end. 'once' is Everyone goes once, and only Teams has it: in
// Players and 1v1 it would always be one round.
const END_MODES = ['target', 'rounds', 'once'];

// For the time estimates on the setup screens. In playtests a team scored
// about 9 points in a 60-second turn: 0.15 points a second. Tune after playtests.
const POINTS_PER_SECOND = 0.15;

// Roughly how long it takes to hand the phone over and pick a level.
const HANDOVER_SECONDS = 15;

// How many teams can play.
export const MIN_TEAMS = 2;
export const MAX_TEAMS = 6;

// Players mode needs at least 3 players. Two players have 1v1 instead.
// The most is the same as for teams.
export const MIN_PLAYERS = 3;

// 1v1 is for exactly 2 players. Both score, as in Players mode: the guesser
// 1 point, the sound-maker the level's points. So a sound-maker who picks only
// Easy prompts can't pull ahead, and the game ends in a draw.
// (To playtest: do players feel the pull to pick Medium and Hard?)
const DUEL_PLAYERS = 2;

// The ways to play: in teams ('teams'), everyone for themselves ('players'),
// or two players head to head ('duel', shown as 1v1).
const MODES = ['teams', 'players', 'duel'];

// Does everyone play for themselves, so guessers score too? True in Players
// and 1v1, false in Teams, where the whole team guesses together.
export function isEveryoneForThemselves(state) {
  return state.mode !== 'teams';
}

// Each team has its own colour, in the order of the Pride flag. `name` is used when the
// players don't type one. `color` names a CSS class (team-red …) in styles.css.
export const DEFAULT_TEAMS = [
  { name: 'Red', color: 'red' },
  { name: 'Orange', color: 'orange' },
  { name: 'Yellow', color: 'yellow' },
  { name: 'Green', color: 'green' },
  { name: 'Blue', color: 'blue' },
  { name: 'Purple', color: 'purple' },
];

// The order colours are handed out as teams are added. Red and Blue come
// first because they are easy to tell apart.
// The longest name a team or player can have. Longer names get cut off ("…")
// on the scoreboard of a small phone. The name box in ui.js uses it too.
export const MAX_NAME_LENGTH = 16;

const ADD_ORDER = ['red', 'blue', 'yellow', 'green', 'orange', 'purple'];

// Make the state for when the app opens: the Home screen, with the setup
// choices ready behind it.
// `saved` holds what was remembered from last time: { turnSeconds, used, game }.
// Anything that wasn't saved is null or missing, so check before using it.
// `mode` is only passed after a game, to keep the same one. When the app
// opens, it's always Teams: a remembered mode turned out to be confusing.
export function createHome(decks, saved) {
  // 'teams', 'players' or 'duel'. Check it's one we offer.
  const mode = MODES.includes(saved.mode) ? saved.mode : 'teams';
  return {
    phase: 'home',
    mode: mode,
    teams: createRows(mode),
    endMode: 'target',          // 'target' (target score), 'rounds' (fixed rounds) or 'once' (one turn)
    targetScore: TARGET_SCORE,  // only used when endMode is 'target'
    totalRounds: TOTAL_ROUNDS,  // only used when endMode is 'rounds'
    playersPerTeam: PLAYERS_PER_TEAM, // only used when endMode is 'once'
    // A saved setting could be out of date, so check it's one we offer.
    turnSeconds: isAllowed('turnSeconds', saved.turnSeconds) ? saved.turnSeconds : DEFAULT_TURN_SECONDS,
    decks: decks,               // every prompt we can draw from, by level
    used: Array.isArray(saved.used) ? saved.used : [], // prompts already shown, in this game or earlier ones
    savedGame: isUnfinished(saved.game) ? saved.game : null, // a game to resume, if any
  };
}

// The phases when a game is being played.
// 'reveal' counts too, so a refresh during the suspense doesn't lose the result.
const PLAYING_PHASES = ['pass', 'pick', 'acting', 'timeUp', 'turnEnd', 'reveal'];

// Is this a game that has started and isn't over yet?
export function isUnfinished(game) {
  return game !== null && game !== undefined && PLAYING_PHASES.includes(game.phase);
}

// The part of the state to save, so the game can be resumed later. The decks
// are left out (they're in prompts.json), and so are the used prompts, which
// are saved on their own.
export function getGameToSave(state) {
  const { decks, used, ...game } = state; // `game` gets everything else
  return game;
}

// Carry on with the saved game.
export function resumeGame(state) {
  if (state.phase !== 'home' || !state.savedGame) return state;
  const game = {
    mode: 'teams', // a game saved before Players mode existed has no mode
    roundScores: [], // nor does an older game have these
    ...state.savedGame,
    // A turn saved before Players mode existed has no list of guessers.
    turn: { guessers: [], ...state.savedGame.turn },
    nextTurnSeconds: state.turnSeconds,
    decks: state.decks,
    used: state.used,
  };

  // Between turns, or when the app was asking about the last guess, nothing
  // was lost: go straight back there. Otherwise, start the same team's turn again.
  if (game.phase === 'turnEnd' || game.phase === 'timeUp') return game;
  // The game had finished and the winner was about to appear: show them now.
  if (game.phase === 'reveal') return showWinner(game);
  return { ...game, phase: 'pass', turn: createTurn(game.turnSeconds) };
}

// Play on the Home screen: choose the play style first, then who's playing.
// Playtests showed that groups sort out who's playing before the game.
export function openStyle(state) {
  if (state.phase !== 'home') return state;
  return { ...state, phase: 'style' };
}

// Let's go! on What play style?: choose who's playing.
export function openTeams(state) {
  if (state.phase !== 'style') return state;
  return { ...state, phase: 'teams' };
}

// Back on Who's playing?: return to What play style?. The names are kept,
// unless the players then choose a different style.
export function backToStyle(state) {
  if (state.phase !== 'teams') return state;
  return { ...state, phase: 'style' };
}

// The pages of How to play. 'contents' lists all the others; 'intro' is the
// script, read out to everyone.
const HELP_PAGES = [
  'contents', 'intro', 'style', 'teams', 'game',
  'play-teams', 'play-players', 'play-duel', 'fair',
];

// How to play opens at the page about the screen it was opened from: each
// setup screen at its own page, and between turns at how to play the style
// being played. From Home, it opens at the contents.
function getFirstHelpPage(state) {
  if (state.phase === 'style') return 'style';
  if (state.phase === 'teams') return 'teams';
  if (state.phase === 'setup') return 'game';
  if (state.phase === 'pass') return 'play-' + state.mode;
  return 'contents';
}

// How to play, on the Home screen, the setup screens or between turns.
// `helpPage` is the page showing, and `rulesFrom` remembers which screen to
// go back to.
export function openHowTo(state) {
  if (!['home', 'style', 'teams', 'setup', 'pass'].includes(state.phase)) return state;
  return {
    ...state,
    phase: 'howTo',
    helpPage: getFirstHelpPage(state),
    rulesFrom: state.phase,
  };
}

// A card on the contents, or ‹ Contents on a page.
export function openHelpPage(state, page) {
  if (state.phase !== 'howTo' || !HELP_PAGES.includes(page)) return state;
  return { ...state, helpPage: page };
}

// ‹ Back on the contents, or Close on a page: return to where the players
// came from.
export function closeHowTo(state) {
  if (state.phase !== 'howTo') return state;
  const { helpPage, rulesFrom, ...rest } = state; // `rest` gets everything else
  return { ...rest, phase: rulesFrom };
}

// Settings on the Home screen.
export function openSettings(state) {
  if (state.phase !== 'home') return state;
  return { ...state, phase: 'settings' };
}

// Let's go! on Who's playing?: choose which game.
export function openSetup(state) {
  if (state.phase !== 'teams') return state;
  return { ...state, phase: 'setup' };
}

// Back on How does the game end?: return to Who's playing?. The game choices are kept.
export function backToTeams(state) {
  if (state.phase !== 'setup') return state;
  return { ...state, phase: 'teams' };
}

// Has the game started? Before the first turn, the Pass screen's Back goes
// to How does the game end?; after it, Pause game goes Home.
export function isFirstTurn(state) {
  return state.phase === 'pass' && state.round === 1 && state.currentTeam === 0;
}

// Back on the Pass screen, before the first turn: change the game.
// The game hasn't started, so it isn't kept to resume.
export function backToSetup(state) {
  if (!isFirstTurn(state)) return state;
  return { ...createNextHome(state), phase: 'setup' };
}

// Back to the Home screen. Any teams already set up are kept.
export function goHome(state) {
  // Leaving a game between turns: keep it, ready to resume.
  if (state.phase === 'pass') {
    return { ...createNextHome(state), savedGame: getGameToSave(state) };
  }
  if (!['style', 'settings'].includes(state.phase)) return state;
  return { ...state, phase: 'home' };
}

// The name a team gets if nobody types one, e.g. 'red' → 'Red'.
export function getDefaultName(color) {
  return DEFAULT_TEAMS.find((team) => team.color === color).name;
}

// Add a team in the next free colour, at its place in the rainbow.
// Teams play in the order they are listed, so that is rainbow order too.
export function addTeam(state) {
  if (state.phase !== 'teams' || state.teams.length >= getMaxTeams(state)) return state;
  const usedColors = state.teams.map((team) => team.color);
  const freeColor = ADD_ORDER.find((color) => !usedColors.includes(color));
  const teams = [...state.teams, { name: '', color: freeColor }];
  return { ...state, teams: sortByRainbow(teams) };
}

// Put a list of teams in the same order as DEFAULT_TEAMS.
function sortByRainbow(teams) {
  const rainbow = DEFAULT_TEAMS.map((team) => team.color);
  return [...teams].sort((a, b) => rainbow.indexOf(a.color) - rainbow.indexOf(b.color));
}

// Fresh rows for the setup screen, with no names typed: as few as the mode
// allows. Teams and 1v1: Red and Blue. Players: Red, Yellow and Blue.
function createRows(mode) {
  const colors = ADD_ORDER.slice(0, getMinTeams({ mode: mode }));
  return sortByRainbow(colors.map((color) => ({ name: '', color: color })));
}

// The fewest rows the setup screen allows: 2 teams, 3 players, or 2 for 1v1.
export function getMinTeams(state) {
  if (state.mode === 'players') return MIN_PLAYERS;
  if (state.mode === 'duel') return DUEL_PLAYERS;
  return MIN_TEAMS;
}

// The most rows the setup screen allows: 6, or exactly 2 for 1v1.
export function getMaxTeams(state) {
  return state.mode === 'duel' ? DUEL_PLAYERS : MAX_TEAMS;
}

// Take out the team at this position in the list.
export function removeTeam(state, index) {
  if (state.phase !== 'teams' || state.teams.length <= getMinTeams(state)) return state;
  return { ...state, teams: state.teams.filter((team, i) => i !== index) };
}

// Save the name being typed for the team at this position.
export function renameTeam(state, index, name) {
  if (state.phase !== 'teams') return state;
  // Array.from splits the name into letters (an emoji counts as one), so the
  // cut never breaks a letter in half. slice keeps the first 16.
  const short = Array.from(name).slice(0, MAX_NAME_LENGTH).join('');
  const teams = state.teams.map((team, i) => (i === index ? { ...team, name: short } : team));
  return { ...state, teams: teams };
}

// Choose how to play: 'teams', 'players' or 'duel' (1v1).
// Changing the mode starts the rows again, with no names: 2 teams,
// 3 players or 2 for 1v1. Players flick between modes to see what each offers, and rows
// left over from the other mode looked like a bug. Tapping the mode that's
// already chosen changes nothing, so it can't wipe the names.
// Only Teams has Everyone goes once, so the others go back to a target score.
export function setMode(state, mode) {
  if (state.phase !== 'style' || !MODES.includes(mode)) return state;
  if (mode === state.mode) return state;
  const endMode = mode !== 'teams' && state.endMode === 'once' ? 'target' : state.endMode;
  return { ...state, mode: mode, teams: createRows(mode), endMode: endMode };
}

// Choose how long every turn lasts: 15 to 120 seconds, in steps of 15.
export function setTurnSeconds(state, turnSeconds) {
  if (state.phase !== 'setup' || !isAllowed('turnSeconds', turnSeconds)) return state;
  return { ...state, turnSeconds: turnSeconds };
}

// Choose how the game ends: 'target', 'rounds' or 'once' (Teams only).
export function setEndMode(state, endMode) {
  if (state.phase !== 'setup' || !END_MODES.includes(endMode)) return state;
  if (endMode === 'once' && state.mode !== 'teams') return state;
  return { ...state, endMode: endMode };
}

// Choose the target score: 5 to 50 points.
export function setTargetScore(state, targetScore) {
  if (state.phase !== 'setup' || !isAllowed('targetScore', targetScore)) return state;
  return { ...state, targetScore: targetScore };
}

// Choose how many rounds a fixed rounds game has: 1 to 10 turns each.
export function setTotalRounds(state, totalRounds) {
  if (state.phase !== 'setup' || !isAllowed('totalRounds', totalRounds)) return state;
  return { ...state, totalRounds: totalRounds };
}

// Everyone goes once: how many players are in each team, from 2 to 6.
// Math.min and Math.max keep the number inside those limits. They can't fix
// something that isn't a whole number (like NaN or "4"), so that is refused.
export function setPlayersPerTeam(state, playersPerTeam) {
  if (state.phase !== 'setup' || !Number.isInteger(playersPerTeam)) return state;
  const limited = Math.min(MAX_PLAYERS_PER_TEAM, Math.max(MIN_PLAYERS_PER_TEAM, playersPerTeam));
  return { ...state, playersPerTeam: limited };
}

// How many rounds a game with a fixed length has. Everyone goes once: one round for
// each player in a team. (A target score game has no set number.)
export function getTotalRounds(state) {
  return state.endMode === 'once' ? state.playersPerTeam : state.totalRounds;
}

// Roughly how many turns each team gets. In a fixed rounds or one turn game
// that's the number of rounds. In a target score game, it's how many turns a
// team needs to reach the target at the usual scoring rate.
function getTurnsPerTeam(state) {
  if (state.endMode !== 'target') return getTotalRounds(state);
  const pointsPerTurn = POINTS_PER_SECOND * state.turnSeconds;
  return Math.ceil(state.targetScore / pointsPerTurn);
}

// Roughly how long each team plays.
function getMinutesPerTeam(state) {
  const seconds = getTurnsPerTeam(state) * (state.turnSeconds + HANDOVER_SECONDS);
  return Math.ceil(seconds / 60);
}

// Roughly how long the whole game takes: each team's time, one after another.
// It's built from the rounded time per team, so it adds up the way players
// expect: 2 teams at about 2 minutes each is about 4 minutes.
export function getGameMinutes(state) {
  return state.teams.length * getMinutesPerTeam(state);
}

// Setup is finished. Teams with no name typed get their colour's name.
export function startGame(state) {
  if (state.phase !== 'setup') return state;
  const teams = state.teams.map((team) => ({
    name: team.name.trim() || getDefaultName(team.color),
    color: team.color,
  }));
  return createGame(state, teams);
}

// Make the state for a whole new game.
// `setup` is the state from the setup screen. Its `decks` hold one list of
// prompts per level, e.g. { easy: ["monkey"], medium: ["popcorn"], hard: [] }.
// `teams` is a list like DEFAULT_TEAMS.
function createGame(setup, teams) {
  return {
    phase: 'pass',
    mode: setup.mode,           // 'teams', 'players' or 'duel'; stays the same for the whole game
    teams: teams.map((team) => ({ name: team.name, color: team.color, score: 0 })),
    endMode: setup.endMode,
    targetScore: setup.targetScore,
    totalRounds: setup.totalRounds,
    playersPerTeam: setup.playersPerTeam,
    turnSeconds: setup.turnSeconds,     // stays the same for the whole game
    nextTurnSeconds: setup.turnSeconds, // the latest choice, for the next game
    round: 1,                   // the round being played, counting from 1
    // Everyone's score at the end of each round, for the final commentary,
    // e.g. [[3, 0], [5, 8]]: after round 1 it was 3 to 0, after round 2, 5 to 8.
    roundScores: [],
    currentTeam: 0,             // index into `teams`: 0 = first team
    decks: setup.decks,
    used: setup.used,           // carries on from the last game, so prompts don't repeat
    turn: createTurn(setup.turnSeconds), // details of the turn being played
  };
}

// The details of one turn. A new turn simply replaces this whole object,
// so the team scores (kept in `teams`) are never touched by it.
function createTurn(turnSeconds) {
  return {
    level: null,                // 'easy', 'medium' or 'hard', once picked
    prompt: null,               // the prompt on screen right now
    score: 0,                   // points the sound-maker scored this turn
    guessed: 0,                 // how many prompts were guessed
    guessers: [],               // Players and 1v1: who guessed each one, e.g. [2, 4, 2]
    skipped: 0,                 // how many prompts were skipped
    secondsLeft: turnSeconds,
  };
}

// The player has the phone: let them choose a level.
export function startPick(state) {
  if (state.phase !== 'pass') return state;
  return { ...state, phase: 'pick' };
}

// Can this level be picked? It must be one of the levels in POINTS, and
// have at least one prompt. (A level could only be empty if the deck file
// were broken; then its card on Pick a level is greyed out.)
// Object.hasOwn checks POINTS itself, so a name like 'toString', which every
// object has hidden inside it, doesn't count as a level.
export function canPickLevel(state, level) {
  return Object.hasOwn(POINTS, level) && Array.isArray(state.decks[level]) && state.decks[level].length > 0;
}

// The player chose a level: start acting and show the first prompt.
// The level then stays the same for the whole turn.
export function pickLevel(state, level) {
  if (state.phase !== 'pick' || !canPickLevel(state, level)) return state;
  return drawPrompt({
    ...state,
    phase: 'acting',
    turn: { ...state.turn, level: level },
  });
}

// Pick a random prompt, from this turn's level, that hasn't been shown yet.
// When the level runs out, put its prompts back and start again.
export function drawPrompt(state) {
  const deck = state.decks[state.turn.level];
  let used = state.used;
  let unused = deck.filter((text) => !used.includes(text));

  if (unused.length === 0) {
    // Forget only this level's prompts; the other levels keep their place.
    // Still remember the very last prompt, so it can't come up twice in a row.
    const lastPrompt = used[used.length - 1];
    used = used.filter((text) => !deck.includes(text) || text === lastPrompt);
    unused = deck.filter((text) => !used.includes(text));
  }

  if (unused.length === 0) {
    // The level has only one prompt, and it was the last one shown.
    // There's nothing else to show, so show it again.
    used = used.filter((text) => !deck.includes(text));
    unused = deck;
  }

  const index = Math.floor(Math.random() * unused.length);
  const text = unused[index];

  // `shownAt` is the seconds left when it appeared, for the prompt log.
  const prompt = { text: text, level: state.turn.level, shownAt: state.turn.secondsLeft };
  return {
    ...state,
    used: [...used, text],
    turn: { ...state.turn, prompt: prompt },
  };
}

// A row for the prompt log, about the prompt on screen: what happened to it
// ('Got it', 'Skip' or 'Time up') and how many seconds it was on screen.
// No names. Returns null when there's no prompt to log.
export function getPromptLogRow(state, result) {
  if (!['acting', 'timeUp'].includes(state.phase) || !state.turn.prompt) return null;
  const prompt = state.turn.prompt;
  // A prompt saved by an older version of the app has no `shownAt`.
  const seconds = prompt.shownAt === undefined ? null : prompt.shownAt - state.turn.secondsLeft;
  return { prompt: prompt.text, level: prompt.level, result: result, seconds: seconds, mode: state.mode };
}

// The prompt was guessed: add points to this turn, then show a new prompt.
// In Players and 1v1, `guesser` is the row (0, 1, 2 …) of the player who
// guessed it. Leave it out and only the sound-maker scores, as in Teams mode.
export function gotIt(state, guesser) {
  if (state.phase !== 'acting' || !isAllowedGuesser(state, guesser)) return state;
  return drawPrompt({ ...state, turn: addGuess(state, guesser) });
}

// Can this player be named as the guesser? Not the sound-maker, and not a row
// that doesn't exist. A guess with no guesser named (undefined) is always fine,
// and Teams mode ignores the guesser, because the whole team guesses together.
function isAllowedGuesser(state, guesser) {
  if (guesser === undefined || !isEveryoneForThemselves(state)) return true;
  return (
    Number.isInteger(guesser) &&
    guesser >= 0 &&
    guesser < state.teams.length &&
    guesser !== state.currentTeam
  );
}

// Copy the turn, with one more prompt guessed and its points added.
// In Players and 1v1, also remember who guessed it.
function addGuess(state, guesser) {
  const turn = state.turn;
  const isNamed = isEveryoneForThemselves(state) && guesser !== undefined;
  return {
    ...turn,
    score: turn.score + POINTS[turn.level],
    guessed: turn.guessed + 1,
    guessers: isNamed ? [...turn.guessers, guesser] : turn.guessers,
  };
}

// The points each row scores this turn, in the same order as `teams`.
// For example [0, 6, 2, 1]: the sound-maker (row 1) scored 6, and two guessers
// scored 2 and 1. In Teams mode only the team that played scores.
export function getTurnPoints(state) {
  const points = state.teams.map(() => 0); // one 0 for each row
  points[state.currentTeam] = state.turn.score;
  for (const guesser of state.turn.guessers) {
    points[guesser] += GUESSER_POINTS;
  }
  return points;
}

// Skip this prompt: no points, just show a new one.
export function skip(state) {
  if (state.phase !== 'acting') return state;
  const turn = { ...state.turn, skipped: state.turn.skipped + 1 };
  return drawPrompt({ ...state, turn: turn });
}

// The timer reports how many seconds are left.
export function setSecondsLeft(state, seconds) {
  if (state.phase !== 'acting') return state;
  return { ...state, turn: { ...state.turn, secondsLeft: seconds } };
}

// The timer ran out. Keep the prompt on screen and ask whether the team
// guessed it just in time.
export function timeUp(state) {
  if (state.phase !== 'acting') return state;
  return { ...state, phase: 'timeUp', turn: { ...state.turn, secondsLeft: 0 } };
}

// The players answered that question (`inTime` is true or false), so the
// turn is over: add everyone's points for this turn to their scores. In
// Players mode, `guesser` says who got the last prompt in time, as in gotIt.
// After the last turn of the game, go to the suspense before the winner.
export function endTurn(state, inTime, guesser) {
  if (state.phase !== 'timeUp' || !isAllowedGuesser(state, guesser)) return state;

  // Yes scores the last prompt. No (Nobody, in Players mode) changes nothing:
  // it isn't a skip.
  const turn = inTime ? addGuess(state, guesser) : state.turn;

  // Copy the teams list, adding each row's points for this turn.
  const points = getTurnPoints({ ...state, turn: turn });
  const teams = state.teams.map((team, index) => ({ ...team, score: team.score + points[index] }));

  const newState = { ...state, teams: teams, turn: turn };

  // Everyone has played this round: remember the scores.
  if (isLastTurnOfRound(state)) {
    newState.roundScores = [...state.roundScores, teams.map((team) => team.score)];
  }

  // Check with the new scores: in a target score game, the last guess
  // can be the one that makes this the last round.
  const phase = isLastTurn(newState) ? 'reveal' : 'turnEnd';
  return { ...newState, phase: phase };
}

// Is this the last round? With fixed rounds or one turn, count them. With a
// target score, it's the last round once any team has reached the target.
// (Team scores only change when a turn ends, so that can't turn true in the
// middle of a turn.)
export function isLastRound(state) {
  if (state.endMode !== 'target') return state.round === getTotalRounds(state);
  return state.teams.some((team) => team.score >= state.targetScore);
}

// Is this the last turn of the round? The last team in the list always
// finishes the round, so every team has had the same number of turns.
export function isLastTurnOfRound(state) {
  return state.currentTeam === state.teams.length - 1;
}

// Is this the last turn of the whole game?
export function isLastTurn(state) {
  return isLastRound(state) && isLastTurnOfRound(state);
}

// Every team that shares the top score, as a list.
// One team in the list is the winner; two or more means a draw.
export function getTopTeams(state) {
  const topScore = Math.max(...state.teams.map((team) => team.score));
  return state.teams.filter((team) => team.score === topScore);
}

// Commentary: a line about the race, shown after a turn and at the end of the
// game. These numbers decide when a situation counts.
const CLOSE_GAP = 2;       // the top two are this many points apart, or fewer
const NEARLY_THERE = 3;    // the leader needs this many points, or fewer, to reach the target
const BIG_TURN = 10;       // this many points, or more, in one turn
const CLOSE_WIN = 2;       // winning by this many points, or fewer, was close
const LONG_LEAD = 3;       // leading after every round only counts in a game of this many rounds, or more

// Which situation to comment on. It returns facts only, such as
// { type: 'newLeader', team: {…}, points: 2 }, and ui.js chooses the words.
// `points` is a number of points, such as a lead; `score` is a team's total.
//
// At the end of the game (phase 'gameOver'), see getFinalCommentary below.
// After any other turn, when several situations apply, the first one in this
// list wins:
//   lastRound    → the teams still to play know the score to beat
//                  (targetReached in a target score game, which has no rounds to show)
//   newLeader    → someone who scored this turn went into the lead
//                  (in Players mode, the sound-maker or a guesser)
//   tied         → two teams share the lead (tiedMany: three or more;
//                  tiedManyPlayers in Players mode)
//   close        → the leader is only a point or two ahead
//   nearlyThere  → the leader is close to the target score
//   bigTurn      → the team that just played scored a lot
//   lead         → otherwise, who leads and by how much
// Returns null when nobody has scored yet.
export function getCommentary(state) {
  const team = state.teams[state.currentTeam];
  const points = state.turn.score;

  // Highest score first. [...list] makes a copy, so the game's teams keep their order.
  const ranked = [...state.teams].sort((a, b) => b.score - a.score);
  const leader = ranked[0];
  const gap = leader.score - ranked[1].score; // how far ahead the leader is

  if (state.phase === 'gameOver') return getFinalCommentary(state, leader, gap);

  if (leader.score === 0) return null;

  if (isLastRound(state) && !isLastTurn(state)) {
    // A target score game shows no rounds, so say why it's the end instead.
    const type = state.endMode === 'target' ? 'targetReached' : 'lastRound';
    return { type: type, score: leader.score };
  }

  // A new leader is alone in front now, but wasn't before this turn. In
  // Players mode that can be a guesser, not just the sound-maker, so work out
  // everyone's score before this turn. (A leader who didn't score this turn
  // must already have been alone in front, because scores never go down.)
  const turnPoints = getTurnPoints(state);
  const scoresBefore = state.teams.map((other, index) => other.score - turnPoints[index]);
  const leaderIndex = state.teams.indexOf(leader);
  const wasAloneInFront = scoresBefore.every(
    (scoreBefore, index) => index === leaderIndex || scoreBefore < scoresBefore[leaderIndex]
  );
  if (gap > 0 && !wasAloneInFront) {
    return { type: 'newLeader', team: leader, points: gap };
  }

  if (gap === 0) {
    const topTeams = getTopTeams(state);
    // Three or more names would make the line too long, so just count them.
    if (topTeams.length > 2) {
      // "3 teams are level" or, in Players mode, "3 players are level".
      const type = isEveryoneForThemselves(state) ? 'tiedManyPlayers' : 'tiedMany';
      return { type: type, count: topTeams.length, score: leader.score };
    }
    return { type: 'tied', teams: topTeams, score: leader.score };
  }
  if (gap <= CLOSE_GAP) {
    return { type: 'close', team: leader, other: ranked[1], points: gap };
  }

  const pointsToTarget = state.targetScore - leader.score;
  if (state.endMode === 'target' && pointsToTarget > 0 && pointsToTarget <= NEARLY_THERE) {
    return { type: 'nearlyThere', team: leader, points: pointsToTarget, target: state.targetScore };
  }

  if (points >= BIG_TURN) {
    return { type: 'bigTurn', team: team, points: points };
  }

  return { type: 'lead', team: leader, points: gap };
}

// The commentary at the end of the game. The first that applies wins:
//   draw         → two or more teams share the top score
//   closeWin     → the winner won by a point or two
//   comeback     → the winner was last, or joint last, after an earlier round
//   alwaysAhead  → the winner was alone in front after every round
//   bigFinish    → the winner scored a lot in the last round
//   clearWin     → otherwise, how much they won by
function getFinalCommentary(state, winner, gap) {
  if (gap === 0) return { type: 'draw' };
  if (gap <= CLOSE_WIN) return { type: 'closeWin', points: gap };

  // The next three look back at the scores after each round before the last.
  // A game that started in an older version of the app has some missing, and
  // a game of one round has nothing to look back at.
  const hasAllRounds = state.roundScores.length === state.round;
  if (hasAllRounds && state.round > 1) {
    const index = state.teams.indexOf(winner);
    const earlier = state.roundScores.slice(0, -1); // all but the last round

    const wasLast = earlier.some((scores) => {
      const lowest = Math.min(...scores);
      return scores[index] === lowest && Math.max(...scores) > lowest;
    });
    if (wasLast) return { type: 'comeback' };

    const wasAlwaysAhead = earlier.every((scores) =>
      scores.every((score, other) => other === index || score < scores[index]));
    if (wasAlwaysAhead && state.round >= LONG_LEAD) return { type: 'alwaysAhead', team: winner };

    const lastRoundPoints = winner.score - earlier[earlier.length - 1][index];
    if (lastRoundPoints >= BIG_TURN) return { type: 'bigFinish', points: lastRoundPoints };
  }

  return { type: 'clearWin', points: gap };
}

// The suspense is over: show who won.
export function showWinner(state) {
  if (state.phase !== 'reveal') return state;
  return { ...state, phase: 'gameOver' };
}

// After a turn: finish the game, or hand over to the next team
// and get a fresh turn ready.
export function nextTurn(state) {
  if (state.phase !== 'turnEnd') return state;
  // endTurn now skips 'turnEnd' after the last turn. This line is for a game
  // saved there by an older version of the app, so it can still finish.
  if (isLastTurn(state)) return { ...state, phase: 'reveal' };

  // % gives the remainder, so with 3 teams: 0 → 1 → 2 → 0 …
  const nextTeam = (state.currentTeam + 1) % state.teams.length;

  return {
    ...state,
    phase: 'pass',
    currentTeam: nextTeam,
    // Back to the first team means a new round has started.
    round: nextTeam === 0 ? state.round + 1 : state.round,
    turn: createTurn(state.turnSeconds),
  };
}

// Go back to Who's playing?, keeping the same game and the same names: the
// moment people join, leave or team up. How does the game end? comes next, with the
// last game's choices, to change them or start straight away.
export function playAgain(state) {
  if (state.phase !== 'gameOver') return state;
  return { ...createNextHome(state), phase: 'teams' }; // skip Home, to start quickly
}

// Make a fresh Home screen after playing, with the same teams and the same way
// to end the game already filled in.
function createNextHome(state) {
  const teams = state.teams.map((team) => ({
    // A default name goes back to an empty box, ready to type in.
    name: team.name === getDefaultName(team.color) ? '' : team.name,
    color: team.color,
  }));
  return {
    ...createHome(state.decks, { mode: state.mode, turnSeconds: state.nextTurnSeconds, used: state.used }),
    teams: teams,
    endMode: state.endMode,
    targetScore: state.targetScore,
    totalRounds: state.totalRounds,
    playersPerTeam: state.playersPerTeam ?? PLAYERS_PER_TEAM, // a game from before Everyone goes once has none
  };
}

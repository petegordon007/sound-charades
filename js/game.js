// Game rules and state. No DOM code in this file.
//
// Every function takes the current state and returns a NEW state object.
// Nothing here changes the old state, touches the page or runs a timer.
//
// A game moves through these phases, over and over:
//   'pass'    → hand the phone to the next team's player
//   'pick'    → that player chooses Easy, Medium or Hard
//   'acting'  → the timer is running; Got it / Skip
//   'turnEnd' → show this turn's points and both team scores
// then back to 'pass' for the next team.

// How many points a correct guess is worth at each level.
export const POINTS = { easy: 1, medium: 2, hard: 3 };

// How long a turn lasts, in seconds.
export const TURN_SECONDS = 60;

// Up to 6 teams can play. Each one has its own colour, in this order.
// `color` names a CSS class (team-red, team-blue …) in styles.css.
export const DEFAULT_TEAMS = [
  { name: 'Red', color: 'red' },
  { name: 'Blue', color: 'blue' },
  { name: 'Yellow', color: 'yellow' },
  { name: 'Purple', color: 'purple' },
  { name: 'Orange', color: 'orange' },
  { name: 'Pink', color: 'pink' },
];

// Make the state for a whole new game.
// `decks` holds one list of prompts per level,
// e.g. { easy: ["monkey"], medium: ["popcorn"], hard: ["scuba diving"] }.
// `teams` is a list like DEFAULT_TEAMS; the first 2 are used if left out.
export function createGame(decks, teams = DEFAULT_TEAMS.slice(0, 2)) {
  return {
    phase: 'pass',
    teams: teams.map((team) => ({ name: team.name, color: team.color, score: 0 })),
    currentTeam: 0,             // index into `teams`: 0 = first team
    decks: decks,               // every prompt we can draw from, by level
    used: [],                   // prompts already shown this game
    turn: createTurn(),         // details of the turn being played
  };
}

// The details of one turn. A new turn simply replaces this whole object,
// so the team scores (kept in `teams`) are never touched by it.
function createTurn() {
  return {
    level: null,                // 'easy', 'medium' or 'hard', once picked
    prompt: null,               // the prompt on screen right now
    score: 0,                   // points scored this turn
    guessed: 0,                 // how many prompts were guessed
    skipped: 0,                 // how many prompts were skipped
    secondsLeft: TURN_SECONDS,
  };
}

// The player has the phone: let them choose a level.
export function startPick(state) {
  if (state.phase !== 'pass') return state;
  return { ...state, phase: 'pick' };
}

// The player chose a level: start acting and show the first prompt.
// The level then stays the same for the whole turn.
export function pickLevel(state, level) {
  if (state.phase !== 'pick') return state;
  return drawPrompt({
    ...state,
    phase: 'acting',
    turn: { ...state.turn, level: level },
  });
}

// Pick a random prompt, from this turn's level, that hasn't been shown yet
// this game. When the level runs out, put all of its prompts back.
export function drawPrompt(state) {
  const deck = state.decks[state.turn.level];
  let used = state.used;
  let unused = deck.filter((text) => !used.includes(text));

  if (unused.length === 0) {
    // Forget only this level's prompts; the other levels keep their place.
    used = used.filter((text) => !deck.includes(text));
    unused = deck;
  }

  const index = Math.floor(Math.random() * unused.length);
  const text = unused[index];

  return {
    ...state,
    used: [...used, text],
    turn: { ...state.turn, prompt: { text: text, level: state.turn.level } },
  };
}

// The team guessed it: add points to this turn, then show a new prompt.
export function gotIt(state) {
  if (state.phase !== 'acting') return state;
  const turn = {
    ...state.turn,
    score: state.turn.score + POINTS[state.turn.level],
    guessed: state.turn.guessed + 1,
  };
  return drawPrompt({ ...state, turn: turn });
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

// Time's up: add this turn's points to the team that just played.
export function endTurn(state) {
  if (state.phase !== 'acting') return state;

  // Copy the teams list, changing only the team that just played.
  const teams = state.teams.map((team, index) => {
    if (index !== state.currentTeam) return team;
    return { ...team, score: team.score + state.turn.score };
  });

  return {
    ...state,
    phase: 'turnEnd',
    teams: teams,
    turn: { ...state.turn, secondsLeft: 0 },
  };
}

// Hand over to the next team and get a fresh turn ready.
export function nextTurn(state) {
  if (state.phase !== 'turnEnd') return state;
  return {
    ...state,
    phase: 'pass',
    // % gives the remainder, so with 3 teams: 0 → 1 → 2 → 0 …
    currentTeam: (state.currentTeam + 1) % state.teams.length,
    turn: createTurn(),
  };
}

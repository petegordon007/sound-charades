// Game rules and state. No DOM code in this file.
//
// Every function takes the current state and returns a NEW state object.
// Nothing here changes the old state, touches the page or runs a timer.
//
// A game moves through these phases, over and over:
//   'pass'    → hand the phone to the next team's player
//   'acting'  → the timer is running; Got it / Skip
//   'turnEnd' → show this turn's points and both team scores
// then back to 'pass' for the other team.

// How many points a correct guess is worth at each level.
export const POINTS = { easy: 1, medium: 2, hard: 3 };

// How long a turn lasts, in seconds.
export const TURN_SECONDS = 60;

// Make the state for a whole new game.
// `deck` is a list of prompt texts, e.g. ["monkey", "train"].
export function createGame(deck, teamNames = ['Red', 'Blue']) {
  return {
    phase: 'pass',
    teams: teamNames.map((name) => ({ name: name, score: 0 })),
    currentTeam: 0,             // index into `teams`: 0 = first team
    deck: deck,                 // every prompt we can draw from
    used: [],                   // prompts already shown this game
    turn: createTurn('easy'),   // details of the turn being played
  };
}

// The details of one turn. A new turn simply replaces this whole object,
// so the team scores (kept in `teams`) are never touched by it.
function createTurn(level) {
  return {
    level: level,
    prompt: null,               // the prompt on screen right now
    score: 0,                   // points scored this turn
    guessed: 0,                 // how many prompts were guessed
    skipped: 0,                 // how many prompts were skipped
    secondsLeft: TURN_SECONDS,
  };
}

// The player has the phone: start acting and show the first prompt.
export function startTurn(state) {
  if (state.phase !== 'pass') return state;
  return drawPrompt({ ...state, phase: 'acting' });
}

// Pick a random prompt that hasn't been shown yet this game.
// When every prompt has been used, start again with the full deck.
export function drawPrompt(state) {
  let used = state.used;
  let unused = state.deck.filter((text) => !used.includes(text));

  if (unused.length === 0) {
    used = [];
    unused = state.deck;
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

// Hand over to the other team and get a fresh turn ready.
export function nextTurn(state) {
  if (state.phase !== 'turnEnd') return state;
  return {
    ...state,
    phase: 'pass',
    // % gives the remainder, so with 2 teams: 0 → 1, and 1 → 0.
    currentTeam: (state.currentTeam + 1) % state.teams.length,
    turn: createTurn('easy'),
  };
}

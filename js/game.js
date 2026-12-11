// Game rules and state. No DOM code in this file.
//
// Every function takes the current state and returns a NEW state object.
// Nothing here changes the old state, touches the page or runs a timer.

// How many points a correct guess is worth at each level.
export const POINTS = { easy: 1, medium: 2, hard: 3 };

// How long a turn lasts, in seconds.
export const TURN_SECONDS = 60;

// Make the state for a new turn, before it starts.
// `deck` is a list of prompt texts, e.g. ["monkey", "train"].
export function createTurn(deck, level = 'easy') {
  return {
    phase: 'ready',             // 'ready' → 'acting' → 'turnEnd'
    level: level,
    deck: deck,                 // every prompt we can draw from
    used: [],                   // prompts already shown this turn
    prompt: null,               // the prompt on screen right now
    score: 0,                   // points scored this turn
    guessed: 0,                 // how many prompts were guessed
    skipped: 0,                 // how many prompts were skipped
    secondsLeft: TURN_SECONDS,
  };
}

// Start acting: switch phase and show the first prompt.
export function startTurn(state) {
  if (state.phase !== 'ready') return state;
  return drawPrompt({ ...state, phase: 'acting' });
}

// Pick a random prompt that hasn't been shown yet this turn.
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
    prompt: { text: text, level: state.level },
    used: [...used, text],
  };
}

// The team guessed it: add points, then show a new prompt.
export function gotIt(state) {
  if (state.phase !== 'acting') return state;
  const scored = {
    ...state,
    score: state.score + POINTS[state.level],
    guessed: state.guessed + 1,
  };
  return drawPrompt(scored);
}

// Skip this prompt: no points, just show a new one.
export function skip(state) {
  if (state.phase !== 'acting') return state;
  return drawPrompt({ ...state, skipped: state.skipped + 1 });
}

// The timer reports how many seconds are left.
export function setSecondsLeft(state, seconds) {
  if (state.phase !== 'acting') return state;
  return { ...state, secondsLeft: seconds };
}

// Time's up: the turn is over and the buttons stop counting.
export function endTurn(state) {
  if (state.phase !== 'acting') return state;
  return { ...state, phase: 'turnEnd', secondsLeft: 0 };
}

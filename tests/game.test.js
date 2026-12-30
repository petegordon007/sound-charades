// Tests for js/game.js: the game rules and state, with no page.
//
// Run them from the project folder with:
//   node --test
// and see how much of game.js they cover with:
//   node --test --experimental-test-coverage --test-coverage-include=js/game.js
//
// node:test is Node's built-in test runner, so there's nothing to install.
// `describe` groups tests, and `test` is one check. `assert` throws an error,
// which fails the test, when something isn't what we expect.
//
// Two habits run through this file:
// - Every state a game function returns is frozen (see `g` below). A frozen
//   object can't be changed, so if a function changes the state it was given,
//   instead of returning a new one, the test fails with a TypeError.
// - The tests drive the game through the same functions main.js calls, in the
//   same order, wherever they can. Then they keep passing when the code inside
//   game.js is reorganised, as long as the rules stay the same.
//
// The prompts here are made up ("easy 1" …). Real prompts are never needed.
//
// Tests marked { todo } describe a gap: what game.js should arguably do but
// doesn't yet. They run, but a failure there doesn't fail the whole run.

import { describe, test, beforeEach, afterEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import * as game from '../js/game.js';

// ---------- Helpers ----------

// Freeze an object and everything inside it.
function deepFreeze(value) {
  if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const inner of Object.values(value)) deepFreeze(inner);
  }
  return value;
}

// The same functions as game.js, but each result is frozen. Use g.something
// for any function that takes or returns a state.
const g = Object.fromEntries(
  Object.entries(game).map(([name, value]) => [
    name,
    typeof value === 'function' ? (...args) => deepFreeze(value(...args)) : value,
  ])
);

const DECKS = deepFreeze({
  easy: ['easy 1', 'easy 2', 'easy 3'],
  medium: ['medium 1', 'medium 2', 'medium 3'],
  hard: ['hard 1', 'hard 2', 'hard 3'],
});

// The Home screen, as when the app opens.
function home(saved = {}, decks = DECKS) {
  return g.createHome(decks, saved);
}

// Go through What play style?, Who's playing? and How does the game end?, the way the
// players do, and stop on How does the game end? (phase 'setup').
// `rows` is how many teams or players; `names` are typed into the rows.
function setUp({
  mode = 'teams',
  rows,
  names = [],
  endMode = 'target',
  targetScore = 15,
  totalRounds = 5,
  playersPerTeam = 3,
  turnSeconds = 60,
  used,
  decks = DECKS,
} = {}) {
  let s = home({ used }, decks);
  s = g.openStyle(s);
  s = g.setMode(s, mode);
  s = g.openTeams(s);
  const wanted = rows ?? g.getMinTeams({ mode });
  while (s.teams.length < wanted) s = g.addTeam(s);
  names.forEach((name, index) => {
    s = g.renameTeam(s, index, name);
  });
  s = g.openSetup(s);
  s = g.setEndMode(s, endMode);
  s = g.setTargetScore(s, targetScore);
  s = g.setTotalRounds(s, totalRounds);
  s = g.setPlayersPerTeam(s, playersPerTeam);
  s = g.setTurnSeconds(s, turnSeconds);
  // A shortcut for tests: a game to a target of 3 is quicker to play through
  // than the smallest target on How does the game end? (5). The setters refuse
  // values like that, so put them straight into the state.
  if (s.targetScore !== targetScore) s = deepFreeze({ ...s, targetScore });
  if (s.totalRounds !== totalRounds) s = deepFreeze({ ...s, totalRounds });
  return s;
}

// A new game, on the first Pass screen.
function start(options) {
  return g.startGame(setUp(options));
}

// Play one whole turn, from the Pass screen to the end of the turn.
// `guesses`: in Teams, how many prompts were guessed (a number); in Players
//   and 1v1, who guessed each one (a list of rows, e.g. [1, 2, 1]).
// `last`: the answer to "did they get it in time?" when time runs out:
//   leave it out for No (or Nobody), true for Yes in Teams, or a row for the
//   player who got it in Players and 1v1.
function playTurn(s, { level = 'easy', guesses = 0, skips = 0, last } = {}) {
  s = g.startPick(s);
  s = g.pickLevel(s, level);
  const guessers = Array.isArray(guesses) ? guesses : Array(guesses).fill(undefined);
  for (const guesser of guessers) s = g.gotIt(s, guesser);
  for (let i = 0; i < skips; i++) s = g.skip(s);
  s = g.timeUp(s);
  if (last === undefined) return g.endTurn(s, false);
  if (last === true) return g.endTurn(s, true);
  return g.endTurn(s, true, last);
}

// Play a turn, then press Next turn (unless the game has ended).
function playTurnAndNext(s, turn) {
  s = playTurn(s, turn);
  return s.phase === 'turnEnd' ? g.nextTurn(s) : s;
}

// Play turns in order. Returns the state after the last one, without
// pressing Next turn after it, so its result can be checked.
function playTurns(s, turns) {
  turns.forEach((turn, index) => {
    s = index === turns.length - 1 ? playTurn(s, turn) : playTurnAndNext(s, turn);
  });
  return s;
}

// Play until the suspense before the winner. `turnFor(s)` says how to play
// each turn. A safety limit stops a broken game from looping for ever: the
// test fails instead of hanging.
const MOST_TURNS = 200;
function playToEnd(s, turnFor = () => ({})) {
  let turns = 0;
  while (s.phase !== 'reveal') {
    turns += 1;
    assert.ok(turns <= MOST_TURNS, `the game never ended (more than ${MOST_TURNS} turns)`);
    s = playTurnAndNext(s, turnFor(s));
  }
  return s;
}

// Each team's score, in order, e.g. [3, 5].
function scores(s) {
  return s.teams.map((team) => team.score);
}

// drawPrompt picks at random. Math.random returning 0 makes it always pick the
// first prompt not used yet, so the tests know which prompt comes next.
beforeEach(() => {
  mock.method(Math, 'random', () => 0);
});
afterEach(() => {
  mock.restoreAll();
});

// ---------- Constants ----------

describe('constants', () => {
  test('points for each level: Easy 1, Medium 2, Hard 3', () => {
    assert.deepEqual(game.POINTS, { easy: 1, medium: 2, hard: 3 });
  });

  test('a guesser always scores 1 point', () => {
    assert.equal(game.GUESSER_POINTS, 1);
  });

  test('defaults and limits', () => {
    assert.equal(game.TARGET_SCORE, 15);
    assert.equal(game.TOTAL_ROUNDS, 5);
    assert.equal(game.MIN_PLAYERS_PER_TEAM, 2);
    assert.equal(game.MAX_PLAYERS_PER_TEAM, 6);
    assert.equal(game.MIN_TEAMS, 2);
    assert.equal(game.MAX_TEAMS, 6);
    assert.equal(game.MIN_PLAYERS, 3);
  });

  test('six team colours in Pride flag order, each named after its colour', () => {
    assert.deepEqual(
      game.DEFAULT_TEAMS.map((team) => team.color),
      ['red', 'orange', 'yellow', 'green', 'blue', 'purple']
    );
    assert.deepEqual(
      game.DEFAULT_TEAMS.map((team) => team.name),
      ['Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Purple']
    );
  });
});

// ---------- Opening the app ----------

describe('createHome', () => {
  test('opens on Home, in Teams mode, with Red and Blue and the default game', () => {
    const s = home();
    assert.equal(s.phase, 'home');
    assert.equal(s.mode, 'teams');
    assert.deepEqual(s.teams, [
      { name: '', color: 'red' },
      { name: '', color: 'blue' },
    ]);
    assert.equal(s.endMode, 'target');
    assert.equal(s.targetScore, 15);
    assert.equal(s.totalRounds, 5);
    assert.equal(s.playersPerTeam, 3);
    assert.equal(s.turnSeconds, 60);
    assert.equal(s.decks, DECKS);
    assert.deepEqual(s.used, []);
    assert.equal(s.savedGame, null);
  });

  test('keeps a mode passed in after a game: players gets 3 rows, 1v1 gets 2', () => {
    assert.equal(home({ mode: 'players' }).mode, 'players');
    assert.deepEqual(
      home({ mode: 'players' }).teams.map((team) => team.color),
      ['red', 'yellow', 'blue']
    );
    assert.equal(home({ mode: 'duel' }).mode, 'duel');
    assert.equal(home({ mode: 'duel' }).teams.length, 2);
  });

  test('an unknown or missing mode falls back to Teams', () => {
    for (const mode of ['solo', '', null, undefined, 3, 'TEAMS']) {
      assert.equal(home({ mode }).mode, 'teams', `mode ${String(mode)}`);
    }
  });

  test('keeps a saved turn length only if it is one the game offers', () => {
    // 15, 30, 60 and 90 were the lengths before steppers: they must still load.
    for (const seconds of [15, 30, 45, 60, 90, 120]) {
      assert.equal(home({ turnSeconds: seconds }).turnSeconds, seconds);
    }
    for (const bad of [0, 14, 20, 91, 135, -60, '30', null, undefined, NaN, 60.5]) {
      assert.equal(home({ turnSeconds: bad }).turnSeconds, 60, `turnSeconds ${String(bad)}`);
    }
  });

  test('keeps the used prompts only if they are a list', () => {
    assert.deepEqual(home({ used: ['easy 1'] }).used, ['easy 1']);
    for (const bad of [null, undefined, 'easy 1', { 0: 'easy 1' }, 5]) {
      assert.deepEqual(home({ used: bad }).used, [], `used ${String(bad)}`);
    }
  });

  test('keeps a saved game only if it is unfinished', () => {
    const passGame = g.getGameToSave(start());
    assert.deepEqual(home({ game: passGame }).savedGame, passGame);
    assert.equal(home({ game: { ...passGame, phase: 'gameOver' } }).savedGame, null);
    assert.equal(home({ game: null }).savedGame, null);
    assert.equal(home({}).savedGame, null);
  });

  test('needs a `saved` object (main.js always passes one)', () => {
    assert.throws(() => game.createHome(DECKS));
  });
});

describe('isUnfinished', () => {
  test('true for every phase of a game being played', () => {
    for (const phase of ['pass', 'pick', 'acting', 'timeUp', 'turnEnd', 'reveal']) {
      assert.equal(game.isUnfinished({ phase }), true, phase);
    }
  });

  test('false for a finished game, a setup screen, or nothing', () => {
    for (const phase of ['gameOver', 'home', 'style', 'teams', 'setup', 'howTo', 'settings']) {
      assert.equal(game.isUnfinished({ phase }), false, phase);
    }
    assert.equal(game.isUnfinished(null), false);
    assert.equal(game.isUnfinished(undefined), false);
  });
});

describe('isEveryoneForThemselves', () => {
  test('true in Players and 1v1, false in Teams', () => {
    assert.equal(game.isEveryoneForThemselves({ mode: 'players' }), true);
    assert.equal(game.isEveryoneForThemselves({ mode: 'duel' }), true);
    assert.equal(game.isEveryoneForThemselves({ mode: 'teams' }), false);
  });
});

// ---------- Moving between the screens before a game ----------

describe('setup journey: Home › What play style? › Who\'s playing? › How does the game end?', () => {
  test('each step only works from the screen before it', () => {
    const h = home();
    const style = g.openStyle(h);
    assert.equal(style.phase, 'style');
    const teams = g.openTeams(style);
    assert.equal(teams.phase, 'teams');
    const setup = g.openSetup(teams);
    assert.equal(setup.phase, 'setup');

    // From the wrong screen, nothing changes: the very same state comes back.
    assert.equal(g.openStyle(style), style);
    assert.equal(g.openTeams(h), h);
    assert.equal(g.openTeams(setup), setup);
    assert.equal(g.openSetup(h), h);
    assert.equal(g.openSetup(style), style);
  });

  test('Back goes one screen back, keeping the choices', () => {
    let s = g.openTeams(g.openStyle(home()));
    s = g.renameTeam(s, 0, 'Lions');
    s = g.openSetup(s);
    s = g.setEndMode(s, 'rounds');

    const backToTeams = g.backToTeams(s);
    assert.equal(backToTeams.phase, 'teams');
    assert.equal(backToTeams.endMode, 'rounds');

    const backToStyle = g.backToStyle(backToTeams);
    assert.equal(backToStyle.phase, 'style');
    assert.equal(backToStyle.teams[0].name, 'Lions');

    const backHome = g.goHome(backToStyle);
    assert.equal(backHome.phase, 'home');
  });

  test('Back functions do nothing from the wrong screen', () => {
    const h = home();
    assert.equal(g.backToStyle(h), h);
    assert.equal(g.backToTeams(h), h);
    const setup = setUp();
    assert.equal(g.backToStyle(setup), setup);
  });

  test('Settings opens from Home only, and goHome returns from it', () => {
    const h = home();
    const settings = g.openSettings(h);
    assert.equal(settings.phase, 'settings');
    assert.equal(g.goHome(settings).phase, 'home');
    const style = g.openStyle(h);
    assert.equal(g.openSettings(style), style);
  });

  test('goHome does nothing from screens that have no way home', () => {
    for (const s of [g.openTeams(g.openStyle(home())), setUp(), home()]) {
      assert.equal(g.goHome(s), s, s.phase);
    }
  });
});

// ---------- How to play ----------

describe('How to play', () => {
  test('opens at the page for the screen it was opened from', () => {
    const h = home();
    const style = g.openStyle(h);
    const teams = g.openTeams(style);
    const setup = g.openSetup(teams);
    assert.equal(g.openHowTo(h).helpPage, 'contents');
    assert.equal(g.openHowTo(style).helpPage, 'style');
    assert.equal(g.openHowTo(teams).helpPage, 'teams');
    assert.equal(g.openHowTo(setup).helpPage, 'game');
  });

  test('between turns, opens at how to play the style being played', () => {
    assert.equal(g.openHowTo(start({ mode: 'teams' })).helpPage, 'play-teams');
    assert.equal(g.openHowTo(start({ mode: 'players' })).helpPage, 'play-players');
    assert.equal(g.openHowTo(start({ mode: 'duel' })).helpPage, 'play-duel');
  });

  test('cannot open during a turn, at the end of a game, or from Settings', () => {
    const pass = start();
    const pick = g.startPick(pass);
    const acting = g.pickLevel(pick, 'easy');
    const settings = g.openSettings(home());
    for (const s of [pick, acting, g.timeUp(acting), settings]) {
      assert.equal(g.openHowTo(s), s, s.phase);
    }
  });

  test('cannot open twice', () => {
    const open = g.openHowTo(home());
    assert.equal(g.openHowTo(open), open);
  });

  test('every page can be opened from the contents; unknown pages are ignored', () => {
    const open = g.openHowTo(home());
    const pages = [
      'contents', 'intro', 'style', 'teams', 'game',
      'play-teams', 'play-players', 'play-duel', 'fair',
    ];
    for (const page of pages) {
      assert.equal(g.openHelpPage(open, page).helpPage, page);
    }
    for (const bad of ['', 'rules', 'play-solo', undefined, null, 'Contents']) {
      assert.equal(g.openHelpPage(open, bad), open, `page ${String(bad)}`);
    }
  });

  test('openHelpPage only works while How to play is open', () => {
    const h = home();
    assert.equal(g.openHelpPage(h, 'intro'), h);
  });

  test('closing goes back to where it was opened, and forgets the help page', () => {
    for (const from of [home(), g.openStyle(home()), setUp(), start()]) {
      const closed = g.closeHowTo(g.openHelpPage(g.openHowTo(from), 'fair'));
      assert.equal(closed.phase, from.phase);
      assert.equal('helpPage' in closed, false);
      assert.equal('rulesFrom' in closed, false);
      assert.deepEqual(closed, from);
    }
  });

  test('reading the rules between turns does not touch the game', () => {
    let s = start({ names: ['Lions', 'Tigers'] });
    s = playTurnAndNext(s, { guesses: 3 });
    const closed = g.closeHowTo(g.openHowTo(s));
    assert.deepEqual(closed, s);
  });

  test('closeHowTo does nothing when How to play is not open', () => {
    const h = home();
    assert.equal(g.closeHowTo(h), h);
  });
});

// ---------- Who's playing? ----------

describe('getDefaultName', () => {
  test('each colour\'s name', () => {
    assert.equal(game.getDefaultName('red'), 'Red');
    assert.equal(game.getDefaultName('purple'), 'Purple');
  });

  test('an unknown colour throws', () => {
    assert.throws(() => game.getDefaultName('pink'));
  });
});

describe('getMinTeams and getMaxTeams', () => {
  test('Teams: 2 to 6. Players: 3 to 6. 1v1: exactly 2', () => {
    assert.equal(game.getMinTeams({ mode: 'teams' }), 2);
    assert.equal(game.getMaxTeams({ mode: 'teams' }), 6);
    assert.equal(game.getMinTeams({ mode: 'players' }), 3);
    assert.equal(game.getMaxTeams({ mode: 'players' }), 6);
    assert.equal(game.getMinTeams({ mode: 'duel' }), 2);
    assert.equal(game.getMaxTeams({ mode: 'duel' }), 2);
  });
});

describe('addTeam', () => {
  function teamsScreen(mode = 'teams') {
    return g.openTeams(g.setMode(g.openStyle(home()), mode));
  }

  test('colours are handed out Red, Blue, Yellow, Green, Orange, Purple', () => {
    let s = teamsScreen();
    const added = [];
    while (s.teams.length < 6) {
      const before = s.teams.map((team) => team.color);
      s = g.addTeam(s);
      added.push(s.teams.map((team) => team.color).find((color) => !before.includes(color)));
    }
    assert.deepEqual(added, ['yellow', 'green', 'orange', 'purple']);
  });

  test('the rows always stay in rainbow order (that is also the playing order)', () => {
    let s = teamsScreen();
    s = g.addTeam(s); // yellow
    assert.deepEqual(s.teams.map((team) => team.color), ['red', 'yellow', 'blue']);
    while (s.teams.length < 6) s = g.addTeam(s);
    assert.deepEqual(
      s.teams.map((team) => team.color),
      ['red', 'orange', 'yellow', 'green', 'blue', 'purple']
    );
  });

  test('a new row has no name typed', () => {
    const s = g.addTeam(teamsScreen());
    assert.equal(s.teams.find((team) => team.color === 'yellow').name, '');
  });

  test('a removed colour is the next one to come back', () => {
    let s = teamsScreen();
    while (s.teams.length < 4) s = g.addTeam(s); // red, yellow, green, blue
    s = g.removeTeam(s, 0); // take Red away
    s = g.addTeam(s);
    assert.ok(s.teams.some((team) => team.color === 'red'));
    assert.equal(s.teams[0].color, 'red');
  });

  test('no more than 6 rows: a 7th does nothing', () => {
    let s = teamsScreen();
    while (s.teams.length < 6) s = g.addTeam(s);
    assert.equal(g.addTeam(s), s);
  });

  test('Players starts with 3 rows and also stops at 6', () => {
    let s = teamsScreen('players');
    assert.equal(s.teams.length, 3);
    while (s.teams.length < 6) s = g.addTeam(s);
    assert.equal(g.addTeam(s), s);
  });

  test('1v1 is always 2: adding does nothing', () => {
    const s = teamsScreen('duel');
    assert.equal(g.addTeam(s), s);
  });

  test('only on Who\'s playing?', () => {
    const setup = setUp();
    assert.equal(g.addTeam(setup), setup);
    const h = home();
    assert.equal(g.addTeam(h), h);
  });
});

describe('removeTeam', () => {
  function teamsWith(rows, mode = 'teams') {
    let s = g.openTeams(g.setMode(g.openStyle(home()), mode));
    while (s.teams.length < rows) s = g.addTeam(s);
    return s;
  }

  test('takes away the row at that position, keeping the others and their names', () => {
    let s = teamsWith(3);
    s = g.renameTeam(s, 0, 'Lions');
    s = g.renameTeam(s, 2, 'Tigers');
    s = g.removeTeam(s, 1);
    assert.deepEqual(s.teams, [
      { name: 'Lions', color: 'red' },
      { name: 'Tigers', color: 'blue' },
    ]);
  });

  test('never below the minimum: 2 teams, 3 players, 2 in 1v1', () => {
    const two = teamsWith(2);
    assert.equal(g.removeTeam(two, 0), two);
    const three = teamsWith(3, 'players');
    assert.equal(g.removeTeam(three, 0), three);
    const duel = teamsWith(2, 'duel');
    assert.equal(g.removeTeam(duel, 1), duel);
  });

  test('a position that does not exist removes nothing', () => {
    const s = teamsWith(3);
    for (const index of [-1, 3, 99, 1.5, undefined]) {
      assert.deepEqual(g.removeTeam(s, index).teams, s.teams, `index ${String(index)}`);
    }
  });

  test('only on Who\'s playing?', () => {
    const setup = setUp({ rows: 3 });
    assert.equal(g.removeTeam(setup, 0), setup);
  });
});

describe('renameTeam', () => {
  const teamsScreen = () => g.openTeams(g.openStyle(home()));

  test('saves the name exactly as typed (startGame tidies it later)', () => {
    const s = g.renameTeam(teamsScreen(), 1, '  The Roarers ');
    assert.equal(s.teams[1].name, '  The Roarers ');
    assert.equal(s.teams[0].name, '');
  });

  test('a position that does not exist changes nothing', () => {
    const s = teamsScreen();
    assert.deepEqual(g.renameTeam(s, 5, 'Ghost').teams, s.teams);
    assert.deepEqual(g.renameTeam(s, -1, 'Ghost').teams, s.teams);
  });

  test('only on Who\'s playing?', () => {
    const setup = setUp();
    assert.equal(g.renameTeam(setup, 0, 'Late'), setup);
  });

  test('names longer than 16 letters are cut to 16', () => {
    const s = g.renameTeam(teamsScreen(), 0, 'W'.repeat(40));
    assert.equal(s.teams[0].name, 'W'.repeat(16));
    assert.equal(game.MAX_NAME_LENGTH, 16);
  });

  test('a name of exactly 16 letters is kept whole', () => {
    const name = 'Sixteen Letters!';
    assert.equal(g.renameTeam(teamsScreen(), 0, name).teams[0].name, name);
  });

  test('an emoji counts as one letter and is never cut in half', () => {
    // '🦁' is one letter on screen, but two "code units" inside JavaScript,
    // so a plain slice(0, 16) could keep half of it.
    const s = g.renameTeam(teamsScreen(), 0, 'W'.repeat(15) + '🦁🦁');
    assert.equal(s.teams[0].name, 'W'.repeat(15) + '🦁');
  });
});

describe('setMode (What play style?)', () => {
  const styleScreen = () => g.openStyle(home());

  test('each style gets fresh rows with no names', () => {
    assert.deepEqual(
      g.setMode(styleScreen(), 'players').teams,
      [{ name: '', color: 'red' }, { name: '', color: 'yellow' }, { name: '', color: 'blue' }]
    );
    assert.deepEqual(
      g.setMode(g.setMode(styleScreen(), 'players'), 'duel').teams,
      [{ name: '', color: 'red' }, { name: '', color: 'blue' }]
    );
  });

  test('changing the style throws away names typed for the old one', () => {
    let s = g.openTeams(styleScreen());
    s = g.renameTeam(s, 0, 'Lions');
    s = g.setMode(g.backToStyle(s), 'players');
    assert.ok(s.teams.every((team) => team.name === ''));
  });

  test('tapping the style already chosen changes nothing, so names are kept', () => {
    let s = g.openTeams(styleScreen());
    s = g.renameTeam(s, 0, 'Lions');
    const style = g.backToStyle(s);
    assert.equal(g.setMode(style, 'teams'), style);
  });

  test('Everyone goes once is Teams only: leaving Teams goes back to a target score', () => {
    let s = setUp({ endMode: 'once' });
    assert.equal(s.endMode, 'once');
    s = g.backToStyle(g.backToTeams(s));
    assert.equal(g.setMode(s, 'players').endMode, 'target');
    assert.equal(g.setMode(s, 'duel').endMode, 'target');
  });

  test('other endings are kept when the style changes', () => {
    const s = g.backToStyle(g.backToTeams(setUp({ endMode: 'rounds' })));
    assert.equal(g.setMode(s, 'players').endMode, 'rounds');
  });

  test('unknown styles are ignored', () => {
    const s = styleScreen();
    for (const bad of ['solo', '', undefined, null, 'Teams']) {
      assert.equal(g.setMode(s, bad), s, `mode ${String(bad)}`);
    }
  });

  test('only on What play style?', () => {
    const teams = g.openTeams(styleScreen());
    assert.equal(g.setMode(teams, 'players'), teams);
    const h = home();
    assert.equal(g.setMode(h, 'players'), h);
  });
});

// ---------- How does the game end? ----------

describe('How does the game end? settings', () => {
  test('setEndMode: target, rounds and once', () => {
    const s = setUp();
    assert.equal(g.setEndMode(s, 'rounds').endMode, 'rounds');
    assert.equal(g.setEndMode(s, 'once').endMode, 'once');
    assert.equal(g.setEndMode(g.setEndMode(s, 'once'), 'target').endMode, 'target');
  });

  test('setEndMode: Everyone goes once is refused in Players and 1v1', () => {
    for (const mode of ['players', 'duel']) {
      const s = setUp({ mode });
      assert.equal(g.setEndMode(s, 'once'), s, mode);
    }
  });

  test('setEndMode: unknown endings are ignored', () => {
    const s = setUp();
    for (const bad of ['forever', '', undefined, 'Target']) {
      assert.equal(g.setEndMode(s, bad), s, `endMode ${String(bad)}`);
    }
  });

  test('setTargetScore, setTotalRounds and setTurnSeconds store the choice', () => {
    const s = setUp();
    assert.equal(g.setTargetScore(s, 20).targetScore, 20);
    assert.equal(g.setTotalRounds(s, 7).totalRounds, 7);
    assert.equal(g.setTurnSeconds(s, 90).turnSeconds, 90);
  });

  test('setPlayersPerTeam keeps the number between 2 and 6', () => {
    const s = setUp({ endMode: 'once' });
    const cases = [[-5, 2], [0, 2], [1, 2], [2, 2], [3, 3], [5, 5], [6, 6], [7, 6], [100, 6]];
    for (const [asked, got] of cases) {
      assert.equal(g.setPlayersPerTeam(s, asked).playersPerTeam, got, `asked ${asked}`);
    }
  });

  test('every setting only changes on How does the game end?', () => {
    const teams = g.openTeams(g.openStyle(home()));
    assert.equal(g.setEndMode(teams, 'rounds'), teams);
    assert.equal(g.setTargetScore(teams, 20), teams);
    assert.equal(g.setTotalRounds(teams, 7), teams);
    assert.equal(g.setTurnSeconds(teams, 90), teams);
    assert.equal(g.setPlayersPerTeam(teams, 4), teams);
  });

  test('setTurnSeconds refuses lengths the stepper does not offer', () => {
    const s = setUp();
    // 0 and 135 are outside 15 to 120; 20 and 50 are between steps of 15.
    for (const bad of [0, 135, 20, 50, -15, '60', 60.5, NaN, undefined]) {
      assert.equal(g.setTurnSeconds(s, bad), s, `seconds ${String(bad)}`);
    }
  });

  test('setTurnSeconds accepts every length from 15 to 120 in steps of 15', () => {
    const s = setUp();
    for (let seconds = 15; seconds <= 120; seconds += 15) {
      assert.equal(g.setTurnSeconds(s, seconds).turnSeconds, seconds);
    }
  });

  test('setTargetScore accepts 5 to 50 points and refuses anything else', () => {
    const s = setUp();
    for (const target of [5, 6, 23, 49, 50]) {
      assert.equal(g.setTargetScore(s, target).targetScore, target);
    }
    for (const bad of [4, 51, 0, -1, NaN, '15', 15.5, undefined]) {
      assert.equal(g.setTargetScore(s, bad), s, `target ${String(bad)}`);
    }
  });

  test('setTotalRounds accepts 1 to 10 turns each and refuses anything else', () => {
    const s = setUp();
    for (const rounds of [1, 2, 7, 10]) {
      assert.equal(g.setTotalRounds(s, rounds).totalRounds, rounds);
    }
    for (const bad of [0, 11, -1, NaN, '5', 1.5, undefined]) {
      assert.equal(g.setTotalRounds(s, bad), s, `rounds ${String(bad)}`);
    }
  });

  test('SETTING_RANGES gives each stepper its limits, and isAllowed follows them', () => {
    assert.deepEqual(game.SETTING_RANGES.targetScore, { min: 5, max: 50, step: 1 });
    assert.deepEqual(game.SETTING_RANGES.totalRounds, { min: 1, max: 10, step: 1 });
    assert.deepEqual(game.SETTING_RANGES.turnSeconds, { min: 15, max: 120, step: 15 });
    assert.deepEqual(game.SETTING_RANGES.playersPerTeam, { min: 2, max: 6, step: 1 });
    for (const [setting, { min, max, step }] of Object.entries(game.SETTING_RANGES)) {
      assert.equal(game.isAllowed(setting, min), true, `${setting} min`);
      assert.equal(game.isAllowed(setting, max), true, `${setting} max`);
      assert.equal(game.isAllowed(setting, min - step), false, `${setting} below`);
      assert.equal(game.isAllowed(setting, max + step), false, `${setting} above`);
    }
  });

  test('setPlayersPerTeam refuses a value that is not a whole number', () => {
    const s = setUp({ endMode: 'once' });
    for (const bad of [NaN, '4', 2.5, undefined, null, Infinity]) {
      assert.equal(g.setPlayersPerTeam(s, bad), s, `perTeam ${String(bad)}`);
    }
  });
});

describe('getTotalRounds', () => {
  test('Turns each: the rounds chosen. Everyone goes once: one round per player in a team', () => {
    assert.equal(game.getTotalRounds(setUp({ endMode: 'rounds', totalRounds: 7 })), 7);
    assert.equal(game.getTotalRounds(setUp({ endMode: 'once', playersPerTeam: 4 })), 4);
  });
});

describe('getGameMinutes (the time estimate on Let\'s go!)', () => {
  // Each turn counts its seconds plus 15 for handing the phone over. A target
  // score game counts the turns needed at 0.15 points a second, rounded up.
  // The time per team is rounded up to whole minutes, then times the teams.
  test('Target score 15, 60-second turns, 2 teams: 2 turns × 75 s = 3 min each, 6 min', () => {
    assert.equal(game.getGameMinutes(setUp()), 6);
  });

  test('Target score 10, 15-second turns: 5 turns × 30 s = 3 min each', () => {
    assert.equal(game.getGameMinutes(setUp({ targetScore: 10, turnSeconds: 15 })), 6);
  });

  test('Target score 20, 90-second turns: 2 turns × 105 s = 4 min each', () => {
    assert.equal(game.getGameMinutes(setUp({ targetScore: 20, turnSeconds: 90 })), 8);
  });

  test('Fixed rounds 5, 60-second turns: 375 s = 7 min each', () => {
    assert.equal(game.getGameMinutes(setUp({ endMode: 'rounds', totalRounds: 5 })), 14);
  });

  test('Everyone goes once, teams of 3, 15-second turns: 90 s = 2 min each', () => {
    assert.equal(game.getGameMinutes(setUp({ endMode: 'once', playersPerTeam: 3, turnSeconds: 15 })), 4);
  });

  test('grows with the number of teams', () => {
    assert.equal(game.getGameMinutes(setUp({ rows: 6 })), 18);
    assert.equal(game.getGameMinutes(setUp({ mode: 'players', rows: 5 })), 15);
  });
});

// ---------- Starting a game ----------

describe('startGame', () => {
  test('starts on the Pass screen for the first team, in round 1, with no points', () => {
    const s = start({ names: ['Lions', 'Tigers'] });
    assert.equal(s.phase, 'pass');
    assert.equal(s.round, 1);
    assert.equal(s.currentTeam, 0);
    assert.deepEqual(s.teams, [
      { name: 'Lions', color: 'red', score: 0 },
      { name: 'Tigers', color: 'blue', score: 0 },
    ]);
    assert.deepEqual(s.roundScores, []);
    assert.deepEqual(s.turn, {
      level: null, prompt: null, score: 0, guessed: 0, guessers: [], skipped: 0, secondsLeft: 60,
    });
  });

  test('tidies names: spaces trimmed, empty names get the colour\'s name', () => {
    const s = start({ rows: 3, names: ['  Lions  ', '', '   '] });
    assert.deepEqual(s.teams.map((team) => team.name), ['Lions', 'Yellow', 'Blue']);
  });

  test('keeps every choice from setup', () => {
    const s = start({
      mode: 'players', rows: 4, endMode: 'rounds', targetScore: 20, totalRounds: 7, turnSeconds: 30,
    });
    assert.equal(s.mode, 'players');
    assert.equal(s.teams.length, 4);
    assert.equal(s.endMode, 'rounds');
    assert.equal(s.targetScore, 20);
    assert.equal(s.totalRounds, 7);
    assert.equal(s.turnSeconds, 30);
    assert.equal(s.nextTurnSeconds, 30);
    assert.equal(s.turn.secondsLeft, 30);
  });

  test('carries the used prompts on, so they don\'t repeat from the last game', () => {
    const s = start({ used: ['easy 1', 'easy 2'] });
    assert.deepEqual(s.used, ['easy 1', 'easy 2']);
    const acting = g.pickLevel(g.startPick(s), 'easy');
    assert.equal(acting.turn.prompt.text, 'easy 3');
  });

  test('only from How does the game end?', () => {
    const teams = g.openTeams(g.openStyle(home()));
    assert.equal(g.startGame(teams), teams);
  });

  test('a game state has no leftovers from the setup screens', () => {
    const s = start();
    assert.equal('savedGame' in s, false);
    assert.equal('helpPage' in s, false);
  });
});

// ---------- A turn ----------

describe('a turn: Pass › Pick a level › make the sound', () => {
  test('startPick only from the Pass screen', () => {
    const pass = start();
    const pick = g.startPick(pass);
    assert.equal(pick.phase, 'pick');
    assert.equal(g.startPick(pick), pick);
  });

  test('pickLevel starts acting, remembers the level and shows a prompt from it', () => {
    for (const level of ['easy', 'medium', 'hard']) {
      const s = g.pickLevel(g.startPick(start()), level);
      assert.equal(s.phase, 'acting');
      assert.equal(s.turn.level, level);
      assert.equal(s.turn.prompt.level, level);
      assert.ok(DECKS[level].includes(s.turn.prompt.text));
      assert.equal(s.turn.prompt.shownAt, 60);
      assert.deepEqual(s.used, [s.turn.prompt.text]);
    }
  });

  test('pickLevel only from Pick a level', () => {
    const pass = start();
    assert.equal(g.pickLevel(pass, 'easy'), pass);
  });

  test('pickLevel refuses a level that does not exist', () => {
    const pick = g.startPick(start());
    // 'toString' is hidden inside every object, so it must not count as a level.
    for (const bad of ['expert', 'Easy', '', undefined, 'toString']) {
      assert.equal(g.pickLevel(pick, bad), pick, `level ${String(bad)}`);
    }
  });

  test('the level stays the same for the whole turn', () => {
    let s = g.pickLevel(g.startPick(start()), 'hard');
    s = g.gotIt(s);
    s = g.skip(s);
    assert.equal(s.turn.level, 'hard');
    assert.equal(s.turn.prompt.level, 'hard');
  });
});

describe('gotIt and skip', () => {
  const acting = (options) => g.pickLevel(g.startPick(start(options)), 'medium');

  test('Teams: Got it adds the level\'s points and shows the next prompt', () => {
    let s = acting();
    const first = s.turn.prompt.text;
    s = g.gotIt(s);
    assert.equal(s.turn.score, 2);
    assert.equal(s.turn.guessed, 1);
    assert.notEqual(s.turn.prompt.text, first);
    s = g.gotIt(s);
    assert.equal(s.turn.score, 4);
    assert.equal(s.turn.guessed, 2);
  });

  test('Teams: a guesser is ignored, because the whole team guesses', () => {
    const s = g.gotIt(acting(), 1);
    assert.equal(s.turn.score, 2);
    assert.deepEqual(s.turn.guessers, []);
  });

  test('Players: Got it remembers who guessed', () => {
    let s = acting({ mode: 'players' });
    s = g.gotIt(s, 2);
    s = g.gotIt(s, 1);
    s = g.gotIt(s, 2);
    assert.deepEqual(s.turn.guessers, [2, 1, 2]);
    assert.equal(s.turn.score, 6);
  });

  test('Players: you cannot name yourself, or a row that does not exist', () => {
    const s = acting({ mode: 'players' }); // row 0 is making the sound
    for (const bad of [0, -1, 3, 99, 1.5, '1', null, NaN]) {
      assert.equal(g.gotIt(s, bad), s, `guesser ${String(bad)}`);
    }
  });

  test('Players: Got it with nobody named scores for the sound-maker only', () => {
    const s = g.gotIt(acting({ mode: 'players' }));
    assert.equal(s.turn.score, 2);
    assert.deepEqual(s.turn.guessers, []);
  });

  test('1v1: the other player is the only one who can be named', () => {
    const s = acting({ mode: 'duel' });
    assert.deepEqual(g.gotIt(s, 1).turn.guessers, [1]);
    assert.equal(g.gotIt(s, 0), s);
    assert.equal(g.gotIt(s, 2), s);
  });

  test('Skip shows a new prompt with no points', () => {
    let s = acting();
    const first = s.turn.prompt.text;
    s = g.skip(s);
    assert.equal(s.turn.skipped, 1);
    assert.equal(s.turn.score, 0);
    assert.equal(s.turn.guessed, 0);
    assert.notEqual(s.turn.prompt.text, first);
  });

  test('Got it and Skip only work while the timer is running', () => {
    const pass = start();
    assert.equal(g.gotIt(pass), pass);
    assert.equal(g.skip(pass), pass);
    const timeUp = g.timeUp(acting());
    assert.equal(g.gotIt(timeUp), timeUp);
    assert.equal(g.skip(timeUp), timeUp);
  });

  test('a new prompt remembers the seconds left when it appeared', () => {
    let s = acting();
    s = g.setSecondsLeft(s, 41);
    s = g.gotIt(s);
    assert.equal(s.turn.prompt.shownAt, 41);
  });
});

describe('the timer: setSecondsLeft and timeUp', () => {
  const acting = () => g.pickLevel(g.startPick(start()), 'easy');

  test('setSecondsLeft records the seconds, only while acting', () => {
    assert.equal(g.setSecondsLeft(acting(), 12).turn.secondsLeft, 12);
    const pass = start();
    assert.equal(g.setSecondsLeft(pass, 12), pass);
  });

  test('timeUp keeps the prompt on screen and sets the seconds to 0', () => {
    const before = g.setSecondsLeft(acting(), 1);
    const s = g.timeUp(before);
    assert.equal(s.phase, 'timeUp');
    assert.equal(s.turn.secondsLeft, 0);
    assert.deepEqual(s.turn.prompt, before.turn.prompt);
  });

  test('timeUp only while acting', () => {
    const pass = start();
    assert.equal(g.timeUp(pass), pass);
    const timeUp = g.timeUp(acting());
    assert.equal(g.timeUp(timeUp), timeUp);
  });
});

describe('drawPrompt', () => {
  const acting = (options) => g.pickLevel(g.startPick(start(options)), 'easy');

  test('never repeats a prompt until the level runs out', () => {
    let s = acting();
    const seen = [s.turn.prompt.text];
    s = g.skip(s);
    seen.push(s.turn.prompt.text);
    s = g.skip(s);
    seen.push(s.turn.prompt.text);
    assert.deepEqual([...seen].sort(), ['easy 1', 'easy 2', 'easy 3']);
  });

  test('when a level runs out it starts again, but not with the very last prompt', () => {
    let s = acting(); // easy 1
    s = g.skip(s); // easy 2
    s = g.skip(s); // easy 3: the level has run out
    s = g.skip(s);
    assert.equal(s.turn.prompt.text, 'easy 1');
    assert.deepEqual(s.used, ['easy 3', 'easy 1']);
  });

  test('starting a level again forgets only that level\'s prompts', () => {
    let s = acting({ used: ['medium 1', 'hard 2', 'easy 1', 'easy 2', 'easy 3'] });
    // pickLevel drew from easy, which had run out
    assert.ok(s.used.includes('medium 1'));
    assert.ok(s.used.includes('hard 2'));
    assert.equal(s.turn.prompt.text, 'easy 1');
    assert.deepEqual(s.used, ['medium 1', 'hard 2', 'easy 3', 'easy 1']);
  });

  test('picks at random from the prompts not used yet', () => {
    mock.method(Math, 'random', () => 0.99);
    assert.equal(acting().turn.prompt.text, 'easy 3');
    mock.method(Math, 'random', () => 0.5);
    assert.equal(acting({ used: ['easy 3'] }).turn.prompt.text, 'easy 2');
  });

  test('a level with one prompt keeps showing it', () => {
    const decks = deepFreeze({ easy: ['only one'], medium: ['m'], hard: ['h'] });
    let s = acting({ decks });
    s = g.skip(s);
    assert.equal(s.turn.prompt.text, 'only one');
    s = g.gotIt(s);
    assert.equal(s.turn.prompt.text, 'only one');
    // It's remembered once, not once for every time it was shown.
    assert.deepEqual(s.used, ['only one']);
  });

  test('a level with one prompt keeps the other levels\' place', () => {
    const decks = deepFreeze({ easy: ['only one'], medium: ['m'], hard: ['h'] });
    const s = g.skip(acting({ decks, used: ['m', 'only one'] }));
    assert.equal(s.turn.prompt.text, 'only one');
    assert.deepEqual(s.used, ['m', 'only one']);
  });

  test('an empty level does not show undefined: it can\'t be picked', () => {
    // An empty level can only come from a broken deck file. Its card on
    // Pick a level is greyed out (ui.js asks canPickLevel), and pickLevel
    // refuses it, so the player stays on Pick a level.
    const decks = deepFreeze({ easy: [], medium: ['m'], hard: ['h'] });
    const pick = g.startPick(start({ decks }));
    assert.equal(g.pickLevel(pick, 'easy'), pick);
    assert.equal(g.pickLevel(pick, 'medium').turn.prompt.text, 'm');
  });

  test('canPickLevel: a real level with at least one prompt', () => {
    const decks = deepFreeze({ easy: [], medium: ['m'], hard: ['h'] });
    const s = start({ decks });
    assert.equal(game.canPickLevel(s, 'easy'), false);
    assert.equal(game.canPickLevel(s, 'medium'), true);
    assert.equal(game.canPickLevel(s, 'hard'), true);
    assert.equal(game.canPickLevel(s, 'expert'), false);
    assert.equal(game.canPickLevel(s, 'toString'), false);
    const missing = start({ decks: deepFreeze({ easy: ['e'], medium: ['m'] }) });
    assert.equal(game.canPickLevel(missing, 'hard'), false);
  });
});

describe('getPromptLogRow (one row for the prompt log)', () => {
  const acting = (options) => g.pickLevel(g.startPick(start(options)), 'medium');

  test('the prompt, its level, what happened, seconds on screen and play style', () => {
    let s = acting({ mode: 'players' });
    s = g.setSecondsLeft(s, 48);
    assert.deepEqual(g.getPromptLogRow(s, 'Got it'), {
      prompt: 'medium 1', level: 'medium', result: 'Got it', seconds: 12, mode: 'players',
    });
  });

  test('when time is up, it counts down to 0', () => {
    let s = acting();
    s = g.setSecondsLeft(s, 50);
    s = g.gotIt(s); // the next prompt appears with 50 seconds left
    s = g.timeUp(s);
    assert.equal(g.getPromptLogRow(s, 'Time up').seconds, 50);
  });

  test('null when there is no prompt on screen', () => {
    assert.equal(game.getPromptLogRow(start(), 'Skip'), null);
    assert.equal(game.getPromptLogRow(g.startPick(start()), 'Skip'), null);
    const s = acting();
    assert.equal(game.getPromptLogRow({ ...s, turn: { ...s.turn, prompt: null } }, 'Skip'), null);
  });

  test('a prompt saved by an older version (no shownAt) logs no seconds', () => {
    const s = acting();
    const { shownAt, ...oldPrompt } = s.turn.prompt;
    const old = { ...s, turn: { ...s.turn, prompt: oldPrompt } };
    assert.equal(game.getPromptLogRow(old, 'Skip').seconds, null);
  });
});

// ---------- Ending a turn and scoring ----------

describe('endTurn', () => {
  const timeUp = (options, turn = {}) => {
    let s = g.pickLevel(g.startPick(start(options)), turn.level ?? 'medium');
    for (const guesser of turn.guesses ?? []) s = g.gotIt(s, guesser);
    return g.timeUp(s);
  };

  test('Teams, No: the last prompt does not count, and it is not a skip either', () => {
    const s = g.endTurn(timeUp({}, { guesses: [undefined] }), false);
    assert.equal(s.turn.score, 2);
    assert.equal(s.turn.guessed, 1);
    assert.equal(s.turn.skipped, 0);
    assert.deepEqual(scores(s), [2, 0]);
    assert.equal(s.phase, 'turnEnd');
  });

  test('Teams, Yes: the last prompt counts', () => {
    const s = g.endTurn(timeUp({}, { guesses: [undefined] }), true);
    assert.equal(s.turn.guessed, 2);
    assert.deepEqual(scores(s), [4, 0]);
  });

  test('Players: the sound-maker scores the level\'s points, each guesser 1 a guess', () => {
    const s = g.endTurn(timeUp({ mode: 'players', rows: 4 }, { guesses: [1, 2, 1] }), true, 3);
    assert.deepEqual(scores(s), [8, 2, 1, 1]);
  });

  test('Players: Nobody adds nothing for the last prompt', () => {
    const s = g.endTurn(timeUp({ mode: 'players' }, { guesses: [1] }), false);
    assert.deepEqual(scores(s), [2, 1, 0]);
  });

  test('Players: the player named for the last prompt must be allowed to guess', () => {
    const s = timeUp({ mode: 'players' });
    for (const bad of [0, 3, -1, 'x']) {
      assert.equal(g.endTurn(s, true, bad), s, `guesser ${String(bad)}`);
    }
    // Even with No, a guesser who couldn't have guessed is refused.
    assert.equal(g.endTurn(s, false, 0), s);
  });

  test('only when time is up', () => {
    const acting = g.pickLevel(g.startPick(start()), 'easy');
    assert.equal(g.endTurn(acting, true), acting);
    const pass = start();
    assert.equal(g.endTurn(pass, false), pass);
  });

  test('the scores after each round are remembered, only after the last team plays', () => {
    let s = start();
    s = playTurn(s, { guesses: 2 }); // Red's turn
    assert.deepEqual(s.roundScores, []);
    s = playTurn(g.nextTurn(s), { guesses: 3 }); // Blue's turn ends round 1
    assert.deepEqual(s.roundScores, [[2, 3]]);
  });
});

describe('getTurnPoints', () => {
  test('Teams: only the team that played scores', () => {
    let s = g.pickLevel(g.startPick(start({ rows: 3 })), 'hard');
    s = g.gotIt(s);
    assert.deepEqual(game.getTurnPoints(s), [3, 0, 0]);
  });

  test('Players: the sound-maker\'s points plus 1 per guess for each guesser', () => {
    let s = g.nextTurn(playTurn(start({ mode: 'players', rows: 4 }))); // row 1's turn
    s = g.pickLevel(g.startPick(s), 'easy');
    s = g.gotIt(s, 0);
    s = g.gotIt(s, 3);
    s = g.gotIt(s, 0);
    assert.deepEqual(game.getTurnPoints(s), [2, 3, 0, 1]);
  });
});

describe('nextTurn', () => {
  test('hands over to the next team with a fresh turn', () => {
    const s = g.nextTurn(playTurn(start(), { guesses: 2, skips: 1 }));
    assert.equal(s.phase, 'pass');
    assert.equal(s.currentTeam, 1);
    assert.equal(s.round, 1);
    assert.deepEqual(s.turn, {
      level: null, prompt: null, score: 0, guessed: 0, guessers: [], skipped: 0, secondsLeft: 60,
    });
    assert.deepEqual(scores(s), [2, 0]);
  });

  test('the round number only goes up when the first team plays again', () => {
    let s = start({ rows: 3, endMode: 'rounds', totalRounds: 9 });
    const rounds = [];
    for (let turn = 0; turn < 7; turn++) {
      rounds.push(s.round);
      s = playTurnAndNext(s);
    }
    assert.deepEqual(rounds, [1, 1, 1, 2, 2, 2, 3]);
  });

  test('after the last team, back to the first team and a new round', () => {
    let s = start({ rows: 3 });
    s = playTurnAndNext(s);
    s = playTurnAndNext(s);
    s = playTurnAndNext(s);
    assert.equal(s.currentTeam, 0);
    assert.equal(s.round, 2);
  });

  test('only from the turn result screen', () => {
    const pass = start();
    assert.equal(g.nextTurn(pass), pass);
  });

  test('a game saved by an older version on its last result screen can still finish', () => {
    const reveal = playTurns(start({ endMode: 'rounds', totalRounds: 1 }), [{}, {}]);
    assert.equal(reveal.phase, 'reveal');
    const oldSave = deepFreeze({ ...reveal, phase: 'turnEnd' });
    assert.equal(g.nextTurn(oldSave).phase, 'reveal');
  });
});

// ---------- The end of the game ----------

describe('the end of the game: target score', () => {
  test('reaching the target makes it the last round: the other teams still play', () => {
    let s = start({ targetScore: 10 });
    s = playTurn(s, { level: 'medium', guesses: 5 }); // Red: 10
    assert.equal(s.phase, 'turnEnd');
    assert.equal(game.isLastRound(s), true);
    assert.equal(game.isLastTurn(s), false);
    s = playTurn(g.nextTurn(s), { guesses: 1 }); // Blue: 1
    assert.equal(s.phase, 'reveal');
  });

  test('the target counts when it is reached exactly; one point short does not', () => {
    const short = playTurn(start({ targetScore: 10 }), { guesses: 9 });
    assert.equal(game.isLastRound(short), false);
    const exact = playTurn(start({ targetScore: 10 }), { guesses: 10 });
    assert.equal(game.isLastRound(exact), true);
  });

  test('if the last team in the round reaches it, the game ends straight away', () => {
    let s = start({ targetScore: 10 });
    s = playTurnAndNext(s, { guesses: 1 });
    s = playTurn(s, { level: 'hard', guesses: 4 }); // Blue: 12
    assert.equal(s.phase, 'reveal');
  });

  test('the last guess, answered Yes when time is up, can reach the target', () => {
    let s = start({ targetScore: 10 });
    s = playTurnAndNext(s);
    s = playTurn(s, { guesses: 9, last: true }); // Blue: 10, with the last one
    assert.equal(s.phase, 'reveal');
  });

  test('most points wins, even if another team reached the target first', () => {
    let s = start({ targetScore: 10, names: ['Lions', 'Tigers'] });
    s = playTurns(s, [
      { level: 'medium', guesses: 5 }, // Lions: 10
      { level: 'hard', guesses: 4 }, // Tigers: 12
    ]);
    s = g.showWinner(s);
    assert.equal(s.phase, 'gameOver');
    assert.deepEqual(game.getTopTeams(s).map((team) => team.name), ['Tigers']);
  });

  test('every team gets the same number of turns', () => {
    const s = start({ rows: 4, targetScore: 10 });
    const turnsPlayed = [0, 0, 0, 0];
    playToEnd(s, (now) => {
      turnsPlayed[now.currentTeam] += 1;
      return { guesses: now.currentTeam === 1 ? 4 : 1 };
    });
    assert.deepEqual(turnsPlayed, [3, 3, 3, 3]);
  });
});

describe('the end of the game: fixed rounds and one turn', () => {
  function countTurns(s) {
    let turns = 0;
    playToEnd(s, () => {
      turns += 1;
      return { level: 'hard', guesses: 10 };
    });
    return turns;
  }

  test('Fixed rounds: exactly the rounds chosen, however high the scores', () => {
    assert.equal(countTurns(start({ endMode: 'rounds', totalRounds: 3 })), 6);
    assert.equal(countTurns(start({ endMode: 'rounds', totalRounds: 3, rows: 3 })), 9);
  });

  test('Everyone goes once: one round for each player in a team', () => {
    assert.equal(countTurns(start({ endMode: 'once', playersPerTeam: 2 })), 4);
    assert.equal(countTurns(start({ endMode: 'once', playersPerTeam: 6, rows: 3 })), 18);
  });

  test('isLastRound counts rounds; isLastTurnOfRound is the last team in the list', () => {
    let s = start({ endMode: 'rounds', totalRounds: 2 });
    assert.equal(game.isLastRound(s), false);
    assert.equal(game.isLastTurnOfRound(s), false);
    s = g.nextTurn(playTurn(s));
    assert.equal(game.isLastTurnOfRound(s), true);
    s = g.nextTurn(playTurn(s));
    assert.equal(s.round, 2);
    assert.equal(game.isLastRound(s), true);
    assert.equal(game.isLastTurn(s), false);
  });
});

describe('getTopTeams and showWinner', () => {
  test('one winner, or every team sharing the top score', () => {
    const won = playTurns(start({ endMode: 'rounds', totalRounds: 1 }), [{ guesses: 3 }, { guesses: 2 }]);
    assert.deepEqual(game.getTopTeams(won).map((team) => team.color), ['red']);
    const drawn = playTurns(start({ endMode: 'rounds', totalRounds: 1, rows: 3 }), [
      { guesses: 2 }, { guesses: 1 }, { guesses: 2 },
    ]);
    assert.deepEqual(game.getTopTeams(drawn).map((team) => team.color), ['red', 'blue']);
  });

  test('nobody scoring is a draw between everyone', () => {
    const s = playTurns(start({ endMode: 'rounds', totalRounds: 1 }), [{}, {}]);
    assert.equal(game.getTopTeams(s).length, 2);
  });

  test('showWinner only after the suspense', () => {
    const pass = start();
    assert.equal(g.showWinner(pass), pass);
  });
});

// ---------- Players and 1v1, whole games ----------

describe('whole games in Players and 1v1', () => {
  test('Players: a guesser can win without making the most sounds', () => {
    // 3 players, 1 round. Row 2 guesses everything.
    let s = start({ mode: 'players', endMode: 'rounds', totalRounds: 1, names: ['Ana', 'Jo', 'Sam'] });
    s = playTurns(s, [
      { guesses: [2, 2] }, // Ana +2, Sam +2
      { guesses: [2] }, // Jo +1, Sam +1
      { guesses: [] }, // Sam +0
    ]);
    assert.deepEqual(scores(s), [2, 1, 3]);
    assert.deepEqual(game.getTopTeams(g.showWinner(s)).map((team) => team.name), ['Sam']);
  });

  test('1v1: only Easy prompts, guessed equally, always ends in a draw', () => {
    const s = playToEnd(start({ mode: 'duel', endMode: 'rounds', totalRounds: 3 }), (now) => {
      const other = now.currentTeam === 0 ? 1 : 0;
      return { level: 'easy', guesses: [other, other, other] };
    });
    // Each player makes 3 sounds (3 × 3 points) and guesses 3 times (3 × 3).
    assert.deepEqual(scores(s), [18, 18]);
    assert.equal(game.getTopTeams(s).length, 2);
  });

  test('1v1: Medium and Hard pull ahead', () => {
    let s = start({ mode: 'duel', endMode: 'rounds', totalRounds: 1 });
    s = playTurns(s, [
      { level: 'hard', guesses: [1, 1] }, // Red +6, Blue +2
      { level: 'easy', guesses: [0, 0] }, // Blue +2, Red +2
    ]);
    assert.deepEqual(scores(s), [8, 4]);
  });

  test('Players: a guesser reaching the target makes it the last round too', () => {
    let s = start({ mode: 'players', targetScore: 3 });
    s = playTurn(s, { level: 'easy', guesses: [1, 1, 1] }); // Ana 3, Jo 3
    assert.equal(game.isLastRound(s), true);
    s = playTurnAndNext(g.nextTurn(s));
    assert.equal(playTurn(s).phase, 'reveal');
  });
});

// ---------- Commentary after a turn ----------

describe('getCommentary after a turn', () => {
  const teams = (options) => start({ endMode: 'rounds', totalRounds: 9, ...options });

  test('null when nobody has scored', () => {
    assert.equal(game.getCommentary(playTurn(teams())), null);
  });

  test('newLeader: someone goes into the lead', () => {
    const s = playTurn(teams(), { guesses: 2 });
    assert.deepEqual(game.getCommentary(s), { type: 'newLeader', team: s.teams[0], points: 2 });
  });

  test('newLeader: in Players, a guesser can take the lead', () => {
    let s = start({ mode: 'players', endMode: 'rounds', totalRounds: 9 });
    s = playTurnAndNext(s, { guesses: [2, 2] }); // [2, 0, 2]
    s = playTurn(s, { guesses: [2] }); // [2, 1, 3]
    assert.deepEqual(game.getCommentary(s), { type: 'newLeader', team: s.teams[2], points: 1 });
  });

  test('tied: two share the lead', () => {
    const s = playTurns(teams(), [{ guesses: 2 }, { guesses: 2 }]);
    assert.deepEqual(game.getCommentary(s), { type: 'tied', teams: [s.teams[0], s.teams[1]], score: 2 });
  });

  test('tiedMany: three or more teams share the lead', () => {
    const s = playTurns(teams({ rows: 3 }), [{ guesses: 2 }, { guesses: 2 }, { guesses: 2 }]);
    assert.deepEqual(game.getCommentary(s), { type: 'tiedMany', count: 3, score: 2 });
  });

  test('tiedManyPlayers: the same, in Players mode', () => {
    let s = start({ mode: 'players', endMode: 'rounds', totalRounds: 9 });
    s = playTurns(s, [{ guesses: [1] }, { guesses: [2] }, { guesses: [0] }]); // [2, 2, 2]
    assert.deepEqual(game.getCommentary(s), { type: 'tiedManyPlayers', count: 3, score: 2 });
  });

  test('close: the leader is only 1 or 2 points ahead', () => {
    const one = playTurns(teams(), [{ guesses: 3 }, { guesses: 2 }]);
    assert.deepEqual(game.getCommentary(one), { type: 'close', team: one.teams[0], other: one.teams[1], points: 1 });
    const two = playTurns(teams(), [{ guesses: 4 }, { guesses: 2 }]);
    assert.equal(game.getCommentary(two).type, 'close');
    const three = playTurns(teams(), [{ guesses: 5 }, { guesses: 2 }]);
    assert.equal(game.getCommentary(three).type, 'lead');
  });

  test('nearlyThere: the leader needs 3 points or fewer to reach the target', () => {
    const near = playTurns(start({ targetScore: 15 }), [{ level: 'hard', guesses: 4 }, {}]); // 12 of 15
    assert.deepEqual(game.getCommentary(near), { type: 'nearlyThere', team: near.teams[0], points: 3, target: 15 });
    const notYet = playTurns(start({ targetScore: 15 }), [{ guesses: 11 }, {}]); // 11 of 15
    assert.equal(game.getCommentary(notYet).type, 'lead');
  });

  test('nearlyThere only in a target score game', () => {
    const s = playTurns(teams(), [{ level: 'hard', guesses: 4 }, {}]);
    assert.equal(game.getCommentary(s).type, 'lead');
  });

  test('bigTurn: the team that just played scored 10 or more', () => {
    const big = playTurns(teams(), [{ level: 'hard', guesses: 8 }, { guesses: 10 }]); // [24, 10]
    assert.deepEqual(game.getCommentary(big), { type: 'bigTurn', team: big.teams[1], points: 10 });
    const notBig = playTurns(teams(), [{ level: 'hard', guesses: 8 }, { guesses: 9 }]);
    assert.equal(game.getCommentary(notBig).type, 'lead');
  });

  test('bigTurn: a leader who was already in front, scoring big', () => {
    let s = teams();
    s = playTurnAndNext(s, { guesses: 5 });
    s = playTurnAndNext(s);
    s = playTurn(s, { guesses: 10 }); // [15, 0]
    assert.deepEqual(game.getCommentary(s), { type: 'bigTurn', team: s.teams[0], points: 10 });
  });

  test('lead: otherwise, who leads and by how much', () => {
    const s = playTurns(teams(), [{ guesses: 6 }, { guesses: 1 }]);
    assert.deepEqual(game.getCommentary(s), { type: 'lead', team: s.teams[0], points: 5 });
  });

  test('lastRound: in the last round of a fixed game, before the last turn', () => {
    let s = start({ endMode: 'rounds', totalRounds: 2 });
    s = playTurnAndNext(s, { guesses: 2 });
    s = playTurnAndNext(s, { guesses: 1 });
    s = playTurn(s, { guesses: 1 }); // round 2, Red: [3, 1]
    assert.deepEqual(game.getCommentary(s), { type: 'lastRound', score: 3 });
  });

  test('targetReached: the same, in a target score game', () => {
    const s = playTurn(start({ targetScore: 10 }), { guesses: 10 });
    assert.deepEqual(game.getCommentary(s), { type: 'targetReached', score: 10 });
  });

  test('order: the last round beats a new leader', () => {
    const s = playTurn(start({ endMode: 'once', playersPerTeam: 2 }), { guesses: 0 });
    // Round 1 is not the last; the commentary is null (nobody scored)
    assert.equal(game.getCommentary(s), null);
    let last = g.nextTurn(s);
    last = playTurnAndNext(last);
    last = playTurn(last, { guesses: 4 }); // round 2, Red takes the lead
    assert.equal(game.getCommentary(last).type, 'lastRound');
  });

  test('order: a new leader beats a close race', () => {
    const s = playTurns(teams(), [{ guesses: 2 }, { guesses: 3 }]); // [2, 3]: Blue leads by 1
    assert.equal(game.getCommentary(s).type, 'newLeader');
  });
});

// ---------- Commentary at the end of the game ----------

describe('getCommentary at the end of the game', () => {
  function finalOf(options, turns) {
    return g.showWinner(playTurns(start(options), turns));
  }
  const oneRound = { endMode: 'rounds', totalRounds: 1 };
  const twoRounds = { endMode: 'rounds', totalRounds: 2 };
  const threeRounds = { endMode: 'rounds', totalRounds: 3 };

  test('draw: the top score is shared', () => {
    const s = finalOf(oneRound, [{ guesses: 2 }, { guesses: 2 }]);
    assert.deepEqual(game.getCommentary(s), { type: 'draw' });
  });

  test('draw: even when nobody scored', () => {
    const s = finalOf(oneRound, [{}, {}]);
    assert.deepEqual(game.getCommentary(s), { type: 'draw' });
  });

  test('closeWin: won by 1 or 2 points; 3 is not close', () => {
    assert.deepEqual(game.getCommentary(finalOf(oneRound, [{ guesses: 3 }, { guesses: 2 }])), { type: 'closeWin', points: 1 });
    assert.deepEqual(game.getCommentary(finalOf(oneRound, [{ guesses: 4 }, { guesses: 2 }])), { type: 'closeWin', points: 2 });
    assert.deepEqual(game.getCommentary(finalOf(oneRound, [{ guesses: 5 }, { guesses: 2 }])), { type: 'clearWin', points: 3 });
  });

  test('comeback: the winner was last after an earlier round', () => {
    const s = finalOf(twoRounds, [
      {}, { guesses: 5 }, // after round 1: [0, 5]
      { guesses: 10 }, {}, // after round 2: [10, 5]
    ]);
    assert.deepEqual(game.getCommentary(s), { type: 'comeback' });
  });

  test('comeback does not count when everyone was level', () => {
    const s = finalOf(twoRounds, [
      { guesses: 3 }, { guesses: 3 }, // [3, 3]
      { guesses: 8 }, {}, // [11, 3]
    ]);
    assert.notEqual(game.getCommentary(s).type, 'comeback');
  });

  test('alwaysAhead: alone in front after every round, in a game of 3 rounds or more', () => {
    const s = finalOf(threeRounds, [
      { guesses: 3 }, {}, // [3, 0]
      { guesses: 1 }, {}, // [4, 0]
      { guesses: 1 }, {}, // [5, 0]
    ]);
    assert.deepEqual(game.getCommentary(s), { type: 'alwaysAhead', team: s.teams[0] });
  });

  test('alwaysAhead does not count if the winner was level after an earlier round', () => {
    const s = finalOf(threeRounds, [
      { guesses: 3 }, { guesses: 3 }, // [3, 3]: level, not ahead
      { guesses: 1 }, {}, // [4, 3]
      { guesses: 5 }, {}, // [9, 3]
    ]);
    assert.deepEqual(game.getCommentary(s), { type: 'clearWin', points: 6 });
  });

  test('alwaysAhead does not count in a 2-round game', () => {
    const s = finalOf(twoRounds, [{ guesses: 3 }, {}, { guesses: 1 }, {}]);
    assert.deepEqual(game.getCommentary(s), { type: 'clearWin', points: 4 });
  });

  test('bigFinish: the winner scored 10 or more in the last round; 9 is not enough', () => {
    const big = finalOf(twoRounds, [{ guesses: 3 }, { guesses: 3 }, { guesses: 10 }, {}]);
    assert.deepEqual(game.getCommentary(big), { type: 'bigFinish', points: 10 });
    const notBig = finalOf(twoRounds, [{ guesses: 3 }, { guesses: 3 }, { guesses: 9 }, {}]);
    assert.deepEqual(game.getCommentary(notBig), { type: 'clearWin', points: 9 });
  });

  test('clearWin: a one-round game has no earlier rounds to look back at', () => {
    const s = finalOf(oneRound, [{ guesses: 10 }, {}]);
    assert.deepEqual(game.getCommentary(s), { type: 'clearWin', points: 10 });
  });

  test('clearWin: a game from an older version, with round scores missing', () => {
    const s = finalOf(twoRounds, [{}, { guesses: 5 }, { guesses: 10 }, {}]);
    const old = deepFreeze({ ...s, roundScores: [] });
    assert.deepEqual(game.getCommentary(old), { type: 'clearWin', points: 5 });
  });
});

// ---------- Pausing, resuming and playing again ----------

describe('Pass screen: Back, Pause game and isFirstTurn', () => {
  test('isFirstTurn: only the very first Pass screen of a game', () => {
    const s = start();
    assert.equal(game.isFirstTurn(s), true);
    assert.equal(game.isFirstTurn(g.startPick(s)), false);
    assert.equal(game.isFirstTurn(playTurnAndNext(s)), false);
  });

  test('Back before the first turn returns to How does the game end?, keeping the choices and names', () => {
    const s = start({ names: ['Lions', ''], endMode: 'rounds', totalRounds: 7, turnSeconds: 30 });
    const back = g.backToSetup(s);
    assert.equal(back.phase, 'setup');
    assert.deepEqual(back.teams, [{ name: 'Lions', color: 'red' }, { name: '', color: 'blue' }]);
    assert.equal(back.endMode, 'rounds');
    assert.equal(back.totalRounds, 7);
    assert.equal(back.turnSeconds, 30);
    assert.equal(back.savedGame, null);
  });

  test('Back does nothing once the game has started', () => {
    const s = playTurnAndNext(start());
    assert.equal(g.backToSetup(s), s);
  });

  test('Pause game goes Home and keeps the game to resume', () => {
    const s = playTurnAndNext(start({ names: ['Lions', ''] }), { guesses: 4 });
    const paused = g.goHome(s);
    assert.equal(paused.phase, 'home');
    assert.deepEqual(paused.savedGame, g.getGameToSave(s));
    assert.deepEqual(paused.teams, [{ name: 'Lions', color: 'red' }, { name: '', color: 'blue' }]);
  });
});

describe('getGameToSave', () => {
  test('everything but the decks and the used prompts', () => {
    const s = playTurnAndNext(start());
    const saved = g.getGameToSave(s);
    assert.equal('decks' in saved, false);
    assert.equal('used' in saved, false);
    const { decks, used, ...rest } = s;
    assert.deepEqual(saved, rest);
  });
});

describe('resumeGame', () => {
  function resumeFrom(gameState, saved = {}) {
    return g.resumeGame(home({ game: g.getGameToSave(gameState), ...saved }));
  }

  test('from a Pass screen: carries on with the same team and scores', () => {
    const s = playTurnAndNext(start(), { guesses: 3 });
    const resumed = resumeFrom(s);
    assert.equal(resumed.phase, 'pass');
    assert.equal(resumed.currentTeam, 1);
    assert.deepEqual(scores(resumed), [3, 0]);
    assert.equal(resumed.decks, DECKS);
  });

  test('in the middle of a turn: that team starts its turn again', () => {
    let s = playTurnAndNext(start());
    s = g.gotIt(g.pickLevel(g.startPick(s), 'hard'));
    const resumed = resumeFrom(s);
    assert.equal(resumed.phase, 'pass');
    assert.equal(resumed.currentTeam, 1);
    assert.deepEqual(resumed.turn, {
      level: null, prompt: null, score: 0, guessed: 0, guessers: [], skipped: 0, secondsLeft: 60,
    });
    assert.deepEqual(scores(resumed), [0, 0]);
  });

  test('a turn restarts with the game\'s turn length, not the latest setting', () => {
    const s = g.startPick(start({ turnSeconds: 30 }));
    const resumed = resumeFrom(s, { turnSeconds: 90 });
    assert.equal(resumed.turn.secondsLeft, 30);
    assert.equal(resumed.turnSeconds, 30);
    assert.equal(resumed.nextTurnSeconds, 90);
  });

  test('when time was up, or between turns, nothing was lost: go straight back', () => {
    let s = g.gotIt(g.pickLevel(g.startPick(start()), 'medium'));
    const timeUp = g.timeUp(s);
    assert.equal(resumeFrom(timeUp).phase, 'timeUp');
    assert.equal(resumeFrom(timeUp).turn.score, 2);
    const turnEnd = g.endTurn(timeUp, false);
    assert.equal(resumeFrom(turnEnd).phase, 'turnEnd');
  });

  test('during the suspense: show the winner', () => {
    const reveal = playTurns(start({ endMode: 'rounds', totalRounds: 1 }), [{ guesses: 1 }, {}]);
    assert.equal(resumeFrom(reveal).phase, 'gameOver');
  });

  test('uses the used prompts from Home, so nothing repeats', () => {
    const s = start();
    const resumed = resumeFrom(s, { used: ['easy 1'] });
    assert.deepEqual(resumed.used, ['easy 1']);
  });

  test('a game saved before Players mode: no mode, round scores or guessers', () => {
    const s = playTurnAndNext(start(), { guesses: 2 });
    const { mode, roundScores, ...old } = g.getGameToSave(s);
    const { guessers, ...oldTurn } = old.turn;
    const resumed = g.resumeGame(home({ game: { ...old, phase: 'timeUp', turn: oldTurn } }));
    assert.equal(resumed.mode, 'teams');
    assert.deepEqual(resumed.roundScores, []);
    assert.deepEqual(resumed.turn.guessers, []);
  });

  test('only from Home, and only with a saved game', () => {
    const h = home();
    assert.equal(g.resumeGame(h), h);
    const pass = start();
    assert.equal(g.resumeGame(pass), pass);
  });
});

describe('playAgain', () => {
  test('back to Who\'s playing? with the same style, names and game', () => {
    let s = start({
      mode: 'players', names: ['Ana', '', 'Sam'], endMode: 'rounds', totalRounds: 1, turnSeconds: 30,
    });
    s = g.showWinner(playTurns(s, [{ guesses: [1] }, {}, {}]));
    const again = g.playAgain(s);
    assert.equal(again.phase, 'teams');
    assert.equal(again.mode, 'players');
    // A colour's name goes back to an empty box; typed names are kept.
    assert.deepEqual(again.teams, [
      { name: 'Ana', color: 'red' }, { name: '', color: 'yellow' }, { name: 'Sam', color: 'blue' },
    ]);
    assert.equal(again.endMode, 'rounds');
    assert.equal(again.totalRounds, 1);
    assert.equal(again.turnSeconds, 30);
    assert.equal(again.savedGame, null);
    assert.equal('round' in again, false);
  });

  test('carries the used prompts into the next game', () => {
    let s = start({ endMode: 'rounds', totalRounds: 1 });
    s = g.showWinner(playTurns(s, [{ guesses: 1 }, {}]));
    const again = g.playAgain(s);
    assert.deepEqual(again.used, s.used);
    assert.ok(again.used.length > 0);
  });

  test('a game from before Everyone goes once gets the usual 3 players per team', () => {
    let s = g.showWinner(playTurns(start({ endMode: 'rounds', totalRounds: 1 }), [{}, {}]));
    const { playersPerTeam, ...old } = s;
    assert.equal(g.playAgain(deepFreeze(old)).playersPerTeam, 3);
  });

  test('only from the final screen', () => {
    const pass = start();
    assert.equal(g.playAgain(pass), pass);
  });
});

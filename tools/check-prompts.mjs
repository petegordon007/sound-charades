// Checks a deck of prompts against the prompt rules in PLAN.md (Phase 4).
// The game doesn't use this file. Run it from the project folder with:
//   node tools/check-prompts.mjs
// to check the game's deck, data/prompts.json. That file is frozen: new
// prompt work is private (see CLAUDE.md). To check the private deck instead,
// give its path:
//   node tools/check-prompts.mjs ../sound-charades-prompts/prompts.json
// Each deck is checked on its own. (It used to also check that another deck
// didn't repeat data/prompts.json, but the decks are now merged for the
// playtest, so every shared prompt was reported as a problem.)
//
// It can only check spelling-type rules. Whether a prompt is guessable,
// funny and kind is for a person to decide.

import { readFileSync } from 'node:fs';

// The three levels, and how many prompts we want in the game's deck.
const GOALS = { easy: 120, medium: 90, hard: 70 };
const LEVELS = Object.keys(GOALS);

const MAX_WORDS = 4;
const MAX_LETTERS = 10;  // a longer word breaks in the middle on a phone
const WIDE_LETTERS = 9;  // words this long may break, so look at them

// Lowercase words with one space between them. Allows ' and - inside words.
const TIDY_TEXT = /^[a-z'-]+( [a-z'-]+)*$/;

// process.argv holds the command's words; the third one is the file, if any.
// Without one, find the game's deck from this script's own location.
const otherFile = process.argv[2];
const deckFile = otherFile || new URL('../data/prompts.json', import.meta.url);
const decks = JSON.parse(readFileSync(deckFile, 'utf8'));

const problems = [];      // must be fixed
const lookAt = [];        // probably fine, but check on a phone
const seen = new Map();   // each prompt → the level we first saw it in

for (const level of LEVELS) {
  for (const prompt of decks[level]) {
    const words = prompt.split(' ');
    const longest = Math.max(...words.map((word) => word.length));

    if (!TIDY_TEXT.test(prompt)) {
      problems.push(`"${prompt}" (${level}): use lowercase letters and single spaces`);
    }
    if (words.length > MAX_WORDS) {
      problems.push(`"${prompt}" (${level}): more than ${MAX_WORDS} words`);
    }
    if (longest > MAX_LETTERS) {
      problems.push(`"${prompt}" (${level}): has a word over ${MAX_LETTERS} letters`);
    } else if (longest >= WIDE_LETTERS) {
      lookAt.push(`"${prompt}" (${level})`);
    }

    // Compare in lowercase, so "Cow" and "cow" count as the same prompt.
    const key = prompt.trim().toLowerCase();
    if (seen.has(key)) {
      problems.push(`"${prompt}" (${level}): already in ${seen.get(key)}`);
    } else {
      seen.set(key, level);
    }
  }
}

console.log(`Prompts per level in ${otherFile || "the game's deck"}`);
for (const level of LEVELS) {
  // Goals are only for the game's deck.
  const goal = otherFile ? '' : ` of ${GOALS[level]}`;
  console.log(`  ${level}: ${decks[level].length}${goal}`);
}

console.log(`\nProblems to fix: ${problems.length}`);
for (const problem of problems) console.log(`  ${problem}`);

console.log(`\nLong words to look at on a phone: ${lookAt.length}`);
for (const prompt of lookAt) console.log(`  ${prompt}`);

// A non-zero exit code tells other tools that the check failed.
if (problems.length > 0) process.exitCode = 1;

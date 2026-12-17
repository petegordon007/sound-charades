// Checks data/prompts.json against the prompt rules in PLAN.md (Phase 4).
// That file is frozen: new prompt work is private (see CLAUDE.md).
// The game doesn't use this file. Run it from the project folder with:
//   node tools/check-prompts.mjs
//
// It can only check spelling-type rules. Whether a prompt is guessable,
// funny and kind is for a person to decide.

import { readFileSync } from 'node:fs';

// How many prompts we want at each level.
const GOALS = { easy: 120, medium: 90, hard: 70 };

const MAX_WORDS = 4;
const MAX_LETTERS = 10;  // a longer word breaks in the middle on a phone
const WIDE_LETTERS = 9;  // words this long may break, so look at them

// Lowercase words with one space between them. Allows ' and - inside words.
const TIDY_TEXT = /^[a-z'-]+( [a-z'-]+)*$/;

// Find the file from this script's own location.
const file = new URL('../data/prompts.json', import.meta.url);
const decks = JSON.parse(readFileSync(file, 'utf8'));

const problems = [];      // must be fixed
const lookAt = [];        // probably fine, but check on a phone
const seen = new Map();   // each prompt → the level we first saw it in

for (const level of Object.keys(GOALS)) {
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

console.log('Prompts per level');
for (const level of Object.keys(GOALS)) {
  console.log(`  ${level}: ${decks[level].length} of ${GOALS[level]}`);
}

console.log(`\nProblems to fix: ${problems.length}`);
for (const problem of problems) console.log(`  ${problem}`);

console.log(`\nLong words to look at on a phone: ${lookAt.length}`);
for (const prompt of lookAt) console.log(`  ${prompt}`);

// A non-zero exit code tells other tools that the check failed.
if (problems.length > 0) process.exitCode = 1;

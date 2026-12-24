// The prompt log's Google Apps Script. It lives in the Google Sheet, not in
// the game: in the sheet, open Extensions › Apps Script and paste this in.
// Then Deploy › New deployment › Web app, with "Execute as: Me" and
// "Who has access: Anyone". The web address it gives goes in LOG_URL in
// js/log.js.
//
// The game (js/log.js) sends one row per prompt. This adds it to the first
// tab, with the time. The game's code is public, so anyone could send rows
// here: anything that doesn't look like a row from the game is ignored.

const HEADINGS = ['Time', 'Prompt', 'Level', 'Result', 'Seconds', 'Play style'];
const LEVELS = ['easy', 'medium', 'hard'];
const RESULTS = ['Got it', 'Skip', 'Time up'];
const MODES = ['teams', 'players', 'duel'];

// Runs each time the game sends a row.
function doPost(e) {
  const row = JSON.parse(e.postData.contents);
  if (!isRowFromGame(row)) return ContentService.createTextOutput('ignored');

  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sheet.getLastRow() === 0) sheet.appendRow(HEADINGS);
  sheet.appendRow([new Date(), row.prompt, row.level, row.result, row.seconds, row.mode]);
  return ContentService.createTextOutput('ok');
}

// The same fields and words the game uses, and nothing too long.
function isRowFromGame(row) {
  return (
    typeof row.prompt === 'string' &&
    row.prompt.length > 0 &&
    row.prompt.length <= 100 &&
    LEVELS.includes(row.level) &&
    RESULTS.includes(row.result) &&
    (row.seconds === null || (Number.isInteger(row.seconds) && row.seconds >= 0 && row.seconds <= 90)) &&
    MODES.includes(row.mode)
  );
}

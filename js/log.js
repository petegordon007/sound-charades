// The prompt log: one row about each prompt, sent to Pete's private Google
// Sheet. Which prompts are guessed, skipped or left when time runs out, and
// how long each took. No names. The game only adds rows; it never reads them.
// The sheet's script is in tools/prompt-log.gs.

// The web address of the sheet's script ("Deploy › Web app" in Apps Script).
// Empty means the log is switched off.
const LOG_URL = 'https://script.google.com/macros/s/AKfycbw31y1nVE17bkcPvFEfDuEFRgWrYa4LAceJ7dZk5tOGBbn05KVcROy0pr6CR-Wmch3mZw/exec';

// Nothing is sent while testing on this computer, so tests don't fill the sheet.
const TESTING_HOSTS = ['localhost', '127.0.0.1', ''];

// Send one row, e.g. { prompt, level, result: 'Got it', seconds: 7, mode: 'teams' }.
// fetch sends it in the background. The game never waits for it: if the
// phone is offline, the row is lost and the game carries on.
export function logPrompt(row) {
  if (!row || !LOG_URL || TESTING_HOSTS.includes(location.hostname)) return;
  fetch(LOG_URL, {
    method: 'POST',
    // Google's script can't answer in the way browsers check for, so send
    // without reading the answer ("no-cors"). The row still arrives.
    mode: 'no-cors',
    // Keep sending even if the page is closed straight after.
    keepalive: true,
    body: JSON.stringify(row),
  }).catch(() => {});
}

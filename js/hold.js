// Hold a stepper button (− or +) down to keep counting, as phone steppers do.
//
// A tap counts once. Held down, it counts once straight away, then again
// every SLOW milliseconds after HOLD_WAIT, and every FAST milliseconds once
// it has been going for SPEED_UP. It stops when the finger lifts or slides
// off the button, or when the button turns off at the end of its range.
//
// "Pointer" events cover a finger, a mouse and a pen alike.

const HOLD_WAIT = 500; // how long to hold before it starts repeating
const SLOW = 160;      // about 6 a second
const FAST = 65;       // about 15 a second
const SPEED_UP = 2000; // how long it repeats slowly before going fast

// `step` makes one change. The caller redraws the screen, which turns the
// button off (disabled) at the end of its range.
export function holdToRepeat(button, step) {
  let timer = null;

  function stop() {
    clearTimeout(timer);
    timer = null;
    button.classList.remove('held');
  }

  button.addEventListener('pointerdown', (event) => {
    if (button.disabled || event.button > 0) return; // only the main mouse button
    event.preventDefault(); // no text selection or focus jump on a long press
    // A phone sends all of a finger's events to the button it touched first
    // ("pointer capture"). Let go of that, so sliding off the button stops it.
    if (button.hasPointerCapture(event.pointerId)) button.releasePointerCapture(event.pointerId);
    stop();
    button.classList.add('held');

    step();
    if (button.disabled) return stop();
    const fastFrom = Date.now() + HOLD_WAIT + SPEED_UP;
    // A function that sets a timer to run itself again: a repeat that can
    // change speed, which setInterval can't do.
    const repeat = () => {
      step();
      if (button.disabled) return stop();
      timer = setTimeout(repeat, Date.now() > fastFrom ? FAST : SLOW);
    };
    timer = setTimeout(repeat, HOLD_WAIT);
  });

  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) {
    button.addEventListener(type, stop);
  }
  window.addEventListener('blur', stop); // the app was switched away from

  // A long press on a phone would open a menu.
  button.addEventListener('contextmenu', (event) => event.preventDefault());

  // A finger or mouse has already counted, on pointerdown. A keyboard
  // (Enter or Space on a focused button) only sends a click, with
  // detail 0, so count it here.
  button.addEventListener('click', (event) => {
    if (event.detail === 0) step();
  });
}

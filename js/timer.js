// The turn countdown. Reports seconds left; knows nothing about the page.
//
// startTimer(60, onTick, onDone)
//   onTick(secondsLeft) is called with 60, 59, 58 … 0
//   onDone() is called once, when the time runs out
// It returns a stop() function that cancels the countdown early.

export function startTimer(seconds, onTick, onDone) {
  // Work out when the turn ends from the real clock. Counting our own
  // ticks would drift, because the browser doesn't run them exactly on time.
  const endTime = Date.now() + seconds * 1000;
  let lastReported = seconds;

  onTick(seconds);

  // Check the clock 4 times a second; only report when the number changes.
  const intervalId = setInterval(() => {
    const msLeft = endTime - Date.now();
    const secondsLeft = Math.max(0, Math.ceil(msLeft / 1000));

    if (secondsLeft !== lastReported) {
      lastReported = secondsLeft;
      onTick(secondsLeft);
    }

    if (secondsLeft === 0) {
      clearInterval(intervalId);
      onDone();
    }
  }, 250);

  return function stop() {
    clearInterval(intervalId);
  };
}

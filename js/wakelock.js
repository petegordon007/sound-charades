// Keeps the phone's screen on during a turn, using a browser feature called
// Wake Lock. Without it, the screen could dim while everyone is guessing.
//
// It only works on https pages and on localhost. Anywhere else, or if the phone
// says no (to save battery, for example), the game carries on without it.

let lock = null;      // the lock we hold right now, if any
let wanted = false;   // should the screen be staying on?

export function keepScreenOn() {
  wanted = true;
  requestLock();
}

export function letScreenSleep() {
  wanted = false;
  if (lock) lock.release();
  lock = null;
}

async function requestLock() {
  if (!navigator.wakeLock) return; // this browser doesn't have the feature
  try {
    const newLock = await navigator.wakeLock.request('screen');
    if (wanted) {
      lock = newLock;
    } else {
      newLock.release(); // the turn ended while we were waiting for an answer
    }
  } catch (error) {
    console.warn('Could not keep the screen on', error);
  }
}

// The browser drops the lock when the player switches to another app. If the
// turn is still going when they come back, ask for it again.
document.addEventListener('visibilitychange', () => {
  if (wanted && document.visibilityState === 'visible') requestLock();
});

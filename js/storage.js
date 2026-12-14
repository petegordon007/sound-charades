// Saves things in the browser, so they are still there after a refresh.
//
// localStorage is a small store that belongs to this website, on this device.
// It only holds text, so JSON.stringify turns a value into text to save it,
// and JSON.parse turns the text back into a value.

// Other projects at the same address share the same store (for example, anything
// else run on localhost:8000), so every name we save under starts with this.
const PREFIX = 'sound-charades:';

// Both functions use try/catch: if the browser blocks storage, or the saved
// text is damaged, the game still works. It just doesn't remember.

export function save(name, value) {
  try {
    localStorage.setItem(PREFIX + name, JSON.stringify(value));
  } catch (error) {
    console.warn('Could not save', name, error);
  }
}

// Returns null if nothing has been saved under this name.
export function load(name) {
  try {
    return JSON.parse(localStorage.getItem(PREFIX + name));
  } catch (error) {
    console.warn('Could not load', name, error);
    return null;
  }
}

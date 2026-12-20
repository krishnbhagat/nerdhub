// A workspace keeps references to its current draft and mock. Never replace them
// under a live editor, or let its next keystroke overwrite another tab's work.
export const progressKey = "nerdhub:oppe:pdsa:v1";
const record = (x) => x && typeof x === "object" && !Array.isArray(x);

const drafts = (x) => record(x) && Object.values(x).every(record);

export function progressStore(storage, warn) {
  let snapshot, blocked = false;
  function block(message) {
    blocked = true;
    warn(message);
    return false;
  }

  function load() {
    try {
      snapshot = storage.getItem(progressKey);
      const data = snapshot === null ? {} : JSON.parse(snapshot);
      if (!record(data) || (data.work != null && !drafts(data.work)) ||
          (data.mock != null && (!record(data.mock) || !drafts(data.mock.answers)))) {
        throw Error("Invalid progress");
      }
      data.work ??= {};
      return data;
    } catch {
      block("Could not read OPPE progress. Saving is paused. Copy your code before leaving.");
      return { work: {} };
    }
  }

  function current() {
    if (blocked) return false;
    try {
      return storage.getItem(progressKey) === snapshot ||
        block("OPPE progress changed in another tab. Saving is paused here. Copy your code, then reload.");
    } catch {
      return block("Browser storage unavailable. Copy your code before leaving.");
    }
  }

  function save(data) {
    if (!current()) return false;
    try {
      const next = JSON.stringify(data);
      storage.setItem(progressKey, next);
      snapshot = next;
      return true;
    } catch {
      return block("Could not save OPPE progress. Copy your code before leaving.");
    }
  }

  return { load, current, save, get blocked() { return blocked; } };
}

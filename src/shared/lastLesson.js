// The lesson to offer under "Continue". Kept separate from completion records,
// and free of curriculum imports so Home can read it.
const STORAGE_KEY = "learning-last-lesson-v1";

export function readLastLesson() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return typeof value?.title === "string" && value.title && /^\/learn\/(topic|track|path)\/[^/]/.test(value.href) ? value : null;
  } catch {
    return null;
  }
}

export function saveLastLesson({ title, href }) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ title, href })); }
  catch { /* Reading must keep working when storage is unavailable. */ }
}

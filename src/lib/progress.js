import { useEffect, useState } from 'react';

// Tracks which lessons a learner has opened. Stored as a set of topic ids in
// localStorage so progress survives refreshes and deep links. The landing
// curriculum, the nav list, and the hero meter all read from the same source.
const KEY = 'vroom:visited';
const COMPLETED = 'vroom:completed';
export const QUIZ_KEY = 'vroom:quiz:v1';
const EVENT = 'vroom:progress';
const unsaved = new Map();

const read = key => {
  if (unsaved.has(key)) return new Set(unsaved.get(key));
  try {
    const raw = JSON.parse(localStorage.getItem(key) || '[]');
    return new Set(Array.isArray(raw) ? raw : []);
  } catch { return new Set(); }
};

const write = (key, set) => {
  try {
    localStorage.setItem(key, JSON.stringify([...set]));
    unsaved.delete(key);
  } catch { unsaved.set(key, set); }
  // Notify every hook instance in this tab; storage events only fire cross-tab.
  window.dispatchEvent(new Event(EVENT));
};

// Mark a lesson as visited once its content has been opened.
function mark(key, id) {
  const set = read(key);
  if (set.has(id)) return;
  set.add(id);
  write(key, set);
}

export const markVisited = id => mark(KEY, id);
export const markCompleted = id => mark(COMPLETED, id);

export function clearProgress() {
  try { localStorage.removeItem(QUIZ_KEY); } catch { /* private mode */ }
  try { localStorage.removeItem('vroom:lastLesson'); } catch { /* private mode */ }
  write(COMPLETED, new Set());
  write(KEY, new Set());
}

// Live view of visited ids. Re-renders when progress changes in this tab or any
// other, so a reset or a newly opened lesson updates the UI immediately.
const snapshot = () => ({ visited: read(KEY), completed: read(COMPLETED) });

export function useProgress() {
  const [progress, setProgress] = useState(snapshot);
  useEffect(() => {
    const sync = () => setProgress(snapshot());
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => { window.removeEventListener(EVENT, sync); window.removeEventListener('storage', sync); };
  }, []);
  return progress;
}

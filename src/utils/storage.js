// localStorage helpers for the book reader app

const KEYS = {
  PROGRESS: 'book-progress',
  BOOKMARKS: 'book-bookmarks',
  NOTES: 'book-notes',
  THEME: 'book-theme',
  FONT_SIZE: 'book-font-size',
  LINE_HEIGHT: 'book-line-height',
  FONT_FAMILY: 'book-font-family',
  STATS: 'book-stats',
};

function get(key, fallback = null) {
  try {
    const val = localStorage.getItem(key);
    return val !== null ? JSON.parse(val) : fallback;
  } catch { return fallback; }
}

function set(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { }
}

function remove(key) {
  try { localStorage.removeItem(key); } catch { }
}

// Progress
export const getProgress = () => get(KEYS.PROGRESS, 1);
export const saveProgress = (page) => set(KEYS.PROGRESS, page);
export const clearProgress = () => remove(KEYS.PROGRESS);
export const hasProgress = () => localStorage.getItem(KEYS.PROGRESS) !== null;

// Bookmarks
export const getBookmarks = () => get(KEYS.BOOKMARKS, []);
export const saveBookmarks = (arr) => set(KEYS.BOOKMARKS, arr);
export const addBookmark = (page) => {
  const bm = getBookmarks();
  if (!bm.includes(page)) saveBookmarks([...bm, page].sort((a, b) => a - b));
};
export const removeBookmark = (page) => saveBookmarks(getBookmarks().filter(p => p !== page));
export const isBookmarked = (page) => getBookmarks().includes(page);
export const toggleBookmark = (page) => isBookmarked(page) ? removeBookmark(page) : addBookmark(page);

// Notes
export const getNotes = () => get(KEYS.NOTES, []);
export const saveNotes = (arr) => set(KEYS.NOTES, arr);
export const addNote = (note) => saveNotes([...getNotes(), { ...note, id: Date.now() }]);
export const deleteNote = (id) => saveNotes(getNotes().filter(n => n.id !== id));

// Settings
export const getTheme = () => get(KEYS.THEME, 'light');
export const saveTheme = (t) => set(KEYS.THEME, t);
export const getFontSize = () => get(KEYS.FONT_SIZE, 18);
export const saveFontSize = (s) => set(KEYS.FONT_SIZE, s);
export const getLineHeight = () => get(KEYS.LINE_HEIGHT, 1.8);
export const saveLineHeight = (h) => set(KEYS.LINE_HEIGHT, h);
export const getFontFamily = () => get(KEYS.FONT_FAMILY, 'serif');
export const saveFontFamily = (f) => set(KEYS.FONT_FAMILY, f);

// Stats
export const getStats = () => get(KEYS.STATS, { totalMinutes: 0, lastRead: null, streak: 0, pagesRead: 0 });
export const saveStats = (s) => set(KEYS.STATS, s);
export const updateStats = (pagesRead, minutes) => {
  const s = getStats();
  const today = new Date().toDateString();
  const streak = s.lastRead === today
    ? s.streak
    : s.lastRead === new Date(Date.now() - 86400000).toDateString()
      ? s.streak + 1
      : 1;
  saveStats({
    totalMinutes: (s.totalMinutes || 0) + minutes,
    lastRead: today,
    streak,
    pagesRead: (s.pagesRead || 0) + pagesRead,
  });
};

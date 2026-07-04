// Reading time and session tracking utilities

/** Estimate reading time for text at a given WPM */
export function estimateMinutes(text, wpm = 200) {
  const words = text.trim().split(/\s+/).length;
  return Math.ceil(words / wpm);
}

export function formatTime(minutes) {
  if (minutes < 1) return '< 1 min';
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

/** Calculate pages remaining and time to finish */
export function getReadingEstimate(currentPage, totalPages, wordsPerPage = 400, wpm = 200) {
  const pagesLeft = totalPages - currentPage;
  const wordsLeft = pagesLeft * wordsPerPage;
  const minutesLeft = Math.ceil(wordsLeft / wpm);
  return { pagesLeft, minutesLeft, formatted: formatTime(minutesLeft) };
}

/** Session timer — call start() on mount, stop() on unmount */
export function createSessionTimer(onTick) {
  let start = Date.now();
  let interval = setInterval(() => {
    const elapsed = Math.floor((Date.now() - start) / 60000);
    onTick(elapsed);
  }, 60000);
  return () => clearInterval(interval);
}

export function getElapsedMinutes(startTime) {
  return Math.floor((Date.now() - startTime) / 60000);
}

// In-memory full-text search utilities

let _index = null;

/** Build search index once from book.json pages array */
export function buildIndex(pages) {
  if (_index) return _index;
  _index = pages.map(p => ({
    page: p.page,
    chapter: p.chapter,
    lower: p.content.toLowerCase(),
    content: p.content,
  }));
  return _index;
}

/** Reset the index (call when book changes) */
export function resetIndex() { _index = null; }

/**
 * Search for a query string in the index.
 * Returns array of { page, chapter, snippet, matchCount }
 */
export function search(index, query) {
  if (!query || query.trim().length < 2) return [];
  const q = query.toLowerCase().trim();

  return index
    .filter(p => p.lower.includes(q))
    .map(p => {
      const idx = p.lower.indexOf(q);
      const start = Math.max(0, idx - 80);
      const end   = Math.min(p.content.length, idx + q.length + 80);
      const snippet = (start > 0 ? '…' : '') + p.content.slice(start, end) + (end < p.content.length ? '…' : '');
      const matchCount = (p.lower.match(new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length;
      return { page: p.page, chapter: p.chapter, snippet, matchCount };
    })
    .sort((a, b) => b.matchCount - a.matchCount)
    .slice(0, 50);
}

/**
 * Wrap all occurrences of query in content with <mark> tags for highlighting.
 * Returns HTML string.
 */
export function highlight(content, query) {
  if (!query || query.trim().length < 2) return content;
  const escaped = query.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return content.replace(
    new RegExp(`(${escaped})`, 'gi'),
    '<mark class="search-highlight">$1</mark>'
  );
}

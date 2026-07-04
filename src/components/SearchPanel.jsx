import { useState, useRef, useCallback } from 'react';
import { search } from '../utils/search';
import './SearchPanel.css';

export default function SearchPanel({ index, onJump, onClose, query, onQueryChange }) {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef(null);

  const handleInput = useCallback((e) => {
    const q = e.target.value;
    onQueryChange(q);
    clearTimeout(debounceRef.current);
    if (q.trim().length < 2) { setResults([]); return; }
    setLoading(true);
    debounceRef.current = setTimeout(() => {
      setResults(search(index, q));
      setLoading(false);
    }, 300);
  }, [index, onQueryChange]);

  const clear = () => { onQueryChange(''); setResults([]); };

  return (
    <div className="search-panel animate-scaleIn">
      <div className="search-panel-header">
        <div className="search-input-wrap">
          <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input
            autoFocus
            type="search"
            placeholder="Search in book…"
            value={query}
            onChange={handleInput}
            className="search-input"
            aria-label="Search book content"
          />
          {query && (
            <button className="search-clear" onClick={clear} aria-label="Clear search">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          )}
        </div>
        <button className="btn-icon" onClick={onClose} aria-label="Close search">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <div className="search-results">
        {loading && <div className="search-status">Searching…</div>}

        {!loading && query.trim().length >= 2 && results.length === 0 && (
          <div className="search-status">No results for "<strong>{query}</strong>"</div>
        )}

        {!loading && results.length > 0 && (
          <div className="search-count">{results.length} result{results.length !== 1 ? 's' : ''}</div>
        )}

        {results.map(r => (
          <button key={r.page} className="search-result-item" onClick={() => onJump(r.page)}>
            <div className="search-result-page">Page {r.page}</div>
            <p className="search-result-snippet">{r.snippet}</p>
            <div className="search-result-count">{r.matchCount} match{r.matchCount !== 1 ? 'es' : ''}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

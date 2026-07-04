import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import bookData from '../data/book.json';
import { buildIndex } from '../utils/search';
import {
  getProgress, saveProgress, getTheme, saveTheme,
  getFontSize, saveFontSize, getLineHeight, saveLineHeight,
  getFontFamily, saveFontFamily, toggleBookmark, isBookmarked,
  updateStats,
} from '../utils/storage';
import { estimateMinutes, getReadingEstimate, getElapsedMinutes } from '../utils/readingTime';
import { tts } from '../utils/tts';
import Sidebar from '../components/Sidebar';
import ReaderControls from '../components/ReaderControls';
import PageContent from '../components/PageContent';
import ProgressBar from '../components/ProgressBar';
import SearchPanel from '../components/SearchPanel';
import NoteModal from '../components/NoteModal';
import './Reader.css';

const FONT_FAMILIES = {
  serif: "'Lora', Georgia, serif",
  sans: "'Inter', system-ui, sans-serif",
  mono: "'Source Code Pro', monospace",
};

export default function Reader() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { metadata, chapters, pages } = bookData;
  const total = pages.length;

  // ── Core State ──────────────────────────────────────────────
  const [currentPage, setCurrentPage] = useState(() => {
    const p = parseInt(params.get('page')) || getProgress();
    return Math.min(Math.max(1, p), total);
  });
  const [theme, setThemeState] = useState(getTheme);
  const [fontSize, setFontSizeState] = useState(getFontSize);
  const [lineHeight, setLineHeightState] = useState(getLineHeight);
  const [fontFamily, setFontFamilyState] = useState(getFontFamily);

  // ── UI State ─────────────────────────────────────────────────
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [ttsPlaying, setTtsPlaying] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [noteModal, setNoteModal] = useState(null); // { selection, range }
  const [toast, setToast] = useState(null);
  const [pageAnim, setPageAnim] = useState('');  // 'forward' | 'back'

  // ── Refs ──────────────────────────────────────────────────────
  const sessionStart = useRef(Date.now());
  const searchIndex = useRef(null);
  const contentRef = useRef(null);
  const touchStart = useRef(null);

  const page = pages[currentPage - 1];

  // ── Persist settings ──────────────────────────────────────────
  const setTheme = (t) => { setThemeState(t); saveTheme(t); document.documentElement.className = `theme-${t}`; };
  const setFontSize = (s) => { setFontSizeState(s); saveFontSize(s); };
  const setLineHeight = (h) => { setLineHeightState(h); saveLineHeight(h); };
  const setFontFamily = (f) => { setFontFamilyState(f); saveFontFamily(f); };

  // ── Navigation ─────────────────────────────────────────────────
  const goTo = useCallback((p, dir = 'forward') => {
    const next = Math.min(Math.max(1, p), total);
    if (next === currentPage) return;
    setPageAnim(dir);
    setTimeout(() => {
      setCurrentPage(next);
      saveProgress(next);
      tts.stop(); setTtsPlaying(false);
      setPageAnim('');
      contentRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }, 180);
  }, [currentPage, total]);

  const nextPage = () => goTo(currentPage + 1, 'forward');
  const prevPage = () => goTo(currentPage - 1, 'back');

  // ── Keyboard shortcuts ─────────────────────────────────────────
  useEffect(() => {
    const handler = (e) => {
      if (noteModal || e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); nextPage(); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); prevPage(); }
      if (e.key === 'Home') { e.preventDefault(); goTo(1); }
      if (e.key === 'End') { e.preventDefault(); goTo(total); }
      if (e.key === 'f' || e.key === 'F') setFocusMode(f => !f);
      if (e.key === 'Escape') { setSidebarOpen(false); setSearchOpen(false); setFocusMode(false); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [currentPage, noteModal, goTo, total]);

  // ── Touch / Swipe ─────────────────────────────────────────────
  const onTouchStart = (e) => { touchStart.current = e.touches[0].clientX; };
  const onTouchEnd = (e) => {
    if (!touchStart.current) return;
    const dx = touchStart.current - e.changedTouches[0].clientX;
    if (Math.abs(dx) > 60) dx > 0 ? nextPage() : prevPage();
    touchStart.current = null;
  };

  // ── Fullscreen ─────────────────────────────────────────────────
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
      setFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setFullscreen(false);
    }
  };

  // ── Bookmark ───────────────────────────────────────────────────
  const handleBookmark = () => {
    toggleBookmark(currentPage);
    showToast(isBookmarked(currentPage) ? 'Bookmark added' : 'Bookmark removed', 'success');
  };

  // ── TTS ────────────────────────────────────────────────────────
  const handleTts = () => {
    if (ttsPlaying) { tts.pause(); setTtsPlaying(false); return; }
    if (tts.isPaused()) { tts.resume(); setTtsPlaying(true); return; }
    tts.speak(page.content, { rate: 1, onEnd: () => setTtsPlaying(false) });
    setTtsPlaying(true);
  };

  // ── Text Selection → Note ──────────────────────────────────────
  const handleTextSelect = () => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.toString().trim().length < 3) return;
    setNoteModal({ selection: sel.toString().trim(), page: currentPage });
  };

  // ── Search Index ───────────────────────────────────────────────
  const getSearchIndex = () => {
    if (!searchIndex.current) searchIndex.current = buildIndex(pages);
    return searchIndex.current;
  };

  // ── Toast ──────────────────────────────────────────────────────
  const showToast = (msg, type = 'info') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2500);
  };

  // ── Reading stats on unmount ───────────────────────────────────
  useEffect(() => {
    return () => {
      const mins = Math.floor((Date.now() - sessionStart.current) / 60000);
      if (mins > 0) updateStats(1, mins);
    };
  }, []);

  // ── Print ──────────────────────────────────────────────────────
  const handlePrint = () => window.print();

  // ── Share ──────────────────────────────────────────────────────
  const handleShare = () => {
    const url = `${window.location.origin}${window.location.pathname}#/read?page=${currentPage}`;
    navigator.clipboard?.writeText(url).then(() => showToast('Link copied!', 'success'));
  };

  const readingEst = getReadingEstimate(currentPage, total);
  const pageEst = estimateMinutes(page.content);
  const bookmarked = isBookmarked(currentPage);
  const currentChapter = chapters.findIndex((ch, i) =>
    currentPage >= ch.startPage && (i === chapters.length - 1 || currentPage < chapters[i + 1].startPage)
  );

  return (
    <div className={`reader-root ${focusMode ? 'focus-mode' : ''}`}
      data-theme={theme}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}>

      {/* Top Bar */}
      {!focusMode && (
        <header className="reader-header">
          <div className="reader-header-left">
            <button className="btn-icon" onClick={() => navigate('/')} data-tooltip="Home" aria-label="Go home">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>
            </button>
            <button className="btn-icon" onClick={() => setSidebarOpen(o => !o)} data-tooltip="Contents" aria-label="Toggle sidebar">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="15" y2="12" /><line x1="3" y1="18" x2="18" y2="18" /></svg>
            </button>
          </div>

          <div className="reader-header-center">
            <span className="reader-book-title">{metadata.title}</span>
            {chapters[currentChapter] && (
              <span className="reader-chapter-name">{chapters[currentChapter].title}</span>
            )}
          </div>

          <div className="reader-header-right">
            <button className="btn-icon" onClick={() => setSearchOpen(o => !o)} data-tooltip="Search" aria-label="Search">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
            </button>
            <button className={`btn-icon ${bookmarked ? 'active' : ''}`} onClick={handleBookmark} data-tooltip="Bookmark" aria-label="Bookmark">
              <svg width="18" height="18" viewBox="0 0 24 24" fill={bookmarked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" /></svg>
            </button>
            <button className={`btn-icon ${ttsPlaying ? 'active' : ''}`} onClick={handleTts} data-tooltip="Read Aloud" aria-label="Text to speech">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><path d="M19.07 4.93a10 10 0 010 14.14" /><path d="M15.54 8.46a5 5 0 010 7.07" /></svg>
            </button>
          </div>
        </header>
      )}

      {/* Progress Bar */}
      {!focusMode && (
        <ProgressBar current={currentPage} total={total} />
      )}

      {/* Main Layout */}
      <div className="reader-body">
        {/* Sidebar */}
        <Sidebar
          open={sidebarOpen}
          chapters={chapters}
          currentPage={currentPage}
          onJump={(p) => { goTo(p); setSidebarOpen(false); }}
          onClose={() => setSidebarOpen(false)}
          showToast={showToast}
        />

        {/* Sidebar overlay (mobile) */}
        {sidebarOpen && <div className="backdrop reader-backdrop" onClick={() => setSidebarOpen(false)} />}

        {/* Search Panel */}
        {searchOpen && (
          <SearchPanel
            index={getSearchIndex()}
            onJump={(p) => { goTo(p); setSearchOpen(false); }}
            onClose={() => setSearchOpen(false)}
            query={searchQuery}
            onQueryChange={setSearchQuery}
          />
        )}

        {/* Page Content */}
        <main
          className={`reader-main ${pageAnim}`}
          ref={contentRef}
          onMouseUp={handleTextSelect}
        >
          <PageContent
            page={page}
            fontSize={fontSize}
            lineHeight={lineHeight}
            fontFamily={FONT_FAMILIES[fontFamily]}
            searchQuery={searchQuery}
          />

          {/* Page Navigation */}
          <div className="reader-nav">
            <button
              className="reader-nav-btn"
              onClick={prevPage}
              disabled={currentPage <= 1}
              aria-label="Previous page"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
              Previous
            </button>

            <div className="reader-page-info">
              <span className="reader-page-current">Page {currentPage}</span>
              <span className="reader-page-sep">of</span>
              <span className="reader-page-total">{total}</span>
              <span className="reader-page-time">· ~{pageEst} min read</span>
            </div>

            <button
              className="reader-nav-btn reader-nav-btn--next"
              onClick={nextPage}
              disabled={currentPage >= total}
              aria-label="Next page"
            >
              Next
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
            </button>
          </div>
        </main>
      </div>

      {/* Floating Controls */}
      {!focusMode && (
        <ReaderControls
          theme={theme} onThemeChange={setTheme}
          fontSize={fontSize} onFontSizeChange={setFontSize}
          lineHeight={lineHeight} onLineHeightChange={setLineHeight}
          fontFamily={fontFamily} onFontFamilyChange={setFontFamily}
          focusMode={focusMode} onFocusModeToggle={() => setFocusMode(f => !f)}
          fullscreen={fullscreen} onFullscreenToggle={toggleFullscreen}
          onShare={handleShare}
          onPrint={handlePrint}
          readingEst={readingEst}
        />
      )}

      {/* Focus mode exit hint */}
      {focusMode && (
        <button className="focus-exit-btn" onClick={() => setFocusMode(false)}>
          Press <kbd>F</kbd> or click to exit Focus Mode
        </button>
      )}

      {/* Note Modal */}
      {noteModal && (
        <NoteModal
          note={noteModal}
          onSave={() => { setNoteModal(null); showToast('Note saved!', 'success'); }}
          onClose={() => setNoteModal(null)}
        />
      )}

      {/* Toast */}
      {toast && (
        <div className="toast-container">
          <div className={`toast ${toast.type}`}>{toast.msg}</div>
        </div>
      )}
    </div>
  );
}

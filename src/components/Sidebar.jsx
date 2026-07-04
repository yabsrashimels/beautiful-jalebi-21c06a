import { useState } from 'react';
import { getNotes, deleteNote, removeBookmark, getBookmarks } from '../utils/storage';
import './Sidebar.css';

const TABS = ['Contents', 'Bookmarks', 'Notes'];

export default function Sidebar({ open, chapters, currentPage, onJump, onClose, showToast }) {
  const [tab, setTab] = useState(0);
  const [notes,     setNotes]     = useState(getNotes);
  const [bookmarks, setBookmarks] = useState(getBookmarks);

  const refresh = () => {
    setNotes(getNotes());
    setBookmarks(getBookmarks());
  };

  const handleDeleteNote = (id) => {
    deleteNote(id);
    refresh();
    showToast('Note deleted', 'info');
  };

  const handleRemoveBookmark = (page) => {
    removeBookmark(page);
    refresh();
    showToast('Bookmark removed', 'info');
  };

  return (
    <aside className={`sidebar ${open ? 'sidebar--open' : ''}`} aria-hidden={!open}>
      <div className="sidebar-header">
        <div className="sidebar-tabs">
          {TABS.map((t, i) => (
            <button
              key={t}
              className={`sidebar-tab ${tab === i ? 'active' : ''}`}
              onClick={() => { setTab(i); refresh(); }}
            >
              {t}
              {i === 1 && bookmarks.length > 0 && <span className="sidebar-tab-badge">{bookmarks.length}</span>}
              {i === 2 && notes.length > 0      && <span className="sidebar-tab-badge">{notes.length}</span>}
            </button>
          ))}
        </div>
        <button className="btn-icon sidebar-close" onClick={onClose} aria-label="Close sidebar">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <div className="sidebar-body">
        {/* Contents Tab */}
        {tab === 0 && (
          <ul className="sidebar-toc">
            {chapters.map((ch, i) => (
              <li key={i}>
                <button
                  className={`sidebar-toc-item ${currentPage >= ch.startPage && (i === chapters.length - 1 || currentPage < chapters[i + 1]?.startPage) ? 'active' : ''}`}
                  onClick={() => onJump(ch.startPage)}
                >
                  <span className="sidebar-toc-num">{i + 1}</span>
                  <span className="sidebar-toc-title">{ch.title}</span>
                  <span className="sidebar-toc-page">p.{ch.startPage}</span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {/* Bookmarks Tab */}
        {tab === 1 && (
          <div className="sidebar-list">
            {bookmarks.length === 0 ? (
              <div className="sidebar-empty">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"/></svg>
                <p>No bookmarks yet.<br/>Click the bookmark icon while reading.</p>
              </div>
            ) : bookmarks.map(pg => (
              <div key={pg} className="sidebar-bookmark-item">
                <button className="sidebar-bookmark-jump" onClick={() => onJump(pg)}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"/></svg>
                  Page {pg}
                </button>
                <button
                  className="btn-icon sidebar-delete"
                  onClick={() => handleRemoveBookmark(pg)}
                  aria-label="Remove bookmark"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Notes Tab */}
        {tab === 2 && (
          <div className="sidebar-list">
            {notes.length === 0 ? (
              <div className="sidebar-empty">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                <p>No notes yet.<br/>Select text while reading to add a note.</p>
              </div>
            ) : notes.map(note => (
              <div key={note.id} className="sidebar-note-item">
                <div className="sidebar-note-header">
                  <button className="sidebar-note-page" onClick={() => onJump(note.page)}>
                    Page {note.page}
                  </button>
                  <span className="sidebar-note-date">
                    {new Date(note.id).toLocaleDateString()}
                  </span>
                  <button
                    className="btn-icon sidebar-delete"
                    onClick={() => handleDeleteNote(note.id)}
                    aria-label="Delete note"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>
                  </button>
                </div>
                {note.selection && (
                  <blockquote className="sidebar-note-quote">"{note.selection}"</blockquote>
                )}
                <p className="sidebar-note-text">{note.noteText}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}

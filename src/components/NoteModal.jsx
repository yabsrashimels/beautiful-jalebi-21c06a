import { useState } from 'react';
import { addNote } from '../utils/storage';
import './NoteModal.css';

export default function NoteModal({ note, onSave, onClose }) {
  const [text, setText] = useState('');

  const handleSave = () => {
    if (!text.trim()) return;
    addNote({ page: note.page, selection: note.selection, noteText: text.trim() });
    onSave();
  };

  return (
    <>
      <div className="backdrop" onClick={onClose} />
      <div className="note-modal animate-scaleIn" role="dialog" aria-modal="true" aria-label="Add note">
        <div className="note-modal-header">
          <h3 className="note-modal-title">Add Note</h3>
          <button className="btn-icon" onClick={onClose} aria-label="Close">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <div className="note-modal-body">
          {note.selection && (
            <blockquote className="note-modal-quote">"{note.selection}"</blockquote>
          )}
          <label className="note-modal-label" htmlFor="note-text">Your note</label>
          <textarea
            id="note-text"
            className="note-modal-textarea"
            placeholder="Write your thoughts here…"
            value={text}
            onChange={e => setText(e.target.value)}
            rows={5}
            autoFocus
          />
        </div>

        <div className="note-modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={!text.trim()}>
            Save Note
          </button>
        </div>
      </div>
    </>
  );
}

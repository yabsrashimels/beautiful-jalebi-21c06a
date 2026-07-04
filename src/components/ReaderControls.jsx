import { useState } from 'react';
import './ReaderControls.css';

const THEMES = [
  { id: 'light', label: '☀️ Light' },
  { id: 'dark',  label: '🌙 Dark' },
  { id: 'sepia', label: '📜 Sepia' },
];

const FONTS = [
  { id: 'serif', label: 'Serif' },
  { id: 'sans',  label: 'Sans' },
  { id: 'mono',  label: 'Mono' },
];

const LINE_HEIGHTS = [1.4, 1.8, 2.2];

export default function ReaderControls({
  theme, onThemeChange,
  fontSize, onFontSizeChange,
  lineHeight, onLineHeightChange,
  fontFamily, onFontFamilyChange,
  focusMode, onFocusModeToggle,
  fullscreen, onFullscreenToggle,
  onShare, onPrint, readingEst,
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* FAB Toggle */}
      <button
        className={`controls-fab ${open ? 'controls-fab--open' : ''}`}
        onClick={() => setOpen(o => !o)}
        aria-label="Reader settings"
        data-tooltip={open ? 'Close settings' : 'Settings'}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="3"/>
          <path d="M19.07 4.93a10 10 0 010 14.14M4.93 4.93a10 10 0 000 14.14"/>
          <path d="M12 2v2M12 20v2M2 12h2M20 12h2"/>
        </svg>
      </button>

      {/* Panel */}
      {open && (
        <div className="controls-panel animate-scaleIn" role="dialog" aria-label="Reader settings">
          <div className="controls-panel-header">
            <span className="controls-panel-title">Reading Settings</span>
            <button className="btn-icon" onClick={() => setOpen(false)} aria-label="Close settings">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>

          {/* Theme */}
          <div className="controls-section">
            <label className="controls-label">Theme</label>
            <div className="controls-row">
              {THEMES.map(t => (
                <button
                  key={t.id}
                  className={`controls-option ${theme === t.id ? 'active' : ''}`}
                  onClick={() => onThemeChange(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Font Size */}
          <div className="controls-section">
            <label className="controls-label">Font Size — {fontSize}px</label>
            <div className="controls-row controls-row--slider">
              <button className="controls-adj" onClick={() => onFontSizeChange(Math.max(12, fontSize - 1))} aria-label="Decrease font size">A−</button>
              <input
                type="range" min={12} max={32} value={fontSize}
                onChange={e => onFontSizeChange(Number(e.target.value))}
                className="controls-slider"
                aria-label="Font size"
              />
              <button className="controls-adj" onClick={() => onFontSizeChange(Math.min(32, fontSize + 1))} aria-label="Increase font size">A+</button>
            </div>
          </div>

          {/* Line Height */}
          <div className="controls-section">
            <label className="controls-label">Line Spacing</label>
            <div className="controls-row">
              {LINE_HEIGHTS.map(h => (
                <button
                  key={h}
                  className={`controls-option ${lineHeight === h ? 'active' : ''}`}
                  onClick={() => onLineHeightChange(h)}
                  aria-label={`Line height ${h}`}
                >
                  {h === 1.4 ? 'Compact' : h === 1.8 ? 'Normal' : 'Relaxed'}
                </button>
              ))}
            </div>
          </div>

          {/* Font Family */}
          <div className="controls-section">
            <label className="controls-label">Font Style</label>
            <div className="controls-row">
              {FONTS.map(f => (
                <button
                  key={f.id}
                  className={`controls-option ${fontFamily === f.id ? 'active' : ''}`}
                  onClick={() => onFontFamilyChange(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="controls-divider" />

          {/* Actions */}
          <div className="controls-section">
            <label className="controls-label">Actions</label>
            <div className="controls-actions">
              <button className={`controls-action-btn ${focusMode ? 'active' : ''}`} onClick={onFocusModeToggle}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9V3h6M21 9V3h-6M3 15v6h6M21 15v6h-6"/></svg>
                Focus Mode
              </button>
              <button className={`controls-action-btn ${fullscreen ? 'active' : ''}`} onClick={onFullscreenToggle}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>
                Fullscreen
              </button>
              <button className="controls-action-btn" onClick={onShare}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
                Share
              </button>
              <button className="controls-action-btn" onClick={onPrint}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
                Print
              </button>
            </div>
          </div>

          {/* Reading estimate */}
          {readingEst && (
            <div className="controls-est">
              ⏳ ~{readingEst.formatted} remaining ({readingEst.pagesLeft} pages)
            </div>
          )}
        </div>
      )}
    </>
  );
}

import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { hasProgress, getProgress, getStats, clearProgress } from '../utils/storage';
import { formatTime } from '../utils/readingTime';
import bookData from '../data/book.json';
import './Home.css';

export default function Home() {
  const navigate = useNavigate();
  const [savedPage, setSavedPage] = useState(null);
  const [stats, setStats] = useState(null);
  const { metadata, chapters } = bookData;
  const progress = savedPage ? Math.round((savedPage / metadata.totalPages) * 100) : 0;

  useEffect(() => {
    if (hasProgress()) setSavedPage(getProgress());
    setStats(getStats());
  }, []);

  const startReading = () => {
    clearProgress();
    navigate('/read');
  };

  const continueReading = () => navigate('/read');

  return (
    <div className="home-page">
      {/* Hero Background */}
      <div className="home-bg" aria-hidden="true">
        <div className="home-bg-orb orb-1" />
        <div className="home-bg-orb orb-2" />
        <div className="home-bg-orb orb-3" />
      </div>

      <main className="home-container">
        {/* Book Card */}
        <div className="home-book-card animate-fadeIn">
          {/* Cover */}
          <div className="home-cover-wrap">
            <div className="home-cover">
              <div className="home-cover-inner">
                <div className="home-cover-spine" />
                <div className="home-cover-front">
                  <div className="home-cover-badge">ML</div>
                  <h2 className="home-cover-title">{metadata.title}</h2>
                  <p className="home-cover-author">{metadata.author}</p>
                  <div className="home-cover-year">{metadata.year}</div>
                </div>
              </div>
            </div>
            <div className="home-cover-shadow" aria-hidden="true" />
          </div>

          {/* Info */}
          <div className="home-info">
            <div className="home-meta-row">
              <span className="badge">{metadata.category}</span>
              <span className="home-publisher">{metadata.publisher} · {metadata.year}</span>
            </div>

            <h1 className="home-title">{metadata.title}</h1>
            <p className="home-author">by {metadata.author}</p>

            <p className="home-description">{metadata.description}</p>

            {/* Stats Row */}
            <div className="home-stats-row">
              <div className="home-stat">
                <span className="home-stat-value">{metadata.totalPages}</span>
                <span className="home-stat-label">Pages</span>
              </div>
              <div className="home-stat-divider" />
              <div className="home-stat">
                <span className="home-stat-value">{chapters.length}</span>
                <span className="home-stat-label">Chapters</span>
              </div>
              <div className="home-stat-divider" />
              <div className="home-stat">
                <span className="home-stat-value">
                  {formatTime(Math.ceil(metadata.totalPages * 400 / metadata.averageReadingSpeed))}
                </span>
                <span className="home-stat-label">Est. Read</span>
              </div>
              {stats && stats.streak > 0 && (
                <>
                  <div className="home-stat-divider" />
                  <div className="home-stat">
                    <span className="home-stat-value">🔥 {stats.streak}</span>
                    <span className="home-stat-label">Day Streak</span>
                  </div>
                </>
              )}
            </div>

            {/* Progress Bar */}
            {savedPage && (
              <div className="home-progress-section">
                <div className="home-progress-label">
                  <span>Your Progress</span>
                  <span>Page {savedPage} · {progress}%</span>
                </div>
                <div className="home-progress-track">
                  <div className="home-progress-fill" style={{ width: `${progress}%` }} />
                </div>
              </div>
            )}

            {/* Buttons */}
            <div className="home-actions">
              {savedPage ? (
                <>
                  <button className="btn btn-primary home-btn-continue" onClick={continueReading}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                    Continue Reading
                  </button>
                  <button className="btn btn-ghost home-btn-start" onClick={startReading}>
                    Start Over
                  </button>
                </>
              ) : (
                <button className="btn btn-primary home-btn-continue" onClick={startReading}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                  Start Reading
                </button>
              )}
            </div>

            {/* Reading Stats */}
            {stats && stats.totalMinutes > 0 && (
              <div className="home-reading-stats">
                <span>📚 {stats.pagesRead || 0} pages read</span>
                <span>⏱ {formatTime(stats.totalMinutes)} total reading time</span>
              </div>
            )}
          </div>
        </div>

        {/* Chapter Preview */}
        <div className="home-chapters animate-fadeIn" style={{ animationDelay: '0.2s' }}>
          <h2 className="home-chapters-title">Table of Contents</h2>
          <div className="home-chapters-list">
            {chapters.slice(0, 12).map((ch, i) => (
              <button
                key={i}
                className="home-chapter-item"
                onClick={() => navigate(`/read?page=${ch.startPage}`)}
              >
                <span className="home-chapter-num">{String(i + 1).padStart(2, '0')}</span>
                <span className="home-chapter-name">{ch.title}</span>
                <span className="home-chapter-page">p. {ch.startPage}</span>
              </button>
            ))}
            {chapters.length > 12 && (
              <div className="home-chapters-more">
                +{chapters.length - 12} more chapters in reader
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

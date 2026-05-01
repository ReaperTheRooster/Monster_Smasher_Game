import React, { useState, useEffect } from 'react';
import './EndingScreen.css';

export default function EndingScreen({ onRestart }) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 500);   // title fades in
    const t2 = setTimeout(() => setPhase(2), 2000);  // text appears
    const t3 = setTimeout(() => setPhase(3), 4000);  // credits / art
    const t4 = setTimeout(() => setPhase(4), 6500);  // play again button
    return () => [t1, t2, t3, t4].forEach(clearTimeout);
  }, []);

  return (
    <div className={`end-scene${phase >= 4 ? ' end-ready' : ''}`}>

      {/* ── Background ── */}
      <div className="end-bg" />

      {/* ── Title ── */}
      <div className={`end-title-wrap${phase >= 1 ? ' visible' : ''}`}>
        <p className="end-eyebrow">HELL HAS FALLEN</p>
        <h1 className="end-main">YOU WIN</h1>
        <p className="end-sub">The Dark Lord is no more.</p>
      </div>

      {/* ── Body text / story wrap ── */}
      <div className={`end-body${phase >= 2 ? ' visible' : ''}`}>
        {/* Add ending story text / art here later */}
        <p className="end-placeholder">[Ending scene content goes here]</p>
      </div>

      {/* ── Credits ── */}
      <div className={`end-credits${phase >= 3 ? ' visible' : ''}`}>
        {/* Add credits here later */}
        <p className="end-placeholder">[Credits go here]</p>
      </div>

      {/* ── Play Again button ── */}
      {phase >= 4 && (
        <button className="end-restart-btn" onClick={onRestart}>
          Play Again →
        </button>
      )}

    </div>
  );
}

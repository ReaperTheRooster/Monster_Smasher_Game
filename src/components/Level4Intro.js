import React, { useState, useEffect } from 'react';
import './Level4Intro.css';

export default function Level4Intro({ onComplete }) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 900);
    const t2 = setTimeout(() => setPhase(2), 1700);
    const t3 = setTimeout(() => setPhase(3), 4500);
    const t4 = setTimeout(onComplete, 5100);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
  }, [onComplete]);

  return (
    <div className={`l4i-scene${phase >= 3 ? ' l4i-fade' : ''}`}>

      {/* Night sky */}
      <div className="l4i-sky" />

      {/* Street lamp */}
      <div className="l4i-lamp">
        <div className="l4i-lamp-post" />
        <div className="l4i-lamp-arm" />
        <div className="l4i-lamp-head" />
        <div className="l4i-lamp-cone" />
      </div>

      {/* Bar building */}
      <div className="l4i-bar">
        <div className="l4i-sign">
          <span className="l4i-sign-text">Dancing Devil Dry Bloodtini Bar</span>
          <span className="l4i-sign-sub">MONSTERS · MONSTERS · MONSTERS</span>
        </div>
        <div className="l4i-window l4i-win-l" />
        <div className="l4i-window l4i-win-r" />
        <div className={`l4i-door${phase >= 1 ? ' open' : ''}`}>
          <div className="l4i-door-glow" />
          <div className="l4i-dp l4i-dp-l" />
          <div className="l4i-dp l4i-dp-r" />
        </div>
      </div>

      {/* Street */}
      <div className="l4i-street" />

      {/* Pole dancer walks out */}
      <div className={`l4i-dancer${phase >= 2 ? ' walk-out' : ''}`}>
        <div className="l4i-dh-horns" />
        <div className="l4i-dh-head">
          <div className="l4i-dh-eye l4i-dh-el" />
          <div className="l4i-dh-eye l4i-dh-er" />
          <div className="l4i-dh-mouth" />
        </div>
        <div className="l4i-dh-body" />
        <div className="l4i-dh-arm l4i-dh-al" />
        <div className="l4i-dh-arm l4i-dh-ar" />
        <div className="l4i-dh-leg l4i-dh-ll" />
        <div className="l4i-dh-leg l4i-dh-lr" />
        <div className="l4i-dh-shoe l4i-dh-sl" />
        <div className="l4i-dh-shoe l4i-dh-sr" />
      </div>

      {/* Level title card */}
      <div className={`l4i-title-card${phase >= 2 ? ' visible' : ''}`}>
        <p className="l4i-tc-eyebrow">LEVEL 4</p>
        <h2 className="l4i-tc-title">Lock &amp; Load</h2>
        <p className="l4i-tc-hint">↑↓←→ Move &nbsp;·&nbsp; Aim with ← → &nbsp;·&nbsp; Space = Fire</p>
      </div>

    </div>
  );
}

import React, { useState, useEffect } from 'react';
import './EndingScreen.css';
import { startBgMusic, stopBgMusic } from '../bgMusic';

export default function EndingScreen({ onRestart }) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    startBgMusic('endscene');
    const timers = [
      setTimeout(() => setPhase(1), 400),   // player walks in
      setTimeout(() => setPhase(2), 2300),  // player sits
      setTimeout(() => setPhase(3), 3700),  // transformation flash
      setTimeout(() => setPhase(4), 4900),  // dark lord revealed
      setTimeout(() => setPhase(5), 5900),  // text + laugh
      setTimeout(() => setPhase(6), 8200),  // play again button
    ];
    return () => { timers.forEach(clearTimeout); stopBgMusic(); };
  }, []);

  return (
    <div className="end-scene">

      {/* ── Hell Background ── */}
      <div className="end-bg">
        <div className="end-hell-glow" />
        <div className="end-ember end-em1" />
        <div className="end-ember end-em2" />
        <div className="end-ember end-em3" />
        <div className="end-ember end-em4" />
        <div className="end-ember end-em5" />
        <div className="end-ember end-em6" />
        <div className="end-ember end-em7" />
        <div className="end-rock end-rock-l" />
        <div className="end-rock end-rock-r" />
        <div className="end-rock end-rock-ml" />
        <div className="end-rock end-rock-mr" />
        <div className="end-fire-row">
          <div className="end-flame end-fl1" />
          <div className="end-flame end-fl2" />
          <div className="end-flame end-fl3" />
          <div className="end-flame end-fl4" />
          <div className="end-flame end-fl5" />
          <div className="end-flame end-fl6" />
          <div className="end-flame end-fl7" />
          <div className="end-flame end-fl8" />
        </div>
      </div>

      {/* ── Throne Back (behind character, z-index 3) ── */}
      <div className="end-throne-back-wrap">
        <div className="end-throne-back">
          <div className="end-tspike end-tsp1" />
          <div className="end-tspike end-tsp2" />
          <div className="end-tspike end-tsp3" />
          <div className="end-tspike end-tsp4" />
          <div className="end-tspike end-tsp5" />
          <div className="end-throne-gem end-tgem-l" />
          <div className="end-throne-gem end-tgem-r" />
          <div className="end-throne-gem end-tgem-c" />
        </div>
      </div>

      {/* ── Walking Player (phases 1–3, hidden by flash) ── */}
      {phase >= 1 && phase < 4 && (
        <div className={`end-player${phase >= 2 ? ' end-player-sit' : ' end-player-walk'}`}>
          <div className="end-pm-head">
            <div className="end-pm-brow end-pm-brow-l" />
            <div className="end-pm-brow end-pm-brow-r" />
            <div className="end-pm-eye end-pm-eye-l"><div className="end-pm-pupil" /></div>
            <div className="end-pm-eye end-pm-eye-r"><div className="end-pm-pupil" /></div>
            <div className="end-pm-mouth" />
          </div>
          <div className="end-pm-body-row">
            <div className="end-pm-arm end-pm-arm-l" />
            <div className="end-pm-torso" />
            <div className="end-pm-arm end-pm-arm-r" />
          </div>
          <div className="end-pm-tail" />
        </div>
      )}

      {/* ── Throne Front (over character, z-index 5 — creates sitting depth) ── */}
      <div className="end-throne-front-wrap">
        <div className="end-throne-seat-row">
          <div className="end-throne-arm end-ta-l" />
          <div className="end-throne-seat" />
          <div className="end-throne-arm end-ta-r" />
        </div>
        <div className="end-throne-base" />
      </div>

      {/* ── Transformation Flash (phase 3) ── */}
      {phase === 3 && (
        <div className="end-transform-flash" />
      )}

      {/* ── Giant Green Dark Lord (phase 4+) ── */}
      {phase >= 4 && (
        <div className="end-dark-lord-outer">
          <div className={`end-dark-lord${phase >= 5 ? ' laughing' : ''}`}>
            {/* Horns */}
            <div className="end-dl-horn end-dl-horn-l" />
            <div className="end-dl-horn end-dl-horn-r" />
            {/* Head */}
            <div className="end-dl-head">
              <div className="end-dl-brow end-dl-brow-l" />
              <div className="end-dl-brow end-dl-brow-r" />
              <div className="end-dl-eye end-dl-eye-l"><div className="end-dl-pupil" /></div>
              <div className="end-dl-eye end-dl-eye-r"><div className="end-dl-pupil" /></div>
              <div className="end-dl-nos end-dl-nos-l" />
              <div className="end-dl-nos end-dl-nos-r" />
              <div className={`end-dl-mouth${phase >= 5 ? ' open' : ''}`}>
                <div className="end-dl-fang end-dl-fang-l" />
                <div className="end-dl-fang end-dl-fang-c" />
                <div className="end-dl-fang end-dl-fang-r" />
              </div>
            </div>
            {/* Body */}
            <div className="end-dl-body">
              <div className="end-dl-arm end-dl-arm-l" />
              <div className="end-dl-torso">
                <div className="end-dl-scale end-dls1" />
                <div className="end-dl-scale end-dls2" />
                <div className="end-dl-scale end-dls3" />
              </div>
              <div className="end-dl-arm end-dl-arm-r" />
            </div>
            {/* Legs */}
            <div className="end-dl-legs">
              <div className="end-dl-leg end-dl-leg-l" />
              <div className="end-dl-leg end-dl-leg-r" />
            </div>
          </div>
        </div>
      )}

      {/* ── "I'M THE DARK LORD NOW" ── */}
      {phase >= 5 && (
        <div className="end-proclamation">
          I'M THE DARK LORD NOW
        </div>
      )}

      {/* ── Play Again ── */}
      {phase >= 6 && (
        <button className="end-restart-btn" onClick={() => { stopBgMusic(); onRestart(); }}>
          Play Again →
        </button>
      )}

    </div>
  );
}

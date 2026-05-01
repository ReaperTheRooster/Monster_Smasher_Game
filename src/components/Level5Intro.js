import React, { useState, useEffect } from 'react';
import './Level5Intro.css';

export default function Level5Intro({ onComplete }) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 600);   // monster walks in
    const t2 = setTimeout(() => setPhase(2), 2100);  // arrives, speech bubble
    const t3 = setTimeout(() => setPhase(3), 3100);  // raises huge hammer
    const t4 = setTimeout(() => setPhase(4), 3900);  // SLAM + floor cracks
    const t5 = setTimeout(() => setPhase(5), 4700);  // hole opens, monster falls
    const t6 = setTimeout(() => setPhase(6), 5500);  // title card
    const t7 = setTimeout(() => setPhase(7), 7000);  // fade out
    const t8 = setTimeout(onComplete, 7600);
    return () => [t1,t2,t3,t4,t5,t6,t7,t8].forEach(clearTimeout);
  }, [onComplete]);

  const monsterCls = [
    'l5i-monster',
    phase === 0              ? 'offscreen'  : '',
    phase === 1              ? 'walking'    : '',
    phase >= 2 && phase < 5  ? 'arrived'    : '',
    phase >= 3 && phase < 5  ? 'hammer-up'  : '',
    phase >= 5               ? 'falling'    : '',
  ].filter(Boolean).join(' ');

  return (
    <div className={`l5i-scene${phase >= 7 ? ' l5i-fade' : ''}${phase === 4 ? ' l5i-shake' : ''}`}>

      {/* ── Hell background ── */}
      <div className="l5i-bg" />
      <div className="l5i-lava-glow" />

      {/* ── Background fire pillars ── */}
      <div className="l5i-fire l5i-fa" />
      <div className="l5i-fire l5i-fb" />
      <div className="l5i-fire l5i-fc" />
      <div className="l5i-fire l5i-fd" />
      <div className="l5i-fire l5i-fe" />

      {/* ── Rocky brimstone terrain ── */}
      <div className="l5i-rocks l5i-rocks-l" />
      <div className="l5i-rocks l5i-rocks-r" />

      {/* ── Ground with crack / hole ── */}
      <div className={`l5i-ground${phase >= 4 ? ' cracked' : ''}${phase >= 5 ? ' broken' : ''}`}>
        <div className="l5i-crack l5i-ck-a" />
        <div className="l5i-crack l5i-ck-b" />
        <div className="l5i-crack l5i-ck-c" />
        <div className="l5i-crack l5i-ck-d" />
        <div className="l5i-hole" />
      </div>

      {/* ── Impact dust burst ── */}
      <div className={`l5i-dust${phase >= 4 ? ' active' : ''}`} />

      {/* ── Green Monster ── */}
      <div className={monsterCls}>

        {/* Big hammer (travels with monster) */}
        <div className={`l5i-hammer${phase >= 3 ? ' raised' : ''}${phase >= 4 ? ' slammed' : ''}`}>
          <div className="l5i-hh" />
          <div className="l5i-hn" />
        </div>

        {/* Head */}
        <div className="l5i-mh">
          <div className="l5i-m-eye l5i-m-el"><div className="l5i-m-pu" /></div>
          <div className="l5i-m-eye l5i-m-er"><div className="l5i-m-pu" /></div>
          <div className="l5i-m-brow l5i-m-bl" />
          <div className="l5i-m-brow l5i-m-br" />
          <div className={`l5i-m-mouth${phase >= 3 ? ' open' : ''}`}>
            <div className="l5i-m-fang l5i-m-fl" />
            <div className="l5i-m-fang l5i-m-fr" />
          </div>
          <div className="l5i-m-ns l5i-m-nsl" />
          <div className="l5i-m-ns l5i-m-nsr" />
        </div>

        {/* Body */}
        <div className="l5i-mb-wrap">
          <div className="l5i-m-arm l5i-m-al" />
          <div className="l5i-m-torso">
            <div className="l5i-m-sc l5i-sc1" />
            <div className="l5i-m-sc l5i-sc2" />
            <div className="l5i-m-sc l5i-sc3" />
          </div>
          <div className="l5i-m-arm l5i-m-ar" />
        </div>

        <div className="l5i-m-tail" />

        {/* Legs */}
        <div className="l5i-m-legs">
          <div className="l5i-m-leg l5i-m-ll" />
          <div className="l5i-m-leg l5i-m-lr" />
        </div>

      </div>

      {/* ── Speech bubble ── */}
      <div className={`l5i-bubble${phase >= 2 && phase < 4 ? ' visible' : ''}`}>
        Time to Smash!
      </div>

      {/* ── Level title card ── */}
      <div className={`l5i-title-card${phase >= 6 ? ' visible' : ''}`}>
        <p className="l5i-tc-eyebrow">LEVEL 5</p>
        <h2 className="l5i-tc-title">Descent Into Hell</h2>
        <p className="l5i-tc-hint">↑↓←→ Move &nbsp;·&nbsp; Space = Smash</p>
      </div>

    </div>
  );
}

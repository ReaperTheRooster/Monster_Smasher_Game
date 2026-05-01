import React, { useState, useEffect } from 'react';
import './Level6Intro.css';

export default function Level6Intro({ onComplete }) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 500);   // boat sails in
    const t2 = setTimeout(() => setPhase(2), 2000);  // speeds up
    const t3 = setTimeout(() => setPhase(3), 3200);  // CRASH + shake
    const t4 = setTimeout(() => setPhase(4), 3800);  // doors blow open
    const t5 = setTimeout(() => setPhase(5), 4900);  // title card
    const t6 = setTimeout(() => setPhase(6), 6400);  // fade out
    const t7 = setTimeout(onComplete, 7200);
    return () => [t1,t2,t3,t4,t5,t6,t7].forEach(clearTimeout);
  }, [onComplete]);

  const vesselCls = [
    'l6i-vessel',
    phase === 0              ? 'offscreen' : '',
    phase >= 1 && phase < 2 ? 'sailing'   : '',
    phase >= 2 && phase < 3 ? 'speeding'  : '',
    phase >= 3               ? 'smashed'  : '',
  ].filter(Boolean).join(' ');

  return (
    <div className={`l6i-scene${phase >= 6 ? ' l6i-fade' : ''}${phase === 3 ? ' l6i-shake' : ''}`}>

      {/* ── Sky background ── */}
      <div className="l6i-bg" />
      <div className="l6i-lava-glow" />

      {/* ── Background fire pillars ── */}
      <div className="l6i-fire l6i-fa" />
      <div className="l6i-fire l6i-fb" />
      <div className="l6i-fire l6i-fc" />
      <div className="l6i-fire l6i-fd" />
      <div className="l6i-fire l6i-fe" />

      {/* ── Distant jagged spires ── */}
      <div className="l6i-spires l6i-spires-l" />
      <div className="l6i-spires l6i-spires-r" />

      {/* ── Gates of Hell ── */}
      <div className="l6i-gate-wrap">
        <div className="l6i-gate-arch" />
        <div className="l6i-gate-side l6i-gs-l" />
        <div className="l6i-gate-side l6i-gs-r" />
        <div className={`l6i-hell-glow${phase >= 4 ? ' burst' : ''}`} />
        <div className={`l6i-door l6i-door-l${phase >= 4 ? ' open' : ''}`}>
          <div className="l6i-dp l6i-dp-t" />
          <div className="l6i-dp l6i-dp-b" />
          <div className="l6i-drv l6i-drv-1" /><div className="l6i-drv l6i-drv-2" />
          <div className="l6i-drv l6i-drv-3" /><div className="l6i-drv l6i-drv-4" />
          <div className="l6i-dring" />
        </div>
        <div className={`l6i-door l6i-door-r${phase >= 4 ? ' open' : ''}`}>
          <div className="l6i-dp l6i-dp-t" />
          <div className="l6i-dp l6i-dp-b" />
          <div className="l6i-drv l6i-drv-1" /><div className="l6i-drv l6i-drv-2" />
          <div className="l6i-drv l6i-drv-3" /><div className="l6i-drv l6i-drv-4" />
          <div className="l6i-dring" />
        </div>
        {phase >= 3 && <div className={`l6i-impact${phase >= 4 ? ' faded' : ''}`} />}
      </div>

      {/* ── Lava river ── */}
      <div className="l6i-river">
        <div className="l6i-river-flow" />
        <div className="l6i-rwave l6i-rw1" />
        <div className="l6i-rwave l6i-rw2" />
        <div className="l6i-rwave l6i-rw3" />
      </div>
      <div className="l6i-bank l6i-bank-top" />
      <div className="l6i-bank l6i-bank-bot" />

      {/* ── Boat + Monster ── */}
      <div className={vesselCls}>
        {phase >= 2 && phase < 3 && (
          <>
            <div className="l6i-sl l6i-sl1" />
            <div className="l6i-sl l6i-sl2" />
            <div className="l6i-sl l6i-sl3" />
            <div className="l6i-sl l6i-sl4" />
          </>
        )}
        {/* Monster */}
        <div className={`l6i-monster${phase >= 2 ? ' hyped' : ''}`}>
          <div className="l6i-mh">
            <div className="l6i-mhorn l6i-mhorn-l" />
            <div className="l6i-mhorn l6i-mhorn-r" />
            <div className="l6i-mbrow l6i-mbrow-l" />
            <div className="l6i-mbrow l6i-mbrow-r" />
            <div className="l6i-meye l6i-meye-l"><div className="l6i-mpup" /></div>
            <div className="l6i-meye l6i-meye-r"><div className="l6i-mpup" /></div>
            <div className="l6i-mnos l6i-mnos-l" />
            <div className="l6i-mnos l6i-mnos-r" />
            <div className={`l6i-mmou${phase >= 2 ? ' open' : ''}`}>
              <div className="l6i-mfang l6i-mfang-l" />
              <div className="l6i-mfang l6i-mfang-r" />
            </div>
          </div>
          <div className="l6i-mbwrap">
            <div className={`l6i-marm l6i-marm-l${phase >= 2 ? ' raised' : ''}`} />
            <div className="l6i-mtor">
              <div className="l6i-msc l6i-msc1" />
              <div className="l6i-msc l6i-msc2" />
              <div className="l6i-msc l6i-msc3" />
            </div>
            <div className={`l6i-marm l6i-marm-r${phase >= 2 ? ' raised' : ''}`} />
          </div>
          <div className="l6i-mtail" />
          <div className="l6i-mlegs">
            <div className="l6i-mleg l6i-mleg-l" />
            <div className="l6i-mleg l6i-mleg-r" />
          </div>
        </div>
        {/* Boat hull */}
        <div className="l6i-boat">
          <div className="l6i-boat-body" />
          <div className="l6i-boat-prow" />
          <div className="l6i-boat-stern" />
          <div className="l6i-boat-rail" />
          <div className="l6i-boat-plank l6i-bp1" />
          <div className="l6i-boat-plank l6i-bp2" />
          <div className="l6i-boat-plank l6i-bp3" />
          <div className="l6i-wake" />
        </div>
      </div>

      {/* ── Title card ── */}
      <div className={`l6i-title-card${phase >= 5 ? ' visible' : ''}`}>
        <p className="l6i-tc-eye">FINAL LEVEL</p>
        <h2 className="l6i-tc-main">Face the<br />Dark Lord</h2>
        <p className="l6i-tc-hint">↑↓←→ Move &nbsp;·&nbsp; Space = Smash</p>
      </div>

    </div>
  );
}

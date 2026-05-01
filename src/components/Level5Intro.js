import React, { useState, useEffect } from 'react';
import './Level5Intro.css';

// TODO: design the intro cutscene scene (location, characters, dialogue)
// Pattern: phase 0 = initial, phase 1 = action, phase 2 = title card, phase 3 = fade out
// See Level4Intro.js for reference

export default function Level5Intro({ onComplete }) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 900);
    const t2 = setTimeout(() => setPhase(2), 1800);
    const t3 = setTimeout(() => setPhase(3), 4600);
    const t4 = setTimeout(onComplete, 5200);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
  }, [onComplete]);

  return (
    <div className={`l5i-scene${phase >= 3 ? ' l5i-fade' : ''}`}>

      {/* TODO: background / environment elements */}

      {/* TODO: animated character or event */}

      {/* Level title card */}
      <div className={`l5i-title-card${phase >= 2 ? ' visible' : ''}`}>
        <p className="l5i-tc-eyebrow">LEVEL 5</p>
        <h2 className="l5i-tc-title">TODO: Level Name</h2>
        <p className="l5i-tc-hint">↑↓←→ Move &nbsp;·&nbsp; Space = TODO</p>
      </div>

    </div>
  );
}

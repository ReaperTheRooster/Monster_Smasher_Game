import React, { useState, useEffect, useRef } from 'react';
import './GameScreen.css';
import { startBgMusic, stopBgMusic } from '../bgMusic';
import { sfxSmash, sfxKill, sfxCombo, sfxPlayerHurt, sfxLevelClear } from '../sfx';
import { useGamepad } from '../hooks/useGamepad';

const MONSTER_TYPES = [
  { type: 'blob',    w: 55,  h: 55,  pts:  50 },
  { type: 'spiky',   w: 75,  h: 75,  pts: 100 },
  { type: 'horned',  w: 88,  h: 96,  pts: 150 },
  { type: 'wiggly',  w: 120, h: 73,  pts: 200 },
  { type: 'cyclops', w: 130, h: 146, pts: 300 },
];

const COLORS = ['#ff3344', '#3399ff', '#ffdd00', '#cc44ff', '#ff8800'];
const SCREAMS = ['KILL YOU!', 'AAARGH!', 'RAWWWR!', "I'LL EAT YOU!", 'HELP ME!', 'RUN!', 'NOOOO!', '...MAMA?'];

const GOAL = 20;
let eid = 0;

function makeEnemy() {
  const mt = MONSTER_TYPES[Math.floor(Math.random() * MONSTER_TYPES.length)];
  const color = COLORS[Math.floor(Math.random() * COLORS.length)];
  const side = Math.floor(Math.random() * 4);
  let x, y;
  if (side === 0)      { x = 10 + Math.random() * 80; y = 8; }
  else if (side === 1) { x = 88; y = 15 + Math.random() * 60; }
  else if (side === 2) { x = 10 + Math.random() * 80; y = 80; }
  else                 { x = 8;  y = 15 + Math.random() * 60; }
  const angle = Math.random() * Math.PI * 2;
  const spd   = 0.025 + Math.random() * 0.035;
  return { id: ++eid, ...mt, color, x, y, vx: Math.cos(angle) * spd, vy: Math.sin(angle) * spd,
    scream:    SCREAMS[Math.floor(Math.random() * SCREAMS.length)],
    hasTail:    Math.random() < 0.35,
    hasMohawk:  Math.random() < 0.35,
    hasBigArms: Math.random() < 0.28,
  };
}

export default function GameScreen({ onBack, onLevelComplete }) {
  const [score,      setScore]      = useState(0);
  const [killCount,  setKillCount]  = useState(0);
  const [lives,      setLives]      = useState(3);
  const [hitFlash,   setHitFlash]   = useState(false);
  const [isInvul,    setIsInvul]    = useState(false);
  const [enemies,    setEnemies]    = useState(() => Array.from({ length: 6 }, makeEnemy));
  const [splashes,   setSplashes]   = useState([]);
  const [bloods,     setBloods]     = useState([]);
  const [bloodFlash, setBloodFlash] = useState(false);
  const [showIntro,  setShowIntro]  = useState(true);
  const [isAttacking,setIsAttacking]= useState(false);
  const [levelClear, setLevelClear] = useState(false);
  const [playerPos,  setPlayerPos]  = useState({ x: 50, y: 55 });
  const [comboText,  setComboText]  = useState(null);
  const [screenShake,setScreenShake]= useState(false);
  const [bloodPools, setBloodPools] = useState([]);

  const handleBack = () => { stopBgMusic(); onBack(); };

  const playerRef      = useRef({ x: 50, y: 55 });
  const enemiesRef     = useRef(enemies);
  const keysRef        = useRef({});
  useGamepad(keysRef);
  const cooldownRef    = useRef(false);
  const rafRef         = useRef(null);
  const killRef        = useRef(0);
  const livesRef       = useRef(3);
  const attackerIdxRef = useRef(0);
  const enemyAttackRef = useRef(null);
  const invulRef       = useRef(false);
  const levelClearRef  = useRef(false);

  // keep refs in sync with state
  useEffect(() => { enemiesRef.current = enemies; }, [enemies]);

  // intro timer — start music when countdown ends
  useEffect(() => {
    const t = setTimeout(() => {
      setShowIntro(false);
      startBgMusic('level1');
    }, 2800);
    return () => clearTimeout(t);
  }, []);

  // spawn timer
  useEffect(() => {
    if (showIntro) return;
    const t = setInterval(() => {
      setEnemies(prev => prev.length >= 14 ? prev : [...prev, makeEnemy()]);
    }, 1400);
    return () => clearInterval(t);
  }, [showIntro]);

  // enemy attack — one enemy charges the player every 2.5s
  useEffect(() => {
    if (showIntro) return;
    const scheduleAttack = () => {
      enemyAttackRef.current = setTimeout(() => {
        const alive = enemiesRef.current;
        if (alive.length === 0 || livesRef.current <= 0 || levelClearRef.current) { scheduleAttack(); return; }
        // pick the attacker in round-robin order
        const idx = attackerIdxRef.current % alive.length;
        attackerIdxRef.current += 1;
        const attacker = alive[idx];
        const { x: px, y: py } = playerRef.current;
        const dx = attacker.x - px, dy = attacker.y - py;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 16 && !invulRef.current) {
          const newLives = Math.max(0, livesRef.current - 1);
          livesRef.current = newLives;
          setLives(newLives);
          sfxPlayerHurt();
          invulRef.current = true;
          setIsInvul(true);
          setHitFlash(true);
          setTimeout(() => setHitFlash(false), 380);
          setTimeout(() => { invulRef.current = false; setIsInvul(false); }, 1200);
        }
        scheduleAttack();
      }, 2500);
    };
    scheduleAttack();
    return () => clearTimeout(enemyAttackRef.current);
  }, [showIntro]);

  // game loop — moves player and drifts enemies every frame
  useEffect(() => {
    if (showIntro) return;
    const tick = () => {
      const k = keysRef.current;
      let { x, y } = playerRef.current;
      if (k['ArrowLeft'])  x = Math.max(4,  x - 0.72);
      if (k['ArrowRight']) x = Math.min(92, x + 0.72);
      if (k['ArrowUp'])    y = Math.max(8,  y - 0.72);
      if (k['ArrowDown'])  y = Math.min(82, y + 0.72);
      playerRef.current = { x, y };
      setPlayerPos({ x, y });

      setEnemies(prev => prev.map(e => {
        let nx = e.x + e.vx, ny = e.y + e.vy;
        let nvx = e.vx, nvy = e.vy;
        if (nx < 5 || nx > 92) { nvx = -nvx; nx = Math.max(5, Math.min(92, nx)); }
        if (ny < 8 || ny > 82) { nvy = -nvy; ny = Math.max(8, Math.min(82, ny)); }
        return { ...e, x: nx, y: ny, vx: nvx, vy: nvy };
      }));

      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [showIntro]);

  // keyboard — movement + spacebar smash
  useEffect(() => {
    const down = (e) => {
      keysRef.current[e.code] = true;
      if (e.code.startsWith('Arrow')) e.preventDefault();

      if (e.code === 'Space') {
        e.preventDefault();
        if (cooldownRef.current || showIntro) return;
        cooldownRef.current = true;
        setIsAttacking(true);
        sfxSmash();

        // collision check at mid-spin (~300ms in)
        setTimeout(() => {
          const { x: px, y: py } = playerRef.current;
          const hits = [];
          const survivors = [];
          for (const en of enemiesRef.current) {
            const dx = en.x - px, dy = en.y - py;
            Math.sqrt(dx * dx + dy * dy) < 26 ? hits.push(en) : survivors.push(en);
          }
          if (hits.length > 0) {
            hits.forEach(() => sfxKill());
            const combo = hits.length >= 4 ? 4 : hits.length >= 2 ? hits.length : 1;
            const gained = hits.reduce((s, en) => s + en.pts, 0) * combo;
            setScore(s => s + gained);
            if (hits.length >= 2) {
              sfxCombo();
              setComboText(`COMBO x${hits.length}!`);
              setTimeout(() => setComboText(null), 1500);
            }
            setScreenShake(true);
            setTimeout(() => setScreenShake(false), 420);

            const newPools = hits.map(en => ({
              id: Date.now() + en.id + 99999,
              x: en.x, y: Math.min(en.y + 5, 80),
              size: Math.round(en.w * 1.9 + Math.random() * en.w),
            }));
            setBloodPools(p => [...p, ...newPools]);
            setTimeout(() => setBloodPools(p => p.filter(pool => !newPools.find(n => n.id === pool.id))), 9000);

            const newK = killRef.current + hits.length;
            killRef.current = newK;
            setKillCount(newK);
            if (newK >= GOAL) { sfxLevelClear(); levelClearRef.current = true; setTimeout(() => setLevelClear(true), 400); }

            const pops = hits.map(en => ({ id: Date.now() + en.id, x: en.x, y: en.y, pts: en.pts * combo }));
            setSplashes(sp => [...sp, ...pops]);
            setTimeout(() => setSplashes(sp => sp.filter(s => !pops.find(p => p.id === s.id))), 900);

            // green blood splatter — massive coverage
            setBloodFlash(true);
            setTimeout(() => setBloodFlash(false), 280);

            const newBloods = hits.flatMap(en => {
              const base = Date.now() + en.id * 100;
              const blobs = [];
              const spreads = [
                [0,   0,   4.5], [1,  -28,  -22, 3.2], [2,   26,  -18, 3.0],
                [3,  -18,   28, 2.8], [4,   20,   24, 2.6], [5,  -32,    6, 2.4],
                [6,   30,    8, 2.2], [7,    4,  -34, 2.0], [8,   -8,   32, 1.8],
                [9,  -22,  -30, 1.6], [10,  24,  -28, 1.5], [11, -36,   18, 1.4],
                [12,  34,   20, 1.3], [13,  -6,   38, 1.2], [14,  12,  -38, 1.1],
              ];
              for (const [i, ox = 0, oy = 0, mult = 1] of spreads) {
                blobs.push({
                  id: base + i,
                  x: en.x + ox * (0.6 + Math.random() * 0.8),
                  y: en.y + oy * (0.6 + Math.random() * 0.8),
                  size: Math.round(en.w * mult * (0.8 + Math.random() * 0.5)),
                });
              }
              return blobs;
            });
            setBloods(b => [...b, ...newBloods]);
            setTimeout(() => setBloods(b => b.filter(bl => !newBloods.find(n => n.id === bl.id))), 2000);

            setEnemies(survivors);
            enemiesRef.current = survivors;
          }
        }, 300);

        setTimeout(() => {
          setIsAttacking(false);
          cooldownRef.current = false;
        }, 500);
      }
    };
    const up = (e) => { keysRef.current[e.code] = false; };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup',   up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup',   up);
    };
  }, [showIntro]);

  return (
    <div className={`game-container${screenShake ? ' shaking' : ''}`}>

      {/* ── HUD ── */}
      <div className="hud">
        <div className="hud-section">
          <span className="hud-label">SCORE</span>
          <span className="hud-value">{String(score).padStart(6, '0')}</span>
        </div>
        <div className="hud-center">
          <span className="level-name">LEVEL 1</span>
          <span className="level-sub">The Haunted Harbor</span>
        </div>
        <div className="hud-section hud-right">
          <span className="hud-label">LIVES</span>
          <span className="hud-value lives-row">
            {Array.from({ length: lives }).map((_, i) => <span key={i} className="life-icon">❤️</span>)}
            {Array.from({ length: Math.max(0, 3 - lives) }).map((_, i) => <span key={'e'+i} className="life-icon" style={{opacity:0.2}}>🖤</span>)}
          </span>
          <span className="hud-label" style={{marginTop:4}}>{killCount}/{GOAL} SMASHED</span>
        </div>
      </div>

      {/* ── Game World ── */}
      <div className="game-world">

        <div className="game-sky">
          <div className="sky-moon" />
          <div className="cloud cloud-a" />
          <div className="cloud cloud-b" />
          <div className="cloud cloud-c" />
        </div>

        <div className="city-row">
          <div className="bldg bldg-1"><div className="bldg-windows"><span /><span /><span /></div></div>
          <div className="bldg bldg-2"><div className="bldg-windows"><span className="on" /><span /></div></div>
          <div className="bldg bldg-3"><div className="bldg-windows"><span /><span className="on" /><span /></div></div>
          <div className="bldg bldg-4"><div className="bldg-windows"><span className="on" /><span className="on" /><span /></div></div>
          <div className="bldg bldg-5"><div className="bldg-windows"><span /><span className="on" /></div></div>
          <div className="bldg bldg-6"><div className="bldg-windows"><span className="on" /><span /></div></div>
        </div>

        <div className="dock">
          <div className="dock-plank" />
          <div className="dock-post dp1" />
          <div className="dock-post dp2" />
          <div className="dock-post dp3" />
        </div>

        <div className="water-zone">
          <div className="wave wave-1" />
          <div className="wave wave-2" />
          <div className="wave wave-3" />
        </div>

        {/* ── Persistent blood pools on the floor ── */}
        {bloodPools.map(p => (
          <div key={p.id} className="blood-pool"
            style={{ left:`${p.x}%`, top:`${p.y}%`, width:p.size, height:Math.round(p.size * 0.42) }}
          />
        ))}

        {/* ── Enemy monsters ── */}
        {enemies.map(e => (
          <div
            key={e.id}
            style={{
              position: 'absolute', left: 0, top: 0,
              width: e.w, height: e.h,
              transform: `translate(calc(${e.x}vw - ${e.w/2}px), calc(${e.y}vh - ${e.h/2}px))`,
              willChange: 'transform',
            }}
          >
            <div
              className={`enemy enemy-${e.type}`}
              style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', '--mc': e.color }}
            >
            <div className="scream-bubble">{e.scream}</div>
            {e.hasTail    && <div className="enemy-tail" />}
            {e.hasMohawk  && <div className="enemy-mohawk" />}
            {e.hasBigArms && (
              <>
                <div className="enemy-big-arm enemy-big-arm-l"><div className="e-tattoo" /></div>
                <div className="enemy-big-arm enemy-big-arm-r"><div className="e-tattoo" /></div>
              </>
            )}
            {e.type === 'cyclops' ? (
              <div className="e-eye e-eye-single"><div className="e-slit" /></div>
            ) : (
              <>
                <div className="e-eye e-eye-l"><div className="e-pupil-s" /></div>
                <div className="e-eye e-eye-r"><div className="e-pupil-s" /></div>
              </>
            )}
            <div className="e-teeth" />
            </div>
          </div>
        ))}

        {/* ── Hit flash when player takes damage ── */}
        {hitFlash && <div className="hit-flash" />}

        {/* ── Blood flash on smash ── */}
        {bloodFlash && <div className="blood-flash" />}

        {/* ── Green blood splatters ── */}
        {bloods.map(b => (
          <div
            key={b.id}
            className="blood-splatter"
            style={{ left: `${b.x}%`, top: `${b.y}%`, width: b.size, height: b.size }}
          />
        ))}

        {/* ── Combo flash ── */}
        {comboText && <div className="combo-flash">{comboText}</div>}

        {/* ── Splash pop-ups ── */}
        {splashes.map(s => (
          <div key={s.id} className="splash-pop" style={{ left: `${s.x}%`, top: `${s.y}%` }}>
            <span className="splash-wave">💦</span>
            <span className="splash-score">+{s.pts}</span>
          </div>
        ))}

        {/* ── Captain Monster (player) ── */}
        <div
          className={`monster-wrap${isAttacking ? ' attacking' : ''}${isInvul ? ' invulnerable' : ''}`}
          style={{ left: 0, top: 0, transform: `translate(calc(${playerPos.x}vw - 50%), calc(${playerPos.y}vh - 50%))` }}
        >
          <div className="monster">
            <div className="m-hammer">
              <div className="hammer-head" />
              <div className="hammer-handle" />
            </div>
            <div className="monster-head">
              <div className="m-eye m-eye-l"><div className="m-pupil" /></div>
              <div className="m-eye m-eye-r"><div className="m-pupil" /></div>
              <div className="m-brow m-brow-l" />
              <div className="m-brow m-brow-r" />
              <div className={`m-mouth${isAttacking ? ' mouth-open' : ''}`}>
                <div className="fang fang-l" />
                <div className="fang fang-r" />
              </div>
              <div className="m-nostril m-nostril-l" />
              <div className="m-nostril m-nostril-r" />
            </div>
            <div className="monster-body-wrap">
              <div className="m-arm m-arm-l" />
              <div className="monster-torso">
                <div className="m-scale s1" />
                <div className="m-scale s2" />
                <div className="m-scale s3" />
              </div>
              <div className="m-arm m-arm-r" />
            </div>
            <div className="monster-tail" />
          </div>
          <div className="monster-splash">
            <div className="ms-drop ms-d1" />
            <div className="ms-drop ms-d2" />
            <div className="ms-drop ms-d3" />
            <div className="ms-drop ms-d4" />
            <div className="ms-drop ms-d5" />
          </div>
        </div>

      </div>{/* end game-world */}

      {/* ── Level-intro overlay ── */}
      {showIntro && (
        <div className="overlay-panel">
          <div className="overlay-box">
            <p className="ov-eyebrow">GET READY</p>
            <h2 className="ov-title">LEVEL 1</h2>
            <h3 className="ov-sub">The Haunted Harbor</h3>
            <p className="ov-tip">↑ ↓ ← → to MOVE · SPACE to SMASH!</p>
          </div>
        </div>
      )}

      {/* ── Game over overlay ── */}
      {lives <= 0 && !levelClear && (
        <div className="overlay-panel overlay-gameover">
          <div className="overlay-box">
            <p className="ov-eyebrow">YOU WERE EATEN</p>
            <h2 className="ov-title" style={{color:'#ff2222'}}>GAME OVER</h2>
            <h3 className="ov-sub">Score: {String(score).padStart(6, '0')}</h3>
            <button className="ov-btn" onClick={() => { livesRef.current = 3; setLives(3); }}>Respawn</button>
            <button className="ov-btn ov-btn-secondary" onClick={handleBack}>Restart Game</button>
          </div>
        </div>
      )}

      {/* ── Level-clear overlay ── */}
      {levelClear && (
        <div className="overlay-panel overlay-clear">
          <div className="overlay-box">
            <p className="ov-eyebrow">LEVEL COMPLETE!</p>
            <h2 className="ov-title clear-score">{String(score).padStart(6, '0')}</h2>
            <h3 className="ov-sub">All monsters smashed! 💦</h3>
            {onLevelComplete && (
              <button className="ov-btn" onClick={() => { stopBgMusic(); onLevelComplete(); }}>Next Level →</button>
            )}
            <button className="ov-btn" style={{background:'linear-gradient(180deg,#334,#112)',border:'1px solid #556',boxShadow:'none',fontSize:'clamp(1rem,1.8vw,1.4rem)'}} onClick={handleBack}>Back to Menu</button>
          </div>
        </div>
      )}

      <div className="controls-hint">↑↓←→ Move &nbsp;·&nbsp; Space Smash</div>
      <button className="back-btn" onClick={handleBack}>↩ Menu</button>
    </div>
  );
}

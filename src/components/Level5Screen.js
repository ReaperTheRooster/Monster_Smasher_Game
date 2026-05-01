import React, { useState, useEffect, useRef } from 'react';
import './Level5Screen.css';
import { startMusic, stopMusic } from '../music';
import { sfxSmash, sfxKill, sfxPlayerHurt, sfxLevelClear } from '../sfx';
// TODO: import any additional sfx needed (sfxBossHit, sfxBossDie, etc.)

// ─── Constants ────────────────────────────────────────────────────
const GOAL_REGULAR = 12;   // TODO: tune kill count before boss spawns
const BOSS_HP_MAX  = 8;    // TODO: tune boss health
let eid = 0;

// ─── Enemy factories ──────────────────────────────────────────────
function makeMinion() {
  // TODO: tune size, speed, traits, spawn positions
  const side = Math.floor(Math.random() * 4);
  let x, y;
  if (side === 0)      { x = 10 + Math.random() * 80; y = 8; }
  else if (side === 1) { x = 88; y = 15 + Math.random() * 60; }
  else if (side === 2) { x = 10 + Math.random() * 80; y = 80; }
  else                 { x = 8;  y = 15 + Math.random() * 60; }
  return {
    id: ++eid, isBoss: false, isNPC: false,
    w: 64, h: 78, pts: 150, hp: 1, x, y,
    hasTail:    Math.random() < 0.35,
    hasMohawk:  Math.random() < 0.35,
    hasBigArms: Math.random() < 0.28,
    // TODO: add any Level 5-specific traits
  };
}

function makeBoss() {
  // TODO: set boss size, starting position, and any extra properties
  return {
    id: ++eid, isBoss: true,
    w: 140, h: 165, pts: 1000,
    hp: BOSS_HP_MAX, x: 80, y: 45,
    // TODO: add boss-specific fields (phase, enraged flag, etc.)
  };
}

// ─── Component ────────────────────────────────────────────────────
export default function Level5Screen({ onBack, onLevelComplete }) {
  // ── State ────────────────────────────────────────────────────────
  const [score,        setScore]        = useState(0);
  const [killCount,    setKillCount]    = useState(0);
  const [lives,        setLives]        = useState(3);
  const [hitFlash,     setHitFlash]     = useState(false);
  const [isInvul,      setIsInvul]      = useState(false);
  const [enemies,      setEnemies]      = useState(() => [makeMinion(), makeMinion(), makeMinion()]);
  const [splashes,     setSplashes]     = useState([]);
  const [bloods,       setBloods]       = useState([]);
  const [bloodFlash,   setBloodFlash]   = useState(false);
  const [showIntro,    setShowIntro]    = useState(true);
  const [isAttacking,  setIsAttacking]  = useState(false);
  const [levelClear,   setLevelClear]   = useState(false);
  const [bossSpawned,  setBossSpawned]  = useState(false);
  const [bossHp,       setBossHp]       = useState(BOSS_HP_MAX);
  const [playerPos,    setPlayerPos]    = useState({ x: 50, y: 55 });
  const [bossEntering, setBossEntering] = useState(false);
  const [floorBloods,  setFloorBloods]  = useState([]);
  // TODO: add any Level 5-specific state (projectiles, hazards, etc.)

  // ── Refs ─────────────────────────────────────────────────────────
  const playerRef      = useRef({ x: 50, y: 55 });
  const enemiesRef     = useRef(enemies);
  const keysRef        = useRef({});
  const cooldownRef    = useRef(false);
  const rafRef         = useRef(null);
  const killRef        = useRef(0);
  const livesRef       = useRef(3);
  const bossSpawnedRef = useRef(false);
  const bossHpRef      = useRef(BOSS_HP_MAX);
  const enemyAttackRef = useRef(null);
  const invulRef       = useRef(false);
  const levelClearRef  = useRef(false);

  const handleBack = () => { stopMusic(); onBack(); };

  useEffect(() => { enemiesRef.current = enemies; }, [enemies]);

  // ── Intro countdown ───────────────────────────────────────────────
  useEffect(() => {
    const t = setTimeout(() => { setShowIntro(false); startMusic(); }, 2800);
    return () => clearTimeout(t);
  }, []);

  // ── Spawn minions ─────────────────────────────────────────────────
  useEffect(() => {
    if (showIntro) return;
    const t = setInterval(() => {
      if (bossSpawnedRef.current) return;
      setEnemies(prev => {
        if (prev.filter(e => !e.isBoss && !e.isNPC).length >= 6) return prev;
        // TODO: tune spawn interval and max count below
        return [...prev, makeMinion()];
      });
    }, 2000);
    return () => clearInterval(t);
  }, [showIntro]);

  // ── Enemy proximity damage ────────────────────────────────────────
  useEffect(() => {
    if (showIntro) return;
    const schedule = () => {
      enemyAttackRef.current = setTimeout(() => {
        if (livesRef.current <= 0) { schedule(); return; }
        const { x: px, y: py } = playerRef.current;
        for (const e of enemiesRef.current) {
          const dx = e.x - px, dy = e.y - py;
          if (Math.sqrt(dx * dx + dy * dy) < (e.isBoss ? 16 : 10) && !invulRef.current) {
            const nl = Math.max(0, livesRef.current - 1);
            livesRef.current = nl;
            setLives(nl);
            sfxPlayerHurt();
            invulRef.current = true;
            setIsInvul(true);
            setHitFlash(true);
            setTimeout(() => setHitFlash(false), 380);
            setTimeout(() => { invulRef.current = false; setIsInvul(false); }, 1200);
            break;
          }
        }
        schedule();
        // TODO: tune attack check interval
      }, 1000);
    };
    schedule();
    return () => clearTimeout(enemyAttackRef.current);
  }, [showIntro]);

  // ── Game loop — player moves, enemies chase ───────────────────────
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
        const dx = x - e.x, dy = y - e.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 0.5) return e;
        // TODO: tune minion vs boss speed, add patrol/strafe logic
        const spd = e.isBoss ? 0.040 : 0.055;
        const nx = Math.max(5, Math.min(92, e.x + (dx / dist) * spd));
        const ny = Math.max(8, Math.min(82, e.y + (dy / dist) * spd));
        return { ...e, x: nx, y: ny };
      }));

      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [showIntro]);

  // ── Keyboard — movement + SPACE attack ───────────────────────────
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
        // TODO: replace sfxSmash with Level 5 weapon sound

        setTimeout(() => {
          const { x: px, y: py } = playerRef.current;
          let newEnemies = [...enemiesRef.current];
          const pops         = [];
          const bloodSources = [];
          let scoreGained    = 0;
          let regularKills   = 0;
          let bossKilled     = false;
          let bossKillPos    = null;

          for (let i = newEnemies.length - 1; i >= 0; i--) {
            const en   = newEnemies[i];
            const dx   = en.x - px, dy = en.y - py;
            const dist = Math.sqrt(dx * dx + dy * dy);
            // TODO: tune hit range for Level 5 weapon
            if (dist >= (en.isBoss ? 30 : 26)) continue;

            bloodSources.push(en);

            if (en.isBoss) {
              const newHp = en.hp - 1;
              bossHpRef.current = newHp;
              setBossHp(newHp);
              if (newHp <= 0) {
                sfxLevelClear();
                bossKilled  = true;
                bossKillPos = { x: en.x, y: en.y };
                scoreGained += en.pts;
                pops.push({ id: Date.now() + en.id, x: en.x, y: en.y, pts: en.pts });
                newEnemies.splice(i, 1);
              } else {
                // sfxBossHit(); // TODO: uncomment once sfxBossHit imported
                newEnemies[i] = { ...en, hp: newHp };
              }
            } else {
              sfxKill();
              scoreGained += en.pts;
              regularKills++;
              pops.push({ id: Date.now() + en.id, x: en.x, y: en.y, pts: en.pts });
              newEnemies.splice(i, 1);
            }
          }

          if (bloodSources.length > 0 || scoreGained > 0) {
            if (scoreGained > 0) setScore(s => s + scoreGained);

            if (regularKills > 0) {
              const newK = killRef.current + regularKills;
              killRef.current = newK;
              setKillCount(newK);
              if (newK >= GOAL_REGULAR && !bossSpawnedRef.current) {
                bossSpawnedRef.current = true;
                setBossSpawned(true);
                bossHpRef.current = BOSS_HP_MAX;
                setBossHp(BOSS_HP_MAX);
                setBossEntering(true);
                setTimeout(() => {
                  setBossEntering(false);
                  const boss = makeBoss();
                  setEnemies(prev => [...prev, boss]);
                  enemiesRef.current = [...enemiesRef.current, boss];
                }, 2400);
              }
            }

            setEnemies(newEnemies);
            enemiesRef.current = newEnemies;

            if (pops.length > 0) {
              setSplashes(sp => [...sp, ...pops]);
              setTimeout(() => setSplashes(sp => sp.filter(s => !pops.find(p => p.id === s.id))), 900);
            }

            // Floor blood stains
            const killed = bloodSources.filter(en => !en.isBoss || bossKilled);
            if (killed.length > 0) {
              const newFloor = killed.flatMap(en => [
                { id: Date.now() + en.id + 80000, x: en.x + (Math.random()-0.5)*10, y: 70 + Math.random()*12, size: 24 + Math.random()*34 },
                { id: Date.now() + en.id + 80001, x: en.x + (Math.random()-0.5)*14, y: 72 + Math.random()*10, size: 18 + Math.random()*28 },
              ]);
              setFloorBloods(f => [...f, ...newFloor]);
              setTimeout(() => setFloorBloods(f => f.filter(fb => !newFloor.find(n => n.id === fb.id))), 30000);
            }

            setBloodFlash(true);
            setTimeout(() => setBloodFlash(false), bossKilled ? 1600 : 280);

            const newBloods = bloodSources.flatMap(en => {
              const base   = Date.now() + en.id * 100;
              const count  = bossKilled ? 70 : 14;
              const spread = bossKilled ? 160 : 48;
              return Array.from({ length: count }).map((_, i) => ({
                id:   base + i,
                x:    en.x + (Math.random() - 0.5) * spread,
                y:    en.y + (Math.random() - 0.5) * spread * 0.85,
                size: Math.round((bossKilled ? 100 : 32) * (0.4 + Math.random() * 1.1)),
              }));
            });
            setBloods(b => [...b, ...newBloods]);
            setTimeout(() => setBloods(b => b.filter(bl => !newBloods.find(n => n.id === bl.id))), bossKilled ? 5500 : 2000);

            if (bossKilled && bossKillPos) {
              levelClearRef.current = true;
              setTimeout(() => setLevelClear(true), 3500);
            }
          }
        }, 250);

        setTimeout(() => { setIsAttacking(false); cooldownRef.current = false; }, 450);
      }
    };
    const up = (e) => { keysRef.current[e.code] = false; };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup',   up);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
  }, [showIntro]);

  // ─── Render ───────────────────────────────────────────────────────
  return (
    <div className="game-container l5-container">

      {/* ── HUD ── */}
      <div className="hud">
        <div className="hud-section">
          <span className="hud-label">SCORE</span>
          <span className="hud-value">{String(score).padStart(6, '0')}</span>
        </div>
        <div className="hud-center">
          {/* TODO: pick level name and accent colors */}
          <span className="level-name" style={{ color: '#ff4444', textShadow: '0 0 12px #ff0000' }}>LEVEL 5</span>
          <span className="level-sub"  style={{ color: 'rgba(255,150,150,0.8)' }}>TODO: Level Name</span>
        </div>
        <div className="hud-section hud-right">
          {bossSpawned && (
            <div className="l5-boss-hpbar">
              <span className="hud-label" style={{ color: '#ff4400', marginBottom: 3 }}>BOSS HP</span>
              <div className="l5-boss-pips">
                {Array.from({ length: BOSS_HP_MAX }).map((_, i) => (
                  <div key={i} className={`l5-boss-pip ${i < bossHp ? 'pip-full' : 'pip-empty'}`} />
                ))}
              </div>
            </div>
          )}
          <span className="hud-label">LIVES</span>
          <span className="hud-value lives-row">
            {Array.from({ length: lives }).map((_, i) => <span key={i} className="life-icon">❤️</span>)}
            {Array.from({ length: Math.max(0, 3 - lives) }).map((_, i) => <span key={'e'+i} className="life-icon" style={{ opacity: 0.2 }}>🖤</span>)}
          </span>
          <span className="hud-label" style={{ marginTop: 4 }}>
            {bossSpawned ? 'BOSS FIGHT!' : `${killCount}/${GOAL_REGULAR} KILLED`}
          </span>
        </div>
      </div>

      {/* ── Game World ── */}
      <div className="game-world l5-world">

        {/* TODO: background environment — walls, props, decoration */}

        {/* ── Floor blood stains ── */}
        {floorBloods.map(f => (
          <div key={f.id} className="l5-floor-blood"
            style={{ left: `${f.x}%`, top: `${f.y}%`, width: f.size, height: Math.round(f.size * 0.45) }}
          />
        ))}

        {/* ── Enemies ── */}
        {enemies.map(e => (
          <div
            key={e.id}
            className={`enemy ${e.isBoss ? 'l5-enemy-boss' : 'l5-enemy-minion'}`}
            style={{
              left:   `calc(${e.x}% - ${e.w / 2}px)`,
              top:    `calc(${e.y}% - ${e.h / 2}px)`,
              width:  e.w,
              height: e.h,
            }}
          >
            {/* TODO: minion traits (tail, mohawk, big arms) */}
            {/* TODO: boss features (hat, arms, weapon, etc.) */}

            {/* Eyes */}
            <div className="l5-e-eye l5-e-eye-l"><div className="l5-e-pupil" /></div>
            <div className="l5-e-eye l5-e-eye-r"><div className="l5-e-pupil" /></div>
            <div className="l5-e-mouth" />

            {e.isBoss && (
              <div className="l5-boss-floating-hp">
                {Array.from({ length: BOSS_HP_MAX }).map((_, i) => (
                  <div key={i} className={`l5-boss-pip-sm ${i < e.hp ? 'pip-full' : 'pip-empty'}`} />
                ))}
              </div>
            )}
          </div>
        ))}

        {hitFlash   && <div className="hit-flash" />}
        {bloodFlash && <div className="blood-flash" />}

        {bloods.map(b => (
          <div key={b.id} className="blood-splatter"
            style={{ left: `${b.x}%`, top: `${b.y}%`, width: b.size, height: b.size }}
          />
        ))}

        {splashes.map(s => (
          <div key={s.id} className="splash-pop" style={{ left: `${s.x}%`, top: `${s.y}%` }}>
            <span className="splash-wave">🩸</span>
            <span className="splash-score">+{s.pts}</span>
          </div>
        ))}

        {/* ── Boss entrance cinematic ── */}
        {bossEntering && (
          <div className="l5-boss-entry-overlay">
            <div className="l5-entry-flash" />
            {/* TODO: entry quote and crack effects */}
            <div className="l5-entry-quote">TODO: BOSS QUOTE!!</div>
          </div>
        )}

        {/* ── Player — TODO: replace weapon/sprite with Level 5 design ── */}
        <div
          className={`monster-wrap${isAttacking ? ' attacking' : ''}${isInvul ? ' invulnerable' : ''}`}
          style={{ left: `${playerPos.x}%`, top: `${playerPos.y}%` }}
        >
          <div className="monster">
            {/* TODO: Level 5 weapon element */}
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
                <div className="m-scale s1" /><div className="m-scale s2" /><div className="m-scale s3" />
              </div>
              <div className="m-arm m-arm-r" />
            </div>
            <div className="monster-tail" />
          </div>
          <div className="monster-splash">
            <div className="ms-drop ms-d1"/><div className="ms-drop ms-d2"/><div className="ms-drop ms-d3"/>
            <div className="ms-drop ms-d4"/><div className="ms-drop ms-d5"/>
          </div>
        </div>

      </div>{/* end game-world */}

      {/* ── Level intro overlay ── */}
      {showIntro && (
        <div className="overlay-panel">
          <div className="overlay-box">
            <p className="ov-eyebrow">GET READY</p>
            <h2 className="ov-title" style={{ color: '#ff4444', textShadow: '0 0 20px #ff0000, 0 0 50px #cc0000' }}>LEVEL 5</h2>
            <h3 className="ov-sub">TODO: Level Name</h3>
            <p className="ov-tip">↑ ↓ ← → to MOVE · SPACE to TODO!</p>
          </div>
        </div>
      )}

      {/* ── Game over ── */}
      {lives <= 0 && !levelClear && !showIntro && (
        <div className="overlay-panel overlay-gameover">
          <div className="overlay-box">
            <p className="ov-eyebrow">TODO: death message</p>
            <h2 className="ov-title" style={{ color: '#ff2222' }}>GAME OVER</h2>
            <h3 className="ov-sub">Score: {String(score).padStart(6, '0')}</h3>
            <button className="ov-btn" onClick={handleBack}>Try Again</button>
          </div>
        </div>
      )}

      {/* ── Level clear ── */}
      {levelClear && (
        <div className="overlay-panel overlay-clear">
          <div className="overlay-box">
            <p className="ov-eyebrow">TODO: clear message</p>
            <h2 className="ov-title clear-score">{String(score).padStart(6, '0')}</h2>
            <h3 className="ov-sub">TODO: victory text 🩸</h3>
            {onLevelComplete && (
              <button className="ov-btn" style={{ marginBottom: 8 }} onClick={() => { stopMusic(); onLevelComplete(); }}>
                NEXT LEVEL →
              </button>
            )}
            <button className="ov-btn" onClick={handleBack}>Back to Menu</button>
          </div>
        </div>
      )}

      <div className="controls-hint">↑↓←→ Move &nbsp;·&nbsp; Space TODO</div>
      <button className="back-btn" onClick={handleBack}>↩ Menu</button>
    </div>
  );
}

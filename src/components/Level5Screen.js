import React, { useState, useEffect, useRef } from 'react';
import './Level5Screen.css';
import { startBgMusic, stopBgMusic } from '../bgMusic';
import { sfxSmash, sfxKill, sfxPlayerHurt, sfxLevelClear } from '../sfx';
import { useGamepad } from '../hooks/useGamepad';

// ─── Constants ────────────────────────────────────────────────────
const GOAL_REGULAR = 20;
const BOSS_HP_MAX  = 10;
let eid = 0;

// ─── Enemy factories ──────────────────────────────────────────────
function makeMinion() {
  const side = Math.floor(Math.random() * 4);
  let x, y;
  if (side === 0)      { x = 10 + Math.random() * 80; y = 8; }
  else if (side === 1) { x = 88; y = 15 + Math.random() * 60; }
  else if (side === 2) { x = 10 + Math.random() * 80; y = 80; }
  else                 { x = 8;  y = 15 + Math.random() * 60; }
  return {
    id: ++eid, isBoss: false, isNPC: false,
    w: 92, h: 110, pts: 200, hp: 1, x, y,
    hasTail:    Math.random() < 0.45,
    hasMohawk:  Math.random() < 0.42,
    hasBigArms: Math.random() < 0.35,
    isPuking:   false,
    speedMult:  0.85 + Math.random() * 0.42,
  };
}

function makeBoss() {
  return {
    id: ++eid, isBoss: true,
    w: 344, h: 408, pts: 3500,
    hp: BOSS_HP_MAX, x: 80, y: 45,
    isPuking: false,
  };
}

// ─── Component ────────────────────────────────────────────────────
export default function Level5Screen({ onBack, onLevelComplete }) {
  // ── State ────────────────────────────────────────────────────────
  const [score,        setScore]        = useState(0);
  const [killCount,    setKillCount]    = useState(0);
  const [lives,        setLives]        = useState(5);
  const [hitFlash,     setHitFlash]     = useState(false);
  const [isInvul,      setIsInvul]      = useState(false);
  const [enemies,      setEnemies]      = useState(() => Array.from({ length: 8 }, makeMinion));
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
  const [vomitBlobs,   setVomitBlobs]   = useState([]);

  // ── Refs ─────────────────────────────────────────────────────────
  const playerRef      = useRef({ x: 50, y: 55 });
  const enemiesRef     = useRef(enemies);
  const keysRef        = useRef({});
  useGamepad(keysRef);
  const cooldownRef    = useRef(false);
  const rafRef         = useRef(null);
  const killRef        = useRef(0);
  const livesRef       = useRef(5);
  const bossSpawnedRef = useRef(false);
  const bossHpRef      = useRef(BOSS_HP_MAX);
  const enemyAttackRef = useRef(null);
  const invulRef       = useRef(false);
  const levelClearRef  = useRef(false);
  const vomitBlobsRef  = useRef([]);

  const handleBack = () => { stopBgMusic(); onBack(); };

  useEffect(() => { enemiesRef.current = enemies; }, [enemies]);

  // ── Intro countdown ───────────────────────────────────────────────
  useEffect(() => {
    const t = setTimeout(() => { setShowIntro(false); startBgMusic('level5'); }, 2800);
    return () => clearTimeout(t);
  }, []);

  // ── Spawn minions ─────────────────────────────────────────────────
  useEffect(() => {
    if (showIntro) return;
    const t = setInterval(() => {
      if (bossSpawnedRef.current) return;
      setEnemies(prev => {
        if (prev.filter(e => !e.isBoss && !e.isNPC).length >= 14) return prev;
        return [...prev, makeMinion()];
      });
    }, 900);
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
          if (Math.sqrt(dx * dx + dy * dy) < (e.isBoss ? 26 : 10) && !invulRef.current) {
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
      }, 900);
    };
    schedule();
    return () => clearTimeout(enemyAttackRef.current);
  }, [showIntro]);

  // ── Vomit spawner — enemies puke toward the player ─────────────────
  useEffect(() => {
    if (showIntro) return;
    const t = setInterval(() => {
      if (levelClearRef.current) return;
      const cur = enemiesRef.current;
      if (!cur.length) return;
      const { x: px, y: py } = playerRef.current;

      // Each enemy has a 32 % chance to fire each tick
      if (vomitBlobsRef.current.length >= 50) return;
      const shooters = cur.filter(() => Math.random() < 0.32);
      if (!shooters.length) return;

      // Flag puking briefly so CSS can animate
      const shooterIds = new Set(shooters.map(e => e.id));
      setEnemies(prev => prev.map(e => shooterIds.has(e.id) ? { ...e, isPuking: true } : e));
      setTimeout(() => setEnemies(prev => prev.map(e => ({ ...e, isPuking: false }))), 750);

      const blobs = shooters.flatMap(e => {
        const ddx = px - e.x, ddy = py - e.y;
        const dist = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
        const spd  = e.isBoss ? 3.2 : 1.2 + Math.random() * 0.7;
        if (e.isBoss) {
          // Boss fires a furious 5-blob spread
          return [-22, -11, 0, 11, 22].map(deg => {
            const rad = Math.atan2(ddy, ddx) + deg * (Math.PI / 180);
            return { id: ++eid, x: e.x, y: e.y, dx: Math.cos(rad) * spd, dy: Math.sin(rad) * spd, big: true };
          });
        }
        return [{ id: ++eid, x: e.x, y: e.y, dx: (ddx / dist) * spd, dy: (ddy / dist) * spd, big: false }];
      });

      const updated = [...vomitBlobsRef.current, ...blobs];
      vomitBlobsRef.current = updated;
      setVomitBlobs(updated);
    }, 700);
    return () => clearInterval(t);
  }, [showIntro]);

  // ── Vomit movement + player hit detection ─────────────────────────
  useEffect(() => {
    if (showIntro) return;
    const t = setInterval(() => {
      if (!vomitBlobsRef.current.length) return;
      const { x: px, y: py } = playerRef.current;
      let hitPlayer = false;
      const next = [];
      for (const b of vomitBlobsRef.current) {
        const nx = b.x + b.dx, ny = b.y + b.dy;
        if (nx < 0 || nx > 100 || ny < 2 || ny > 96) continue; // left screen
        const ddx = nx - px, ddy = ny - py;
        if (Math.sqrt(ddx * ddx + ddy * ddy) < 5 && !invulRef.current) {
          hitPlayer = true;
          continue; // blob consumed on hit
        }
        next.push({ ...b, x: nx, y: ny });
      }
      vomitBlobsRef.current = next;
      setVomitBlobs([...next]);

      if (hitPlayer && !invulRef.current) {
        const nl = Math.max(0, livesRef.current - 1);
        livesRef.current = nl;
        setLives(nl);
        sfxPlayerHurt();
        invulRef.current = true;
        setIsInvul(true);
        setHitFlash(true);
        setTimeout(() => setHitFlash(false), 380);
        setTimeout(() => { invulRef.current = false; setIsInvul(false); }, 1200);
      }
    }, 50);
    return () => clearInterval(t);
  }, [showIntro]);

  // ── Game loop — player moves, enemies chase ───────────────────────
  useEffect(() => {
    if (showIntro) return;
    const tick = () => {
      if (livesRef.current <= 0 && !levelClearRef.current) {
        rafRef.current = requestAnimationFrame(tick);
        return;
      }
      const k = keysRef.current;
      let { x, y } = playerRef.current;
      if (k['ArrowLeft'])  x = Math.max(4,  x - 0.88);
      if (k['ArrowRight']) x = Math.min(92, x + 0.88);
      if (k['ArrowUp'])    y = Math.max(8,  y - 0.88);
      if (k['ArrowDown'])  y = Math.min(82, y + 0.88);
      playerRef.current = { x, y };
      setPlayerPos({ x, y });

      setEnemies(prev => prev.map(e => {
        const dx = x - e.x, dy = y - e.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 0.5) return e;
        const spd = e.isBoss ? 0.072 : 0.062 * (e.speedMult || 1);
        const nx = Math.max(5, Math.min(92, e.x + (dx / dist) * spd));
        const ny = Math.max(8, Math.min(82, e.y + (dy / dist) * spd));
        return { ...e, x: nx, y: ny };
      }));

      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [showIntro]);

  // ── Keyboard — movement + SPACE nunchuck attack ───────────────────
  useEffect(() => {
    const down = (e) => {
      keysRef.current[e.code] = true;
      if (e.code.startsWith('Arrow')) e.preventDefault();

      if (e.code === 'Space') {
        e.preventDefault();
        if (cooldownRef.current || showIntro || livesRef.current <= 0) return;
        cooldownRef.current = true;
        setIsAttacking(true);
        sfxSmash();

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
            // Nunchucks hit wider than hammer thanks to spinning reach
            if (dist >= (en.isBoss ? 34 : 30)) continue;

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
                livesRef.current = 3;
                setLives(3);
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

            // Toxic floor stains
            const killed = bloodSources.filter(en => !en.isBoss || bossKilled);
            if (killed.length > 0) {
              const newFloor = killed.flatMap(en => [
                { id: Date.now() + en.id + 80000, x: en.x + (Math.random()-0.5)*10, y: 70 + Math.random()*12, size: 28 + Math.random()*40 },
                { id: Date.now() + en.id + 80001, x: en.x + (Math.random()-0.5)*14, y: 72 + Math.random()*10, size: 20 + Math.random()*32 },
              ]);
              setFloorBloods(f => [...f, ...newFloor]);
              setTimeout(() => setFloorBloods(f => f.filter(fb => !newFloor.find(n => n.id === fb.id))), 30000);
            }

            setBloodFlash(true);
            setTimeout(() => setBloodFlash(false), bossKilled ? 1600 : 280);

            const newBloods = bloodSources.flatMap(en => {
              const base   = Date.now() + en.id * 100;
              const count  = bossKilled ? 80 : 18;
              const spread = bossKilled ? 180 : 55;
              return Array.from({ length: count }).map((_, i) => ({
                id:   base + i,
                x:    en.x + (Math.random() - 0.5) * spread,
                y:    en.y + (Math.random() - 0.5) * spread * 0.85,
                size: Math.round((bossKilled ? 115 : 38) * (0.4 + Math.random() * 1.1)),
              }));
            });
            setBloods(b => [...b, ...newBloods]);
            setTimeout(() => setBloods(b => b.filter(bl => !newBloods.find(n => n.id === bl.id))), bossKilled ? 5500 : 2000);

            if (bossKilled && bossKillPos) {
              levelClearRef.current = true;
              setTimeout(() => setLevelClear(true), 3500);
            }
          }
        }, 230);

        setTimeout(() => { setIsAttacking(false); cooldownRef.current = false; }, 350);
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
          <span className="level-name" style={{ color: '#ff3300', textShadow: '0 0 14px #ff2200, 0 0 32px #cc0000' }}>LEVEL 5</span>
          <span className="level-sub"  style={{ color: 'rgba(255,140,60,0.88)' }}>Descent Into Hell</span>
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
            {Array.from({ length: Math.max(0, (bossSpawned ? 3 : 5) - lives) }).map((_, i) => <span key={'e'+i} className="life-icon" style={{ opacity: 0.2 }}>🖤</span>)}
          </span>
          <span className="hud-label" style={{ marginTop: 4 }}>
            {bossSpawned ? '⚠ BOSS FIGHT!' : `${killCount}/${GOAL_REGULAR} SLAIN`}
          </span>
        </div>
      </div>

      {/* ── Game World ── */}
      <div className="game-world l5-world">

        {/* ── Toxic floor stains ── */}
        {floorBloods.map(f => (
          <div key={f.id} className="l5-floor-stain"
            style={{ left: `${f.x}%`, top: `${f.y}%`, width: f.size, height: Math.round(f.size * 0.45) }}
          />
        ))}

        {/* ── Vomit projectiles ── */}
        {vomitBlobs.map(b => (
          <div key={b.id} style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0, transform: `translate(${b.x}vw, ${b.y}vh)`, willChange: 'transform' }}>
            <div className={`l5-vomit-blob${b.big ? ' boss-vomit' : ''}`} />
          </div>
        ))}

        {/* ── Enemies ── */}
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
              className={`enemy ${e.isBoss ? 'l5-enemy-boss' : 'l5-enemy-minion'}${e.isPuking ? ' puking' : ''}`}
              style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }}
          >
            {/* Mohawk flames */}
            {e.hasMohawk && !e.isBoss && (
              <>
                <div className="l5-e-mohawk l5-mh-1" />
                <div className="l5-e-mohawk l5-mh-2" />
                <div className="l5-e-mohawk l5-mh-3" />
              </>
            )}

            {/* Barbed tail */}
            {e.hasTail && !e.isBoss && <div className="l5-e-tail" />}

            {/* Big swinging arms */}
            {e.hasBigArms && !e.isBoss && (
              <>
                <div className="l5-e-bigarm l5-barm-l" />
                <div className="l5-e-bigarm l5-barm-r" />
              </>
            )}

            {/* Boss horns + arms */}
            {e.isBoss && (
              <>
                <div className="l5-boss-horn l5-boss-hl" />
                <div className="l5-boss-horn l5-boss-hr" />
                <div className="l5-boss-arm l5-boss-al" />
                <div className="l5-boss-arm l5-boss-ar" />
              </>
            )}

            {/* Eyes */}
            <div className="l5-e-eye l5-e-eye-l"><div className="l5-e-pupil" /></div>
            <div className="l5-e-eye l5-e-eye-r"><div className="l5-e-pupil" /></div>

            {/* Mouth — shows vomit spray when puking */}
            <div className="l5-e-mouth">
              {e.isPuking && <div className="l5-vomit-spray" />}
            </div>

            {/* Floating HP pips for boss */}
            {e.isBoss && (
              <div className="l5-boss-floating-hp">
                {Array.from({ length: BOSS_HP_MAX }).map((_, i) => (
                  <div key={i} className={`l5-boss-pip-sm ${i < e.hp ? 'pip-full' : 'pip-empty'}`} />
                ))}
              </div>
            )}
            </div>
          </div>
        ))}

        {hitFlash   && <div className="hit-flash" />}
        {bloodFlash && <div className="blood-flash" />}

        {/* Toxic splatter on kill */}
        {bloods.map(b => (
          <div key={b.id} className="blood-splatter l5-toxic-splat"
            style={{ left: `${b.x}%`, top: `${b.y}%`, width: b.size, height: b.size }}
          />
        ))}

        {splashes.map(s => (
          <div key={s.id} className="splash-pop" style={{ left: `${s.x}%`, top: `${s.y}%` }}>
            <span className="splash-wave">🤮</span>
            <span className="splash-score">+{s.pts}</span>
          </div>
        ))}

        {/* ── Boss entrance cinematic ── */}
        {bossEntering && (
          <div className="l5-boss-entry-overlay">
            <div className="l5-entry-flash" />
            <div className="l5-entry-quote">YOUR SOUL IS MINE!</div>
          </div>
        )}

        {/* ── Player — green monster with nunchucks ── */}
        <div
          className={`monster-wrap${isAttacking ? ' attacking' : ''}${isInvul ? ' invulnerable' : ''}`}
          style={{ left: 0, top: 0, transform: `translate(calc(${playerPos.x}vw - 50%), calc(${playerPos.y}vh - 50%))` }}
        >
          <div className="monster">
            {/* Nunchuck weapon (replaces hammer in L5) */}
            <div className={`l5-nc-wrap${isAttacking ? ' spinning' : ''}`}>
              <div className="l5-nc-h1" />
              <div className="l5-nc-chain">
                {[0,1,2,3,4,5].map(i => <div key={i} className="l5-nc-link" />)}
              </div>
              <div className="l5-nc-h2" />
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
            <h2 className="ov-title" style={{ color: '#ff3300', textShadow: '0 0 22px #ff2200, 0 0 55px #cc0000' }}>LEVEL 5</h2>
            <h3 className="ov-sub">Descent Into Hell</h3>
            <p className="ov-tip">↑ ↓ ← → MOVE · SPACE = Nunchucks! · Dodge the vomit!</p>
          </div>
        </div>
      )}

      {/* ── Game over ── */}
      {lives <= 0 && !levelClear && !showIntro && (
        <div className="overlay-panel overlay-gameover">
          <div className="overlay-box">
            <p className="ov-eyebrow">YOU HAVE BEEN CONSUMED</p>
            <h2 className="ov-title" style={{ color: '#ff2200' }}>GAME OVER</h2>
            <h3 className="ov-sub">Score: {String(score).padStart(6, '0')}</h3>
            <button className="ov-btn" onClick={() => { livesRef.current = 3; setLives(3); }}>Respawn</button>
            <button className="ov-btn ov-btn-secondary" onClick={handleBack}>Restart Game</button>
          </div>
        </div>
      )}

      {/* ── Level clear ── */}
      {levelClear && (
        <div className="overlay-panel overlay-clear">
          <div className="overlay-box">
            <p className="ov-eyebrow">HELL HAS BEEN SMASHED!</p>
            <h2 className="ov-title clear-score">{String(score).padStart(6, '0')}</h2>
            <h3 className="ov-sub">You fought your way out of Hell! 🔥</h3>
            {onLevelComplete && (
              <button className="ov-btn" style={{ marginBottom: 8 }} onClick={() => { stopBgMusic(); onLevelComplete(); }}>
                NEXT LEVEL →
              </button>
            )}
            <button className="ov-btn" onClick={handleBack}>Back to Menu</button>
          </div>
        </div>
      )}

      <div className="controls-hint">↑↓←→ Move &nbsp;·&nbsp; Space = Nunchucks! &nbsp;·&nbsp; Dodge the vomit!</div>
      <button className="back-btn" onClick={handleBack}>↩ Menu</button>
    </div>
  );
}

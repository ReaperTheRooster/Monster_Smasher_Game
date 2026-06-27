import React, { useState, useEffect, useRef } from 'react';
import './Level6Screen.css';
import { startBgMusic, stopBgMusic } from '../bgMusic';
import { sfxSmash, sfxKill, sfxPlayerHurt, sfxLevelClear } from '../sfx';
import { useGamepad } from '../hooks/useGamepad';

const GOAL_REGULAR = 12;
const BOSS_HP_MAX  = 15;
let eid = 0;

function makeMinion() {
  const side = Math.floor(Math.random() * 4);
  let x, y;
  if (side === 0)      { x = 10 + Math.random() * 80; y = 8; }
  else if (side === 1) { x = 88; y = 15 + Math.random() * 60; }
  else if (side === 2) { x = 10 + Math.random() * 80; y = 80; }
  else                 { x = 8;  y = 15 + Math.random() * 60; }
  return {
    id: ++eid, isBoss: false,
    w: 92, h: 110, pts: 220, hp: 1, x, y,
    hasTail:   Math.random() < 0.5,
    hasMohawk: true,
    isPuking:  false,
    speedMult: 0.88 + Math.random() * 0.38,
  };
}

function makeSatan() {
  return {
    id: ++eid, isBoss: true,
    w: 360, h: 540, pts: 10000,
    hp: BOSS_HP_MAX, x: 80, y: 52,
    isPuking: false,
  };
}

export default function Level6Screen({ onBack, onLevelComplete }) {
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
  const [fireBlobs,    setFireBlobs]    = useState([]);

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
  const levelClearRef       = useRef(false);
  const fireBlobsRef        = useRef([]);
  const onLevelCompleteRef  = useRef(onLevelComplete);
  useEffect(() => { onLevelCompleteRef.current = onLevelComplete; }, [onLevelComplete]);

  const handleBack = () => { stopBgMusic(); onBack(); };

  useEffect(() => { enemiesRef.current = enemies; }, [enemies]);

  useEffect(() => {
    const t = setTimeout(() => { setShowIntro(false); startBgMusic('level6'); }, 2800);
    return () => clearTimeout(t);
  }, []);

  // Spawn minions
  useEffect(() => {
    if (showIntro) return;
    const t = setInterval(() => {
      if (bossSpawnedRef.current) return;
      setEnemies(prev => {
        if (prev.filter(e => !e.isBoss).length >= 12) return prev;
        return [...prev, makeMinion()];
      });
    }, 850);
    return () => clearInterval(t);
  }, [showIntro]);

  // Enemy proximity damage
  useEffect(() => {
    if (showIntro) return;
    const schedule = () => {
      enemyAttackRef.current = setTimeout(() => {
        if (livesRef.current <= 0) { schedule(); return; }
        const { x: px, y: py } = playerRef.current;
        for (const e of enemiesRef.current) {
          const dx = e.x - px, dy = e.y - py;
          if (Math.sqrt(dx * dx + dy * dy) < (e.isBoss ? 30 : 10) && !invulRef.current) {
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
      }, 850);
    };
    schedule();
    return () => clearTimeout(enemyAttackRef.current);
  }, [showIntro]);

  // Hellfire projectile spawner
  useEffect(() => {
    if (showIntro) return;
    const t = setInterval(() => {
      if (levelClearRef.current) return;
      const cur = enemiesRef.current;
      if (!cur.length) return;
      const { x: px, y: py } = playerRef.current;
      const shooters = cur.filter(() => Math.random() < 0.55);
      if (!shooters.length) return;

      const shooterIds = new Set(shooters.map(e => e.id));
      setEnemies(prev => prev.map(e => shooterIds.has(e.id) ? { ...e, isPuking: true } : e));
      setTimeout(() => setEnemies(prev => prev.map(e => ({ ...e, isPuking: false }))), 700);

      const blobs = shooters.flatMap(e => {
        const ddx = px - e.x, ddy = py - e.y;
        const dist = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
        const spd  = e.isBoss ? 3.5 : 1.3 + Math.random() * 0.6;
        if (e.isBoss) {
          return [-20, -10, 0, 10, 20].map(deg => {
            const rad = Math.atan2(ddy, ddx) + deg * (Math.PI / 180);
            return { id: ++eid, x: e.x, y: e.y, dx: Math.cos(rad) * spd, dy: Math.sin(rad) * spd, big: true };
          });
        }
        return [{ id: ++eid, x: e.x, y: e.y, dx: (ddx / dist) * spd, dy: (ddy / dist) * spd, big: false }];
      });

      const updated = [...fireBlobsRef.current, ...blobs];
      fireBlobsRef.current = updated;
      setFireBlobs(updated);
    }, 650);
    return () => clearInterval(t);
  }, [showIntro]);

  // Hellfire movement + player hit
  useEffect(() => {
    if (showIntro) return;
    const t = setInterval(() => {
      if (!fireBlobsRef.current.length) return;
      const { x: px, y: py } = playerRef.current;
      let hitPlayer = false;
      const next = [];
      for (const b of fireBlobsRef.current) {
        const nx = b.x + b.dx, ny = b.y + b.dy;
        if (nx < 0 || nx > 100 || ny < 2 || ny > 96) continue;
        const ddx = nx - px, ddy = ny - py;
        if (Math.sqrt(ddx * ddx + ddy * ddy) < 5 && !invulRef.current) {
          hitPlayer = true;
          continue;
        }
        next.push({ ...b, x: nx, y: ny });
      }
      fireBlobsRef.current = next;
      setFireBlobs([...next]);

      if (hitPlayer && !invulRef.current && !levelClearRef.current) {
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

  // Game loop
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
        const spd = e.isBoss ? 0.065 : 0.058 * (e.speedMult || 1);
        const nx = Math.max(5, Math.min(92, e.x + (dx / dist) * spd));
        const ny = Math.max(8, Math.min(82, e.y + (dy / dist) * spd));
        return { ...e, x: nx, y: ny };
      }));

      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [showIntro]);

  // Keyboard — nunchuck smash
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

          for (let i = newEnemies.length - 1; i >= 0; i--) {
            const en   = newEnemies[i];
            const dx   = en.x - px, dy = en.y - py;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist >= (en.isBoss ? 38 : 30)) continue;

            bloodSources.push(en);

            if (en.isBoss) {
              const newHp = en.hp - 1;
              bossHpRef.current = newHp;
              setBossHp(newHp);
              if (newHp <= 0) {
                sfxLevelClear();
                bossKilled  = true;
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
                livesRef.current = 5;
                setLives(5);
                setBossEntering(true);
                setTimeout(() => {
                  setBossEntering(false);
                  const satan = makeSatan();
                  setEnemies(prev => [...prev, satan]);
                  enemiesRef.current = [...enemiesRef.current, satan];
                }, 2800);
              }
            }

            setEnemies(newEnemies);
            enemiesRef.current = newEnemies;

            if (pops.length > 0) {
              setSplashes(sp => [...sp, ...pops]);
              setTimeout(() => setSplashes(sp => sp.filter(s => !pops.find(p => p.id === s.id))), 900);
            }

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
            setTimeout(() => setBloodFlash(false), bossKilled ? 1800 : 280);

            const newBloods = bloodSources.flatMap(en => {
              const base   = Date.now() + en.id * 100;
              const count  = bossKilled ? 100 : 18;
              const spread = bossKilled ? 200 : 55;
              return Array.from({ length: count }).map((_, i) => ({
                id:   base + i,
                x:    en.x + (Math.random() - 0.5) * spread,
                y:    en.y + (Math.random() - 0.5) * spread * 0.85,
                size: Math.round((bossKilled ? 130 : 36) * (0.4 + Math.random() * 1.1)),
                boss: bossKilled,
              }));
            });
            setBloods(b => [...b, ...newBloods]);
            setTimeout(() => setBloods(b => b.filter(bl => !newBloods.find(n => n.id === bl.id))), bossKilled ? 6000 : 2000);

            if (bossKilled) {
              levelClearRef.current = true;
              fireBlobsRef.current = [];
              setFireBlobs([]);
              setTimeout(() => setLevelClear(true), 4000);
              setTimeout(() => { stopBgMusic(); onLevelCompleteRef.current(); }, 7000);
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

  return (
    <div className="game-container l6-container">

      {/* ── HUD ── */}
      <div className="hud">
        <div className="hud-section">
          <span className="hud-label">SCORE</span>
          <span className="hud-value">{String(score).padStart(6, '0')}</span>
        </div>
        <div className="hud-center">
          <span className="level-name" style={{ color: '#ff2200', textShadow: '0 0 16px #ff1100, 0 0 38px #880000' }}>LEVEL 6</span>
          <span className="level-sub"  style={{ color: 'rgba(255,120,40,0.88)' }}>The Dark Lord</span>
        </div>
        <div className="hud-section hud-right">
          {bossSpawned && (
            <div className="l6-boss-hpbar">
              <span className="hud-label" style={{ color: '#ff2200', marginBottom: 3 }}>SATAN HP</span>
              <div className="l6-boss-pips">
                {Array.from({ length: BOSS_HP_MAX }).map((_, i) => (
                  <div key={i} className={`l6-boss-pip ${i < bossHp ? 'pip-full' : 'pip-empty'}`} />
                ))}
              </div>
            </div>
          )}
          <span className="hud-label">LIVES</span>
          <span className="hud-value lives-row">
            {Array.from({ length: lives }).map((_, i) => <span key={i} className="life-icon">❤️</span>)}
            {Array.from({ length: Math.max(0, 5 - lives) }).map((_, i) => <span key={'e'+i} className="life-icon" style={{ opacity: 0.2 }}>🖤</span>)}
          </span>
          <span className="hud-label" style={{ marginTop: 4 }}>
            {bossSpawned ? '⚠ FINAL BOSS!' : `${killCount}/${GOAL_REGULAR} SLAIN`}
          </span>
        </div>
      </div>

      {/* ── Game World ── */}
      <div className="game-world l6-world">

        {/* Floor blood stains */}
        {floorBloods.map(f => (
          <div key={f.id} className="l6-floor-stain"
            style={{ left: `${f.x}%`, top: `${f.y}%`, width: f.size, height: Math.round(f.size * 0.45) }}
          />
        ))}

        {/* Hellfire projectiles */}
        {fireBlobs.map(b => (
          <div key={b.id} style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0, transform: `translate(${b.x}vw, ${b.y}vh)`, willChange: 'transform' }}>
            <div className={`l6-fire-blob${b.big ? ' boss-fire' : ''}`} />
          </div>
        ))}

        {/* Enemies */}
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
              className={`enemy ${e.isBoss ? 'l6-enemy-satan' : 'l6-enemy-minion'}${e.isPuking ? ' firing' : ''}`}
              style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }}
          >
            {/* ── Minion parts ── */}
            {!e.isBoss && (
              <>
                <div className="l6-e-mohawk l6-mh1" />
                <div className="l6-e-mohawk l6-mh2" />
                <div className="l6-e-mohawk l6-mh3" />
                {e.hasTail && <div className="l6-e-tail" />}
                <div className="l6-e-eye l6-e-eye-l"><div className="l6-e-pupil" /></div>
                <div className="l6-e-eye l6-e-eye-r"><div className="l6-e-pupil" /></div>
                <div className="l6-e-mouth">
                  {e.isPuking && <div className="l6-fire-spray" />}
                </div>
              </>
            )}

            {/* ── Satan parts ── */}
            {e.isBoss && (
              <>
                {/* Huge curved horns */}
                <div className="l6-satan-horn l6-shorn-l" />
                <div className="l6-satan-horn l6-shorn-r" />
                {/* Monster head */}
                <div className="l6-satan-head">
                  <div className="l6-sey l6-sey-l"><div className="l6-spup" /></div>
                  <div className="l6-sey l6-sey-r"><div className="l6-spup" /></div>
                  <div className="l6-sbrow l6-sbrow-l" />
                  <div className="l6-sbrow l6-sbrow-r" />
                  <div className="l6-snos l6-snos-l" />
                  <div className="l6-snos l6-snos-r" />
                  <div className={`l6-smou${e.isPuking ? ' open' : ''}`}>
                    <div className="l6-sfang l6-sfang-l" />
                    <div className="l6-sfang l6-sfang-r" />
                    <div className="l6-sfang l6-sfang-c" />
                    {e.isPuking && <div className="l6-fire-spray boss-spray" />}
                  </div>
                </div>
                {/* Monster torso */}
                <div className="l6-satan-torso">
                  <div className="l6-stsc l6-stsc1" />
                  <div className="l6-stsc l6-stsc2" />
                  <div className="l6-stsc l6-stsc3" />
                </div>
                {/* Arms */}
                <div className="l6-sarm l6-sarm-l" />
                <div className="l6-sarm l6-sarm-r" />
                {/* Horse body */}
                <div className="l6-satan-horsebody">
                  <div className="l6-horse-mane" />
                </div>
                {/* Huge phallus */}
                <div className="l6-satan-phallus" />
                {/* Horse legs */}
                <div className="l6-sleg l6-sleg-fl" />
                <div className="l6-sleg l6-sleg-fr" />
                <div className="l6-sleg l6-sleg-bl" />
                <div className="l6-sleg l6-sleg-br" />
                {/* Horse tail */}
                <div className="l6-satan-tail" />
                {/* Floating HP pips */}
                <div className="l6-boss-floating-hp">
                  {Array.from({ length: BOSS_HP_MAX }).map((_, i) => (
                    <div key={i} className={`l6-boss-pip-sm ${i < e.hp ? 'pip-full' : 'pip-empty'}`} />
                  ))}
                </div>
              </>
            )}
            </div>
          </div>
        ))}

        {hitFlash   && <div className="hit-flash" />}
        {bloodFlash && <div className="blood-flash" />}

        {bloods.map(b => (
          <div key={b.id} className={`blood-splatter ${b.boss ? 'l6-satan-splat' : 'l6-fire-splat'}`}
            style={{ left: `${b.x}%`, top: `${b.y}%`, width: b.size, height: b.size }}
          />
        ))}

        {splashes.map(s => (
          <div key={s.id} className="splash-pop" style={{ left: `${s.x}%`, top: `${s.y}%` }}>
            <span className="splash-wave">🔥</span>
            <span className="splash-score">+{s.pts}</span>
          </div>
        ))}

        {/* Boss entrance cinematic */}
        {bossEntering && (
          <div className="l6-boss-entry-overlay">
            <div className="l6-entry-flash" />
            <div className="l6-entry-quote">YOUR SOUL IS FORFEIT!</div>
          </div>
        )}

        {/* Player */}
        <div
          className={`monster-wrap${isAttacking ? ' attacking' : ''}${isInvul ? ' invulnerable' : ''}`}
          style={{ left: 0, top: 0, transform: `translate(calc(${playerPos.x}vw - 50%), calc(${playerPos.y}vh - 50%))` }}
        >
          <div className="monster">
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

      {/* Level intro overlay */}
      {showIntro && (
        <div className="overlay-panel">
          <div className="overlay-box">
            <p className="ov-eyebrow">GET READY</p>
            <h2 className="ov-title" style={{ color: '#ff1100', textShadow: '0 0 22px #ff2200, 0 0 55px #880000' }}>LEVEL 6</h2>
            <h3 className="ov-sub">The Dark Lord Awaits</h3>
            <p className="ov-tip">↑ ↓ ← → MOVE · SPACE = Nunchucks! · Dodge the hellfire!</p>
          </div>
        </div>
      )}

      {/* Game over */}
      {lives <= 0 && !levelClear && !showIntro && (
        <div className="overlay-panel overlay-gameover">
          <div className="overlay-box">
            <p className="ov-eyebrow">YOU HAVE BEEN DAMNED</p>
            <h2 className="ov-title" style={{ color: '#ff1100' }}>GAME OVER</h2>
            <h3 className="ov-sub">Score: {String(score).padStart(6, '0')}</h3>
            <button className="ov-btn" onClick={() => { livesRef.current = 3; setLives(3); }}>Respawn</button>
            <button className="ov-btn ov-btn-secondary" onClick={handleBack}>Restart Game</button>
          </div>
        </div>
      )}

      {/* Level clear */}
      {levelClear && (
        <div className="overlay-panel overlay-clear">
          <div className="overlay-box">
            <p className="ov-eyebrow">SATAN HAS BEEN SMASHED!</p>
            <h2 className="ov-title clear-score">{String(score).padStart(6, '0')}</h2>
            <h3 className="ov-sub">You destroyed the Dark Lord! Hell is yours! 💀</h3>
            <p className="ov-tip">Loading ending...</p>
          </div>
        </div>
      )}

      <div className="controls-hint">↑↓←→ Move &nbsp;·&nbsp; Space = Nunchucks! &nbsp;·&nbsp; Dodge the hellfire!</div>
      <button className="back-btn" onClick={handleBack}>↩ Menu</button>
    </div>
  );
}

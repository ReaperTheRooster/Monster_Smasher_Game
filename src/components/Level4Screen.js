import React, { useState, useEffect, useRef } from 'react';
import './Level4Screen.css';
import { sfxShoot, sfxBulletHit, sfxPlayerHurt, sfxLevelClear } from '../sfx';
import { startBgMusic, stopBgMusic } from '../bgMusic';
import { useGamepad } from '../hooks/useGamepad';

const KILL_GOAL = 20;
let eid = 0;

function makeMonster() {
  const side = Math.floor(Math.random() * 4);
  let x, y;
  if (side === 0)      { x = 10 + Math.random() * 80; y = 6; }
  else if (side === 1) { x = 91; y = 12 + Math.random() * 68; }
  else if (side === 2) { x = 10 + Math.random() * 80; y = 86; }
  else                 { x = 6;  y = 12 + Math.random() * 68; }
  return { id: ++eid, w: 72, h: 88, pts: 150, hp: 1, x, y,
    hasTail:    Math.random() < 0.35,
    hasMohawk:  Math.random() < 0.35,
    hasBigArms: Math.random() < 0.28,
  };
}

export default function Level4Screen({ onBack, onLevelComplete }) {
  const [score,        setScore]        = useState(0);
  const [killCount,    setKillCount]    = useState(0);
  const [lives,        setLives]        = useState(3);
  const [hitFlash,     setHitFlash]     = useState(false);
  const [isInvul,      setIsInvul]      = useState(false);
  const [enemies,      setEnemies]      = useState(() => [makeMonster(), makeMonster(), makeMonster()]);
  const [bullets,      setBullets]      = useState([]);
  const [greenBloods,  setGreenBloods]  = useState([]);
  const [splashes,     setSplashes]     = useState([]);
  const [playerPos,    setPlayerPos]    = useState({ x: 22, y: 60 });
  const [playerDir,    setPlayerDir]    = useState(1);
  const [isShooting,   setIsShooting]   = useState(false);
  const [levelClear,   setLevelClear]   = useState(false);
  const [victoryPhase, setVictoryPhase] = useState(0);

  const playerRef     = useRef({ x: 22, y: 60 });
  const enemiesRef    = useRef(enemies);
  const bulletsRef    = useRef([]);
  const keysRef       = useRef({});
  useGamepad(keysRef);
  const killRef       = useRef(0);
  const livesRef      = useRef(3);
  const rafRef        = useRef(null);
  const spaceHeldRef  = useRef(false);
  const shootIntRef   = useRef(null);
  const playerDirRef  = useRef(1);
  const clearRef      = useRef(false);
  const invulRef      = useRef(false);

  useEffect(() => { enemiesRef.current = enemies; }, [enemies]);

  useEffect(() => {
    startBgMusic('level4');
    return () => stopBgMusic();
  }, []);

  // Spawn up to 7 monsters at a time
  useEffect(() => {
    const t = setInterval(() => {
      if (clearRef.current) return;
      setEnemies(prev => {
        if (prev.length >= 7) return prev;
        return [...prev, makeMonster()];
      });
    }, 1800);
    return () => clearInterval(t);
  }, []);

  // Enemy proximity damage
  useEffect(() => {
    let atRef = null;
    const schedule = () => {
      atRef = setTimeout(() => {
        if (clearRef.current) { schedule(); return; }
        if (livesRef.current <= 0) { schedule(); return; }
        const { x: px, y: py } = playerRef.current;
        for (const e of enemiesRef.current) {
          const dx = e.x - px, dy = e.y - py;
          if (Math.sqrt(dx * dx + dy * dy) < 9 && !invulRef.current) {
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
      }, 1200);
    };
    schedule();
    return () => clearTimeout(atRef);
  }, []);

  // Main game loop — player movement + enemy chase + bullet movement
  useEffect(() => {
    const tick = () => {
      if (livesRef.current <= 0 && !clearRef.current) {
        rafRef.current = requestAnimationFrame(tick);
        return;
      }
      const k = keysRef.current;
      let { x, y } = playerRef.current;
      if (k['ArrowLeft'])  { x = Math.max(4,  x - 0.68); playerDirRef.current = -1; setPlayerDir(-1); }
      if (k['ArrowRight']) { x = Math.min(92, x + 0.68); playerDirRef.current =  1; setPlayerDir(1); }
      if (k['ArrowUp'])    y = Math.max(8,  y - 0.68);
      if (k['ArrowDown'])  y = Math.min(84, y + 0.68);
      playerRef.current = { x, y };
      setPlayerPos({ x, y });

      if (!clearRef.current) {
        setEnemies(prev => prev.map(e => {
          const dx = x - e.x, dy = y - e.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 0.5) return e;
          const spd = 0.045;
          return {
            ...e,
            x: Math.max(4, Math.min(93, e.x + (dx / dist) * spd)),
            y: Math.max(8, Math.min(85, e.y + (dy / dist) * spd)),
          };
        }));
      }

      // Move bullets, detect hits
      const hitIds = new Set();
      const movedBullets = bulletsRef.current
        .map(b => ({ ...b, x: b.x + b.vx, y: b.y + b.vy }))
        .filter(b => {
          if (b.x < 0 || b.x > 100 || b.y < 0 || b.y > 100) return false;
          for (const e of enemiesRef.current) {
            const dx = b.x - e.x, dy = b.y - e.y;
            if (Math.sqrt(dx * dx + dy * dy) < 6) { hitIds.add(e.id); return false; }
          }
          return true;
        });

      if (hitIds.size > 0 && !clearRef.current) {
        const killed   = enemiesRef.current.filter(e => hitIds.has(e.id));
        killed.forEach(() => sfxBulletHit());
        const surviving = enemiesRef.current.filter(e => !hitIds.has(e.id));
        enemiesRef.current = surviving;
        setEnemies(surviving);

        const newK = killRef.current + killed.length;
        killRef.current = newK;
        setKillCount(newK);
        setScore(s => s + killed.length * 150);

        // Green blood splatters
        const newGBs = killed.flatMap(e =>
          Array.from({ length: 12 }).map((_, i) => ({
            id: Date.now() + e.id * 100 + i,
            x: e.x + (Math.random() - 0.5) * 50,
            y: e.y + (Math.random() - 0.5) * 40,
            size: Math.round(14 + Math.random() * 28),
          }))
        );
        setGreenBloods(b => [...b, ...newGBs]);
        setTimeout(() => setGreenBloods(b => b.filter(bl => !newGBs.find(n => n.id === bl.id))), 2500);

        const pops = killed.map(e => ({ id: Date.now() + e.id, x: e.x, y: e.y, pts: 150 }));
        setSplashes(sp => [...sp, ...pops]);
        setTimeout(() => setSplashes(sp => sp.filter(s => !pops.find(p => p.id === s.id))), 900);

        if (newK >= KILL_GOAL) {
          sfxLevelClear();
          clearRef.current = true;
          setLevelClear(true);
          setVictoryPhase(1);
          setTimeout(() => setVictoryPhase(2), 2200);
          setTimeout(() => setVictoryPhase(3), 3600);
          setTimeout(() => setVictoryPhase(4), 5000);
        }
      }

      bulletsRef.current = movedBullets;
      setBullets([...movedBullets]);

      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  // Keyboard input + rapid fire
  useEffect(() => {

    const fireBullet = () => {
      if (!spaceHeldRef.current || clearRef.current || livesRef.current <= 0) return;
      sfxShoot();
      const { x: px, y: py } = playerRef.current;
      const vx = playerDirRef.current * 1.4;
      const nb = { id: Date.now() + Math.random() * 999, x: px + playerDirRef.current * 5, y: py - 1, vx, vy: 0 };
      bulletsRef.current = [...bulletsRef.current, nb];
      setBullets([...bulletsRef.current]);
    };

    const down = (e) => {
      keysRef.current[e.code] = true;
      if (e.code.startsWith('Arrow')) e.preventDefault();
      if (e.code === 'Space') {
        e.preventDefault();
        if (!spaceHeldRef.current) {
          spaceHeldRef.current = true;
          setIsShooting(true);
          fireBullet();
          shootIntRef.current = setInterval(fireBullet, 110);
        }
      }
    };
    const up = (e) => {
      keysRef.current[e.code] = false;
      if (e.code === 'Space') {
        spaceHeldRef.current = false;
        setIsShooting(false);
        clearInterval(shootIntRef.current);
      }
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      clearInterval(shootIntRef.current);
    };
  }, []);

  return (
    <div className="game-container l4-container">

      {/* ── HUD ── */}
      <div className="hud">
        <div className="hud-section">
          <span className="hud-label">SCORE</span>
          <span className="hud-value">{String(score).padStart(6, '0')}</span>
        </div>
        <div className="hud-center">
          <span className="level-name" style={{ color: '#44ff44', textShadow: '0 0 12px #00cc00' }}>LEVEL 4</span>
          <span className="level-sub"  style={{ color: 'rgba(100,255,100,0.8)' }}>Lock &amp; Load</span>
        </div>
        <div className="hud-section hud-right">
          <span className="hud-label">LIVES</span>
          <span className="hud-value lives-row">
            {Array.from({ length: lives }).map((_, i)           => <span key={i}     className="life-icon">❤️</span>)}
            {Array.from({ length: Math.max(0, 3 - lives) }).map((_, i) => <span key={'e'+i} className="life-icon" style={{ opacity: 0.2 }}>🖤</span>)}
          </span>
          <span className="hud-label" style={{ marginTop: 4 }}>{killCount}/{KILL_GOAL} KILLED</span>
        </div>
      </div>

      {/* ── Game World ── */}
      <div className="game-world l4-world">

        {/* Sky */}
        <div className="l4-sky" />

        {/* Mountains */}
        <div className="l4-mountain l4-mtn-1" />
        <div className="l4-mountain l4-mtn-2" />
        <div className="l4-mountain l4-mtn-3" />
        <div className="l4-mountain l4-mtn-4" />
        <div className="l4-mountain l4-mtn-5" />

        {/* Blood waterfall */}
        <div className="l4-blood-waterfall" />

        {/* Buildings */}
        <div className="l4-building l4-bld-1" />
        <div className="l4-building l4-bld-2" />
        <div className="l4-building l4-bld-3" />
        <div className="l4-building l4-bld-4" />
        <div className="l4-building l4-bld-5" />
        <div className="l4-building l4-bld-6" />
        <div className="l4-building l4-bld-7" />

        {/* Demon door remnants */}
        <div className="l4-demon-door l4-dd-l">
          <div className="l4-dd-glow" />
          <div className="l4-dd-eye" />
          <div className="l4-dd-rune l4-dr-1" />
          <div className="l4-dd-rune l4-dr-2" />
          <div className="l4-dd-rune l4-dr-3" />
        </div>
        <div className="l4-demon-door l4-dd-r">
          <div className="l4-dd-glow" />
          <div className="l4-dd-eye" />
          <div className="l4-dd-rune l4-dr-1" />
          <div className="l4-dd-rune l4-dr-2" />
          <div className="l4-dd-rune l4-dr-3" />
        </div>

        {/* Ground */}
        <div className="l4-ground">
          <div className="l4-gc l4-gc-1" />
          <div className="l4-gc l4-gc-2" />
          <div className="l4-gc l4-gc-3" />
        </div>

        {/* Green blood on ground */}
        {greenBloods.map(b => (
          <div key={b.id} className="l4-green-blood"
            style={{ left: `${b.x}%`, top: `${b.y}%`, width: b.size, height: Math.round(b.size * 0.65) }}
          />
        ))}

        {/* Bullets */}
        {bullets.map(b => (
          <div key={b.id} style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0, transform: `translate(${b.x}vw, ${b.y}vh)`, willChange: 'transform' }}>
            <div className="l4-bullet" style={{ transform: `translate(-50%,-50%) rotate(${Math.atan2(b.vy, b.vx) * 180 / Math.PI}deg)` }} />
          </div>
        ))}

        {/* ── Blue Monsters ── */}
        {enemies.map(e => (
          <div key={e.id} style={{ position: 'absolute', left: 0, top: 0, width: e.w, height: e.h, transform: `translate(calc(${e.x}vw - ${e.w/2}px), calc(${e.y}vh - ${e.h/2}px))`, willChange: 'transform' }}>
            <div className="l4-monster" style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }}>
            {/* Random traits */}
            {e.hasTail    && <div className="l4-m-tail" />}
            {e.hasMohawk  && <div className="l4-m-mohawk" />}
            {/* Arms — regular or oversized tattooed */}
            {!e.hasBigArms && <div className="l4-m-arm l4-m-arm-l" />}
            {!e.hasBigArms && <div className="l4-m-arm l4-m-arm-r" />}
            {e.hasBigArms && (
              <>
                <div className="l4-big-arm l4-big-arm-l"><div className="l4-tattoo" /></div>
                <div className="l4-big-arm l4-big-arm-r"><div className="l4-tattoo" /></div>
              </>
            )}
            {/* Head */}
            <div className="l4-m-head">
              <div className="l4-m-brow l4-m-brow-l" />
              <div className="l4-m-brow l4-m-brow-r" />
              <div className="l4-m-eye l4-m-eye-l"><div className="l4-m-pupil" /></div>
              <div className="l4-m-eye l4-m-eye-r"><div className="l4-m-pupil" /></div>
              <div className="l4-m-mouth">
                <div className="l4-m-tusk l4-m-tusk-l" />
                <div className="l4-m-tusk l4-m-tusk-r" />
              </div>
            </div>
            {/* Body */}
            <div className="l4-m-body" />
            {/* Legs */}
            <div className="l4-m-leg l4-m-leg-l" />
            <div className="l4-m-leg l4-m-leg-r" />
            </div>
          </div>
        ))}

        {hitFlash && <div className="hit-flash" />}

        {/* Score pops */}
        {splashes.map(s => (
          <div key={s.id} className="splash-pop" style={{ left: `${s.x}%`, top: `${s.y}%` }}>
            <span className="splash-wave">💚</span>
            <span className="splash-score">+{s.pts}</span>
          </div>
        ))}

        {/* ── Player — Blue Monster with Gun ── */}
        <div
          className={`l4-player-wrap${isShooting ? ' shooting' : ''}${isInvul ? ' invulnerable' : ''}`}
          style={{
            left: 0, top: 0,
            transform: `translate(calc(${playerPos.x}vw - 50%), calc(${playerPos.y}vh - 50%)) scaleX(${playerDir})`,
          }}
        >
          {/* Machine gun */}
          <div className="l4-gun">
            <div className="l4-gun-stock" />
            <div className="l4-gun-body">
              <div className="l4-gun-mag" />
            </div>
            <div className="l4-gun-barrel" />
            {isShooting && <div className="l4-muzzle-flash" />}
          </div>
          {/* Monster */}
          <div className="l4-p-hair" />
          <div className="l4-p-head">
            <div className="l4-p-brow l4-p-brow-l" />
            <div className="l4-p-brow l4-p-brow-r" />
            <div className="l4-p-eye l4-p-eye-l"><div className="l4-p-pupil" /></div>
            <div className="l4-p-eye l4-p-eye-r"><div className="l4-p-pupil" /></div>
            <div className="l4-p-mouth">
              <div className="l4-p-tusk l4-p-tusk-l" />
              <div className="l4-p-tusk l4-p-tusk-r" />
            </div>
          </div>
          <div className="l4-p-body" />
          <div className="l4-p-arm l4-p-arm-l" />
          <div className="l4-p-arm l4-p-arm-r" />
          <div className="l4-p-leg l4-p-leg-l" />
          <div className="l4-p-leg l4-p-leg-r" />
          <div className="l4-p-boot l4-p-boot-l" />
          <div className="l4-p-boot l4-p-boot-r" />
        </div>

      </div>{/* end game-world */}

      {/* ── Game over ── */}
      {lives <= 0 && !levelClear && (
        <div className="overlay-panel overlay-gameover">
          <div className="overlay-box">
            <p className="ov-eyebrow">YOU GOT SMASHED</p>
            <h2 className="ov-title" style={{ color: '#ff2222' }}>GAME OVER</h2>
            <h3 className="ov-sub">Score: {String(score).padStart(6,'0')}</h3>
            <button className="ov-btn" onClick={() => { livesRef.current = 3; setLives(3); }}>Respawn</button>
            <button className="ov-btn ov-btn-secondary" onClick={() => { stopBgMusic(); onBack(); }}>Restart Game</button>
          </div>
        </div>
      )}

      {/* ── Victory sequence ── */}
      {levelClear && (
        <div className={`l4-victory vp-${victoryPhase}`}>

          {/* Phase 1+: giant head fills screen, neck stays after head falls */}
          {victoryPhase >= 1 && (
            <div className="l4-vc-scene">
              {/* Head falls away on phase 2 */}
              <div className={`l4-vc-head-wrap${victoryPhase >= 2 ? ' head-falling' : ''}`}>
                <div className="l4-vc-banner">20 DOWN!</div>
                <div className="l4-vc-head">
                  <div className="l4-vc-horn l4-vc-horn-l" />
                  <div className="l4-vc-horn l4-vc-horn-r" />
                  <div className="l4-vc-brow l4-vc-brow-l" />
                  <div className="l4-vc-brow l4-vc-brow-r" />
                  <div className="l4-vc-eye l4-vc-eye-l" />
                  <div className="l4-vc-eye l4-vc-eye-r" />
                  <div className="l4-vc-mouth" />
                  <div className="l4-head-wound l4-hw-1" />
                  <div className="l4-head-wound l4-hw-2" />
                  <div className="l4-head-wound l4-hw-3" />
                  <div className="l4-head-drip l4-hd-1" />
                  <div className="l4-head-drip l4-hd-2" />
                  <div className="l4-head-drip l4-hd-3" />
                  <div className="l4-head-drip l4-hd-4" />
                </div>
              </div>
              {/* Neck stays fixed — blood jets spring upward after decapitation */}
              <div className="l4-vc-neck">
                <div className="l4-vc-hole l4-vh-1" />
                <div className="l4-vc-hole l4-vh-2" />
                <div className="l4-vc-hole l4-vh-3" />
                <div className="l4-vc-hole l4-vh-4" />
                <div className="l4-vc-hole l4-vh-5" />
                <div className="l4-vc-hole l4-vh-6" />
                {victoryPhase >= 2 && (
                  <>
                    <div className="l4-neck-spray l4-ns-1" />
                    <div className="l4-neck-spray l4-ns-2" />
                    <div className="l4-neck-spray l4-ns-3" />
                    <div className="l4-neck-spray l4-ns-4" />
                    <div className="l4-neck-spray l4-ns-5" />
                    <div className="l4-neck-gush" />
                  </>
                )}
              </div>
            </div>
          )}

          {/* Phase 3+: green blood flood with veins and bones */}
          {victoryPhase >= 3 && (
            <div className="l4-vc-flood">
              <div className="l4-vc-blob l4-vbl-1" />
              <div className="l4-vc-blob l4-vbl-2" />
              <div className="l4-vc-blob l4-vbl-3" />
              <div className="l4-vc-blob l4-vbl-4" />
              <div className="l4-vc-blob l4-vbl-5" />
              <div className="l4-vc-vein l4-vcv-1" />
              <div className="l4-vc-vein l4-vcv-2" />
              <div className="l4-vc-vein l4-vcv-3" />
              <div className="l4-vc-vein l4-vcv-4" />
              <div className="l4-vc-bone l4-vcb-1" />
              <div className="l4-vc-bone l4-vcb-2" />
              <div className="l4-vc-bone l4-vcb-3" />
            </div>
          )}

          {/* Phase 4: BYE BYE SH*T BAG — full screen slam */}
          {victoryPhase >= 4 && (
            <div className="l4-vc-endscreen">
              <div className="l4-bye-text">BYE BYE<br />SH*T BAG</div>
              <div className="l4-vc-done">
                <button className="ov-btn" onClick={() => { stopBgMusic(); onLevelComplete(); }}>Next Level →</button>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="controls-hint">↑↓←→ Move &nbsp;·&nbsp; Hold Space = Rapid Fire</div>
      <button className="back-btn" onClick={() => { stopBgMusic(); onBack(); }}>↩ Menu</button>
    </div>
  );
}

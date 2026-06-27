import React, { useState, useEffect, useRef } from 'react';
import './Level3Screen.css';
import { startBgMusic, stopBgMusic } from '../bgMusic';
import { sfxSmash, sfxKill, sfxBossHit, sfxBossDie, sfxPlayerHurt, sfxLevelClear } from '../sfx';
import { useGamepad } from '../hooks/useGamepad';

const GOAL_REGULAR = 9;
const BOSS_HP_MAX  = 6;
let eid = 0;

function makeMinion() {
  const side = Math.floor(Math.random() * 4);
  let x, y;
  if (side === 0)      { x = 10 + Math.random() * 80; y = 8; }
  else if (side === 1) { x = 88; y = 15 + Math.random() * 60; }
  else if (side === 2) { x = 10 + Math.random() * 80; y = 80; }
  else                 { x = 8;  y = 15 + Math.random() * 60; }
  return { id: ++eid, isBoss: false, isNPC: false, w: 60, h: 74, pts: 100, hp: 1, x, y,
    hasTail:    Math.random() < 0.35,
    hasMohawk:  Math.random() < 0.35,
    hasBigArms: Math.random() < 0.28,
  };
}

function makeDrunk() {
  const x = 18 + Math.random() * 64;
  const y = 48 + Math.random() * 26;
  const angle = Math.random() * Math.PI * 2;
  return { id: ++eid, isBoss: false, isNPC: true, w: 50, h: 68, pts: 50, hp: 1, x, y,
    vx: Math.cos(angle) * 0.022, vy: Math.sin(angle) * 0.012,
    hasTail:   Math.random() < 0.35,
    hasMohawk: Math.random() < 0.35,
  };
}

function makeBoss() {
  return {
    id: ++eid, isBoss: true, w: 130, h: 150, pts: 500,
    hp: BOSS_HP_MAX, x: 80, y: 45,
  };
}

export default function Level3Screen({ onBack, onLevelComplete }) {
  const [score,       setScore]       = useState(0);
  const [killCount,   setKillCount]   = useState(0);
  const [lives,       setLives]       = useState(3);
  const [hitFlash,    setHitFlash]    = useState(false);
  const [isInvul,     setIsInvul]     = useState(false);
  const [enemies,     setEnemies]     = useState(() => [makeMinion(), makeMinion(), makeMinion(), makeDrunk(), makeDrunk()]);
  const [splashes,    setSplashes]    = useState([]);
  const [bloods,      setBloods]      = useState([]);
  const [bloodFlash,  setBloodFlash]  = useState(false);
  const [showIntro,   setShowIntro]   = useState(true);
  const [isAttacking, setIsAttacking] = useState(false);
  const [levelClear,  setLevelClear]  = useState(false);
  const [bossSpawned, setBossSpawned] = useState(false);
  const [bossHp,      setBossHp]      = useState(BOSS_HP_MAX);
  const [bossSplit,   setBossSplit]   = useState(null);
  const [playerPos,   setPlayerPos]   = useState({ x: 50, y: 55 });
  const [bottles,     setBottles]     = useState([]);
  const [floorBloods, setFloorBloods] = useState([]);
  const [bossEntering,setBossEntering]= useState(false);

  const handleBack = () => { stopBgMusic(); onBack(); };

  const playerRef      = useRef({ x: 50, y: 55 });
  const enemiesRef     = useRef(enemies);
  const keysRef        = useRef({});
  useGamepad(keysRef);
  const cooldownRef    = useRef(false);
  const rafRef         = useRef(null);
  const killRef        = useRef(0);
  const livesRef       = useRef(3);
  const bossSpawnedRef = useRef(false);
  const bossHpRef      = useRef(BOSS_HP_MAX);
  const enemyAttackRef = useRef(null);
  const bottlesRef     = useRef([]);
  const invulRef       = useRef(false);
  const levelClearRef  = useRef(false);

  useEffect(() => { enemiesRef.current = enemies; }, [enemies]);

  // Intro countdown
  useEffect(() => {
    const t = setTimeout(() => { setShowIntro(false); startBgMusic('level3'); }, 2800);
    return () => clearTimeout(t);
  }, []);

  // Spawn minions until boss appears (max 5 regular at once)
  useEffect(() => {
    if (showIntro) return;
    const t = setInterval(() => {
      if (bossSpawnedRef.current) return;
      setEnemies(prev => {
        if (prev.filter(e => !e.isBoss && !e.isNPC).length >= 7) return prev;
        return [...prev, makeMinion()];
      });
    }, 2200);
    return () => clearInterval(t);
  }, [showIntro]);

  // Beer bottle throwing — a random minion throws every 3.5s
  useEffect(() => {
    if (showIntro) return;
    const t = setInterval(() => {
      if (livesRef.current <= 0) return;
      const minions = enemiesRef.current.filter(e => !e.isBoss && !e.isNPC);
      if (minions.length === 0) return;
      const thrower = minions[Math.floor(Math.random() * minions.length)];
      const { x: px, y: py } = playerRef.current;
      const dx = px - thrower.x, dy = py - thrower.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 2) return;
      const spd = 0.38;
      const nb = { id: Date.now(), x: thrower.x, y: thrower.y, vx: (dx/dist)*spd, vy: (dy/dist)*spd };
      bottlesRef.current = [...bottlesRef.current, nb];
      setBottles([...bottlesRef.current]);
    }, 2200);
    return () => clearInterval(t);
  }, [showIntro]);

  // Boss bottle throwing — faster, aimed at player
  useEffect(() => {
    if (showIntro) return;
    const t = setInterval(() => {
      if (livesRef.current <= 0) return;
      const boss = enemiesRef.current.find(e => e.isBoss);
      if (!boss) return;
      const { x: px, y: py } = playerRef.current;
      const dx = px - boss.x, dy = py - boss.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 2) return;
      const spd = 0.58;
      const nb = { id: Date.now() + 7777, x: boss.x, y: boss.y, vx: (dx/dist)*spd, vy: (dy/dist)*spd };
      bottlesRef.current = [...bottlesRef.current, nb];
      setBottles([...bottlesRef.current]);
    }, 1700);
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
          if (Math.sqrt(dx * dx + dy * dy) < (e.isBoss ? 17 : 10) && !invulRef.current) {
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
      }, 1000);
    };
    schedule();
    return () => clearTimeout(enemyAttackRef.current);
  }, [showIntro]);

  // Game loop — player moves, enemies chase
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
        if (e.isNPC) {
          let nx = e.x + e.vx, ny = e.y + e.vy;
          let nvx = e.vx, nvy = e.vy;
          if (nx < 10 || nx > 86) { nvx = -nvx; nx = Math.max(10, Math.min(86, nx)); }
          if (ny < 42 || ny > 78) { nvy = -nvy; ny = Math.max(42, Math.min(78, ny)); }
          return { ...e, x: nx, y: ny, vx: nvx, vy: nvy };
        }
        const dx = x - e.x, dy = y - e.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 0.5) return e;
        const spd = e.isBoss ? 0.038 : 0.052;
        const nx = Math.max(5, Math.min(92, e.x + (dx / dist) * spd));
        const ny = Math.max(8, Math.min(82, e.y + (dy / dist) * spd));
        return { ...e, x: nx, y: ny };
      }));

      // Move bottles
      const { x: bpx, y: bpy } = playerRef.current;
      const movedBottles = bottlesRef.current
        .map(b => ({ ...b, x: b.x + b.vx, y: b.y + b.vy }))
        .filter(b => {
          if (b.x < 1 || b.x > 99 || b.y < 5 || b.y > 92) return false;
          const dx = b.x - bpx, dy = b.y - bpy;
          if (Math.sqrt(dx * dx + dy * dy) < 5) {
            if (livesRef.current > 0 && !invulRef.current) {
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
            return false;
          }
          return true;
        });
      bottlesRef.current = movedBottles;
      setBottles([...movedBottles]);

      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [showIntro]);

  // Keyboard — movement + SPACE chainsaw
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

        setTimeout(() => {
          const { x: px, y: py } = playerRef.current;
          let newEnemies = [...enemiesRef.current];
          const pops          = [];
          const bloodSources  = [];
          let scoreGained     = 0;
          let regularKills    = 0;
          let bossKilled      = false;
          let bossKillPos     = null;

          for (let i = newEnemies.length - 1; i >= 0; i--) {
            const en   = newEnemies[i];
            const dx   = en.x - px, dy = en.y - py;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist >= (en.isBoss ? 28 : 26)) continue;

            bloodSources.push(en);

            if (en.isBoss) {
              const newHp = en.hp - 1;
              bossHpRef.current = newHp;
              setBossHp(newHp);
              if (newHp <= 0) {
                sfxBossDie();
                bossKilled  = true;
                bossKillPos = { x: en.x, y: en.y };
                scoreGained += en.pts;
                pops.push({ id: Date.now() + en.id, x: en.x, y: en.y, pts: en.pts });
                newEnemies.splice(i, 1);
              } else {
                sfxBossHit();
                newEnemies[i] = { ...en, hp: newHp };
              }
            } else if (en.isNPC) {
              sfxKill();
              scoreGained += en.pts;
              pops.push({ id: Date.now() + en.id, x: en.x, y: en.y, pts: en.pts });
              newEnemies.splice(i, 1);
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

            // Floor blood stains (permanent-ish 30s)
            const killedEnemies = bloodSources.filter(en => !en.isBoss || bossKilled);
            if (killedEnemies.length > 0) {
              const newFloor = killedEnemies.flatMap(en => [
                { id: Date.now() + en.id + 80000, x: en.x + (Math.random()-0.5)*10, y: 70 + Math.random()*12, size: 24 + Math.random()*34 },
                { id: Date.now() + en.id + 80001, x: en.x + (Math.random()-0.5)*14, y: 72 + Math.random()*10, size: 18 + Math.random()*28 },
              ]);
              setFloorBloods(f => [...f, ...newFloor]);
              setTimeout(() => setFloorBloods(f => f.filter(fb => !newFloor.find(n => n.id === fb.id))), 30000);
            }

            setBloodFlash(true);
            setTimeout(() => setBloodFlash(false), bossKilled ? 1600 : 280);

            const newBloods = bloodSources.flatMap(en => {
              const base  = Date.now() + en.id * 100;
              const count = bossKilled ? 65 : 14;
              const spread = bossKilled ? 150 : 48;
              return Array.from({ length: count }).map((_, i) => ({
                id:   base + i,
                x:    en.x + (Math.random() - 0.5) * spread,
                y:    en.y + (Math.random() - 0.5) * spread * 0.85,
                size: Math.round((bossKilled ? 95 : 32) * (0.4 + Math.random() * 1.1)),
              }));
            });
            setBloods(b => [...b, ...newBloods]);
            setTimeout(() => setBloods(b => b.filter(bl => !newBloods.find(n => n.id === bl.id))), bossKilled ? 5500 : 2000);

            if (bossKilled && bossKillPos) {
              sfxLevelClear();
              levelClearRef.current = true;
              setBossSplit(bossKillPos);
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

  return (
    <div className="game-container l3-container">

      {/* ── HUD ── */}
      <div className="hud">
        <div className="hud-section">
          <span className="hud-label">SCORE</span>
          <span className="hud-value">{String(score).padStart(6, '0')}</span>
        </div>
        <div className="hud-center">
          <span className="level-name" style={{color:'#ffaa00', textShadow:'0 0 12px #ff8800'}}>LEVEL 3</span>
          <span className="level-sub"  style={{color:'rgba(255,220,100,0.8)'}}>Dirty Demons</span>
        </div>
        <div className="hud-section hud-right">
          {bossSpawned && (
            <div className="l3-boss-hpbar">
              <span className="hud-label" style={{color:'#ff4400', marginBottom:3}}>BOSS HP</span>
              <div className="l3-boss-pips">
                {Array.from({ length: BOSS_HP_MAX }).map((_, i) => (
                  <div key={i} className={`l3-boss-pip ${i < bossHp ? 'pip-full' : 'pip-empty'}`} />
                ))}
              </div>
            </div>
          )}
          <span className="hud-label">LIVES</span>
          <span className="hud-value lives-row">
            {Array.from({ length: lives }).map((_, i) => <span key={i} className="life-icon">❤️</span>)}
            {Array.from({ length: Math.max(0, 3 - lives) }).map((_, i) => <span key={'e'+i} className="life-icon" style={{opacity:0.2}}>🖤</span>)}
          </span>
          <span className="hud-label" style={{marginTop:4}}>
            {bossSpawned ? 'BOSS FIGHT!' : `${killCount}/${GOAL_REGULAR} KILLED`}
          </span>
        </div>
      </div>

      {/* ── Game World ── */}
      <div className="game-world l3-world">

        {/* Ceiling + neon signs */}
        <div className="l3-ceiling">
          <div className="l3-neon l3-neon-beer">BEER</div>
          <div className="l3-neon l3-neon-bar">DIRTY DEMONS</div>
          <div className="l3-neon l3-neon-live">LIVE MUSIC</div>
          <div className="l3-lamp l3-lamp-1" />
          <div className="l3-lamp l3-lamp-2" />
          <div className="l3-lamp l3-lamp-3" />
        </div>

        {/* Bar back wall */}
        <div className="l3-bar-back">
          <div className="l3-mirror" />
          <div className="l3-bottles">
            {[1,2,3,4,5,6,7,8].map(i => <div key={i} className={`l3-bottle l3-btl-${i}`} />)}
          </div>
          <div className="l3-bar-counter" />
        </div>

        {/* Pole stage — left */}
        <div className="l3-stage l3-stage-left">
          <div className="l3-pole" />
          <div className="l3-dancer">
            <div className="l3-d-horns" />
            <div className="l3-d-head" />
            <div className="l3-d-chest" />
            <div className="l3-d-boob l3-d-boob-l" />
            <div className="l3-d-boob l3-d-boob-r" />
            <div className="l3-d-arm l3-d-arm-l" />
            <div className="l3-d-arm l3-d-arm-r" />
            <div className="l3-d-pants" />
            <div className="l3-d-leg l3-d-leg-l" />
            <div className="l3-d-leg l3-d-leg-r" />
          </div>
          <div className="l3-stage-platform" />
          <div className="l3-stage-light l3-sl-pink" />
        </div>

        {/* Pole stage — right */}
        <div className="l3-stage l3-stage-right">
          <div className="l3-pole" />
          <div className="l3-dancer l3-dancer-alt">
            <div className="l3-d-horns l3-d-horns-2" />
            <div className="l3-d-head" />
            <div className="l3-d-chest l3-d-chest-2" />
            <div className="l3-d-boob l3-d-boob-l" />
            <div className="l3-d-boob l3-d-boob-r" />
            <div className="l3-d-arm l3-d-arm-l" />
            <div className="l3-d-arm l3-d-arm-r" />
            <div className="l3-d-pants l3-d-pants-2" />
            <div className="l3-d-leg l3-d-leg-l" />
            <div className="l3-d-leg l3-d-leg-r" />
          </div>
          <div className="l3-stage-platform" />
          <div className="l3-stage-light l3-sl-blue" />
        </div>

        {/* Pool table */}
        <div className="l3-pool-table">
          <div className="l3-pool-felt" />
          <div className="l3-pool-ball l3-pb-1" />
          <div className="l3-pool-ball l3-pb-2" />
          <div className="l3-pool-ball l3-pb-3" />
        </div>

        {/* Bar stools */}
        <div className="l3-stools">
          {[1,2,3,4,5].map(i => <div key={i} className={`l3-stool l3-st-${i}`} />)}
        </div>

        {/* Floor planks */}
        <div className="l3-floor" />

        {/* ── Floor blood stains ── */}
        {floorBloods.map(f => (
          <div key={f.id} className="l3-floor-blood"
            style={{ left:`${f.x}%`, top:`${f.y}%`, width:f.size, height:Math.round(f.size * 0.45) }}
          />
        ))}

        {/* ── Thrown beer bottles ── */}
        {bottles.map(b => (
          <div key={b.id} className="l3-thrown-bottle"
            style={{ left:`${b.x}%`, top:`${b.y}%` }}
          />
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
              zIndex: 25,
            }}
          >
            <div
              className={`enemy ${e.isBoss ? 'l3-enemy-boss' : e.isNPC ? 'l3-drunk' : 'l3-enemy-minion'}`}
              style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }}
            >
            {/* Random features: tail, mohawk, big arms */}
            {!e.isBoss && e.hasTail   && <div className="l3-m-tail" />}
            {!e.isBoss && e.hasMohawk && <div className="l3-m-mohawk" />}
            {!e.isBoss && !e.isNPC && e.hasBigArms && (
              <>
                <div className="l3-big-arm l3-big-arm-l"><div className="l3-tattoo" /></div>
                <div className="l3-big-arm l3-big-arm-r"><div className="l3-tattoo" /></div>
              </>
            )}
            {/* Minion arms + knife + brows */}
            {!e.isBoss && !e.isNPC && <div className="l3-m-arm l3-m-arm-l" />}
            {!e.isBoss && !e.isNPC && <div className="l3-m-arm l3-m-arm-r" />}
            {!e.isBoss && !e.isNPC && <div className="l3-knife" />}
            {!e.isBoss && !e.isNPC && <div className="l3-m-brow l3-m-brow-l" />}
            {!e.isBoss && !e.isNPC && <div className="l3-m-brow l3-m-brow-r" />}
            {/* Eyes */}
            <div className="l3-e-eye l3-e-eye-l"><div className="l3-e-pupil" /></div>
            <div className="l3-e-eye l3-e-eye-r"><div className="l3-e-pupil" /></div>
            {/* Boss big swinging arms + bat */}
            {e.isBoss && (
              <>
                <div className="l3-boss-arm l3-boss-arm-l" />
                <div className="l3-boss-arm l3-boss-arm-r">
                  <div className="l3-boss-bat" />
                </div>
              </>
            )}
            {/* Horns on boss */}
            {e.isBoss && <><div className="l3-boss-horn l3-bh-l"/><div className="l3-boss-horn l3-bh-r"/></>}
            {/* Boss bloody cowboy hat */}
            {e.isBoss && (
              <div className="l3-boss-hat">
                <div className="l3-boss-hat-crown" />
                <div className="l3-boss-hat-brim" />
                <div className="l3-boss-hat-blood l3-hb-1" />
                <div className="l3-boss-hat-blood l3-hb-2" />
                <div className="l3-boss-hat-blood l3-hb-3" />
              </div>
            )}
            {/* Teeth */}
            <div className="l3-e-mouth" />
            {/* Boss floating HP */}
            {e.isBoss && (
              <div className="l3-boss-floating-hp">
                {Array.from({ length: BOSS_HP_MAX }).map((_, i) => (
                  <div key={i} className={`l3-boss-pip-sm ${i < e.hp ? 'pip-full' : 'pip-empty'}`} />
                ))}
              </div>
            )}
            </div>
          </div>
        ))}

        {hitFlash   && <div className="hit-flash" />}
        {bloodFlash && <div className="blood-flash" />}

        {bloods.map(b => (
          <div key={b.id} className="blood-splatter"
            style={{ left:`${b.x}%`, top:`${b.y}%`, width:b.size, height:b.size }}
          />
        ))}

        {splashes.map(s => (
          <div key={s.id} className="splash-pop" style={{ left:`${s.x}%`, top:`${s.y}%` }}>
            <span className="splash-wave">🩸</span>
            <span className="splash-score">+{s.pts}</span>
          </div>
        ))}

        {/* ── Boss split animation ── */}
        {bossSplit && (
          <div className="l3-split-wrap"
               style={{ left:`${bossSplit.x}%`, top:`${bossSplit.y}%` }}>
            <div className="l3-split-top" />
            <div className="l3-split-bottom" />
            <div className="l3-split-gush" />
            <div className="l3-split-gush l3-split-gush-2" />
            <div className="l3-split-gush l3-split-gush-3" />
            <div className="l3-split-gush l3-split-gush-4" />
            <div className="l3-split-blob l3-sb-1" />
            <div className="l3-split-blob l3-sb-2" />
            <div className="l3-split-blob l3-sb-3" />
            <div className="l3-split-blob l3-sb-4" />
            <div className="l3-split-blob l3-sb-5" />
            <div className="l3-split-blob l3-sb-6" />
          </div>
        )}

        {/* ── Boss entrance cinematic ── */}
        {bossEntering && (
          <div className="l3-boss-entry-overlay">
            <div className="l3-entry-flash" />
            <div className="l3-entry-crack l3-ec-1" />
            <div className="l3-entry-crack l3-ec-2" />
            <div className="l3-entry-crack l3-ec-3" />
            <div className="l3-entry-quote">YOU MESS WITH MY BAR?!</div>
          </div>
        )}

        {/* ── Captain Monster — chainsaw ── */}
        <div
          className={`monster-wrap${isAttacking ? ' attacking' : ''}${isInvul ? ' invulnerable' : ''}`}
          style={{ left: 0, top: 0, transform: `translate(calc(${playerPos.x}vw - 50%), calc(${playerPos.y}vh - 50%))` }}
        >
          <div className="monster">
            {/* Chainsaw replaces hammer */}
            <div className="m-chainsaw">
              <div className="m-cs-engine" />
              <div className="m-cs-bar">
                <div className="m-cs-chain" />
                <div className="m-cs-tip" />
              </div>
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
            <h2 className="ov-title" style={{color:'#ffaa00', textShadow:'0 0 20px #ff8800, 0 0 50px #cc6600'}}>LEVEL 3</h2>
            <h3 className="ov-sub">Dirty Demons</h3>
            <p className="ov-tip">↑ ↓ ← → to MOVE · SPACE to CHAINSAW!</p>
          </div>
        </div>
      )}

      {/* ── Game over ── */}
      {lives <= 0 && !levelClear && !showIntro && (
        <div className="overlay-panel overlay-gameover">
          <div className="overlay-box">
            <p className="ov-eyebrow">YOU GOT STABBED</p>
            <h2 className="ov-title" style={{color:'#ff2222'}}>GAME OVER</h2>
            <h3 className="ov-sub">Score: {String(score).padStart(6,'0')}</h3>
            <button className="ov-btn" onClick={() => { livesRef.current = 3; setLives(3); }}>Respawn</button>
            <button className="ov-btn ov-btn-secondary" onClick={handleBack}>Restart Game</button>
          </div>
        </div>
      )}

      {/* ── Level clear ── */}
      {levelClear && (
        <div className="overlay-panel overlay-clear">
          <div className="overlay-box">
            <p className="ov-eyebrow">BAR CLEARED!</p>
            <h2 className="ov-title clear-score">{String(score).padStart(6,'0')}</h2>
            <h3 className="ov-sub">The fat bastard is in two pieces 🩸</h3>
            {onLevelComplete && (
              <button className="ov-btn" style={{ marginBottom: 8 }} onClick={() => { stopBgMusic(); onLevelComplete(); }}>
                NEXT LEVEL →
              </button>
            )}
            <button className="ov-btn" onClick={handleBack}>Back to Menu</button>
          </div>
        </div>
      )}

      <div className="controls-hint">↑↓←→ Move &nbsp;·&nbsp; Space Chainsaw</div>
      <button className="back-btn" onClick={handleBack}>↩ Menu</button>
    </div>
  );
}

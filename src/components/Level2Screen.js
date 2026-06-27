import React, { useState, useEffect, useRef } from 'react';
import './Level2Screen.css';
import { startBgMusic, stopBgMusic } from '../bgMusic';
import { sfxSmash, sfxKill, sfxBossHit, sfxBossDie, sfxPlayerHurt, sfxLevelClear } from '../sfx';
import { useGamepad } from '../hooks/useGamepad';

// ── Saw blade enemy types — bigger & greyer ────────────────────
const SAW_TYPES = [
  { type: 'saw', w: 75,  h: 75,  pts:  75 },
  { type: 'saw', w: 100, h: 100, pts: 125 },
  { type: 'saw', w: 130, h: 130, pts: 200 },
  { type: 'saw', w: 160, h: 160, pts: 300 },
];

const SAW_COLORS = ['#888888', '#aaaaaa', '#999999', '#bbbbbb', '#777777'];
const GOAL_REGULAR = 9;
const BOSS_HP_MAX  = 3;
let eid = 0;

function makeBoss2() {
  const angle = Math.random() * Math.PI * 2;
  return {
    id: ++eid, isBoss: true, w: 150, h: 150, pts: 600,
    hp: BOSS_HP_MAX, x: 50, y: 38,
    vx: Math.cos(angle) * 0.018, vy: Math.sin(angle) * 0.018,
    hasTail:    Math.random() < 0.55,
    hasMohawk:  Math.random() < 0.55,
    hasBigArms: Math.random() < 0.55,
  };
}

function makeSaw() {
  const mt = SAW_TYPES[Math.floor(Math.random() * SAW_TYPES.length)];
  const color = SAW_COLORS[Math.floor(Math.random() * SAW_COLORS.length)];
  const side = Math.floor(Math.random() * 4);
  let x, y;
  if (side === 0)      { x = 10 + Math.random() * 80; y = 8; }
  else if (side === 1) { x = 88; y = 15 + Math.random() * 60; }
  else if (side === 2) { x = 10 + Math.random() * 80; y = 80; }
  else                 { x = 8;  y = 15 + Math.random() * 60; }
  const angle = Math.random() * Math.PI * 2;
  const spd = 0.062 + Math.random() * 0.078; // noticeably faster than level 1
  return { id: ++eid, ...mt, color, x, y, vx: Math.cos(angle) * spd, vy: Math.sin(angle) * spd };
}

// ── Spoke helper ───────────────────────────────────────────────
function Spokes({ cx, cy, innerR, outerR, count, color, width }) {
  return Array.from({ length: count }).map((_, i) => {
    const a = (i / count) * Math.PI * 2;
    return (
      <line key={i}
        x1={cx + Math.cos(a) * innerR} y1={cy + Math.sin(a) * innerR}
        x2={cx + Math.cos(a) * outerR} y2={cy + Math.sin(a) * outerR}
        stroke={color || '#777'} strokeWidth={width || 2}
      />
    );
  });
}

// ── Cylinder chambers helper ───────────────────────────────────
function Chambers({ cx, cy, outerR, count }) {
  return Array.from({ length: count }).map((_, i) => {
    const a = (i / count) * Math.PI * 2;
    return (
      <circle key={i}
        cx={cx + Math.cos(a) * outerR} cy={cy + Math.sin(a) * outerR}
        r="4" fill="#1a1a1a" stroke="#666" strokeWidth="1.5"
      />
    );
  });
}

// ── Big Detailed Motorcycle SVG ────────────────────────────────
function MotorcycleSVG({ shooting }) {
  return (
    <svg viewBox="0 0 820 460" xmlns="http://www.w3.org/2000/svg" className="l2-moto-svg">

      {/* ====== REAR WHEEL ====== */}
      <circle cx="148" cy="360" r="92" fill="#0e0e0e" stroke="#333" strokeWidth="8"/>
      <circle cx="148" cy="360" r="76" fill="none" stroke="#2a2a2a" strokeWidth="5"/>
      <circle cx="148" cy="360" r="60" fill="none" stroke="#666" strokeWidth="4"/>
      <circle cx="148" cy="360" r="22" fill="#444" stroke="#777" strokeWidth="4"/>
      <circle cx="148" cy="360" r="9"  fill="#222"/>
      <Spokes cx={148} cy={360} innerR={22} outerR={60} count={18} color="#777" width={2}/>

      {/* ====== FRONT WHEEL ====== */}
      <circle cx="672" cy="360" r="86" fill="#0e0e0e" stroke="#333" strokeWidth="8"/>
      <circle cx="672" cy="360" r="71" fill="none" stroke="#2a2a2a" strokeWidth="5"/>
      <circle cx="672" cy="360" r="56" fill="none" stroke="#666" strokeWidth="4"/>
      <circle cx="672" cy="360" r="20" fill="#444" stroke="#777" strokeWidth="4"/>
      <circle cx="672" cy="360" r="8"  fill="#222"/>
      <Spokes cx={672} cy={360} innerR={20} outerR={56} count={18} color="#777" width={2}/>

      {/* ====== SWING ARM ====== */}
      <path d="M148,356 Q190,308 232,292" fill="none" stroke="#444" strokeWidth="16" strokeLinecap="round"/>
      <path d="M153,368 Q194,320 232,306" fill="none" stroke="#333" strokeWidth="10" strokeLinecap="round"/>

      {/* ====== MAIN FRAME (painted red / chrome) ====== */}
      {/* Backbone */}
      <path d="M232,292 L278,244 L318,226 L448,216 L562,230"
            fill="none" stroke="#cc1500" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M232,292 L278,244 L318,226 L448,216 L562,230"
            fill="none" stroke="#ff3300" strokeWidth="7" strokeLinecap="round" strokeOpacity="0.45"/>
      {/* Seat post */}
      <path d="M278,244 L276,316" fill="none" stroke="#aa1200" strokeWidth="14" strokeLinecap="round"/>
      {/* Rear struts */}
      <path d="M205,276 L148,268" fill="none" stroke="#881200" strokeWidth="10" strokeLinecap="round"/>
      <path d="M210,290 L148,284" fill="none" stroke="#881200" strokeWidth="10" strokeLinecap="round"/>
      {/* Down tube */}
      <path d="M318,226 L314,318" fill="none" stroke="#aa1200" strokeWidth="14" strokeLinecap="round"/>
      {/* Engine cradle bottom */}
      <path d="M276,322 Q340,344 430,340 Q480,338 520,320"
            fill="none" stroke="#882200" strokeWidth="12" strokeLinecap="round"/>

      {/* ====== FRONT FORKS (long chopper rake) ====== */}
      {/* Fork tubes */}
      <path d="M562,230 L634,124 L672,274" fill="none" stroke="#bbb" strokeWidth="14" strokeLinecap="round"/>
      <path d="M556,236 L628,130 L666,280" fill="none" stroke="#888" strokeWidth="10" strokeLinecap="round"/>
      {/* Chrome lower slider legs */}
      <rect x="624" y="270" width="16" height="96" rx="8" fill="#aaa" stroke="#ddd" strokeWidth="2.5"
            transform="rotate(-20,632,318)"/>
      <rect x="648" y="270" width="16" height="96" rx="8" fill="#999" stroke="#ccc" strokeWidth="2.5"
            transform="rotate(-20,656,318)"/>
      {/* Steering head */}
      <ellipse cx="562" cy="230" rx="16" ry="22" fill="#888" stroke="#bbb" strokeWidth="3"/>
      {/* Triple trees */}
      <rect x="536" y="220" width="52" height="11" rx="5" fill="#999" stroke="#ccc" strokeWidth="2"/>
      <rect x="536" y="232" width="52" height="11" rx="5" fill="#888" stroke="#aaa" strokeWidth="2"/>

      {/* ====== APE-HANGER HANDLEBARS ====== */}
      <path d="M548,226 L534,110 L506,102" fill="none" stroke="#999" strokeWidth="10" strokeLinecap="round"/>
      <path d="M566,226 L580,110 L618,102" fill="none" stroke="#999" strokeWidth="10" strokeLinecap="round"/>
      {/* Grips */}
      <rect x="494" y="97"  width="24" height="12" rx="6" fill="#111" stroke="#555" strokeWidth="2"/>
      <rect x="608" y="97"  width="24" height="12" rx="6" fill="#111" stroke="#555" strokeWidth="2"/>
      {/* Throttle/brake lines */}
      <path d="M494,104 L482,116" stroke="#888" strokeWidth="4" strokeLinecap="round"/>
      <path d="M618,104 L630,116" stroke="#888" strokeWidth="4" strokeLinecap="round"/>
      {/* Headlight */}
      <circle cx="628" cy="154" r="26" fill="#222" stroke="#888" strokeWidth="3.5"/>
      <circle cx="628" cy="154" r="19" fill="#111" stroke="#666" strokeWidth="2"/>
      <ellipse cx="623" cy="149" rx="9"  ry="7"  fill="rgba(255,220,100,0.45)"/>

      {/* ====== V-TWIN ENGINE ====== */}
      {/* Cases */}
      <rect x="298" y="258" width="218" height="84" rx="14" fill="#1e1e1e" stroke="#555" strokeWidth="3.5"/>
      <rect x="304" y="264" width="206" height="72" rx="12" fill="#252525"/>
      {/* Rocker highlight edge */}
      <path d="M298,266 Q407,254 516,266" fill="none" stroke="#444" strokeWidth="2"/>
      {/* Front cylinder */}
      <path d="M430,258 L460,168 L490,168 L460,258 Z" fill="#2e2e2e" stroke="#666" strokeWidth="2.5"/>
      {[176,187,198,209,220,231,242,252].map((y, i) => (
        <rect key={i} x="444" y={y} width="34" height="6" rx="2.5" fill="#3a3a3a" stroke="#666" strokeWidth="1.2"/>
      ))}
      {/* Rear cylinder */}
      <path d="M348,258 L350,164 L382,164 L384,258 Z" fill="#2e2e2e" stroke="#666" strokeWidth="2.5"/>
      {[172,183,194,205,216,227,238,250].map((y, i) => (
        <rect key={i} x="342" y={y} width="48" height="6" rx="2.5" fill="#3a3a3a" stroke="#666" strokeWidth="1.2"/>
      ))}
      {/* Cylinder heads */}
      <rect x="344" y="154" width="46" height="18" rx="7" fill="#3a3a3a" stroke="#777" strokeWidth="2.5"/>
      <rect x="446" y="154" width="48" height="18" rx="7" fill="#3a3a3a" stroke="#777" strokeWidth="2.5"/>
      {/* Rocker covers */}
      <path d="M346,154 Q367,146 388,154" fill="#555" stroke="#888" strokeWidth="2"/>
      <path d="M448,154 Q472,146 492,154" fill="#555" stroke="#888" strokeWidth="2"/>
      {/* Spark plug wires */}
      <path d="M362,154 Q358,140 350,132" fill="none" stroke="#cc0000" strokeWidth="3" strokeLinecap="round"/>
      <path d="M468,154 Q462,140 454,132" fill="none" stroke="#cc0000" strokeWidth="3" strokeLinecap="round"/>
      {/* Primary cover */}
      <ellipse cx="314" cy="298" rx="26" ry="34" fill="#2a2a2a" stroke="#666" strokeWidth="3"/>
      <ellipse cx="314" cy="298" rx="18" ry="25" fill="#222" stroke="#555" strokeWidth="2"/>
      <circle  cx="314" cy="298" r="10"  fill="#333" stroke="#777" strokeWidth="2"/>
      <circle  cx="314" cy="298" r="4"   fill="#111"/>
      {/* Oil tank */}
      <ellipse cx="490" cy="295" rx="20" ry="24" fill="#222" stroke="#555" strokeWidth="2.5"/>
      <rect x="490" y="274" width="6" height="10" rx="3" fill="#888" stroke="#aaa" strokeWidth="1.5"/>

      {/* ====== EXHAUST PIPES (stacked, chrome) ====== */}
      <path d="M428,292 Q370,322 340,344 Q286,374 204,372 Q166,372 148,364"
            fill="none" stroke="#bbb" strokeWidth="13" strokeLinecap="round"/>
      <path d="M428,292 Q370,322 340,344 Q286,374 204,372 Q166,372 148,364"
            fill="none" stroke="#ddd" strokeWidth="5"  strokeLinecap="round" strokeOpacity="0.5"/>
      <path d="M448,296 Q385,328 355,350 Q300,380 214,378 Q172,378 148,370"
            fill="none" stroke="#aaa" strokeWidth="13" strokeLinecap="round"/>
      <path d="M448,296 Q385,328 355,350 Q300,380 214,378 Q172,378 148,370"
            fill="none" stroke="#ccc" strokeWidth="5"  strokeLinecap="round" strokeOpacity="0.5"/>
      {/* End caps */}
      <ellipse cx="148" cy="364" rx="11" ry="6" fill="#777" stroke="#aaa" strokeWidth="2" transform="rotate(-8,148,364)"/>
      <ellipse cx="148" cy="370" rx="11" ry="6" fill="#666" stroke="#999" strokeWidth="2" transform="rotate(-8,148,370)"/>
      {/* Heat wrap on pipes */}
      {[0,1,2,3,4,5].map(i => (
        <path key={i} d={`M${380+i*10},330 Q${383+i*10},324 ${386+i*10},330`}
              fill="none" stroke="#888" strokeWidth="4" strokeLinecap="round"/>
      ))}

      {/* ====== GAS TANK ====== */}
      <path d="M286,228 Q368,200 460,204 Q508,206 528,220 Q518,248 496,254 Q448,264 362,260 Q304,256 286,242 Z"
            fill="#cc1800"/>
      <path d="M292,232 Q368,206 458,210 Q504,212 522,224 Q512,244 492,249 Q448,258 364,255 Q308,252 292,240 Z"
            fill="#dd2200"/>
      {/* Tank highlight */}
      <path d="M305,232 Q380,212 456,216 Q488,218 505,226 Q466,216 388,214 Q325,214 305,232 Z"
            fill="rgba(255,120,60,0.3)"/>
      {/* Flame paint */}
      <path d="M308,234 Q318,222 328,234 Q338,222 348,234 Q358,222 368,234"
            fill="none" stroke="#ff8800" strokeWidth="3.5" opacity="0.85"/>
      <path d="M376,230 Q386,218 396,230 Q406,218 416,230"
            fill="none" stroke="#ffaa00" strokeWidth="3"   opacity="0.75"/>
      {/* Skull decal on tank */}
      <circle cx="456" cy="232" r="12" fill="rgba(0,0,0,0.4)"/>
      <circle cx="452" cy="229" r="3" fill="rgba(255,255,200,0.6)"/>
      <circle cx="460" cy="229" r="3" fill="rgba(255,255,200,0.6)"/>
      <path d="M450,235 Q456,240 462,235" fill="none" stroke="rgba(255,255,200,0.5)" strokeWidth="2"/>
      {/* Gas cap */}
      <circle cx="410" cy="212" r="11" fill="#777" stroke="#aaa" strokeWidth="2.5"/>
      <circle cx="410" cy="212" r="5"  fill="#555"/>

      {/* ====== SEAT ====== */}
      <path d="M274,236 Q338,220 438,218 Q438,235 330,242 Q274,244 274,236 Z"
            fill="#0e0e0e" stroke="#333" strokeWidth="2.5"/>
      <path d="M282,230 Q360,218 428,217" fill="none" stroke="#333" strokeWidth="2" strokeDasharray="7,5"/>
      {/* Passenger / sissy bar area */}
      <path d="M202,242 Q250,230 274,232 Q274,246 248,248 Q202,250 202,242 Z"
            fill="#0e0e0e" stroke="#333" strokeWidth="2.5"/>
      {/* Sissy bar */}
      <path d="M230,240 L223,152 L230,147 L237,152 L230,240" fill="none" stroke="#999" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/>
      <ellipse cx="230" cy="144" rx="16" ry="11" fill="none" stroke="#999" strokeWidth="6"/>

      {/* ====== FENDERS ====== */}
      {/* Rear */}
      <path d="M148,268 Q168,250 204,244 Q184,260 180,276 Q166,282 148,276 Z" fill="#cc1800" stroke="#881100" strokeWidth="2"/>
      <ellipse cx="150" cy="274" rx="9" ry="5.5" fill="#ff1100" stroke="#cc0000" strokeWidth="1"/>
      {/* Front */}
      <path d="M640,276 Q672,264 702,276 Q700,290 672,291 Q646,290 640,276 Z" fill="#cc1800" stroke="#881100" strokeWidth="2"/>

      {/* ====== FOOTPEGS ====== */}
      <line x1="448" y1="342" x2="482" y2="342" stroke="#888" strokeWidth="9" strokeLinecap="round"/>
      <rect x="478" y="336" width="20" height="13" rx="3" fill="#666" stroke="#999" strokeWidth="2"/>
      <line x1="284" y1="328" x2="262" y2="333" stroke="#888" strokeWidth="9" strokeLinecap="round"/>
      <rect x="244" y="328" width="20" height="13" rx="3" fill="#666" stroke="#999" strokeWidth="2"/>
      <line x1="214" y1="322" x2="190" y2="322" stroke="#777" strokeWidth="7" strokeLinecap="round"/>

      {/* ============================================================ */}
      {/* ====== PASSENGER — MONSTER GIRL (big & detailed) ====== */}
      {/* ============================================================ */}

      {/* Legs */}
      <path d="M198,246 Q184,284 175,322" stroke="#d4895a" strokeWidth="18" strokeLinecap="round"/>
      <path d="M253,246 Q264,284 272,322" stroke="#d4895a" strokeWidth="18" strokeLinecap="round"/>
      {/* Boots */}
      <path d="M172,326 L154,338 L160,352 L182,350 L184,332 Z" fill="#111" stroke="#333" strokeWidth="2"/>
      <path d="M274,326 L290,338 L285,352 L264,350 L262,332 Z" fill="#111" stroke="#333" strokeWidth="2"/>
      {/* Boot buckles */}
      <rect x="158" y="340" width="14" height="6" rx="2" fill="#888" stroke="#aaa" strokeWidth="1.5"/>
      <rect x="268" y="340" width="14" height="6" rx="2" fill="#888" stroke="#aaa" strokeWidth="1.5"/>

      {/* Torso base */}
      <path d="M190,172 Q225,160 262,172 L264,246 Q225,254 190,246 Z" fill="#d4895a"/>

      {/* === BIG CHEST === */}
      {/* Left breast — large and rounded */}
      <ellipse cx="204" cy="200" rx="27" ry="30" fill="#d4895a"/>
      {/* Right breast */}
      <ellipse cx="248" cy="200" rx="27" ry="30" fill="#d4895a"/>
      {/* Underboob shading */}
      <path d="M186,216 Q204,228 225,224 Q226,224 226,224" fill="none" stroke="#bb7040" strokeWidth="3"/>
      <path d="M266,216 Q248,228 226,224" fill="none" stroke="#bb7040" strokeWidth="3"/>
      {/* Cleavage center crease */}
      <path d="M225,180 Q226,210 226,218" fill="none" stroke="#bb7040" strokeWidth="3.5"/>
      {/* Bikini top — tiny triangles */}
      <path d="M184,190 Q204,230 225,218 Q206,232 184,210 Z" fill="#ff1166"/>
      <path d="M268,190 Q248,230 226,218 Q245,232 268,210 Z" fill="#ff1166"/>
      {/* Bikini strap across */}
      <path d="M184,190 Q226,184 268,190" fill="none" stroke="#ff1166" strokeWidth="5"/>
      {/* Shoulder straps */}
      <path d="M192,188 L197,168" stroke="#ff1166" strokeWidth="4"/>
      <path d="M260,188 L256,168" stroke="#ff1166" strokeWidth="4"/>
      {/* Bow at center strap */}
      <path d="M218,184 Q226,178 234,184" fill="none" stroke="#ff44aa" strokeWidth="3"/>
      <circle cx="226" cy="183" r="3.5" fill="#ff44aa"/>

      {/* Midriff / belly */}
      <path d="M194,224 Q226,232 258,224 Q260,246 256,246 Q226,254 196,246 Q194,246 194,224 Z"
            fill="#d4895a"/>
      {/* Abs hint */}
      <path d="M222,228 Q226,236 230,228" fill="none" stroke="#bb7040" strokeWidth="2.5"/>
      {/* Navel */}
      <circle cx="226" cy="236" r="4.5" fill="#bb7040"/>
      <circle cx="226" cy="236" r="2"   fill="#aa6030"/>
      {/* Navel piercing */}
      <circle cx="226" cy="232" r="3" fill="#ffcc00" stroke="#ddaa00" strokeWidth="1"/>

      {/* Bikini bottom */}
      <path d="M192,246 Q226,254 260,246 L260,264 Q226,272 192,264 Z" fill="#ff1166"/>
      {/* Hip curves */}
      <path d="M188,246 Q178,258 184,272" fill="none" stroke="#bb7040" strokeWidth="3.5"/>
      <path d="M264,246 Q274,258 268,272" fill="none" stroke="#bb7040" strokeWidth="3.5"/>
      {/* Side ties on bikini */}
      <path d="M190,250 Q185,244 182,252" fill="none" stroke="#ff44aa" strokeWidth="4" strokeLinecap="round"/>
      <path d="M262,250 Q267,244 270,252" fill="none" stroke="#ff44aa" strokeWidth="4" strokeLinecap="round"/>

      {/* Arm around rider's waist */}
      <path d="M262,214 Q298,224 318,218 Q330,214 334,222" fill="none" stroke="#d4895a" strokeWidth="16" strokeLinecap="round"/>
      {/* Hand */}
      <circle cx="336" cy="224" r="12" fill="#d4895a"/>
      {/* Finger lines */}
      <path d="M328,222 L330,232 M334,220 L336,230 M340,222 L342,232" stroke="#bb7040" strokeWidth="2" strokeLinecap="round"/>

      {/* Passenger head */}
      <ellipse cx="226" cy="140" rx="32" ry="30" fill="#d4895a"/>

      {/* Wild purple hair — big and flowing */}
      {/* Back mass */}
      <path d="M196,130 Q175,108 170,78 Q180,90 188,98 Q185,116 198,128 Z" fill="#5500aa"/>
      <path d="M196,130 Q178,102 176,68 Q188,80 194,92 Q190,112 198,128 Z" fill="#6600cc"/>
      {/* Flowing behind head */}
      <path d="M194,138 Q160,145 138,168 Q154,155 166,152 Q182,148 196,142 Z" fill="#5500aa"/>
      <path d="M258,134 Q282,145 286,174 Q272,158 260,150 Q258,142 258,134 Z" fill="#4400aa"/>
      {/* Top of head */}
      <path d="M198,112 Q226,96 254,112 Q244,103 226,100 Q208,103 198,112 Z" fill="#5500aa"/>
      {/* Loose strand at front */}
      <path d="M196,128 Q188,136 192,148" fill="none" stroke="#7700ee" strokeWidth="5" strokeLinecap="round"/>
      <path d="M256,128 Q264,136 260,148" fill="none" stroke="#7700ee" strokeWidth="5" strokeLinecap="round"/>
      {/* Hair highlights */}
      <path d="M202,104 Q226,97 250,104" fill="none" stroke="#aa44ff" strokeWidth="3" opacity="0.7"/>
      <path d="M198,116 Q226,110 254,116" fill="none" stroke="#9933ff" strokeWidth="2" opacity="0.5"/>

      {/* Monster girl face */}
      {/* Glowing magenta eyes */}
      <ellipse cx="213" cy="139" rx="9" ry="8" fill="#440022"/>
      <ellipse cx="239" cy="139" rx="9" ry="8" fill="#440022"/>
      <ellipse cx="213" cy="139" rx="7" ry="6.5" fill="#ff0066"/>
      <ellipse cx="239" cy="139" rx="7" ry="6.5" fill="#ff0066"/>
      <ellipse cx="213" cy="139" rx="3.5" ry="4.5" fill="#110011"/>
      <ellipse cx="239" cy="139" rx="3.5" ry="4.5" fill="#110011"/>
      <circle cx="216" cy="136" r="2.5" fill="rgba(255,220,255,0.7)"/>
      <circle cx="242" cy="136" r="2.5" fill="rgba(255,220,255,0.7)"/>
      <ellipse cx="213" cy="139" rx="9" ry="8" fill="none" stroke="#ff44aa" strokeWidth="1.5"/>
      <ellipse cx="239" cy="139" rx="9" ry="8" fill="none" stroke="#ff44aa" strokeWidth="1.5"/>
      {/* Lashes */}
      <path d="M204,134 L201,127 M208,133 L206,126 M214,132 L214,125" stroke="#220011" strokeWidth="2" strokeLinecap="round"/>
      <path d="M228,132 L226,125 M232,132 L234,125 M238,134 L240,127" stroke="#220011" strokeWidth="2" strokeLinecap="round"/>
      {/* Eyebrows */}
      <path d="M204,132 Q213,125 222,129" fill="none" stroke="#330033" strokeWidth="3.5" strokeLinecap="round"/>
      <path d="M228,129 Q237,125 246,132" fill="none" stroke="#330033" strokeWidth="3.5" strokeLinecap="round"/>
      {/* Nose */}
      <path d="M222,149 Q226,153 230,149" fill="none" stroke="#bb7040" strokeWidth="3"/>
      {/* Fangy grin */}
      <path d="M208,158 Q226,170 244,158 Q232,166 226,166 Q220,166 208,158 Z" fill="#880022"/>
      <line x1="213" y1="158" x2="212" y2="168" stroke="white" strokeWidth="3" strokeLinecap="round"/>
      <line x1="220" y1="158" x2="219" y2="171" stroke="white" strokeWidth="3" strokeLinecap="round"/>
      <line x1="226" y1="158" x2="227" y2="171" stroke="white" strokeWidth="3" strokeLinecap="round"/>
      <line x1="233" y1="158" x2="234" y2="168" stroke="white" strokeWidth="3" strokeLinecap="round"/>
      {/* Blush */}
      <ellipse cx="205" cy="150" rx="10" ry="5" fill="rgba(255,80,120,0.35)"/>
      <ellipse cx="247" cy="150" rx="10" ry="5" fill="rgba(255,80,120,0.35)"/>
      {/* Small horns */}
      <polygon points="210,114 201,88 218,112" fill="#8800aa" stroke="#bb00ee" strokeWidth="1.5"/>
      <polygon points="242,114 251,88 234,112" fill="#8800aa" stroke="#bb00ee" strokeWidth="1.5"/>


      {/* ============================================================ */}
      {/* ====== SCARY MONSTER RIDER ====== */}
      {/* ============================================================ */}

      {/* Legs */}
      <path d="M305,244 Q288,286 272,332" stroke="#0e5c28" strokeWidth="22" strokeLinecap="round"/>
      <path d="M303,250 Q286,290 270,336" stroke="#0a4018" strokeWidth="14" strokeLinecap="round"/>
      <circle cx="284" cy="290" r="16" fill="#0a3015" stroke="#0e4820" strokeWidth="3"/>
      <path d="M268,336 L250,348 L256,362 L278,360 L280,340 Z" fill="#111" stroke="#333" strokeWidth="2"/>
      <rect x="254" y="348" width="16" height="7" rx="2" fill="#888" stroke="#aaa" strokeWidth="1.5"/>

      <path d="M382,244 Q416,284 460,336" stroke="#0e5c28" strokeWidth="22" strokeLinecap="round"/>
      <path d="M380,250 Q414,288 458,340" stroke="#0a4018" strokeWidth="14" strokeLinecap="round"/>
      <circle cx="426" cy="294" r="16" fill="#0a3015" stroke="#0e4820" strokeWidth="3"/>
      <path d="M460,340 L475,350 L472,362 L453,362 L452,342 Z" fill="#111" stroke="#333" strokeWidth="2"/>
      <rect x="456" y="350" width="16" height="7" rx="2" fill="#888" stroke="#aaa" strokeWidth="1.5"/>

      {/* Torso — leather jacket */}
      <path d="M296,158 Q344,140 396,145 L406,244 Q344,256 292,250 Z" fill="#0e5c28"/>
      {/* Jacket lapels */}
      <path d="M296,158 L314,182 L342,164" fill="#0a4018" stroke="#0e5022" strokeWidth="1.5"/>
      <path d="M396,145 L379,168 L355,155" fill="#0a4018" stroke="#0e5022" strokeWidth="1.5"/>
      {/* Zipper */}
      <path d="M344,152 L346,244" fill="none" stroke="#222" strokeWidth="4" strokeDasharray="6,5"/>
      {/* Chest chain */}
      <path d="M300,177 Q345,186 390,175" fill="none" stroke="#999" strokeWidth="5" strokeDasharray="9,4"/>
      <circle cx="300" cy="177" r="6" fill="#888" stroke="#aaa" strokeWidth="1.5"/>
      <circle cx="390" cy="175" r="6" fill="#888" stroke="#aaa" strokeWidth="1.5"/>
      {/* Hell patch */}
      <rect x="302" y="190" width="34" height="24" rx="4" fill="#880000" stroke="#cc0000" strokeWidth="2"/>
      <text x="308" y="206" fill="#ff2200" fontSize="9" fontWeight="bold" fontFamily="sans-serif">HELL</text>
      {/* Belt */}
      <rect x="296" y="238" width="110" height="12" rx="4" fill="#1a1a1a" stroke="#555" strokeWidth="2"/>
      <rect x="336" y="236" width="18" height="16" rx="3" fill="#888" stroke="#bbb" strokeWidth="2.5"/>
      {/* Belt skull */}
      <circle cx="345" cy="244" r="5" fill="#333"/>
      <circle cx="343" cy="242" r="1.5" fill="#888"/>
      <circle cx="347" cy="242" r="1.5" fill="#888"/>

      {/* Arms */}
      {!shooting ? (
        <>
          <path d="M392,172 Q465,148 512,112" fill="none" stroke="#0e5c28" strokeWidth="20" strokeLinecap="round"/>
          <path d="M390,180 Q462,158 509,120" fill="none" stroke="#0a4018" strokeWidth="14" strokeLinecap="round"/>
          <circle cx="512" cy="112" r="13" fill="#0e0e0e" stroke="#333" strokeWidth="2"/>
          <path d="M390,190 Q462,168 506,130" fill="none" stroke="#0e5c28" strokeWidth="20" strokeLinecap="round"/>
          <path d="M388,198 Q460,178 503,138" fill="none" stroke="#0a4018" strokeWidth="14" strokeLinecap="round"/>
          <circle cx="506" cy="130" r="13" fill="#0e0e0e" stroke="#333" strokeWidth="2"/>
        </>
      ) : (
        <>
          {/* Left arm stays on bar */}
          <path d="M390,190 Q462,168 506,130" fill="none" stroke="#0e5c28" strokeWidth="20" strokeLinecap="round"/>
          <path d="M388,198 Q460,178 503,138" fill="none" stroke="#0a4018" strokeWidth="14" strokeLinecap="round"/>
          <circle cx="506" cy="130" r="13" fill="#0e0e0e" stroke="#333" strokeWidth="2"/>
          {/* Right arm raised, gun pointed at viewer */}
          <path d="M392,172 Q348,140 304,108 Q278,88 252,66" fill="none" stroke="#0e5c28" strokeWidth="20" strokeLinecap="round"/>
          <path d="M390,180 Q346,148 302,116 Q276,96 250,74"  fill="none" stroke="#0a4018" strokeWidth="14" strokeLinecap="round"/>
          {/* Gloved fist */}
          <circle cx="249" cy="68" r="15" fill="#0e0e0e" stroke="#333" strokeWidth="2"/>

          {/* ====== BIG DETAILED REVOLVER ====== */}
          {/* Handle / grip — large */}
          <path d="M232,76 L218,108 Q214,120 224,123 L246,118 Q256,115 255,106 L246,70 Z"
                fill="#3a2010" stroke="#5a3020" strokeWidth="2.5"/>
          {/* Wood grip panels */}
          <path d="M224,82 L214,108 Q215,118 224,120 L240,116 Q249,113 248,105 L242,76 Z"
                fill="#5a3820"/>
          {/* Grip screws */}
          <circle cx="230" cy="90"  r="4" fill="#999" stroke="#ccc" strokeWidth="1"/>
          <circle cx="234" cy="108" r="4" fill="#999" stroke="#ccc" strokeWidth="1"/>
          {/* Grip checkering lines */}
          {[86,93,100,107,114].map((y,i) => (
            <path key={i} d={`M${220+i*1},${y} L${240-i*0.5},${y}`} fill="none" stroke="#2a1808" strokeWidth="1.5"/>
          ))}
          {/* Frame */}
          <rect x="186" y="58" width="70" height="24" rx="5" fill="#666" stroke="#aaa" strokeWidth="3"/>
          <rect x="190" y="62" width="62" height="16" rx="3" fill="#777"/>
          {/* Frame top rail */}
          <rect x="190" y="58" width="62" height="7"  rx="3" fill="#888" stroke="#bbb" strokeWidth="1.5"/>
          {/* LONG BARREL */}
          <rect x="96"  y="60" width="92" height="16" rx="4" fill="#555" stroke="#999" strokeWidth="3"/>
          <rect x="100" y="63" width="86" height="10" rx="2" fill="#666"/>
          {/* Barrel top rib */}
          <rect x="102" y="60" width="82" height="5"  rx="2" fill="#999" stroke="#bbb" strokeWidth="1.5"/>
          {/* Barrel underlug */}
          <rect x="104" y="74" width="60" height="6"  rx="3" fill="#555" stroke="#888" strokeWidth="1.5"/>
          {/* Muzzle crown */}
          <rect x="88"  y="58" width="14" height="20" rx="3" fill="#444" stroke="#888" strokeWidth="2.5"/>
          <circle cx="95" cy="68" r="6" fill="#111" stroke="#555" strokeWidth="2.5"/>
          <circle cx="95" cy="68" r="3" fill="#0a0a0a"/>
          {/* Big cylinder */}
          <ellipse cx="224" cy="68" rx="17" ry="15" fill="#555" stroke="#aaa" strokeWidth="3"/>
          <ellipse cx="224" cy="68" rx="12" ry="10" fill="#444" stroke="#888" strokeWidth="1.5"/>
          <Chambers cx={224} cy={68} outerR={8} count={6}/>
          <circle cx="224" cy="68" r="4" fill="#222" stroke="#777" strokeWidth="1.5"/>
          {/* Cylinder crane/latch */}
          <path d="M224,54 L218,46 L222,44 L228,52 Z" fill="#555" stroke="#888" strokeWidth="1.5"/>
          {/* Hammer */}
          <path d="M250,60 L262,46 L257,43 L248,56 Z" fill="#555" stroke="#aaa" strokeWidth="2"/>
          <rect x="253" y="43" width="10" height="5" rx="2" fill="#666" stroke="#aaa" strokeWidth="1.5"/>
          {/* Trigger */}
          <path d="M238,78 L233,96" stroke="#aaa" strokeWidth="5" strokeLinecap="round"/>
          {/* Trigger guard */}
          <path d="M232,80 Q227,92 232,101 Q238,105 244,101 Q248,92 244,80"
                fill="none" stroke="#888" strokeWidth="3.5"/>
          {/* Ejector rod under barrel */}
          <line x1="104" y1="78" x2="186" y2="78" stroke="#888" strokeWidth="3" strokeLinecap="round"/>

          {/* ====== MASSIVE MUZZLE FLASH ====== */}
          {/* Outer glow ring */}
          <circle cx="92" cy="68" r="42" fill="rgba(255,140,0,0.25)"/>
          <circle cx="92" cy="68" r="30" fill="rgba(255,180,0,0.45)"/>
          <circle cx="92" cy="68" r="20" fill="rgba(255,220,100,0.75)"/>
          {/* White hot core */}
          <circle cx="92" cy="68" r="12" fill="rgba(255,255,240,0.95)"/>
          {/* Long main spike left */}
          <polygon points="92,68 30,52 68,68 30,84" fill="#ffdd00" opacity="0.92"/>
          {/* Secondary spikes */}
          <polygon points="92,68 42,38 76,60"   fill="#ff8800" opacity="0.88"/>
          <polygon points="92,68 42,98 76,76"   fill="#ff8800" opacity="0.88"/>
          <polygon points="92,68 56,28 82,58"   fill="#ffcc00" opacity="0.8"/>
          <polygon points="92,68 56,108 82,78"  fill="#ffcc00" opacity="0.8"/>
          <polygon points="92,68 22,62 60,65"   fill="#ffffff"  opacity="0.6"/>
          <polygon points="92,68 22,74 60,71"   fill="#ffffff"  opacity="0.6"/>
          {/* Hot barrel shimmer */}
          <rect x="100" y="60" width="86" height="16" rx="3" fill="rgba(255,180,0,0.28)"/>
          {/* Smoke */}
          <path d="M72,52 Q55,40 44,22"  fill="none" stroke="rgba(220,220,220,0.55)" strokeWidth="7" strokeLinecap="round"/>
          <path d="M68,58 Q48,48 34,32"  fill="none" stroke="rgba(200,200,200,0.45)" strokeWidth="5" strokeLinecap="round"/>
          <path d="M65,66 Q44,62 28,50"  fill="none" stroke="rgba(180,180,180,0.35)" strokeWidth="4" strokeLinecap="round"/>
          {/* Ejected casing */}
          <ellipse cx="256" cy="44" rx="5" ry="10" fill="#cc8800" stroke="#ffaa00" strokeWidth="1.5" transform="rotate(30,256,44)"/>
        </>
      )}

      {/* Neck */}
      <rect x="330" y="150" width="34" height="20" rx="7" fill="#0e5c28"/>

      {/* ====== RIDER HEAD ====== */}
      <ellipse cx="347" cy="116" rx="46" ry="43" fill="#0e5c28"/>
      {/* Head shading top */}
      <path d="M301,116 Q347,78 393,116 Q388,96 347,92 Q306,96 301,116 Z" fill="#0a4018"/>

      {/* === MASSIVE CURVED HORNS === */}
      {/* Left horn — big twisted */}
      <path d="M308,96 Q282,64 270,28 Q284,48 298,58 Q304,76 314,90 Z" fill="#cc0000" stroke="#ff2200" strokeWidth="2.5"/>
      <path d="M308,96 Q284,66 273,32 Q286,50 298,62 Q305,78 314,90 Z" fill="#990000"/>
      <path d="M280,54 Q282,38 290,28" fill="none" stroke="#ff5500" strokeWidth="3" opacity="0.65"/>
      {/* Left inner horn detail */}
      <path d="M305,92 Q288,70 280,44" fill="none" stroke="#ee0000" strokeWidth="2" opacity="0.5"/>

      {/* Right horn */}
      <path d="M386,96 Q412,64 424,28 Q410,48 396,58 Q390,76 380,90 Z" fill="#cc0000" stroke="#ff2200" strokeWidth="2.5"/>
      <path d="M386,96 Q410,66 421,32 Q408,50 396,62 Q389,78 380,90 Z" fill="#990000"/>
      <path d="M414,54 Q412,38 404,28" fill="none" stroke="#ff5500" strokeWidth="3" opacity="0.65"/>
      <path d="M389,92 Q406,70 414,44" fill="none" stroke="#ee0000" strokeWidth="2" opacity="0.5"/>

      {/* Brow ridge */}
      <path d="M301,106 Q347,93 393,106 Q376,97 347,95 Q318,97 301,106 Z" fill="#0a3015"/>

      {/* === GLOWING RED EYES === */}
      <ellipse cx="326" cy="116" rx="16" ry="14" fill="#3a0000"/>
      <ellipse cx="368" cy="116" rx="16" ry="14" fill="#3a0000"/>
      <ellipse cx="326" cy="116" rx="13" ry="11" fill="#ff1100"/>
      <ellipse cx="368" cy="116" rx="13" ry="11" fill="#ff1100"/>
      {/* Slit pupils */}
      <ellipse cx="326" cy="116" rx="5"  ry="9"  fill="#0a0000"/>
      <ellipse cx="368" cy="116" rx="5"  ry="9"  fill="#0a0000"/>
      {/* Shine */}
      <circle cx="330" cy="111" r="3.5" fill="rgba(255,200,100,0.75)"/>
      <circle cx="372" cy="111" r="3.5" fill="rgba(255,200,100,0.75)"/>
      {/* Glow rings */}
      <ellipse cx="326" cy="116" rx="16" ry="14" fill="none" stroke="#ff3300" strokeWidth="2.5" opacity="0.85"/>
      <ellipse cx="368" cy="116" rx="16" ry="14" fill="none" stroke="#ff3300" strokeWidth="2.5" opacity="0.85"/>

      {/* Eyebrows */}
      <path d="M309,104 Q326,95 343,103" fill="none" stroke="#0a2010" strokeWidth="7" strokeLinecap="round"/>
      <path d="M351,103 Q368,95 385,104" fill="none" stroke="#0a2010" strokeWidth="7" strokeLinecap="round"/>

      {/* Nose */}
      <path d="M338,126 Q347,133 356,126" fill="none" stroke="#0a3015" strokeWidth="4"/>
      <circle cx="340" cy="128" r="6" fill="#0a3015"/>
      <circle cx="354" cy="128" r="6" fill="#0a3015"/>

      {/* Mouth — huge fanged snarl */}
      <path d="M310,140 Q347,158 384,140 Q368,153 347,154 Q326,153 310,140 Z" fill="#550000"/>
      <path d="M312,140 Q347,156 382,140" fill="none" stroke="#cc0000" strokeWidth="2.5"/>
      {/* Big fangs top */}
      <polygon points="318,141 314,164 324,164" fill="white"/>
      <polygon points="335,142 332,167 340,167" fill="white"/>
      <polygon points="347,142 344,168 352,168" fill="white"/>
      <polygon points="360,142 358,167 366,167" fill="white"/>
      <polygon points="376,141 372,164 380,164" fill="white"/>
      {/* Bottom fangs */}
      <polygon points="326,153 324,143 331,143" fill="ivory" opacity="0.85"/>
      <polygon points="347,155 344,144 352,144" fill="ivory" opacity="0.85"/>
      <polygon points="368,153 366,143 374,143" fill="ivory" opacity="0.85"/>
      {/* Green drool */}
      <path d="M347,156 Q346,172 344,182" fill="none" stroke="rgba(80,255,80,0.7)" strokeWidth="4" strokeLinecap="round"/>

      {/* Scars */}
      <path d="M303,109 Q310,118 306,128" fill="none" stroke="#0a3015" strokeWidth="3" opacity="0.75"/>
      <path d="M385,108 Q379,117 383,127" fill="none" stroke="#0a3015" strokeWidth="3" opacity="0.75"/>

      {/* Bandana */}
      <path d="M304,148 Q347,157 390,148 Q376,165 347,168 Q318,165 304,148 Z" fill="#880000" stroke="#cc0000" strokeWidth="2"/>
      <path d="M320,148 Q347,155 374,148" fill="none" stroke="#aa0000" strokeWidth="1.5" strokeDasharray="5,4"/>

      {/* Sunglasses */}
      <path d="M309,113 Q326,107 343,113 Q326,122 309,113 Z" fill="#0a0a0a" stroke="#333" strokeWidth="2.5"/>
      <path d="M351,113 Q368,107 385,113 Q368,122 351,113 Z" fill="#0a0a0a" stroke="#333" strokeWidth="2.5"/>
      <line x1="343" y1="113" x2="351" y2="113" stroke="#444" strokeWidth="4"/>
      {/* Lens shine */}
      <path d="M313,110 Q326,108 340,110" fill="none" stroke="rgba(160,180,255,0.35)" strokeWidth="3"/>
      <path d="M355,110 Q368,108 382,110" fill="none" stroke="rgba(160,180,255,0.35)" strokeWidth="3"/>

    </svg>
  );
}

export default function Level2Screen({ onBack, onLevelComplete }) {
  const [cinPhase, setCinPhase] = useState('riding');
  const [cinDone,  setCinDone]  = useState(false);

  const [score,       setScore]       = useState(0);
  const [killCount,   setKillCount]   = useState(0);
  const [lives,       setLives]       = useState(3);
  const [hitFlash,    setHitFlash]    = useState(false);
  const [isInvul,     setIsInvul]     = useState(false);
  const [enemies,     setEnemies]     = useState(() => [makeSaw(), makeSaw(), makeSaw()]);
  const [splashes,    setSplashes]    = useState([]);
  const [bloods,      setBloods]      = useState([]);
  const [bloodFlash,  setBloodFlash]  = useState(false);
  const [showIntro,   setShowIntro]   = useState(false);
  const [isAttacking, setIsAttacking] = useState(false);
  const [levelClear,  setLevelClear]  = useState(false);
  const [playerPos,   setPlayerPos]   = useState({ x: 50, y: 55 });
  const [bossSpawned, setBossSpawned] = useState(false);
  const [bossHp,      setBossHp]      = useState(BOSS_HP_MAX);
  const [bossSplit,   setBossSplit]   = useState(null);
  const [geysers,     setGeysers]     = useState([]);
  const [trailParts,  setTrailParts]  = useState([]);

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
  const bossSpawnedRef = useRef(false);
  const bossHpRef      = useRef(BOSS_HP_MAX);
  const invulRef       = useRef(false);
  const levelClearRef  = useRef(false);

  useEffect(() => { enemiesRef.current = enemies; }, [enemies]);

  useEffect(() => {
    const t1 = setTimeout(() => setCinPhase('talking'),   2400);
    const t2 = setTimeout(() => setCinPhase('shooting'),  4400);
    const t3 = setTimeout(() => setCinPhase('blood'),     5000);
    const t4 = setTimeout(() => setCinPhase('bloodfade'), 5900);
    const t5 = setTimeout(() => { setCinDone(true); setShowIntro(true); }, 7000);
    const t6 = setTimeout(() => { setShowIntro(false); startBgMusic('level2'); }, 9800);
    return () => [t1, t2, t3, t4, t5, t6].forEach(clearTimeout);
  }, []);

  const gameActive = cinDone && !showIntro;

  useEffect(() => {
    if (!gameActive) return;
    const t = setInterval(() => {
      if (bossSpawnedRef.current) return;
      setEnemies(prev => prev.filter(e => !e.isBoss).length >= 10 ? prev : [...prev, makeSaw()]);
    }, 1800);
    return () => clearInterval(t);
  }, [gameActive]);

  // Lava geysers — random floor hazards every 3-7s
  useEffect(() => {
    if (!gameActive) return;
    let timeout;
    const scheduleGeyser = () => {
      timeout = setTimeout(() => {
        if (livesRef.current <= 0) { scheduleGeyser(); return; }
        const gid = Date.now();
        const gx = 8 + Math.random() * 84;
        setGeysers(g => [...g, { id: gid, x: gx }]);
        // damage checks at 400ms, 900ms, 1400ms into geyser lifetime
        [400, 900, 1400].forEach(delay => {
          setTimeout(() => {
            if (livesRef.current <= 0) return;
            const { x: px, y: py } = playerRef.current;
            if (Math.abs(px - gx) < 9 && py > 58 && !invulRef.current) {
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
          }, delay);
        });
        setTimeout(() => setGeysers(g => g.filter(g2 => g2.id !== gid)), 2000);
        scheduleGeyser();
      }, 3000 + Math.random() * 4000);
    };
    scheduleGeyser();
    return () => clearTimeout(timeout);
  }, [gameActive]);

  // Blood trails — snapshot saw positions every 110ms
  useEffect(() => {
    if (!gameActive) return;
    const t = setInterval(() => {
      const now = Date.now();
      setTrailParts(prev => {
        const alive = prev.filter(p => now - p.born < 550);
        const newTrails = enemiesRef.current
          .filter(e => !e.isBoss && Math.random() < 0.65)
          .map(e => ({
            id: now + e.id + Math.random(),
            x: e.x + (Math.random() - 0.5) * e.w * 0.5,
            y: e.y + (Math.random() - 0.5) * e.h * 0.5,
            size: Math.round(5 + Math.random() * 10),
            born: now,
          }));
        return [...alive, ...newTrails].slice(-90);
      });
    }, 110);
    return () => clearInterval(t);
  }, [gameActive]);

  useEffect(() => {
    if (!gameActive) return;
    const scheduleAttack = () => {
      enemyAttackRef.current = setTimeout(() => {
        const alive = enemiesRef.current;
        if (alive.length === 0 || livesRef.current <= 0) { scheduleAttack(); return; }
        const idx = attackerIdxRef.current % alive.length;
        attackerIdxRef.current += 1;
        const attacker = alive[idx];
        const { x: px, y: py } = playerRef.current;
        const dx = attacker.x - px, dy = attacker.y - py;
        if (Math.sqrt(dx * dx + dy * dy) < 16 && !invulRef.current) {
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
      }, 2000);
    };
    scheduleAttack();
    return () => clearTimeout(enemyAttackRef.current);
  }, [gameActive]);

  useEffect(() => {
    if (!gameActive) return;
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
  }, [gameActive]);

  useEffect(() => {
    const down = (e) => {
      keysRef.current[e.code] = true;
      if (e.code.startsWith('Arrow')) e.preventDefault();
      if (e.code === 'Space') {
        e.preventDefault();
        if (cooldownRef.current || !gameActive) return;
        cooldownRef.current = true;
        setIsAttacking(true);
        sfxSmash();
        setTimeout(() => {
          const { x: px, y: py } = playerRef.current;
          const regularHits = [], bossHits = [];
          let newEnemies = [];
          const splitSaws = [];

          for (const en of enemiesRef.current) {
            const dx = en.x - px, dy = en.y - py;
            if (Math.sqrt(dx * dx + dy * dy) < (en.isBoss ? 28 : 26)) {
              if (en.isBoss) {
                bossHits.push(en);
              } else {
                regularHits.push(en);
                if (en.w >= 130) {
                  const a1 = Math.random() * Math.PI * 2;
                  const a2 = a1 + Math.PI * (0.7 + Math.random() * 0.6);
                  const sp = 0.1 + Math.random() * 0.06;
                  splitSaws.push(
                    { id: ++eid, type:'saw', w:75, h:75, pts:75, color:en.color, x:en.x+2, y:en.y-2, vx:Math.cos(a1)*sp, vy:Math.sin(a1)*sp },
                    { id: ++eid, type:'saw', w:75, h:75, pts:75, color:en.color, x:en.x-2, y:en.y+2, vx:Math.cos(a2)*sp, vy:Math.sin(a2)*sp }
                  );
                }
              }
            } else {
              newEnemies.push(en);
            }
          }

          newEnemies = [...newEnemies, ...splitSaws];

          let scoreGained = regularHits.reduce((s, en) => s + en.pts, 0);
          let bossKillPos = null;

          for (const en of bossHits) {
            const newHp = en.hp - 1;
            bossHpRef.current = newHp;
            setBossHp(newHp);
            if (newHp <= 0) {
              sfxBossDie();
              scoreGained += en.pts;
              bossKillPos = { x: en.x, y: en.y };
            } else {
              sfxBossHit();
              newEnemies.push({ ...en, hp: newHp });
            }
          }

          if (regularHits.length > 0) regularHits.forEach(() => sfxKill());

          if (regularHits.length > 0 || bossHits.length > 0) {
            if (scoreGained > 0) setScore(s => s + scoreGained);

            if (regularHits.length > 0) {
              const newK = killRef.current + regularHits.length;
              killRef.current = newK;
              setKillCount(newK);
              if (newK >= GOAL_REGULAR && !bossSpawnedRef.current) {
                bossSpawnedRef.current = true;
                setBossSpawned(true);
                bossHpRef.current = BOSS_HP_MAX;
                setBossHp(BOSS_HP_MAX);
                newEnemies.push(makeBoss2());
              }
            }

            if (bossKillPos) {
              sfxLevelClear();
              levelClearRef.current = true;
              setBossSplit(bossKillPos);
              setTimeout(() => setLevelClear(true), 2800);
            }

            const allHits = [...regularHits, ...bossHits.filter(en => en.hp - 1 <= 0)];
            const pops = allHits.map(en => ({ id: Date.now() + en.id, x: en.x, y: en.y, pts: en.pts }));
            if (pops.length > 0) {
              setSplashes(sp => [...sp, ...pops]);
              setTimeout(() => setSplashes(sp => sp.filter(s => !pops.find(p => p.id === s.id))), 900);
            }

            setBloodFlash(true);
            setTimeout(() => setBloodFlash(false), bossKillPos ? 800 : 280);

            const bloodSources = [...regularHits, ...(bossKillPos ? bossHits.filter(en => en.hp - 1 <= 0) : [])];
            const newBloods = bloodSources.flatMap(en => {
              const base = Date.now() + en.id * 100;
              const count = bossKillPos ? 40 : 15;
              const spread = bossKillPos ? 110 : 50;
              return Array.from({ length: count }).map((_, i) => ({
                id: base + i,
                x: en.x + (Math.random() - 0.5) * spread,
                y: en.y + (Math.random() - 0.5) * spread * 0.8,
                size: Math.round((bossKillPos ? 70 : 28) * (0.5 + Math.random() * 0.9)),
              }));
            });
            setBloods(b => [...b, ...newBloods]);
            setTimeout(() => setBloods(b => b.filter(bl => !newBloods.find(n => n.id === bl.id))), bossKillPos ? 4000 : 2000);

            setEnemies(newEnemies);
            enemiesRef.current = newEnemies;
          }
        }, 300);
        setTimeout(() => { setIsAttacking(false); cooldownRef.current = false; }, 500);
      }
    };
    const up = (e) => { keysRef.current[e.code] = false; };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup',   up);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
  }, [gameActive]);

  return (
    <div className="game-container l2-container">

      <div className="hud">
        <div className="hud-section">
          <span className="hud-label">SCORE</span>
          <span className="hud-value">{String(score).padStart(6, '0')}</span>
        </div>
        <div className="hud-center">
          <span className="level-name" style={{color:'#ff4411',textShadow:'0 0 12px #ff2200'}}>LEVEL 2</span>
          <span className="level-sub" style={{color:'rgba(255,160,100,0.8)'}}>Hell's Bladeyard</span>
        </div>
        <div className="hud-section hud-right">
          {bossSpawned && (
            <div className="l3-boss-hpbar">
              <span className="hud-label" style={{color:'#ff4400',marginBottom:3}}>DEMON HP</span>
              <div className="l3-boss-pips">
                {Array.from({length:BOSS_HP_MAX}).map((_,i) => (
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
            {bossSpawned ? 'BOSS FIGHT!' : `${killCount}/${GOAL_REGULAR} SMASHED`}
          </span>
        </div>
      </div>

      <div className="game-world">
        <div className="l2-sky">
          <div className="l2-hell-sun" />
          <div className="l2-smoke l2-smoke-a" />
          <div className="l2-smoke l2-smoke-b" />
          <div className="l2-smoke l2-smoke-c" />
        </div>
        <div className="l2-bg-saws">
          <div className="l2-bg-saw l2-bgs-1" />
          <div className="l2-bg-saw l2-bgs-2" />
          <div className="l2-bg-saw l2-bgs-3" />
          <div className="l2-bg-saw l2-bgs-4" />
          <div className="l2-bg-saw l2-bgs-5" />
        </div>
        <div className="l2-industrial-row">
          <div className="l2-furnace l2-f1"><div className="l2-furnace-glow"/></div>
          <div className="l2-furnace l2-f2"><div className="l2-furnace-glow"/></div>
          <div className="l2-furnace l2-f3"><div className="l2-furnace-glow"/></div>
          <div className="l2-chain l2-ch1"/>
          <div className="l2-chain l2-ch2"/>
          <div className="l2-chain l2-ch3"/>
        </div>
        <div className="l2-wall-drip l2-wd1"/>
        <div className="l2-wall-drip l2-wd2"/>
        <div className="l2-wall-drip l2-wd3"/>
        <div className="l2-wall-drip l2-wd4"/>
        <div className="l2-lava">
          <div className="l2-lava-wave l2-lw1"/>
          <div className="l2-lava-wave l2-lw2"/>
          <div className="l2-lava-wave l2-lw3"/>
          <div className="l2-flame l2-fl1"/>
          <div className="l2-flame l2-fl2"/>
          <div className="l2-flame l2-fl3"/>
          <div className="l2-flame l2-fl4"/>
          <div className="l2-flame l2-fl5"/>
        </div>

        {/* Blood trails behind saws */}
        {trailParts.map(t => (
          <div key={t.id} className="l2-trail-dot"
            style={{ left:`${t.x}%`, top:`${t.y}%`, width:t.size, height:t.size }}
          />
        ))}

        {enemies.map(e => (
          <div key={e.id} style={{ position: 'absolute', left: 0, top: 0, width: e.w, height: e.h, transform: `translate(calc(${e.x}vw - ${e.w/2}px), calc(${e.y}vh - ${e.h/2}px))`, willChange: 'transform' }}>
            {e.isBoss ? (
              <div className="enemy l2-enemy-boss" style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }}>
                <div className="l2-bh-l" /><div className="l2-bh-r" />
                <div className="l2-be-l"><div className="l2-be-pupil" /></div>
                <div className="l2-be-r"><div className="l2-be-pupil" /></div>
                <div className="l2-bm" />
                {e.hasTail    && <div className="l2-boss-tail" />}
                {e.hasMohawk  && <div className="l2-boss-mohawk" />}
                {e.hasBigArms && (
                  <>
                    <div className="l2-boss-arm l2-boss-arm-l"><div className="l2-b-tattoo" /></div>
                    <div className="l2-boss-arm l2-boss-arm-r"><div className="l2-b-tattoo" /></div>
                  </>
                )}
                <div className="l2-boss-floating-hp">
                  {Array.from({length:BOSS_HP_MAX}).map((_,i) => (
                    <div key={i} className={`l3-boss-pip-sm ${i < e.hp ? 'pip-full' : 'pip-empty'}`} />
                  ))}
                </div>
              </div>
            ) : (
              <div className="enemy l2-enemy-saw" style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', '--mc': e.color }} />
            )}
          </div>
        ))}

        {/* Lava geysers */}
        {geysers.map(g => (
          <div key={g.id} className="l2-geyser" style={{ left:`${g.x}%` }} />
        ))}

        {/* Boss split */}
        {bossSplit && (
          <div className="l2-split-wrap" style={{ left:`${bossSplit.x}%`, top:`${bossSplit.y}%` }}>
            <div className="l2-split-top" />
            <div className="l2-split-bottom" />
            <div className="l2-split-gush" />
            <div className="l2-split-gush l2-split-gush-2" />
            <div className="l2-split-blob l2-sb-1" />
            <div className="l2-split-blob l2-sb-2" />
            <div className="l2-split-blob l2-sb-3" />
            <div className="l2-split-blob l2-sb-4" />
          </div>
        )}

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

        <div className={`monster-wrap${isAttacking ? ' attacking' : ''}${isInvul ? ' invulnerable' : ''}`}
             style={{ left: 0, top: 0, transform: `translate(calc(${playerPos.x}vw - 50%), calc(${playerPos.y}vh - 50%))` }}>
          <div className="monster">
            <div className="m-hammer"><div className="hammer-head"/><div className="hammer-handle"/></div>
            <div className="monster-head">
              <div className="m-eye m-eye-l"><div className="m-pupil"/></div>
              <div className="m-eye m-eye-r"><div className="m-pupil"/></div>
              <div className="m-brow m-brow-l"/><div className="m-brow m-brow-r"/>
              <div className={`m-mouth${isAttacking ? ' mouth-open' : ''}`}>
                <div className="fang fang-l"/><div className="fang fang-r"/>
              </div>
              <div className="m-nostril m-nostril-l"/><div className="m-nostril m-nostril-r"/>
            </div>
            <div className="monster-body-wrap">
              <div className="m-arm m-arm-l"/>
              <div className="monster-torso">
                <div className="m-scale s1"/><div className="m-scale s2"/><div className="m-scale s3"/>
              </div>
              <div className="m-arm m-arm-r"/>
            </div>
            <div className="monster-tail"/>
          </div>
          <div className="monster-splash">
            <div className="ms-drop ms-d1"/><div className="ms-drop ms-d2"/><div className="ms-drop ms-d3"/>
            <div className="ms-drop ms-d4"/><div className="ms-drop ms-d5"/>
          </div>
        </div>
      </div>

      {!cinDone && (
        <div className="l2-cinematic">
          <div className="l2-cin-bg"/>
          <div className={`l2-bike-wrap ${cinPhase === 'riding' ? 'l2-bike-riding' : 'l2-bike-center'}`}>
            <MotorcycleSVG shooting={cinPhase === 'shooting'}/>
          </div>
          {(cinPhase === 'talking' || cinPhase === 'shooting') && (
            <div className="l2-speech-bubble">
              <span>Welcome to Hell</span>
              <span className="l2-speech-line2">Monster F**ker</span>
              <div className="l2-bubble-tail"/>
            </div>
          )}
          {(cinPhase === 'blood' || cinPhase === 'bloodfade') && (
            <div className={`l2-blood-cover ${cinPhase === 'bloodfade' ? 'l2-blood-fading' : ''}`}/>
          )}
        </div>
      )}

      {showIntro && (
        <div className="overlay-panel">
          <div className="overlay-box">
            <p className="ov-eyebrow">GET READY</p>
            <h2 className="ov-title" style={{color:'#ff4411',textShadow:'0 0 20px #ff2200, 0 0 50px #aa0000'}}>LEVEL 2</h2>
            <h3 className="ov-sub">Hell's Bladeyard</h3>
            <p className="ov-tip">↑ ↓ ← → to MOVE · SPACE to SMASH!</p>
          </div>
        </div>
      )}

      {lives <= 0 && !levelClear && cinDone && !showIntro && (
        <div className="overlay-panel overlay-gameover">
          <div className="overlay-box">
            <p className="ov-eyebrow">YOU WERE SHREDDED</p>
            <h2 className="ov-title" style={{color:'#ff2222'}}>GAME OVER</h2>
            <h3 className="ov-sub">Score: {String(score).padStart(6, '0')}</h3>
            <button className="ov-btn" onClick={() => { livesRef.current = 3; setLives(3); }}>Respawn</button>
            <button className="ov-btn ov-btn-secondary" onClick={handleBack}>Restart Game</button>
          </div>
        </div>
      )}

      {levelClear && (
        <div className="overlay-panel overlay-clear">
          <div className="overlay-box">
            <p className="ov-eyebrow">LEVEL COMPLETE!</p>
            <h2 className="ov-title clear-score">{String(score).padStart(6, '0')}</h2>
            <h3 className="ov-sub">Demon slain — Hell is yours! 🩸</h3>
            {onLevelComplete && (
              <button className="ov-btn" onClick={() => { stopBgMusic(); onLevelComplete(); }}>Next Level →</button>
            )}
            <button className="ov-btn" style={{background:'linear-gradient(180deg,#334,#112)',border:'1px solid #556',boxShadow:'none',fontSize:'clamp(1rem,1.8vw,1.4rem)',marginTop:4}} onClick={handleBack}>Back to Menu</button>
          </div>
        </div>
      )}

      <div className="controls-hint">↑↓←→ Move &nbsp;·&nbsp; Space Smash</div>
      <button className="back-btn" onClick={handleBack}>↩ Menu</button>
    </div>
  );
}

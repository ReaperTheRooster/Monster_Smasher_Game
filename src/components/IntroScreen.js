import React, { useState, useEffect, useMemo } from 'react';
import './IntroScreen.css';
import { startBgMusic, stopBgMusic } from '../bgMusic';

const CastleSVG = () => (
  <svg
    className="castle-svg"
    viewBox="0 0 1200 550"
    xmlns="http://www.w3.org/2000/svg"
    preserveAspectRatio="xMidYMax meet"
  >
    {/* Background rolling hills */}
    <path
      d="M0,430 Q150,355 300,410 Q450,330 600,390 Q750,330 900,400 Q1050,330 1200,410 L1200,550 L0,550 Z"
      fill="#050010"
    />

    {/* Far-left spire tower */}
    <rect x="10" y="335" width="82" height="215" fill="#060012" />
    <polygon points="10,335 51,260 92,335" fill="#040010" />
    <rect x="10" y="312" width="18" height="26" fill="#060012" />
    <rect x="32" y="312" width="18" height="26" fill="#060012" />
    <rect x="54" y="312" width="18" height="26" fill="#060012" />
    <rect x="74" y="312" width="18" height="26" fill="#060012" />

    {/* Far-right spire tower */}
    <rect x="1108" y="335" width="82" height="215" fill="#060012" />
    <polygon points="1108,335 1149,260 1190,335" fill="#040010" />
    <rect x="1108" y="312" width="18" height="26" fill="#060012" />
    <rect x="1130" y="312" width="18" height="26" fill="#060012" />
    <rect x="1152" y="312" width="18" height="26" fill="#060012" />
    <rect x="1172" y="312" width="18" height="26" fill="#060012" />

    {/* Left main tower */}
    <rect x="155" y="215" width="152" height="335" fill="#0b0022" />
    <rect x="155" y="188" width="27" height="32" fill="#0b0022" />
    <rect x="196" y="188" width="27" height="32" fill="#0b0022" />
    <rect x="237" y="188" width="27" height="32" fill="#0b0022" />
    <rect x="278" y="188" width="24" height="32" fill="#0b0022" />
    {/* Left tower arrow-slit windows */}
    <rect x="218" y="272" width="13" height="40" fill="#16003e" />
    <path d="M218,272 Q224.5,258 231,272" fill="#16003e" />
    <rect x="218" y="345" width="13" height="40" fill="#16003e" />
    <path d="M218,345 Q224.5,331 231,345" fill="#16003e" />

    {/* Right main tower */}
    <rect x="893" y="215" width="152" height="335" fill="#0b0022" />
    <rect x="893" y="188" width="27" height="32" fill="#0b0022" />
    <rect x="934" y="188" width="27" height="32" fill="#0b0022" />
    <rect x="975" y="188" width="27" height="32" fill="#0b0022" />
    <rect x="1016" y="188" width="24" height="32" fill="#0b0022" />
    {/* Right tower arrow-slit windows */}
    <rect x="979" y="272" width="13" height="40" fill="#16003e" />
    <path d="M979,272 Q985.5,258 992,272" fill="#16003e" />
    <rect x="979" y="345" width="13" height="40" fill="#16003e" />
    <path d="M979,345 Q985.5,331 992,345" fill="#16003e" />

    {/* Main connecting wall */}
    <rect x="298" y="355" width="604" height="195" fill="#0e0028" />
    {/* Wall battlements - left side */}
    <rect x="298" y="323" width="27" height="36" fill="#0e0028" />
    <rect x="339" y="323" width="27" height="36" fill="#0e0028" />
    <rect x="380" y="323" width="27" height="36" fill="#0e0028" />
    <rect x="421" y="323" width="27" height="36" fill="#0e0028" />
    <rect x="462" y="323" width="27" height="36" fill="#0e0028" />
    {/* Wall battlements - right side */}
    <rect x="697" y="323" width="27" height="36" fill="#0e0028" />
    <rect x="738" y="323" width="27" height="36" fill="#0e0028" />
    <rect x="779" y="323" width="27" height="36" fill="#0e0028" />
    <rect x="820" y="323" width="27" height="36" fill="#0e0028" />
    <rect x="861" y="323" width="27" height="36" fill="#0e0028" />

    {/* Center tower — tallest */}
    <rect x="490" y="100" width="220" height="450" fill="#120030" />
    {/* Center tower battlements */}
    <rect x="490" y="68" width="35" height="40" fill="#120030" />
    <rect x="539" y="68" width="35" height="40" fill="#120030" />
    <rect x="588" y="68" width="35" height="40" fill="#120030" />
    <rect x="637" y="68" width="35" height="40" fill="#120030" />
    <rect x="675" y="68" width="35" height="40" fill="#120030" />
    {/* Center tower arrow-slit windows */}
    <rect x="555" y="158" width="14" height="46" fill="#1e0052" />
    <path d="M555,158 Q562,143 569,158" fill="#1e0052" />
    <rect x="627" y="158" width="14" height="46" fill="#1e0052" />
    <path d="M627,158 Q634,143 641,158" fill="#1e0052" />
    <rect x="555" y="244" width="14" height="46" fill="#1e0052" />
    <path d="M555,244 Q562,229 569,244" fill="#1e0052" />
    <rect x="627" y="244" width="14" height="46" fill="#1e0052" />
    <path d="M627,244 Q634,229 641,244" fill="#1e0052" />

    {/* Flag pole + pennant */}
    <rect x="597" y="-18" width="6" height="88" fill="#5a0000" />
    <polygon points="603,-18 652,10 603,38" fill="#cc0000" />
    <polygon points="603,-18 652,10 603,38" fill="#ff0000" opacity="0.4" />

    {/* Gate arch */}
    <rect x="547" y="408" width="106" height="142" fill="#04000c" />
    <path d="M547,408 Q600,362 653,408" fill="#04000c" />
    {/* Portcullis vertical bars */}
    <line x1="562" y1="376" x2="562" y2="550" stroke="#080018" strokeWidth="4" />
    <line x1="580" y1="376" x2="580" y2="550" stroke="#080018" strokeWidth="4" />
    <line x1="598" y1="376" x2="598" y2="550" stroke="#080018" strokeWidth="4" />
    <line x1="616" y1="376" x2="616" y2="550" stroke="#080018" strokeWidth="4" />
    <line x1="634" y1="376" x2="634" y2="550" stroke="#080018" strokeWidth="4" />
    {/* Portcullis horizontal bars */}
    <line x1="547" y1="412" x2="653" y2="412" stroke="#080018" strokeWidth="4" />
    <line x1="547" y1="440" x2="653" y2="440" stroke="#080018" strokeWidth="4" />
    <line x1="547" y1="468" x2="653" y2="468" stroke="#080018" strokeWidth="4" />
    <line x1="547" y1="496" x2="653" y2="496" stroke="#080018" strokeWidth="4" />
    <line x1="547" y1="524" x2="653" y2="524" stroke="#080018" strokeWidth="4" />

    {/* Wall torches */}
    <rect x="425" y="340" width="7" height="14" fill="#5a3010" />
    <ellipse cx="428" cy="340" rx="6" ry="8" fill="#ff6600" opacity="0.95" />
    <ellipse cx="428" cy="333" rx="4" ry="6" fill="#ffcc00" opacity="0.75" />
    <rect x="768" y="340" width="7" height="14" fill="#5a3010" />
    <ellipse cx="772" cy="340" rx="6" ry="8" fill="#ff6600" opacity="0.95" />
    <ellipse cx="772" cy="333" rx="4" ry="6" fill="#ffcc00" opacity="0.75" />

    {/* Ground shadow */}
    <rect x="0" y="535" width="1200" height="15" fill="#020008" />
    <ellipse cx="600" cy="535" rx="420" ry="14" fill="#0a0022" opacity="0.7" />
  </svg>
);

const MiniMonster = () => (
  <span className="intro-mini-monster" aria-hidden="true">
    <span className="imm-body">
      <span className="imm-eye imm-el"><span className="imm-pupil" /></span>
      <span className="imm-eye imm-er"><span className="imm-pupil" /></span>
      <span className="imm-brow imm-bl" />
      <span className="imm-brow imm-br" />
      <span className="imm-mouth" />
    </span>
    <span className="imm-tail" />
  </span>
);

const IntroScreen = ({ onStart }) => {
  const [titleVisible, setTitleVisible] = useState(false);
  const [buttonVisible, setButtonVisible] = useState(false);

  useEffect(() => {
    startBgMusic('intro');
    const t1 = setTimeout(() => setTitleVisible(true), 400);
    const t2 = setTimeout(() => setButtonVisible(true), 1400);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      stopBgMusic();
    };
  }, []);

  // Deterministic star positions — no rerender flicker
  const stars = useMemo(
    () =>
      Array.from({ length: 85 }).map((_, i) => ({
        id: i,
        left: `${((i * 7919 + 13) % 970) * 0.103}%`,
        top: `${((i * 4421 + 7) % 680) * 0.1}%`,
        delay: `${((i * 1303) % 30) * 0.1}s`,
        duration: `${1.5 + ((i * 2741) % 20) * 0.1}s`,
        size: `${1 + ((i * 3571) % 3)}px`,
      })),
    []
  );

  return (
    <div className="intro-container">
      {/* Animated stars */}
      <div className="stars-layer" aria-hidden="true">
        {stars.map((s) => (
          <div
            key={s.id}
            className="star"
            style={{
              left: s.left,
              top: s.top,
              animationDelay: s.delay,
              animationDuration: s.duration,
              width: s.size,
              height: s.size,
            }}
          />
        ))}
      </div>

      {/* Moon */}
      <div className="moon" aria-hidden="true">
        <div className="moon-glow" />
      </div>

      {/* Castle silhouette */}
      <div className="castle-wrapper" aria-hidden="true">
        <CastleSVG />
      </div>

      {/* Drifting mist */}
      <div className="mist" aria-hidden="true" />
      <div className="mist mist-2" aria-hidden="true" />

      {/* Fire title */}
      <div className={`title-container${titleVisible ? ' visible' : ''}`}>
        <h1 className="fire-title">
          <span className="title-line-1">Captain Monster's</span>
          <span className="title-line-2">Splash &amp; Smash</span>
        </h1>
      </div>

      {/* Start button */}
      <div className={`button-container${buttonVisible ? ' visible' : ''}`}>
        <button className="start-button" onClick={() => { stopBgMusic(); onStart(); }}>
          <MiniMonster />
          Let's Go Monster!
          <MiniMonster />
        </button>
      </div>

      {/* Credits */}
      <p className="credits">Created by C. T. Lucas</p>
    </div>
  );
};

export default IntroScreen;

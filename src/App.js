import React, { useState } from 'react';
import IntroScreen from './components/IntroScreen';
import GameScreen from './components/GameScreen';
import Level2Screen from './components/Level2Screen';
import Level3Screen from './components/Level3Screen';
import Level4Screen from './components/Level4Screen';
import Level4Intro  from './components/Level4Intro';
import './App.css';

/* DEV ONLY — remove before ship */
function DevPanel({ setScreen }) {
  const levels = ['intro','level1','level2','level3','level4intro','level4'];
  return (
    <div style={{
      position:'fixed', bottom:10, right:10, zIndex:9999,
      background:'rgba(0,0,0,0.75)', border:'1px solid #555',
      borderRadius:6, padding:'6px 8px', display:'flex', gap:6,
    }}>
      {levels.map(l => (
        <button key={l} onClick={() => setScreen(l)} style={{
          background:'#222', color:'#eee', border:'1px solid #666',
          borderRadius:4, padding:'3px 8px', cursor:'pointer', fontSize:12,
        }}>{l}</button>
      ))}
    </div>
  );
}

function App() {
  const [screen, setScreen] = useState('intro');

  return (
    <div className="App">
      <DevPanel setScreen={setScreen} />
      {screen === 'intro'  && <IntroScreen onStart={() => setScreen('level1')} />}
      {screen === 'level1' && (
        <GameScreen
          onBack={() => setScreen('intro')}
          onLevelComplete={() => setScreen('level2')}
        />
      )}
      {screen === 'level2' && (
        <Level2Screen
          onBack={() => setScreen('intro')}
          onLevelComplete={() => setScreen('level3')}
        />
      )}
      {screen === 'level3' && (
        <Level3Screen
          onBack={() => setScreen('intro')}
          onLevelComplete={() => setScreen('level4intro')}
        />
      )}
      {screen === 'level4intro' && (
        <Level4Intro onComplete={() => setScreen('level4')} />
      )}
      {screen === 'level4' && (
        <Level4Screen onBack={() => setScreen('intro')} />
      )}
    </div>
  );
}

export default App;

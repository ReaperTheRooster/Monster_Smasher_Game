import React, { useState } from 'react';
import IntroScreen from './components/IntroScreen';
import GameScreen from './components/GameScreen';
import Level2Screen from './components/Level2Screen';
import Level3Screen from './components/Level3Screen';
import Level4Screen from './components/Level4Screen';
import './App.css';

function App() {
  const [screen, setScreen] = useState('intro');

  return (
    <div className="App">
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
          onLevelComplete={() => setScreen('level4')}
        />
      )}
      {screen === 'level4' && (
        <Level4Screen onBack={() => setScreen('intro')} />
      )}
    </div>
  );
}

export default App;

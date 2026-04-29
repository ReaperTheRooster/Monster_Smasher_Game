import React, { useState } from 'react';
import IntroScreen from './components/IntroScreen';
import GameScreen from './components/GameScreen';
import Level2Screen from './components/Level2Screen';
import './App.css';

function App() {
  const [screen, setScreen] = useState('intro'); // 'intro' | 'level1' | 'level2'

  return (
    <div className="App">
      {screen === 'intro' && <IntroScreen onStart={() => setScreen('level1')} />}
      {screen === 'level1' && (
        <GameScreen
          onBack={() => setScreen('intro')}
          onLevelComplete={() => setScreen('level2')}
        />
      )}
      {screen === 'level2' && (
        <Level2Screen onBack={() => setScreen('intro')} />
      )}
    </div>
  );
}

export default App;

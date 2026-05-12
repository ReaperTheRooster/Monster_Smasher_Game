import React, { useState } from 'react';
import IntroScreen from './components/IntroScreen';
import GameScreen from './components/GameScreen';
import Level2Screen from './components/Level2Screen';
import Level3Screen from './components/Level3Screen';
import Level4Screen from './components/Level4Screen';
import Level4Intro  from './components/Level4Intro';
import Level5Intro  from './components/Level5Intro';
import Level5Screen from './components/Level5Screen';
import Level6Intro    from './components/Level6Intro';
import Level6Screen   from './components/Level6Screen';
import EndingScreen   from './components/EndingScreen';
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
          onLevelComplete={() => setScreen('level4intro')}
        />
      )}
      {screen === 'level4intro' && (
        <Level4Intro onComplete={() => setScreen('level4')} />
      )}
      {screen === 'level4' && (
        <Level4Screen
          onBack={() => setScreen('intro')}
          onLevelComplete={() => setScreen('level5intro')}
        />
      )}
      {screen === 'level5intro' && (
        <Level5Intro onComplete={() => setScreen('level5')} />
      )}
      {screen === 'level5' && (
        <Level5Screen
          onBack={() => setScreen('intro')}
          onLevelComplete={() => setScreen('level6intro')}
        />
      )}
      {screen === 'level6intro' && (
        <Level6Intro onComplete={() => setScreen('level6')} />
      )}
      {screen === 'level6' && (
        <Level6Screen
          onBack={() => setScreen('intro')}
          onLevelComplete={() => setScreen('ending')}
        />
      )}
      {screen === 'ending' && (
        <EndingScreen onRestart={() => setScreen('intro')} />
      )}
    </div>
  );
}

export default App;

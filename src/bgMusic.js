// File-based background music — low volume so SFX stay prominent

const TRACKS = {
  intro:    './audio/intro.wav',
  level1:   './audio/level1.wav',
  level2:   './audio/level2.wav',
  level3:   './audio/level3.wav',
  level4:   './audio/level4.wav',
  level5:   './audio/level5.wav',
  level6:   './audio/level6.wav',
  endscene: './audio/endscene.wav',
};

let audio = null;

export function startBgMusic(track) {
  stopBgMusic();
  const src = TRACKS[track];
  if (!src) return;
  audio = new Audio(src);
  audio.loop = true;
  audio.volume = 0.3;
  audio.play().catch(() => {
    const resume = () => { if (audio) audio.play().catch(() => {}); };
    window.addEventListener('click',   resume, { once: true });
    window.addEventListener('keydown', resume, { once: true });
  });
}

export function stopBgMusic() {
  if (audio) {
    audio.pause();
    audio.currentTime = 0;
    audio = null;
  }
}

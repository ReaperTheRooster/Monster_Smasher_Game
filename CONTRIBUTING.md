# Contributing to Captain Monster's Splash & Smash

Thanks for your interest in contributing! This is a solo-developed React arcade game that's open for community improvements. Below is everything you need to get up and running.

---

## Getting Started

**Prerequisites:** [Node.js](https://nodejs.org/) v14 or higher, npm

```bash
git clone https://github.com/ReaperTheRooster/Monster_Smasher_Game.git
cd Monster_Smasher_Game
npm install
npm start
```

The game runs at `http://localhost:3000` with hot reload — changes to source files reflect immediately.

---

## Project Structure

```
src/
  App.js                  # Root component — wires up level routing
  App.css                 # Global styles
  index.js                # React entry point
  bgMusic.js              # Background music loader
  music.js                # Music track definitions
  sfx.js                  # Procedural sound effect generator

  components/
    IntroScreen.js/.css   # Title screen and level select
    GameScreen.js/.css    # Level 1 — The Haunted Harbor
    Level2Screen.js/.css  # Level 2 — Hell's Bladeyard
    Level3Screen.js/.css  # Level 3 — The Biker Bar
    Level4Intro.js/.css   # Level 4 cutscene
    Level4Screen.js/.css  # Level 4 — Lock & Load
    Level5Intro.js/.css   # Level 5 cutscene
    Level5Screen.js/.css  # Level 5 — Descent Into Hell
    Level6Intro.js/.css   # Level 6 cutscene
    Level6Screen.js/.css  # Level 6 — Face the Dark Lord
    EndingScreen.js/.css  # Final ending cinematic

public/
  audio/                  # Background music tracks (.mp3)
  index.html              # HTML shell

electron.js               # Electron main process (desktop wrapper)
```

Each level is a self-contained component pair (`LevelNScreen.js` + `LevelNScreen.css`). Levels communicate back to `App.js` via an `onLevelComplete` callback prop.

---

## Ways to Contribute

- **Bug fixes** — gameplay glitches, rendering issues, audio problems
- **New enemy types** — add variants to existing levels
- **Balance tweaks** — HP values, spawn rates, point values, movement speed
- **New levels** — extend the game beyond Level 6 (see below)
- **Accessibility** — keyboard remapping, colorblind-friendly palettes
- **Mobile support** — touch controls are not currently implemented
- **Performance** — the game uses `setInterval`-based game loops; improvements welcome

---

## Adding a New Level

1. Create `src/components/Level7Screen.js` and `Level7Screen.css` following the pattern of an existing level (e.g., [Level5Screen.js](src/components/Level5Screen.js)).
2. The component should accept an `onLevelComplete` prop and call it when the level ends.
3. Wire the new level into [App.js](src/App.js) by adding a new state value to the `currentLevel` flow and rendering the component conditionally.
4. Add a new intro cutscene component if the level warrants one (optional — see [Level5Intro.js](src/components/Level5Intro.js) for reference).

---

## Code Style

- **No comments by default** — well-named variables and components are preferred over inline explanations.
- **CSS per component** — each screen has its own `.css` file; avoid touching `App.css` unless the style is truly global.
- **No external UI libraries** — enemies and environments are SVG/CSS. Keep it that way.
- **State lives in the screen component** — game state (HP, score, spawn timers) belongs in the relevant `LevelNScreen.js`, not lifted to `App.js`.

---

## Submitting a Pull Request

1. Fork the repo and create a branch: `git checkout -b my-feature`
2. Make your changes and test them with `npm start`
3. Run `npm test` to confirm nothing is broken
4. Open a PR against `main` with a short description of what changed and why

There are no strict PR templates — just explain what the change does and include a screenshot or GIF if it's visual.

---

## Reporting Bugs

Open a [GitHub Issue](https://github.com/ReaperTheRooster/Monster_Smasher_Game/issues) and include:

- What you expected to happen
- What actually happened
- Steps to reproduce
- Browser / OS (if relevant)

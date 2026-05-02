# Captain Monster's Splash & Smash

An arcade-style brawler built with React. Fight through 6 increasingly chaotic levels — from the Haunted Harbor to Hell itself — smashing, shooting, and slugging your way to the Dark Lord's throne.

---

## How to Run

### Prerequisites

- [Node.js](https://nodejs.org/) (v14 or higher)
- npm (comes with Node.js)

### Setup

1. Clone or download this repository.

2. Open a terminal in the project root folder.

3. Install dependencies:

```bash
npm install
```

4. Start the development server:

```bash
npm start
```

5. The game opens automatically at `http://localhost:3000`.

> **Note:** The `.env.local` file sets `HOST=localhost`, restricting the dev server to your machine only.

---

## Controls

| Key | Action |
|---|---|
| Arrow Keys (↑ ↓ ← →) | Move Captain Monster |
| Spacebar | Attack (smash / shoot depending on level) |

---

## Levels

### Level 1 — The Haunted Harbor
Smash **20 monsters** to clear the harbor. Five monster types spawn with random traits (tails, mohawks, big arms).

| Monster | Points |
|---|---|
| Blob | 50 |
| Spiky | 100 |
| Horned | 150 |
| Wiggly | 200 |
| Cyclops | 300 |

---

### Level 2 — Hell's Bladeyard
Spinning saw blades replace the monsters — faster and meaner. Smash **9 saws**, then face a **3-HP saw boss** worth 600 points.

---

### Level 3 — The Biker Bar
Smash **9 minions** while drunk NPCs stumble around throwing bottles. Clear the regulars, then battle a **6-HP boss** that splits on death, spawning extra enemies.

---

### Level 4 — Lock & Load
The combat mechanic flips: **hold Space to fire a rapid-fire gun** instead of swinging a hammer. Kill **20 monsters** with green alien blood splattering the arena.

---

### Level 5 — Descent Into Hell
Bigger, faster minions flood the screen. Smash **20**, then face a **massive 10-HP boss** that vomits blobs at you. Boss is worth 3,500 points.

---

### Level 6 — Face the Dark Lord *(Final Level)*
The endgame. You start with **4 lives**. Smash **12 minions**, then confront **Satan** — a towering 15-HP final boss worth 10,000 points who hurls fireballs. Survive and claim the throne.

---

## Ending

After defeating the Dark Lord, a cinematic plays: Captain Monster walks to a throne, sits down, and transforms — revealing themselves as the new Dark Lord. *"I'M THE DARK LORD NOW."*

---

## Features

- 6 levels with unique themes, enemies, and mechanics
- Animated intro cutscenes for Levels 4, 5, and 6
- Boss fights with multi-hit HP bars
- Procedural SFX (smash, kill, combo, boss hits, player hurt, level clear)
- Invulnerability frames + screen shake on damage
- Blood splatter, floor blood pools, and combo text
- Score tracking with HUD (score, smash count, lives)
- Cinematic ending sequence

---

## Project Scripts

| Command | Description |
|---|---|
| `npm start` | Runs the game in development mode |
| `npm run build` | Builds an optimized production bundle in `/build` |
| `npm test` | Runs the test suite |

---

## Tech Stack

- React 18
- CSS3 animations
- SVG-rendered enemies and environments
- Create React App

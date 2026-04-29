# Captain Monster's Splash & Smash

A whimsical arcade-style game built with React. Move Captain Monster around the Haunted Harbor, swing your hammer, and smash colorful mini-monsters to rack up points!

---

## How to Run

### Prerequisites

- [Node.js](https://nodejs.org/) (v14 or higher)
- npm (comes with Node.js)

### Setup

1. Clone or download this repository to your local machine.

2. Open a terminal in the project root folder (`Monster Smash_Concept_Sourcefile`).

3. Install dependencies:

```bash
npm install
```

4. Start the development server (localhost only — not exposed on your network):

```bash
npm start
```

5. The game will open automatically in your browser at `http://localhost:3000`. If it doesn't, open that URL manually.

> **Note:** The `.env.local` file sets `HOST=localhost`, which restricts the dev server to your machine only. Other devices on your network cannot access it.

---

## How to Play

### Starting the Game

- From the **Intro Screen**, click the **"Let's Go Monster!"** button to begin.

### Controls

| Key | Action |
|---|---|
| Arrow Keys (↑ ↓ ← →) | Move Captain Monster |
| Spacebar | Spin attack — swings hammer, opens mouth, smashes nearby monsters |

### Gameplay — Level 1: The Haunted Harbor

- Colorful mini-monsters spawn and roam the harbor. Move into them and press **Space** to smash!
- Larger monsters are worth more points:

| Monster | Size | Points |
|---|---|---|
| Blob | Small | 50 pts |
| Spiky | Medium-Small | 100 pts |
| Horned | Medium | 150 pts |
| Wiggly | Medium-Large | 200 pts |
| Cyclops | Large | 300 pts |

- When you smash a monster, green blood splatters across the screen and fades away.
- Your **score** and **smash count** are displayed in the HUD at the top.

### Winning

- Smash **20 monsters** to trigger the **Level Clear** overlay with your final score.

---

## Project Scripts

| Command | Description |
|---|---|
| `npm start` | Runs the game in development mode (localhost only) |
| `npm run build` | Builds an optimized production bundle in `/build` |
| `npm test` | Runs the test suite |

---

## Tech Stack

- React 18
- CSS3 animations
- Create React App

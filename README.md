# Conway's Game of Life

A full-stack implementation of [Conway's Game of Life](https://en.wikipedia.org/wiki/Conway%27s_Game_of_Life) with a React frontend and Express backend.

## Features

- 20×20 interactive grid
- Play / Pause / Resume / Stop controls
- Manual cell configuration before starting
- Cell editing disabled after Play until Stop (even while paused)
- Each generation computed on the backend (source of truth)
- Session-based backend supporting multiple concurrent games
- Input validation on both frontend and backend

## Tech Stack

| Layer    | Technology                        |
|----------|-----------------------------------|
| Frontend | React 18, TypeScript, Vite        |
| Backend  | Express, TypeScript, Node.js      |
| Testing  | Vitest, Testing Library, Supertest|

## Project Structure

```
game_task/
├── client/                 # React + Vite frontend
│   └── src/
│       ├── App.tsx         # Main component & state machine
│       ├── api.ts          # Backend API client
│       └── components/
│           ├── Grid.tsx    # 20×20 grid
│           └── Controls.tsx# Play/Pause/Stop buttons
├── server/                 # Express backend
│   └── src/
│       ├── index.ts        # Server entry point
│       ├── game.ts         # Conway's rules (pure functions)
│       ├── sessionStore.ts # In-memory session management
│       └── routes.ts       # REST API routes
└── package.json            # Root scripts
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Install

```bash
npm run install:all
```

### Run

```bash
npm run dev
```

This starts:
- Backend on `http://localhost:3001`
- Frontend on `http://localhost:5173`

Open `http://localhost:5173` in your browser.

### Test

```bash
npm test
```

Or individually:

```bash
cd server && npm test   # 43 backend tests
cd client && npm test   # 14 frontend tests
```

### Build

```bash
npm run build
```

## How to Play

1. Click cells on the grid to toggle them alive (dark) or dead (light)
2. Press **Play** to start the simulation
3. Press **Pause** to freeze the simulation
4. Press **Resume** to continue
5. Press **Stop** to reset the grid and start over

Cell editing is only available before the first Play. After Play is pressed, editing stays disabled until Stop.

## API Endpoints

| Method | Endpoint                     | Description              |
|--------|------------------------------|--------------------------|
| POST   | `/api/game`                  | Create a new game session|
| GET    | `/api/game/:sessionId`       | Get current session state|
| POST   | `/api/game/:sessionId/next`  | Advance one generation   |
| DELETE | `/api/game/:sessionId`       | Delete a session         |

## Conway's Rules

1. **Underpopulation**: A live cell with fewer than 2 neighbors dies
2. **Survival**: A live cell with 2 or 3 neighbors survives
3. **Overcrowding**: A live cell with more than 3 neighbors dies
4. **Reproduction**: A dead cell with exactly 3 neighbors becomes alive

# Gastown Pixel 2D

A pixel-art RPG-style visualization for [Gastown](https://github.com/anthropics/gastown) multi-agent workspaces. Built with Electron, PixiJS, and React.

![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue)
![Electron](https://img.shields.io/badge/Electron-33-47848F)
![PixiJS](https://img.shields.io/badge/PixiJS-8-E72264)

## What is this?

Gastown Pixel 2D renders a live, interactive map of a Gastown multi-agent system as a colorful RPG town. Each agent role has a distinct pixel-art character, rooms have rooftops and stone walls, and the environment features grass, trees, dirt paths, and decorations.

**Features:**
- Distinct character sprites for each agent role (coordinator, health-check, witness, refinery, polecat, crew)
- RPG-style buildings with terracotta roofs, stone brick walls, and doorways
- Interactive — click any agent to open their tmux terminal session
- Hover for agent tooltips with status info
- Real-time status indicators (working/idle/stuck)
- Spawn new agents and rigs from the UI
- Legend overlay showing all roles and statuses
- Demo mode with simulated agent activity

## Prerequisites

- **Node.js** 18+
- **npm** 9+
- A running [Gastown](https://github.com/anthropics/gastown) instance (for live mode)

## Getting Started

### 1. Clone and install

```bash
git clone https://github.com/abdullahoff/gastown-pixel-2d.git
cd gastown-pixel-2d
npm install
```

### 2. Run in demo mode

Demo mode shows a pre-configured town with 3 rigs and 20 agents. No Gastown instance required.

```bash
npm run dev
```

This opens the Electron app with simulated data. Agent states cycle randomly every few seconds. Clicking agents opens a simulated terminal.

### 3. Run against a live Gastown instance

Edit `src/renderer/App.tsx` and set `GT_PATH` to your Gastown workspace path:

```typescript
const GT_PATH = '/path/to/your/gastown/workspace'
```

Then run:

```bash
npm run dev:live
```

The app polls the `gt` CLI for live state and attaches to real tmux sessions when you click agents.

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start in demo mode (fake data) |
| `npm run dev:live` | Start in live mode (connects to real Gastown) |
| `npm run build` | Build for production |
| `npm run preview` | Preview the production build |

## Project Structure

```
src/
  main/               # Electron main process
    gastown/           # Gastown poller + terminal manager + types
    index.ts           # Window creation
    ipc.ts             # IPC handlers (polling, terminal, gt exec)
  preload/             # Electron preload script (context bridge)
  renderer/            # React + PixiJS frontend
    pixi/
      characters/      # Agent sprites (role-specific pixel art)
      decorations/     # Trees, pathways, flowers, rocks, fences
      effects/         # Status bubbles, monitor glow
      interactions/    # Spawn button
      layout/          # Room positioning algorithm
      rooms/           # HQ room, rig rooms, workstations
      tiles/           # Floor, wall, furniture, roof tiles + color config
      PixiCanvas.tsx   # Main PixiJS application wrapper
      TownWorld.tsx    # Root game container
      Viewport.tsx     # Camera zoom/pan controls
    components/        # React UI overlays (StatusBar, EventTicker, Legend, etc.)
    stores/            # Zustand state stores
    styles/            # CSS (pixel-ui theme)
  shared/              # Shared IPC channel constants
e2e/                   # Playwright end-to-end tests
```

## Agent Roles

| Role | Character | Color |
|------|-----------|-------|
| Coordinator | King with crown and scepter | Gold |
| Health-Check | Healer with staff and cross hat | Purple |
| Witness | Scout with bandana and spyglass | Blue |
| Refinery | Blacksmith with hammer and apron | Orange |
| Polecat | Ranger with hood and bow | Green |
| Crew | Worker with hard hat and backpack | Teal |

## Controls

- **Scroll wheel** — Zoom in/out (1x to 6x)
- **Middle-click drag** — Pan the camera
- **Click agent** — Open terminal session
- **Hover agent** — Show tooltip with status details
- **Click +** — Spawn a new agent in a rig
- **Click + RIG** — Create a new rig

## Tech Stack

- **Electron** — Desktop app shell
- **PixiJS 8** + **@pixi/react** — 2D rendering (programmatic pixel art via Graphics API)
- **React 19** — UI overlays and component tree
- **Zustand** — State management
- **xterm.js** — Terminal emulator for tmux sessions
- **node-pty** — PTY bridge for terminal I/O
- **electron-vite** — Build tooling

## License

MIT

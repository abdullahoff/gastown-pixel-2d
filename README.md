# Gas Town

A game-like UI for orchestrating and observing multi-agent systems.

![screenshot](screenshot.png)

## Why a game?

Dashboards are boring. Terminals are noisy. When you're running 20+ AI agents across multiple rigs, you need something you can actually *glance at* and immediately understand what's happening.

Inspired by Stanford's [Generative Agents](https://arxiv.org/abs/2304.03442) paper — which simulated a town of 25 AI agents as Sims-like characters — Gas Town takes the same idea and applies it to real agent orchestration. Instead of staring at logs, you watch your agents walk around an RPG town. Each role has a distinct character. Buildings represent workspaces. You can see who's working, who's stuck, and who's idle at a glance.

Click any agent to drop into their terminal. It's agent orchestration that's actually fun to look at.

## What it looks like

- A **pixel-art RPG town** where each building is a rig (workspace)
- **Distinct characters** per role — a king for the coordinator, a healer for health-check, a scout for witnesses, a blacksmith for refineries, a ranger for polecats, a worker for crew
- **Real-time status** — green dots for working, gold for idle, red exclamation marks for stuck
- **Click to interact** — open an agent's live terminal session, spawn new agents, create rigs
- **Legend overlay** so you always know who's who

## Getting Started

### 1. Clone and install

```bash
git clone https://github.com/abdullahoff/gastown-pixel-2d.git
cd gastown-pixel-2d
npm install
```

### 2. Run in demo mode

See the town with simulated agents — no live Gas Town instance needed.

```bash
npm run dev
```

### 3. Connect to a live Gas Town instance

Point it at your Gas Town workspace:

```typescript
// src/renderer/App.tsx
const GT_PATH = '/path/to/your/gastown/workspace'
```

```bash
npm run dev:live
```

The app polls `gt` for live state and attaches to real tmux sessions when you click agents.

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

- **Scroll wheel** — Zoom in/out
- **Middle-click drag** — Pan the camera
- **Click agent** — Open their terminal session
- **Hover agent** — See status details
- **Click +** — Spawn a new agent
- **Click + RIG** — Create a new rig

## License

MIT

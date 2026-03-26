import { create } from 'zustand'
import type { GtAgent, GtRig, GtDaemon, GtTmux, TownState } from '../../main/gastown/types'

export interface TownEvent {
  id: string
  timestamp: number
  message: string
  type: 'info' | 'warning' | 'error' | 'success'
}

interface TownStoreState extends TownState {
  demoMode: boolean
  events: TownEvent[]
  updateFromPoller: (state: TownState) => void
  loadDemoState: () => void
  addEvent: (message: string, type: TownEvent['type']) => void
  spawnDemoAgent: (rigName: string, type: 'polecat' | 'crew') => void
  createDemoRig: (rigName: string) => void
}

function generateDemoState(): TownState {
  const makeAgent = (name: string, address: string, session: string, role: string, running: boolean, hasWork: boolean, state: string): GtAgent => ({
    name, address, session, role, running, acp: false, has_work: hasWork,
    state, unread_mail: Math.floor(Math.random() * 5), agent_alias: 'claude', agent_info: 'claude',
  })

  const rigs: GtRig[] = [
    {
      name: 'webapp',
      polecats: ['polecat-1', 'polecat-2', 'polecat-3'],
      polecat_count: 3,
      crews: ['alice', 'bob'],
      crew_count: 2,
      has_witness: true,
      has_refinery: true,
      hooks: [],
      agents: [
        makeAgent('witness', 'webapp/witness', 'we-witness', 'witness', true, true, 'working'),
        makeAgent('refinery', 'webapp/refinery', 'we-refinery', 'refinery', true, false, 'idle'),
        makeAgent('polecat-1', 'webapp/polecat/polecat-1', 'we-polecat-1', 'polecat', true, true, 'working'),
        makeAgent('polecat-2', 'webapp/polecat/polecat-2', 'we-polecat-2', 'polecat', true, true, 'working'),
        makeAgent('polecat-3', 'webapp/polecat/polecat-3', 'we-polecat-3', 'polecat', false, true, 'stuck'),
        makeAgent('alice', 'webapp/crew/alice', 'we-crew-alice', 'crew', true, true, 'working'),
        makeAgent('bob', 'webapp/crew/bob', 'we-crew-bob', 'crew', false, false, 'idle'),
      ],
    },
    {
      name: 'api',
      polecats: ['polecat-1', 'polecat-2'],
      polecat_count: 2,
      crews: ['charlie'],
      crew_count: 1,
      has_witness: true,
      has_refinery: true,
      hooks: [],
      agents: [
        makeAgent('witness', 'api/witness', 'ap-witness', 'witness', true, true, 'working'),
        makeAgent('refinery', 'api/refinery', 'ap-refinery', 'refinery', true, true, 'working'),
        makeAgent('polecat-1', 'api/polecat/polecat-1', 'ap-polecat-1', 'polecat', true, true, 'working'),
        makeAgent('polecat-2', 'api/polecat/polecat-2', 'ap-polecat-2', 'polecat', true, false, 'idle'),
        makeAgent('charlie', 'api/crew/charlie', 'ap-crew-charlie', 'crew', true, true, 'working'),
      ],
    },
    {
      name: 'infra',
      polecats: ['polecat-1', 'polecat-2', 'polecat-3', 'polecat-4'],
      polecat_count: 4,
      crews: ['dave', 'eve'],
      crew_count: 2,
      has_witness: true,
      has_refinery: true,
      hooks: [],
      agents: [
        makeAgent('witness', 'infra/witness', 'in-witness', 'witness', true, false, 'idle'),
        makeAgent('refinery', 'infra/refinery', 'in-refinery', 'refinery', true, true, 'working'),
        makeAgent('polecat-1', 'infra/polecat/polecat-1', 'in-polecat-1', 'polecat', true, true, 'working'),
        makeAgent('polecat-2', 'infra/polecat/polecat-2', 'in-polecat-2', 'polecat', true, true, 'working'),
        makeAgent('polecat-3', 'infra/polecat/polecat-3', 'in-polecat-3', 'polecat', false, true, 'stuck'),
        makeAgent('polecat-4', 'infra/polecat/polecat-4', 'in-polecat-4', 'polecat', true, false, 'idle'),
        makeAgent('dave', 'infra/crew/dave', 'in-crew-dave', 'crew', true, true, 'working'),
        makeAgent('eve', 'infra/crew/eve', 'in-crew-eve', 'crew', false, false, 'idle'),
      ],
    },
  ]

  return {
    connected: true,
    lastUpdate: Date.now(),
    name: 'demo-town',
    location: '/demo',
    agents: [
      makeAgent('mayor', 'mayor/', 'hq-mayor', 'coordinator', true, true, 'working'),
      makeAgent('deacon', 'deacon/', 'hq-deacon', 'health-check', true, false, 'idle'),
    ],
    rigs,
    summary: {
      rig_count: 3,
      polecat_count: 9,
      crew_count: 5,
      witness_count: 3,
      refinery_count: 3,
      active_hooks: 12,
    },
    daemon: { running: true },
    tmux: { socket: 'default', socket_path: '/tmp/tmux-0/default', running: true, session_count: 20 },
  }
}

export const useTownStore = create<TownStoreState>((set, get) => ({
  connected: false,
  demoMode: false,
  lastUpdate: 0,
  name: '',
  location: '',
  agents: [],
  rigs: [],
  summary: { rig_count: 0, polecat_count: 0, crew_count: 0, witness_count: 0, refinery_count: 0, active_hooks: 0 },
  daemon: { running: false },
  tmux: { socket: '', socket_path: '', running: false, session_count: 0 },
  events: [],

  updateFromPoller: (state: TownState) => {
    const prev = get()
    const newEvents: TownEvent[] = []

    // Detect state changes and generate events
    if (!prev.connected && state.connected) {
      newEvents.push({ id: crypto.randomUUID(), timestamp: Date.now(), message: 'Connected to Gastown', type: 'success' })
    }
    if (prev.connected && !state.connected) {
      newEvents.push({ id: crypto.randomUUID(), timestamp: Date.now(), message: 'Lost connection to Gastown', type: 'error' })
    }

    // Check for new stuck agents
    const allNewAgents = [...state.agents, ...state.rigs.flatMap(r => r.agents)]
    const allPrevAgents = [...prev.agents, ...prev.rigs.flatMap(r => r.agents)]

    for (const agent of allNewAgents) {
      const prevAgent = allPrevAgents.find(a => a.session === agent.session)
      if (agent.state === 'stuck' && prevAgent?.state !== 'stuck') {
        newEvents.push({ id: crypto.randomUUID(), timestamp: Date.now(), message: `${agent.name} is STUCK!`, type: 'warning' })
      }
      if (agent.running && !prevAgent?.running) {
        newEvents.push({ id: crypto.randomUUID(), timestamp: Date.now(), message: `${agent.name} started`, type: 'info' })
      }
    }

    set({
      ...state,
      events: [...newEvents, ...prev.events].slice(0, 50),
    })
  },

  loadDemoState: () => {
    const demo = generateDemoState()
    set({
      ...demo,
      demoMode: true,
      events: [
        { id: crypto.randomUUID(), timestamp: Date.now(), message: 'Demo mode loaded — 3 rigs, 20 agents', type: 'info' },
        { id: crypto.randomUUID(), timestamp: Date.now() - 1000, message: 'polecat-3 (webapp) is STUCK!', type: 'warning' },
        { id: crypto.randomUUID(), timestamp: Date.now() - 2000, message: 'polecat-3 (infra) is STUCK!', type: 'warning' },
        { id: crypto.randomUUID(), timestamp: Date.now() - 3000, message: 'All systems operational', type: 'success' },
      ],
    })
  },

  spawnDemoAgent: (rigName: string, type: 'polecat' | 'crew') => {
    const { rigs, summary } = get()
    const rigIndex = rigs.findIndex(r => r.name === rigName)
    if (rigIndex === -1) return

    const rig = rigs[rigIndex]
    const count = rig.agents.filter(a => a.role === type).length + 1
    const name = type === 'polecat' ? `polecat-${count + rig.polecat_count}` : `crew-${count + rig.crew_count}`
    const session = `${rigName.slice(0, 2)}-${type}-${crypto.randomUUID().slice(0, 4)}`
    const states = ['working', 'working', 'working', 'idle']
    const state = states[Math.floor(Math.random() * states.length)]

    const newAgent: GtAgent = {
      name,
      address: `${rigName}/${type}/${name}`,
      session,
      role: type,
      running: true,
      acp: false,
      has_work: state === 'working',
      state,
      unread_mail: 0,
      agent_alias: 'claude',
      agent_info: 'claude',
    }

    const newRigs = [...rigs]
    newRigs[rigIndex] = {
      ...rig,
      agents: [...rig.agents, newAgent],
      polecat_count: type === 'polecat' ? rig.polecat_count + 1 : rig.polecat_count,
      crew_count: type === 'crew' ? rig.crew_count + 1 : rig.crew_count,
      polecats: type === 'polecat' ? [...(rig.polecats || []), name] : rig.polecats,
      crews: type === 'crew' ? [...(rig.crews || []), name] : rig.crews,
    }

    set({
      rigs: newRigs,
      summary: {
        ...summary,
        polecat_count: summary.polecat_count + (type === 'polecat' ? 1 : 0),
        crew_count: summary.crew_count + (type === 'crew' ? 1 : 0),
      },
    })
    get().addEvent(`Spawned ${name} (${type}) on ${rigName}`, 'success')
  },

  createDemoRig: (rigName: string) => {
    const { rigs, summary } = get()
    if (rigs.find(r => r.name === rigName)) return

    const newRig: GtRig = {
      name: rigName,
      polecats: [],
      polecat_count: 0,
      crews: [],
      crew_count: 0,
      has_witness: false,
      has_refinery: false,
      hooks: [],
      agents: [],
    }

    set({
      rigs: [...rigs, newRig],
      summary: { ...summary, rig_count: summary.rig_count + 1 },
    })
    get().addEvent(`Created rig: ${rigName}`, 'success')
  },

  addEvent: (message: string, type: TownEvent['type']) => {
    set((s) => ({
      events: [{ id: crypto.randomUUID(), timestamp: Date.now(), message, type }, ...s.events].slice(0, 50),
    }))
  },
}))

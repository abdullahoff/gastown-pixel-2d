import React, { useEffect, useState } from 'react'
import { PixiCanvas } from './pixi/PixiCanvas'
import { StatusBar } from './components/StatusBar'
import { TerminalManager } from './components/TerminalManager'
import { EventTicker } from './components/EventTicker'
import { AgentTooltip } from './components/AgentTooltip'
import { SpawnMenu } from './components/SpawnMenu'
import { Legend } from './components/Legend'
import { useTownStore } from './stores/townStore'

declare global {
  interface Window {
    electronAPI: import('../preload/index').ElectronAPI
  }
}

const GT_PATH = '/root/gt'

export default function App(): React.ReactElement {
  const [demoMode, setDemoMode] = useState(false)

  useEffect(() => {
    // Check for --demo flag
    window.electronAPI.getArgs().then((args) => {
      if (args.includes('--demo')) {
        setDemoMode(true)
      }
    })
  }, [])

  useEffect(() => {
    if (demoMode) {
      // Load demo data
      const { loadDemoState } = useTownStore.getState()
      loadDemoState()

      // Demo mode: randomly cycle agent states every 5 seconds
      const interval = setInterval(() => {
        const { rigs } = useTownStore.getState()
        if (rigs.length === 0) return

        // Pick a random rig and agent
        const rig = rigs[Math.floor(Math.random() * rigs.length)]
        if (rig.agents.length === 0) return
        const agentIdx = Math.floor(Math.random() * rig.agents.length)
        const states = ['working', 'idle', 'stuck', 'working', 'working']
        const newState = states[Math.floor(Math.random() * states.length)]

        // Update the agent state
        const newRigs = rigs.map(r => {
          if (r.name !== rig.name) return r
          return {
            ...r,
            agents: r.agents.map((a, i) => {
              if (i !== agentIdx) return a
              return {
                ...a,
                state: newState,
                running: newState !== 'stuck',
                has_work: newState === 'working' || newState === 'stuck',
              }
            }),
          }
        })

        useTownStore.setState({ rigs: newRigs })

        if (newState === 'stuck') {
          useTownStore.getState().addEvent(
            `${rig.agents[agentIdx].name} (${rig.name}) is STUCK!`,
            'warning'
          )
        }
      }, 5000)

      return () => clearInterval(interval)
    }

    // Start polling real gastown
    window.electronAPI.startPolling(GT_PATH)

    const unsub = window.electronAPI.onTownStateUpdate((state) => {
      useTownStore.getState().updateFromPoller(state as any)
    })

    return () => {
      unsub()
      window.electronAPI.stopPolling()
    }
  }, [demoMode])

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      {/* Status bar */}
      <StatusBar />

      {/* PixiJS canvas */}
      <div style={{ position: 'absolute', top: 36, left: 0, right: 0, bottom: 36 }}>
        <PixiCanvas />
      </div>

      {/* Terminal overlays */}
      <TerminalManager />

      {/* Agent tooltip */}
      <AgentTooltip />

      {/* Spawn menu */}
      <SpawnMenu />

      {/* Legend */}
      <Legend />

      {/* Event ticker at bottom */}
      <EventTicker />
    </div>
  )
}

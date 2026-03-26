import React from 'react'
import { useTownStore } from '../stores/townStore'
import { useSpawnStore } from '../stores/spawnStore'

export function StatusBar(): React.ReactElement {
  const { connected, error, name, demoMode, agents, rigs, summary } = useTownStore()

  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: 36,
      background: 'rgba(75, 55, 35, 0.95)',
      borderBottom: '3px solid #4a3a2a',
      boxShadow: 'inset 0 -1px 0 0 rgba(255,255,255,0.05), 0 3px 0 0 rgba(0,0,0,0.3)',
      display: 'flex',
      alignItems: 'center',
      padding: '0 12px',
      zIndex: 100,
      fontFamily: '"Press Start 2P", monospace',
      fontSize: 8,
      color: '#e0e0e0',
      gap: 12,
      imageRendering: 'pixelated' as const,
    }}>
      <span style={{ color: '#ffd700', letterSpacing: 1 }}>GASTOWN</span>
      {name && <span style={{ color: '#888', fontSize: 7 }}>Town: {name}</span>}
      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <span style={{
          display: 'inline-block',
          width: 6,
          height: 6,
          background: connected ? '#4ade80' : demoMode ? '#ffd700' : '#ff3333',
          boxShadow: connected ? '0 0 4px #4ade80' : 'none',
        }} />
        <span style={{ color: connected ? '#4ade80' : demoMode ? '#ffd700' : '#ff3333', fontSize: 7 }}>
          {connected ? 'ONLINE' : demoMode ? 'DEMO' : 'OFFLINE'}
        </span>
      </span>
      {error && <span style={{ color: '#ff3333', fontSize: 6 }}>{error}</span>}
      <button
        className="pixel-button"
        style={{ marginLeft: 8 }}
        onClick={() => useSpawnStore.getState().openCreateRig()}
      >
        + RIG
      </button>
      <div style={{ flex: 1 }} />
      {summary && (
        <div style={{ display: 'flex', gap: 10, fontSize: 7 }}>
          <span style={{ color: '#888' }}>
            <span style={{ color: '#ffd700' }}>{summary.rig_count}</span> RIGS
          </span>
          <span style={{ color: '#888' }}>
            <span style={{ color: '#4ade80' }}>
              {agents.length + rigs.reduce((a, r) => a + r.agents.length, 0)}
            </span> AGENTS
          </span>
        </div>
      )}
    </div>
  )
}

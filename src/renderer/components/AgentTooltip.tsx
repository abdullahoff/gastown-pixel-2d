import React from 'react'
import { useTooltipStore } from '../stores/tooltipStore'

const TOOLTIP_ROLE_COLORS: Record<string, string> = {
  coordinator: '#ffd700',
  'health-check': '#9b59b6',
  witness: '#3498db',
  refinery: '#e67e22',
  polecat: '#27ae60',
  crew: '#1abc9c',
}

export function AgentTooltip(): React.ReactElement {
  const { agent, rigName, screenPos } = useTooltipStore()

  if (!agent || !screenPos) return <></>

  const isStuck = agent.has_work && !agent.running
  const roleColor = TOOLTIP_ROLE_COLORS[agent.role] || '#888'

  return (
    <div style={{
      position: 'absolute',
      left: screenPos.x + 20,
      top: screenPos.y - 60,
      background: 'rgba(22, 33, 62, 0.95)',
      border: '3px solid #0f3460',
      boxShadow: '3px 3px 0px rgba(0,0,0,0.5), inset 1px 1px 0px rgba(255,255,255,0.05)',
      padding: '10px 14px',
      zIndex: 500,
      pointerEvents: 'none',
      fontFamily: '"Press Start 2P", monospace',
      minWidth: 120,
      imageRendering: 'pixelated' as const,
    }}>
      <div style={{ fontSize: 7, color: '#ffd700', marginBottom: 4 }}>
        {agent.name}
      </div>
      <div style={{ fontSize: 5, color: roleColor, marginBottom: 2 }}>
        Role: {agent.role}
      </div>
      {rigName && (
        <div style={{ fontSize: 5, color: '#aaa', marginBottom: 2 }}>
          Rig: {rigName}
        </div>
      )}
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 5, color: agent.running ? '#4ade80' : '#888', marginBottom: 2 }}>
        <span style={{
          display: 'inline-block',
          width: 6,
          height: 6,
          background: agent.running ? '#4ade80' : '#444',
        }} />
        {agent.running ? 'Running' : 'Stopped'}
      </div>
      {isStuck && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 5, color: '#ff3333', marginBottom: 2 }}>
          <span style={{
            display: 'inline-block',
            width: 6,
            height: 6,
            background: '#ff3333',
          }} />
          STUCK
        </div>
      )}
      <div style={{ fontSize: 5, color: '#888' }}>
        Session: {agent.session}
      </div>
      {agent.unread_mail > 0 && (
        <div style={{ fontSize: 5, color: '#ffd700' }}>
          {agent.unread_mail} unread
        </div>
      )}
    </div>
  )
}

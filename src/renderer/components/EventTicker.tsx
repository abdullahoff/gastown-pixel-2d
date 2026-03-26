import React from 'react'
import { useTownStore } from '../stores/townStore'

const TYPE_COLORS: Record<string, string> = {
  info: '#3498db',
  warning: '#ffd700',
  error: '#ff6b6b',
  success: '#4ade80',
}

export function EventTicker(): React.ReactElement {
  const events = useTownStore((s) => s.events)
  const latestEvents = events.slice(0, 5)

  return (
    <div style={{
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      height: 36,
      background: 'rgba(75, 55, 35, 0.95)',
      borderTop: '3px solid #4a3a2a',
      boxShadow: 'inset 0 1px 0 0 rgba(255,255,255,0.05), 0 -3px 0 0 rgba(0,0,0,0.3)',
      display: 'flex',
      alignItems: 'center',
      padding: '0 12px',
      gap: 12,
      overflow: 'hidden',
      zIndex: 100,
      imageRendering: 'pixelated' as const,
    }}>
      <span style={{
        fontFamily: '"Press Start 2P", monospace',
        fontSize: 6,
        color: '#666',
        flexShrink: 0,
      }}>
        EVENTS
      </span>
      {latestEvents.map((evt, idx) => (
        <React.Fragment key={evt.id}>
          {idx > 0 && (
            <span style={{
              color: '#333',
              fontSize: 5,
              margin: '0 8px',
            }}>{'\u25C6'}</span>
          )}
          <span style={{
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            fontFamily: '"Press Start 2P", monospace',
            fontSize: 7,
            color: TYPE_COLORS[evt.type] || '#888',
            whiteSpace: 'nowrap',
          }}>
            <span style={{
              display: 'inline-block',
              width: 6,
              height: 6,
              background: TYPE_COLORS[evt.type] || '#888',
              flexShrink: 0,
            }} />
            {evt.message}
          </span>
        </React.Fragment>
      ))}
      {events.length === 0 && (
        <span style={{
          fontFamily: '"Press Start 2P", monospace',
          fontSize: 6,
          color: '#444',
        }}>
          No events yet...
        </span>
      )}
    </div>
  )
}

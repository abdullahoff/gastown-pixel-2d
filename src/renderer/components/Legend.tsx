import React, { useState } from 'react'

const ROLE_ENTRIES = [
  { role: 'coordinator', label: 'Coordinator', color: '#ffd700', icon: '\u265B' },
  { role: 'health-check', label: 'Health-Check', color: '#d580ff', icon: '\u271A' },
  { role: 'witness', label: 'Witness', color: '#60a0ff', icon: '\u25C9' },
  { role: 'refinery', label: 'Refinery', color: '#ff8833', icon: '\u2692' },
  { role: 'polecat', label: 'Polecat', color: '#33cc66', icon: '\u25C6' },
  { role: 'crew', label: 'Crew', color: '#33ddcc', icon: '\u25A3' },
]

const STATUS_ENTRIES = [
  { label: 'Working', color: '#4ade80' },
  { label: 'Idle', color: '#ffd700' },
  { label: 'Stuck', color: '#ff3333' },
]

export function Legend(): React.ReactElement {
  const [open, setOpen] = useState(true)

  return (
    <div
      className="legend"
      style={{
        position: 'absolute',
        bottom: 44,
        left: 8,
        zIndex: 100,
      }}
    >
      <div className="legend-header" onClick={() => setOpen((o) => !o)}>
        <span>{open ? '\u25BC' : '\u25B6'}</span>
        <span>LEGEND</span>
      </div>
      {open && (
        <div>
          <div className="legend-section">ROLES</div>
          {ROLE_ENTRIES.map((entry) => (
            <div key={entry.role} className="legend-row">
              <span style={{ color: entry.color, fontSize: 8 }}>{entry.icon}</span>
              <span
                className="legend-swatch"
                style={{ background: entry.color }}
              />
              <span>{entry.label}</span>
            </div>
          ))}
          <div className="legend-section">STATUS</div>
          {STATUS_ENTRIES.map((entry) => (
            <div key={entry.label} className="legend-row">
              <span
                className="legend-dot"
                style={{ background: entry.color }}
              />
              <span>{entry.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

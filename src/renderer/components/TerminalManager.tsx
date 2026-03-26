import React, { useEffect } from 'react'
import { useTerminalStore } from '../stores/terminalStore'
import { TerminalWindow } from './TerminalWindow'

export function TerminalManager(): React.ReactElement {
  const { terminals, toastMessage, closeTerminal, restoreTerminal } = useTerminalStore()

  // Listen for terminal exit events
  useEffect(() => {
    const unsub = window.electronAPI.onTerminalExit((data) => {
      closeTerminal(data.session)
    })
    return unsub
  }, [closeTerminal])

  const minimizedTerminals = terminals.filter(t => t.minimized)

  return (
    <>
      {/* Render all non-minimized terminal windows */}
      {terminals.filter(t => !t.minimized).map((term) => (
        <TerminalWindow key={term.sessionName} terminal={term} />
      ))}

      {/* Minimized terminal bar */}
      {minimizedTerminals.length > 0 && (
        <div style={{
          position: 'absolute',
          bottom: 36,
          left: 0,
          display: 'flex',
          gap: 4,
          padding: '4px 8px',
          zIndex: 200,
        }}>
          {minimizedTerminals.map((term) => (
            <button
              key={term.sessionName}
              onClick={() => restoreTerminal(term.sessionName)}
              style={{
                background: '#16213e',
                border: '2px solid #0f3460',
                color: '#e0e0e0',
                fontFamily: '"Press Start 2P", monospace',
                fontSize: 6,
                padding: '4px 8px',
                cursor: 'pointer',
                boxShadow: '2px 2px 0px rgba(0,0,0,0.3)',
              }}
            >
              {term.agentName}
            </button>
          ))}
        </div>
      )}

      {/* Toast notification */}
      {toastMessage && (
        <div style={{
          position: 'absolute',
          top: 50,
          left: '50%',
          transform: 'translateX(-50%)',
          background: '#ff6b6b',
          color: '#fff',
          padding: '8px 16px',
          border: '2px solid #ff3333',
          fontFamily: '"Press Start 2P", monospace',
          fontSize: 8,
          zIndex: 999,
          boxShadow: '3px 3px 0px rgba(0,0,0,0.5)',
        }}>
          {toastMessage}
        </div>
      )}
    </>
  )
}

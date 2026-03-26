import React, { useEffect, useRef, useCallback, useState } from 'react'
import { Terminal } from '@xterm/xterm'
import { FitAddon } from '@xterm/addon-fit'
import { WebglAddon } from '@xterm/addon-webgl'
import { useTerminalStore, type OpenTerminal } from '../stores/terminalStore'
import { useTownStore } from '../stores/townStore'
import '@xterm/xterm/css/xterm.css'

interface Props {
  terminal: OpenTerminal
}

export function TerminalWindow({ terminal }: Props): React.ReactElement {
  const { closeTerminal, focusTerminal, moveTerminal, resizeTerminalWindow, minimizeTerminal } = useTerminalStore()
  const containerRef = useRef<HTMLDivElement>(null)
  const xtermRef = useRef<Terminal | null>(null)
  const fitAddonRef = useRef<FitAddon | null>(null)
  const cleanupRef = useRef<(() => void) | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isResizing, setIsResizing] = useState(false)
  const dragOffset = useRef({ x: 0, y: 0 })
  const resizeStart = useRef({ x: 0, y: 0, w: 0, h: 0 })
  const resizeDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Initialize xterm + connect to PTY
  useEffect(() => {
    if (!containerRef.current) return

    const xterm = new Terminal({
      scrollback: 5000,
      fontFamily: 'Menlo, Monaco, "Courier New", monospace',
      fontSize: 13,
      cursorBlink: true,
      cursorStyle: 'block',
      allowProposedApi: true,
      theme: {
        background: '#1a1a2e',
        foreground: '#e0e0e0',
        cursor: '#ffd700',
        selectionBackground: '#533483',
        black: '#1a1a2e',
        red: '#ff6b6b',
        green: '#4ade80',
        yellow: '#ffd700',
        blue: '#3498db',
        magenta: '#9b59b6',
        cyan: '#1abc9c',
        white: '#e0e0e0',
        brightBlack: '#555555',
        brightRed: '#ff8888',
        brightGreen: '#6bff6b',
        brightYellow: '#ffee00',
        brightBlue: '#66bbff',
        brightMagenta: '#bb88ff',
        brightCyan: '#33ddcc',
        brightWhite: '#ffffff',
      },
    })

    const fitAddon = new FitAddon()
    xterm.loadAddon(fitAddon)

    // Try WebGL addon for performance
    try {
      const webglAddon = new WebglAddon()
      webglAddon.onContextLoss(() => {
        webglAddon.dispose()
      })
      xterm.loadAddon(webglAddon)
    } catch {
      // Fall back to canvas renderer — fine
    }

    xterm.open(containerRef.current)
    xtermRef.current = xterm
    fitAddonRef.current = fitAddon

    // Fit initially
    requestAnimationFrame(() => {
      try { fitAddon.fit() } catch { /* ignore */ }
    })

    const isDemoMode = useTownStore.getState().demoMode

    if (isDemoMode) {
      // Demo mode: show simulated terminal output instead of connecting to tmux
      const roleColor = {
        coordinator: '33', witness: '34', 'health-check': '35',
        refinery: '33', polecat: '32', crew: '36',
      }[terminal.role] || '37'

      xterm.writeln(`\x1b[1;${roleColor}m╔══════════════════════════════════════════╗\x1b[0m`)
      xterm.writeln(`\x1b[1;${roleColor}m║  ${terminal.agentName} (${terminal.role})${' '.repeat(Math.max(0, 30 - terminal.agentName.length - terminal.role.length))}║\x1b[0m`)
      xterm.writeln(`\x1b[1;${roleColor}m║  Session: ${terminal.sessionName}${' '.repeat(Math.max(0, 27 - terminal.sessionName.length))}║\x1b[0m`)
      if (terminal.rigName) {
        xterm.writeln(`\x1b[1;${roleColor}m║  Rig: ${terminal.rigName}${' '.repeat(Math.max(0, 31 - terminal.rigName.length))}║\x1b[0m`)
      }
      xterm.writeln(`\x1b[1;${roleColor}m╚══════════════════════════════════════════╝\x1b[0m`)
      xterm.writeln('')
      xterm.writeln('\x1b[90m  This is demo mode — no live tmux session.\x1b[0m')
      xterm.writeln('\x1b[90m  In production, this terminal attaches to the\x1b[0m')
      xterm.writeln('\x1b[90m  agent\'s tmux session for live interaction.\x1b[0m')
      xterm.writeln('')

      // Simulate periodic output
      const lines = [
        `\x1b[32m[${terminal.role}]\x1b[0m Processing task...`,
        `\x1b[32m[${terminal.role}]\x1b[0m Checking dependencies...`,
        `\x1b[32m[${terminal.role}]\x1b[0m Running analysis...`,
        `\x1b[34m[info]\x1b[0m Agent ${terminal.agentName} is active`,
        `\x1b[32m[${terminal.role}]\x1b[0m Cycle complete. Waiting for next task...`,
      ]
      let lineIdx = 0
      const demoInterval = setInterval(() => {
        xterm.writeln(lines[lineIdx % lines.length])
        lineIdx++
      }, 3000 + Math.random() * 2000)

      const onDataDisposable = xterm.onData(() => {
        // Swallow input in demo mode
      })

      cleanupRef.current = () => {
        clearInterval(demoInterval)
        onDataDisposable.dispose()
        xterm.dispose()
      }

      return () => {
        if (cleanupRef.current) {
          cleanupRef.current()
          cleanupRef.current = null
        }
      }
    }

    // Real mode: Open PTY via IPC
    window.electronAPI.openTerminal(terminal.sessionName).then((result) => {
      if (!result.success) {
        xterm.writeln(`\r\n\x1b[31mError: ${result.error || 'Failed to open terminal'}\x1b[0m`)
        xterm.writeln(`\r\n\x1b[33mSession: ${terminal.sessionName}\x1b[0m`)
        xterm.writeln(`\r\n\x1b[90mMake sure the tmux session exists.\x1b[0m`)
      }
    })

    // Receive data from PTY
    const unsubData = window.electronAPI.onTerminalData(terminal.sessionName, (data) => {
      xterm.write(data)
    })

    // Send keystrokes to PTY
    const onDataDisposable = xterm.onData((data) => {
      window.electronAPI.writeTerminal(terminal.sessionName, data)
    })

    // Handle resize
    const onResizeDisposable = xterm.onResize(({ cols, rows }) => {
      window.electronAPI.resizeTerminal(terminal.sessionName, cols, rows)
    })

    cleanupRef.current = () => {
      unsubData()
      onDataDisposable.dispose()
      onResizeDisposable.dispose()
      xterm.dispose()
    }

    return () => {
      if (cleanupRef.current) {
        cleanupRef.current()
        cleanupRef.current = null
      }
      window.electronAPI.closeTerminal(terminal.sessionName)
    }
  }, [terminal.sessionName])

  // Re-fit when size changes
  useEffect(() => {
    if (resizeDebounceRef.current) clearTimeout(resizeDebounceRef.current)
    resizeDebounceRef.current = setTimeout(() => {
      try { fitAddonRef.current?.fit() } catch { /* ignore */ }
    }, 150)
  }, [terminal.width, terminal.height])

  // Drag handlers
  const handleDragStart = useCallback((e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.terminal-resize-handle')) return
    e.preventDefault()
    setIsDragging(true)
    focusTerminal(terminal.sessionName)
    dragOffset.current = {
      x: e.clientX - terminal.x,
      y: e.clientY - terminal.y,
    }
  }, [terminal.x, terminal.y, terminal.sessionName, focusTerminal])

  // Resize handlers
  const handleResizeStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsResizing(true)
    focusTerminal(terminal.sessionName)
    resizeStart.current = {
      x: e.clientX,
      y: e.clientY,
      w: terminal.width,
      h: terminal.height,
    }
  }, [terminal.width, terminal.height, terminal.sessionName, focusTerminal])

  // Global mouse move/up for drag & resize
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        moveTerminal(
          terminal.sessionName,
          e.clientX - dragOffset.current.x,
          e.clientY - dragOffset.current.y
        )
      }
      if (isResizing) {
        const dx = e.clientX - resizeStart.current.x
        const dy = e.clientY - resizeStart.current.y
        resizeTerminalWindow(
          terminal.sessionName,
          resizeStart.current.w + dx,
          resizeStart.current.h + dy
        )
      }
    }

    const handleMouseUp = () => {
      setIsDragging(false)
      setIsResizing(false)
    }

    if (isDragging || isResizing) {
      window.addEventListener('mousemove', handleMouseMove)
      window.addEventListener('mouseup', handleMouseUp)
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isDragging, isResizing, terminal.sessionName, moveTerminal, resizeTerminalWindow])

  if (terminal.minimized) {
    return <></>
  }

  const roleColor: Record<string, string> = {
    coordinator: '#ffd700',
    'health-check': '#9b59b6',
    witness: '#3498db',
    refinery: '#e67e22',
    polecat: '#27ae60',
    crew: '#1abc9c',
  }

  return (
    <div
      style={{
        position: 'absolute',
        left: terminal.x,
        top: terminal.y,
        width: terminal.width,
        height: terminal.height,
        zIndex: terminal.zIndex,
        display: 'flex',
        flexDirection: 'column',
        background: '#1a1a2e',
        border: '3px solid #0f3460',
        boxShadow: '3px 3px 0px rgba(0,0,0,0.5), inset 1px 1px 0px rgba(255,255,255,0.05)',
        overflow: 'hidden',
      }}
      onMouseDown={() => focusTerminal(terminal.sessionName)}
    >
      {/* Title bar */}
      <div
        onMouseDown={handleDragStart}
        style={{
          height: 28,
          background: '#16213e',
          display: 'flex',
          alignItems: 'center',
          padding: '0 8px',
          cursor: isDragging ? 'grabbing' : 'grab',
          userSelect: 'none',
          gap: 8,
          flexShrink: 0,
        }}
      >
        <span style={{
          width: 3, height: '100%',
          background: roleColor[terminal.role] || '#888',
          flexShrink: 0,
        }} />
        <span style={{
          fontFamily: '"Press Start 2P", monospace',
          fontSize: 7,
          color: '#e0e0e0',
          flex: 1,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}>
          {terminal.agentName} ({terminal.role}){terminal.rigName ? ` · ${terminal.rigName}` : ''}
        </span>
        <span style={{ fontSize: 7, color: '#666', fontFamily: 'monospace' }}>
          {terminal.sessionName}
        </span>
        <button
          onClick={(e) => { e.stopPropagation(); minimizeTerminal(terminal.sessionName) }}
          style={{
            width: 10, height: 10, border: '1px solid #888', color: '#888', cursor: 'pointer',
            fontFamily: '"Press Start 2P", monospace', fontSize: 6, padding: 0, lineHeight: 1,
            background: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >{'\u2212'}</button>
        <button
          onClick={(e) => {
            e.stopPropagation()
            closeTerminal(terminal.sessionName)
            window.electronAPI.closeTerminal(terminal.sessionName)
          }}
          style={{
            width: 10, height: 10, border: '1px solid #ff3333', color: '#ff3333', cursor: 'pointer',
            fontFamily: '"Press Start 2P", monospace', fontSize: 6, padding: 0, lineHeight: 1,
            background: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >{'\u00D7'}</button>
      </div>

      {/* Terminal content */}
      <div
        ref={containerRef}
        style={{ flex: 1, overflow: 'hidden', position: 'relative' }}
      />

      {/* CRT scanline overlay */}
      <div style={{
        pointerEvents: 'none',
        position: 'absolute',
        top: 28,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'repeating-linear-gradient(to bottom, transparent, transparent 2px, rgba(0,0,0,0.06) 2px, rgba(0,0,0,0.06) 4px)',
        zIndex: 10,
      }} />

      {/* Resize handle - 4-dot pixel grip */}
      <div
        className="terminal-resize-handle"
        onMouseDown={handleResizeStart}
        style={{
          position: 'absolute',
          right: 2,
          bottom: 2,
          width: 12,
          height: 12,
          cursor: 'se-resize',
          display: 'grid',
          gridTemplateColumns: '2px 2px',
          gridTemplateRows: '2px 2px',
          gap: 2,
          justifyContent: 'end',
          alignContent: 'end',
        }}
      >
        <span style={{ background: '#555', width: 2, height: 2 }} />
        <span style={{ background: '#555', width: 2, height: 2 }} />
        <span style={{ background: '#555', width: 2, height: 2 }} />
        <span style={{ background: '#555', width: 2, height: 2 }} />
      </div>
    </div>
  )
}

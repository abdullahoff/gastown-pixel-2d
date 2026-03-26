import { BrowserWindow } from 'electron'
import { IPC } from '../../shared/ipcChannels'
import { execSync } from 'child_process'

// node-pty is loaded dynamically to handle cases where it's not available
let pty: typeof import('node-pty') | null = null
try {
  pty = require('node-pty')
} catch {
  console.warn('node-pty not available — terminal features disabled')
}

type IPty = import('node-pty').IPty

interface TerminalSession {
  pty: IPty
  sessionName: string
}

export class TerminalManager {
  private sessions = new Map<string, TerminalSession>()
  private window: BrowserWindow

  constructor(window: BrowserWindow) {
    this.window = window
  }

  open(sessionName: string): void {
    if (this.sessions.has(sessionName)) {
      // Already open — just return
      return
    }

    if (!pty) {
      throw new Error('node-pty is not available — install build tools and rebuild')
    }

    // Verify tmux session exists before attaching
    try {
      execSync(`tmux has-session -t ${sessionName} 2>/dev/null`, {
        env: {
          ...process.env,
          PATH: `${process.env['PATH'] || ''}:/usr/local/go/bin:/root/go/bin`,
        },
      })
    } catch {
      throw new Error(`tmux session "${sessionName}" does not exist. Is the agent running?`)
    }

    const shell = 'tmux'
    const args = ['attach-session', '-t', sessionName]

    const ptyProcess = pty.spawn(shell, args, {
      name: 'xterm-256color',
      cols: 80,
      rows: 24,
      cwd: process.env['HOME'] || '/root',
      env: {
        ...process.env,
        TERM: 'xterm-256color',
        COLORTERM: 'truecolor',
        PATH: `${process.env['PATH'] || ''}:/usr/local/go/bin:/root/go/bin`,
      } as Record<string, string>,
    })

    const session: TerminalSession = {
      pty: ptyProcess,
      sessionName,
    }

    this.sessions.set(sessionName, session)

    // Stream data to renderer — use write batching to prevent flooding
    let dataBuffer = ''
    let flushTimeout: ReturnType<typeof setTimeout> | null = null

    const flushBuffer = (): void => {
      if (dataBuffer.length > 0 && !this.window.isDestroyed()) {
        this.window.webContents.send(`${IPC.TERMINAL_DATA}:${sessionName}`, dataBuffer)
        dataBuffer = ''
      }
      flushTimeout = null
    }

    ptyProcess.onData((data: string) => {
      dataBuffer += data
      // Flush immediately if buffer is large, else batch with 8ms delay
      if (dataBuffer.length > 4096) {
        if (flushTimeout) {
          clearTimeout(flushTimeout)
          flushTimeout = null
        }
        flushBuffer()
      } else if (!flushTimeout) {
        flushTimeout = setTimeout(flushBuffer, 8)
      }
    })

    ptyProcess.onExit(({ exitCode }) => {
      // Flush remaining
      if (flushTimeout) {
        clearTimeout(flushTimeout)
      }
      flushBuffer()

      this.sessions.delete(sessionName)
      if (!this.window.isDestroyed()) {
        this.window.webContents.send(IPC.TERMINAL_EXIT, { session: sessionName, code: exitCode })
      }
    })
  }

  close(sessionName: string): void {
    const session = this.sessions.get(sessionName)
    if (session) {
      // Detach tmux gracefully before killing
      try {
        session.pty.write('\x02d') // Ctrl-B d (tmux detach) — use default prefix
      } catch {
        // ignore
      }
      setTimeout(() => {
        try {
          session.pty.kill()
        } catch {
          // ignore — may already be dead
        }
      }, 200)
      this.sessions.delete(sessionName)
    }
  }

  write(sessionName: string, data: string): void {
    const session = this.sessions.get(sessionName)
    if (session) {
      session.pty.write(data)
    }
  }

  resize(sessionName: string, cols: number, rows: number): void {
    const session = this.sessions.get(sessionName)
    if (session) {
      try {
        session.pty.resize(
          Math.max(1, Math.min(cols, 500)),
          Math.max(1, Math.min(rows, 200))
        )
      } catch {
        // ignore resize errors
      }
    }
  }

  closeAll(): void {
    for (const [, session] of this.sessions) {
      try {
        session.pty.write('\x02d') // try graceful tmux detach
      } catch { /* ignore */ }
      setTimeout(() => {
        try { session.pty.kill() } catch { /* ignore */ }
      }, 100)
    }
    this.sessions.clear()
  }

  isOpen(sessionName: string): boolean {
    return this.sessions.has(sessionName)
  }
}

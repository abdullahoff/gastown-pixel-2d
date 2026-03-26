import { BrowserWindow, ipcMain } from 'electron'
import { execFile } from 'child_process'
import { IPC } from '../shared/ipcChannels'
import { GastownPoller } from './gastown/poller'
import { TerminalManager } from './gastown/terminal'

let poller: GastownPoller | null = null
let terminalManager: TerminalManager | null = null
let mainWindow: BrowserWindow | null = null
let gtPath: string | null = null

/** Register IPC handlers once at app startup */
export function setupIPC(): void {
  // App args
  ipcMain.handle(IPC.APP_GET_ARGS, () => {
    return process.argv
  })

  // GT CLI exec
  ipcMain.handle(IPC.GT_EXEC, async (_event, args: string[]) => {
    if (!gtPath) {
      return { success: false, error: 'gt path not set — start polling first' }
    }
    const env = {
      ...process.env,
      PATH: `${process.env['PATH'] || ''}:/usr/local/go/bin:/root/go/bin`,
      HOME: process.env['HOME'] || '/root',
    }
    const cwd = gtPath!
    return new Promise<{ success: boolean; stdout?: string; error?: string }>((resolve) => {
      execFile('gt', args, { cwd, env, timeout: 15000 }, (error: Error | null, stdout: string, stderr: string) => {
        if (error) {
          resolve({ success: false, error: `${error.message}${stderr ? ` — ${stderr}` : ''}` })
        } else {
          resolve({ success: true, stdout: stdout.trim() })
        }
      })
    })
  })

  // Town polling
  ipcMain.on(IPC.TOWN_START_POLLING, (_event, incomingGtPath: string) => {
    gtPath = incomingGtPath
    if (poller) poller.stop()
    poller = new GastownPoller(incomingGtPath, (state) => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send(IPC.TOWN_STATE_UPDATE, state)
      }
    })
    poller.start()
  })

  ipcMain.on(IPC.TOWN_STOP_POLLING, () => {
    if (poller) {
      poller.stop()
      poller = null
    }
  })

  // Terminal
  ipcMain.handle(IPC.TERMINAL_OPEN, async (_event, sessionName: string) => {
    try {
      terminalManager!.open(sessionName)
      return { success: true }
    } catch (err) {
      return { success: false, error: String(err) }
    }
  })

  ipcMain.on(IPC.TERMINAL_CLOSE, (_event, sessionName: string) => {
    terminalManager!.close(sessionName)
  })

  ipcMain.on(IPC.TERMINAL_WRITE, (_event, sessionName: string, data: string) => {
    terminalManager!.write(sessionName, data)
  })

  ipcMain.on(IPC.TERMINAL_RESIZE, (_event, sessionName: string, cols: number, rows: number) => {
    terminalManager!.resize(sessionName, cols, rows)
  })
}

/** Bind IPC to a specific window (called each time a window is created) */
export function bindWindow(win: BrowserWindow): void {
  mainWindow = win
  terminalManager = new TerminalManager(win)

  win.on('closed', () => {
    if (poller) poller.stop()
    if (terminalManager) terminalManager.closeAll()
    mainWindow = null
    terminalManager = null
  })
}

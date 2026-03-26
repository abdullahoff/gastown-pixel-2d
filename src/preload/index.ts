import { contextBridge, ipcRenderer } from 'electron'
import { IPC } from '../shared/ipcChannels'

export interface ElectronAPI {
  // Town state
  onTownStateUpdate: (callback: (state: unknown) => void) => () => void
  startPolling: (gtPath: string) => void
  stopPolling: () => void

  // Terminal
  openTerminal: (sessionName: string) => Promise<{ success: boolean; error?: string }>
  closeTerminal: (sessionName: string) => void
  writeTerminal: (sessionName: string, data: string) => void
  resizeTerminal: (sessionName: string, cols: number, rows: number) => void
  onTerminalData: (sessionName: string, callback: (data: string) => void) => () => void
  onTerminalError: (callback: (data: { session: string; error: string }) => void) => () => void
  onTerminalExit: (callback: (data: { session: string; code: number }) => void) => () => void

  // GT CLI
  execGt: (args: string[]) => Promise<{ success: boolean; stdout?: string; error?: string }>

  // App
  getArgs: () => Promise<string[]>
}

const api: ElectronAPI = {
  onTownStateUpdate: (callback) => {
    const handler = (_event: Electron.IpcRendererEvent, state: unknown) => callback(state)
    ipcRenderer.on(IPC.TOWN_STATE_UPDATE, handler)
    return () => ipcRenderer.removeListener(IPC.TOWN_STATE_UPDATE, handler)
  },

  startPolling: (gtPath: string) => {
    ipcRenderer.send(IPC.TOWN_START_POLLING, gtPath)
  },

  stopPolling: () => {
    ipcRenderer.send(IPC.TOWN_STOP_POLLING)
  },

  openTerminal: (sessionName: string) => {
    return ipcRenderer.invoke(IPC.TERMINAL_OPEN, sessionName)
  },

  closeTerminal: (sessionName: string) => {
    ipcRenderer.send(IPC.TERMINAL_CLOSE, sessionName)
  },

  writeTerminal: (sessionName: string, data: string) => {
    ipcRenderer.send(IPC.TERMINAL_WRITE, sessionName, data)
  },

  resizeTerminal: (sessionName: string, cols: number, rows: number) => {
    ipcRenderer.send(IPC.TERMINAL_RESIZE, sessionName, cols, rows)
  },

  onTerminalData: (sessionName: string, callback: (data: string) => void) => {
    const channel = `${IPC.TERMINAL_DATA}:${sessionName}`
    const handler = (_event: Electron.IpcRendererEvent, data: string) => callback(data)
    ipcRenderer.on(channel, handler)
    return () => ipcRenderer.removeListener(channel, handler)
  },

  onTerminalError: (callback) => {
    const handler = (_event: Electron.IpcRendererEvent, data: { session: string; error: string }) => callback(data)
    ipcRenderer.on(IPC.TERMINAL_ERROR, handler)
    return () => ipcRenderer.removeListener(IPC.TERMINAL_ERROR, handler)
  },

  onTerminalExit: (callback) => {
    const handler = (_event: Electron.IpcRendererEvent, data: { session: string; code: number }) => callback(data)
    ipcRenderer.on(IPC.TERMINAL_EXIT, handler)
    return () => ipcRenderer.removeListener(IPC.TERMINAL_EXIT, handler)
  },

  execGt: (args: string[]) => {
    return ipcRenderer.invoke(IPC.GT_EXEC, args)
  },

  getArgs: () => {
    return ipcRenderer.invoke(IPC.APP_GET_ARGS)
  },
}

contextBridge.exposeInMainWorld('electronAPI', api)

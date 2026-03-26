import { create } from 'zustand'

export interface OpenTerminal {
  sessionName: string
  agentName: string
  role: string
  rigName?: string
  x: number
  y: number
  width: number
  height: number
  minimized: boolean
  zIndex: number
}

interface TerminalStoreState {
  terminals: OpenTerminal[]
  nextZIndex: number
  toastMessage: string | null

  openTerminal: (sessionName: string, agentName: string, role: string, rigName?: string) => void
  closeTerminal: (sessionName: string) => void
  minimizeTerminal: (sessionName: string) => void
  restoreTerminal: (sessionName: string) => void
  focusTerminal: (sessionName: string) => void
  moveTerminal: (sessionName: string, x: number, y: number) => void
  resizeTerminalWindow: (sessionName: string, width: number, height: number) => void
  clearToast: () => void
}

const MAX_TERMINALS = 3

export const useTerminalStore = create<TerminalStoreState>((set, get) => ({
  terminals: [],
  nextZIndex: 100,
  toastMessage: null,

  openTerminal: (sessionName, agentName, role, rigName) => {
    const { terminals, nextZIndex } = get()

    // If already open, just focus it
    const existing = terminals.find(t => t.sessionName === sessionName)
    if (existing) {
      get().focusTerminal(sessionName)
      if (existing.minimized) {
        get().restoreTerminal(sessionName)
      }
      return
    }

    // Check max limit
    if (terminals.length >= MAX_TERMINALS) {
      set({ toastMessage: 'Close a terminal first (max 3)' })
      setTimeout(() => set({ toastMessage: null }), 3000)
      return
    }

    // Stagger position for new terminals
    const offset = terminals.length * 30
    const newTerminal: OpenTerminal = {
      sessionName,
      agentName,
      role,
      rigName,
      x: 100 + offset,
      y: 100 + offset,
      width: 700,
      height: 450,
      minimized: false,
      zIndex: nextZIndex,
    }

    set({
      terminals: [...terminals, newTerminal],
      nextZIndex: nextZIndex + 1,
    })
  },

  closeTerminal: (sessionName) => {
    set((s) => ({
      terminals: s.terminals.filter(t => t.sessionName !== sessionName),
    }))
  },

  minimizeTerminal: (sessionName) => {
    set((s) => ({
      terminals: s.terminals.map(t =>
        t.sessionName === sessionName ? { ...t, minimized: true } : t
      ),
    }))
  },

  restoreTerminal: (sessionName) => {
    const { nextZIndex } = get()
    set((s) => ({
      terminals: s.terminals.map(t =>
        t.sessionName === sessionName ? { ...t, minimized: false, zIndex: nextZIndex } : t
      ),
      nextZIndex: nextZIndex + 1,
    }))
  },

  focusTerminal: (sessionName) => {
    const { nextZIndex } = get()
    set((s) => ({
      terminals: s.terminals.map(t =>
        t.sessionName === sessionName ? { ...t, zIndex: nextZIndex } : t
      ),
      nextZIndex: nextZIndex + 1,
    }))
  },

  moveTerminal: (sessionName, x, y) => {
    set((s) => ({
      terminals: s.terminals.map(t =>
        t.sessionName === sessionName ? { ...t, x, y } : t
      ),
    }))
  },

  resizeTerminalWindow: (sessionName, width, height) => {
    set((s) => ({
      terminals: s.terminals.map(t =>
        t.sessionName === sessionName ? { ...t, width: Math.max(400, width), height: Math.max(250, height) } : t
      ),
    }))
  },

  clearToast: () => set({ toastMessage: null }),
}))

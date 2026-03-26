import { create } from 'zustand'

interface SpawnStoreState {
  // Spawn agent menu
  open: boolean
  rigName: string | null
  screenPos: { x: number; y: number } | null
  openMenu: (rigName: string, pos: { x: number; y: number }) => void
  close: () => void

  // Create rig dialog
  createRigOpen: boolean
  openCreateRig: () => void
  closeCreateRig: () => void
}

export const useSpawnStore = create<SpawnStoreState>((set) => ({
  open: false,
  rigName: null,
  screenPos: null,
  openMenu: (rigName, screenPos) => set({ open: true, rigName, screenPos }),
  close: () => set({ open: false, rigName: null, screenPos: null }),

  createRigOpen: false,
  openCreateRig: () => set({ createRigOpen: true }),
  closeCreateRig: () => set({ createRigOpen: false }),
}))

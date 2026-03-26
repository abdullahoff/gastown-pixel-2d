import { create } from 'zustand'
import type { GtAgent } from '../../main/gastown/types'

interface TooltipStoreState {
  agent: GtAgent | null
  rigName: string | undefined
  screenPos: { x: number; y: number } | null
  show: (agent: GtAgent, screenPos: { x: number; y: number }, rigName?: string) => void
  hide: () => void
}

export const useTooltipStore = create<TooltipStoreState>((set) => ({
  agent: null,
  rigName: undefined,
  screenPos: null,

  show: (agent, screenPos, rigName) => set({ agent, screenPos, rigName }),
  hide: () => set({ agent: null, screenPos: null, rigName: undefined }),
}))

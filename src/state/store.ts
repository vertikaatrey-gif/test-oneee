import { create } from 'zustand'

export type Finish = 'warm' | 'light' | 'charcoal'

interface State {
  roofLifted: boolean
  finish: Finish
  overlay: boolean
  overlayOpacity: number
  heroRequest: number
  toggleRoof: () => void
  setFinish: (f: Finish) => void
  toggleOverlay: () => void
  setOverlayOpacity: (v: number) => void
  goHero: () => void
}

export const useStore = create<State>((set) => ({
  roofLifted: false,
  finish: 'warm',
  overlay: false,
  overlayOpacity: 0.5,
  heroRequest: 0,
  toggleRoof: () => set((s) => ({ roofLifted: !s.roofLifted })),
  setFinish: (finish) => set({ finish }),
  toggleOverlay: () => set((s) => ({ overlay: !s.overlay })),
  setOverlayOpacity: (overlayOpacity) => set({ overlayOpacity }),
  goHero: () => set((s) => ({ heroRequest: s.heroRequest + 1 })),
}))

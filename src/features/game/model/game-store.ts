import { create } from 'zustand'
import { initialGameSave, type GameSave } from './game-schema'

type GameStore = GameSave & {
  advanceMonth: () => void
  reset: () => void
}

export const useGameStore = create<GameStore>((set) => ({
  ...initialGameSave,
  advanceMonth: () =>
    set((state) =>
      state.month === 12
        ? { year: state.year + 1, month: 1 }
        : { month: state.month + 1 },
    ),
  reset: () => set(initialGameSave),
}))

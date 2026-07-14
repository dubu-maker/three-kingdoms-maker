import { beforeEach, describe, expect, it } from 'vitest'
import { useGameStore } from './game-store'

describe('game store', () => {
  beforeEach(() => {
    useGameStore.getState().reset()
  })

  it('advances one month', () => {
    useGameStore.getState().advanceMonth()

    expect(useGameStore.getState().month).toBe(2)
  })

  it('moves to January of the next year after December', () => {
    useGameStore.setState({ year: 184, month: 12 })

    useGameStore.getState().advanceMonth()

    expect(useGameStore.getState()).toMatchObject({ year: 185, month: 1 })
  })
})

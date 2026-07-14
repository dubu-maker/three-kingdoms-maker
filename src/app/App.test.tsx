import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { useGameStore } from '@/features/game/model/game-store'
import { App } from './App'

describe('App', () => {
  beforeEach(() => {
    useGameStore.getState().reset()
  })

  it('advances the displayed month', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: '한 달 진행' }))

    expect(screen.getByText('184년 2월')).toBeInTheDocument()
  })
})

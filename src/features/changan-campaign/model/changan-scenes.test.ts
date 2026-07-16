import { describe, expect, it } from 'vitest'
import type { CharacterStats } from '@/features/character-creation/model/character-creation'
import {
  createInitialChanganCampaign,
  type ChanganContext,
} from './changan-campaign'
import {
  getChanganInterruptScene,
  getChanganRippleScene,
  resolveChanganInterrupt,
  resolveChanganRippleScene,
} from './changan-scenes'

const stats: CharacterStats = {
  martial: 25,
  intelligence: 25,
  leadership: 20,
  charisma: 25,
  health: 80,
  stress: 0,
  gold: 80,
}

function context(overrides: Partial<ChanganContext> = {}): ChanganContext {
  return {
    year: 190,
    month: 1,
    stats,
    campaign: createInitialChanganCampaign('merchant_child', 'market_alleys'),
    ...overrides,
  }
}

function addHistory(target: ChanganContext, commandId: string, count: number) {
  target.campaign.commandHistory.push(
    ...Array.from({ length: count }, (_, index) => ({
      year: 190,
      month: index + 1,
      commandId,
      title: commandId,
    })),
  )
}

describe('Changan scenes', () => {
  it('interrupts a repeated basic command with a decision scene', () => {
    const current = context()
    addHistory(current, 'martial_training', 1)

    expect(getChanganInterruptScene(current, 'martial_training')).toMatchObject(
      {
        id: 'training_challenge',
        npcId: 'ma_heung',
        choices: expect.any(Array),
      },
    )
  })

  it('combines the selected scene outcome with the original command result', () => {
    const current = context()
    addHistory(current, 'martial_training', 1)
    const result = resolveChanganInterrupt(
      current,
      'martial_training',
      'training_challenge',
      'observe',
    )

    expect(result.effects.stats).toMatchObject({
      martial: 2,
      intelligence: 2,
      leadership: 2,
    })
    expect(result.effects.flagsAdd).toContain('scene:training_challenge')
    expect(result.effects.npcsAdd).toContain('ma_heung')
  })

  it('turns an introduction letter into a meeting with a recurring person', () => {
    const current = context()
    addHistory(current, 'build_connections', 3)
    const scene = getChanganInterruptScene(current, 'introduction_letter')
    const result = resolveChanganInterrupt(
      current,
      'introduction_letter',
      scene!.id,
      'jin_gong',
    )

    expect(scene?.title).toContain('누가 네 이름을')
    expect(result.effects.flagsAdd).toContain('item:introduction_letter')
    expect(result.effects.flagsAdd).toContain('letter:court')
    expect(result.effects.npcsAdd).toContain('jin_gong')
  })

  it('forces a historical ripple scene in its scheduled month', () => {
    const current = context({ year: 190, month: 4 })
    const scene = getChanganRippleScene(current)

    expect(scene?.id).toBe('relocation_procession')
    const result = resolveChanganRippleScene(current, scene!.id, 'gate')
    expect(result.kind).toBe('milestone')
    expect(result.effects.flagsAdd).toContain('ripple:relocation_procession')
    expect(result.effects.npcsAdd).toContain('yeonhwa')
  })

  it('does not repeat a resolved ripple scene', () => {
    const current = context({ year: 190, month: 4 })
    current.campaign.resolvedRippleIds.push('relocation_procession')

    expect(getChanganRippleScene(current)).toBeNull()
  })
})

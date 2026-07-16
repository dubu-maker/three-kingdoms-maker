import { describe, expect, it } from 'vitest'
import {
  getContinuationScene,
  getMonthlyEvent,
  monthlyLocations,
  resolveEventChoice,
  type EventContext,
} from './monthly-events'

const context: EventContext = {
  cityId: 'luoyang',
  generationSeed: 184_001,
  elapsedMonths: 0,
  completedEventIds: [],
  stats: {
    martial: 8,
    intelligence: 10,
    leadership: 11,
    charisma: 12,
    health: 80,
    stress: 0,
    gold: 50,
  },
}

describe('monthly location events', () => {
  it('provides a 3 by 3 set of monthly destinations', () => {
    expect(monthlyLocations).toHaveLength(9)
    expect(new Set(monthlyLocations.map((location) => location.id)).size).toBe(
      9,
    )
  })

  it('opens the grain cart event on the first Luoyang market visit', () => {
    const event = getMonthlyEvent('market', context)

    expect(event.id).toBe('luoyang_grain_cart')
    expect(event.title).toBe('쌀 한 되의 값')
    expect(event.choices).toHaveLength(4)
  })

  it('uses a routine event after a first event is complete', () => {
    const event = getMonthlyEvent('market', {
      ...context,
      completedEventIds: ['luoyang_grain_cart'],
    })

    expect(event.id).toBe('routine_luoyang_market')
    expect(event.title).toBe('낙양 서시에서 보낸 한 달')
  })

  it('uses the shared location routine outside Luoyang for this first slice', () => {
    const event = getMonthlyEvent('market', {
      ...context,
      cityId: 'chengdu',
    })

    expect(event.id).toBe('routine_chengdu_market')
    expect(event.title).toBe('성도 비단시장에서 보낸 한 달')
  })

  it('resolves checks deterministically from the save seed and month', () => {
    const event = getMonthlyEvent('market', context)
    const first = resolveEventChoice(event, 'protect_child', context)
    const second = resolveEventChoice(event, 'protect_child', context)

    expect(first).toEqual(second)
    expect(first.locationName).toBe('낙양 서시')
    expect(first.effects.aptitudes).toBeDefined()
    expect([
      'great_success',
      'success',
      'partial_success',
      'failure',
    ]).toContain(first.outcomeTier)
  })

  it('continues the selected event through middle and late month scenes', () => {
    const rootEvent = getMonthlyEvent('home', context)
    const middle = getContinuationScene(rootEvent, 'middle', [
      {
        phase: 'early',
        choiceId: 'follow_steps',
        outcomeTier: 'success',
      },
    ])
    const late = getContinuationScene(rootEvent, 'late', [
      {
        phase: 'early',
        choiceId: 'follow_steps',
        outcomeTier: 'success',
      },
      {
        phase: 'middle',
        choiceId: 'take_bamboo_slips',
        outcomeTier: 'partial_success',
      },
    ])

    expect(middle).toMatchObject({
      rootEventId: rootEvent.id,
      phase: 'middle',
      title: '숨을 몰아쉬는 전령',
    })
    expect(late).toMatchObject({
      rootEventId: rootEvent.id,
      phase: 'late',
      title: '빈 창고의 숫자',
    })
  })
})

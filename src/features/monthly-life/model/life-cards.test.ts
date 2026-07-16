import { describe, expect, it } from 'vitest'
import { generateCharacter } from '@/features/character-creation/model/character-generation'
import {
  assignFateBundles,
  buildLifeCardHand,
  createInitialLifeAxes,
  type LifeCard,
} from './life-cards'

const character = generateCharacter(
  {
    name: '루이',
    gender: 'female',
    scenarioId: 'yellow_turban_eve',
    cityId: 'luoyang',
  },
  183_204,
)

function makeHand({
  elapsedMonths = 0,
  redrawCount = 0,
  keptCard = null,
}: {
  elapsedMonths?: number
  redrawCount?: number
  keptCard?: LifeCard | null
} = {}) {
  return buildLifeCardHand({
    eventContext: {
      cityId: character.cityId,
      generationSeed: character.generationSeed,
      elapsedMonths,
      stats: character.stats,
      completedEventIds: [],
    },
    lifeAxes: createInitialLifeAxes(character.stats),
    fateBundleIds: assignFateBundles(character.generationSeed),
    redrawCount,
    keptCard,
    recentCardIds: [],
  })
}

describe('life cards', () => {
  it('always deals one safe, growth, world, and personal destiny card', () => {
    const hand = makeHand()

    expect(hand.map((card) => card.slot)).toEqual([
      'safe',
      'growth',
      'world',
      'destiny',
    ])
    expect(new Set(hand.map((card) => card.locationId)).size).toBe(4)
    expect(hand[0]).toMatchObject({ risk: '안전', outlook: '안정' })
  })

  it('assigns three deterministic hidden fate bundles per character', () => {
    const first = assignFateBundles(character.generationSeed)
    const again = assignFateBundles(character.generationSeed)
    const anotherLife = assignFateBundles(character.generationSeed + 1)

    expect(first).toHaveLength(3)
    expect(new Set(first).size).toBe(3)
    expect(again).toEqual(first)
    expect(anotherLife).not.toEqual(first)
  })

  it('keeps one selected opportunity in the following month hand', () => {
    const firstHand = makeHand()
    const keptCard = { ...firstHand[3]!, heldAtElapsedMonth: 0 }
    const nextHand = makeHand({ elapsedMonths: 1, keptCard })

    expect(nextHand.some((card) => card.id === keptCard.id)).toBe(true)
    expect(nextHand.find((card) => card.id === keptCard.id)).toMatchObject({
      title: keptCard.title,
      eventId: keptCard.eventId,
    })
  })

  it('changes the offered paths when fate is asked again but preserves safety', () => {
    const firstHand = makeHand()
    const redrawnHand = makeHand({ redrawCount: 1 })

    expect(redrawnHand[0]!.id).toBe(firstHand[0]!.id)
    expect(redrawnHand.slice(1).map((card) => card.id)).not.toEqual(
      firstHand.slice(1).map((card) => card.id),
    )
  })
})

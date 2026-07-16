import { describe, expect, it } from 'vitest'
import {
  generateCharacter,
  scenarios,
  type GenerationConfig,
} from './character-generation'

const config: GenerationConfig = {
  name: '윤하',
  gender: 'female',
  scenarioId: 'yellow_turban_eve',
  cityId: 'luoyang',
}

describe('character generation', () => {
  it('reproduces the same fate from the same seed', () => {
    expect(generateCharacter(config, 12_345)).toEqual(
      generateCharacter(config, 12_345),
    )
  })

  it('does not apply gameplay differences based on gender', () => {
    const female = generateCharacter(config, 90_210)
    const male = generateCharacter({ ...config, gender: 'male' }, 90_210)

    expect({
      originId: female.originId,
      environmentId: female.environmentId,
      talentId: female.talentId,
      stats: female.stats,
      growthModifiers: female.growthModifiers,
      flags: female.flags,
    }).toEqual({
      originId: male.originId,
      environmentId: male.environmentId,
      talentId: male.talentId,
      stats: male.stats,
      growthModifiers: male.growthModifiers,
      flags: male.flags,
    })
  })

  it('creates a different fate when rerolled with another seed', () => {
    const first = generateCharacter(config, 1)
    const second = generateCharacter(config, 2)

    expect({
      originId: first.originId,
      environmentId: first.environmentId,
      talentId: first.talentId,
      stats: first.stats,
    }).not.toEqual({
      originId: second.originId,
      environmentId: second.environmentId,
      talentId: second.talentId,
      stats: second.stats,
    })
  })

  it('keeps talent hidden and ambition unformed at the beginning', () => {
    const character = generateCharacter(config, 184_001)

    expect(character.ambitionId).toBeNull()
    expect(character.flags).toEqual(
      expect.arrayContaining([
        'scenario:yellow_turban_eve',
        'city:luoyang',
        'talent:hidden',
        'ambition:unformed',
      ]),
    )
  })

  it('maps each starting year to its age and crisis runway', () => {
    expect(
      scenarios.map(({ year, age, monthsUntilCrisis }) => ({
        year,
        age,
        monthsUntilCrisis,
      })),
    ).toEqual([
      { year: 190, age: 18, monthsUntilCrisis: 26 },
      { year: 181, age: 12, monthsUntilCrisis: 36 },
      { year: 183, age: 14, monthsUntilCrisis: 2 },
      { year: 184, age: 15, monthsUntilCrisis: 0 },
    ])
  })
})

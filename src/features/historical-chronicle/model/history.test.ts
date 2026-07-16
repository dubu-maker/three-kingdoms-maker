import { describe, expect, it } from 'vitest'
import {
  getHistoricalEpilogue,
  getHistoricalScene,
  getWorldOutcome,
  resolveWorldOrder,
} from './history'

const baseContext = {
  characterName: '윤하',
  cityName: '낙양',
  originId: 'merchant_child',
  historySceneIndex: 0,
  affiliation: 'none' as const,
  conductTags: [],
  contacts: [],
  information: [],
  figureRelations: {
    zhang_jue: 0,
    liu_bei: 0,
    cao_cao: 0,
    huangfu_song: 0,
  },
  yellowTurbanState: {
    militaryPower: 28,
    popularSupport: 32,
    supplies: 25,
    leadershipCohesion: 30,
    capitalPressure: 0,
    mainLeaderAlive: true,
  },
  worldOrder: 'UNDECIDED' as const,
}

describe('historical chapter', () => {
  it('opens a background-specific access choice in the prologue', () => {
    const scene = getHistoricalScene(baseContext)!

    expect(scene.title).toBe('누런 두건을 감춘 여인')
    expect(scene.choices).toHaveLength(4)
    expect(scene.choices[3]).toMatchObject({
      id: 'trace_medicine',
      advantage: '출신 배경으로 열린 선택',
    })
  })

  it('reflects earlier contacts on the fixed uprising decision', () => {
    const scene = getHistoricalScene({
      ...baseContext,
      historySceneIndex: 1,
      contacts: ['약방 심부름꾼 수례'],
    })!

    expect(scene.kind).toBe('turning_point')
    expect(scene.choices.map((choice) => choice.id)).toEqual([
      'join_taiping',
      'join_han',
      'evacuate_people',
      'watch_and_trade_information',
    ])
    expect(scene.choices[0]!.advantage).toContain('수례')
  })

  it('changes the next scene according to the chosen affiliation', () => {
    const taipingScene = getHistoricalScene({
      ...baseContext,
      historySceneIndex: 2,
      affiliation: 'taiping',
    })!
    const hanScene = getHistoricalScene({
      ...baseContext,
      historySceneIndex: 2,
      affiliation: 'han',
    })!
    const peopleScene = getHistoricalScene({
      ...baseContext,
      historySceneIndex: 2,
      affiliation: 'people',
    })!

    expect(taipingScene.title).toBe('장각 앞에 놓인 곡식')
    expect(taipingScene.encounter?.name).toBe('장각')
    expect(hanScene.title).toBe('조조가 건넨 명령서')
    expect(hanScene.encounter?.name).toBe('조조')
    expect(peopleScene.title).toBe('길을 막은 두 개의 깃발')
    expect(peopleScene.encounter?.name).toBe('유비')
  })

  it('turns the summer crisis into a direct choice with a historical figure', () => {
    const taipingScene = getHistoricalScene({
      ...baseContext,
      historySceneIndex: 3,
      affiliation: 'taiping',
    })!
    const hanScene = getHistoricalScene({
      ...baseContext,
      historySceneIndex: 3,
      affiliation: 'han',
    })!

    expect(taipingScene.encounter?.name).toBe('유비')
    expect(taipingScene.choices.map((choice) => choice.id)).toContain(
      'truce_for_refugees',
    )
    expect(hanScene.encounter?.name).toBe('황보숭')
    expect(hanScene.choices.map((choice) => choice.id)).toContain(
      'warn_yellow_camp',
    )
  })

  it('resolves the same crisis into different histories from accumulated conditions', () => {
    expect(
      resolveWorldOrder({
        militaryPower: 70,
        popularSupport: 62,
        supplies: 55,
        leadershipCohesion: 66,
        capitalPressure: 30,
        mainLeaderAlive: true,
      }),
    ).toBe('YELLOW_EMPIRE')
    expect(
      resolveWorldOrder({
        militaryPower: 48,
        popularSupport: 48,
        supplies: 32,
        leadershipCohesion: 45,
        capitalPressure: 10,
        mainLeaderAlive: true,
      }),
    ).toBe('DUAL_GOVERNMENTS')
    expect(
      resolveWorldOrder({
        militaryPower: 18,
        popularSupport: 30,
        supplies: 12,
        leadershipCohesion: 20,
        capitalPressure: 0,
        mainLeaderAlive: false,
      }),
    ).toBe('HAN_SURVIVES')
    expect(getWorldOutcome('YELLOW_EMPIRE').title).toBe('황천의 건국')
  })

  it('resolves the first chapter into one of four historical positions', () => {
    expect(getHistoricalEpilogue('yellow_remnant').role).toContain('황건')
    expect(getHistoricalEpilogue('han_official').role).toContain('한실')
    expect(getHistoricalEpilogue('people_hero').role).toContain('독립')
    expect(getHistoricalEpilogue('luoyang_broker').role).toContain('정보망')
  })
})

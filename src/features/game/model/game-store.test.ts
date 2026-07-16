import { beforeEach, describe, expect, it } from 'vitest'
import { generateCharacter } from '@/features/character-creation/model/character-generation'
import { getHistoricalScene } from '@/features/historical-chronicle/model/history'
import {
  getContinuationScene,
  getMonthlyEvent,
  resolveEventChoice,
} from '@/features/monthly-life/model/monthly-events'
import { useGameStore } from './game-store'

const generatedCharacter = generateCharacter(
  {
    name: '윤하',
    gender: 'female',
    scenarioId: 'yellow_turban_eve',
    cityId: 'luoyang',
  },
  184_001,
)

const changanCharacter = generateCharacter(
  {
    name: '장솔',
    gender: 'female',
    scenarioId: 'changan_emperor',
    cityId: 'changan',
  },
  190_004,
)

describe('game store', () => {
  beforeEach(() => {
    useGameStore.getState().reset()
  })

  it('advances one month and tracks elapsed time', () => {
    useGameStore.getState().advanceMonth()

    expect(useGameStore.getState()).toMatchObject({
      month: 2,
      elapsedMonths: 1,
    })
  })

  it('moves to January and ages the character after December', () => {
    useGameStore.setState({ year: 183, month: 12, age: 14 })

    useGameStore.getState().advanceMonth()

    expect(useGameStore.getState()).toMatchObject({
      year: 184,
      month: 1,
      age: 15,
    })
  })

  it('stores the generated history while leaving ambition unformed', () => {
    useGameStore.getState().startNewGame(generatedCharacter)

    expect(useGameStore.getState()).toMatchObject({
      characterName: '윤하',
      gender: 'female',
      year: 183,
      cityId: 'luoyang',
      scenarioId: 'yellow_turban_eve',
      ambitionId: null,
      originId: generatedCharacter.originId,
      talentId: generatedCharacter.talentId,
      talentDiscovered: false,
      fateBundleIds: expect.any(Array),
      cardRedrawCount: 0,
      keptLifeCard: null,
      visitedLocationIds: [],
      completedEventIds: [],
    })
    expect(useGameStore.getState().fateBundleIds).toHaveLength(3)
  })

  it('records a historical choice as relationships, means, and conduct instead of stat growth', () => {
    useGameStore.getState().startNewGame(generatedCharacter)
    const state = useGameStore.getState()
    const scene = getHistoricalScene({
      characterName: state.characterName,
      cityName: '낙양',
      originId: state.originId,
      historySceneIndex: state.historySceneIndex,
      affiliation: state.historicalAffiliation,
      conductTags: state.conductTags,
      contacts: state.historicalResources.contacts,
      information: state.historicalResources.information,
      figureRelations: state.historicalFigureRelations,
      yellowTurbanState: state.yellowTurbanState,
      worldOrder: state.worldOrder,
    })!

    useGameStore.getState().chooseHistoricalPath(scene, scene.choices[0]!)

    expect(useGameStore.getState()).toMatchObject({
      historySceneIndex: 0,
      lastHistoricalRecord: {
        sceneId: 'rumor_of_great_peace',
        choiceId: 'shelter_surae',
      },
      historyRecords: [{ choiceId: 'shelter_surae' }],
    })
    expect(useGameStore.getState().historicalResources.contacts).toContain(
      '약방 심부름꾼 수례',
    )
    expect(useGameStore.getState().conductTags).toContain(
      '백성을 외면하지 않음',
    )

    useGameStore.getState().advanceHistoricalScene()
    expect(useGameStore.getState()).toMatchObject({
      historySceneIndex: 1,
      lastHistoricalRecord: null,
    })
  })

  it('uses the final accumulated conditions to open an alternate history', () => {
    useGameStore.getState().startNewGame(generatedCharacter)
    useGameStore.setState({
      historySceneIndex: 4,
      historicalAffiliation: 'taiping',
      yellowTurbanState: {
        militaryPower: 52,
        popularSupport: 55,
        supplies: 40,
        leadershipCohesion: 52,
        capitalPressure: 0,
        mainLeaderAlive: true,
      },
    })
    const state = useGameStore.getState()
    const scene = getHistoricalScene({
      characterName: state.characterName,
      cityName: '낙양',
      originId: state.originId,
      historySceneIndex: state.historySceneIndex,
      affiliation: state.historicalAffiliation,
      conductTags: state.conductTags,
      contacts: state.historicalResources.contacts,
      information: state.historicalResources.information,
      figureRelations: state.historicalFigureRelations,
      yellowTurbanState: state.yellowTurbanState,
      worldOrder: state.worldOrder,
    })!

    useGameStore.getState().chooseHistoricalPath(scene, scene.choices[0]!)

    expect(useGameStore.getState()).toMatchObject({
      worldOrder: 'YELLOW_EMPIRE',
      historicalEndingId: 'yellow_remnant',
      historicalFigureRelations: { zhang_jue: 3 },
    })
  })

  it('allows one redraw and one card to be kept for the next month', () => {
    useGameStore.getState().startNewGame(generatedCharacter)
    const card = {
      id: 'destiny:luoyang_grain_cart',
      slot: 'destiny' as const,
      locationId: 'market' as const,
      eventId: 'luoyang_grain_cart',
      symbol: '米',
      title: '쌀 한 되의 값',
      description: '수상한 곡물 수레를 살핀다.',
      tags: ['개인 서사'],
      risk: '보통' as const,
      outlook: '유리' as const,
    }

    useGameStore.getState().keepLifeCard(card)
    useGameStore.getState().redrawLifeCards()
    useGameStore.getState().redrawLifeCards()

    expect(useGameStore.getState()).toMatchObject({
      cardRedrawCount: 1,
      keptLifeCard: {
        id: card.id,
        heldAtElapsedMonth: 0,
      },
    })

    useGameStore
      .getState()
      .startMonthlyActivity(card.locationId, card.eventId, card.id)
    expect(useGameStore.getState().keptLifeCard).toBeNull()
  })

  it('keeps the selected location through three phases and advances only at month close', () => {
    useGameStore.getState().startNewGame(generatedCharacter)
    let state = useGameStore.getState()
    let context = {
      cityId: generatedCharacter.cityId,
      generationSeed: generatedCharacter.generationSeed,
      elapsedMonths: state.elapsedMonths,
      stats: state.stats,
      completedEventIds: state.completedEventIds,
    }
    const rootEvent = getMonthlyEvent('market', context)
    useGameStore.getState().startMonthlyActivity('market', rootEvent.id)

    useGameStore
      .getState()
      .applyMonthlyPhase(
        resolveEventChoice(rootEvent, 'inspect_ledger', context),
      )

    expect(useGameStore.getState()).toMatchObject({
      year: 183,
      month: 1,
      monthPhase: 'middle',
      selectedLocationId: 'market',
      phaseRecords: [{ phase: 'early' }],
    })

    state = useGameStore.getState()
    context = { ...context, stats: state.stats }
    const middleScene = getContinuationScene(
      rootEvent,
      'middle',
      state.phaseRecords.map(({ phase, choiceId, outcomeTier }) => ({
        phase,
        choiceId,
        outcomeTier,
      })),
    )
    useGameStore
      .getState()
      .applyMonthlyPhase(
        resolveEventChoice(middleScene, 'watch_and_wait', context),
      )

    state = useGameStore.getState()
    context = { ...context, stats: state.stats }
    const lateScene = getContinuationScene(
      rootEvent,
      'late',
      state.phaseRecords.map(({ phase, choiceId, outcomeTier }) => ({
        phase,
        choiceId,
        outcomeTier,
      })),
    )
    useGameStore
      .getState()
      .applyMonthlyPhase(
        resolveEventChoice(lateScene, 'leave_a_record', context),
      )

    expect(useGameStore.getState()).toMatchObject({
      year: 183,
      month: 1,
      elapsedMonths: 0,
      monthReadyToClose: true,
      visitedLocationIds: ['market'],
      completedEventIds: ['luoyang_grain_cart'],
      lastMonthlyRecord: {
        year: 183,
        month: 1,
        eventTitle: '쌀 한 되의 값',
        locationName: '낙양 서시',
        phaseSummaries: expect.any(Array),
      },
    })
    expect(useGameStore.getState().phaseRecords).toHaveLength(3)
    expect(useGameStore.getState().lifeAxes.commerce).toBeGreaterThan(
      createInitialCommerceAxis(),
    )

    useGameStore.getState().closeMonth()

    expect(useGameStore.getState()).toMatchObject({
      year: 183,
      month: 2,
      elapsedMonths: 1,
      monthReadyToClose: false,
      selectedLocationId: null,
      phaseRecords: [],
    })
  })

  it('reveals the latent talent after three months', () => {
    useGameStore.getState().startNewGame(generatedCharacter)

    useGameStore.getState().advanceMonth()
    useGameStore.getState().advanceMonth()
    expect(useGameStore.getState().talentDiscovered).toBe(false)

    useGameStore.getState().advanceMonth()
    expect(useGameStore.getState().talentDiscovered).toBe(true)
  })

  it('pauses a repeated Changan command for a scene choice before settlement', () => {
    useGameStore.getState().startNewGame(changanCharacter)
    const campaign = useGameStore.getState().changanCampaign
    useGameStore.setState({
      changanCampaign: {
        ...campaign,
        commandHistory: [
          {
            year: 190,
            month: 1,
            commandId: 'martial_training',
            title: '군영에서 무예를 닦는다',
          },
        ],
      },
    })

    useGameStore.getState().chooseChanganCommand('martial_training')

    expect(useGameStore.getState().changanCampaign).toMatchObject({
      pendingInterrupt: {
        sceneId: 'training_challenge',
        commandId: 'martial_training',
      },
      lastResult: null,
    })

    useGameStore.getState().chooseChanganInterrupt('observe')

    expect(useGameStore.getState().changanCampaign).toMatchObject({
      pendingInterrupt: null,
      lastResult: { title: '한 번의 빈틈' },
      encounteredNpcIds: ['ma_heung'],
    })
    expect(useGameStore.getState().changanCampaign.commandHistory).toHaveLength(
      2,
    )
  })
})

function createInitialCommerceAxis() {
  return generatedCharacter.stats.gold >= 60 ? 2 : 1
}

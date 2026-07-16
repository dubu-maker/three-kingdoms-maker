import { create } from 'zustand'
import type { GeneratedCharacter } from '@/features/character-creation/model/character-generation'
import type {
  HistoricalChoice,
  HistoricalScene,
} from '@/features/historical-chronicle/model/history'
import { resolveWorldOrder } from '@/features/historical-chronicle/model/history'
import {
  assignFateBundles,
  createInitialLifeAxes,
  getLifeAxisForLocation,
  type LifeCard,
} from '@/features/monthly-life/model/life-cards'
import type {
  AptitudeKey,
  LocationId,
  ResolvedMonthlyOutcome,
} from '@/features/monthly-life/model/monthly-events'
import { initialGameSave, type GameSave } from './game-schema'

type GameStore = GameSave & {
  advanceMonth: () => void
  startMonthlyActivity: (
    locationId: LocationId,
    eventId: string,
    lifeCardId?: string,
  ) => void
  keepLifeCard: (card: LifeCard) => void
  redrawLifeCards: () => void
  chooseHistoricalPath: (
    scene: Pick<HistoricalScene, 'id' | 'dateLabel' | 'title'>,
    choice: HistoricalChoice,
  ) => void
  advanceHistoricalScene: () => void
  applyMonthlyPhase: (outcome: ResolvedMonthlyOutcome) => void
  closeMonth: () => void
  startNewGame: (character: GeneratedCharacter) => void
  reset: () => void
}

export const useGameStore = create<GameStore>((set) => ({
  ...initialGameSave,
  advanceMonth: () => set((state) => nextMonth(state)),
  startMonthlyActivity: (locationId, eventId, lifeCardId) =>
    set((state) => ({
      monthPhase: 'early',
      selectedLocationId: locationId,
      activeEventId: eventId,
      monthReadyToClose: false,
      phaseRecords: [],
      visitedLocationIds: unique([...state.visitedLocationIds, locationId]),
      keptLifeCard:
        state.keptLifeCard &&
        (state.keptLifeCard.id === lifeCardId ||
          (state.keptLifeCard.heldAtElapsedMonth ?? state.elapsedMonths) <
            state.elapsedMonths)
          ? null
          : state.keptLifeCard,
      recentLifeCardIds: lifeCardId
        ? [...state.recentLifeCardIds, lifeCardId].slice(-6)
        : state.recentLifeCardIds,
    })),
  keepLifeCard: (card) =>
    set((state) => ({
      keptLifeCard:
        state.keptLifeCard?.id === card.id
          ? null
          : { ...card, heldAtElapsedMonth: state.elapsedMonths },
    })),
  redrawLifeCards: () =>
    set((state) => ({
      cardRedrawCount:
        state.selectedLocationId === null && state.cardRedrawCount === 0
          ? 1
          : state.cardRedrawCount,
    })),
  chooseHistoricalPath: (scene, choice) =>
    set((state) => {
      const effects = choice.outcome.effects
      const historicalResources = { ...state.historicalResources }
      historicalResources.funds = Math.max(
        0,
        historicalResources.funds + (effects.fundsDelta ?? 0),
      )
      historicalResources.troops = Math.max(
        0,
        historicalResources.troops + (effects.troopsDelta ?? 0),
      )
      if (effects.residence !== undefined) {
        historicalResources.residence = effects.residence
      }
      historicalResources.contacts = unique([
        ...historicalResources.contacts,
        ...(effects.contactsAdd ?? []),
      ])
      historicalResources.information = unique([
        ...historicalResources.information,
        ...(effects.informationAdd ?? []),
      ])

      const record = {
        sceneId: scene.id,
        dateLabel: scene.dateLabel,
        sceneTitle: scene.title,
        choiceId: choice.id,
        choiceLabel: choice.title,
        statement: choice.outcome.statement,
      }

      const yellowTurbanState = applyYellowTurbanEffects(
        state.yellowTurbanState,
        effects.yellowTurban,
      )

      return {
        historicalAffiliation:
          effects.affiliation ?? state.historicalAffiliation,
        historicalStanding: effects.standing ?? state.historicalStanding,
        historicalPosition: effects.position ?? state.historicalPosition,
        historicalBase: effects.base ?? state.historicalBase,
        influenceLevel: Math.min(
          5,
          Math.max(1, state.influenceLevel + (effects.influenceDelta ?? 0)),
        ),
        factionRelations: addRecordValues(
          state.factionRelations,
          effects.relations,
        ),
        historicalFigureRelations: addRecordValues(
          state.historicalFigureRelations,
          effects.figureRelations,
        ),
        yellowTurbanState,
        worldOrder: effects.endingId
          ? resolveWorldOrder(yellowTurbanState)
          : state.worldOrder,
        historicalResources,
        conductTags: unique([
          ...state.conductTags,
          ...(effects.conductAdd ?? []),
        ]),
        historyRecords: [...state.historyRecords, record],
        lastHistoricalRecord: {
          ...record,
          statusChanges: choice.outcome.statusChanges,
          relationshipChanges: choice.outcome.relationshipChanges,
          lostPossibilities: choice.outcome.lostPossibilities,
          future: choice.outcome.future,
        },
        historicalEndingId: effects.endingId ?? state.historicalEndingId,
      }
    }),
  advanceHistoricalScene: () =>
    set((state) => ({
      historySceneIndex: Math.min(5, state.historySceneIndex + 1),
      lastHistoricalRecord: null,
    })),
  applyMonthlyPhase: (outcome) =>
    set((state) => {
      const changes = applyOutcomeEffects(state, outcome)
      const phaseRecord = {
        phase: outcome.phase,
        sceneId: outcome.sceneId,
        choiceId: outcome.choiceId,
        choiceLabel: outcome.choiceLabel,
        outcomeTier: outcome.outcomeTier,
        narrative: outcome.narrative,
        summary: outcome.summary,
        changeLabels: outcome.changeLabels,
      }
      const phaseRecords = [...state.phaseRecords, phaseRecord]

      if (outcome.phase !== 'late') {
        return {
          ...changes,
          phaseRecords,
          monthPhase: outcome.phase === 'early' ? 'middle' : 'late',
        }
      }

      return {
        ...changes,
        phaseRecords,
        monthReadyToClose: true,
        completedEventIds: unique([
          ...state.completedEventIds,
          outcome.rootEventId,
        ]),
        lastMonthlyRecord: {
          year: state.year,
          month: state.month,
          locationId: outcome.locationId,
          locationName: outcome.locationName,
          eventId: outcome.rootEventId,
          eventTitle: outcome.rootEventTitle,
          choiceLabel: outcome.choiceLabel,
          outcomeTier: outcome.outcomeTier,
          success: outcome.success,
          narrative: outcome.narrative,
          summary: phaseRecords.map((record) => record.summary).join(' '),
          phaseSummaries: phaseRecords.map((record) => record.summary),
          changeLabels: phaseRecords.flatMap((record) => record.changeLabels),
        },
      }
    }),
  closeMonth: () =>
    set((state) => ({
      ...nextMonth(state),
      monthPhase: 'early',
      selectedLocationId: null,
      activeEventId: null,
      monthReadyToClose: false,
      phaseRecords: [],
      cardRedrawCount: 0,
    })),
  startNewGame: (character) =>
    set({
      characterName: character.name,
      gender: character.gender,
      age: character.age,
      year: character.year,
      month: character.month,
      scenarioId: character.scenarioId,
      cityId: character.cityId,
      generationSeed: character.generationSeed,
      elapsedMonths: 0,
      talentDiscovered: false,
      fateBundleIds: assignFateBundles(character.generationSeed),
      lifeAxes: createInitialLifeAxes(character.stats),
      cardRedrawCount: 0,
      keptLifeCard: null,
      recentLifeCardIds: [],
      ...buildHistoricalOriginProfile(character),
      historySceneIndex: 0,
      worldOrder: 'UNDECIDED',
      yellowTurbanState: {
        militaryPower: 28,
        popularSupport: 32,
        supplies: 25,
        leadershipCohesion: 30,
        capitalPressure: 0,
        mainLeaderAlive: true,
      },
      historicalFigureRelations: {
        zhang_jue: 0,
        liu_bei: 0,
        cao_cao: 0,
        huangfu_song: 0,
      },
      historicalAffiliation: 'none',
      influenceLevel: 1,
      conductTags: [],
      historyRecords: [],
      lastHistoricalRecord: null,
      historicalEndingId: null,
      monthPhase: 'early',
      selectedLocationId: null,
      activeEventId: null,
      monthReadyToClose: false,
      phaseRecords: [],
      visitedLocationIds: [],
      completedEventIds: [],
      clues: [],
      relationships: {},
      reputations: {},
      aptitudeTrace: {
        martial: 0,
        intellect: 0,
        leadership: 0,
        empathy: 0,
        commerce: 0,
        survival: 0,
      },
      lastMonthlyRecord: null,
      originId: character.originId,
      environmentId: character.environmentId,
      talentId: character.talentId,
      ambitionId: null,
      flags: character.flags,
      stats: character.stats,
      growthModifiers: character.growthModifiers,
    }),
  reset: () => set(initialGameSave),
}))

function nextMonth(state: GameSave) {
  const elapsedMonths = state.elapsedMonths + 1
  const shared = {
    elapsedMonths,
    talentDiscovered: elapsedMonths >= 3,
  }

  return state.month === 12
    ? { ...shared, year: state.year + 1, month: 1, age: state.age + 1 }
    : { ...shared, month: state.month + 1 }
}

function applyOutcomeEffects(state: GameSave, outcome: ResolvedMonthlyOutcome) {
  const effects = outcome.effects
  const stats = { ...state.stats }
  for (const [key, delta] of Object.entries(effects.stats ?? {})) {
    const statKey = key as keyof typeof stats
    stats[statKey] = clampStat(statKey, stats[statKey] + delta)
  }

  const aptitudeTrace = { ...state.aptitudeTrace }
  for (const [key, delta] of Object.entries(effects.aptitudes ?? {})) {
    const aptitudeKey = key as AptitudeKey
    aptitudeTrace[aptitudeKey] = Math.max(0, aptitudeTrace[aptitudeKey] + delta)
  }

  const lifeAxes = { ...state.lifeAxes }
  const lifeAxis = getLifeAxisForLocation(outcome.locationId)
  lifeAxes[lifeAxis] += outcome.outcomeTier === 'great_success' ? 2 : 1

  return {
    stats,
    aptitudeTrace,
    lifeAxes,
    clues: unique([...state.clues, ...(effects.clues ?? [])]),
    flags: unique([...state.flags, ...(effects.flags ?? [])]),
    relationships: addRecordValues(state.relationships, effects.relationships),
    reputations: addRecordValues(state.reputations, effects.reputations),
  }
}

function clampStat(key: keyof GameSave['stats'], value: number) {
  if (key === 'health') return Math.min(200, Math.max(0, value))
  if (key === 'gold') return Math.max(0, value)
  return Math.min(100, Math.max(0, value))
}

function unique(values: string[]) {
  return [...new Set(values)]
}

function addRecordValues(
  current: Record<string, number>,
  changes: Record<string, number> | undefined,
) {
  const result = { ...current }
  for (const [key, value] of Object.entries(changes ?? {})) {
    result[key] = (result[key] ?? 0) + value
  }
  return result
}

function applyYellowTurbanEffects(
  current: GameSave['yellowTurbanState'],
  changes:
    | Partial<Record<keyof GameSave['yellowTurbanState'], number | boolean>>
    | undefined,
) {
  const result = { ...current }
  for (const [key, value] of Object.entries(changes ?? {})) {
    const stateKey = key as keyof typeof result
    if (stateKey === 'mainLeaderAlive') {
      result.mainLeaderAlive = value as boolean
      continue
    }
    result[stateKey] = Math.min(
      100,
      Math.max(0, result[stateKey] + (value as number)),
    ) as never
  }
  return result
}

function buildHistoricalOriginProfile(character: GeneratedCharacter) {
  const cityNames: Record<GeneratedCharacter['cityId'], string> = {
    luoyang: '낙양',
    julu: '거록',
    yingchuan: '영천',
    wancheng: '완성',
    chengdu: '성도',
  }
  const cityName = cityNames[character.cityId]
  const common = {
    historicalPosition: '없음',
    historicalBase: cityName,
    factionRelations: {
      han: 0,
      taiping: 0,
      common: 0,
      merchants: 0,
      liu_bei: 0,
    },
  }

  switch (character.originId) {
    case 'fallen_noble':
      return {
        ...common,
        historicalStanding: `몰락한 사족 출신의 무명인`,
        factionRelations: { ...common.factionRelations, han: 1 },
        historicalResources: {
          funds: 30,
          troops: 0,
          residence: `${cityName}의 낡은 가택`,
          contacts: ['옛 가문의 문객'],
          information: ['관청 문서의 형식'],
        },
      }
    case 'frontier_warrior':
      return {
        ...common,
        historicalStanding: `무가 출신의 무명인`,
        factionRelations: { ...common.factionRelations, han: 1 },
        historicalResources: {
          funds: 35,
          troops: 0,
          residence: `${cityName} 북문 근처의 거처`,
          contacts: ['군영에서 복무한 옛 지인'],
          information: ['군영의 경계 교대 시각'],
        },
      }
    case 'merchant_child':
      return {
        ...common,
        historicalStanding: `상인 집안 출신의 무명인`,
        factionRelations: { ...common.factionRelations, merchants: 2 },
        historicalResources: {
          funds: 60,
          troops: 0,
          residence: `${cityName} 시장의 상점 다락방`,
          contacts: ['가족이 거래하던 상단'],
          information: ['도성 안의 물자 유통로'],
        },
      }
    case 'mountain_farmer':
      return {
        ...common,
        historicalStanding: `농가 출신의 무명인`,
        factionRelations: { ...common.factionRelations, common: 2 },
        historicalResources: {
          funds: 22,
          troops: 0,
          residence: `${cityName} 성 밖의 작은 거처`,
          contacts: ['장날에 만나는 농민들'],
          information: ['도성 밖 곡식 사정'],
        },
      }
    default:
      return {
        ...common,
        historicalStanding: `유민 출신의 무명인`,
        factionRelations: { ...common.factionRelations, common: 1 },
        historicalResources: {
          funds: 16,
          troops: 0,
          residence: null,
          contacts: ['도성의 유민들'],
          information: ['순라를 피하는 골목길'],
        },
      }
  }
}

import type { CityId } from '@/features/character-creation/model/character-generation'
import type { CharacterStats } from '@/features/character-creation/model/character-creation'
import {
  getLocation,
  getMonthlyEvent,
  getRoutineEvent,
  type EventContext,
  type LocationId,
  type MonthlyEvent,
} from './monthly-events'

export type LifeCardSlot = 'safe' | 'growth' | 'world' | 'destiny'
export type LifeAxisKey =
  'learning' | 'people' | 'martial' | 'authority' | 'commerce' | 'wandering'

export type LifeAxes = Record<LifeAxisKey, number>

export type LifeCard = {
  id: string
  slot: LifeCardSlot
  locationId: LocationId
  eventId: string
  symbol: string
  title: string
  description: string
  tags: string[]
  risk: '안전' | '보통' | '주의' | '위험'
  outlook: '안정' | '유리' | '보통' | '불리' | '위험'
  heldAtElapsedMonth?: number
}

export type FateBundle = {
  id: string
  locationIds: LocationId[]
}

type CardHandContext = {
  eventContext: EventContext
  lifeAxes: LifeAxes
  fateBundleIds: string[]
  redrawCount: number
  keptCard: LifeCard | null
  recentCardIds: string[]
}

export const lifeCardSlotLabels: Record<LifeCardSlot, string> = {
  safe: '생활 · 회복',
  growth: '성장 · 생계',
  world: '낙양 · 시대',
  destiny: '운명의 실마리',
}

export const lifeAxisLabels: Record<LifeAxisKey, string> = {
  learning: '학문',
  people: '민생',
  martial: '무예',
  authority: '관부',
  commerce: '상업',
  wandering: '유랑',
}

export const fateBundles: FateBundle[] = [
  { id: 'lost_family', locationIds: ['home', 'inn', 'outskirts'] },
  {
    id: 'empty_granary',
    locationIds: ['government_office', 'market', 'common_quarter'],
  },
  {
    id: 'market_bond',
    locationIds: ['common_quarter', 'market', 'academy'],
  },
  {
    id: 'northern_trial',
    locationIds: ['training_ground', 'outskirts', 'inn'],
  },
  { id: 'yellow_omen', locationIds: ['shrine', 'inn', 'academy'] },
  {
    id: 'forgotten_record',
    locationIds: ['academy', 'government_office', 'home'],
  },
  {
    id: 'roadside_message',
    locationIds: ['outskirts', 'inn', 'training_ground'],
  },
  {
    id: 'hidden_patron',
    locationIds: ['market', 'government_office', 'academy'],
  },
]

const growthCandidates: Array<{
  locationId: LocationId
  axis: LifeAxisKey
  title: string
  description: string
  tags: string[]
}> = [
  {
    locationId: 'academy',
    axis: 'learning',
    title: '서책방의 필사 일감',
    description: '글을 베껴 품삯을 얻고, 문장 사이에 숨은 뜻을 익힌다.',
    tags: ['지략', '필사'],
  },
  {
    locationId: 'market',
    axis: 'commerce',
    title: '장터의 심부름',
    description: '상인들의 부탁을 거들며 값과 사람의 흐름을 배운다.',
    tags: ['금전', '상업'],
  },
  {
    locationId: 'training_ground',
    axis: 'martial',
    title: '북문 기초 수련',
    description: '같은 동작을 되풀이하며 몸과 호흡을 단단히 만든다.',
    tags: ['무력', '수련'],
  },
  {
    locationId: 'government_office',
    axis: 'authority',
    title: '관청의 문서 정리',
    description: '하급 서리의 잡무를 도우며 행정의 순서를 훔쳐본다.',
    tags: ['지략', '관부'],
  },
  {
    locationId: 'common_quarter',
    axis: 'people',
    title: '성남의 품앗이',
    description: '서민가의 일손을 돕고 기록되지 않는 사정을 듣는다.',
    tags: ['인망', '민생'],
  },
  {
    locationId: 'inn',
    axis: 'wandering',
    title: '객잔의 잔심부름',
    description: '여행자를 맞으며 먼 지방의 소식과 길의 형편을 익힌다.',
    tags: ['소문', '유랑'],
  },
]

const worldLocations: LocationId[] = [
  'market',
  'government_office',
  'inn',
  'common_quarter',
  'shrine',
  'outskirts',
  'training_ground',
  'academy',
]

export function assignFateBundles(seed: number) {
  return [...fateBundles]
    .sort(
      (left, right) =>
        stableHash(`${seed}:fate:${left.id}`) -
        stableHash(`${seed}:fate:${right.id}`),
    )
    .slice(0, 3)
    .map((bundle) => bundle.id)
}

export function createInitialLifeAxes(stats: CharacterStats): LifeAxes {
  return {
    learning: axisFromStat(stats.intelligence),
    people: axisFromStat(stats.charisma),
    martial: axisFromStat(stats.martial),
    authority: axisFromStat(stats.leadership),
    commerce: stats.gold >= 60 ? 2 : 1,
    wandering: stats.health >= 90 ? 2 : 1,
  }
}

export function buildLifeCardHand({
  eventContext,
  lifeAxes,
  fateBundleIds,
  redrawCount,
  keptCard,
  recentCardIds,
}: CardHandContext): LifeCard[] {
  const usedLocations = new Set<LocationId>()
  const safe = buildSafeCard(eventContext)
  usedLocations.add(safe.locationId)

  const growthDefinition = pickWeightedGrowth(
    eventContext,
    lifeAxes,
    redrawCount,
    usedLocations,
    recentCardIds,
  )
  const growthEvent = getRoutineEvent(growthDefinition.locationId, eventContext)
  const growth = makeCard({
    slot: 'growth',
    event: growthEvent,
    title: growthDefinition.title,
    description: growthDefinition.description,
    tags: growthDefinition.tags,
    risk: getLocation(growthDefinition.locationId).risk,
    context: eventContext,
  })
  usedLocations.add(growth.locationId)

  const destinyLocation = pickDestinyLocation(
    eventContext,
    fateBundleIds,
    redrawCount,
    usedLocations,
    recentCardIds,
  )
  const destinyEvent = getMonthlyEvent(destinyLocation, eventContext)
  const destiny = makeCard({
    slot: 'destiny',
    event: destinyEvent,
    title: destinyEvent.title,
    description:
      destinyEvent.intro[0] ?? getLocation(destinyLocation).description,
    tags: ['개인 서사', getLocation(destinyLocation).focus[0] ?? '인연'],
    risk: getLocation(destinyLocation).risk,
    context: eventContext,
  })
  usedLocations.add(destiny.locationId)

  const worldLocation = pickWorldLocation(
    eventContext,
    lifeAxes,
    redrawCount,
    usedLocations,
    recentCardIds,
  )
  const worldEvent = getMonthlyEvent(worldLocation, eventContext)
  const world = makeCard({
    slot: 'world',
    event: worldEvent,
    title: worldEvent.title,
    description: worldEvent.intro[0] ?? getLocation(worldLocation).description,
    tags: ['지역 정세', getLocation(worldLocation).focus[0] ?? '사건'],
    risk: getLocation(worldLocation).risk,
    context: eventContext,
  })

  const hand = [safe, growth, world, destiny]
  const kept = keptCard ? { ...keptCard } : null
  if (kept) {
    const sameCardIndex = hand.findIndex((card) => card.id === kept.id)
    if (sameCardIndex >= 0) {
      hand[sameCardIndex] = kept
    } else {
      const replaceIndex = hand.findIndex((card) => card.slot === kept.slot)
      hand[replaceIndex >= 0 ? replaceIndex : hand.length - 1] = kept
    }
  }

  return hand
}

export function getLifeAxisForLocation(locationId: LocationId): LifeAxisKey {
  const axes: Record<LocationId, LifeAxisKey> = {
    home: 'people',
    market: 'commerce',
    academy: 'learning',
    training_ground: 'martial',
    government_office: 'authority',
    inn: 'wandering',
    common_quarter: 'people',
    shrine: 'learning',
    outskirts: 'wandering',
  }
  return axes[locationId]
}

function buildSafeCard(context: EventContext): LifeCard {
  const event = getRoutineEvent('home', context)
  const needsRecovery = context.stats.health < 55 || context.stats.stress > 55
  return makeCard({
    slot: 'safe',
    event,
    title: needsRecovery ? '거처에서 깊이 쉬기' : '거처에서 숨 고르기',
    description: needsRecovery
      ? '몸과 마음이 보내는 경고를 듣고 이번 달은 회복을 우선한다.'
      : '문을 닫고 흐트러진 기력과 생각을 천천히 가다듬는다.',
    tags: ['회복 확정', '휴식'],
    risk: '안전',
    context,
  })
}

function pickWeightedGrowth(
  context: EventContext,
  axes: LifeAxes,
  redrawCount: number,
  usedLocations: Set<LocationId>,
  recentCardIds: string[],
) {
  const available = growthCandidates.filter(
    (candidate) => !usedLocations.has(candidate.locationId),
  )
  if (context.stats.gold < 10) {
    const livelihood = available.find(
      (candidate) => candidate.locationId === 'market',
    )
    if (livelihood) return livelihood
  }
  const fresh = available.filter(
    (candidate) =>
      !wasRecentlyChosen(
        recentCardIds,
        getRoutineEvent(candidate.locationId, context).id,
      ),
  )
  return [...(fresh.length > 0 ? fresh : available)].sort(
    (left, right) =>
      scoreGrowth(right, axes, context, redrawCount) -
      scoreGrowth(left, axes, context, redrawCount),
  )[0]!
}

function scoreGrowth(
  candidate: (typeof growthCandidates)[number],
  axes: LifeAxes,
  context: EventContext,
  redrawCount: number,
) {
  const personalWeight = axes[candidate.axis] * 18
  const chanceWeight =
    stableHash(
      `${context.generationSeed}:${context.elapsedMonths}:${redrawCount}:growth:${candidate.locationId}`,
    ) % 36
  return personalWeight + chanceWeight
}

function pickDestinyLocation(
  context: EventContext,
  bundleIds: string[],
  redrawCount: number,
  usedLocations: Set<LocationId>,
  recentCardIds: string[],
) {
  const assigned = bundleIds
    .map((id) => fateBundles.find((bundle) => bundle.id === id))
    .filter((bundle): bundle is FateBundle => Boolean(bundle))
  const fallback =
    fateBundles[
      stableHash(`${context.generationSeed}:fallback`) % fateBundles.length
    ]!
  const bundles = assigned.length > 0 ? assigned : [fallback]
  const bundle =
    bundles[(context.elapsedMonths + redrawCount) % bundles.length]!
  const available = bundle.locationIds.filter(
    (locationId) => !usedLocations.has(locationId),
  )
  return (
    available.find(
      (locationId) =>
        !wasRecentlyChosen(
          recentCardIds,
          getMonthlyEvent(locationId, context).id,
        ),
    ) ??
    available[0] ??
    bundle.locationIds[0]!
  )
}

function pickWorldLocation(
  context: EventContext,
  axes: LifeAxes,
  redrawCount: number,
  usedLocations: Set<LocationId>,
  recentCardIds: string[],
) {
  const available = worldLocations.filter(
    (locationId) => !usedLocations.has(locationId),
  )
  const fresh = available.filter(
    (locationId) =>
      !wasRecentlyChosen(
        recentCardIds,
        getMonthlyEvent(locationId, context).id,
      ),
  )
  return [...(fresh.length > 0 ? fresh : available)].sort(
    (left, right) =>
      scoreWorld(right, axes, context, redrawCount) -
      scoreWorld(left, axes, context, redrawCount),
  )[0]!
}

function scoreWorld(
  locationId: LocationId,
  axes: LifeAxes,
  context: EventContext,
  redrawCount: number,
) {
  const axisWeight = axes[getLifeAxisForLocation(locationId)] * 10
  const timeWeight =
    locationId === 'shrine' && context.elapsedMonths >= 1
      ? 12
      : locationId === 'outskirts' && context.elapsedMonths >= 2
        ? 16
        : 0
  const chanceWeight =
    stableHash(
      `${context.generationSeed}:${context.elapsedMonths}:${redrawCount}:world:${locationId}`,
    ) % 42
  return axisWeight + timeWeight + chanceWeight
}

function makeCard({
  slot,
  event,
  title,
  description,
  tags,
  risk,
  context,
}: {
  slot: LifeCardSlot
  event: MonthlyEvent
  title: string
  description: string
  tags: string[]
  risk: LifeCard['risk']
  context: EventContext
}): LifeCard {
  return {
    id: `${slot}:${event.id}`,
    slot,
    locationId: event.locationId,
    eventId: event.id,
    symbol: event.symbol,
    title,
    description,
    tags,
    risk,
    outlook: getEventOutlook(event, context.stats, risk),
  }
}

function getEventOutlook(
  event: MonthlyEvent,
  stats: CharacterStats,
  risk: LifeCard['risk'],
): LifeCard['outlook'] {
  if (risk === '안전' || event.choices.every((choice) => !choice.check)) {
    return '안정'
  }
  const differences = event.choices
    .filter((choice) => choice.check)
    .map((choice) => stats[choice.check!.stat] - choice.check!.difficulty)
  const bestDifference = Math.max(...differences)
  if (risk === '위험' && bestDifference < 0) return '위험'
  if (bestDifference >= 2) return '유리'
  if (bestDifference <= -2) return '불리'
  return '보통'
}

function axisFromStat(value: number) {
  return Math.max(1, Math.min(3, Math.floor(value / 5)))
}

function stableHash(value: string) {
  let hash = 2166136261
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function wasRecentlyChosen(recentCardIds: string[], eventId: string) {
  return recentCardIds.some((cardId) => cardId.endsWith(`:${eventId}`))
}

export function getCardLocationName(card: LifeCard, cityId: CityId) {
  return getLocation(card.locationId).names[cityId]
}

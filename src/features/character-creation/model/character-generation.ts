import {
  baseStats,
  environments,
  origins,
  resolveCharacter,
  talents,
  type CharacterStats,
  type ChoiceDefinition,
  type GrowthModifiers,
  type StatKey,
} from './character-creation'

export type Gender = 'female' | 'male'
export type ScenarioId =
  | 'changan_emperor'
  | 'yellow_turban_long'
  | 'yellow_turban_eve'
  | 'yellow_turban_now'
export type CityId =
  'changan' | 'luoyang' | 'julu' | 'yingchuan' | 'wancheng' | 'chengdu'

export type ScenarioDefinition = {
  id: ScenarioId
  year: 181 | 183 | 184 | 190
  age: 12 | 14 | 15 | 18
  name: string
  subtitle: string
  description: string
  monthsUntilCrisis: number
  weights: WeightProfile
}

export type CityDefinition = {
  id: CityId
  name: string
  province: string
  symbol: string
  description: string
  features: string[]
  crisis: string
  weights: WeightProfile
}

type WeightProfile = {
  origin?: Record<string, number>
  environment?: Record<string, number>
  talent?: Record<string, number>
}

export type GenerationConfig = {
  name: string
  gender: Gender
  scenarioId: ScenarioId
  cityId: CityId
}

export type GeneratedCharacter = {
  name: string
  gender: Gender
  age: number
  year: number
  month: 1
  scenarioId: ScenarioId
  cityId: CityId
  generationSeed: number
  originId: string
  environmentId: string
  talentId: string
  ambitionId: null
  stats: CharacterStats
  growthModifiers: GrowthModifiers
  flags: string[]
  origin: ChoiceDefinition
  environment: ChoiceDefinition
  talentHint: string
  biography: string
  omen: string
}

export const genderLabels: Record<Gender, string> = {
  female: '여성',
  male: '남성',
}

export const scenarios: ScenarioDefinition[] = [
  {
    id: 'changan_emperor',
    year: 190,
    age: 18,
    name: '황제의 도시',
    subtitle: '장안 190–196 · 약 80개월 캠페인',
    description:
      '동탁의 공포 정치에서 시작해 이각·곽사의 내전과 헌제의 탈출을 견딘다. 조조보다 먼저 황제를 손에 넣을 자격을 만들어라.',
    monthsUntilCrisis: 26,
    weights: {
      origin: {
        fallen_noble: 4,
        frontier_warrior: 4,
        merchant_child: 4,
        mountain_farmer: 1,
        wandering_refugee: 1,
      },
      environment: {
        school_and_books: 3,
        military_drums: 3,
        market_alleys: 3,
      },
      talent: {
        commanding_instinct: 3,
        reading_people: 3,
        merchant_sense: 2,
      },
    },
  },
  {
    id: 'yellow_turban_long',
    year: 181,
    age: 12,
    name: '흔들리는 민심',
    subtitle: '황건적의 난 3년 전',
    description:
      '소문은 아직 작고 세상은 겉보기에 평온하다. 서른여섯 달 동안 충분히 성장할 수 있다.',
    monthsUntilCrisis: 36,
    weights: {
      environment: {
        strict_discipline: 2,
        school_and_books: 2,
        open_fields: 2,
      },
      talent: { keen_memory: 2, reading_people: 2 },
    },
  },
  {
    id: 'yellow_turban_eve',
    year: 183,
    age: 14,
    name: '누런 하늘의 전야',
    subtitle: '183년 겨울 · 첫 번째 역사 장',
    description:
      '불길한 노래와 부적이 퍼진다. 몇 번의 만남 뒤 황건의 난에서 첫 입장을 정한다.',
    monthsUntilCrisis: 2,
    weights: {
      origin: { wandering_refugee: 2 },
      environment: { market_alleys: 2, wartime_escape: 2 },
      talent: { tenacious_life: 2, reading_people: 2 },
    },
  },
  {
    id: 'yellow_turban_now',
    year: 184,
    age: 15,
    name: '누런 하늘이 일어나다',
    subtitle: '황건적의 난 발발',
    description:
      '평온한 준비 기간은 없다. 첫 달부터 난세의 선택과 지역 사건이 밀려온다.',
    monthsUntilCrisis: 0,
    weights: {
      origin: { wandering_refugee: 3, mountain_farmer: 2 },
      environment: { wartime_escape: 4, military_drums: 2 },
      talent: { tenacious_life: 3, strong_bones: 2 },
    },
  },
]

export const cities: CityDefinition[] = [
  {
    id: 'changan',
    name: '장안',
    province: '사례 · 임시 황도',
    symbol: '帝',
    description:
      '동탁이 헌제를 끼고 옮겨 온 황제의 도시. 궁정과 서량군, 굶주린 백성이 한 성벽 안에서 충돌한다.',
    features: ['헌제·충신파 접근', '서량군 군부', '암시장과 장안 민심'],
    crisis: '192년 봄, 왕윤의 밀모가 동탁의 목숨과 장안의 미래를 가른다.',
    weights: {
      origin: { fallen_noble: 3, frontier_warrior: 3, merchant_child: 3 },
      environment: {
        school_and_books: 2,
        military_drums: 2,
        market_alleys: 2,
      },
      talent: { commanding_instinct: 2, reading_people: 2, merchant_sense: 2 },
    },
  },
  {
    id: 'luoyang',
    name: '낙양',
    province: '사례 · 황도',
    symbol: '京',
    description: '관료와 상단, 소문과 음모가 모이는 후한의 수도.',
    features: ['관청·사족 사회 접근', '상단과 궁중의 소문'],
    crisis: '도성 안의 밀고와 체포, 조정의 혼란으로 번진다.',
    weights: {
      origin: { fallen_noble: 4, merchant_child: 3 },
      environment: {
        school_and_books: 3,
        market_alleys: 3,
        strict_discipline: 2,
      },
      talent: { keen_memory: 3, reading_people: 3, merchant_sense: 2 },
    },
  },
  {
    id: 'julu',
    name: '거록',
    province: '기주',
    symbol: '鹿',
    description: '태평도의 가르침이 민심 깊숙이 스며든 북방의 고을.',
    features: ['태평도 인연 접근', '봉기의 중심'],
    crisis: '봉기의 중심에서 가담과 밀고, 도주 중 하나를 강요받는다.',
    weights: {
      origin: { mountain_farmer: 4, wandering_refugee: 3 },
      environment: { open_fields: 3, wartime_escape: 3 },
      talent: { tenacious_life: 3, strong_bones: 2, reading_people: 2 },
    },
  },
  {
    id: 'yingchuan',
    name: '영천',
    province: '예주',
    symbol: '潁',
    description: '학문과 인재로 이름 높지만 곧 거대한 전장이 될 땅.',
    features: ['학자·문사 사회 접근', '관군과 황건의 충돌'],
    crisis: '토벌군과 황건군이 맞붙으며 부상병과 난민이 거리를 메운다.',
    weights: {
      origin: { fallen_noble: 3, mountain_farmer: 2 },
      environment: { school_and_books: 4, military_drums: 2 },
      talent: { keen_memory: 4, commanding_instinct: 3 },
    },
  },
  {
    id: 'wancheng',
    name: '완성',
    province: '형주 · 남양',
    symbol: '宛',
    description: '남북의 물자가 오가는 요충지이자 성벽을 둘러싼 분쟁의 땅.',
    features: ['상단·군영 접근', '남북 교통로의 정보'],
    crisis: '지역 관리의 몰락 뒤 성을 차지하려는 세력이 충돌한다.',
    weights: {
      origin: { merchant_child: 3, frontier_warrior: 2, mountain_farmer: 2 },
      environment: { market_alleys: 3, military_drums: 3 },
      talent: { merchant_sense: 3, strong_bones: 2, commanding_instinct: 2 },
    },
  },
  {
    id: 'chengdu',
    name: '성도',
    province: '익주',
    symbol: '蜀',
    description: '전란의 중심에서 멀리 떨어진 비옥하고 부유한 서남의 도시.',
    features: ['익주 사족·상단 접근', '중원 소식이 늦게 도착'],
    crisis: '직접 전투보다 물가 상승과 난민, 뒤늦은 소문으로 다가온다.',
    weights: {
      origin: { merchant_child: 3, mountain_farmer: 3 },
      environment: { market_alleys: 3, open_fields: 3, school_and_books: 2 },
      talent: { merchant_sense: 3, reading_people: 2, tenacious_life: 2 },
    },
  },
]

const talentHints: Record<string, string> = {
  strong_bones: '고된 일을 마친 뒤에도 몸의 움직임이 흐트러지지 않는다.',
  keen_memory: '스쳐 들은 말과 글귀를 이상하리만큼 오래 기억한다.',
  commanding_instinct: '여럿이 움직일 때 자연스럽게 빈틈과 흐름을 먼저 본다.',
  reading_people: '말보다 표정과 침묵에서 더 많은 것을 알아차린다.',
  merchant_sense: '물건을 보면 값과 쓰임, 팔릴 곳부터 떠올린다.',
  tenacious_life: '쉽게 지치지 않고 낯선 곳에서도 빠르게 기운을 되찾는다.',
}

export function generateCharacter(
  config: GenerationConfig,
  seed: number,
): GeneratedCharacter {
  const scenario = getScenario(config.scenarioId)
  const city = getCity(config.cityId)
  const random = createRandom(mixSeed(seed, `${scenario.id}:${city.id}`))

  const origin = pickWeighted(
    origins,
    mergeWeights(scenario.weights.origin, city.weights.origin),
    random,
  )
  const environment = pickWeighted(
    environments,
    mergeWeights(scenario.weights.environment, city.weights.environment),
    random,
  )
  const talent = pickWeighted(
    talents,
    mergeWeights(scenario.weights.talent, city.weights.talent),
    random,
  )

  const preview = resolveCharacter({
    name: config.name,
    originId: origin.id,
    environmentId: environment.id,
    talentId: talent.id,
    ambitionId: null,
  })
  const stats = addNaturalVariation(preview.stats, random)

  return {
    name: config.name.trim(),
    gender: config.gender,
    age: scenario.age,
    year: scenario.year,
    month: 1,
    scenarioId: scenario.id,
    cityId: city.id,
    generationSeed: seed,
    originId: origin.id,
    environmentId: environment.id,
    talentId: talent.id,
    ambitionId: null,
    stats,
    growthModifiers: preview.growthModifiers,
    flags: [
      ...preview.flags,
      `scenario:${scenario.id}`,
      `city:${city.id}`,
      'ambition:unformed',
      'talent:hidden',
    ],
    origin,
    environment,
    talentHint:
      talentHints[talent.id] ?? '아직 설명하기 어려운 기질이 숨어 있다.',
    biography: buildGeneratedBiography(
      config.name,
      scenario,
      city,
      origin,
      environment,
    ),
    omen:
      scenario.id === 'changan_emperor'
        ? `${scenario.monthsUntilCrisis}개월 뒤, ${city.crisis}`
        : scenario.monthsUntilCrisis === 0
          ? city.crisis
          : scenario.id === 'yellow_turban_eve'
            ? `겨울이 지나면, ${city.crisis}`
            : `${scenario.monthsUntilCrisis}개월 뒤, ${city.crisis}`,
  }
}

export function createGenerationSeed() {
  const values = new Uint32Array(1)
  globalThis.crypto.getRandomValues(values)
  return values[0] ?? Date.now()
}

export function getScenario(id: ScenarioId) {
  const scenario = scenarios.find((item) => item.id === id)
  if (!scenario) throw new Error(`알 수 없는 시작 시나리오: ${id}`)
  return scenario
}

export function getCity(id: CityId) {
  const city = cities.find((item) => item.id === id)
  if (!city) throw new Error(`알 수 없는 시작 도시: ${id}`)
  return city
}

export function getTalent(id: string | null) {
  return talents.find((talent) => talent.id === id)
}

function pickWeighted(
  options: ChoiceDefinition[],
  weights: Record<string, number>,
  random: () => number,
) {
  const total = options.reduce(
    (sum, option) => sum + (weights[option.id] ?? 1),
    0,
  )
  let target = random() * total

  for (const option of options) {
    target -= weights[option.id] ?? 1
    if (target <= 0) return option
  }

  return options.at(-1)!
}

function mergeWeights(...profiles: Array<Record<string, number> | undefined>) {
  const result: Record<string, number> = {}
  for (const profile of profiles) {
    for (const [id, weight] of Object.entries(profile ?? {})) {
      result[id] = (result[id] ?? 1) * weight
    }
  }
  return result
}

function addNaturalVariation(
  stats: CharacterStats,
  random: () => number,
): CharacterStats {
  const result = { ...stats }
  const coreStats: StatKey[] = [
    'martial',
    'intelligence',
    'leadership',
    'charisma',
  ]

  for (const key of coreStats) result[key] += randomInteger(random, -1, 1)
  result.health = Math.max(1, result.health + randomInteger(random, -1, 1) * 5)
  result.stress = Math.max(0, result.stress + randomInteger(random, 0, 2))
  result.gold = Math.max(0, result.gold + randomInteger(random, -1, 1) * 10)

  return result
}

function randomInteger(random: () => number, min: number, max: number) {
  return Math.floor(random() * (max - min + 1)) + min
}

function buildGeneratedBiography(
  name: string,
  scenario: ScenarioDefinition,
  city: CityDefinition,
  origin: ChoiceDefinition,
  environment: ChoiceDefinition,
) {
  const displayName = name.trim() || '이름 없는 아이'
  return `${withTopic(displayName)} ${origin.narrative} ${environment.narrative}. ${scenario.year}년 ${city.name}, 아직 자신의 재능과 뜻을 알지 못한 채 난세의 문턱에 섰다.`
}

function withTopic(name: string) {
  const lastCharacter = name.at(-1)
  if (!lastCharacter) return name
  const code = lastCharacter.charCodeAt(0)
  const hasBatchim =
    code >= 0xac00 && code <= 0xd7a3 && (code - 0xac00) % 28 !== 0
  return `${name}${hasBatchim ? '은' : '는'}`
}

function mixSeed(seed: number, salt: string) {
  let hash = seed >>> 0
  for (const character of salt) {
    hash = Math.imul(hash ^ character.charCodeAt(0), 16777619)
  }
  return hash >>> 0
}

function createRandom(seed: number) {
  let state = seed >>> 0
  return () => {
    state += 0x6d2b79f5
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

export const defaultGenerationConfig: GenerationConfig = {
  name: '',
  gender: 'female',
  scenarioId: 'changan_emperor',
  cityId: 'changan',
}

export const generationBaseStats = baseStats

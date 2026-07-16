export const statKeys = [
  'martial',
  'intelligence',
  'leadership',
  'charisma',
  'health',
  'stress',
  'gold',
] as const

export const growthStatKeys = [
  'martial',
  'intelligence',
  'leadership',
  'charisma',
] as const

export type StatKey = (typeof statKeys)[number]
export type GrowthStatKey = (typeof growthStatKeys)[number]
export type CharacterStats = Record<StatKey, number>
export type GrowthModifiers = Record<GrowthStatKey, number>
export type SelectionField =
  'originId' | 'environmentId' | 'talentId' | 'ambitionId'

export type CharacterCreationState = {
  name: string
  originId: string | null
  environmentId: string | null
  talentId: string | null
  ambitionId: string | null
}

export type ChoiceDefinition = {
  id: string
  name: string
  symbol: string
  description: string
  effects: string[]
  tags: string[]
  flags: string[]
  narrative: string
  statDelta?: Partial<CharacterStats>
  growthModifier?: Partial<Record<GrowthStatKey, number>>
}

export type CreationStep = {
  id: 'origin' | 'environment' | 'talent' | 'ambition'
  label: string
  title: string
  description: string
  field: SelectionField
  options: ChoiceDefinition[]
}

export type CharacterPreview = {
  displayName: string
  age: 15
  stats: CharacterStats
  statDelta: CharacterStats
  growthModifiers: GrowthModifiers
  flags: string[]
  choices: Partial<Record<SelectionField, ChoiceDefinition>>
}

export type CreatedCharacter = {
  name: string
  age: 15
  originId: string
  environmentId: string
  talentId: string
  ambitionId: string
  stats: CharacterStats
  growthModifiers: GrowthModifiers
  flags: string[]
}

export const statLabels: Record<StatKey, string> = {
  martial: '무력',
  intelligence: '지략',
  leadership: '통솔',
  charisma: '인망',
  health: '체력',
  stress: '스트레스',
  gold: '금전',
}

export const baseStats: CharacterStats = {
  martial: 8,
  intelligence: 8,
  leadership: 8,
  charisma: 10,
  health: 80,
  stress: 0,
  gold: 50,
}

const baseGrowthModifiers: GrowthModifiers = {
  martial: 1,
  intelligence: 1,
  leadership: 1,
  charisma: 1,
}

export const emptyCreationState: CharacterCreationState = {
  name: '',
  originId: null,
  environmentId: null,
  talentId: null,
  ambitionId: null,
}

export const origins: ChoiceDefinition[] = [
  {
    id: 'fallen_noble',
    name: '옛 문벌의 후예',
    symbol: '門',
    description:
      '한때 이름 높았던 문벌의 후예. 오래된 예법과 서책, 희미한 인연이 남아 있다.',
    effects: ['지략 +2 · 인망 +2', '금전 -20'],
    tags: ['사족 인맥', '가문의 채무'],
    flags: ['origin:noble', 'connection:gentry', 'burden:family_debt'],
    narrative: '오래된 문벌의 후예로 태어나',
    statDelta: { intelligence: 2, charisma: 2, gold: -20 },
  },
  {
    id: 'frontier_warrior',
    name: '변경을 지키던 무가',
    symbol: '武',
    description:
      '봉화와 말발굽 소리가 끊이지 않는 변방에서 무인의 규율을 배웠다.',
    effects: ['무력 +2 · 통솔 +2', '체력 +5 · 스트레스 +5'],
    tags: ['군영 인맥', '변방의 긴장'],
    flags: ['origin:warrior', 'connection:military', 'region:frontier'],
    narrative: '변경을 지키던 무가에서 태어나',
    statDelta: { martial: 2, leadership: 2, health: 5, stress: 5 },
  },
  {
    id: 'merchant_child',
    name: '저잣거리 상인의 자식',
    symbol: '商',
    description:
      '사람과 물자가 오가는 장터에서 셈과 흥정, 소문의 가치를 익혔다.',
    effects: ['지략 +1 · 인망 +2', '통솔 -1 · 금전 +30'],
    tags: ['상단 인맥', '흥정꾼'],
    flags: ['origin:merchant', 'connection:trade', 'choice:haggle'],
    narrative: '저잣거리 상인의 자식으로 태어나',
    statDelta: { intelligence: 1, charisma: 2, leadership: -1, gold: 30 },
  },
  {
    id: 'mountain_farmer',
    name: '산골 농가의 아이',
    symbol: '農',
    description:
      '거친 땅을 일구며 계절과 굶주림, 평범한 백성의 마음을 몸으로 배웠다.',
    effects: ['무력 +1 · 지략 -1', '체력 +15 · 금전 -10'],
    tags: ['농촌 인연', '민심 감각'],
    flags: ['origin:farmer', 'connection:rural', 'knowledge:land'],
    narrative: '산골 농가의 아이로 태어나',
    statDelta: { martial: 1, intelligence: -1, health: 15, gold: -10 },
  },
  {
    id: 'wandering_refugee',
    name: '떠돌이 유랑민',
    symbol: '旅',
    description:
      '정착할 곳 없이 길 위를 전전하며 낯선 이와 위기를 견디는 법을 익혔다.',
    effects: ['인망 +1 · 체력 +5', '스트레스 +5 · 금전 -20'],
    tags: ['여행 경험', '이방인의 눈'],
    flags: ['origin:wanderer', 'connection:traveler', 'choice:outsider'],
    narrative: '길 위를 떠도는 유랑민으로 태어나',
    statDelta: { charisma: 1, health: 5, stress: 5, gold: -20 },
  },
]

export const environments: ChoiceDefinition[] = [
  {
    id: 'strict_discipline',
    name: '엄격한 훈육',
    symbol: '訓',
    description:
      '매일 정해진 시각에 일어나 몸과 마음을 다스리는 규율 속에서 자랐다.',
    effects: ['통솔 +2 · 스트레스 +5', '수련 효율 +10%'],
    tags: ['규율', '수련 습관'],
    flags: ['environment:discipline', 'modifier:training_efficiency'],
    narrative: '엄격한 훈육 아래 규율을 익히며 자랐다',
    statDelta: { leadership: 2, stress: 5 },
  },
  {
    id: 'school_and_books',
    name: '서당과 서책',
    symbol: '書',
    description:
      '먹 냄새 밴 방에서 고전과 역사, 사람의 흥망을 오래 들여다보았다.',
    effects: ['지략 +2 · 체력 -5', '공부 스트레스 비용 감소'],
    tags: ['학문 습관', '고전 지식'],
    flags: ['environment:scholar', 'modifier:study_stress'],
    narrative: '서당과 서책에 파묻혀 학문을 익히며 자랐다',
    statDelta: { intelligence: 2, health: -5 },
  },
  {
    id: 'military_drums',
    name: '군영의 북소리',
    symbol: '軍',
    description: '병사들의 함성과 북소리를 들으며 대열과 전장의 질서를 익혔다.',
    effects: ['무력 +1 · 통솔 +1', '체력 +5'],
    tags: ['군영 경험', '군사 행동 특화'],
    flags: ['environment:military', 'modifier:military_action'],
    narrative: '군영의 북소리를 들으며 전장의 질서를 배웠다',
    statDelta: { martial: 1, leadership: 1, health: 5 },
  },
  {
    id: 'market_alleys',
    name: '장터와 골목',
    symbol: '市',
    description:
      '수많은 얼굴과 욕망이 스치는 골목에서 말과 눈치로 길을 열었다.',
    effects: ['인망 +2 · 금전 +10', '교섭·상업 사건 우대'],
    tags: ['거리 감각', '교섭 경험'],
    flags: ['environment:market', 'modifier:commerce_event'],
    narrative: '장터와 골목을 누비며 사람의 마음을 읽고 자랐다',
    statDelta: { charisma: 2, gold: 10 },
  },
  {
    id: 'open_fields',
    name: '들판의 자유',
    symbol: '野',
    description:
      '탁 트인 들판과 산천을 벗 삼아 스스로 결정하고 책임지는 법을 배웠다.',
    effects: ['체력 +10', '휴식 스트레스 회복량 증가'],
    tags: ['자립심', '야외 생활'],
    flags: ['environment:wild', 'modifier:rest_recovery'],
    narrative: '들판과 산천을 벗 삼아 자유롭게 자랐다',
    statDelta: { health: 10 },
  },
  {
    id: 'wartime_escape',
    name: '전란의 피난길',
    symbol: '亂',
    description:
      '불타는 마을과 피난 행렬 속에서 위기를 먼저 알아채는 법을 배웠다.',
    effects: ['스트레스 +5 · 금전 -10', '부정적 사건 피해 감소'],
    tags: ['위기 감각', '생존 본능'],
    flags: ['environment:refugee', 'modifier:negative_event_guard'],
    narrative: '전란의 피난길에서 수많은 위기를 견디며 자랐다',
    statDelta: { stress: 5, gold: -10 },
  },
]

export const talents: ChoiceDefinition[] = [
  {
    id: 'strong_bones',
    name: '강골',
    symbol: '力',
    description: '남보다 빠르게 몸의 쓰임을 익히고 고된 수련도 오래 견딘다.',
    effects: ['무력 성장 +20%', '육체 행동 체력 소비 -10%'],
    tags: ['무력 성장', '튼튼한 몸'],
    flags: ['talent:martial', 'modifier:physical_cost'],
    narrative: '강인한 몸을 타고났고',
    growthModifier: { martial: 0.2 },
  },
  {
    id: 'keen_memory',
    name: '명석한 기억',
    symbol: '智',
    description:
      '한 번 읽거나 들은 것은 오래 기억하고 서로 다른 지식을 잇는다.',
    effects: ['지략 성장 +20%', '공부 특수 성공 확률 증가'],
    tags: ['지략 성장', '비상한 기억'],
    flags: ['talent:intelligence', 'modifier:study_success'],
    narrative: '한 번 본 것을 잊지 않는 재능이 있으며',
    growthModifier: { intelligence: 0.2 },
  },
  {
    id: 'commanding_instinct',
    name: '지휘 감각',
    symbol: '將',
    description:
      '여러 사람의 움직임을 한눈에 파악하고 흐트러진 대열을 바로잡는다.',
    effects: ['통솔 성장 +20%', '군사 사건 지휘 선택지 해금'],
    tags: ['통솔 성장', '지휘 선택지'],
    flags: ['talent:leadership', 'choice:command'],
    narrative: '사람과 군세의 흐름을 읽는 재능이 있으며',
    growthModifier: { leadership: 0.2 },
  },
  {
    id: 'reading_people',
    name: '사람을 읽는 눈',
    symbol: '眼',
    description: '표정과 침묵 속에 숨은 마음을 알아채고 적당한 말을 건넨다.',
    effects: ['인망 성장 +20%', '관계 상승량 증가'],
    tags: ['인망 성장', '관계 감각'],
    flags: ['talent:charisma', 'modifier:relationship_gain'],
    narrative: '사람의 마음을 헤아리는 눈을 타고났고',
    growthModifier: { charisma: 0.2 },
  },
  {
    id: 'merchant_sense',
    name: '타고난 상재',
    symbol: '財',
    description:
      '물건과 정보의 가치를 빠르게 헤아리고 이익이 흐를 길을 찾는다.',
    effects: ['금전 보상 +15%', '거래 비용 감소'],
    tags: ['거래 감각', '금전 특화'],
    flags: ['talent:commerce', 'modifier:gold_reward'],
    narrative: '재물이 흐르는 길을 알아보는 상재가 있고',
  },
  {
    id: 'tenacious_life',
    name: '질긴 생명력',
    symbol: '生',
    description:
      '쓰러져도 금세 일어나며 낯선 환경과 고단한 생활에 잘 적응한다.',
    effects: ['휴식 체력 회복 +20%', '스트레스 증가량 -10%'],
    tags: ['회복 특화', '강한 생존력'],
    flags: [
      'talent:survival',
      'modifier:health_recovery',
      'modifier:stress_gain',
    ],
    narrative: '어떤 고난에도 다시 일어서는 생명력을 지녔고',
  },
]

export const ambitions: ChoiceDefinition[] = [
  {
    id: 'protect_people',
    name: '백성을 지키겠다',
    symbol: '民',
    description:
      '힘없는 이들이 전란에 짓밟히지 않도록 삶의 터전을 지키고 싶다.',
    effects: ['구휼·치안·민심 행동으로 진행', '목민관 · 의병장 · 성군'],
    tags: ['백성 수호', '민심의 길'],
    flags: ['ambition:protect_people', 'ending:people'],
    narrative: '언젠가 백성을 지키는 사람이 되기를 바라고 있다',
  },
  {
    id: 'great_general',
    name: '천하의 명장이 되겠다',
    symbol: '將',
    description: '수많은 군사를 이끌고 전장의 승패를 뒤집는 장수가 되고 싶다.',
    effects: ['수련·전투·토벌 행동으로 진행', '장수 · 대장군'],
    tags: ['명장', '전장의 길'],
    flags: ['ambition:great_general', 'ending:general'],
    narrative: '천하에 이름을 떨칠 명장이 되기를 꿈꾸고 있다',
  },
  {
    id: 'royal_strategist',
    name: '군주를 움직이는 책사',
    symbol: '策',
    description:
      '칼보다 예리한 계책으로 군주의 선택과 천하의 판도를 바꾸고 싶다.',
    effects: ['병법·계책·협상 행동으로 진행', '참모 · 재상 · 책사'],
    tags: ['책사', '계책의 길'],
    flags: ['ambition:strategist', 'ending:strategist'],
    narrative: '지혜로 군주와 천하를 움직이기를 꿈꾸고 있다',
  },
  {
    id: 'great_merchant',
    name: '중원을 잇는 거상',
    symbol: '商',
    description:
      '끊어진 길을 다시 잇고 물자와 재물이 흐르는 거대한 상단을 만들고 싶다.',
    effects: ['거래·투자·교역 행동으로 진행', '거상 · 대상인'],
    tags: ['거상', '재물의 길'],
    flags: ['ambition:merchant', 'ending:merchant'],
    narrative: '중원의 길을 잇는 거상이 되기를 바라고 있다',
  },
  {
    id: 'free_wanderer',
    name: '속박 없는 유랑객',
    symbol: '旅',
    description:
      '명예와 권력에 얽매이지 않고 천하를 누비며 자신의 이야기를 찾고 싶다.',
    effects: ['여행·탐험·인연 행동으로 진행', '협객 · 유랑객 · 은자'],
    tags: ['유랑', '자유의 길'],
    flags: ['ambition:wanderer', 'ending:wanderer'],
    narrative: '속박 없이 천하를 떠돌며 자신의 길을 찾고 싶어 한다',
  },
  {
    id: 'raise_banner',
    name: '스스로 깃발을 세우겠다',
    symbol: '旗',
    description:
      '누군가의 명을 따르기보다 사람을 모아 자신의 뜻으로 천하를 겨루고 싶다.',
    effects: ['명성·세력·인재 행동으로 진행', '군웅 · 제후 · 천하인'],
    tags: ['군웅', '패업의 길'],
    flags: ['ambition:raise_banner', 'ending:ruler'],
    narrative: '마침내 자신의 깃발을 세우려는 큰 뜻을 품고 있다',
  },
  {
    id: 'undecided',
    name: '아직 정하지 않았다',
    symbol: '未',
    description: '앞날을 미리 정하지 않고 난세를 살아가며 자신의 길을 찾는다.',
    effects: ['특정 야망 보너스 없음', '주요 사건을 통해 다시 선택'],
    tags: ['열린 운명', '자유 선택'],
    flags: ['ambition:undecided'],
    narrative: '아직 먼 훗날의 뜻은 정하지 않은 채 자신의 길을 찾고 있다',
  },
]

export const creationSteps: CreationStep[] = [
  {
    id: 'origin',
    label: '출신',
    title: '어디에서 태어났는가',
    description:
      '태어난 곳은 운명의 시작점일 뿐이다. 그러나 난세에서 시작점의 차이는 결코 작지 않다.',
    field: 'originId',
    options: origins,
  },
  {
    id: 'environment',
    label: '성장 환경',
    title: '어떤 세월을 보냈는가',
    description: '같은 집안에서 태어나도 무엇을 보고 배우며 자랐는지는 다르다.',
    field: 'environmentId',
    options: environments,
  },
  {
    id: 'talent',
    label: '초기 재능',
    title: '무엇을 타고났는가',
    description:
      '노력은 사람을 바꾸지만, 누구에게나 조금 더 빠르게 익히는 것이 있다.',
    field: 'talentId',
    options: talents,
  },
  {
    id: 'ambition',
    label: '야망',
    title: '무엇을 위해 살아갈 것인가',
    description:
      '난세에서는 살아남는 것만으로도 충분할 수 있다. 그러나 어떤 사람은 그 너머를 바라본다.',
    field: 'ambitionId',
    options: ambitions,
  },
]

export function resolveCharacter(
  state: CharacterCreationState,
): CharacterPreview {
  const stats = { ...baseStats }
  const growthModifiers = { ...baseGrowthModifiers }
  const choices: CharacterPreview['choices'] = {}
  const flags: string[] = []

  for (const step of creationSteps) {
    const selectedId = state[step.field]
    const choice = step.options.find((option) => option.id === selectedId)

    if (!choice) continue

    choices[step.field] = choice
    flags.push(...choice.flags)

    for (const [key, value] of Object.entries(choice.statDelta ?? {})) {
      stats[key as StatKey] += value
    }

    for (const [key, value] of Object.entries(choice.growthModifier ?? {})) {
      growthModifiers[key as GrowthStatKey] += value
    }
  }

  return {
    displayName: state.name.trim() || '이름 없는 아이',
    age: 15,
    stats,
    statDelta: Object.fromEntries(
      statKeys.map((key) => [key, stats[key] - baseStats[key]]),
    ) as CharacterStats,
    growthModifiers,
    flags: [...new Set(flags)],
    choices,
  }
}

export function isCreationComplete(state: CharacterCreationState) {
  return (
    state.name.trim().length > 0 &&
    creationSteps.every((step) => state[step.field] !== null)
  )
}

export function finalizeCharacter(
  state: CharacterCreationState,
): CreatedCharacter {
  if (!isCreationComplete(state)) {
    throw new Error(
      '인물 생성을 완료하려면 이름과 모든 운명을 선택해야 합니다.',
    )
  }

  const preview = resolveCharacter(state)

  return {
    name: state.name.trim(),
    age: preview.age,
    originId: state.originId!,
    environmentId: state.environmentId!,
    talentId: state.talentId!,
    ambitionId: state.ambitionId!,
    stats: preview.stats,
    growthModifiers: preview.growthModifiers,
    flags: preview.flags,
  }
}

export function buildBiography(state: CharacterCreationState) {
  const preview = resolveCharacter(state)
  const origin = preview.choices.originId?.narrative
  const environment = preview.choices.environmentId?.narrative
  const talent = preview.choices.talentId?.narrative
  const ambition = preview.choices.ambitionId?.narrative

  if (!origin || !environment || !talent || !ambition) return ''

  return `${withTopic(preview.displayName)} ${origin} ${environment}. ${talent}, ${ambition}. 한실의 기운이 저물어가는 어느 봄, ${withTopic(preview.displayName)} 열다섯 살이 되었다.`
}

function withTopic(name: string) {
  const lastCharacter = name.at(-1)
  if (!lastCharacter) return name

  const code = lastCharacter.charCodeAt(0)
  const hasBatchim =
    code >= 0xac00 && code <= 0xd7a3 && (code - 0xac00) % 28 !== 0

  return `${name}${hasBatchim ? '은' : '는'}`
}

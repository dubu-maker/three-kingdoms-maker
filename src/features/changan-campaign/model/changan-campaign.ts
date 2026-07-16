import type { CharacterStats } from '@/features/character-creation/model/character-creation'

export type ChanganPhaseId =
  | 'terror'
  | 'brief_spring'
  | 'dogs_war'
  | 'escape'
  | 'dong_zhuo_rule'
  | 'reconstruction'
  | 'ended'

export type ChanganRoleId =
  'court_attendant' | 'liang_soldier' | 'market_merchant'

export type ChanganFactionKey = 'court' | 'liang' | 'coalition' | 'people'

export type ChanganLadderKey =
  'martial' | 'learning' | 'commerce' | 'connections' | 'office' | 'people'

export type ChanganEndingId =
  | 'hold_the_emperor'
  | 'cao_cao_retainer'
  | 'lord_of_changan'
  | 'dong_zhuos_hound'
  | 'reconstruction_chancellor'
  | 'retired_commoner'
  | 'died_in_chaos'
  | 'executed'
  | 'emperor_broker'

export type ChanganLastResult = {
  kind: 'command' | 'milestone'
  title: string
  narrative: string
  changes: string[]
}

export type ChanganCampaignState = {
  phase: ChanganPhaseId
  role: ChanganRoleId
  factionRelations: Record<ChanganFactionKey, number>
  influence: number
  food: number
  escortMerit: number
  resolvedMilestoneIds: string[]
  resolvedRippleIds: string[]
  encounteredNpcIds: string[]
  pendingInterrupt: { sceneId: string; commandId: string } | null
  flags: string[]
  lastResult: ChanganLastResult | null
  endingId: ChanganEndingId | null
  commandHistory: Array<{
    year: number
    month: number
    commandId: string
    title: string
  }>
}

export type ChanganContext = {
  year: number
  month: number
  stats: CharacterStats
  campaign: ChanganCampaignState
}

export type ChanganEffect = {
  stats?: Partial<CharacterStats>
  factions?: Partial<Record<ChanganFactionKey, number>>
  influence?: number
  food?: number
  escortMerit?: number
  phase?: ChanganPhaseId
  flagsAdd?: string[]
  npcsAdd?: string[]
  endingId?: ChanganEndingId
}

export type ChanganCommand = {
  id: string
  symbol: string
  category: string
  ladder: ChanganLadderKey
  tier: 1 | 2 | 3
  grade: '기본' | '숙련' | '희귀' | '직업'
  title: string
  description: string
  gains: string[]
  cost: string
  requirement?: string
  locked?: boolean
  completed?: boolean
  effects: ChanganEffect
}

export type ChanganWorldState = {
  id: string
  label: string
  title: string
  description: string
  economy: string
}

export type ChanganWaveForecast = {
  eyebrow: string
  title: string
  timing: string
  detail: string
  informationLevel: 0 | 1 | 2 | 3
}

export type ChanganMilestoneChoice = {
  id: string
  symbol: string
  stance: string
  title: string
  description: string
  requirement?: string
  locked?: boolean
  warning?: string
}

export type ChanganMilestone = {
  id: string
  dateLabel: string
  kicker: string
  title: string
  paragraphs: string[]
  question: string
  historicalDefault: string
  choices: ChanganMilestoneChoice[]
}

export type ChanganResolution = ChanganLastResult & {
  effects: ChanganEffect
}

export const changanPhaseDefinitions: Record<
  ChanganPhaseId,
  { name: string; subtitle: string; cityState: string; tone: string }
> = {
  terror: {
    name: '공포의 치세',
    subtitle: 'P1 · 동탁의 장안',
    cityState: '계엄 · 밀고 · 서량군의 횡포',
    tone: '董',
  },
  brief_spring: {
    name: '짧은 봄',
    subtitle: 'P2 · 동탁 사후',
    cityState: '해방의 축제 · 불안한 군영',
    tone: '春',
  },
  dogs_war: {
    name: '개들의 전쟁',
    subtitle: 'P3 · 이각과 곽사의 장안',
    cityState: '무정부 · 약탈 · 기근 · 인신매매',
    tone: '亂',
  },
  escape: {
    name: '황제의 탈출',
    subtitle: 'P4 · 헌제의 동귀',
    cityState: '이동 궁정 · 추격 · 기근 · 배신',
    tone: '帝',
  },
  dong_zhuo_rule: {
    name: '동탁의 개',
    subtitle: '반역사 A · 살아남은 태사',
    cityState: '더 짙어진 공포 · 관동군의 포위',
    tone: '闇',
  },
  reconstruction: {
    name: '장안 재건',
    subtitle: '반역사 B · 막아낸 서량군의 난',
    cityState: '귀환 · 복구 · 조정의 부흥',
    tone: '興',
  },
  ended: {
    name: '황제의 도시',
    subtitle: '종장 · 196년 8월',
    cityState: '새로운 기록',
    tone: '終',
  },
}

export const changanRoleDefinitions: Record<
  ChanganRoleId,
  { name: string; ladder: string; description: string }
> = {
  court_attendant: {
    name: '말단 낭관',
    ladder: '궁정 사다리',
    description: '헌제와 충신파에 빠르게 접근하지만 밀고와 숙청에 취약하다.',
  },
  liang_soldier: {
    name: '서량군 하급 병사',
    ladder: '군부 사다리',
    description: '동탁 진영 내부에서 시작해 무력과 지휘권을 가장 빨리 얻는다.',
  },
  market_merchant: {
    name: '저잣거리 상인',
    ladder: '재야 사다리',
    description: '금전과 정보로 움직이며 무정부 장안에서 가장 오래 버틴다.',
  },
}

export const changanFactionLabels: Record<ChanganFactionKey, string> = {
  court: '조정·충신파',
  liang: '서량군',
  coalition: '관동 제후',
  people: '장안 민심',
}

export const changanEndingDefinitions: Record<
  ChanganEndingId,
  { title: string; role: string; summary: string; tone: string }
> = {
  hold_the_emperor: {
    title: '봉천자',
    role: '천하 정통성의 주인',
    summary:
      '조조의 기병이 도착했을 때 황제의 수레는 이미 네 군영 안에 있었다. 무명이던 이름으로 천자의 명령이 내려가기 시작한다.',
    tone: '트루 엔딩',
  },
  cao_cao_retainer: {
    title: '역사에 남은 신하',
    role: '조조 휘하의 공신',
    summary:
      '황제를 끝까지 지켜 허도로 보냈다. 천하를 손에 넣지는 못했지만 조조도 네 공을 지울 수 없었다.',
    tone: '정사 굿 엔딩',
  },
  lord_of_changan: {
    title: '장안의 주인',
    role: '경조윤이자 서방의 패자',
    summary:
      '황제의 수레는 동쪽으로 떠났지만 장안 사람들은 남았다. 폐허에서 세운 질서가 네 첫 영토가 되었다.',
    tone: '지역 패자 엔딩',
  },
  dong_zhuos_hound: {
    title: '동탁의 개',
    role: '살아남은 태사의 칼',
    summary:
      '왕윤의 칼이 실패한 뒤 장안의 공포는 더 길어졌다. 가장 가까이 엎드린 대가로 가장 높은 자리에 올랐다.',
    tone: '다크 엔딩',
  },
  reconstruction_chancellor: {
    title: '재건의 재상',
    role: '장안을 되살린 조정의 기둥',
    summary:
      '서량군을 사면한 한마디가 수년의 전쟁을 막았다. 천하를 빼앗는 대신 무너지지 않게 붙들었다.',
    tone: '평화 엔딩',
  },
  retired_commoner: {
    title: '이름 없는 귀향',
    role: '난세를 살아낸 사람',
    summary:
      '황제도 장안도 손에 넣지 않았다. 그래도 일곱 해의 겨울을 지나 살아 돌아갈 이름 하나는 남았다.',
    tone: '중립 엔딩',
  },
  died_in_chaos: {
    title: '장안의 이름 없는 무덤',
    role: '난세에 스러진 사람',
    summary:
      '칼보다 굶주림이 먼저 찾아왔다. 황제와 장수의 기록은 남았지만 장안의 겨울을 버티지 못한 이름은 어디에도 적히지 않았다.',
    tone: '요절 엔딩',
  },
  executed: {
    title: '미완의 밀모',
    role: '장안 성문에 걸린 이름',
    summary:
      '역사를 움직이려 했지만 준비가 부족했다. 밀고는 칼보다 빨랐고 새벽이 오기 전에 모든 기록이 끊겼다.',
    tone: '배드 엔딩',
  },
  emperor_broker: {
    title: '황제를 판 자',
    role: '옥새와 악명을 가진 거상',
    summary:
      '천자의 안전에 값을 매기고 가장 높은 값을 부른 자에게 길을 열었다. 부와 악명이 함께 천하로 퍼졌다.',
    tone: '배신자 엔딩',
  },
}

export function createInitialChanganCampaign(
  originId: string,
  environmentId: string,
): ChanganCampaignState {
  const role = resolveChanganRole(originId, environmentId)
  const relations: Record<ChanganFactionKey, number> = {
    court: role === 'court_attendant' ? 15 : 0,
    liang: role === 'liang_soldier' ? 15 : 0,
    coalition: 0,
    people: role === 'market_merchant' ? 12 : 4,
  }
  return {
    phase: 'terror',
    role,
    factionRelations: relations,
    influence: 0,
    food: role === 'market_merchant' ? 30 : 20,
    escortMerit: 0,
    resolvedMilestoneIds: [],
    resolvedRippleIds: [],
    encounteredNpcIds: [],
    pendingInterrupt: null,
    flags: [],
    lastResult: null,
    endingId: null,
    commandHistory: [],
  }
}

export function resolveChanganRole(
  originId: string,
  environmentId: string,
): ChanganRoleId {
  if (originId === 'fallen_noble' || environmentId === 'school_and_books') {
    return 'court_attendant'
  }
  if (originId === 'frontier_warrior' || environmentId === 'military_drums') {
    return 'liang_soldier'
  }
  return 'market_merchant'
}

export function getChanganCommands(context: ChanganContext): ChanganCommand[] {
  const basics = getBasicChanganCommands(context)
  const advanced = getAdvancedChanganCommands(context)
  const visibleUnlocked = advanced.filter(
    (command) => !command.locked && !command.completed,
  )
  const previewLines: ChanganLadderKey[] = [
    'martial',
    'learning',
    'commerce',
    'connections',
    'office',
    'people',
  ]
  const lockedPreviews = previewLines
    .map((ladder) =>
      advanced.find(
        (command) =>
          command.ladder === ladder && command.locked && !command.completed,
      ),
    )
    .filter((command): command is ChanganCommand => Boolean(command))

  return [...basics, ...visibleUnlocked, ...lockedPreviews]
}

function getBasicChanganCommands(context: ChanganContext): ChanganCommand[] {
  const phase = context.campaign.phase
  const isEscape = phase === 'escape'
  const isWar = phase === 'dogs_war'
  const isRebuilding = phase === 'reconstruction'
  const isDong = phase === 'dong_zhuo_rule'
  const officeOpen =
    context.campaign.role === 'court_attendant' ||
    context.campaign.factionRelations.court >= 5 ||
    context.stats.intelligence >= 12
  const debasedCurrency =
    phase === 'terror' && isAtOrAfter(context.year, context.month, 190, 7)

  return [
    {
      id: 'martial_training',
      symbol: '武',
      category: isEscape ? '호송' : isWar ? '민병' : '수련',
      ladder: 'martial',
      tier: 1,
      grade: '기본',
      title: isEscape
        ? '호위대를 정비한다'
        : isWar
          ? '골목의 민병을 훈련한다'
          : isDong
            ? '서량군의 진압술을 익힌다'
            : '군영에서 무예를 닦는다',
      description: isEscape
        ? '추격대가 닿기 전에 흐트러진 호위 병력을 다시 묶는다.'
        : '몸과 대열을 단련해 다음 폭력 앞에서 명령할 힘을 만든다.',
      gains: ['무력 +2', '통솔 +1', ...(isEscape ? ['호송 공적 +2'] : [])],
      cost: '체력 −4 · 스트레스 +4',
      effects: {
        stats: { martial: 2, leadership: 1, health: -4, stress: 4 },
        factions: { liang: isDong ? 3 : 1 },
        escortMerit: isEscape ? 2 : 0,
      },
    },
    {
      id: 'study_statecraft',
      symbol: '策',
      category: isEscape ? '정찰' : '학문',
      ladder: 'learning',
      tier: 1,
      grade: '기본',
      title: isEscape
        ? '동쪽 행군로를 조사한다'
        : isRebuilding
          ? '호적과 창고 장부를 정리한다'
          : '조정의 문서와 법을 익힌다',
      description: isEscape
        ? '강과 관문, 추격대가 쓸 길을 먼저 읽어 황제의 다음 숙영지를 고른다.'
        : '명령이 만들어지고 돈과 곡식이 사라지는 경로를 배운다.',
      gains: ['지략 +2', '조정 관계 +1', ...(isEscape ? ['호송 공적 +2'] : [])],
      cost: '스트레스 +3',
      effects: {
        stats: { intelligence: 2, stress: 3 },
        factions: { court: 1 },
        escortMerit: isEscape ? 2 : 0,
      },
    },
    {
      id: 'earn_money',
      symbol: '金',
      category: isWar ? '암시장' : isEscape ? '군량' : '생계',
      ladder: 'commerce',
      tier: 1,
      grade: '기본',
      title: isWar
        ? '암시장에서 곡식을 거래한다'
        : isEscape
          ? '호송대의 군량을 조달한다'
          : '저잣거리에서 돈을 번다',
      description: isWar
        ? '오늘의 값이 내일 두 배가 되는 장안에서 위험한 거래를 성사시킨다.'
        : '짐꾼과 상단을 움직여 금전과 비축분을 만든다.',
      gains: [
        isWar ? '금전 +18' : debasedCurrency ? '금전 +20' : '금전 +14',
        debasedCurrency ? '식량 +2' : '식량 +6',
      ],
      cost: '체력 −3 · 스트레스 +2',
      effects: {
        stats: {
          gold: isWar ? 18 : debasedCurrency ? 20 : 14,
          health: -3,
          stress: 2,
        },
        food: debasedCurrency ? 2 : 6,
        escortMerit: isEscape ? 1 : 0,
      },
    },
    {
      id: 'build_connections',
      symbol: '緣',
      category: '인맥',
      ladder: 'connections',
      tier: 1,
      grade: '기본',
      title: isEscape
        ? '백관과 호위 장수 사이를 잇는다'
        : '술자리와 골목에서 사람을 모은다',
      description:
        '서로 말하지 않는 사람들을 연결하고 이름이 필요한 자리에 네 이름을 남긴다.',
      gains: ['인망 +2', '영향력 +1', '민심 +2'],
      cost: '금전 −5',
      requirement: '금전 5 필요',
      locked: context.stats.gold < 5,
      effects: {
        stats: { charisma: 2, gold: -5 },
        factions: { people: 2, court: isEscape ? 2 : 0 },
        influence: 1,
        escortMerit: isEscape ? 2 : 0,
      },
    },
    {
      id: 'seek_office',
      symbol: '官',
      category: isRebuilding ? '내정' : '관직',
      ladder: 'office',
      tier: 1,
      grade: '기본',
      title: isRebuilding
        ? '복구 사업의 책임을 맡는다'
        : isEscape
          ? '황제의 호송 지휘권을 요구한다'
          : '작은 관직과 지휘권을 얻는다',
      description:
        '아직 보잘것없는 직함이라도 다음 국면에서 명령할 수 있는 자리를 만든다.',
      gains: ['지략 +1', '통솔 +1', '영향력 +2', '조정 관계 +3'],
      cost: '금전 −7 · 스트레스 +3',
      requirement: officeOpen
        ? '금전 7 필요'
        : '조정 관계 5 또는 지략 12 · 낭관 출신은 즉시',
      locked: !officeOpen || context.stats.gold < 7,
      effects: {
        stats: { intelligence: 1, leadership: 1, gold: -7, stress: 3 },
        factions: { court: 3, liang: isDong ? 2 : 0 },
        influence: 2,
        escortMerit: isEscape ? 3 : 0,
      },
    },
    {
      id: 'relieve_people',
      symbol: '民',
      category: isWar ? '구휼' : '민심',
      ladder: 'people',
      tier: 1,
      grade: '기본',
      title: isWar
        ? '굶주린 피난민에게 식량을 푼다'
        : isEscape
          ? '황제보다 느린 피난 행렬을 지킨다'
          : '장안 백성의 억울함을 듣는다',
      description: '당장의 자원을 잃는 대신 네 명령을 믿고 따를 사람을 만든다.',
      gains: ['인망 +2', '민심 +4', ...(isEscape ? ['호송 공적 +2'] : [])],
      cost: '금전 −10 · 식량 −4',
      requirement: '금전 10 · 식량 4 필요',
      locked: context.stats.gold < 10 || context.campaign.food < 4,
      effects: {
        stats: { charisma: 2, gold: -10, health: -2 },
        factions: { people: 4, liang: isDong ? -2 : 0 },
        food: -4,
        escortMerit: isEscape ? 2 : 0,
      },
    },
  ]
}

function getAdvancedChanganCommands(context: ChanganContext): ChanganCommand[] {
  const { stats, campaign } = context
  const count = (id: string) => commandUseCount(campaign, id)
  const has = (flag: string) => campaign.flags.includes(flag)
  const afterRelocation = isAtOrAfter(context.year, context.month, 190, 4)
  const duringMeiConstruction =
    campaign.phase === 'terror' &&
    isAtOrAfter(context.year, context.month, 191, 6)
  const coinDebasement = isAtOrAfter(context.year, context.month, 190, 7)
  const factionAccess =
    campaign.factionRelations.court >= 15 ||
    campaign.factionRelations.liang >= 15

  return [
    advancedCommand({
      id: 'night_patrol',
      symbol: '巡',
      category: '武 · 숙련',
      ladder: 'martial',
      tier: 2,
      grade: '숙련',
      title: '수비대 야간 순찰',
      description:
        '성문과 창고 사이를 돌며 봉급을 받고, 장안의 밤에 숨은 거래를 목격한다.',
      gains: ['무력 +1', '금전 +6', '야간 정보'],
      cost: '체력 −5 · 스트레스 +3',
      requirement: `무력 15 · 수련 3회 (현재 ${stats.martial} · ${count('martial_training')}회)`,
      locked: stats.martial < 15 || count('martial_training') < 3,
      effects: {
        stats: { martial: 1, gold: 6, health: -5, stress: 3 },
        factions: { liang: 1 },
      },
    }),
    advancedCommand({
      id: 'public_duel',
      symbol: '鬪',
      category: '武 · 희귀',
      ladder: 'martial',
      tier: 2,
      grade: '희귀',
      title: '서량 병사와 공개 대련',
      description:
        '웃음과 야유가 쏟아지는 연무장 한가운데서 서량군의 인정을 건 승부를 벌인다.',
      gains: ['무력 +3', '서량군 +2'],
      cost: '부상 위험 · 체력이 낮으면 추가 피해',
      requirement: `무력 20 (현재 ${stats.martial})`,
      locked: stats.martial < 20,
      effects: {
        stats: { martial: 3, health: -6, stress: 4 },
        factions: { liang: 2 },
      },
    }),
    advancedCommand({
      id: 'vip_bodyguard',
      symbol: '衛',
      category: '武 · 직업',
      ladder: 'martial',
      tier: 3,
      grade: '직업',
      title: '요인 호위무사',
      description:
        '소개장을 들고 권세가의 수레 옆에 선다. 큰돈과 함께 그 집안의 비밀도 따라온다.',
      gains: ['금전 +20', '영향력 +2', '요인 유대'],
      cost: '체력 −8 · 자유로운 평판 선택 제한 가능',
      requirement: `무력 30 · 소개장 (현재 ${stats.martial} · ${has('item:introduction_letter') ? '보유' : '없음'})`,
      locked: stats.martial < 30 || !has('item:introduction_letter'),
      effects: {
        stats: { gold: 20, health: -8, stress: 4 },
        influence: 2,
        flagsAdd: ['contact:powerful_patron'],
      },
    }),
    advancedCommand({
      id: 'enlist_wuzhang',
      symbol: '伍',
      category: '武 · 직업',
      ladder: 'martial',
      tier: 3,
      grade: '직업',
      title: '입영 — 오장',
      description:
        '다섯 병사의 생명과 봉급을 맡는다. 이제 매달 급여와 지휘 경험을 얻지만 자유도 줄어든다.',
      gains: ['오장 취임', '매달 급여 +5', '매달 통솔 성장'],
      cost: '직업 유지 · 매달 스트레스 +1',
      requirement: `야간 순찰 5회 · 통솔 15 (현재 ${count('night_patrol')}회 · ${stats.leadership})`,
      locked: count('night_patrol') < 5 || stats.leadership < 15,
      completed: has('career:wuzhang'),
      effects: { flagsAdd: ['career:wuzhang'], influence: 3 },
    }),
    advancedCommand({
      id: 'promote_shizhang',
      symbol: '什',
      category: '武 · 직업',
      ladder: 'martial',
      tier: 3,
      grade: '직업',
      title: '십장 승진',
      description:
        '열 명의 병사와 성문 한 구획을 책임진다. 훗날 민병을 지휘할 군 경력이 된다.',
      gains: ['십장 승진', '통솔 성장 가속', 'P3 민병 자격'],
      cost: '직업 유지 · 서량군 명령에 얽힘',
      requirement: `오장 · 통솔 25 · 인맥 5회 (현재 ${stats.leadership} · ${count('build_connections')}회)`,
      locked:
        !has('career:wuzhang') ||
        stats.leadership < 25 ||
        count('build_connections') < 5,
      completed: has('career:shizhang'),
      effects: {
        stats: { leadership: 3 },
        factions: { liang: 5 },
        influence: 4,
        flagsAdd: ['career:shizhang'],
      },
    }),
    advancedCommand({
      id: 'document_copying',
      symbol: '書',
      category: '策 · 숙련',
      ladder: 'learning',
      tier: 2,
      grade: '숙련',
      title: '관청 문서 필사',
      description:
        '명령을 베껴 쓰며 돈을 받고, 지워진 이름과 아직 공표되지 않은 날짜를 읽는다.',
      gains: ['지략 +1', '금전 +8', '파동 정보 향상'],
      cost: '스트레스 +4',
      requirement: `지략 15 (현재 ${stats.intelligence})`,
      locked: stats.intelligence < 15,
      effects: {
        stats: { intelligence: 1, gold: 8, stress: 4 },
        factions: { court: 1 },
      },
    }),
    advancedCommand({
      id: 'clerk_overtime',
      symbol: '吏',
      category: '策 · 숙련',
      ladder: 'learning',
      tier: 2,
      grade: '숙련',
      title: '서리의 잔업 대행',
      description:
        '관청이 잠든 뒤 밀린 장부를 처리해 서리들의 신뢰와 작은 봉급을 함께 얻는다.',
      gains: ['조정 +3', '금전 +5', '지략 +1'],
      cost: '스트레스 +5',
      requirement: `지략 20 · 학문 3회 (현재 ${stats.intelligence} · ${count('study_statecraft')}회)`,
      locked: stats.intelligence < 20 || count('study_statecraft') < 3,
      effects: {
        stats: { intelligence: 1, gold: 5, stress: 5 },
        factions: { court: 3 },
      },
    }),
    advancedCommand({
      id: 'petition_ghostwriter',
      symbol: '奏',
      category: '策 · 희귀',
      ladder: 'learning',
      tier: 3,
      grade: '희귀',
      title: '상소문 대필',
      description:
        '누군가의 충언을 네 문장으로 궁문 안에 넣는다. 동탁의 눈에 띄면 문장이 죄목이 된다.',
      gains: ['영향력 +3', '금전 +15', '조정 +2'],
      cost: 'P1 필화 위험 · 스트레스 +7',
      requirement: `지략 30 · 인망 15 (현재 ${stats.intelligence} · ${stats.charisma})`,
      locked: stats.intelligence < 30 || stats.charisma < 15,
      effects: {
        stats: { gold: 15, stress: 7 },
        factions: { court: 2 },
        influence: 3,
      },
    }),
    advancedCommand({
      id: 'imperial_lecture',
      symbol: '學',
      category: '策 · 직업',
      ladder: 'learning',
      tier: 3,
      grade: '직업',
      title: '태학 강학',
      description:
        '난세에도 글을 배우려는 이들에게 강론한다. 훗날 네 이름을 대신 전할 제자가 생긴다.',
      gains: ['인망 +3', '지략 +1', '제자 인연'],
      cost: '금전 수익 없음 · 스트레스 +3',
      requirement: `지략 35 · 민심 10 (현재 ${stats.intelligence} · ${campaign.factionRelations.people})`,
      locked: stats.intelligence < 35 || campaign.factionRelations.people < 10,
      completed: has('contact:student'),
      effects: {
        stats: { charisma: 3, intelligence: 1, stress: 3 },
        factions: { people: 2 },
        flagsAdd: ['contact:student'],
      },
    }),
    advancedCommand({
      id: 'caravan_escort',
      symbol: '商',
      category: '金 · 숙련',
      ladder: 'commerce',
      tier: 2,
      grade: '숙련',
      title: '상단 호위 동행',
      description:
        '성 밖 길을 아는 상단을 지키며 장안 안에서는 들을 수 없는 전쟁 소식을 가져온다.',
      gains: ['금전 +25', '관동 정보', '상단 인맥'],
      cost: '체력 −8 · 산적 조우 위험',
      requirement: `무력 15 (현재 ${stats.martial}) · 武 교차`,
      locked: stats.martial < 15,
      effects: {
        stats: { gold: 25, health: -8, stress: 3 },
        factions: { coalition: 2 },
      },
    }),
    advancedCommand({
      id: 'price_ledger',
      symbol: '價',
      category: '金 · 숙련',
      ladder: 'commerce',
      tier: 2,
      grade: '숙련',
      title: '물가 장부 기록',
      description:
        '악화가 풀리고 곡물값이 뒤틀리는 순서를 기록해 남들보다 먼저 사고판다.',
      gains: [coinDebasement ? '금전 +20 · 오수전 특수 효과' : '금전 +10'],
      cost: '스트레스 +3 · 식량 수입 없음',
      requirement: `지략 12 · 생계 3회 (현재 ${stats.intelligence} · ${count('earn_money')}회)`,
      locked: stats.intelligence < 12 || count('earn_money') < 3,
      effects: {
        stats: { gold: coinDebasement ? 20 : 10, stress: 3 },
      },
    }),
    advancedCommand({
      id: 'open_shop',
      symbol: '店',
      category: '金 · 직업',
      ladder: 'commerce',
      tier: 3,
      grade: '직업',
      title: '점포 개업',
      description:
        '장안에 움직이지 않는 자산을 만든다. 매달 수익을 내지만 P3의 약탈은 점포도 기억한다.',
      gains: ['점포 자산', '매달 금전 +8'],
      cost: '금전 −100 · P3 약탈 위험',
      requirement: `금전 100 (현재 ${stats.gold})`,
      locked: stats.gold < 100,
      completed: has('asset:shop'),
      effects: {
        stats: { gold: -100 },
        flagsAdd: ['asset:shop'],
        influence: 2,
      },
    }),
    advancedCommand({
      id: 'military_supplies_trade',
      symbol: '糧',
      category: '金 · 희귀',
      ladder: 'commerce',
      tier: 3,
      grade: '희귀',
      title: '군량 거래',
      description:
        '굶주린 도시의 곡식에 값을 붙인다. 권력은 가까워지고 장안의 원망도 함께 쌓인다.',
      gains: ['금전 +40', '거래 세력 +2'],
      cost: '민심 −3 · 거래 실패 시 손실 가능',
      requirement: `금전 150 · 조정 또는 서량군 15 (현재 ${stats.gold})`,
      locked: stats.gold < 150 || !factionAccess,
      effects: {
        stats: { gold: 40, stress: 3 },
        factions: {
          people: -3,
          court: campaign.factionRelations.court >= 15 ? 2 : 0,
          liang: campaign.factionRelations.liang >= 15 ? 2 : 0,
        },
        influence: 2,
      },
    }),
    advancedCommand({
      id: 'introduction_letter',
      symbol: '薦',
      category: '緣 · 숙련',
      ladder: 'connections',
      tier: 2,
      grade: '숙련',
      title: '소개장을 받다',
      description:
        '사람을 모은 시간이 마침내 한 줄의 추천문이 된다. 여러 직업 사다리의 문을 여는 열쇠다.',
      gains: ['소개장 획득', '교차 직업 해금'],
      cost: '금전 −10',
      requirement: `인망 15 · 인맥 3회 (현재 ${stats.charisma} · ${count('build_connections')}회)`,
      locked: stats.charisma < 15 || count('build_connections') < 3,
      completed: has('item:introduction_letter'),
      effects: {
        stats: { gold: -10 },
        influence: 2,
        flagsAdd: ['item:introduction_letter'],
      },
    }),
    advancedCommand({
      id: 'secret_brokerage',
      symbol: '密',
      category: '緣 · 희귀',
      ladder: 'connections',
      tier: 2,
      grade: '희귀',
      title: '비밀 접선 중개',
      description: '서로 칼을 겨눈 두 편의 말을 옮기며 양쪽에서 값을 받는다.',
      gains: ['조정 +2', '서량군 +2', '금전 +10'],
      cost: '발각 위험 · 관계 불균형이 크면 역효과',
      requirement: `인망 20 · 지략 12 (현재 ${stats.charisma} · ${stats.intelligence})`,
      locked: stats.charisma < 20 || stats.intelligence < 12,
      effects: {
        stats: { gold: 10, stress: 5 },
        factions: { court: 2, liang: 2 },
      },
    }),
    advancedCommand({
      id: 'faction_broker',
      symbol: '衡',
      category: '緣 · 직업',
      ladder: 'connections',
      tier: 3,
      grade: '직업',
      title: '세력 중개자',
      description:
        '조정과 서량군 모두 네 말을 무시할 수 없다. 다가오는 역사 파동의 정체가 항상 보인다.',
      gains: ['영향력 +5', '파동 정보 최고 등급'],
      cost: '양쪽의 의심 · 스트레스 +6',
      requirement: `조정 15 · 서량군 15 (현재 ${campaign.factionRelations.court} · ${campaign.factionRelations.liang})`,
      locked:
        campaign.factionRelations.court < 15 ||
        campaign.factionRelations.liang < 15,
      completed: has('career:faction_broker'),
      effects: {
        influence: 5,
        stats: { stress: 6 },
        flagsAdd: ['career:faction_broker'],
      },
    }),
    advancedCommand({
      id: 'superiors_mission',
      symbol: '命',
      category: '官 · 숙련',
      ladder: 'office',
      tier: 2,
      grade: '숙련',
      title: '상관의 임무',
      description:
        '호송·조사·징세 가운데 이번 달 상관이 내린 일을 수행한다. 같은 관직도 결과가 달라진다.',
      gains: ['임무별 보상', '관직 경험', '영향력 +2'],
      cost: '판정 실패 시 관계 또는 민심 손실',
      requirement: `관직 3회 (현재 ${count('seek_office')}회)`,
      locked: count('seek_office') < 3,
      effects: { influence: 2, stats: { stress: 4 } },
    }),
    advancedCommand({
      id: 'promotion_exam',
      symbol: '試',
      category: '官 · 희귀',
      ladder: 'office',
      tier: 2,
      grade: '희귀',
      title: '낭관 승진 시험',
      description:
        '문서와 판례를 앞에 두고 더 높은 직위와 정기 녹봉을 건 시험을 치른다.',
      gains: ['성공 시 직위 상승', '매달 녹봉'],
      cost: '실패 시 스트레스 +8',
      requirement: `지략 25 · 조정 10 (현재 ${stats.intelligence} · ${campaign.factionRelations.court})`,
      locked: stats.intelligence < 25 || campaign.factionRelations.court < 10,
      completed: has('exam:promotion_passed'),
      effects: {},
    }),
    advancedCommand({
      id: 'local_clerk',
      symbol: '令',
      category: '官 · 직업',
      ladder: 'office',
      tier: 3,
      grade: '직업',
      title: '현리 임관',
      description:
        '백성의 장부와 골목의 명령을 실제로 움직이는 관리가 된다. 장안령으로 가는 관도가 열린다.',
      gains: ['현리 임관', '매달 영향력 +1', '장안령 관도 자격'],
      cost: '조정 의무 · 스트레스 유지비',
      requirement: `승진 시험 · 영향력 10 · 민심 15 (현재 ${campaign.influence} · ${campaign.factionRelations.people})`,
      locked:
        !has('exam:promotion_passed') ||
        campaign.influence < 10 ||
        campaign.factionRelations.people < 15,
      completed: has('career:local_clerk'),
      effects: {
        influence: 4,
        flagsAdd: ['career:local_clerk', 'route:changan_governor_official'],
      },
    }),
    advancedCommand({
      id: 'refugee_relief',
      symbol: '濟',
      category: '民 · 숙련',
      ladder: 'people',
      tier: 2,
      grade: '숙련',
      title: '피난민 구호',
      description:
        '불탄 낙양에서 밀려온 사람들에게 장안의 빈집과 곡식을 나눈다.',
      gains: ['민심 +6', '인망 +3'],
      cost: '식량 −10 · 체력 −3',
      requirement: afterRelocation
        ? `낙양 천도 발생 · 식량 10 (현재 ${campaign.food})`
        : '190년 봄, 낙양 천도 이후 등장',
      locked: !afterRelocation || campaign.food < 10,
      effects: {
        stats: { charisma: 3, health: -3 },
        factions: { people: 6 },
        food: -10,
      },
    }),
    advancedCommand({
      id: 'resist_corvee',
      symbol: '抗',
      category: '民 · 희귀',
      ladder: 'people',
      tier: 2,
      grade: '희귀',
      title: '부역 저항을 돕다',
      description:
        '미오를 쌓으러 끌려갈 사람들의 이름을 장부에서 지우고 징발대를 다른 골목으로 돌린다.',
      gains: ['민심 +8', '인망 +2'],
      cost: '서량군 −4 · 적발 위험',
      requirement: duringMeiConstruction
        ? `민심 15 (현재 ${campaign.factionRelations.people})`
        : '191년 후반, 미오 축성 징발 때 등장',
      locked: !duringMeiConstruction || campaign.factionRelations.people < 15,
      effects: {
        stats: { charisma: 2, stress: 6 },
        factions: { people: 8, liang: -4 },
      },
    }),
    advancedCommand({
      id: 'resident_representative',
      symbol: '望',
      category: '民 · 직업',
      ladder: 'people',
      tier: 3,
      grade: '직업',
      title: '주민 대표',
      description:
        '사람들이 관청보다 먼저 네 문을 두드린다. 곡식과 소문이 주민 조직을 따라 모인다.',
      gains: ['주민 대표', '매달 민심 +1', '매달 식량 +4'],
      cost: '매달 민원과 책임 · 스트레스 +1',
      requirement: `민심 25 · 인망 20 (현재 ${campaign.factionRelations.people} · ${stats.charisma})`,
      locked: campaign.factionRelations.people < 25 || stats.charisma < 20,
      completed: has('career:resident_representative'),
      effects: {
        influence: 3,
        flagsAdd: ['career:resident_representative'],
      },
    }),
    advancedCommand({
      id: 'organize_militia',
      symbol: '兵',
      category: '民 · 직업',
      ladder: 'people',
      tier: 3,
      grade: '직업',
      title: '민병 조직',
      description:
        '주민 조직에 군 경력을 결합해 관군이 사라져도 골목을 지킬 자경단을 만든다.',
      gains: ['통솔 +3', 'P3 자경단 사건군', '장안령 민도 자격'],
      cost: '금전 −25 · 서량군의 경계',
      requirement: `주민 대표 · 오장 이상 경험`,
      locked:
        !has('career:resident_representative') ||
        (!has('career:wuzhang') && !has('career:shizhang')),
      completed: has('career:militia_leader'),
      effects: {
        stats: { leadership: 3, gold: -25 },
        factions: { people: 6, liang: -3 },
        influence: 5,
        flagsAdd: ['career:militia_leader', 'route:changan_governor_people'],
      },
    }),
  ]
}

function advancedCommand(command: ChanganCommand): ChanganCommand {
  return command
}

function commandUseCount(campaign: ChanganCampaignState, commandId: string) {
  return campaign.commandHistory.filter(
    (record) => record.commandId === commandId,
  ).length
}

export function getChanganWorldState(
  context: ChanganContext,
): ChanganWorldState {
  if (context.campaign.phase !== 'terror') {
    const phase = changanPhaseDefinitions[context.campaign.phase]
    return {
      id: context.campaign.phase,
      label: '현재 장안',
      title: phase.name,
      description: phase.cityState,
      economy:
        context.campaign.phase === 'dogs_war'
          ? '곡식이 화폐다 · 매달 식량 4 소비'
          : context.campaign.phase === 'escape'
            ? '호송 군량이 생명이다 · 매달 식량 3 소비'
            : '새 국면의 질서가 커맨드와 보상을 바꾼다',
    }
  }

  if (!isAtOrAfter(context.year, context.month, 190, 4)) {
    return {
      id: 'coalition_rises',
      label: '역사의 잔물결 · 190년 초',
      title: '관동의 격문',
      description:
        '반동탁 연합의 격문이 관문을 넘어온다. 군영은 분주하고 장안의 군수품 값이 오르기 시작했다.',
      economy: '무예·상단 경로의 가치가 오르는 시기',
    }
  }
  if (!isAtOrAfter(context.year, context.month, 190, 7)) {
    return {
      id: 'relocation_refugees',
      label: '역사의 잔물결 · 190년 봄',
      title: '불탄 낙양에서 온 행렬',
      description:
        '천도 행렬과 피난민이 장안으로 밀려든다. 빈집과 곡식을 둘러싼 새로운 민심 카드가 열린다.',
      economy: '피난민 구호 카드 활성화 · 식량 수요 증가',
    }
  }
  if (!isAtOrAfter(context.year, context.month, 191, 3)) {
    return {
      id: 'debased_coinage',
      label: '역사의 잔물결 · 190년 하반기',
      title: '가벼워진 오수전',
      description:
        '동탁이 동상을 녹여 작은 악화를 찍어낸다. 돈은 더 많이 벌리지만 같은 돈으로 살 수 있는 곡식은 줄었다.',
      economy: '기본 생계의 금전 증가 · 식량 수입 감소 · 물가 장부 효과 2배',
    }
  }
  if (!isAtOrAfter(context.year, context.month, 191, 6)) {
    return {
      id: 'sun_jian_luoyang',
      label: '역사의 잔물결 · 191년 봄',
      title: '폐허의 낙양과 옥새 소문',
      description:
        '손견이 낙양에 들어갔다는 소식과 우물에서 옥새를 찾았다는 서로 다른 소문이 장안을 돈다.',
      economy: '상단 호위와 정보형 카드에서 관동 소식 획득',
    }
  }
  if (!isAtOrAfter(context.year, context.month, 192, 1)) {
    return {
      id: 'mei_fortress',
      label: '역사의 잔물결 · 191년 후반',
      title: '미오를 쌓는 사람들',
      description:
        '동탁의 요새를 짓기 위한 징발이 시작됐다. 부역을 따를지, 사람을 숨길지, 자재를 팔지 선택해야 한다.',
      economy: '부역 저항 카드 활성화 · 서량군과 민심의 충돌',
    }
  }
  return {
    id: 'court_whispers',
    label: '역사의 잔물결 · 192년 초',
    title: '궁문 안의 낮은 목소리',
    description:
      '왕윤의 저택을 드나드는 얼굴이 늘고 여포의 말이 밤늦게 궁문 앞에 선다. 큰 파동이 가까워졌다.',
    economy: '정보 빌드가 정변의 시기와 위험을 먼저 공개',
  }
}

export function getChanganWaveForecast(
  context: ChanganContext,
): ChanganWaveForecast {
  const informationLevel = getChanganInformationLevel(context)
  const targets = [
    {
      id: 'linked_plot',
      year: 192,
      month: 3,
      vague: '궁정의 밀모',
      known: '왕윤 주변의 움직임',
    },
    {
      id: 'western_amnesty',
      year: 192,
      month: 6,
      vague: '서량군의 동요',
      known: '서량군 사면 문제',
    },
    {
      id: 'hostage_war',
      year: 193,
      month: 8,
      vague: '두 장군의 균열',
      known: '이각과 곽사의 인질전',
    },
    {
      id: 'lord_of_changan_offer',
      year: 195,
      month: 3,
      vague: '비어 가는 권력',
      known: '장안령 추대',
    },
    {
      id: 'escort_at_the_river',
      year: 195,
      month: 10,
      vague: '동쪽으로 향하는 수레',
      known: '헌제 호송 위기',
    },
    {
      id: 'final_196',
      year: 196,
      month: 8,
      vague: '동쪽에서 오는 군세',
      known: '조조와 황제의 최종 정산',
    },
  ]
  const target =
    targets.find(
      (item) =>
        !context.campaign.resolvedMilestoneIds.includes(item.id) &&
        isAtOrAfter(item.year, item.month, context.year, context.month),
    ) ?? targets[targets.length - 1]
  const months = Math.max(
    0,
    (target.year - context.year) * 12 + target.month - context.month,
  )
  const season =
    target.month <= 3
      ? '초봄'
      : target.month <= 6
        ? '초여름'
        : target.month <= 9
          ? '가을'
          : '겨울'

  return {
    eyebrow: `정보 등급 ${informationLevel} · 다음 역사의 파동`,
    title: informationLevel === 0 ? target.vague : target.known,
    timing:
      informationLevel >= 3
        ? `${target.year}년 ${target.month}월 · ${months}개월 후`
        : informationLevel >= 2
          ? `${target.year}년 ${season} · 약 ${months}개월 후`
          : informationLevel >= 1
            ? `약 ${Math.max(1, Math.round(months / 3) * 3)}개월 후`
            : months > 12
              ? '한 해보다 더 뒤'
              : '수개월 안',
    detail:
      informationLevel >= 3
        ? '세력 중개망이 정확한 시기와 사건의 주체를 확인했다.'
        : informationLevel >= 2
          ? '관청 문서의 날짜와 궁정 인맥의 말이 서로 맞아떨어진다.'
          : informationLevel >= 1
            ? '아직 이름과 날짜는 흐리지만 준비할 시간의 폭은 읽을 수 있다.'
            : '학문·필사·조정 인맥을 쌓으면 안개가 걷힌다.',
    informationLevel,
  }
}

function getChanganInformationLevel(context: ChanganContext): 0 | 1 | 2 | 3 {
  if (context.campaign.flags.includes('career:faction_broker')) return 3
  const copied = commandUseCount(context.campaign, 'document_copying')
  const sceneInformation =
    context.campaign.flags.includes('network:market_children') ||
    context.campaign.flags.includes('rumor:wang_yun') ||
    context.campaign.flags.includes('knowledge:forbidden_memorial')
  const score =
    (context.stats.intelligence >= 15 ? 1 : 0) +
    (context.stats.intelligence >= 25 ? 1 : 0) +
    (context.campaign.factionRelations.court >= 15 ? 1 : 0) +
    (sceneInformation ? 1 : 0) +
    (copied >= 1 ? 1 : 0) +
    (copied >= 3 ? 1 : 0)
  return Math.min(3, score) as 0 | 1 | 2 | 3
}

export function resolveChanganCommand(
  context: ChanganContext,
  commandId: string,
): ChanganResolution {
  const command = getChanganCommands(context).find(
    (item) => item.id === commandId,
  )
  if (!command) throw new Error(`알 수 없는 장안 커맨드: ${commandId}`)
  if (command.locked) throw new Error(`자원이 부족한 장안 커맨드: ${commandId}`)

  const contextual = getContextualCommandResult(context, command)
  const roleBonus = getRoleCommandBonus(context.campaign.role, commandId)
  const effects = mergeEffects(
    mergeEffects(command.effects, contextual.effects),
    roleBonus.effects,
  )
  const useCount = commandUseCount(context.campaign, commandId) + 1
  return {
    kind: 'command',
    title: contextual.title ?? command.title,
    narrative: [
      command.description,
      contextual.narrative,
      roleBonus.narrative,
      command.tier === 1
        ? `${command.category} 사다리의 경험이 ${useCount}회로 쌓였다.`
        : '',
    ]
      .filter(Boolean)
      .join(' '),
    changes: [
      ...command.gains,
      command.cost,
      ...contextual.changes,
      ...roleBonus.changes,
    ],
    effects,
  }
}

function getContextualCommandResult(
  context: ChanganContext,
  command: ChanganCommand,
): {
  title?: string
  narrative: string
  changes: string[]
  effects: ChanganEffect
} {
  const empty = { narrative: '', changes: [], effects: {} }

  if (command.id === 'public_duel' && context.stats.health < 50) {
    return {
      narrative:
        '몸이 지친 상태에서 상대의 창대를 피하지 못했다. 명예는 얻었지만 갈비뼈에 깊은 멍이 남았다.',
      changes: ['부상 · 체력 추가 −9'],
      effects: { stats: { health: -9 } },
    }
  }

  if (command.id === 'secret_brokerage') {
    const gap = Math.abs(
      context.campaign.factionRelations.court -
        context.campaign.factionRelations.liang,
    )
    if (gap > 20) {
      return {
        narrative:
          '이미 한쪽 사람이라는 의심이 너무 짙었다. 밀담은 거래가 아니라 함정이 되었고 양쪽 모두 네 이름을 장부에 적었다.',
        changes: ['발각 · 조정 −7', '발각 · 서량군 −7'],
        effects: { factions: { court: -7, liang: -7 } },
      }
    }
  }

  if (
    command.id === 'petition_ghostwriter' &&
    context.campaign.phase === 'terror'
  ) {
    const protectedWriter =
      context.campaign.factionRelations.court >= 25 ||
      context.campaign.flags.includes('contact:powerful_patron')
    if (!protectedWriter) {
      return {
        narrative:
          '상소의 문장은 궁문을 넘었지만 서량군의 검열관도 그 필체를 기억했다. 이번에는 빠져나왔으나 감시가 붙었다.',
        changes: ['필화 · 스트레스 추가 +8', '서량군 −4'],
        effects: { stats: { stress: 8 }, factions: { liang: -4 } },
      }
    }
  }

  if (command.id === 'promotion_exam') {
    if (context.stats.intelligence >= 30) {
      return {
        title: '낭관 승진 시험 — 합격',
        narrative:
          '판례의 빈틈과 세곡 장부의 오류를 모두 찾아냈다. 이름 옆에 새로운 직위와 정기 녹봉이 적혔다.',
        changes: ['승진 시험 통과', '매달 녹봉 +6', '조정 +5'],
        effects: {
          factions: { court: 5 },
          influence: 4,
          flagsAdd: ['exam:promotion_passed', 'career:minor_official'],
        },
      }
    }
    return {
      title: '낭관 승진 시험 — 낙방',
      narrative:
        '아는 답보다 낯선 판례가 더 많았다. 자격은 잃지 않았지만 다음 시험까지 다시 준비해야 한다.',
      changes: ['시험 실패 · 스트레스 +8'],
      effects: { stats: { stress: 8 } },
    }
  }

  if (command.id === 'superiors_mission') {
    const missionIndex = commandUseCount(context.campaign, command.id) % 3
    if (missionIndex === 0) {
      return {
        title: '상관의 임무 — 문서 호송',
        narrative:
          '봉인된 문서를 궁문까지 무사히 옮겼다. 열어보지 않았기에 신뢰를 얻고, 길을 기억했기에 경험을 얻었다.',
        changes: ['통솔 +1', '조정 +2', '금전 +8'],
        effects: {
          stats: { leadership: 1, gold: 8 },
          factions: { court: 2 },
        },
      }
    }
    if (missionIndex === 1) {
      return {
        title: '상관의 임무 — 창고 조사',
        narrative:
          '비어 있는 창고와 가득 찬 장부 사이에서 횡령의 흔적을 찾아냈다. 누군가는 고마워했고 누군가는 네 이름을 미워했다.',
        changes: ['지략 +2', '영향력 +1', '서량군 −1'],
        effects: {
          stats: { intelligence: 2 },
          influence: 1,
          factions: { liang: -1 },
        },
      }
    }
    return {
      title: '상관의 임무 — 세금 징수',
      narrative:
        '정해진 액수를 채웠지만 빈 주머니까지 뒤진 날의 얼굴들이 오래 남았다.',
      changes: ['금전 +15', '조정 +2', '민심 −3'],
      effects: {
        stats: { gold: 15 },
        factions: { court: 2, people: -3 },
      },
    }
  }

  if (command.id === 'night_patrol') {
    const nextCount = commandUseCount(context.campaign, command.id) + 1
    if (nextCount === 1 || nextCount === 3 || nextCount === 5) {
      return {
        narrative:
          nextCount === 5
            ? '다섯 번째 순찰을 마친 날, 수비대장이 오장 자리가 비었다고 귀띔했다.'
            : '창고 뒤에서 군량 자루를 바꾸는 손을 보았다. 아직 고발할지 거래할지는 정하지 않았다.',
        changes: [
          nextCount === 5 ? '새로운 기회 · 입영 — 오장' : '야간 정보 축적',
        ],
        effects: {},
      }
    }
  }

  return empty
}

export function getChanganMilestone(
  context: ChanganContext,
): ChanganMilestone | null {
  const { year, month, campaign } = context
  const resolved = new Set(campaign.resolvedMilestoneIds)
  if (campaign.endingId) return null

  if (year === 192 && month === 3 && !resolved.has('linked_plot')) {
    return buildLinkedPlot(context)
  }
  if (
    campaign.phase === 'brief_spring' &&
    year === 192 &&
    month === 6 &&
    !resolved.has('western_amnesty')
  ) {
    return buildWesternAmnesty(context)
  }
  if (
    campaign.phase === 'dogs_war' &&
    year === 193 &&
    month === 8 &&
    !resolved.has('hostage_war')
  ) {
    return buildHostageWar(context)
  }
  if (
    campaign.phase === 'dogs_war' &&
    year === 195 &&
    month === 3 &&
    !resolved.has('lord_of_changan_offer')
  ) {
    return buildLordOfChanganOffer(context)
  }
  if (
    campaign.phase === 'escape' &&
    year === 195 &&
    month === 10 &&
    !resolved.has('escort_at_the_river')
  ) {
    return buildEscortCrisis(context)
  }
  if (year === 196 && month === 8 && !resolved.has('final_196')) {
    return buildFinalMilestone(context)
  }
  return null
}

export function resolveChanganMilestone(
  context: ChanganContext,
  milestoneId: string,
  choiceId: string,
): ChanganResolution {
  if (milestoneId === 'linked_plot') return resolveLinkedPlot(context, choiceId)
  if (milestoneId === 'western_amnesty') {
    return resolveWesternAmnesty(context, choiceId)
  }
  if (milestoneId === 'hostage_war') return resolveHostageWar(context, choiceId)
  if (milestoneId === 'lord_of_changan_offer') {
    return resolveLordOffer(context, choiceId)
  }
  if (milestoneId === 'escort_at_the_river') {
    return resolveEscortCrisis(context, choiceId)
  }
  if (milestoneId === 'final_196') return resolveFinalChoice(context, choiceId)
  throw new Error(`알 수 없는 장안 역사 사건: ${milestoneId}`)
}

export function advanceChanganPhase(
  phase: ChanganPhaseId,
  flags: string[],
  year: number,
  month: number,
) {
  if (phase === 'terror' && isAtOrAfter(year, month, 192, 4)) {
    return flags.includes('plot:informed_dong_zhuo')
      ? 'dong_zhuo_rule'
      : 'brief_spring'
  }
  if (phase === 'brief_spring' && isAtOrAfter(year, month, 192, 7)) {
    return flags.includes('history:western_rebellion_prevented')
      ? 'reconstruction'
      : 'dogs_war'
  }
  if (phase === 'dogs_war' && isAtOrAfter(year, month, 195, 4)) {
    return 'escape'
  }
  return phase
}

export function getChanganMonthlyUpkeep(
  phase: ChanganPhaseId,
  currentFood: number,
  flags: string[] = [],
): {
  stats: Partial<CharacterStats>
  factions: Partial<Record<ChanganFactionKey, number>>
  food: number
  influence: number
} {
  const has = (flag: string) => flags.includes(flag)
  const careerStats: Partial<CharacterStats> = {}
  let careerFood = 0
  let careerInfluence = 0
  const careerFactions: Partial<Record<ChanganFactionKey, number>> = {}

  if (has('asset:shop')) {
    careerStats.gold = (careerStats.gold ?? 0) + (phase === 'dogs_war' ? 2 : 8)
  }
  if (has('career:shizhang')) {
    careerStats.gold = (careerStats.gold ?? 0) + 8
    careerStats.leadership = (careerStats.leadership ?? 0) + 2
    careerStats.stress = (careerStats.stress ?? 0) + 2
  } else if (has('career:wuzhang')) {
    careerStats.gold = (careerStats.gold ?? 0) + 5
    careerStats.leadership = (careerStats.leadership ?? 0) + 1
    careerStats.stress = (careerStats.stress ?? 0) + 1
  }
  if (has('career:minor_official')) {
    careerStats.gold = (careerStats.gold ?? 0) + 6
  }
  if (has('career:local_clerk')) {
    careerInfluence += 1
    careerStats.stress = (careerStats.stress ?? 0) + 1
  }
  if (has('career:resident_representative')) {
    careerFood += 4
    careerFactions.people = (careerFactions.people ?? 0) + 1
    careerStats.stress = (careerStats.stress ?? 0) + 1
  }
  if (has('career:militia_leader')) {
    careerStats.leadership = (careerStats.leadership ?? 0) + 1
    careerStats.stress = (careerStats.stress ?? 0) + 1
  }

  let phaseStats: Partial<CharacterStats> = {}
  let phaseFood = -1
  if (phase === 'dogs_war') {
    const starving = currentFood < 4
    phaseStats = { health: starving ? -12 : -2, stress: starving ? 8 : 4 }
    phaseFood = -4
  } else if (phase === 'escape') {
    const starving = currentFood < 3
    phaseStats = { health: starving ? -10 : -3, stress: starving ? 7 : 3 }
    phaseFood = -3
  } else if (phase === 'dong_zhuo_rule') {
    phaseStats = { stress: 3, health: currentFood < 2 ? -7 : 0 }
    phaseFood = -2
  } else if (phase === 'reconstruction') {
    phaseStats = { health: 2, stress: -1 }
  } else if (phase === 'terror') {
    phaseStats = { stress: 1 }
  } else {
    phaseStats = { stress: -1 }
  }

  return {
    stats: addRecords(phaseStats, careerStats),
    factions: careerFactions,
    food: phaseFood + careerFood,
    influence: careerInfluence,
  }
}

function buildLinkedPlot(context: ChanganContext): ChanganMilestone {
  const prepared = context.stats.intelligence >= 35
  return {
    id: 'linked_plot',
    dateLabel: '192년 3월',
    kicker: '역사적 위기 · 연환의 밀모',
    title: '왕윤이 닫힌 문 뒤에서 묻다',
    paragraphs: [
      '동탁의 잔치는 길어지고 장안의 처형장은 매일 붐볐다. 왕윤은 여포와 초선의 이름이 적힌 밀서를 불빛 위에 올려놓았다.',
      '이 밀모를 알게 된 순간부터 모른 척하는 것조차 하나의 선택이 되었다.',
    ],
    question: '동탁이 죽는 것은 역사다. 하지만 넌 그 역사에서 무엇을 할까?',
    historicalDefault: '아무것도 하지 않으면 왕윤과 여포가 동탁을 주살한다.',
    choices: [
      {
        id: 'join_plot',
        symbol: '誅',
        stance: '가담',
        title: '왕윤의 밀모에 가담한다',
        description: '궁문과 군영의 빈틈을 넘기고 동탁이 도망칠 길을 막는다.',
        requirement: `지략 35 · 현재 ${context.stats.intelligence}`,
        warning: prepared
          ? '준비가 충분하다. 성공하면 정변의 공신이 된다.'
          : '준비 부족. 선택하면 밀모가 발각되어 처형될 수 있다.',
      },
      {
        id: 'inform_dong_zhuo',
        symbol: '告',
        stance: '밀고',
        title: '동탁에게 모든 것을 알린다',
        description: '역사를 꺾고 살아남은 동탁의 가장 가까운 칼이 된다.',
        warning: '반역사 A · 짧은 봄과 이각·곽사의 난이 사라진다.',
      },
      {
        id: 'ignore_plot',
        symbol: '默',
        stance: '방관',
        title: '아무것도 보지 못한 척한다',
        description: '정변의 지분을 포기하고 역사대로 동탁이 죽기를 기다린다.',
      },
    ],
  }
}

function buildWesternAmnesty(context: ChanganContext): ChanganMilestone {
  const prepared =
    context.stats.intelligence >= 45 &&
    context.campaign.factionRelations.court >= 35
  return {
    id: 'western_amnesty',
    dateLabel: '192년 6월',
    kicker: '국면 전환 · 짧은 봄의 끝',
    title: '서량군을 어찌할 것인가',
    paragraphs: [
      '동탁은 죽었고 장안은 사흘째 축제를 벌였다. 그러나 성 밖에는 고향으로 돌아가지 못한 서량군이 칼을 든 채 사면을 기다린다.',
      '왕윤은 반역자를 용서할 수 없다고 잘라 말했다. 가후의 격문이 퍼지기까지 시간이 많지 않다.',
    ],
    question: '복수와 재건 사이에서 조정에 어떤 답을 요구할까?',
    historicalDefault: '방관하면 사면은 거부되고 이각·곽사가 장안을 되찾는다.',
    choices: [
      {
        id: 'persuade_amnesty',
        symbol: '赦',
        stance: '설득',
        title: '왕윤에게 조건부 사면을 받아낸다',
        description: '병사는 귀향시키고 지휘관만 심문해 반란의 명분을 없앤다.',
        requirement: `지략 45 · 조정 35 (현재 ${context.stats.intelligence} / ${context.campaign.factionRelations.court})`,
        warning: prepared
          ? '반역사 B · 개들의 전쟁이 재건 국면으로 교체된다.'
          : '조건이 부족하면 설득은 실패하고 역사대로 반란이 시작된다.',
      },
      {
        id: 'support_execution',
        symbol: '刑',
        stance: '강경',
        title: '왕윤의 처벌을 지지한다',
        description:
          '동탁의 군대를 완전히 뿌리 뽑아야 봄이 오래간다고 주장한다.',
      },
      {
        id: 'leave_changan',
        symbol: '去',
        stance: '회피',
        title: '다가올 반란에 대비해 재산을 숨긴다',
        description:
          '정치를 포기하고 장안이 다시 무너질 때 살아남을 준비를 한다.',
      },
    ],
  }
}

function buildHostageWar(context: ChanganContext): ChanganMilestone {
  return {
    id: 'hostage_war',
    dateLabel: '193년 8월',
    kicker: '역사적 위기 · 개들의 전쟁',
    title: '황제와 백관이 서로 다른 성문에 갇히다',
    paragraphs: [
      '이각은 헌제를 군영으로 끌고 갔고 곽사는 백관을 인질로 잡았다. 장안 한복판에서 두 서량군이 서로 황제의 명령이라 적힌 격문을 뿌린다.',
      '어느 편에 서든 다른 쪽의 적이 된다. 둘 다 등지려면 스스로 지킬 병력과 민심이 필요하다.',
    ],
    question: '누구의 명령을 따를까, 아니면 네 명령을 만들까?',
    historicalDefault:
      '방관하면 이각과 곽사의 내전이 계속되고 장안은 더 굶주린다.',
    choices: [
      {
        id: 'side_with_li_jue',
        symbol: '李',
        stance: '이각',
        title: '헌제를 가진 이각 편에 선다',
        description: '황제의 명분을 쥔 쪽에서 군권과 식량을 얻는다.',
      },
      {
        id: 'side_with_guo_si',
        symbol: '郭',
        stance: '곽사',
        title: '백관을 가진 곽사 편에 선다',
        description: '조정의 문서와 인맥을 가진 쪽에서 다음 배신을 준비한다.',
      },
      {
        id: 'betray_both',
        symbol: '民',
        stance: '독립',
        title: '양쪽의 인질을 빼돌리고 민병을 세운다',
        description:
          '서량군이 서로 싸우는 동안 황제와 백성의 통로를 네 병력으로 지킨다.',
        requirement: `통솔 45 · 민심 35 (현재 ${context.stats.leadership} / ${context.campaign.factionRelations.people})`,
        locked:
          context.stats.leadership < 45 ||
          context.campaign.factionRelations.people < 35,
      },
    ],
  }
}

function buildLordOfChanganOffer(context: ChanganContext): ChanganMilestone {
  const officialRoute =
    context.campaign.flags.includes('route:changan_governor_official') &&
    context.stats.intelligence >= 40 &&
    context.campaign.factionRelations.court >= 30
  const peopleRoute =
    context.campaign.flags.includes('route:changan_governor_people') &&
    context.stats.leadership >= 45 &&
    context.campaign.factionRelations.people >= 40
  return {
    id: 'lord_of_changan_offer',
    dateLabel: '195년 3월',
    kicker: '성주 판타지 · 비어버린 권력',
    title: '장안 사람들이 네 이름을 부르다',
    paragraphs: [
      '이각과 곽사의 군대가 서로를 쫓아 성 밖으로 빠져나갔다. 관청은 비었고 곡식 창고 앞에는 네 명령을 기다리는 민병과 상인이 모였다.',
      '장안령의 인장이 피 묻은 탁자 위에 놓였다. 시작점이 아니었던 도시의 주인이 이제 도달 가능한 자리가 되었다.',
    ],
    question: '황제를 따라갈까, 장안을 가질까?',
    historicalDefault: '자격이 없다면 헌제의 동쪽 탈출에 합류하는 길만 남는다.',
    choices: [
      {
        id: 'become_lord_official',
        symbol: '官',
        stance: '관도',
        title: '조정의 임명장을 받아든다',
        description:
          '현리로 쌓은 행정 기반과 조정의 승인을 묶어 위에서 임명받은 장안령이 된다.',
        requirement: `현리 · 지략 40 · 조정 30 (현재 ${context.stats.intelligence} / ${context.campaign.factionRelations.court})`,
        locked: !officialRoute,
      },
      {
        id: 'become_lord_people',
        symbol: '民',
        stance: '민도',
        title: '성문 앞의 추대를 받아들인다',
        description:
          '민병과 주민 대표들이 들어 올린 인장을 받아 아래에서 선택된 장안의 주인이 된다.',
        requirement: `민병 지도자 · 통솔 45 · 민심 40 (현재 ${context.stats.leadership} / ${context.campaign.factionRelations.people})`,
        locked: !peopleRoute,
      },
      {
        id: 'escort_emperor_east',
        symbol: '帝',
        stance: '호종',
        title: '장안을 버리고 황제의 수레를 따른다',
        description: '영토보다 천하의 정통성을 택하고 동쪽 유랑길에 오른다.',
      },
      {
        id: 'hold_city_and_escort',
        symbol: '兩',
        stance: '양립',
        title: '대리인을 남기고 정예병만 이끈다',
        description:
          '장안의 기반과 황제 호송의 공적을 모두 노리는 비싼 선택이다.',
        requirement: '금전 100 · 영향력 25',
        locked: context.stats.gold < 100 || context.campaign.influence < 25,
      },
    ],
  }
}

function buildEscortCrisis(context: ChanganContext): ChanganMilestone {
  return {
    id: 'escort_at_the_river',
    dateLabel: '195년 10월',
    kicker: '황제의 탈출 · 추격대가 보이다',
    title: '황하 앞에서 수레가 멈추다',
    paragraphs: [
      '배는 부족하고 뒤에서는 이각의 추격대가 먼지를 일으켰다. 백관은 먼저 건너겠다고 다투고 굶주린 병사들은 황제의 수레에 실린 곡식을 바라본다.',
      '누구를 먼저 건너게 하는지가 앞으로 누가 네 명령을 따를지 결정한다.',
    ],
    question: '황제의 수레, 백관, 병사, 피난민 중 누구를 먼저 보낼까?',
    historicalDefault:
      '결정하지 않으면 호송대는 흩어지고 공적은 다른 장수에게 넘어간다.',
    choices: [
      {
        id: 'emperor_first',
        symbol: '帝',
        stance: '충의',
        title: '황제의 수레부터 강을 건넌다',
        description: '조정의 신뢰와 호송 공적을 확실히 얻는다.',
      },
      {
        id: 'people_first',
        symbol: '民',
        stance: '민심',
        title: '아이와 피난민부터 배에 태운다',
        description:
          '추격 위험을 감수하고 장안에서 따라온 사람들을 버리지 않는다.',
      },
      {
        id: 'fight_rearguard',
        symbol: '戰',
        stance: '결전',
        title: '직접 후미에 남아 추격대를 막는다',
        description: '병력과 체력을 소모해 모두가 건널 시간을 번다.',
        requirement: `무력 45 · 통솔 50 (현재 ${context.stats.martial} / ${context.stats.leadership})`,
        locked: context.stats.martial < 45 || context.stats.leadership < 50,
      },
    ],
  }
}

function buildFinalMilestone(context: ChanganContext): ChanganMilestone {
  if (context.campaign.phase === 'dong_zhuo_rule') {
    return {
      id: 'final_196',
      dateLabel: '196년 8월',
      kicker: '종장 · 살아남은 동탁의 세계',
      title: '관동군이 장안을 포위하다',
      paragraphs: [
        '역사보다 오래 살아남은 동탁은 더 늙고 더 의심이 많아졌다. 관동 제후의 깃발이 장안 사방을 메우자 그가 네게 마지막 칼을 맡긴다.',
      ],
      question: '끝까지 동탁의 개로 남을까, 너무 늦은 배신을 택할까?',
      historicalDefault: '네가 만든 반역사는 네 충성을 요구한다.',
      choices: [
        {
          id: 'remain_dong_hound',
          symbol: '董',
          stance: '충성',
          title: '동탁의 마지막 칼이 된다',
          description: '공포로 얻은 모든 지위와 함께 장안을 지킨다.',
        },
        {
          id: 'betray_dong_late',
          symbol: '反',
          stance: '배신',
          title: '성문을 열고 관동군에 투항한다',
          description: '동탁의 목을 대가로 과거를 지울 마지막 거래를 시도한다.',
        },
      ],
    }
  }

  if (context.campaign.phase === 'reconstruction') {
    return {
      id: 'final_196',
      dateLabel: '196년 8월',
      kicker: '종장 · 전쟁이 오지 않은 장안',
      title: '되살아난 조정의 첫 조회',
      paragraphs: [
        '이각과 곽사의 난이 사라진 네 역사에서 헌제는 폐허를 떠돌지 않았다. 복구된 미앙궁에서 공신의 자리를 정하는 첫 조회가 열린다.',
      ],
      question: '나라를 지킨 공을 어떤 권력으로 바꿀까?',
      historicalDefault: '평화를 만든 사람에게도 권력을 선택할 순간은 온다.',
      choices: [
        {
          id: 'become_reconstruction_chancellor',
          symbol: '相',
          stance: '재상',
          title: '재건을 계속할 재상의 자리를 받는다',
          description: '천자를 빼앗지 않고 조정이 다시 무너지지 않게 붙든다.',
        },
        {
          id: 'retire_after_reconstruction',
          symbol: '歸',
          stance: '낙향',
          title: '공을 돌려주고 장안을 떠난다',
          description: '권력 투쟁이 시작되기 전에 살아 있는 이름으로 물러난다.',
        },
      ],
    }
  }

  const canHoldEmperor =
    context.stats.leadership >= 70 &&
    context.stats.charisma >= 65 &&
    context.campaign.factionRelations.court >= 55 &&
    context.campaign.factionRelations.people >= 50 &&
    context.campaign.escortMerit >= 12
  const canStay = context.campaign.flags.includes('position:lord_of_changan')
  return {
    id: 'final_196',
    dateLabel: '196년 8월',
    kicker: '종장 · 조조의 기병이 다가오다',
    title: '누가 황제를 데려가는가',
    paragraphs: [
      '허현에서 출발한 조조의 기병이 하루 거리까지 왔다. 역사대로라면 황제는 그의 손에 들어가고 새로운 시대가 열린다.',
      '하지만 황제의 호위대, 장안에서 따라온 사람들, 굶주림을 견딘 백관 중 일부는 이미 네 명령을 먼저 기다리고 있다.',
    ],
    question: '조조보다 먼저 황제를 손에 넣을 자격을 갖췄나?',
    historicalDefault: '아무것도 하지 않으면 조조가 헌제를 허도로 모신다.',
    choices: [
      {
        id: 'hold_the_emperor',
        symbol: '奉',
        stance: '봉천자',
        title: '황제를 내 군영으로 모신다',
        description:
          '조조의 사자를 돌려보내고 네 이름으로 천자의 조칙을 내린다.',
        requirement: `통솔 70 · 인망 65 · 조정 55 · 민심 50 · 호송 12 (현재 ${context.stats.leadership} / ${context.stats.charisma} / ${context.campaign.factionRelations.court} / ${context.campaign.factionRelations.people} / ${context.campaign.escortMerit})`,
        locked: !canHoldEmperor,
      },
      {
        id: 'yield_to_cao_cao',
        symbol: '曹',
        stance: '정사',
        title: '조조에게 황제를 인계한다',
        description: '호송의 공을 인정받고 조조 휘하에서 역사에 이름을 남긴다.',
      },
      {
        id: 'remain_in_changan',
        symbol: '京',
        stance: '장안',
        title: '황제를 보내고 장안으로 돌아간다',
        description: '천하의 정통성 대신 이미 세운 도시와 군대를 선택한다.',
        requirement: '장안령 추대 필요',
        locked: !canStay,
      },
      {
        id: 'sell_the_emperor',
        symbol: '璽',
        stance: '배신',
        title: '황제의 길과 옥새에 값을 매긴다',
        description: '가장 높은 값을 부른 세력에 길을 열고 천하에서 사라진다.',
      },
    ],
  }
}

function resolveLinkedPlot(
  context: ChanganContext,
  choiceId: string,
): ChanganResolution {
  if (choiceId === 'join_plot') {
    if (context.stats.intelligence < 35) {
      return milestoneResult(
        '발각된 밀모',
        '암호 하나를 잘못 읽었다. 동탁의 군사가 왕윤의 문보다 먼저 네 거처에 도착했다.',
        ['준비되지 않은 역사 개입', '처형 엔딩'],
        { phase: 'ended', endingId: 'executed', flagsAdd: ['plot:failed'] },
      )
    }
    return milestoneResult(
      '정변의 공신',
      '네가 연 궁문으로 여포가 들어갔다. 동탁이 쓰러지는 순간 왕윤은 네 이름을 공신 명부에 적었다.',
      ['조정 +25', '서량군 −25', '영향력 +8'],
      {
        factions: { court: 25, liang: -25, people: 8 },
        influence: 8,
        flagsAdd: ['plot:joined'],
      },
    )
  }
  if (choiceId === 'inform_dong_zhuo') {
    return milestoneResult(
      '역사보다 오래 산 동탁',
      '여포가 궁문에 닿기 전에 왕윤이 끌려 나왔다. 동탁은 웃으며 네게 피 묻은 패검을 내렸다.',
      ['서량군 +35', '조정 −35', '민심 −20', '반역사 A 진입'],
      {
        phase: 'dong_zhuo_rule',
        factions: { liang: 35, court: -35, people: -20, coalition: -15 },
        influence: 10,
        flagsAdd: ['plot:informed_dong_zhuo'],
      },
    )
  }
  return milestoneResult(
    '역사는 기록대로 흘렀다',
    '너는 문을 닫았다. 며칠 뒤 동탁의 죽음을 알리는 종이 울렸지만 새 조정에서 네 몫은 없었다.',
    ['정변의 지분 없음', '정사의 관성 유지'],
    { flagsAdd: ['plot:ignored'] },
  )
}

function resolveWesternAmnesty(
  context: ChanganContext,
  choiceId: string,
): ChanganResolution {
  if (choiceId === 'persuade_amnesty') {
    const success =
      context.stats.intelligence >= 45 &&
      context.campaign.factionRelations.court >= 35
    return success
      ? milestoneResult(
          '전쟁을 막은 사면령',
          '왕윤은 끝내 인장을 찍었다. 서량 병사들이 고향으로 흩어지면서 가후의 격문은 주인을 잃었다.',
          ['개들의 전쟁 제거', '재건 국면 개방', '민심 +20'],
          {
            factions: { court: 12, liang: 8, people: 20 },
            influence: 10,
            flagsAdd: ['history:western_rebellion_prevented'],
          },
        )
      : milestoneResult(
          '너무 늦은 설득',
          '왕윤은 네 말을 듣지 않았다. 그날 밤 성 밖에서 돌아갈 곳을 잃은 병사들이 가후의 격문을 돌려 읽었다.',
          ['설득 실패', '서량군 −15', '역사대로 반란 발생'],
          { factions: { court: -5, liang: -15 }, flagsAdd: ['amnesty:failed'] },
        )
  }
  if (choiceId === 'support_execution') {
    return milestoneResult(
      '복수의 명령',
      '너는 왕윤의 강경책을 지지했다. 서량군은 사면 대신 장안으로 돌아갈 명분을 얻었다.',
      ['조정 +8', '서량군 −25', '반란 강도 증가'],
      { factions: { court: 8, liang: -25 }, flagsAdd: ['amnesty:opposed'] },
    )
  }
  return milestoneResult(
    '숨겨 둔 곡식과 은전',
    '정치가 실패할 것을 예상하고 재산을 여러 창고로 나눴다. 장안이 다시 무너질 때 굶지는 않을 것이다.',
    ['금전 +30', '식량 +15', '조정 −8'],
    {
      stats: { gold: 30 },
      food: 15,
      factions: { court: -8 },
      flagsAdd: ['amnesty:prepared_for_war'],
    },
  )
}

function resolveHostageWar(
  _context: ChanganContext,
  choiceId: string,
): ChanganResolution {
  if (choiceId === 'side_with_li_jue') {
    return milestoneResult(
      '황제를 가진 군벌',
      '이각의 깃발 아래 들어가 황제의 명령이라 적힌 격문을 지켰다.',
      ['서량군 +18', '조정 −10', '영향력 +6'],
      {
        factions: { liang: 18, court: -10, people: -8 },
        influence: 6,
        flagsAdd: ['war:sided_li_jue'],
      },
    )
  }
  if (choiceId === 'side_with_guo_si') {
    return milestoneResult(
      '백관을 가진 군벌',
      '곽사의 군영에서 관직 문서와 배신할 사람들의 이름을 손에 넣었다.',
      ['조정 인맥 +10', '서량군 +8', '지략 +4'],
      {
        stats: { intelligence: 4 },
        factions: { court: 10, liang: 8, people: -6 },
        influence: 5,
        flagsAdd: ['war:sided_guo_si'],
      },
    )
  }
  return milestoneResult(
    '네 이름의 민병',
    '양쪽 군영에서 인질을 빼낸 사람들이 서량 장수 대신 네 명령을 기다리기 시작했다.',
    ['민심 +20', '조정 +12', '서량군 −30', '영향력 +10'],
    {
      factions: { people: 20, court: 12, liang: -30 },
      influence: 10,
      flagsAdd: ['war:independent_militia'],
    },
  )
}

function resolveLordOffer(
  _context: ChanganContext,
  choiceId: string,
): ChanganResolution {
  if (choiceId === 'become_lord_official') {
    return milestoneResult(
      '조정이 임명한 장안령',
      '현리 시절 정리한 장부와 조정의 임명장이 하나로 이어졌다. 백관이 네 앞에 장안령의 인장을 내려놓았다.',
      ['장안의 주인 · 관도', '조정 +12', '영향력 +12'],
      {
        factions: { people: 6, court: 12 },
        influence: 12,
        flagsAdd: ['position:lord_of_changan', 'lord_route:official'],
      },
    )
  }
  if (choiceId === 'become_lord_people') {
    return milestoneResult(
      '백성이 추대한 장안령',
      '관청은 비어 있었지만 성문 앞은 사람으로 가득했다. 민병이 길을 열고 주민 대표들이 네 손에 인장을 쥐여 주었다.',
      ['장안의 주인 · 민도', '민심 +15', '영향력 +10'],
      {
        factions: { people: 15, court: 3 },
        influence: 10,
        flagsAdd: ['position:lord_of_changan', 'lord_route:people'],
      },
    )
  }
  if (choiceId === 'hold_city_and_escort') {
    return milestoneResult(
      '두 개의 기반',
      '대리인에게 성문을 맡기고 가장 충성스러운 병력만 황제의 수레에 붙였다.',
      ['금전 −100', '장안 기반 유지', '호송 공적 +5'],
      {
        stats: { gold: -100 },
        escortMerit: 5,
        influence: 5,
        flagsAdd: ['position:lord_of_changan', 'escort:kept_changan_base'],
      },
    )
  }
  return milestoneResult(
    '동쪽으로 가는 황제',
    '장안의 인장을 내려놓고 헌제의 낡은 수레 뒤에 섰다. 이제 영토 없이 정통성을 쫓는다.',
    ['조정 +12', '호송 공적 +4', '장안 거점 포기'],
    {
      factions: { court: 12 },
      escortMerit: 4,
      flagsAdd: ['escort:followed_emperor'],
    },
  )
}

function resolveEscortCrisis(
  _context: ChanganContext,
  choiceId: string,
): ChanganResolution {
  if (choiceId === 'emperor_first') {
    return milestoneResult(
      '먼저 건넌 천자',
      '황제의 수레가 반대편 둑에 닿자 백관들은 네 이름을 호종 공신 명부에 올렸다.',
      ['조정 +18', '민심 −6', '호송 공적 +7'],
      { factions: { court: 18, people: -6 }, escortMerit: 7 },
    )
  }
  if (choiceId === 'people_first') {
    return milestoneResult(
      '황제보다 먼저 건넌 아이들',
      '헌제는 말없이 강을 건너는 피난민을 바라봤다. 장안 사람들은 네 선택을 오래 기억했다.',
      ['민심 +20', '조정 +5', '호송 공적 +5'],
      { factions: { people: 20, court: 5 }, escortMerit: 5 },
    )
  }
  return milestoneResult(
    '황하의 후미를 지킨 장수',
    '마지막 배가 떠날 때까지 네 부대는 둑을 지켰다. 살아남은 호위병이 이제 네 직속 병력이 되었다.',
    ['통솔 +5', '조정 +12', '민심 +10', '호송 공적 +10'],
    {
      stats: { leadership: 5, health: -20, stress: 10 },
      factions: { court: 12, people: 10 },
      escortMerit: 10,
      influence: 6,
    },
  )
}

function resolveFinalChoice(
  context: ChanganContext,
  choiceId: string,
): ChanganResolution {
  if (choiceId === 'remain_dong_hound') {
    return endingResult(
      '동탁의 마지막 칼',
      '끝까지 충성을 택했다.',
      'dong_zhuos_hound',
    )
  }
  if (choiceId === 'betray_dong_late') {
    return endingResult(
      '너무 늦은 배신',
      '성문은 열렸지만 관동군은 네 과거를 잊지 않았다. 관직 대신 목숨만 돌려받았다.',
      'retired_commoner',
    )
  }
  if (choiceId === 'become_reconstruction_chancellor') {
    return endingResult(
      '재건의 재상',
      '헌제는 장안을 지킨 사람에게 조정의 열쇠를 맡겼다.',
      'reconstruction_chancellor',
    )
  }
  if (choiceId === 'retire_after_reconstruction') {
    return endingResult(
      '전쟁이 오기 전의 낙향',
      '권력 대신 살아 있는 이름을 택했다.',
      'retired_commoner',
    )
  }
  if (choiceId === 'hold_the_emperor') {
    return endingResult(
      '조조보다 먼저',
      '조조의 사자가 도착했을 때 황제의 수레는 이미 네 군영 안에 있었다.',
      'hold_the_emperor',
    )
  }
  if (choiceId === 'remain_in_changan') {
    return endingResult(
      '황제 없이도 남은 도시',
      '천자를 동쪽으로 보내고 네 군대가 기다리는 장안으로 돌아갔다.',
      'lord_of_changan',
    )
  }
  if (choiceId === 'sell_the_emperor') {
    return endingResult(
      '천자에게 매긴 값',
      '황제의 길을 팔고 옥새의 행방만 품은 채 남쪽으로 사라졌다.',
      'emperor_broker',
    )
  }
  const merit = context.campaign.escortMerit
  return endingResult(
    merit >= 8 ? '호종 공신' : '조조에게 넘긴 수레',
    merit >= 8
      ? '조조도 네 공을 부정하지 못하고 새 조정의 자리를 내렸다.'
      : '역사는 기록대로 흘렀고 조조가 황제를 허도로 모셨다.',
    merit >= 5 ? 'cao_cao_retainer' : 'retired_commoner',
  )
}

function getRoleCommandBonus(role: ChanganRoleId, commandId: string) {
  if (
    role === 'court_attendant' &&
    (commandId === 'study_statecraft' || commandId === 'seek_office')
  ) {
    return {
      narrative:
        '낭관으로 익힌 궁정의 문법이 남들보다 한 걸음 빠른 길을 열었다.',
      changes: ['출신 보너스 · 조정 +1'],
      effects: { factions: { court: 1 } } satisfies ChanganEffect,
    }
  }
  if (role === 'liang_soldier' && commandId === 'martial_training') {
    return {
      narrative: '서량군에서 배운 대열과 말 다루는 법이 그대로 힘이 되었다.',
      changes: ['출신 보너스 · 무력 +1'],
      effects: { stats: { martial: 1 } } satisfies ChanganEffect,
    }
  }
  if (
    role === 'market_merchant' &&
    (commandId === 'earn_money' || commandId === 'build_connections')
  ) {
    return {
      narrative: '시세와 사람을 읽는 감각이 같은 행동에서도 더 큰 몫을 남겼다.',
      changes: ['출신 보너스 · 금전 +4'],
      effects: { stats: { gold: 4 } } satisfies ChanganEffect,
    }
  }
  return { narrative: '', changes: [], effects: {} satisfies ChanganEffect }
}

function mergeEffects(
  left: ChanganEffect,
  right: ChanganEffect,
): ChanganEffect {
  return {
    ...left,
    ...right,
    stats: addRecords(left.stats, right.stats),
    factions: addRecords(left.factions, right.factions),
    influence: (left.influence ?? 0) + (right.influence ?? 0),
    food: (left.food ?? 0) + (right.food ?? 0),
    escortMerit: (left.escortMerit ?? 0) + (right.escortMerit ?? 0),
    flagsAdd: [...(left.flagsAdd ?? []), ...(right.flagsAdd ?? [])],
    npcsAdd: [...(left.npcsAdd ?? []), ...(right.npcsAdd ?? [])],
  }
}

function addRecords<Key extends string>(
  left: Partial<Record<Key, number>> | undefined,
  right: Partial<Record<Key, number>> | undefined,
) {
  const result = { ...(left ?? {}) } as Partial<Record<Key, number>>
  for (const [key, value] of Object.entries(right ?? {}) as Array<
    [Key, number]
  >) {
    result[key] = (result[key] ?? 0) + value
  }
  return result
}

function milestoneResult(
  title: string,
  narrative: string,
  changes: string[],
  effects: ChanganEffect,
): ChanganResolution {
  return { kind: 'milestone', title, narrative, changes, effects }
}

function endingResult(
  title: string,
  narrative: string,
  endingId: ChanganEndingId,
): ChanganResolution {
  return milestoneResult(title, narrative, ['캠페인 종료'], {
    phase: 'ended',
    endingId,
  })
}

function isAtOrAfter(
  year: number,
  month: number,
  targetYear: number,
  targetMonth: number,
) {
  return year > targetYear || (year === targetYear && month >= targetMonth)
}

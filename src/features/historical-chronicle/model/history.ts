export type HistoricalAffiliation =
  'none' | 'taiping' | 'han' | 'people' | 'broker'

export type FactionKey = 'han' | 'taiping' | 'common' | 'merchants' | 'liu_bei'

export type HistoricalFigureId =
  'zhang_jue' | 'liu_bei' | 'cao_cao' | 'huangfu_song'

export type WorldOrder =
  | 'UNDECIDED'
  | 'HAN_SURVIVES'
  | 'DUAL_GOVERNMENTS'
  | 'YELLOW_EMPIRE'
  | 'WARLORD_FRAGMENTATION'

export type YellowTurbanState = {
  militaryPower: number
  popularSupport: number
  supplies: number
  leadershipCohesion: number
  capitalPressure: number
  mainLeaderAlive: boolean
}

export type HistoricalFigureEncounter = {
  id: HistoricalFigureId
  name: string
  courtesyName: string
  role: string
  quote: string
  attitude: string
}

export type HistoricalChoiceEffect = {
  affiliation?: HistoricalAffiliation
  standing?: string
  position?: string
  base?: string
  influenceDelta?: number
  fundsDelta?: number
  troopsDelta?: number
  residence?: string | null
  contactsAdd?: string[]
  informationAdd?: string[]
  conductAdd?: string[]
  relations?: Partial<Record<FactionKey, number>>
  figureRelations?: Partial<Record<HistoricalFigureId, number>>
  yellowTurban?: Partial<Record<keyof YellowTurbanState, number | boolean>>
  endingId?:
    'yellow_remnant' | 'han_official' | 'people_hero' | 'luoyang_broker'
}

export type HistoricalChoice = {
  id: string
  symbol: string
  stance: string
  title: string
  description: string
  risk: '낮음' | '보통' | '높음' | '매우 높음'
  gains: string[]
  losses: string[]
  advantage?: string
  outcome: {
    statement: string
    statusChanges: string[]
    relationshipChanges: string[]
    lostPossibilities: string[]
    future: string
    effects: HistoricalChoiceEffect
  }
}

export type HistoricalScene = {
  id: string
  index: number
  dateLabel: string
  year: number
  kicker: string
  chapter: string
  title: string
  question: string
  paragraphs: string[]
  kind: 'prelude' | 'turning_point' | 'consequence' | 'collapse'
  encounter?: HistoricalFigureEncounter
  choices: HistoricalChoice[]
}

export type HistoricalContext = {
  characterName: string
  cityName: string
  originId: string | null
  historySceneIndex: number
  affiliation: HistoricalAffiliation
  conductTags: string[]
  contacts: string[]
  information: string[]
  figureRelations: Record<string, number>
  yellowTurbanState: YellowTurbanState
  worldOrder: WorldOrder
}

export const affiliationLabels: Record<HistoricalAffiliation, string> = {
  none: '없음',
  taiping: '태평도',
  han: '한실 관군',
  people: '피난민 공동체',
  broker: '독립 정보망',
}

export const factionLabels: Record<FactionKey, string> = {
  han: '한실 관부',
  taiping: '태평도',
  common: '낙양 백성',
  merchants: '낙양 상단',
  liu_bei: '유비 의용군',
}

export const historicalFigureLabels: Record<HistoricalFigureId, string> = {
  zhang_jue: '장각',
  liu_bei: '유비',
  cao_cao: '조조',
  huangfu_song: '황보숭',
}

export const influenceLabels = [
  '목격자',
  '참여자',
  '측근',
  '군웅·권신',
  '천하의 주인',
] as const

const sceneDates = [
  '183년 겨울',
  '184년 2월',
  '184년 봄',
  '184년 여름',
  '184년 겨울',
  '189년 8월',
]

export function getHistoricalScene(
  context: HistoricalContext,
): HistoricalScene | null {
  switch (context.historySceneIndex) {
    case 0:
      return buildRumorScene(context)
    case 1:
      return buildUprisingScene(context)
    case 2:
      return buildFirstConsequenceScene(context)
    case 3:
      return buildHistoricalFigureScene(context)
    case 4:
      return buildCollapseScene(context)
    default:
      return null
  }
}

export function getNextHistoricalDate(
  sceneIndex: number,
  worldOrder: WorldOrder = 'UNDECIDED',
) {
  if (sceneIndex === 4) return getWorldOutcome(worldOrder).dateLabel
  return sceneDates[Math.min(sceneIndex + 1, sceneDates.length - 1)]!
}

export function getWorldOutcome(worldOrder: WorldOrder) {
  const outcomes = {
    UNDECIDED: {
      tone: '갈림길',
      dateLabel: '184년 겨울',
      title: '아직 정해지지 않은 천하',
      summary: '마지막 선택이 어느 하늘이 살아남을지 결정한다.',
      preview: '한실 · 황건 · 군웅',
    },
    HAN_SURVIVES: {
      tone: '정사의 관성',
      dateLabel: '189년 8월',
      title: '낙양 궁궐의 피바람',
      summary:
        '한실은 살아남았지만 토벌로 모든 힘을 소진했다. 환관과 외척이 황제 곁에서 서로의 목을 겨눈다.',
      preview: '황제 · 환관 · 외척 · 동탁',
    },
    DUAL_GOVERNMENTS: {
      tone: '새로 쓰인 역사',
      dateLabel: '185년 봄',
      title: '두 개의 조정',
      summary:
        '낙양의 한실과 하북의 황천 조정이 모두 천하의 정통을 주장한다. 이제 어느 쪽도 반란군이라 부르기엔 너무 커졌다.',
      preview: '휴전 · 자치 · 정통 · 배신',
    },
    YELLOW_EMPIRE: {
      tone: '새로 쓰인 역사',
      dateLabel: '185년 정월',
      title: '황천의 건국',
      summary:
        '낙양의 한실 깃발이 내려갔다. 나라를 무너뜨린 이들은 이제 약속했던 새 세상을 실제 제도로 만들어야 한다.',
      preview: '장각 · 토지 · 관료 · 새로운 천명',
    },
    WARLORD_FRAGMENTATION: {
      tone: '갈라진 역사',
      dateLabel: '185년 여름',
      title: '누런 깃발들의 전쟁',
      summary:
        '한실도 황건도 승자가 되지 못했다. 살아남은 장수들은 저마다 다른 하늘을 선포하기 시작했다.',
      preview: '군웅 · 독립 · 동맹 · 수도 쟁탈',
    },
  }
  return outcomes[worldOrder]
}

export function resolveWorldOrder(state: YellowTurbanState): WorldOrder {
  if (
    state.militaryPower >= 58 &&
    state.popularSupport >= 45 &&
    state.supplies >= 40 &&
    state.leadershipCohesion >= 55 &&
    state.capitalPressure >= 20
  ) {
    return 'YELLOW_EMPIRE'
  }
  if (
    state.militaryPower >= 43 &&
    state.popularSupport >= 40 &&
    state.leadershipCohesion >= 38
  ) {
    return 'DUAL_GOVERNMENTS'
  }
  if (state.militaryPower < 30 || state.popularSupport < 25) {
    return 'HAN_SURVIVES'
  }
  return 'WARLORD_FRAGMENTATION'
}

export function getHistoricalEpilogue(endingId: string | null) {
  const endings = {
    yellow_remnant: {
      title: '누런 깃발 아래 남은 이름',
      role: '황건 잔당의 핵심 인물',
      summary:
        '봉기는 무너졌지만 뜻까지 사라지지는 않았다. 흩어진 이들은 살아남은 사람의 이름을 기억했다.',
    },
    han_official: {
      title: '한실의 깃발 곁에서',
      role: '한실 토벌군의 하급 관리',
      summary:
        '전공과 피로 얼룩진 기록 끝에 작은 직위가 남았다. 조정은 여전히 흔들렸지만 명령을 내릴 자리는 생겼다.',
    },
    people_hero: {
      title: '기록 밖에서 불린 이름',
      role: '백성에게 알려진 독립 인물',
      summary:
        '어느 군대의 명부에도 이름은 없었다. 그러나 살아남은 이들은 피난길을 열어 준 사람을 잊지 않았다.',
    },
    luoyang_broker: {
      title: '소문이 모이는 곳',
      role: '낙양의 정보망을 가진 중개자',
      summary:
        '승자와 패자는 바뀌었지만 정보의 값은 떨어지지 않았다. 이제 여러 세력이 먼저 찾아오는 사람이 되었다.',
    },
  }
  return endings[endingId as keyof typeof endings] ?? endings.people_hero
}

function buildRumorScene(context: HistoricalContext): HistoricalScene {
  return {
    id: 'rumor_of_great_peace',
    index: 0,
    dateLabel: '183년 겨울',
    year: 183,
    kicker: '첫 번째 역사 장 · 서막',
    chapter: '태평도의 소문과 황건의 난',
    title: '누런 두건을 감춘 여인',
    question: '아직 반란은 시작되지 않았다. 이 작은 만남을 어떻게 기억할까?',
    paragraphs: [
      `역병과 굶주림이 ${context.cityName}의 골목을 훑고 지나갔다. 관청은 태평도의 부적을 요사스러운 물건이라 불렀지만, 그 약을 먹고 살아났다는 사람도 적지 않았다.`,
      '성남의 약방 뒤편에서 누런 두건을 소매 속에 감춘 여인이 쫓기고 있다. 품에는 약봉지와 관청 창고의 표식이 찍힌 장부 조각이 들려 있다.',
    ],
    kind: 'prelude',
    choices: [
      choice({
        id: 'shelter_surae',
        symbol: '民',
        stance: '돕는다',
        title: '여인을 약방에 숨긴다',
        description:
          '사정을 먼저 듣기로 한다. 관청 순라가 골목을 뒤지기 전에 뒷문을 열어 준다.',
        risk: '높음',
        gains: ['태평도 신도 수례와의 인연', '사라진 약재에 관한 증언'],
        losses: ['관청의 무관심'],
        statement: `${context.characterName}는 누런 두건보다 다친 손을 먼저 보았다.`,
        statusChanges: ['수례를 약방에 숨김', '태평도와 처음 접촉함'],
        relationshipChanges: ['수례의 신뢰', '태평도에 희미한 인연'],
        lostPossibilities: ['관청에 즉시 공을 세울 기회'],
        future: '관청은 신도를 숨긴 사람이 누구인지 찾기 시작할 것이다.',
        effects: {
          contactsAdd: ['약방 심부름꾼 수례'],
          informationAdd: ['관청 창고의 약재가 사라지고 있음'],
          conductAdd: ['백성을 외면하지 않음', '태평도의 사정을 먼저 들음'],
          relations: { taiping: 1, common: 1, han: -1 },
        },
      }),
      choice({
        id: 'report_surae',
        symbol: '漢',
        stance: '고발한다',
        title: '관청 순라를 부른다',
        description:
          '누런 두건은 위험한 징조다. 더 큰 일이 일어나기 전에 관청에 알린다.',
        risk: '보통',
        gains: ['관청 출입 명분', '순라대의 기억'],
        losses: ['수례와 태평도 사람들의 신뢰'],
        statement: `${context.characterName}는 소문보다 도성의 질서를 택했다.`,
        statusChanges: ['태평도 신도의 위치를 관청에 알림'],
        relationshipChanges: ['한실 관부의 관심', '태평도의 경계'],
        lostPossibilities: ['수례에게 직접 사정을 들을 기회'],
        future: '순라대는 다음에도 낯선 사람을 알아볼 것이다.',
        effects: {
          contactsAdd: ['낙양 순라대 서기'],
          informationAdd: ['관청이 태평도 명부를 모으고 있음'],
          conductAdd: ['도성의 질서를 우선함'],
          relations: { han: 2, taiping: -2 },
        },
      }),
      choice({
        id: 'take_ledger',
        symbol: '錄',
        stance: '조사한다',
        title: '장부 조각부터 확인한다',
        description:
          '어느 쪽의 말도 믿지 않는다. 여인의 품에서 떨어진 창고 기록을 베껴 둔다.',
        risk: '보통',
        gains: ['위조된 약재 출고 기록', '양쪽을 판단할 근거'],
        losses: ['즉각적인 인연'],
        statement: `${context.characterName}는 사람들의 주장보다 지워진 숫자를 기억했다.`,
        statusChanges: ['관청 창고의 위조 장부를 확보함'],
        relationshipChanges: ['관청과 태평도 모두 아직 판단을 보류함'],
        lostPossibilities: ['여인을 완전히 숨기거나 넘길 기회'],
        future: '같은 인장이 찍힌 명령서가 다시 나타날 수 있다.',
        effects: {
          informationAdd: ['위조된 약재 출고 장부', '누런 실로 묶인 관청 인장'],
          conductAdd: ['권위보다 증거를 확인함', '자신의 판단을 숨김'],
          relations: { merchants: 1 },
        },
      }),
      buildOriginChoice(context),
    ],
  }
}

function buildOriginChoice(context: HistoricalContext): HistoricalChoice {
  const variants: Record<string, Omit<HistoricalChoice, 'outcome'>> = {
    fallen_noble: {
      id: 'use_old_household',
      symbol: '門',
      stance: '가문의 문을 연다',
      title: '옛 문객에게 여인의 신원을 묻는다',
      description:
        '몰락했어도 가문의 이름을 기억하는 사람은 남아 있다. 관청 밖의 오래된 인맥을 움직인다.',
      risk: '낮음',
      gains: ['사족 사회의 소문', '옛 문객의 도움'],
      losses: ['가문의 이름을 감춘 채 지낼 자유'],
      advantage: '출신 배경으로 열린 선택',
    },
    frontier_warrior: {
      id: 'ask_barracks',
      symbol: '武',
      stance: '군영을 살핀다',
      title: '북문 군영의 움직임을 확인한다',
      description:
        '여인보다 먼저 움직이는 군졸들을 본다. 누가 어떤 명령을 내렸는지 군영 인맥에 묻는다.',
      risk: '낮음',
      gains: ['군영의 비상 명령', '하급 군관의 인연'],
      losses: ['태평도와 직접 대화할 기회'],
      advantage: '출신 배경으로 열린 선택',
    },
    merchant_child: {
      id: 'trace_medicine',
      symbol: '商',
      stance: '유통을 추적한다',
      title: '상단을 통해 약재의 행방을 찾는다',
      description:
        '약재는 저절로 사라지지 않는다. 창고에서 시장까지 이어지는 운송 경로를 확인한다.',
      risk: '낮음',
      gains: ['상단 운송망', '약재를 빼돌린 창고 정보'],
      losses: ['상인들에게 진 빚'],
      advantage: '출신 배경으로 열린 선택',
    },
    mountain_farmer: {
      id: 'warn_villagers',
      symbol: '農',
      stance: '마을에 알린다',
      title: '성 밖 농민들에게 단속을 경고한다',
      description:
        '부적을 가진 것만으로 잡혀갈 사람들이 있다. 장날이 끝나기 전에 소식을 전한다.',
      risk: '보통',
      gains: ['농촌 연락망', '성 밖 백성의 신뢰'],
      losses: ['관청의 의심'],
      advantage: '출신 배경으로 열린 선택',
    },
    wandering_refugee: {
      id: 'open_escape_route',
      symbol: '旅',
      stance: '빠져나갈 길을 연다',
      title: '유민들이 쓰는 골목길을 알려 준다',
      description:
        '신분을 묻지 않고 추적을 피하는 길만 알려 준다. 도성의 그늘은 떠돌이에게 익숙하다.',
      risk: '보통',
      gains: ['피난길 정보', '유민들의 입소문'],
      losses: ['순라대의 경계'],
      advantage: '출신 배경으로 열린 선택',
    },
  }
  const variant =
    variants[context.originId ?? ''] ?? variants.wandering_refugee!
  return {
    ...variant,
    outcome: {
      statement: `${context.characterName}는 태어난 곳에서 얻은 문을 처음으로 난세에 사용했다.`,
      statusChanges: ['출신 배경이 첫 번째 수단이 됨'],
      relationshipChanges: ['고향과 출신 인맥이 움직이기 시작함'],
      lostPossibilities: ['아무에게도 알려지지 않은 채 물러날 기회'],
      future: '도움을 청한 사람은 훗날 같은 출신의 대가를 요구할 수 있다.',
      effects: {
        contactsAdd: [originContact(context.originId)],
        informationAdd: [originInformation(context.originId)],
        conductAdd: ['출신의 인맥을 난세에 사용함'],
        relations: originRelations(context.originId),
      },
    },
  }
}

function buildUprisingScene(context: HistoricalContext): HistoricalScene {
  const helpedPeople = context.conductTags.includes('백성을 외면하지 않음')
  const reported = context.conductTags.includes('도성의 질서를 우선함')
  const hasEvidence = context.information.some((item) => item.includes('장부'))
  return {
    id: 'yellow_turban_uprising',
    index: 1,
    dateLabel: '184년 2월',
    year: 184,
    kicker: '역사의 분기점',
    chapter: '태평도의 소문과 황건의 난',
    title: '누런 하늘이 일어나다',
    question: '황건의 난이 시작됐다. 누구의 편에서 이 역사를 맞을까?',
    paragraphs: [
      '거록에서 시작된 봉기의 소식이 삽시간에 퍼졌다. 누런 두건을 맨 사람들이 관청을 습격하고, 조정은 각지에 토벌과 모병을 명했다.',
      `${context.cityName}의 성문은 닫히기 시작했다. 황건의 연락책, 관군의 모집대, 피난민 행렬과 값을 매기는 상인들이 같은 거리에서 서로 다른 방향을 가리킨다.`,
    ],
    kind: 'turning_point',
    choices: [
      choice({
        id: 'join_taiping',
        symbol: '黃',
        stance: '가담',
        title: '태평도와 함께 일어선다',
        description:
          '굶주린 백성을 외면한 조정에 맞선다. 누런 두건을 두르고 새로운 세상을 위해 성 밖으로 향한다.',
        risk: '매우 높음',
        gains: ['황건 조직의 보호', '봉기군 연락망'],
        losses: ['한실의 신뢰', '도성 안의 평온한 삶'],
        advantage: context.contacts.includes('약방 심부름꾼 수례')
          ? '수례가 신원을 보증할 수 있음'
          : undefined,
        statement: `${context.characterName}는 푸른 하늘이 이미 죽었다는 외침에 자신의 목소리를 보탰다.`,
        statusChanges: ['소속: 태평도', '거처를 떠나 황건 대열에 합류'],
        relationshipChanges: ['태평도의 신뢰', '한실 관부와 적대'],
        lostPossibilities: ['관군 모집대에 정식으로 들어갈 기회'],
        future:
          '봉기의 이상과 군중의 분노가 같은 방향으로 움직이지 않을 때 선택해야 한다.',
        effects: {
          affiliation: 'taiping',
          standing: '누런 두건을 두른 무명인',
          position: '황건 연락대의 길잡이',
          residence: null,
          contactsAdd: ['황건 연락책 마원'],
          conductAdd: ['한실의 질서보다 봉기의 명분을 택함'],
          relations: { taiping: 3, han: -3, common: 1 },
          yellowTurban: {
            militaryPower: 12,
            popularSupport: 8,
            supplies: 6,
            leadershipCohesion: 8,
          },
        },
      }),
      choice({
        id: 'join_han',
        symbol: '漢',
        stance: '대항',
        title: '관군의 모집 격문에 응한다',
        description:
          '반란이 도성에 닿기 전에 막는다. 다만 군대가 지키려는 것이 백성인지 조정인지는 아직 알 수 없다.',
        risk: '높음',
        gains: ['군영 접근권', '한실 관부의 연결'],
        losses: ['태평도 계열 인연의 신뢰'],
        advantage: reported ? '순라대의 추천을 받을 수 있음' : undefined,
        statement: `${context.characterName}는 한실의 깃발 아래 서서 다가오는 봉기를 바라보았다.`,
        statusChanges: ['소속: 한실 관군', '토벌군 보조 명부에 이름을 올림'],
        relationshipChanges: ['한실 관부의 신뢰', '태평도의 적대'],
        lostPossibilities: ['황건 내부에서 봉기의 방향을 바꿀 기회'],
        future:
          '토벌 명령이 무고한 마을을 향할 때 명령과 양심 중 하나를 골라야 한다.',
        effects: {
          affiliation: 'han',
          standing: '관군 명부에 오른 무명인',
          position: '낙양 토벌대 보조',
          contactsAdd: ['토벌대 하급 군관 위현'],
          conductAdd: ['봉기보다 한실의 질서를 택함'],
          relations: { han: 3, taiping: -3 },
          yellowTurban: { militaryPower: -8, capitalPressure: -4 },
        },
      }),
      choice({
        id: 'evacuate_people',
        symbol: '民',
        stance: '구휼',
        title: '전쟁에 휘말린 백성을 피신시킨다',
        description:
          '황건도 관군도 아닌 살아남아야 할 사람들의 편에 선다. 식량과 성 밖의 길을 마련한다.',
        risk: '높음',
        gains: ['피난민 연락망', '백성 사이의 신뢰'],
        losses: ['자금 8', '양쪽의 확실한 보호'],
        advantage: helpedPeople
          ? '성남 사람들의 도움을 받을 수 있음'
          : undefined,
        statement: `${context.characterName}는 깃발 대신 아이와 노인의 행렬 앞에 섰다.`,
        statusChanges: ['소속: 없음', '피난민 행렬을 이끌기 시작함'],
        relationshipChanges: ['낙양 백성의 신뢰', '양쪽 세력의 관심'],
        lostPossibilities: ['초기 전공과 관직', '황건 조직의 직접적인 보호'],
        future: '식량이 떨어지면 어느 세력의 창고를 열 것인지 결정해야 한다.',
        effects: {
          affiliation: 'people',
          standing: '피난길을 여는 무명인',
          position: '성남 피난민의 길잡이',
          fundsDelta: -8,
          contactsAdd: ['성남 피난민 연락망'],
          conductAdd: ['어느 깃발보다 백성의 생존을 택함'],
          relations: { common: 3, han: 0, taiping: 0 },
          yellowTurban: { popularSupport: 4 },
        },
      }),
      choice({
        id: 'watch_and_trade_information',
        symbol: '觀',
        stance: '관망',
        title: '양쪽의 움직임을 지켜본다',
        description:
          '아직 어느 쪽도 믿지 않는다. 관군과 황건의 이동 경로, 명령서와 소문을 모은다.',
        risk: '보통',
        gains: ['독립 정보망', '양쪽과 거래할 가능성'],
        losses: ['즉각적인 명성', '확실한 보호'],
        advantage: hasEvidence
          ? '위조 장부를 첫 거래의 증거로 사용 가능'
          : undefined,
        statement: `${context.characterName}는 깃발을 들지 않고 그 깃발들이 어디로 향하는지 기록했다.`,
        statusChanges: ['소속: 없음', '독립적인 정보 수집을 시작함'],
        relationshipChanges: ['상단의 관심', '관군과 황건 모두 판단을 보류함'],
        lostPossibilities: ['봉기 초기에 얻을 수 있었던 충성의 증명'],
        future:
          '정보를 누구에게 넘기는지가 중립보다 더 선명한 입장이 될 것이다.',
        effects: {
          affiliation: 'broker',
          standing: '소문을 거래하는 무명인',
          position: '독립 정보 수집가',
          fundsDelta: 4,
          informationAdd: ['관군의 집결지', '황건 연락대의 암호'],
          conductAdd: ['판단을 미루고 정보를 먼저 모음'],
          relations: { merchants: 2 },
          yellowTurban: { leadershipCohesion: -2 },
        },
      }),
    ],
  }
}

function buildFirstConsequenceScene(
  context: HistoricalContext,
): HistoricalScene {
  if (context.affiliation === 'taiping') return buildTaipingConsequence(context)
  if (context.affiliation === 'han') return buildHanConsequence(context)
  return buildIndependentConsequence(context)
}

function buildTaipingConsequence(context: HistoricalContext): HistoricalScene {
  return sceneWithChoices(context, {
    id: 'taiping_first_march',
    index: 2,
    dateLabel: '184년 봄',
    year: 184,
    kicker: '선택의 대가 · 황건 대열',
    chapter: '태평도의 소문과 황건의 난',
    title: '장각 앞에 놓인 곡식',
    question:
      '굶주린 황건병들이 지주의 창고 앞에 섰다. 봉기의 규율을 어떻게 세울까?',
    paragraphs: [
      '승리의 함성이 지나간 자리에는 텅 빈 솥과 성난 사람들이 남았다. 대현량사 장각은 군량을 요구하는 장수와 곡식을 돌려 달라는 촌로를 함께 불렀다.',
      `장각은 ${context.characterName}에게 칼도 부적도 건네지 않았다. 대신 장부를 밀어 놓으며 물었다. “새 하늘은 오늘 누구를 먼저 먹여야 하겠는가?”`,
    ],
    kind: 'consequence',
    encounter: {
      id: 'zhang_jue',
      name: '장각',
      courtesyName: '대현량사',
      role: '태평도의 지도자',
      quote: '백성의 굶주림으로 세운 하늘이 얼마나 오래가겠느냐.',
      attitude: encounterAttitude(context.figureRelations.zhang_jue ?? 0),
    },
    choices: [
      compactChoice(
        'stop_looting',
        '律',
        '규율',
        '약탈을 막고 곡식을 나눈다',
        '칼을 든 동료 앞을 막아 군량과 주민의 몫을 구분한다.',
        '높음',
        {
          statement: `${context.characterName}는 새 세상이 약탈로 시작되어서는 안 된다고 말했다.`,
          statusChanges: ['황건 내부에서 규율을 주장함'],
          relationshipChanges: ['백성의 신뢰', '강경한 황건병의 반감'],
          lostPossibilities: ['손쉽게 군량을 채울 기회'],
          future: '규율을 따르는 이들이 주변에 모이기 시작한다.',
          effects: {
            influenceDelta: 1,
            conductAdd: ['봉기 안에서도 약탈을 막음'],
            contactsAdd: ['규율을 따르는 황건병들'],
            relations: { common: 2, taiping: 1 },
            figureRelations: { zhang_jue: 2 },
            yellowTurban: {
              popularSupport: 15,
              leadershipCohesion: 10,
              supplies: -3,
            },
          },
        },
        ['백성의 지지', '규율을 따르는 동료'],
        ['군량 일부'],
      ),
      compactChoice(
        'take_grain',
        '糧',
        '명령',
        '명령대로 창고를 징발한다',
        '전쟁에서 굶주린 군대는 싸울 수 없다. 주민을 밀어내고 군량을 먼저 챙긴다.',
        '보통',
        {
          statement: `${context.characterName}는 봉기를 살리기 위해 마을의 겨울을 가져갔다.`,
          statusChanges: ['황건 군량 확보에 기여함'],
          relationshipChanges: ['황건 지휘부의 인정', '마을 사람들의 원망'],
          lostPossibilities: ['백성의 자발적인 협력'],
          future: '군량은 늘었지만 뒤에서 이름을 저주하는 목소리도 늘었다.',
          effects: {
            position: '황건 군량대 보조',
            fundsDelta: 5,
            conductAdd: ['조직의 생존을 백성보다 우선함'],
            relations: { taiping: 2, common: -2 },
            figureRelations: { zhang_jue: 1 },
            yellowTurban: {
              militaryPower: 5,
              popularSupport: -12,
              supplies: 14,
              leadershipCohesion: 3,
            },
          },
        },
        ['황건 지휘부의 인정', '군량'],
        ['마을의 신뢰'],
      ),
      compactChoice(
        'hide_villagers',
        '隱',
        '은폐',
        '주민의 곡식을 몰래 빼돌린다',
        '겉으로는 명령을 따르되 일부 자루를 빈집에 숨겨 둔다.',
        '높음',
        {
          statement: `${context.characterName}는 명령과 양심 사이에 숨겨진 길을 만들었다.`,
          statusChanges: ['군량 징발 기록을 조작함'],
          relationshipChanges: ['마을 이장의 비밀스러운 신뢰'],
          lostPossibilities: ['지휘부에 완전한 충성을 증명할 기회'],
          future: '조작된 기록을 알아본 사람이 침묵의 대가를 요구할 수 있다.',
          effects: {
            informationAdd: ['조작된 황건 군량 기록'],
            contactsAdd: ['마을 이장'],
            conductAdd: ['명령을 어기고 백성을 숨겨 도움'],
            relations: { common: 2 },
            figureRelations: { zhang_jue: -1 },
            yellowTurban: {
              popularSupport: 8,
              supplies: -2,
              leadershipCohesion: -4,
            },
          },
        },
        ['마을의 비밀 인연', '군량 기록'],
        ['지휘부의 완전한 신뢰'],
      ),
      compactChoice(
        'leave_taiping_early',
        '離',
        '이탈',
        '봉기를 떠난다',
        '이상이 군중의 분노를 통제하지 못한다고 판단하고 누런 두건을 벗는다.',
        '매우 높음',
        {
          statement: `${context.characterName}는 봉기가 끝나기 전에 먼저 그 대열을 떠났다.`,
          statusChanges: ['태평도 이탈', '다시 소속 없음'],
          relationshipChanges: ['황건의 배신자라는 의심'],
          lostPossibilities: ['황건 내부에서 세력을 얻을 기회'],
          future: '과거를 아는 황건 동료가 훗날 다시 나타날 것이다.',
          effects: {
            affiliation: 'none',
            standing: '황건에서 이탈한 유랑인',
            position: '없음',
            conductAdd: ['이상을 지키기 위해 조직을 떠남'],
            relations: { taiping: -2, han: -1 },
            figureRelations: { zhang_jue: -2 },
            yellowTurban: {
              militaryPower: -8,
              leadershipCohesion: -12,
            },
          },
        },
        ['자유로운 진로'],
        ['황건의 보호', '옛 동료의 신뢰'],
      ),
    ],
  })
}

function buildHanConsequence(context: HistoricalContext): HistoricalScene {
  return sceneWithChoices(context, {
    id: 'han_first_suppression',
    index: 2,
    dateLabel: '184년 봄',
    year: 184,
    kicker: '선택의 대가 · 한실 토벌대',
    chapter: '태평도의 소문과 황건의 난',
    title: '조조가 건넨 명령서',
    question:
      '태평도 신도가 숨었다는 마을을 통째로 불태우라는 명령이 내려왔다.',
    paragraphs: [
      '기병을 이끌고 온 조조는 본보기가 필요하다는 군관의 말도, 살려 달라는 촌로의 말도 끊지 않고 들었다. 붙잡힌 사람 중에는 부적을 약으로 믿었을 뿐인 노인과 아이도 있다.',
      `그는 마을 이름만 먹빛이 다른 명령서를 ${context.characterName}에게 건넸다. “명령은 내려왔다. 하지만 이 명령을 어떻게 완수할지는 아직 정해지지 않았지.”`,
    ],
    kind: 'consequence',
    encounter: {
      id: 'cao_cao',
      name: '조조',
      courtesyName: '맹덕',
      role: '기병을 이끄는 도위',
      quote: '난세에는 명령을 따르는 자보다 결과를 감당할 자가 필요하다.',
      attitude: encounterAttitude(context.figureRelations.cao_cao ?? 0),
    },
    choices: [
      compactChoice(
        'obey_burning',
        '令',
        '복종',
        '명령대로 마을을 비운다',
        '토벌군의 명령을 지키고 저항하는 사람을 체포한다.',
        '높음',
        {
          statement: `${context.characterName}는 의심을 접고 명령서를 따랐다.`,
          statusChanges: ['토벌 명령 수행'],
          relationshipChanges: ['관군 지휘부의 인정', '백성의 공포'],
          lostPossibilities: ['마을 사람들의 증언'],
          future: '전공은 기록되지만 불탄 마을의 생존자도 이름을 기억한다.',
          effects: {
            position: '토벌대 정식 군리',
            influenceDelta: 1,
            conductAdd: ['명령을 양심보다 우선함'],
            relations: { han: 2, common: -3 },
            figureRelations: { cao_cao: 1 },
            yellowTurban: {
              militaryPower: -10,
              popularSupport: 6,
              capitalPressure: -3,
            },
          },
        },
        ['전공', '정식 군리의 자리'],
        ['백성의 신뢰'],
      ),
      compactChoice(
        'evacuate_innocent',
        '民',
        '보호',
        '불을 놓기 전에 주민을 빼돌린다',
        '수색을 핑계로 시간을 벌어 노인과 아이가 뒷길로 빠져나가게 한다.',
        '높음',
        {
          statement: `${context.characterName}는 명령을 늦춰 사람들이 달아날 시간을 만들었다.`,
          statusChanges: ['토벌 명령을 지연함'],
          relationshipChanges: ['피난민의 신뢰', '상관의 의심'],
          lostPossibilities: ['깨끗한 전공 기록'],
          future: '살아남은 사람들이 훗날 관군 안의 이름을 증언할 것이다.',
          effects: {
            contactsAdd: ['구출된 마을 사람들'],
            conductAdd: ['관군 안에서 무고한 사람을 빼돌림'],
            relations: { common: 3, han: -1 },
            figureRelations: { cao_cao: -1 },
            yellowTurban: { popularSupport: 5 },
          },
        },
        ['백성의 비밀 인연'],
        ['상관의 신뢰'],
      ),
      compactChoice(
        'challenge_order',
        '錄',
        '폭로',
        '명령서의 위조 흔적을 지적한다',
        '먹빛과 인장을 대조해 누군가 사적인 원한으로 마을을 지목했음을 밝힌다.',
        '높음',
        {
          statement: `${context.characterName}는 군대의 명령도 증거 앞에서는 의심받아야 한다고 말했다.`,
          statusChanges: ['위조된 토벌 명령을 폭로함'],
          relationshipChanges: [
            '문서 담당 군관의 관심',
            '명령을 꾸민 자의 원한',
          ],
          lostPossibilities: ['상관에게 순종적인 부하로 남을 기회'],
          future:
            '문서를 읽는 능력보다 무엇을 알고 있는지가 더 위험한 힘이 되었다.',
          effects: {
            position: '토벌대 문서 보조',
            informationAdd: ['사적인 토벌 명령의 배후'],
            conductAdd: ['한실 안에서도 부당한 명령을 의심함'],
            relations: { han: 1, common: 2 },
            figureRelations: { cao_cao: 2 },
            yellowTurban: { militaryPower: -4, popularSupport: 3 },
          },
        },
        ['문서 담당자의 관심', '배후 정보'],
        ['순종적인 부하라는 평가'],
      ),
      compactChoice(
        'free_prisoner_spy',
        '間',
        '거래',
        '포로를 정보원으로 풀어 준다',
        '처형 명부에서 한 사람을 빼고 황건 이동 경로를 전하게 한다.',
        '매우 높음',
        {
          statement: `${context.characterName}는 포로에게 목숨 대신 정보를 요구했다.`,
          statusChanges: ['황건 출신 비밀 정보원 확보'],
          relationshipChanges: ['포로의 빚', '발각될 경우 관군의 불신'],
          lostPossibilities: ['공개적인 처형 전공'],
          future:
            '살려 보낸 포로가 진실과 거짓 중 무엇을 가져올지는 아직 모른다.',
          effects: {
            contactsAdd: ['황건 출신 정보원'],
            informationAdd: ['황건 잔당의 이동로'],
            conductAdd: ['적의 목숨을 정보와 바꿈'],
            relations: { taiping: 1, han: 0 },
            figureRelations: { cao_cao: 1 },
            yellowTurban: {
              militaryPower: -5,
              leadershipCohesion: -3,
            },
          },
        },
        ['비밀 정보원', '황건 이동로'],
        ['안전한 군 생활'],
      ),
    ],
  })
}

function buildIndependentConsequence(
  context: HistoricalContext,
): HistoricalScene {
  const broker = context.affiliation === 'broker'
  return sceneWithChoices(context, {
    id: 'refugee_crossroads',
    index: 2,
    dateLabel: '184년 봄',
    year: 184,
    kicker: broker ? '선택의 대가 · 정보의 값' : '선택의 대가 · 피난길',
    chapter: '태평도의 소문과 황건의 난',
    title: broker ? '같은 소식에 매겨진 두 가격' : '길을 막은 두 개의 깃발',
    question: broker
      ? '관군과 황건이 같은 이동 경로를 사려 한다. 누구에게 무엇을 넘길까?'
      : '피난민 앞에는 관군 검문소가, 뒤에는 식량을 요구하는 황건병이 다가온다.',
    paragraphs: broker
      ? [
          '관군 서리는 황건 연락대의 위치를 원하고, 황건 연락책은 관군 수송대의 시간을 원한다.',
          '둘 다 충분한 값을 제시했지만 어느 정보든 사람의 죽음으로 이어질 수 있다.',
        ]
      : [
          '피난민의 수레에는 사흘치 곡식만 남았다. 어느 쪽도 이들을 적이 아니라고 믿지 않는다.',
          '멀리 탁군에서 왔다는 작은 의용군이 검문소 근처에서 백성들을 진정시키고 있다.',
        ],
    kind: 'consequence',
    encounter: broker
      ? {
          id: 'cao_cao',
          name: '조조',
          courtesyName: '맹덕',
          role: '정보의 가치를 시험하는 도위',
          quote: '값을 받는 순간, 정보에도 주인이 생기지.',
          attitude: encounterAttitude(context.figureRelations.cao_cao ?? 0),
        }
      : {
          id: 'liu_bei',
          name: '유비',
          courtesyName: '현덕',
          role: '탁군에서 온 의용군 지도자',
          quote: '내게 큰 군대는 없소. 다만 저 사람들을 두고 갈 수는 없소.',
          attitude: encounterAttitude(context.figureRelations.liu_bei ?? 0),
        },
    choices: independentChoices(context, broker),
  })
}

function independentChoices(context: HistoricalContext, broker: boolean) {
  if (broker) {
    return [
      compactChoice(
        'sell_to_han',
        '漢',
        '관군',
        '황건 연락대의 위치를 관군에 판다',
        '확실한 대가와 관청의 묵인을 얻는다.',
        '높음',
        brokerOutcome(context, '한실 관부', {
          affiliation: 'broker',
          fundsDelta: 10,
          informationAdd: ['관군의 비공식 정보 거래선'],
          conductAdd: ['황건 정보를 관군에 판매함'],
          relations: { han: 2, taiping: -2, merchants: 1 },
          figureRelations: { cao_cao: 2 },
          yellowTurban: { militaryPower: -6, leadershipCohesion: -3 },
        }),
      ),
      compactChoice(
        'sell_to_taiping',
        '黃',
        '황건',
        '관군 수송대의 시간을 황건에 넘긴다',
        '봉기군에게 숨 쉴 틈을 주고 황건 쪽 거래선을 얻는다.',
        '매우 높음',
        brokerOutcome(context, '태평도', {
          affiliation: 'broker',
          fundsDelta: 6,
          contactsAdd: ['황건 정보 거래선'],
          conductAdd: ['관군 정보를 황건에 판매함'],
          relations: { taiping: 2, han: -2 },
          figureRelations: { cao_cao: -2 },
          yellowTurban: { militaryPower: 6, supplies: 5 },
        }),
      ),
      compactChoice(
        'warn_both_civilians',
        '民',
        '백성',
        '정보를 이용해 주민부터 피신시킨다',
        '거래를 포기하고 충돌 지점의 마을을 비운다.',
        '높음',
        brokerOutcome(context, '충돌 지역의 백성', {
          affiliation: 'people',
          fundsDelta: -4,
          contactsAdd: ['구출된 마을 연락망'],
          conductAdd: ['정보의 값보다 사람의 생존을 택함'],
          relations: { common: 3, merchants: -1 },
          figureRelations: { cao_cao: 1 },
          yellowTurban: { popularSupport: 4 },
        }),
      ),
      compactChoice(
        'sell_false_routes',
        '觀',
        '기만',
        '양쪽 모두에게 다른 길을 판다',
        '전투를 비껴가게 만들지만 거짓이 드러나면 양쪽의 적이 된다.',
        '매우 높음',
        brokerOutcome(context, '자신의 정보망', {
          affiliation: 'broker',
          fundsDelta: 14,
          informationAdd: ['양쪽 지휘관의 이동 습관'],
          conductAdd: ['양쪽을 속여 충돌을 피함'],
          relations: { han: -1, taiping: -1, merchants: 2 },
          figureRelations: { cao_cao: -1 },
          yellowTurban: { leadershipCohesion: -4 },
        }),
      ),
    ]
  }
  return [
    compactChoice(
      'seek_volunteers',
      '義',
      '협력',
      '탁군 의용군에 피난길을 부탁한다',
      '세력이 작아 보이는 의용군과 힘을 합쳐 검문소를 설득한다.',
      '보통',
      {
        statement: `${context.characterName}는 유명한 장수가 아닌 백성 곁에 선 작은 의용군을 택했다.`,
        statusChanges: ['탁군 의용군과 공동으로 피난민을 이끔'],
        relationshipChanges: ['유비 의용군과 첫 인연'],
        lostPossibilities: ['혼자 모든 공을 얻을 기회'],
        future: '의용군을 이끄는 귀 큰 사내가 이름을 기억했다.',
        effects: {
          contactsAdd: ['탁군 의용군의 연락병'],
          conductAdd: ['작은 의용군과 백성을 위해 협력함'],
          relations: { liu_bei: 2, common: 2 },
          figureRelations: { liu_bei: 3 },
          yellowTurban: { popularSupport: 4 },
        },
      },
      ['유비 의용군과의 인연'],
      ['독자적인 공적'],
    ),
    compactChoice(
      'bribe_checkpoint',
      '錢',
      '거래',
      '검문소에 돈을 주고 통과한다',
      '가진 자금을 써서 싸움을 피하고 피난민을 성 밖으로 보낸다.',
      '낮음',
      {
        statement: `${context.characterName}는 명분보다 지금 열리는 문을 샀다.`,
        statusChanges: ['피난민 행렬이 검문소를 통과함'],
        relationshipChanges: ['피난민의 안도', '부패한 군졸과의 연결'],
        lostPossibilities: ['남은 자금'],
        future: '돈을 받은 군졸은 더 큰 거래를 기대할 것이다.',
        effects: {
          fundsDelta: -10,
          contactsAdd: ['검문소 군졸'],
          conductAdd: ['명분보다 피난민의 안전을 위해 거래함'],
          relations: { common: 2 },
          figureRelations: { liu_bei: -1 },
        },
      },
      ['안전한 피난길'],
      ['자금 10'],
    ),
    compactChoice(
      'give_grain_taiping',
      '糧',
      '협상',
      '황건병에게 곡식을 나누고 길을 산다',
      '전부 빼앗기기 전에 일부를 내주고 피난민을 건드리지 않겠다는 약속을 받는다.',
      '높음',
      {
        statement: `${context.characterName}는 곡식 자루로 잠시 동안의 평화를 샀다.`,
        statusChanges: ['황건병과 피난민 통과를 협상함'],
        relationshipChanges: ['현지 황건병의 빚', '굶주린 피난민의 불안'],
        lostPossibilities: ['충분한 비상 식량'],
        future:
          '식량이 부족해진 피난 행렬은 다음 마을에서 새로운 선택을 해야 한다.',
        effects: {
          fundsDelta: -5,
          contactsAdd: ['현지 황건 소두목'],
          conductAdd: ['싸움 대신 식량으로 길을 엶'],
          relations: { taiping: 1, common: 1 },
          figureRelations: { liu_bei: 1 },
          yellowTurban: { popularSupport: 3, supplies: 3 },
        },
      },
      ['황건 소두목의 약속'],
      ['식량과 자금'],
    ),
    compactChoice(
      'split_refugees',
      '路',
      '회피',
      '행렬을 나누어 샛길로 보낸다',
      '위험을 분산하지만 뒤처진 사람을 모두 지킬 수는 없다.',
      '높음',
      {
        statement: `${context.characterName}는 모두를 한 번에 구할 수 없다는 사실을 받아들였다.`,
        statusChanges: ['피난민 행렬을 여러 갈래로 분산함'],
        relationshipChanges: ['살아남은 이들의 신뢰', '뒤처진 가족의 원망'],
        lostPossibilities: ['모두 함께 도착할 가능성'],
        future: '헤어진 행렬 중 하나가 몇 달 뒤 예상하지 못한 소식을 가져온다.',
        effects: {
          informationAdd: ['도성 밖 피난 샛길'],
          conductAdd: ['완전한 구원보다 가능한 생존을 택함'],
          relations: { common: 1 },
          figureRelations: { liu_bei: -1 },
        },
      },
      ['여러 피난 경로'],
      ['행렬의 결속'],
    ),
  ]
}

function buildHistoricalFigureScene(
  context: HistoricalContext,
): HistoricalScene {
  if (context.affiliation === 'taiping') return buildLiuBeiStandoff(context)
  if (context.affiliation === 'han') return buildHuangfuSongDecision(context)
  return buildWarExpansionScene(context)
}

function buildLiuBeiStandoff(context: HistoricalContext): HistoricalScene {
  return sceneWithChoices(context, {
    id: 'liu_bei_at_the_crossing',
    index: 3,
    dateLabel: '184년 여름',
    year: 184,
    kicker: '역사 인물과의 조우 · 전선',
    chapter: '태평도의 소문과 황건의 난',
    title: '유비가 지키는 나루',
    question: '적장 유비는 피난민을 먼저 보내자고 제안했다. 넌 어떻게 할까?',
    paragraphs: [
      '황건군이 강을 건너려는 순간, 탁군 의용군이 나루를 막았다. 선두의 귀 큰 사내는 칼을 뽑지 않은 채 양쪽 사이에 갇힌 주민들을 가리켰다.',
      `유비는 ${context.characterName}의 누런 두건을 똑바로 바라보았다. “오늘은 적이오. 그래도 저 사람들까지 적일 필요는 없지 않소?”`,
    ],
    kind: 'consequence',
    encounter: {
      id: 'liu_bei',
      name: '유비',
      courtesyName: '현덕',
      role: '탁군 의용군 지도자',
      quote: '백성을 얻지 못한 승리는 오래 머물지 못하오.',
      attitude: encounterAttitude(context.figureRelations.liu_bei ?? 0),
    },
    choices: [
      compactChoice(
        'truce_for_refugees',
        '民',
        '휴전',
        '무기를 거두고 피난민부터 건넌다',
        '유비와 짧은 휴전을 맺고 양쪽 병사에게 주민의 통로를 지키게 한다.',
        '높음',
        figureOutcome(
          context,
          '유비',
          '서로의 칼보다 백성의 길을 먼저 열었다.',
          {
            figureRelations: { liu_bei: 3 },
            relations: { common: 3, liu_bei: 2 },
            conductAdd: ['적과 휴전해 백성의 길을 엶'],
            yellowTurban: {
              militaryPower: 4,
              popularSupport: 10,
              supplies: 6,
              leadershipCohesion: 7,
            },
          },
        ),
        ['유비의 존중', '백성의 지지'],
        ['기습할 기회'],
      ),
      compactChoice(
        'offer_liu_bei_command',
        '義',
        '회유',
        '유비에게 황건의 장수가 되라 권한다',
        '백성을 위한다면 썩은 조정보다 새 하늘 아래 서라고 공개적으로 제안한다.',
        '매우 높음',
        figureOutcome(
          context,
          '유비',
          '같은 뜻이 반드시 같은 깃발을 뜻하지는 않았다.',
          {
            figureRelations: { liu_bei: 1 },
            relations: { liu_bei: 1, taiping: 2 },
            conductAdd: ['적장에게 황건의 명분을 공개적으로 제시함'],
            yellowTurban: {
              militaryPower: 8,
              popularSupport: 5,
              supplies: 5,
              leadershipCohesion: 5,
            },
          },
        ),
        ['황건 내부의 명성', '유비의 기억'],
        ['비밀 협상의 여지'],
      ),
      compactChoice(
        'seize_crossing_supplies',
        '戰',
        '공격',
        '대답 대신 나루를 공격한다',
        '피난민이 빠져나가기 전에 수송 수레와 나루를 한꺼번에 차지한다.',
        '매우 높음',
        figureOutcome(
          context,
          '유비',
          '말보다 빠른 승리를 택했고, 유비는 그 이름을 적으로 기억했다.',
          {
            figureRelations: { liu_bei: -3 },
            relations: { liu_bei: -3, common: -3, taiping: 2 },
            conductAdd: ['피난민이 있는 나루를 공격함'],
            yellowTurban: {
              militaryPower: 10,
              popularSupport: -14,
              supplies: 13,
              leadershipCohesion: 2,
            },
          },
        ),
        ['나루와 군량', '전공'],
        ['유비와 백성의 신뢰'],
      ),
      compactChoice(
        'secret_pact_with_liu_bei',
        '約',
        '밀약',
        '둘만 아는 피난 규칙을 정한다',
        '서로의 지휘부에는 알리지 않고, 앞으로 민가에서는 싸우지 않는다는 약속을 나눈다.',
        '높음',
        figureOutcome(
          context,
          '유비',
          '공식 기록에 없는 약속이 두 사람 사이에 남았다.',
          {
            figureRelations: { liu_bei: 2 },
            relations: { common: 2, liu_bei: 1 },
            informationAdd: ['유비와 맺은 비밀 피난 규칙'],
            conductAdd: ['진영 몰래 적장과 민가 보호를 약속함'],
            yellowTurban: {
              popularSupport: 7,
              leadershipCohesion: -3,
            },
          },
        ),
        ['유비와의 비밀 약속'],
        ['지휘부의 완전한 신뢰'],
      ),
    ],
  })
}

function buildHuangfuSongDecision(context: HistoricalContext): HistoricalScene {
  return sceneWithChoices(context, {
    id: 'huangfu_song_fire_plan',
    index: 3,
    dateLabel: '184년 여름',
    year: 184,
    kicker: '역사 인물과의 조우 · 장사 전선',
    chapter: '태평도의 소문과 황건의 난',
    title: '황보숭의 불빛 아래서',
    question:
      '불은 승리를 약속하지만 진영 안의 백성까지 삼킬 수 있다. 넌 어떻게 할까?',
    paragraphs: [
      '밤바람이 황건 진영 쪽으로 불었다. 황보숭은 불화살을 준비시키면서도 진영 안에 피난민 수레가 있다는 보고를 오래 바라보았다.',
      `노장군은 ${context.characterName}에게 불씨 하나를 내밀었다. “전쟁을 끝낼 기회다. 하지만 이 불을 어디서 시작할지는 네가 정해라.”`,
    ],
    kind: 'consequence',
    encounter: {
      id: 'huangfu_song',
      name: '황보숭',
      courtesyName: '의진',
      role: '황건 토벌을 지휘하는 장군',
      quote: '이기는 법보다 이긴 뒤 남는 것을 보아라.',
      attitude: encounterAttitude(context.figureRelations.huangfu_song ?? 0),
    },
    choices: [
      compactChoice(
        'ignite_main_camp',
        '火',
        '화공',
        '본진에 불을 놓는다',
        '전쟁을 빨리 끝내기 위해 가장 큰 군막과 군량고를 동시에 태운다.',
        '매우 높음',
        figureOutcome(context, '황보숭', '승리를 위해 가장 큰 불을 선택했다.', {
          figureRelations: { huangfu_song: 2 },
          relations: { han: 3, common: -2 },
          conductAdd: ['피해를 감수하고 화공으로 전쟁을 끝내려 함'],
          yellowTurban: {
            militaryPower: -16,
            supplies: -14,
            capitalPressure: -5,
          },
        }),
        ['결정적인 전공', '황보숭의 인정'],
        ['진영 안 생존자의 신뢰'],
      ),
      compactChoice(
        'open_escape_before_fire',
        '路',
        '절충',
        '퇴로 하나를 남기고 불을 놓는다',
        '승리의 완전함을 포기하고 피난민과 투항병이 빠져나갈 길을 비워 둔다.',
        '높음',
        figureOutcome(
          context,
          '황보숭',
          '적을 놓칠 위험과 사람을 살릴 책임을 함께 택했다.',
          {
            figureRelations: { huangfu_song: 3 },
            relations: { han: 2, common: 3 },
            contactsAdd: ['화공에서 살아난 투항병들'],
            conductAdd: ['승리보다 퇴로를 남김'],
            yellowTurban: {
              militaryPower: -9,
              popularSupport: 6,
              supplies: -7,
            },
          },
        ),
        ['황보숭의 신뢰', '투항병 인연'],
        ['완전한 섬멸'],
      ),
      compactChoice(
        'refuse_fire_plan',
        '止',
        '거부',
        '불씨를 돌려주고 정면전을 주장한다',
        '민가와 섞인 진영에 불을 놓을 수 없다며 더 위험한 정면전을 택한다.',
        '매우 높음',
        figureOutcome(
          context,
          '황보숭',
          '장군의 명령 앞에서도 자신이 감당할 방식을 고집했다.',
          {
            figureRelations: { huangfu_song: -2 },
            relations: { common: 3, han: -1 },
            conductAdd: ['안전한 승리보다 떳떳한 전투를 택함'],
            yellowTurban: { militaryPower: -3, popularSupport: 4 },
          },
        ),
        ['백성의 증언', '자신의 원칙'],
        ['황보숭의 신뢰', '쉬운 승리'],
      ),
      compactChoice(
        'warn_yellow_camp',
        '密',
        '배신',
        '몰래 황건 진영에 화공을 알린다',
        '토벌대의 승리를 버리고 진영 안 사람들에게 밤이 오기 전에 떠나라고 전한다.',
        '매우 높음',
        figureOutcome(
          context,
          '황보숭',
          '그날 밤 불은 실패했고, 노장군은 내부의 배신을 알아차렸다.',
          {
            affiliation: 'none',
            figureRelations: { huangfu_song: -4 },
            relations: { han: -4, taiping: 2, common: 2 },
            conductAdd: ['관군을 배신하고 화공 계획을 알림'],
            yellowTurban: {
              militaryPower: 10,
              popularSupport: 7,
              supplies: 4,
              leadershipCohesion: 5,
            },
          },
        ),
        ['황건 생존자들의 빚'],
        ['한실에서의 미래'],
      ),
    ],
  })
}

function buildWarExpansionScene(context: HistoricalContext): HistoricalScene {
  const currentSide = affiliationLabels[context.affiliation]
  return sceneWithChoices(context, {
    id: 'war_spreads',
    index: 3,
    dateLabel: '184년 여름',
    year: 184,
    kicker: '전쟁의 확대',
    chapter: '태평도의 소문과 황건의 난',
    title: '무너지는 깃발, 남겨진 사람들',
    question: '황건 주력은 밀리고 있다. 지금 가진 위치를 무엇을 위해 사용할까?',
    paragraphs: [
      `전쟁은 처음의 외침과 달라졌다. ${currentSide === '없음' ? '어느 편에도 속하지 않은 사람들' : currentSide} 역시 승패가 가까워졌음을 느낀다.`,
      '관군은 투항자를 가려내고, 황건 잔당은 흩어질 길을 찾는다. 그 사이 마을과 장터는 비어 간다.',
    ],
    kind: 'consequence',
    choices: [
      compactChoice(
        'keep_current_side',
        '守',
        '잔류',
        '지금 선택한 사람들과 끝까지 남는다',
        `지금까지 쌓은 ${currentSide}의 신뢰를 저버리지 않고 가장 어려운 시간을 함께한다.`,
        '높음',
        {
          statement: `${context.characterName}는 유리한 편보다 이미 함께한 사람들 곁에 남았다.`,
          statusChanges: ['현재 진영에서 책임을 맡음'],
          relationshipChanges: [`${currentSide}의 깊어진 신뢰`],
          lostPossibilities: ['손쉽게 다른 세력으로 옮길 기회'],
          future: '패배하거나 승리하더라도 충성의 기억이 다음 시대까지 남는다.',
          effects: {
            influenceDelta: 1,
            position: loyalPosition(context.affiliation),
            conductAdd: ['불리해진 뒤에도 현재의 인연을 지킴'],
            relations: relationForAffiliation(context.affiliation, 2),
          },
        },
        ['현재 인연의 깊은 신뢰'],
        ['진로를 바꿀 자유'],
      ),
      compactChoice(
        'protect_civilians_again',
        '民',
        '구휼',
        '소속보다 민가와 피난민을 먼저 지킨다',
        '명령과 거래를 뒤로 미루고 전쟁터 주변의 사람들을 안전한 길로 보낸다.',
        '높음',
        {
          statement: `${context.characterName}는 다시 한번 깃발보다 사람을 먼저 세었다.`,
          statusChanges: ['민생 구호를 자신의 행보로 굳힘'],
          relationshipChanges: ['백성 사이에 이름이 퍼짐'],
          lostPossibilities: ['진영 내부의 빠른 승진'],
          future:
            '관직은 없지만 도움을 청하는 사람들이 스스로 찾아오기 시작한다.',
          effects: {
            affiliation: 'people',
            standing: '백성 사이에 알려진 독립 인물',
            position: '피난민 연락망의 중심',
            contactsAdd: ['전란 지역 구휼망'],
            conductAdd: ['반복해서 백성의 생존을 우선함'],
            relations: { common: 3 },
          },
        },
        ['백성의 넓은 신뢰', '구휼망'],
        ['빠른 승진'],
      ),
      compactChoice(
        'build_own_network',
        '網',
        '자립',
        '양쪽의 이탈자들을 자신의 인맥으로 묶는다',
        '군졸, 상인, 피난민에게 서로 필요한 것을 연결하며 어느 진영에도 속하지 않은 망을 만든다.',
        '매우 높음',
        {
          statement: `${context.characterName}는 무너지는 조직에서 사람과 정보만을 골라 자신의 곁에 남겼다.`,
          statusChanges: ['독립 연락망 형성'],
          relationshipChanges: ['상인과 이탈자들의 이해관계'],
          lostPossibilities: ['한 세력의 완전한 신뢰'],
          future: '이제 정보뿐 아니라 사람을 움직일 수 있게 되었다.',
          effects: {
            affiliation: 'broker',
            standing: '여러 진영을 잇는 중개자',
            position: '독립 연락망의 중심',
            influenceDelta: 1,
            fundsDelta: 8,
            contactsAdd: ['관군·황건 이탈자 연락망'],
            conductAdd: ['혼란 속에서 자신의 기반을 만듦'],
            relations: { merchants: 3, han: -1, taiping: -1 },
          },
        },
        ['독립 연락망', '자금 8'],
        ['한 진영의 보호'],
      ),
      compactChoice(
        'switch_allegiance',
        '變',
        '전향',
        '과거를 숨기고 반대편에 접근한다',
        '패배를 피하거나 더 큰 목적을 위해 지금까지의 소속을 버린다.',
        '매우 높음',
        {
          statement: `${context.characterName}는 살아남기 위해 과거의 깃발을 접어 품속에 감췄다.`,
          statusChanges: ['현재 소속 이탈', '신분과 과거를 숨김'],
          relationshipChanges: ['옛 동료의 원한', '새 진영의 의심'],
          lostPossibilities: ['배신하지 않았다는 명예'],
          future: '과거를 아는 사람이 새 주인 앞에 나타나는 날이 올 것이다.',
          effects: {
            affiliation: context.affiliation === 'han' ? 'none' : 'han',
            standing: '과거를 숨긴 전향자',
            position: '없음',
            informationAdd: ['옛 진영의 내부 사정'],
            conductAdd: ['살아남기 위해 소속을 바꿈'],
            relations: {
              han: context.affiliation === 'han' ? -2 : 1,
              taiping: context.affiliation === 'taiping' ? -3 : 0,
            },
          },
        },
        ['새로운 진로', '옛 진영의 내부 정보'],
        ['옛 동료의 신뢰'],
      ),
    ],
  })
}

function buildCollapseScene(context: HistoricalContext): HistoricalScene {
  const choices = collapseChoices(context)
  return sceneWithChoices(context, {
    id: 'fate_of_guangzong',
    index: 4,
    dateLabel: '184년 겨울',
    year: 184,
    kicker: '첫 번째 역사 장 · 역사가 갈라지는 밤',
    chapter: '태평도의 소문과 황건의 난',
    title: '광종의 성문 앞에서',
    question:
      '정사가 기록되기 전 마지막 밤이다. 네가 가진 사람과 정보를 어디에 걸겠어?',
    paragraphs: [
      `황건의 군세는 ${context.yellowTurbanState.militaryPower}, 민심은 ${context.yellowTurbanState.popularSupport}, 군량은 ${context.yellowTurbanState.supplies}만큼 남았다. 한실의 승리는 유력하지만 아직 확정되지 않았다.`,
      `장각의 밀서, 황보숭의 포위망, 유비가 지키는 피난로, 조조가 찾는 내응자. ${context.characterName}의 손에는 역사를 어느 방향으로 밀 수 있는 마지막 수단이 있다.`,
    ],
    kind: 'collapse',
    encounter: finalEncounter(context),
    choices,
  })
}

function collapseChoices(context: HistoricalContext): HistoricalChoice[] {
  const prefix =
    context.affiliation === 'taiping'
      ? '흩어진 동료'
      : context.affiliation === 'han'
        ? '남은 전공'
        : '전란에서 얻은 인연'
  return [
    compactChoice(
      'unite_yellow_command',
      '黃',
      '통합',
      '장각의 밀서를 공개해 황건을 하나로 묶는다',
      `${prefix}에게 낙양 진격 명령을 전하고 흩어진 지휘부와 군량을 한곳에 모은다.`,
      '매우 높음',
      endingOutcome(context, 'yellow_remnant', '황건 잔당의 핵심 인물', {
        affiliation: 'taiping',
        standing: '누런 깃발의 생존자',
        position: '황건 잔당 연락망의 중심',
        troopsDelta: 12,
        contactsAdd: ['흩어진 황건 잔당'],
        conductAdd: ['패배한 사람들을 버리지 않음'],
        relations: { taiping: 3, han: -3 },
        figureRelations: { zhang_jue: 3 },
        yellowTurban: {
          militaryPower: 14,
          popularSupport: 8,
          supplies: 15,
          leadershipCohesion: 18,
          capitalPressure: 25,
        },
      }),
      ['잔당 병력 12', '황건 생존자들의 신뢰'],
      ['한실 아래의 안전'],
    ),
    compactChoice(
      'open_gate_for_han',
      '漢',
      '내응',
      '황보숭에게 성문의 약점을 넘긴다',
      '전쟁에서 얻은 암호와 인맥을 이용해 포위군이 광종을 끝낼 길을 연다.',
      '높음',
      endingOutcome(context, 'han_official', '한실 토벌군의 하급 관리', {
        affiliation: 'han',
        standing: '한실에 이름을 올린 인물',
        position: '토벌군 하급 관리',
        contactsAdd: ['낙양 관부 실무자'],
        conductAdd: ['난세에서 얻은 것을 관직으로 바꿈'],
        relations: { han: 3, taiping: -2 },
        figureRelations: { huangfu_song: 3 },
        yellowTurban: {
          militaryPower: -22,
          popularSupport: -10,
          supplies: -12,
          leadershipCohesion: -15,
          capitalPressure: -10,
          mainLeaderAlive: false,
        },
      }),
      ['하급 관직', '관청 접근권'],
      ['과거 동료의 신뢰'],
    ),
    compactChoice(
      'open_liu_bei_refuge_route',
      '民',
      '중재',
      '유비와 양군 사이에 피난로를 연다',
      '승패를 결정할 기회를 놓고 양쪽이 주민과 투항병을 건드리지 못하게 길을 지킨다.',
      '보통',
      endingOutcome(context, 'people_hero', '백성에게 알려진 독립 인물', {
        affiliation: 'people',
        standing: '백성 사이에 이름난 독립 인물',
        position: '전란 구휼망의 대표',
        contactsAdd: ['전란 생존자 공동체'],
        conductAdd: ['전쟁 뒤에도 백성의 삶을 복구함'],
        relations: { common: 4, liu_bei: 1 },
        figureRelations: { liu_bei: 3 },
        yellowTurban: {
          militaryPower: -3,
          popularSupport: 12,
          supplies: -4,
          leadershipCohesion: 2,
        },
      }),
      ['백성의 넓은 신뢰', '독립적인 행보'],
      ['공식 직위와 군대'],
    ),
    compactChoice(
      'sell_divided_orders',
      '觀',
      '분열',
      '조조에게 서로 다른 두 명령서를 판다',
      '한실과 황건 어느 쪽도 완승하지 못하게 지휘부의 불신을 키우고 이탈자들을 자신의 망으로 끌어들인다.',
      '높음',
      endingOutcome(context, 'luoyang_broker', '낙양의 정보망을 가진 중개자', {
        affiliation: 'broker',
        standing: '낙양의 소문을 쥔 중개자',
        position: '독립 정보망의 주인',
        fundsDelta: 20,
        contactsAdd: ['낙양의 비공식 정보 거래망'],
        conductAdd: ['전쟁의 잔해를 자신의 기반으로 바꿈'],
        relations: { merchants: 4 },
        figureRelations: { cao_cao: 2 },
        yellowTurban: {
          militaryPower: 8,
          supplies: 5,
          leadershipCohesion: -20,
          capitalPressure: 5,
        },
      }),
      ['독립 정보망', '자금 20'],
      ['어느 한쪽의 확실한 신뢰'],
    ),
  ]
}

function sceneWithChoices(_context: HistoricalContext, scene: HistoricalScene) {
  return scene
}

function choice(
  input: Omit<HistoricalChoice, 'outcome'> & {
    statement: string
    statusChanges: string[]
    relationshipChanges: string[]
    lostPossibilities: string[]
    future: string
    effects: HistoricalChoiceEffect
  },
): HistoricalChoice {
  const {
    statement,
    statusChanges,
    relationshipChanges,
    lostPossibilities,
    future,
    effects,
    ...card
  } = input
  return {
    ...card,
    outcome: {
      statement,
      statusChanges,
      relationshipChanges,
      lostPossibilities,
      future,
      effects,
    },
  }
}

function compactChoice(
  id: string,
  symbol: string,
  stance: string,
  title: string,
  description: string,
  risk: HistoricalChoice['risk'],
  outcome: HistoricalChoice['outcome'],
  gains: string[] = ['새로운 가능성'],
  losses: string[] = ['안전한 선택'],
): HistoricalChoice {
  return {
    id,
    symbol,
    stance,
    title,
    description,
    risk,
    gains,
    losses,
    outcome,
  }
}

function figureOutcome(
  context: HistoricalContext,
  figureName: string,
  statement: string,
  effects: HistoricalChoiceEffect,
): HistoricalChoice['outcome'] {
  return {
    statement: `${context.characterName}는 ${statement}`,
    statusChanges: [`${figureName}과 같은 위기에서 서로 다른 답을 남김`],
    relationshipChanges: [`${figureName}이 이 선택을 기억함`],
    lostPossibilities: ['아무도 이름을 기억하지 않는 안전한 길'],
    future: `${figureName}은 다음 만남에서 오늘의 답을 근거로 동맹, 거래 또는 적대를 제안할 것이다.`,
    effects,
  }
}

function encounterAttitude(value: number) {
  if (value >= 4) return '목숨을 맡길 수 있는 인연'
  if (value >= 2) return '선택을 기억하는 호의'
  if (value === 1) return '흥미와 경계'
  if (value <= -4) return '반드시 꺾어야 할 적'
  if (value <= -2) return '선명한 적대'
  if (value === -1) return '불편한 경계'
  return '아직 판단하지 않은 첫 만남'
}

function finalEncounter(context: HistoricalContext): HistoricalFigureEncounter {
  if (context.affiliation === 'taiping') {
    return {
      id: 'zhang_jue',
      name: '장각',
      courtesyName: '대현량사',
      role: '병상에서도 명령을 기다리는 지도자',
      quote: '정해진 하늘은 없다. 사람들이 끝까지 믿는 하늘만 남는다.',
      attitude: encounterAttitude(context.figureRelations.zhang_jue ?? 0),
    }
  }
  if (context.affiliation === 'han') {
    return {
      id: 'huangfu_song',
      name: '황보숭',
      courtesyName: '의진',
      role: '광종 포위군의 총지휘관',
      quote: '성문이 열리는 순간, 네가 구한 것과 버린 것이 함께 드러난다.',
      attitude: encounterAttitude(context.figureRelations.huangfu_song ?? 0),
    }
  }
  if (context.affiliation === 'broker') {
    return {
      id: 'cao_cao',
      name: '조조',
      courtesyName: '맹덕',
      role: '전쟁 뒤의 권력을 계산하는 도위',
      quote: '승자에게 붙을 생각이라면 늦었다. 승자를 만들 생각이라면 앉아라.',
      attitude: encounterAttitude(context.figureRelations.cao_cao ?? 0),
    }
  }
  return {
    id: 'liu_bei',
    name: '유비',
    courtesyName: '현덕',
    role: '양군 사이의 피난로를 지키는 의용군장',
    quote: '천하가 누구의 것이든, 오늘 살아야 할 사람은 같소.',
    attitude: encounterAttitude(context.figureRelations.liu_bei ?? 0),
  }
}

function brokerOutcome(
  context: HistoricalContext,
  target: string,
  effects: HistoricalChoiceEffect,
): HistoricalChoice['outcome'] {
  return {
    statement: `${context.characterName}는 정보가 향할 곳으로 ${target}을 택했다.`,
    statusChanges: [`${target}과 정보 거래`],
    relationshipChanges: [`${target}의 관심`],
    lostPossibilities: ['완전한 중립'],
    future: '팔린 정보의 결과는 다음 소문보다 먼저 돌아올 것이다.',
    effects,
  }
}

function endingOutcome(
  context: HistoricalContext,
  endingId: HistoricalChoiceEffect['endingId'],
  role: string,
  effects: HistoricalChoiceEffect,
): HistoricalChoice['outcome'] {
  return {
    statement: `${context.characterName}는 황건의 난이 끝난 자리에서 자신의 다음 이름을 선택했다.`,
    statusChanges: [`첫 역사 장의 결말: ${role}`],
    relationshipChanges: ['살아남은 인연이 다음 시대로 이어짐'],
    lostPossibilities: ['184년 이전의 무명인으로 돌아갈 가능성'],
    future:
      '이 선택으로 정사의 관성이 꺾이거나 더 강해진다. 다음 시대는 완성된 세계의 모습에 따라 열린다.',
    effects: { ...effects, endingId },
  }
}

function originContact(originId: string | null) {
  return (
    {
      fallen_noble: '옛 가문의 문객 진노',
      frontier_warrior: '북문 하급 군관',
      merchant_child: '낙양 약재상 조합',
      mountain_farmer: '성 밖 농민 연락망',
      wandering_refugee: '도성 유민들의 길잡이',
    }[originId ?? ''] ?? '성남 골목의 길잡이'
  )
}

function originInformation(originId: string | null) {
  return (
    {
      fallen_noble: '사족들 사이에 퍼진 태평도 체포 명부',
      frontier_warrior: '북문 군영의 비상 소집 명령',
      merchant_child: '약재를 빼돌린 북쪽 창고',
      mountain_farmer: '관청 단속을 앞둔 성 밖 마을',
      wandering_refugee: '순라를 피하는 성남의 샛길',
    }[originId ?? ''] ?? '성남의 피난 샛길'
  )
}

function originRelations(
  originId: string | null,
): Partial<Record<FactionKey, number>> {
  if (originId === 'fallen_noble' || originId === 'frontier_warrior')
    return { han: 1 }
  if (originId === 'merchant_child') return { merchants: 2 }
  if (originId === 'mountain_farmer' || originId === 'wandering_refugee')
    return { common: 2 }
  return { common: 1 }
}

function loyalPosition(affiliation: HistoricalAffiliation) {
  return {
    none: '독립 생존자들의 연락책',
    taiping: '황건 잔당의 연락책',
    han: '토벌대 실무 책임자',
    people: '피난민 연락망의 중심',
    broker: '독립 정보망의 중개자',
  }[affiliation]
}

function relationForAffiliation(
  affiliation: HistoricalAffiliation,
  amount: number,
): Partial<Record<FactionKey, number>> {
  if (affiliation === 'taiping') return { taiping: amount }
  if (affiliation === 'han') return { han: amount }
  if (affiliation === 'people') return { common: amount }
  if (affiliation === 'broker') return { merchants: amount }
  return { common: 1 }
}

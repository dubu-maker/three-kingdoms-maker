import type { CityId } from '@/features/character-creation/model/character-generation'
import type { CharacterStats } from '@/features/character-creation/model/character-creation'

export type LocationId =
  | 'home'
  | 'market'
  | 'academy'
  | 'training_ground'
  | 'government_office'
  | 'inn'
  | 'common_quarter'
  | 'shrine'
  | 'outskirts'

export type AptitudeKey =
  'martial' | 'intellect' | 'leadership' | 'empathy' | 'commerce' | 'survival'

export type MonthPhase = 'early' | 'middle' | 'late'
export type OutcomeTier =
  'great_success' | 'success' | 'partial_success' | 'failure'

export type CoreStatKey = 'martial' | 'intelligence' | 'leadership' | 'charisma'

export type MonthlyEffects = {
  stats?: Partial<CharacterStats>
  aptitudes?: Partial<Record<AptitudeKey, number>>
  flags?: string[]
  clues?: string[]
  relationships?: Record<string, number>
  reputations?: Record<string, number>
}

export type EventOutcome = {
  narrative: string
  summary: string
  changeLabels: string[]
  effects: MonthlyEffects
}

export type EventChoice = {
  id: string
  label: string
  quote?: string
  description: string
  check?: {
    stat: CoreStatKey
    difficulty: number
    risk: '보통' | '위험'
  }
  success: EventOutcome
  failure?: EventOutcome
}

export type MonthlyEvent = {
  id: string
  rootEventId?: string
  rootEventTitle?: string
  phase?: MonthPhase
  locationId: LocationId
  symbol: string
  title: string
  kicker: string
  intro: string[]
  choices: EventChoice[]
}

export type EventContext = {
  cityId: CityId
  generationSeed: number
  elapsedMonths: number
  stats: CharacterStats
  completedEventIds: string[]
}

export type ResolvedMonthlyOutcome = EventOutcome & {
  rootEventId: string
  rootEventTitle: string
  sceneId: string
  phase: MonthPhase
  outcomeTier: OutcomeTier
  locationId: LocationId
  locationName: string
  eventTitle: string
  choiceId: string
  choiceLabel: string
  success: boolean
}

export type PhaseRecordSnapshot = {
  phase: MonthPhase
  choiceId: string
  outcomeTier: OutcomeTier
}

type LocationDefinition = {
  id: LocationId
  symbol: string
  names: Record<CityId, string>
  description: string
  focus: string[]
  risk: '안전' | '보통' | '주의' | '위험'
  routine: EventOutcome
}

export const monthlyLocations: LocationDefinition[] = [
  {
    id: 'home',
    symbol: '家',
    names: cityNames('거처'),
    description: '몸과 마음을 추스르고 찾아오는 사람을 맞는다.',
    focus: ['휴식', '관계'],
    risk: '안전',
    routine: outcome(
      '문을 닫자 바깥의 소음이 멀어졌다. 오래 쉬지는 못했지만 흐트러진 마음을 가다듬기에는 충분했다.',
      '하루 동안 거처에서 쉬며 기력을 되찾았다.',
      ['체력 +4', '스트레스 -3'],
      { stats: { health: 4, stress: -3 }, aptitudes: { survival: 1 } },
    ),
  },
  {
    id: 'market',
    symbol: '市',
    names: {
      changan: '장안 서시',
      luoyang: '낙양 서시',
      julu: '거록 장터',
      yingchuan: '영천 장시',
      wancheng: '완성 상가',
      chengdu: '성도 비단시장',
    },
    description: '물건과 소문, 온갖 사정이 한데 뒤섞이는 곳.',
    focus: ['인망', '상업'],
    risk: '보통',
    routine: outcome(
      '값을 흥정하고 사람들의 말을 듣는 동안, 물건보다 사람의 마음이 먼저 움직인다는 사실을 배웠다.',
      '시장에서 사람과 물건의 흐름을 살폈다.',
      ['인망 +1', '금전 +3'],
      { stats: { charisma: 1, gold: 3 }, aptitudes: { commerce: 1 } },
    ),
  },
  {
    id: 'academy',
    symbol: '學',
    names: {
      changan: '미앙궁 밖 서책방',
      luoyang: '서책방 거리',
      julu: '향촌 서당',
      yingchuan: '영천 서원',
      wancheng: '문서 상점',
      chengdu: '익주 학당',
    },
    description: '서책과 논쟁 속에서 세상을 읽는 법을 익힌다.',
    focus: ['지략', '기억'],
    risk: '안전',
    routine: outcome(
      '해가 기울 때까지 글을 읽었다. 당장 답을 얻지는 못했지만 질문은 전보다 선명해졌다.',
      '서책을 읽고 오래 생각했다.',
      ['지략 +1', '스트레스 +1'],
      { stats: { intelligence: 1, stress: 1 }, aptitudes: { intellect: 1 } },
    ),
  },
  {
    id: 'training_ground',
    symbol: '武',
    names: {
      changan: '서량군 연무장',
      luoyang: '북문 연무장',
      julu: '향병 훈련장',
      yingchuan: '토벌군 주둔지',
      wancheng: '성벽 군영',
      chengdu: '익주 군영',
    },
    description: '몸을 단련하고 여러 사람이 움직이는 법을 배운다.',
    focus: ['무력', '통솔'],
    risk: '주의',
    routine: outcome(
      '수없이 같은 동작을 되풀이하자 처음에는 보이지 않던 빈틈이 조금씩 눈에 들어왔다.',
      '연무장에서 몸과 호흡을 단련했다.',
      ['무력 +1', '체력 -3', '스트레스 +2'],
      {
        stats: { martial: 1, health: -3, stress: 2 },
        aptitudes: { martial: 1 },
      },
    ),
  },
  {
    id: 'government_office',
    symbol: '官',
    names: {
      changan: '경조윤 관청',
      luoyang: '낙양현 관청',
      julu: '거록현 관아',
      yingchuan: '영천군 관청',
      wancheng: '남양군 관청',
      chengdu: '익주목 관청',
    },
    description: '문서와 법, 권력의 질서가 사람의 삶을 결정한다.',
    focus: ['지략', '행정'],
    risk: '주의',
    routine: outcome(
      '오가는 문서와 하급 관리들의 대화를 살피며 관청이 움직이는 순서를 익혔다.',
      '관청에서 행정의 흐름을 관찰했다.',
      ['지략 +1', '관청 평판 +1'],
      {
        stats: { intelligence: 1 },
        aptitudes: { leadership: 1 },
        reputations: { government: 1 },
      },
    ),
  },
  {
    id: 'inn',
    symbol: '酒',
    names: {
      changan: '서시의 주루',
      luoyang: '금시루 객잔',
      julu: '들꽃 주막',
      yingchuan: '선비 객사',
      wancheng: '남북 객잔',
      chengdu: '청죽 찻집',
    },
    description: '여행자들이 흘린 소문과 새로운 인연이 머문다.',
    focus: ['인망', '소문'],
    risk: '보통',
    routine: outcome(
      '낯선 이들의 이야기를 오래 듣다 보니 진실보다 사람들이 믿고 싶은 것이 무엇인지 알 것 같았다.',
      '객잔에서 먼 곳의 소문을 모았다.',
      ['인망 +1', '금전 -2', '스트레스 -1'],
      {
        stats: { charisma: 1, gold: -2, stress: -1 },
        aptitudes: { empathy: 1 },
      },
    ),
  },
  {
    id: 'common_quarter',
    symbol: '民',
    names: {
      changan: '장안 피난민 거리',
      luoyang: '성남 서민가',
      julu: '태평도 마을',
      yingchuan: '피난민 거리',
      wancheng: '장인 골목',
      chengdu: '관개 농촌',
    },
    description: '기록되지 않는 사람들의 생활과 어려움을 마주한다.',
    focus: ['공감', '생존'],
    risk: '주의',
    routine: outcome(
      '작은 심부름을 거들며 사람들의 사정을 들었다. 세상의 형편은 높은 곳에서 보는 것과 달랐다.',
      '서민들의 일손을 돕고 이야기를 들었다.',
      ['인망 +1', '체력 -2', '민심 +1'],
      {
        stats: { charisma: 1, health: -2 },
        aptitudes: { empathy: 1 },
        reputations: { public: 1 },
      },
    ),
  },
  {
    id: 'shrine',
    symbol: '道',
    names: {
      changan: '폐허가 된 한실 사당',
      luoyang: '이름 없는 도관',
      julu: '태평도 집회소',
      yingchuan: '마을 사당',
      wancheng: '길손의 사당',
      chengdu: '청성 산당',
    },
    description: '불안한 시대의 믿음과 예언이 모이는 장소.',
    focus: ['통찰', '휴식'],
    risk: '보통',
    routine: outcome(
      '향 냄새 속에서 한참 숨을 골랐다. 믿음의 진위는 알 수 없지만 사람들의 간절함은 거짓이 아니었다.',
      '고요한 곳에서 마음을 가라앉혔다.',
      ['스트레스 -2', '지략 +1'],
      { stats: { stress: -2, intelligence: 1 }, aptitudes: { intellect: 1 } },
    ),
  },
  {
    id: 'outskirts',
    symbol: '野',
    names: {
      changan: '장안 동문 밖',
      luoyang: '동문 밖 농촌',
      julu: '기주 평야',
      yingchuan: '전장으로 가는 길',
      wancheng: '남북 상로',
      chengdu: '성도 평원',
    },
    description: '성벽 밖의 길과 들판에서 난세의 기척을 먼저 만난다.',
    focus: ['생존', '무력'],
    risk: '위험',
    routine: outcome(
      '낯선 길을 걸으며 물과 바람의 방향을 익혔다. 성벽 밖에서는 사소한 판단 하나도 가볍지 않았다.',
      '성 밖을 돌아보며 길과 지형을 익혔다.',
      ['체력 -3', '무력 +1'],
      { stats: { health: -3, martial: 1 }, aptitudes: { survival: 1 } },
    ),
  },
]

const luoyangFirstEvents: Record<LocationId, MonthlyEvent> = {
  home: {
    id: 'luoyang_home_midnight_knock',
    locationId: 'home',
    symbol: '門',
    kicker: '낙양의 첫 번째 밤',
    title: '문밖의 젖은 발자국',
    intro: [
      '밤이 깊은 뒤, 문을 두드리는 소리가 세 번 울렸다.',
      '대답은 없었지만 문틈 아래로 젖은 발자국과 반쯤 찢긴 세금 영수증이 보였다. 골목 끝에서는 누군가 급히 달아나는 소리가 들렸다.',
    ],
    choices: [
      {
        id: 'follow_steps',
        label: '발자국을 따라간다',
        description: '등불을 들고 골목 끝까지 흔적을 쫓는다.',
        check: { stat: 'intelligence', difficulty: 9, risk: '보통' },
        success: outcome(
          '발자국은 빈집 앞에서 끊겼다. 처마 밑에는 같은 이름으로 두 번 발행된 영수증이 여러 장 숨겨져 있었다.',
          '수상한 발자국을 따라가 이중 징수의 흔적을 발견했다.',
          ['지략 +1', '단서: 이중 징수 영수증'],
          {
            stats: { intelligence: 1, stress: 1 },
            aptitudes: { intellect: 2 },
            clues: ['이중 징수 영수증'],
            flags: ['thread:double_tax'],
          },
        ),
        failure: outcome(
          '골목은 어둡고 복잡했다. 흔적을 놓쳤지만 누군가 이 집을 지켜보고 있다는 사실만은 분명했다.',
          '발자국의 주인을 놓쳤지만 감시의 기척을 알아차렸다.',
          ['스트레스 +2', '단서: 골목의 감시자'],
          {
            stats: { stress: 2 },
            aptitudes: { survival: 1 },
            clues: ['골목의 감시자'],
          },
        ),
      },
      {
        id: 'bar_the_door',
        label: '문을 잠그고 기록한다',
        description: '위험을 피하되 영수증의 내용을 꼼꼼히 베껴 둔다.',
        success: outcome(
          '문고리를 단단히 걸고 영수증을 옮겨 적었다. 같은 달, 같은 사람에게 세금이 두 번 매겨져 있었다.',
          '위험을 피하고 영수증의 이상한 기록을 보존했다.',
          ['체력 +2', '단서: 베껴 쓴 영수증'],
          {
            stats: { health: 2, stress: -1 },
            aptitudes: { intellect: 1 },
            clues: ['베껴 쓴 영수증'],
            flags: ['thread:double_tax'],
          },
        ),
      },
    ],
  },
  market: {
    id: 'luoyang_grain_cart',
    locationId: 'market',
    symbol: '米',
    kicker: '화려한 수도의 이면',
    title: '쌀 한 되의 값',
    intro: [
      '아침 종이 울리기도 전, 궁중 납품 표식을 단 곡물 수레가 서시 한복판에서 뒤집혔다. 쏟아진 낟알 위로 굶주린 손들이 몰렸고, 군졸 하나가 가장 가까이에 있던 아이를 도둑이라 몰아세웠다.',
      '찢어진 자루 아래에는 곡식과 어울리지 않는 누런 천 조각과 숫자가 빼곡한 장부 한 귀퉁이가 떨어져 있다. 사람들의 고함이 커지고 있다.',
    ],
    choices: [
      {
        id: 'protect_child',
        label: '아이를 감싼다',
        quote: '“이 아이부터 놓아주세요.”',
        description: '군졸 앞을 막아서고 주변 사람들에게 도움을 청한다.',
        check: { stat: 'charisma', difficulty: 9, risk: '보통' },
        success: outcome(
          '시장 사람들이 하나둘 목소리를 보태자 군졸은 마지못해 아이를 놓았다. 연화라는 아이는 수레가 오기 전부터 낯선 사람들이 골목을 지켰다고 속삭였다.',
          '붙잡힌 아이의 편에 섰고 시장 사람들의 마음을 움직였다.',
          ['인망 +1', '새로운 인연: 연화', '낙양 민심 +1'],
          {
            stats: { charisma: 1, stress: 1 },
            aptitudes: { empathy: 2 },
            relationships: { yeonhwa: 1 },
            reputations: { public: 1 },
            flags: ['trait:protects_others', 'thread:yeonhwa'],
          },
        ),
        failure: outcome(
          '목소리는 소란에 묻혔지만, 그 틈에 아이가 군중 속으로 달아났다. 아이는 골목 끝에서 짧게 고개를 숙이고 사라졌다.',
          '사람들을 설득하지는 못했지만 아이가 달아날 시간을 벌었다.',
          ['인망 +1', '스트레스 +2', '인연의 실마리: 연화'],
          {
            stats: { charisma: 1, stress: 2 },
            aptitudes: { empathy: 1 },
            relationships: { yeonhwa: 1 },
            flags: ['thread:yeonhwa'],
          },
        ),
      },
      {
        id: 'calm_crowd',
        label: '사람들을 진정시킨다',
        quote: '“다치기 전에 모두 뒤로 물러나세요.”',
        description: '사람을 나누어 곡식을 거두고 다친 이를 살핀다.',
        check: { stat: 'leadership', difficulty: 9, risk: '보통' },
        success: outcome(
          '사람들은 어느 순간 지시를 따르고 있었다. 소란이 잦아들자 수레를 맡은 상단 서기가 조용히 사례금을 건넸다.',
          '혼란에 빠진 사람들을 이끌어 시장의 소란을 가라앉혔다.',
          ['통솔 +1', '금전 +4', '상단 평판 +1'],
          {
            stats: { leadership: 1, gold: 4 },
            aptitudes: { leadership: 2 },
            reputations: { merchant: 1 },
            flags: ['trait:leads_in_chaos', 'thread:merchant_granary'],
          },
        ),
        failure: outcome(
          '서로 다른 목소리가 엉키며 지시는 제대로 닿지 않았다. 그래도 다친 노인 하나를 수레 아래에서 끌어낼 수 있었다.',
          '소란을 완전히 통제하지는 못했지만 다친 사람을 구했다.',
          ['통솔 +1', '체력 -2', '스트레스 +2'],
          {
            stats: { leadership: 1, health: -2, stress: 2 },
            aptitudes: { leadership: 1 },
          },
        ),
      },
      {
        id: 'inspect_ledger',
        label: '봉인과 장부를 조사한다',
        description: '소란보다 수레와 장부에 남은 흔적을 먼저 살펴본다.',
        check: { stat: 'intelligence', difficulty: 10, risk: '보통' },
        success: outcome(
          '궁중 납품 표식의 획 하나가 틀렸다. 장부에는 실제보다 훨씬 많은 곡식이 궁으로 운반되었다고 적혀 있었다.',
          '가짜 봉인과 조작된 곡물 장부를 발견했다.',
          ['지략 +1', '단서: 위조된 납품 인장'],
          {
            stats: { intelligence: 1 },
            aptitudes: { intellect: 2 },
            clues: ['위조된 납품 인장'],
            flags: ['trait:observes_traces', 'thread:empty_granary'],
          },
        ),
        failure: outcome(
          '장부 조각은 사람들의 발에 밟혀 절반이 찢겼다. 알아볼 수 있는 것은 누런 실밥과 곡물 수량 몇 줄뿐이었다.',
          '장부의 전모는 놓쳤지만 누런 실밥이 붙은 조각을 챙겼다.',
          ['지략 +1', '단서: 누런 실밥의 장부'],
          {
            stats: { intelligence: 1 },
            aptitudes: { intellect: 1 },
            clues: ['누런 실밥의 장부'],
            flags: ['thread:yellow_cloth'],
          },
        ),
      },
      {
        id: 'stop_soldier',
        label: '군졸을 힘으로 막는다',
        description: '아이에게 내려오는 몽둥이를 붙잡는다.',
        check: { stat: 'martial', difficulty: 13, risk: '위험' },
        success: outcome(
          '예상하지 못한 저항에 군졸이 비틀거렸다. 싸움을 길게 끌지 않고 아이를 데리고 골목으로 빠져나왔다.',
          '군졸을 막아서고 아이를 안전한 골목으로 피신시켰다.',
          ['무력 +1', '스트레스 +2', '새로운 인연: 연화'],
          {
            stats: { martial: 1, stress: 2 },
            aptitudes: { martial: 2 },
            relationships: { yeonhwa: 1 },
            reputations: { street: 1 },
            flags: ['trait:faces_danger', 'thread:yeonhwa'],
          },
        ),
        failure: outcome(
          '군졸이 거칠게 밀쳐 어깨가 바닥에 부딪혔다. 하지만 그 사이 아이는 군중 속으로 달아날 수 있었다.',
          '군졸에게 밀려났지만 아이가 도망칠 시간을 벌었다.',
          ['무력 +1', '체력 -4', '스트레스 +3', '인연의 실마리: 연화'],
          {
            stats: { martial: 1, health: -4, stress: 3 },
            aptitudes: { martial: 1 },
            relationships: { yeonhwa: 1 },
            flags: ['thread:yeonhwa'],
          },
        ),
      },
    ],
  },
  academy: simpleFirstEvent(
    'academy',
    '書',
    '글자 사이에 감춰진 경고',
    '찢겨나간 금서의 한 장',
    '서책방 주인이 급히 숨긴 책에서 누런 하늘과 새 세상을 노래하는 한 장이 떨어졌다. 바로 그때 관청의 서리가 금서를 찾는다며 들어왔다.',
    [
      choice(
        'memorize_page',
        '내용을 외운 뒤 돌려준다',
        '눈에 띄기 전에 글귀와 표식을 기억한다.',
        'intelligence',
        10,
        outcome(
          '짧은 순간이었지만 글귀와 낯선 부호를 머릿속에 새겼다. 서리는 아무것도 찾지 못하고 돌아갔다.',
          '금서의 글귀와 표식을 기억했다.',
          ['지략 +1', '단서: 누런 하늘의 글귀'],
          {
            stats: { intelligence: 1 },
            aptitudes: { intellect: 2 },
            clues: ['누런 하늘의 글귀'],
          },
        ),
      ),
      noCheckChoice(
        'hide_book',
        '책을 품에 숨긴다',
        '주인을 돕기 위해 위험을 감수한다.',
        outcome(
          '서리가 서가를 뒤지는 동안 책을 옷 속에 감췄다. 주인은 안도의 숨을 쉬며 나중에 다시 찾아오라고 했다.',
          '금서를 숨겨 서책방 주인의 신뢰를 얻었다.',
          ['스트레스 +2', '서책방 인연 +1'],
          {
            stats: { stress: 2 },
            aptitudes: { empathy: 1 },
            relationships: { bookseller: 1 },
            flags: ['thread:forbidden_book'],
          },
        ),
      ),
    ],
  ),
  training_ground: simpleFirstEvent(
    'training_ground',
    '弓',
    '군영에서 사라진 물건',
    '주인 없는 군용 활',
    '연무장 담장 아래에 군용 표식이 새겨진 활 하나가 버려져 있다. 시위에는 누런 천의 실밥이 걸려 있고 멀리서 군졸들이 분실품을 찾고 있다.',
    [
      choice(
        'inspect_bow',
        '활의 흔적을 살핀다',
        '누가 사용했는지 손때와 실밥을 조사한다.',
        'intelligence',
        10,
        outcome(
          '활은 군영에서 쓰던 것보다 작게 손질되어 있었다. 누군가 병영 밖으로 무기를 빼돌려 민간인에게 맞추고 있다.',
          '군용 활이 몰래 개조된 흔적을 발견했다.',
          ['지략 +1', '단서: 개조된 군용 활'],
          {
            stats: { intelligence: 1 },
            aptitudes: { intellect: 1 },
            clues: ['개조된 군용 활'],
            flags: ['thread:missing_weapons'],
          },
        ),
      ),
      choice(
        'return_bow',
        '군졸에게 직접 돌려준다',
        '의심받기 전에 활을 들고 책임자를 찾는다.',
        'charisma',
        9,
        outcome(
          '경계하던 군졸은 사정을 듣고 태도를 누그러뜨렸다. 하급 군관 하나가 이름을 기억해 두겠다고 말했다.',
          '분실된 활을 돌려주고 하급 군관과 안면을 텄다.',
          ['인망 +1', '군영 평판 +1'],
          {
            stats: { charisma: 1 },
            aptitudes: { empathy: 1 },
            reputations: { military: 1 },
            relationships: { junior_officer: 1 },
          },
        ),
      ),
    ],
  ),
  government_office: simpleFirstEvent(
    'government_office',
    '稅',
    '문서가 사람을 압박할 때',
    '두 번 징수된 세금',
    '노파 하나가 같은 달의 세금을 이미 냈다며 영수증을 내밀었다. 서리는 관인이 흐리다는 이유로 다시 내지 않으면 집을 압류하겠다고 한다.',
    [
      choice(
        'compare_receipts',
        '지난 장부와 대조한다',
        '관청 구석의 이전 징수 기록을 찾아본다.',
        'intelligence',
        10,
        outcome(
          '같은 필체로 고쳐 쓴 이름이 여러 개 발견됐다. 서리는 말없이 장부를 덮었지만 노파에게서는 물러났다.',
          '조작된 장부를 찾아 이중 징수를 막았다.',
          ['지략 +1', '낙양 민심 +1', '단서: 고쳐 쓴 세금 장부'],
          {
            stats: { intelligence: 1 },
            aptitudes: { intellect: 2 },
            reputations: { public: 1 },
            clues: ['고쳐 쓴 세금 장부'],
          },
        ),
      ),
      choice(
        'argue_case',
        '사람들 앞에서 따진다',
        '다른 민원인들이 보는 앞에서 서리의 논리를 반박한다.',
        'charisma',
        11,
        outcome(
          '구경하던 사람들의 웅성거림이 커지자 서리는 체면을 지키기 위해 징수를 미뤘다.',
          '공개적으로 부당한 징수에 맞섰다.',
          ['인망 +1', '민심 +1', '관청 경계 +1'],
          {
            stats: { charisma: 1, stress: 1 },
            aptitudes: { empathy: 2 },
            reputations: { public: 1, government: -1 },
            flags: ['trait:challenges_injustice'],
          },
        ),
      ),
    ],
  ),
  inn: simpleFirstEvent(
    'inn',
    '客',
    '먼 곳에서 온 불온한 소문',
    '누런 두건을 쓴 손님',
    '구석자리의 여행자가 술에 취해 “푸른 하늘은 죽었다”고 중얼거린다. 맞은편 상인은 못 들은 척하지만 손이 떨리고 있다.',
    [
      choice(
        'listen_quietly',
        '다른 대화를 하며 귀를 기울인다',
        '눈에 띄지 않게 여행자의 말에서 지명과 이름을 골라낸다.',
        'intelligence',
        10,
        outcome(
          '거록과 영천, 약을 나누는 스승이라는 말이 반복됐다. 여행자는 누군가 자신을 지켜보는 것도 모르고 있었다.',
          '취객의 말에서 태평도와 관련된 지명을 알아냈다.',
          ['지략 +1', '단서: 거록에서 온 여행자'],
          {
            stats: { intelligence: 1 },
            aptitudes: { intellect: 1 },
            clues: ['거록에서 온 여행자'],
            flags: ['thread:taiping_rumor'],
          },
        ),
      ),
      choice(
        'befriend_traveler',
        '술 한 잔을 건넨다',
        '경계심을 풀고 더 자세한 이야기를 끌어낸다.',
        'charisma',
        9,
        outcome(
          '여행자는 병든 사람에게 무료로 부적과 약을 나누는 이들이 있다고 말했다. 떠나기 전 누런 매듭 하나를 남겼다.',
          '여행자와 이야기를 나누고 누런 매듭을 받았다.',
          ['인망 +1', '금전 -2', '단서: 누런 매듭'],
          {
            stats: { charisma: 1, gold: -2 },
            aptitudes: { empathy: 1 },
            clues: ['누런 매듭'],
            relationships: { yellow_traveler: 1 },
          },
        ),
      ),
    ],
  ),
  common_quarter: simpleFirstEvent(
    'common_quarter',
    '藥',
    '병보다 먼저 사람을 쓰러뜨리는 것',
    '약방 앞의 긴 줄',
    '열병이 돈다는 소문에 약방 앞은 새벽부터 붐볐다. 약재는 관청이 모두 가져갔고, 아이를 안은 사람들은 빈손으로 돌아가고 있다.',
    [
      choice(
        'organize_line',
        '환자들을 상태에 따라 나눈다',
        '위급한 사람부터 진료받도록 줄과 공간을 정리한다.',
        'leadership',
        10,
        outcome(
          '혼란이 가라앉자 약사는 남은 약재를 꼭 필요한 사람에게 나눌 수 있었다. 사람들은 이름을 물었다.',
          '환자들을 이끌어 남은 약을 공정하게 나누게 했다.',
          ['통솔 +1', '민심 +1', '약사 인연 +1'],
          {
            stats: { leadership: 1 },
            aptitudes: { leadership: 2 },
            reputations: { public: 1 },
            relationships: { apothecary: 1 },
          },
        ),
      ),
      noCheckChoice(
        'buy_herbs',
        '가진 돈으로 약재를 산다',
        '모두를 돕지는 못해도 가장 위급한 아이에게 약을 건넨다.',
        outcome(
          '값이 터무니없이 비쌌지만 아이의 열은 조금 내렸다. 아이의 누나는 자신을 연화라고 소개했다.',
          '비싼 약을 사서 위급한 아이에게 건넸다.',
          ['금전 -8', '새로운 인연: 연화', '민심 +1'],
          {
            stats: { gold: -8 },
            aptitudes: { empathy: 2 },
            relationships: { yeonhwa: 1 },
            reputations: { public: 1 },
            flags: ['thread:yeonhwa'],
          },
        ),
      ),
    ],
  ),
  shrine: simpleFirstEvent(
    'shrine',
    '符',
    '불안한 사람들의 믿음',
    '태평한 세상이 온다는 노래',
    '도관 뒤뜰에서 아이들이 처음 듣는 노래를 부른다. 늙은 도사는 노래를 멈추게 하지만 바닥에는 같은 문양의 누런 부적이 수북하다.',
    [
      choice(
        'ask_priest',
        '도사에게 부적의 뜻을 묻는다',
        '상대의 표정을 살피며 조심스럽게 이야기를 꺼낸다.',
        'charisma',
        10,
        outcome(
          '도사는 병자들이 의지할 곳이 없어 새 가르침에 몰린다고 말했다. 떠날 때 부적 하나를 태워 없애 달라고 부탁했다.',
          '누런 부적이 병자들 사이에 퍼지고 있다는 사실을 들었다.',
          ['인망 +1', '단서: 병자들의 누런 부적'],
          {
            stats: { charisma: 1, stress: -1 },
            aptitudes: { empathy: 2 },
            clues: ['병자들의 누런 부적'],
            relationships: { old_priest: 1 },
          },
        ),
      ),
      choice(
        'study_symbols',
        '부적의 문양을 베껴 둔다',
        '사람들 몰래 반복되는 글자와 획을 기록한다.',
        'intelligence',
        9,
        outcome(
          '부적마다 다른 듯 보였지만 중앙의 세 획은 모두 같았다. 조직을 구분하는 표식일지도 모른다.',
          '누런 부적에서 반복되는 비밀 표식을 찾아냈다.',
          ['지략 +1', '단서: 태평도의 세 획'],
          {
            stats: { intelligence: 1 },
            aptitudes: { intellect: 2 },
            clues: ['태평도의 세 획'],
            flags: ['thread:taiping_symbol'],
          },
        ),
      ),
    ],
  ),
  outskirts: simpleFirstEvent(
    'outskirts',
    '關',
    '성벽이 지켜 주지 않는 사람들',
    '도성에 들어오지 못한 가족',
    '해가 저무는데도 성문 밖에 가족 하나가 남아 있다. 통행패가 젖어 글자가 번졌다는 이유로 군졸들이 입성을 막고 있다.',
    [
      choice(
        'persuade_guard',
        '군졸을 설득한다',
        '가족의 짐과 사정을 확인해 책임지고 들여보내겠다고 말한다.',
        'charisma',
        11,
        outcome(
          '군졸은 귀찮다는 듯 손을 내저었지만 문을 열어 주었다. 가족은 동쪽 마을에 곡식이 거의 남지 않았다고 말했다.',
          '성문을 설득해 피난민 가족이 도성에 들어오게 했다.',
          ['인망 +1', '민심 +1', '단서: 동쪽 마을의 흉작'],
          {
            stats: { charisma: 1 },
            aptitudes: { empathy: 2 },
            reputations: { public: 1 },
            clues: ['동쪽 마을의 흉작'],
          },
        ),
      ),
      choice(
        'find_shelter',
        '밤을 보낼 안전한 곳을 찾는다',
        '성문이 열리지 않을 때를 대비해 주변 지형과 빈 창고를 살핀다.',
        'martial',
        9,
        outcome(
          '바람을 피할 수 있는 폐창고와 우물을 찾아냈다. 가족은 다음 날 새벽 다른 문으로 들어가 보기로 했다.',
          '성 밖에서 가족이 안전하게 밤을 보낼 장소를 찾았다.',
          ['무력 +1', '체력 -2', '생존의 흔적 +2'],
          {
            stats: { martial: 1, health: -2 },
            aptitudes: { survival: 2 },
            flags: ['trait:finds_safe_path'],
          },
        ),
      ),
    ],
  ),
}

export function getLocation(id: LocationId) {
  const location = monthlyLocations.find((item) => item.id === id)
  if (!location) throw new Error(`알 수 없는 장소: ${id}`)
  return location
}

export function getLocationName(id: LocationId, cityId: CityId) {
  return getLocation(id).names[cityId]
}

export function getMonthlyEvent(
  locationId: LocationId,
  context: EventContext,
): MonthlyEvent {
  const firstEvent = luoyangFirstEvents[locationId]
  if (
    context.cityId === 'luoyang' &&
    !context.completedEventIds.includes(firstEvent.id)
  ) {
    return firstEvent
  }

  return getRoutineEvent(locationId, context)
}

export function getMonthlyEventById(
  locationId: LocationId,
  eventId: string,
  context: EventContext,
): MonthlyEvent {
  const firstEvent = luoyangFirstEvents[locationId]
  if (context.cityId === 'luoyang' && eventId === firstEvent.id) {
    return firstEvent
  }

  return getRoutineEvent(locationId, context)
}

export function getRoutineEvent(
  locationId: LocationId,
  context: EventContext,
): MonthlyEvent {
  const location = getLocation(locationId)
  return {
    id: `routine_${context.cityId}_${locationId}`,
    locationId,
    symbol: location.symbol,
    kicker: `${location.names[context.cityId]}의 일상`,
    title: `${location.names[context.cityId]}에서 보낸 한 달`,
    intro: [
      location.description,
      '큰 사건은 없었지만 반복되는 하루도 한 사람의 삶을 조금씩 바꾼다.',
    ],
    choices: [
      {
        id: 'continue_routine',
        label: '오늘 할 일에 집중한다',
        description: '눈앞의 일을 차근차근 해낸다.',
        success: location.routine,
      },
    ],
  }
}

export function getContinuationScene(
  rootEvent: MonthlyEvent,
  phase: Exclude<MonthPhase, 'early'>,
  records: PhaseRecordSnapshot[],
): MonthlyEvent {
  let scene: MonthlyEvent
  if (rootEvent.id === 'luoyang_home_midnight_knock') {
    scene =
      phase === 'middle'
        ? buildWetFootprintsMiddle(rootEvent, records)
        : buildWetFootprintsLate(rootEvent, records)
  } else {
    scene =
      phase === 'middle'
        ? buildGenericMiddleScene(rootEvent)
        : buildGenericLateScene(rootEvent)
  }

  return {
    ...scene,
    rootEventTitle: rootEvent.rootEventTitle ?? rootEvent.title,
  }
}

function buildWetFootprintsMiddle(
  rootEvent: MonthlyEvent,
  records: PhaseRecordSnapshot[],
): MonthlyEvent {
  const followedSteps = records[0]?.choiceId === 'follow_steps'

  return {
    id: `${rootEvent.id}_middle`,
    rootEventId: rootEvent.id,
    phase: 'middle',
    locationId: rootEvent.locationId,
    symbol: '使',
    kicker: '중순 · 젖은 발자국의 끝',
    title: '숨을 몰아쉬는 전령',
    intro: [
      followedSteps
        ? '발자국은 골목 끝 담장 아래에서 멈췄다. 어린 전령 하나가 젖은 옷자락을 움켜쥔 채 숨을 몰아쉬고 있다.'
        : '문을 잠근 다음 날 새벽, 우물가에서 쓰러진 어린 전령을 발견했다. 어젯밤 문을 두드린 사람이 분명했다.',
      '전령의 품속에는 관청 봉인이 찍힌 죽간이 있지만 뒤편에서 갑옷 부딪히는 소리가 가까워진다.',
    ],
    choices: [
      {
        id: 'hide_messenger',
        label: '전령을 집으로 숨긴다',
        description:
          '사람들의 눈을 피해 전령을 안으로 들이고 침착하게 둘러댄다.',
        check: { stat: 'charisma', difficulty: 12, risk: '위험' },
        success: outcome(
          '야경꾼들은 문 앞을 지나쳤다. 전령은 자신을 소진이라 밝히고 죽간을 반드시 믿을 만한 상인에게 전해 달라고 부탁했다.',
          '부상당한 전령을 숨기고 죽간의 전달 부탁을 받았다.',
          ['새로운 인연: 소진', '관청의 의심 +1'],
          {
            aptitudes: { empathy: 2 },
            relationships: { messenger_sojin: 1 },
            reputations: { government: -1 },
            flags: ['thread:missing_grain'],
          },
        ),
        failure: outcome(
          '전령을 숨기기는 했지만 야경꾼 하나가 낯선 신발을 보았다. 당장은 물러났으나 이 집을 기억한 눈치다.',
          '전령을 지켰지만 관청에 얼굴과 거처가 드러났다.',
          ['인연: 소진', '관청의 의심 +2', '스트레스 +2'],
          {
            stats: { stress: 2 },
            aptitudes: { empathy: 1 },
            relationships: { messenger_sojin: 1 },
            reputations: { government: -2 },
            flags: ['thread:missing_grain', 'risk:watched_home'],
          },
        ),
      },
      {
        id: 'take_bamboo_slips',
        label: '죽간만 넘겨받는다',
        description: '전령을 다른 길로 보내고 봉인의 진위를 빠르게 확인한다.',
        check: { stat: 'intelligence', difficulty: 10, risk: '보통' },
        success: outcome(
          '죽간의 봉인은 진짜였다. 기록된 곡물의 양과 낙양으로 들어온 양 사이에는 큰 차이가 있었다.',
          '전령을 놓아주고 사라진 곡물의 기록을 확보했다.',
          ['지략 +1', '단서: 사라진 군량'],
          {
            stats: { intelligence: 1 },
            aptitudes: { intellect: 2 },
            clues: ['사라진 군량'],
            flags: ['thread:missing_grain'],
          },
        ),
        failure: outcome(
          '봉인을 살피는 사이 죽간 일부가 빗물에 번졌다. 정확한 양은 잃었지만 곡식이 북쪽 창고로 향했다는 글자는 남았다.',
          '기록 일부를 잃었지만 북쪽 창고라는 실마리를 얻었다.',
          ['단서: 북쪽 창고', '스트레스 +1'],
          {
            stats: { stress: 1 },
            aptitudes: { intellect: 1 },
            clues: ['북쪽 창고'],
            flags: ['thread:missing_grain'],
          },
        ),
      },
      noCheckChoice(
        'call_night_watch',
        '야경꾼에게 넘긴다',
        '관청의 절차에 맡기고 더 깊이 관여하지 않는다.',
        outcome(
          '야경꾼은 전령과 죽간을 함께 데려갔다. 골목의 순찰은 늘었지만 이웃들은 문을 더 굳게 닫았다.',
          '전령을 관청에 넘겨 골목의 치안을 택했다.',
          ['관청 평판 +1', '민심 -1', '사건 경로 변경'],
          {
            reputations: { government: 1, public: -1 },
            flags: ['thread:watch_investigation'],
          },
        ),
      ),
      noCheckChoice(
        'refuse_involvement',
        '아무 일에도 관여하지 않는다',
        '전령에게 다른 길을 알려 주고 집으로 돌아간다.',
        outcome(
          '전령은 아무 말 없이 골목 반대편으로 사라졌다. 위험은 멀어졌지만 죽간의 내용도 영영 알 수 없게 됐다.',
          '안전을 택하고 전령과 죽간에서 손을 뗐다.',
          ['스트레스 -1', '후속 기회 상실'],
          {
            stats: { stress: -1 },
            flags: ['thread:wet_footprints_abandoned'],
          },
        ),
      ),
    ],
  }
}

function buildWetFootprintsLate(
  rootEvent: MonthlyEvent,
  records: PhaseRecordSnapshot[],
): MonthlyEvent {
  const middleChoice = records.find(
    (record) => record.phase === 'middle',
  )?.choiceId
  const keptEvidence =
    middleChoice === 'hide_messenger' || middleChoice === 'take_bamboo_slips'

  return {
    id: `${rootEvent.id}_late`,
    rootEventId: rootEvent.id,
    phase: 'late',
    locationId: rootEvent.locationId,
    symbol: keptEvidence ? '糧' : '夜',
    kicker: '하순 · 남겨진 선택',
    title: keptEvidence ? '빈 창고의 숫자' : '닫힌 문 너머의 소문',
    intro: [
      keptEvidence
        ? '죽간의 수량과 시장에 실제 들어온 곡식의 양은 맞지 않았다. 사라진 곡식은 북쪽 창고를 거쳐 누군가의 이름 아래로 옮겨지고 있다.'
        : '전령이 사라진 뒤 골목의 순찰이 늘었다. 이웃들은 북쪽 창고에서 밤마다 수레가 빠져나간다는 소문을 낮은 목소리로 전한다.',
      '이번 달이 끝나기 전에 어디까지 파고들지 결정해야 한다.',
    ],
    choices: [
      {
        id: 'decode_grain_records',
        label: '기록의 수량을 끝까지 맞춰 본다',
        description: '시장 가격과 관청 기록을 비교해 곡물의 행방을 좁힌다.',
        check: { stat: 'intelligence', difficulty: 11, risk: '보통' },
        success: outcome(
          '사라진 양은 우연한 손실로 설명할 수 없었다. 북쪽 창고의 관리가 상단 둘과 같은 날 거래한 기록까지 찾아냈다.',
          '사라진 군량의 흐름을 밝혀 다음 사건의 문을 열었다.',
          ['지략 +1', '핵심 단서: 빈 창고의 장부'],
          {
            stats: { intelligence: 1 },
            aptitudes: { intellect: 2 },
            clues: ['빈 창고의 장부'],
            flags: ['unlock:empty_granary_ledger'],
          },
        ),
        failure: outcome(
          '수량은 끝내 맞지 않았다. 다만 장부의 빈칸마다 같은 상단의 인장이 찍혀 있다는 사실을 알아냈다.',
          '전모는 밝히지 못했지만 수상한 상단의 인장을 기억했다.',
          ['단서: 반복되는 상단 인장', '스트레스 +1'],
          {
            stats: { stress: 1 },
            aptitudes: { intellect: 1 },
            clues: ['반복되는 상단 인장'],
            flags: ['thread:merchant_seal'],
          },
        ),
      },
      {
        id: 'ask_merchant_for_help',
        label: '믿을 만한 상인을 찾는다',
        description: '혼자 조사하기보다 시장의 인맥을 통해 사실을 확인한다.',
        check: { stat: 'charisma', difficulty: 10, risk: '보통' },
        success: outcome(
          '늙은 곡물상은 장부를 보자 안색이 굳었다. 다음 달, 영업이 끝난 뒤 북쪽 창고에서 만나자고 했다.',
          '곡물상의 도움을 얻어 북쪽 창고에서의 만남을 약속받았다.',
          ['인망 +1', '곡물상 인연 +1', '사건 연쇄 해금'],
          {
            stats: { charisma: 1 },
            aptitudes: { commerce: 2 },
            relationships: { grain_merchant: 1 },
            flags: ['unlock:empty_granary_meeting'],
          },
        ),
        failure: outcome(
          '상인들은 장부를 보자 입을 닫았다. 누군가 이미 시장에 경고를 돌린 모양이다.',
          '도움을 얻지 못했지만 시장에 경고가 퍼졌다는 사실을 알았다.',
          ['상단 경계 +1', '단서: 시장에 퍼진 경고'],
          {
            aptitudes: { commerce: 1 },
            reputations: { merchant: -1 },
            clues: ['시장에 퍼진 경고'],
          },
        ),
      },
      noCheckChoice(
        'seal_records_away',
        '기록을 봉해 숨긴다',
        '지금은 더 움직이지 않고 증거를 안전한 곳에 보관한다.',
        outcome(
          '죽간과 영수증을 천으로 감싸 마루 밑에 숨겼다. 진실은 남았지만 누군가 먼저 움직일 시간도 생겼다.',
          '증거를 보존하고 위험에서 한발 물러났다.',
          ['스트레스 -1', '단서 보존', '사건 연쇄 지연'],
          {
            stats: { stress: -1 },
            clues: ['봉인해 둔 곡물 기록'],
            flags: ['thread:missing_grain_delayed'],
          },
        ),
      ),
    ],
  }
}

function buildGenericMiddleScene(rootEvent: MonthlyEvent): MonthlyEvent {
  const location = getLocation(rootEvent.locationId)
  const copy = continuationCopy[rootEvent.locationId]
  const stat = continuationStats[rootEvent.locationId]

  return {
    id: `${rootEvent.id}_middle`,
    rootEventId: rootEvent.id,
    phase: 'middle',
    locationId: rootEvent.locationId,
    symbol: location.symbol,
    kicker: '중순 · 사건의 여파',
    title: copy.middleTitle,
    intro: [copy.middleIntro],
    choices: [
      {
        id: 'follow_thread',
        label: '실마리를 계속 따라간다',
        description: '처음 시작한 일을 더 깊이 파고든다.',
        check: { stat, difficulty: 11, risk: '보통' },
        success: outcome(
          copy.followSuccess,
          '처음 발견한 실마리를 놓치지 않고 다음 단계로 이어 갔다.',
          [`${statLabel(stat)} 경험 +1`, '사건의 실마리 유지'],
          {
            stats: { [stat]: 1 },
            aptitudes: { [aptitudeForStat(stat)]: 1 },
            flags: [`thread:${rootEvent.id}:pursued`],
          },
        ),
        failure: outcome(
          copy.followSetback,
          '실마리는 흐려졌지만 사건이 남긴 불길한 기척은 사라지지 않았다.',
          ['부분적인 실마리', '스트레스 +1'],
          {
            stats: { stress: 1 },
            aptitudes: { [aptitudeForStat(stat)]: 1 },
            flags: [`thread:${rootEvent.id}:complicated`],
          },
        ),
      },
      noCheckChoice(
        'watch_and_wait',
        '서두르지 않고 지켜본다',
        '위험을 키우지 않으며 사람과 상황의 변화를 관찰한다.',
        outcome(
          copy.waitResult,
          '직접 나서지 않고 상황을 지켜보며 다음 움직임을 기다렸다.',
          ['스트레스 -1', '안전한 관찰'],
          {
            stats: { stress: -1 },
            aptitudes: { survival: 1 },
            flags: [`thread:${rootEvent.id}:observed`],
          },
        ),
      ),
    ],
  }
}

function buildGenericLateScene(rootEvent: MonthlyEvent): MonthlyEvent {
  const location = getLocation(rootEvent.locationId)
  const copy = continuationCopy[rootEvent.locationId]
  const stat = continuationStats[rootEvent.locationId]

  return {
    id: `${rootEvent.id}_late`,
    rootEventId: rootEvent.id,
    phase: 'late',
    locationId: rootEvent.locationId,
    symbol: location.symbol,
    kicker: '하순 · 이번 달의 끝',
    title: copy.lateTitle,
    intro: [copy.lateIntro],
    choices: [
      {
        id: 'see_it_through',
        label: '이번 달 안에 결론을 낸다',
        description: '남은 시간을 모두 써서 시작한 일을 매듭짓는다.',
        check: { stat, difficulty: 10, risk: '보통' },
        success: outcome(
          copy.finishSuccess,
          '한 달 동안 이어진 일을 자신의 방식으로 매듭지었다.',
          [`${statLabel(stat)} 경험 +1`, '사건 기록 완료'],
          {
            stats: { [stat]: 1 },
            aptitudes: { [aptitudeForStat(stat)]: 1 },
            flags: [`thread:${rootEvent.id}:resolved`],
          },
        ),
        failure: outcome(
          copy.finishSetback,
          '완전한 결론에는 이르지 못했지만 다음에 이어 갈 흔적을 남겼다.',
          ['후속 사건의 흔적', '스트레스 +1'],
          {
            stats: { stress: 1 },
            aptitudes: { [aptitudeForStat(stat)]: 1 },
            flags: [`thread:${rootEvent.id}:unresolved`],
          },
        ),
      },
      noCheckChoice(
        'leave_a_record',
        '기록을 남기고 물러난다',
        '알아낸 것과 느낀 점을 적어 두고 다음 기회를 기다린다.',
        outcome(
          copy.recordResult,
          '무리하지 않고 이번 달의 경험을 기록으로 남겼다.',
          ['스트레스 -1', '행동의 흔적 +1'],
          {
            stats: { stress: -1 },
            aptitudes: { [aptitudeForStat(stat)]: 1 },
            flags: [`thread:${rootEvent.id}:recorded`],
          },
        ),
      ),
    ],
  }
}

const continuationStats: Record<LocationId, CoreStatKey> = {
  home: 'intelligence',
  market: 'charisma',
  academy: 'intelligence',
  training_ground: 'martial',
  government_office: 'intelligence',
  inn: 'charisma',
  common_quarter: 'leadership',
  shrine: 'intelligence',
  outskirts: 'martial',
}

const continuationCopy: Record<
  LocationId,
  {
    middleTitle: string
    middleIntro: string
    followSuccess: string
    followSetback: string
    waitResult: string
    lateTitle: string
    lateIntro: string
    finishSuccess: string
    finishSetback: string
    recordResult: string
  }
> = {
  home: continuationText(
    '골목의 낯선 기척',
    '문밖의 흔적은 사라졌지만 골목의 발소리는 며칠 동안 같은 시각에 되풀이됐다.',
  ),
  market: continuationText(
    '수레를 지켜본 사람',
    '시장 소동이 가라앉은 뒤에도 누군가 뒤집힌 수레와 주변 사람들을 유심히 살피고 있었다.',
  ),
  academy: continuationText(
    '책장을 비운 손',
    '문제가 된 서책은 사라졌지만 같은 글귀를 찾는 손님들이 며칠 사이 부쩍 늘었다.',
  ),
  training_ground: continuationText(
    '사라진 무기의 자국',
    '군용 물품을 찾는 군졸들이 연무장을 뒤졌고 담장 너머에는 새 수레바퀴 자국이 남았다.',
  ),
  government_office: continuationText(
    '고쳐 쓰인 이름들',
    '장부 한 장을 덮자 다른 장부에서 같은 필체로 고친 이름들이 연달아 발견됐다.',
  ),
  inn: continuationText(
    '취객을 지켜보던 그림자',
    '누런 두건의 손님이 떠난 뒤, 맞은편에 앉았던 낯선 이도 계산하지 않고 자리를 비웠다.',
  ),
  common_quarter: continuationText(
    '약재를 싣고 간 수레',
    '약방에 남은 약은 없었지만 관청 표식을 단 수레가 밤마다 빈민가를 지나 북쪽으로 향했다.',
  ),
  shrine: continuationText(
    '재가 되지 않은 부적',
    '불에 태운 누런 부적의 가장자리에서 지워지지 않는 세 획이 다시 드러났다.',
  ),
  outskirts: continuationText(
    '성문 밖에 남은 수레',
    '입성하지 못한 사람들은 늘어났고 밤이 되자 표식 없는 수레가 그들 사이를 돌았다.',
  ),
}

function continuationText(middleTitle: string, middleIntro: string) {
  return {
    middleTitle,
    middleIntro,
    followSuccess:
      '눈에 띄지 않게 움직이자 처음에는 보이지 않던 사람과 물건의 연결이 조금씩 드러났다.',
    followSetback:
      '한발 늦는 바람에 결정적인 장면은 놓쳤다. 대신 누군가 이 일을 감추려 한다는 사실은 분명해졌다.',
    waitResult:
      '서두르지 않고 지켜보자 사람들이 경계를 푼 뒤에야 나누는 말이 들리기 시작했다.',
    lateTitle: '남겨 둘 것과 버릴 것',
    lateIntro:
      '하순이 되자 처음의 소란은 잦아들었다. 하지만 이 일을 어떻게 기억하고 무엇을 남길지는 아직 정하지 못했다.',
    finishSuccess:
      '흩어진 이야기를 하나로 모으자 사건의 시작과 끝이 비로소 이어졌다. 완전한 진실은 아니어도 다음에 찾아갈 곳은 분명했다.',
    finishSetback:
      '결론을 서두른 탓에 몇몇 사람의 입이 닫혔다. 그래도 사라지기 전 붙잡은 작은 흔적 하나는 남았다.',
    recordResult:
      '사람들의 이름과 들은 말을 빠짐없이 기록했다. 지금은 평범해 보이는 한 줄이 언젠가 중요한 증거가 될지도 모른다.',
  }
}

export function resolveEventChoice(
  event: MonthlyEvent,
  choiceId: string,
  context: EventContext,
): ResolvedMonthlyOutcome {
  const choice = event.choices.find((item) => item.id === choiceId)
  if (!choice) throw new Error(`알 수 없는 사건 선택지: ${choiceId}`)

  const phase = event.phase ?? 'early'
  const outcomeTier = choice.check
    ? resolveOutcomeTier(event.id, phase, choice, context)
    : 'success'
  const selectedOutcome = outcomeForTier(choice, outcomeTier)

  return {
    ...selectedOutcome,
    rootEventId: event.rootEventId ?? event.id,
    rootEventTitle: event.rootEventTitle ?? event.title,
    sceneId: event.id,
    phase,
    outcomeTier,
    locationId: event.locationId,
    locationName: getLocationName(event.locationId, context.cityId),
    eventTitle: event.title,
    choiceId: choice.id,
    choiceLabel: choice.label,
    success: outcomeTier === 'great_success' || outcomeTier === 'success',
  }
}

function resolveOutcomeTier(
  eventId: string,
  phase: MonthPhase,
  choice: EventChoice,
  context: EventContext,
): OutcomeTier {
  if (!choice.check) return 'success'

  const stat = context.stats[choice.check.stat]
  const difficultyPenalty = (choice.check.difficulty - 10) * 5
  const successChance = clamp(55 + (stat - 10) * 5 - difficultyPenalty, 10, 90)
  const greatSuccessChance = clamp(Math.round(successChance * 0.12), 5, 12)
  const roll =
    (stableHash(
      `${context.generationSeed}:${context.elapsedMonths}:${phase}:${eventId}:${choice.id}`,
    ) %
      100) +
    1

  if (roll <= greatSuccessChance) return 'great_success'
  if (roll <= successChance) return 'success'
  if (roll <= Math.min(95, successChance + 15)) return 'partial_success'
  return 'failure'
}

function outcomeForTier(choice: EventChoice, tier: OutcomeTier): EventOutcome {
  if (tier === 'success') return choice.success

  if (tier === 'great_success') {
    if (!choice.check) return choice.success
    return addEffects(choice.success, {
      stats: { [choice.check.stat]: 1 },
      aptitudes: { [aptitudeForStat(choice.check.stat)]: 1 },
      changeLabel: `${statLabel(choice.check.stat)} 추가 성장 +1`,
    })
  }

  const setback = choice.failure ?? choice.success
  if (tier === 'partial_success') {
    return {
      ...setback,
      changeLabels: ['부분 성공', ...setback.changeLabels],
    }
  }

  return addEffects(setback, {
    stats: { stress: 1 },
    changeLabel: '스트레스 +1',
  })
}

function addEffects(
  base: EventOutcome,
  addition: {
    stats?: Partial<CharacterStats>
    aptitudes?: Partial<Record<AptitudeKey, number>>
    changeLabel: string
  },
): EventOutcome {
  return {
    ...base,
    changeLabels: [addition.changeLabel, ...base.changeLabels],
    effects: {
      ...base.effects,
      stats: mergeNumberRecords(base.effects.stats, addition.stats),
      aptitudes: mergeNumberRecords(base.effects.aptitudes, addition.aptitudes),
    },
  }
}

function mergeNumberRecords<Key extends string>(
  base: Partial<Record<Key, number>> | undefined,
  addition: Partial<Record<Key, number>> | undefined,
) {
  const merged: Partial<Record<Key, number>> = { ...base }
  for (const [key, value] of Object.entries(addition ?? {}) as Array<
    [Key, number]
  >) {
    merged[key] = (merged[key] ?? 0) + value
  }
  return merged
}

function stableHash(value: string) {
  let hash = 2166136261
  for (const character of value) {
    hash ^= character.charCodeAt(0)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function cityNames(suffix: string): Record<CityId, string> {
  return {
    changan: `장안의 ${suffix}`,
    luoyang: `낙양의 ${suffix}`,
    julu: `거록의 ${suffix}`,
    yingchuan: `영천의 ${suffix}`,
    wancheng: `완성의 ${suffix}`,
    chengdu: `성도의 ${suffix}`,
  }
}

function outcome(
  narrative: string,
  summary: string,
  changeLabels: string[],
  effects: MonthlyEffects,
): EventOutcome {
  return { narrative, summary, changeLabels, effects }
}

function simpleFirstEvent(
  locationId: LocationId,
  symbol: string,
  kicker: string,
  title: string,
  intro: string,
  choices: EventChoice[],
): MonthlyEvent {
  return {
    id: `luoyang_first_${locationId}`,
    locationId,
    symbol,
    kicker,
    title,
    intro: [intro],
    choices,
  }
}

function choice(
  id: string,
  label: string,
  description: string,
  stat: CoreStatKey,
  difficulty: number,
  success: EventOutcome,
): EventChoice {
  return {
    id,
    label,
    description,
    check: { stat, difficulty, risk: difficulty >= 12 ? '위험' : '보통' },
    success,
    failure: outcome(
      '뜻대로 풀리지는 않았지만 그 과정에서 무엇이 부족한지 분명히 알게 되었다.',
      `${label}는 완전히 성공하지 못했지만 경험은 남았다.`,
      [`${statLabel(stat)} 경험 +1`, '스트레스 +1'],
      {
        stats: { [stat]: 1, stress: 1 },
        aptitudes: { [aptitudeForStat(stat)]: 1 },
      },
    ),
  }
}

function noCheckChoice(
  id: string,
  label: string,
  description: string,
  success: EventOutcome,
): EventChoice {
  return { id, label, description, success }
}

function statLabel(stat: CoreStatKey) {
  return {
    martial: '무력',
    intelligence: '지략',
    leadership: '통솔',
    charisma: '인망',
  }[stat]
}

function aptitudeForStat(stat: CoreStatKey): AptitudeKey {
  return {
    martial: 'martial',
    intelligence: 'intellect',
    leadership: 'leadership',
    charisma: 'empathy',
  }[stat] as AptitudeKey
}

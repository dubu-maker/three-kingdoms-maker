import {
  resolveChanganCommand,
  type ChanganContext,
  type ChanganEffect,
  type ChanganResolution,
} from './changan-campaign'

export type ChanganNpcId =
  'jin_gong' | 'ma_heung' | 'yi_ran' | 'maehwa' | 'yeonhwa' | 'seo_mun'

export type ChanganSceneChoice = {
  id: string
  stance: string
  title: string
  description: string
  requirement?: string
  locked?: boolean
  resultTitle: string
  outcome: string
  changes: string[]
  effects: ChanganEffect
}

export type ChanganScene = {
  id: string
  kind: 'interrupt' | 'ripple'
  kicker: string
  title: string
  paragraphs: string[]
  quote?: string
  question: string
  npcId?: ChanganNpcId
  choices: ChanganSceneChoice[]
}

export const changanNpcDefinitions: Record<
  ChanganNpcId,
  { name: string; role: string; symbol: string; description: string }
> = {
  jin_gong: {
    name: '진공',
    role: '늙은 관청 서리',
    symbol: '吏',
    description: '장부의 빈칸과 궁정의 소문을 술보다 오래 품는 사람.',
  },
  ma_heung: {
    name: '마흥',
    role: '장안 수비대 오장',
    symbol: '伍',
    description: '서량군의 명령을 따르지만 부하를 함부로 버리지는 않는다.',
  },
  yi_ran: {
    name: '이란',
    role: '서역 상단의 행수',
    symbol: '商',
    description: '동전의 무게와 사람의 거짓말을 같은 저울에 올린다.',
  },
  maehwa: {
    name: '매화',
    role: '장안 남시의 노파',
    symbol: '婆',
    description: '골목 사람들의 사정과 빚을 누구보다 정확히 기억한다.',
  },
  yeonhwa: {
    name: '연화',
    role: '낙양에서 온 피난민 아이',
    symbol: '兒',
    description: '어른들이 지나치는 골목과 소문을 작고 빠른 발로 잇는다.',
  },
  seo_mun: {
    name: '서문',
    role: '궁문을 지키는 낭관',
    symbol: '郎',
    description: '충성과 생존 사이에서 매번 문을 조금 늦게 닫는 사람.',
  },
}

export function getChanganInterruptScene(
  context: ChanganContext,
  commandId: string,
): ChanganScene | null {
  const nextCount = commandCount(context, commandId) + 1
  const trigger = interruptTriggers.find(
    (item) =>
      item.commandId === commandId &&
      item.count === nextCount &&
      !(context.campaign.flags ?? []).includes(`scene:${item.sceneId}`),
  )
  if (!trigger) return null
  return buildInterruptScene(context, trigger.sceneId)
}

export function getPendingChanganInterrupt(
  context: ChanganContext,
): ChanganScene | null {
  const pending = context.campaign.pendingInterrupt
  if (!pending) return null
  return buildInterruptScene(context, pending.sceneId)
}

export function resolveChanganInterrupt(
  context: ChanganContext,
  commandId: string,
  sceneId: string,
  choiceId: string,
): ChanganResolution {
  const scene = buildInterruptScene(context, sceneId)
  if (!scene) throw new Error(`알 수 없는 장안 인터럽트: ${sceneId}`)
  const choice = scene.choices.find((item) => item.id === choiceId)
  if (!choice) throw new Error(`알 수 없는 장안 장면 선택: ${choiceId}`)
  if (choice.locked)
    throw new Error(`조건이 부족한 장안 장면 선택: ${choiceId}`)

  const command = resolveChanganCommand(context, commandId)
  const sceneEffects = mergeEffects(choice.effects, {
    flagsAdd: [`scene:${sceneId}`],
    npcsAdd: scene.npcId ? [scene.npcId] : [],
  })
  return {
    kind: 'command',
    title: choice.resultTitle,
    narrative: `${scene.paragraphs.join(' ')} ${choice.outcome} ${command.narrative}`,
    changes: [...command.changes, ...choice.changes],
    effects: mergeEffects(command.effects, sceneEffects),
  }
}

export function getChanganRippleScene(
  context: ChanganContext,
): ChanganScene | null {
  const ripples = context.campaign.resolvedRippleIds ?? []
  const scheduled = rippleSchedule.find(
    (item) =>
      item.year === context.year &&
      item.month === context.month &&
      !ripples.includes(item.sceneId),
  )
  return scheduled ? buildRippleScene(context, scheduled.sceneId) : null
}

export function resolveChanganRippleScene(
  context: ChanganContext,
  sceneId: string,
  choiceId: string,
): ChanganResolution {
  const scene = buildRippleScene(context, sceneId)
  if (!scene) throw new Error(`알 수 없는 장안 잔물결: ${sceneId}`)
  const choice = scene.choices.find((item) => item.id === choiceId)
  if (!choice) throw new Error(`알 수 없는 잔물결 선택: ${choiceId}`)
  if (choice.locked) throw new Error(`조건이 부족한 잔물결 선택: ${choiceId}`)
  return {
    kind: 'milestone',
    title: choice.resultTitle,
    narrative: `${scene.paragraphs.join(' ')} ${choice.outcome}`,
    changes: choice.changes,
    effects: mergeEffects(choice.effects, {
      flagsAdd: [`ripple:${sceneId}`],
      npcsAdd: scene.npcId ? [scene.npcId] : [],
    }),
  }
}

const interruptTriggers = [
  { commandId: 'martial_training', count: 2, sceneId: 'training_challenge' },
  { commandId: 'martial_training', count: 5, sceneId: 'deserter_at_gate' },
  { commandId: 'study_statecraft', count: 2, sceneId: 'missing_grain_entry' },
  { commandId: 'study_statecraft', count: 4, sceneId: 'forbidden_memorial' },
  { commandId: 'earn_money', count: 2, sceneId: 'false_coin_customer' },
  { commandId: 'earn_money', count: 4, sceneId: 'refugee_wagon' },
  { commandId: 'build_connections', count: 2, sceneId: 'clerks_drinking_debt' },
  { commandId: 'build_connections', count: 3, sceneId: 'two_invitations' },
  { commandId: 'seek_office', count: 2, sceneId: 'seal_without_name' },
  { commandId: 'seek_office', count: 3, sceneId: 'tax_register' },
  { commandId: 'relieve_people', count: 2, sceneId: 'widows_petition' },
  { commandId: 'relieve_people', count: 4, sceneId: 'children_under_cart' },
  { commandId: 'introduction_letter', count: 1, sceneId: 'letter_author' },
  { commandId: 'superiors_mission', count: 1, sceneId: 'mission_dispatch' },
] as const

const rippleSchedule = [
  { year: 190, month: 4, sceneId: 'relocation_procession' },
  { year: 190, month: 7, sceneId: 'debased_wuzhu' },
  { year: 191, month: 3, sceneId: 'seal_rumor' },
  { year: 191, month: 6, sceneId: 'mei_conscription' },
] as const

function buildInterruptScene(
  context: ChanganContext,
  sceneId: string,
): ChanganScene | null {
  const met = (npcId: ChanganNpcId) =>
    (context.campaign.encounteredNpcIds ?? []).includes(npcId)
  const scenes: Record<string, () => ChanganScene> = {
    training_challenge: () => ({
      id: sceneId,
      kind: 'interrupt',
      kicker: '수련 중 인터럽트 · 연무장',
      title: '오장 마흥이 목검을 던지다',
      paragraphs: [
        '평소처럼 대열을 따라 돌던 중 수비대 오장 마흥이 훈련을 멈춰 세웠다.',
        '그는 가장 거친 병사 하나를 가리키고 네 발밑에 목검을 던졌다.',
      ],
      quote: '“동작은 외웠군. 맞아도 다시 설 수 있는지는 아직 모르겠다.”',
      question: '사람들이 지켜보는 첫 대련을 어떻게 치를까?',
      npcId: 'ma_heung',
      choices: [
        choice(
          'accept',
          '정면',
          '목검을 집어 든다',
          '힘으로 실력을 증명한다.',
          '쓰러져도 일어났다',
          '상대의 어깨를 먼저 쳤다. 마흥은 짧게 고개를 끄덕였다.',
          ['무력 +2', '서량군 +2', '마흥을 만남'],
          { stats: { martial: 2, health: -5 }, factions: { liang: 2 } },
        ),
        choice(
          'observe',
          '관찰',
          '상대의 발부터 살핀다',
          '지략으로 빈틈을 찾아 한 번만 움직인다.',
          '한 번의 빈틈',
          '상대가 오른발에 힘을 싣는 순간 옆으로 빠져 목검을 목에 댔다.',
          ['지략 +2', '통솔 +1', '마흥을 만남'],
          { stats: { intelligence: 2, leadership: 1 } },
        ),
        choice(
          'decline',
          '거절',
          '오늘은 물러선다',
          '체력을 아끼되 군영의 평가는 내려놓는다.',
          '칼을 들지 않은 날',
          '비웃음이 뒤따랐지만 몸은 상하지 않았다. 마흥은 이유를 묻지 않았다.',
          ['체력 +3', '서량군 −1'],
          { stats: { health: 3, stress: -2 }, factions: { liang: -1 } },
        ),
      ],
    }),
    deserter_at_gate: () => ({
      id: sceneId,
      kind: 'interrupt',
      kicker: '수련 중 인터럽트 · 북문',
      title: '갑옷을 버린 병사',
      paragraphs: [
        '훈련을 마치고 북문을 지나는데 서량군 병사 하나가 갑옷을 벗어 수레 밑에 숨겼다.',
        '그의 뒤에는 굶주린 아내와 아이가 기다리고 있었다.',
      ],
      question: '탈영병을 발견한 사실을 어떻게 처리할까?',
      npcId: 'ma_heung',
      choices: [
        choice(
          'report',
          '군율',
          '마흥에게 보고한다',
          '군율을 지켜 지휘관의 신뢰를 얻는다.',
          '군율의 이름',
          '마흥은 병사를 끌고 갔지만 아이에게 곡식 한 자루를 남겼다.',
          ['서량군 +4', '통솔 +2', '민심 −2'],
          { stats: { leadership: 2 }, factions: { liang: 4, people: -2 } },
        ),
        choice(
          'hide',
          '연민',
          '가족을 성 밖으로 숨긴다',
          '발각 위험을 감수하고 탈출로를 연다.',
          '열린 작은 문',
          '교대 종이 울리기 직전 가족은 어둠 속으로 사라졌다.',
          ['민심 +5', '인망 +2', '서량군 −3'],
          {
            stats: { charisma: 2, stress: 4 },
            factions: { people: 5, liang: -3 },
          },
        ),
        choice(
          'recruit',
          '거래',
          '내 사람으로 남긴다',
          '탈영을 덮는 대신 훗날 명령을 따르게 한다.',
          '빚진 병사',
          '병사는 무릎을 꿇고 이름을 말했다. 이제 군영 안에 네게 빚진 눈이 하나 생겼다.',
          ['영향력 +2', '비밀 병사 인연'],
          { influence: 2, flagsAdd: ['contact:indebted_soldier'] },
        ),
      ],
    }),
    missing_grain_entry: () => ({
      id: sceneId,
      kind: 'interrupt',
      kicker: '학문 중 인터럽트 · 관청 서고',
      title: '장부에서 사라진 곡식',
      paragraphs: [
        '서리 진공이 내민 창고 장부에는 어제까지 있던 곡식 삼백 석이 통째로 지워져 있었다.',
        '먹을 묻힌 흔적은 새것이고 서명은 서량군 장교의 것이었다.',
      ],
      quote: '“글을 읽는다는 건, 지워진 것도 읽는 일이지.”',
      question: '이 빈칸을 누구에게 보여줄까?',
      npcId: 'jin_gong',
      choices: [
        choice(
          'copy',
          '증거',
          '몰래 한 부 베껴 둔다',
          '당장은 침묵하고 훗날 쓸 증거를 만든다.',
          '두 번째 장부',
          '진공은 말없이 종이를 접어 네 소매 안에 넣었다.',
          ['지략 +2', '곡식 횡령 증거', '진공을 만남'],
          { stats: { intelligence: 2 }, flagsAdd: ['evidence:missing_grain'] },
        ),
        choice(
          'court',
          '고발',
          '조정 관리에게 올린다',
          '조정의 신뢰를 얻지만 서량군의 눈에 띈다.',
          '궁문을 넘은 장부',
          '문서는 접수됐고 같은 날 군영에서 네 이름을 묻기 시작했다.',
          ['조정 +4', '서량군 −3', '스트레스 +3'],
          { stats: { stress: 3 }, factions: { court: 4, liang: -3 } },
        ),
        choice(
          'sell',
          '거래',
          '장교에게 돌려주고 값을 받는다',
          '증거를 돈으로 바꾼다.',
          '사라진 빈칸',
          '장교는 웃으며 장부를 태웠다. 진공은 그 불빛에서 네 얼굴을 오래 바라봤다.',
          ['금전 +18', '서량군 +2', '조정 −3'],
          { stats: { gold: 18 }, factions: { liang: 2, court: -3 } },
        ),
      ],
    }),
    forbidden_memorial: () => ({
      id: sceneId,
      kind: 'interrupt',
      kicker: '학문 중 인터럽트 · 봉인된 문서',
      title: '읽어서는 안 되는 상소',
      paragraphs: [
        '폐기 문서를 정리하다 동탁의 폭정을 정면으로 비판한 상소문을 발견했다.',
        '글쓴이의 이름은 칼로 긁혀 있었지만 문장은 아직 살아 있었다.',
      ],
      question: '이 위험한 문장을 어떻게 남길까?',
      npcId: 'seo_mun',
      choices: [
        choice(
          'memorize',
          '기억',
          '문장을 외우고 태운다',
          '증거는 없애고 생각만 가져간다.',
          '재가 된 문장',
          '불길은 종이를 삼켰지만 한 문장도 잊히지 않았다.',
          ['지략 +3', '금지된 문장 기억'],
          {
            stats: { intelligence: 3 },
            flagsAdd: ['knowledge:forbidden_memorial'],
          },
        ),
        choice(
          'smuggle',
          '보존',
          '궁문 밖으로 빼돌린다',
          '충신파에 전할 기록을 남긴다.',
          '소매 속의 상소',
          '궁문 낭관 서문이 못 본 척 한 걸음 비켜섰다.',
          ['조정 +5', '서량군 −3', '서문을 만남'],
          { factions: { court: 5, liang: -3 }, npcsAdd: ['seo_mun'] },
        ),
        choice(
          'destroy',
          '안전',
          '이름까지 완전히 지운다',
          '위험을 피하고 검열관의 신뢰를 얻는다.',
          '깨끗해진 책상',
          '다음 날 검열관은 네 책상만 조사하지 않았다.',
          ['서량군 +3', '스트레스 −3'],
          { stats: { stress: -3 }, factions: { liang: 3 } },
        ),
      ],
    }),
    false_coin_customer: () => ({
      id: sceneId,
      kind: 'interrupt',
      kicker: '생계 중 인터럽트 · 남시',
      title: '저울 위의 가벼운 동전',
      paragraphs: [
        '상단 행수 이란이 손님이 낸 오수전을 저울에 올렸다.',
        '겉모양은 같았지만 무게는 절반뿐이었다. 손님은 그 돈밖에 없다며 약재를 놓지 않았다.',
      ],
      quote: '“돈의 값과 사람 목숨의 값이 언제부터 같았지?”',
      question: '가벼운 동전을 받을까?',
      npcId: 'yi_ran',
      choices: [
        choice(
          'accept',
          '인정',
          '제값으로 받아준다',
          '손해를 감수하고 거래를 성사시킨다.',
          '가벼운 돈, 무거운 이름',
          '손님은 약재를 품고 골목 사람들에게 네 이름을 전했다.',
          ['금전 −5', '민심 +4', '인망 +2'],
          { stats: { gold: -5, charisma: 2 }, factions: { people: 4 } },
        ),
        choice(
          'refuse',
          '원칙',
          '곡식이나 물건을 요구한다',
          '악화를 거부하고 실물로 값을 받는다.',
          '동전 대신 곡식',
          '이란은 고개를 끄덕이며 네 몫의 곡식을 따로 묶었다.',
          ['식량 +6', '상단 인맥', '이란을 만남'],
          { food: 6, flagsAdd: ['contact:western_caravan'] },
        ),
        choice(
          'profit',
          '투기',
          '악화를 싸게 모아 다시 푼다',
          '혼란을 이용해 큰돈을 번다.',
          '악화 장사',
          '숫자는 늘었지만 다음 장날 곡식값은 더 올랐다.',
          ['금전 +20', '민심 −4', '스트레스 +2'],
          { stats: { gold: 20, stress: 2 }, factions: { people: -4 } },
        ),
      ],
    }),
    refugee_wagon: () => ({
      id: sceneId,
      kind: 'interrupt',
      kicker: '생계 중 인터럽트 · 천도 행렬',
      title: '짐수레 아래의 아이',
      paragraphs: [
        '낙양에서 온 짐수레를 내리던 중 바닥 아래에서 작은 기침 소리가 났다.',
        '피난민 아이 연화가 검문을 피해 빈 상자 사이에 숨어 있었다.',
      ],
      question: '상단의 짐과 아이 중 무엇을 먼저 지킬까?',
      npcId: 'yeonhwa',
      choices: [
        choice(
          'hide_child',
          '보호',
          '아이를 내 짐꾼으로 숨긴다',
          '상단의 벌금을 감수하고 아이를 장안 안으로 들인다.',
          '새로운 작은 짐꾼',
          '연화는 네 거처와 시장 사이의 가장 빠른 길을 하루 만에 외웠다.',
          ['민심 +5', '금전 −8', '연화를 만남'],
          {
            stats: { gold: -8 },
            factions: { people: 5 },
            flagsAdd: ['contact:yeonhwa_network'],
          },
        ),
        choice(
          'report_child',
          '규칙',
          '검문병에게 알린다',
          '거래 허가를 지키고 상단의 신뢰를 얻는다.',
          '검문소에 남은 아이',
          '수레는 통과했지만 연화의 눈이 오래 뒤따랐다.',
          ['금전 +12', '서량군 +2', '민심 −3'],
          { stats: { gold: 12 }, factions: { liang: 2, people: -3 } },
        ),
        choice(
          'bargain',
          '협상',
          '아이의 노동값을 대신 치른다',
          '돈으로 검문과 상단을 모두 설득한다.',
          '값을 치른 자유',
          '이란은 돈을 세지 않고 연화에게 따뜻한 죽부터 건넸다.',
          ['금전 −12', '인망 +3', '상단·연화 인연'],
          {
            stats: { gold: -12, charisma: 3 },
            flagsAdd: ['contact:yeonhwa_network', 'contact:western_caravan'],
          },
        ),
      ],
    }),
    clerks_drinking_debt: () => ({
      id: sceneId,
      kind: 'interrupt',
      kicker: '인맥 중 인터럽트 · 뒷골목 술집',
      title: '술값을 내지 못한 서리',
      paragraphs: [
        '술집 주인이 늙은 서리 진공의 소매를 붙잡았다.',
        '진공의 품에서는 돈 대신 관청 출입패와 낡은 장부 조각이 떨어졌다.',
      ],
      question: '그의 술값과 체면을 어떻게 처리할까?',
      npcId: 'jin_gong',
      choices: [
        choice(
          'pay',
          '호의',
          '말없이 술값을 대신 낸다',
          '돈을 잃고 오래 남을 빚을 만든다.',
          '한 잔의 빚',
          '진공은 고맙다는 말 대신 다음 날 관청 뒷문 시간을 알려줬다.',
          ['금전 −8', '조정 +2', '진공을 만남'],
          {
            stats: { gold: -8 },
            factions: { court: 2 },
            flagsAdd: ['contact:jin_gong_trust'],
          },
        ),
        choice(
          'work',
          '중재',
          '장부 정리로 술값을 갚게 한다',
          '술집과 서리 모두 체면을 지키게 한다.',
          '장부로 갚은 술',
          '네 중재로 싸움은 끝났고 두 사람 모두 네 이름을 기억했다.',
          ['인망 +3', '영향력 +1'],
          { stats: { charisma: 3 }, influence: 1 },
        ),
        choice(
          'take_pass',
          '약점',
          '출입패를 담보로 가져간다',
          '관청의 문을 열 열쇠를 손에 넣지만 진공의 신뢰를 잃는다.',
          '담보가 된 출입패',
          '진공의 얼굴에서 취기가 사라졌다.',
          ['관청 출입패', '지략 +1', '조정 −1'],
          {
            stats: { intelligence: 1 },
            factions: { court: -1 },
            flagsAdd: ['item:office_pass'],
          },
        ),
      ],
    }),
    two_invitations: () => ({
      id: sceneId,
      kind: 'interrupt',
      kicker: '인맥 중 인터럽트 · 같은 시각의 두 초대',
      title: '궁정의 술상과 군영의 고기',
      paragraphs: [
        '같은 저녁, 궁문 낭관과 서량군 오장이 각각 사람을 보냈다.',
        '두 자리에 모두 갈 수는 없고 어느 쪽을 택했는지는 반드시 소문난다.',
      ],
      question: '오늘 밤 누구의 이름 옆에 앉을까?',
      choices: [
        choice(
          'court',
          '조정',
          '궁정의 술상으로 간다',
          '충신파의 말과 조정 인맥을 얻는다.',
          '낮은 목소리의 술상',
          '웃음이 잦아든 뒤 왕윤의 이름이 처음으로 나왔다.',
          ['조정 +5', '서량군 −2', '왕윤 소문'],
          { factions: { court: 5, liang: -2 }, flagsAdd: ['rumor:wang_yun'] },
        ),
        choice(
          'liang',
          '군영',
          '군영의 화톳불로 간다',
          '서량군 내부의 인정과 군사 정보를 얻는다.',
          '화톳불 옆의 자리',
          '술이 돌자 미오로 옮길 군량의 수량이 입에서 흘러나왔다.',
          ['서량군 +5', '조정 −2', '미오 군량 정보'],
          {
            factions: { liang: 5, court: -2 },
            flagsAdd: ['rumor:mei_supplies'],
          },
        ),
        choice(
          'both',
          '중개',
          '두 사람을 내 술자리로 부른다',
          '지략과 인망으로 위험한 중립을 시도한다.',
          '한 상에 앉은 두 편',
          '칼자루에 손이 올라갔지만 네 이야기 하나가 밤을 넘겼다.',
          ['영향력 +3', '조정 +2', '서량군 +2', '스트레스 +5'],
          {
            stats: { stress: 5 },
            factions: { court: 2, liang: 2 },
            influence: 3,
          },
        ),
      ],
    }),
    seal_without_name: () => ({
      id: sceneId,
      kind: 'interrupt',
      kicker: '관직 중 인터럽트 · 빈 명령서',
      title: '이름이 없는 관인',
      paragraphs: [
        '상관이 빈 징발 명령서와 관인을 책상에 두고 자리를 비웠다.',
        '도장 하나면 누구의 수레든 세우고 누구의 곡식이든 가져올 수 있다.',
      ],
      question: '빌린 권력을 어디에 사용할까?',
      npcId: 'seo_mun',
      choices: [
        choice(
          'return',
          '절제',
          '손대지 않고 돌려놓는다',
          '당장의 이익보다 신뢰를 택한다.',
          '찍히지 않은 도장',
          '상관은 아무 말 없이 다음 달 임무 명단에 네 이름을 올렸다.',
          ['조정 +3', '영향력 +1', '서문을 만남'],
          { factions: { court: 3 }, influence: 1 },
        ),
        choice(
          'grain',
          '구휼',
          '버려진 군량을 피난민에게 돌린다',
          '관인을 이용해 곡식 수레의 목적지를 바꾼다.',
          '바뀐 목적지',
          '곡식은 남시로 향했고 장부에는 군영 창고라 적혔다.',
          ['민심 +6', '식량 +5', '서량군 −3'],
          {
            food: 5,
            factions: { people: 6, liang: -3 },
            flagsAdd: ['crime:redirected_grain'],
          },
        ),
        choice(
          'bribe',
          '사익',
          '상인의 통행증을 찍어준다',
          '권력을 현금으로 바꾼다.',
          '도장의 값',
          '상인은 금전을 남겼고 출입 기록에는 네 필체가 남았다.',
          ['금전 +25', '영향력 +2', '민심 −2'],
          {
            stats: { gold: 25 },
            influence: 2,
            factions: { people: -2 },
            flagsAdd: ['crime:sold_seal'],
          },
        ),
      ],
    }),
    tax_register: () => ({
      id: sceneId,
      kind: 'interrupt',
      kicker: '관직 중 인터럽트 · 징세 명부',
      title: '이미 죽은 사람들의 세금',
      paragraphs: [
        '징세 명부 절반은 낙양에서 오는 길에 죽은 사람들의 이름이었다.',
        '상관은 숫자만 채우면 된다며 살아남은 가족에게 몫을 나누라고 했다.',
      ],
      question: '비어 버린 세금을 어떻게 채울까?',
      npcId: 'maehwa',
      choices: [
        choice(
          'obey',
          '복종',
          '가족들에게 그대로 걷는다',
          '명령을 완수하고 관직 경험을 얻는다.',
          '채워진 세금함',
          '관청은 만족했고 남시 노파 매화는 네 얼굴을 기억했다.',
          ['금전 +10', '조정 +4', '민심 −6'],
          { stats: { gold: 10 }, factions: { court: 4, people: -6 } },
        ),
        choice(
          'rewrite',
          '조작',
          '죽은 이름을 장부에서 지운다',
          '지략으로 총액을 줄이고 책임을 감춘다.',
          '가벼워진 명부',
          '진공의 낡은 계산법이 빈칸을 자연스럽게 숨겼다.',
          ['지략 +2', '민심 +5', '조정 −1'],
          {
            stats: { intelligence: 2 },
            factions: { people: 5, court: -1 },
            flagsAdd: ['record:reduced_tax'],
          },
        ),
        choice(
          'pay',
          '대납',
          '내 돈으로 부족분을 메운다',
          '재산을 써서 명령과 민심을 모두 지킨다.',
          '이름 없는 대납',
          '매화는 누가 냈는지 묻지 않았지만 이미 알고 있었다.',
          ['금전 −20', '조정 +2', '민심 +6', '매화를 만남'],
          { stats: { gold: -20 }, factions: { court: 2, people: 6 } },
        ),
      ],
    }),
    widows_petition: () => ({
      id: sceneId,
      kind: 'interrupt',
      kicker: '민심 중 인터럽트 · 남시',
      title: '노파 매화의 세 장짜리 이름표',
      paragraphs: [
        '매화는 부역에 끌려간 아들과 사라진 며느리, 굶는 손자의 이름을 차례로 내놓았다.',
        '관청은 세 사건을 서로 다른 창구로 보내며 아무것도 처리하지 않았다.',
      ],
      question: '세 이름 중 무엇부터 붙잡을까?',
      npcId: 'maehwa',
      choices: [
        choice(
          'son',
          '부역',
          '부역 명부부터 조사한다',
          '미오 징발대의 장부를 추적한다.',
          '지워지지 않은 이름',
          '아들은 아직 살아 있었고 미오 자재창고에 있다는 사실을 찾았다.',
          ['지략 +1', '민심 +4', '미오 인부 정보'],
          {
            stats: { intelligence: 1 },
            factions: { people: 4 },
            flagsAdd: ['clue:mei_workers'],
          },
        ),
        choice(
          'child',
          '생계',
          '손자에게 식량부터 준다',
          '가장 급한 굶주림을 막는다.',
          '오늘 밤의 죽',
          '매화는 빈 그릇을 씻어 직접 돌려주었다.',
          ['식량 −5', '인망 +3', '민심 +5'],
          { food: -5, stats: { charisma: 3 }, factions: { people: 5 } },
        ),
        choice(
          'all',
          '책임',
          '세 사건을 모두 맡는다',
          '돈과 시간을 크게 써서 가족 전체를 돕는다.',
          '한 가족의 기록',
          '며느리는 피난민 숙소에서 찾았고 아들의 생사도 확인했다.',
          ['금전 −15', '식량 −5', '민심 +9', '매화를 만남'],
          {
            stats: { gold: -15, stress: 5 },
            food: -5,
            factions: { people: 9 },
            flagsAdd: ['contact:maehwa_family'],
          },
        ),
      ],
    }),
    children_under_cart: () => ({
      id: sceneId,
      kind: 'interrupt',
      kicker: '민심 중 인터럽트 · 빈민가',
      title: '수레 밑에서 이어지는 소문',
      paragraphs: [
        '연화와 아이들이 네가 나눠준 곡식 수레 아래 모여 있었다.',
        '아이들은 서량군 순찰보다 빠르게 움직였고 어느 창고가 비었는지까지 알고 있었다.',
      ],
      question: '아이들의 연락망을 어떻게 대할까?',
      npcId: 'yeonhwa',
      choices: [
        choice(
          'protect',
          '보호',
          '소문을 묻지 않고 먹인다',
          '아이들을 정보원이 아닌 사람으로 대한다.',
          '묻지 않은 대가',
          '연화는 네가 묻지 않았기에 오히려 가장 중요한 소문 하나를 남겼다.',
          ['민심 +6', '식량 −6', '연화를 만남'],
          {
            food: -6,
            factions: { people: 6 },
            flagsAdd: ['contact:yeonhwa_trust'],
          },
        ),
        choice(
          'network',
          '조직',
          '정식 연락망을 만든다',
          '아이들의 발을 정보망으로 바꾼다.',
          '골목의 눈',
          '그날부터 붉은 천 조각 하나가 위험한 골목을 표시했다.',
          ['영향력 +3', '파동 정보 향상', '스트레스 +2'],
          {
            influence: 3,
            stats: { stress: 2 },
            flagsAdd: ['network:market_children'],
          },
        ),
        choice(
          'dismiss',
          '거절',
          '위험한 일에서 떼어놓는다',
          '정보는 포기하고 아이들을 안전한 숙소로 보낸다.',
          '조용해진 수레 밑',
          '소문은 줄었지만 아이들이 다칠 가능성도 줄었다.',
          ['인망 +2', '스트레스 −3'],
          { stats: { charisma: 2, stress: -3 } },
        ),
      ],
    }),
    letter_author: () => ({
      id: sceneId,
      kind: 'interrupt',
      kicker: '고급 기회 · 소개장',
      title: '누가 네 이름을 써 줄 것인가',
      paragraphs: [
        '소개장에 필요한 건 종이와 먹이 아니라 남의 신용이었다.',
        '진공과 마흥, 상단 행수 이란 가운데 누구의 이름을 빌리느냐에 따라 열리는 문도 달라진다.',
      ],
      question: '첫 소개장을 누구에게 부탁할까?',
      choices: [
        choice(
          'jin_gong',
          '관청',
          '서리 진공의 붓을 빌린다',
          '관청과 학문 사다리에 강한 소개장을 받는다.',
          '진공이 쓴 한 줄',
          '“낭관 하나가 조정에 있다는 건 나쁘지 않지.” 진공은 이름보다 오래된 관인을 찍었다.',
          ['소개장 · 관청', '조정 +4', '진공 인연'],
          {
            factions: { court: 4 },
            flagsAdd: ['letter:court'],
            npcsAdd: ['jin_gong'],
          },
        ),
        {
          ...choice(
            'ma_heung',
            '군영',
            '오장 마흥의 보증을 받는다',
            '군영과 호위 직업에 강한 소개장을 받는다.',
            '마흥의 군영 보증',
            '마흥은 글 대신 수비대 명부 한쪽에 네 이름을 직접 적었다.',
            ['소개장 · 군영', '서량군 +4', '마흥 인연'],
            {
              factions: { liang: 4 },
              flagsAdd: ['letter:military'],
              npcsAdd: ['ma_heung'],
            },
          ),
          requirement: '마흥과 먼저 만나야 함',
          locked: !met('ma_heung'),
        },
        {
          ...choice(
            'yi_ran',
            '상단',
            '행수 이란의 거래표를 받는다',
            '상단과 요인 호위에 강한 소개장을 받는다.',
            '이란의 거래표',
            '이란은 네 이름 옆에 “빚을 갚는 사람”이라고 덧붙였다.',
            ['소개장 · 상단', '금전 +8', '이란 인연'],
            {
              stats: { gold: 8 },
              flagsAdd: ['letter:merchant'],
              npcsAdd: ['yi_ran'],
            },
          ),
          requirement: '이란과 먼저 만나야 함',
          locked: !met('yi_ran'),
        },
      ],
    }),
    mission_dispatch: () => ({
      id: sceneId,
      kind: 'interrupt',
      kicker: '고급 기회 · 상관의 임무',
      title: '봉인된 문서와 울고 있는 짐꾼',
      paragraphs: [
        '첫 임무는 봉인 문서를 궁문까지 호송하는 일이었다.',
        '출발 직전 문서 수레에 깔린 짐꾼이 비명을 질렀고 상관은 시간을 지키라고 재촉했다.',
      ],
      question: '임무와 사람 중 무엇을 먼저 움직일까?',
      npcId: 'seo_mun',
      choices: [
        choice(
          'mission',
          '명령',
          '문서부터 호송한다',
          '정해진 시각을 지켜 관직 평가를 얻는다.',
          '늦지 않은 문서',
          '궁문은 제시간에 열렸고 뒤에 남은 짐꾼은 다리를 쓰지 못하게 됐다.',
          ['조정 +5', '통솔 +1', '민심 −3'],
          { stats: { leadership: 1 }, factions: { court: 5, people: -3 } },
        ),
        choice(
          'worker',
          '구조',
          '짐꾼을 먼저 꺼낸다',
          '지각을 감수하고 사람을 구한다.',
          '늦은 호송',
          '서문이 궁문을 조금 늦게 닫아 주었다.',
          ['민심 +5', '조정 −1', '서문을 만남'],
          { factions: { people: 5, court: -1 }, npcsAdd: ['seo_mun'] },
        ),
        choice(
          'split',
          '지휘',
          '호송대와 구조 인원을 나눈다',
          '통솔로 두 일을 동시에 처리한다.',
          '둘로 나뉜 명령',
          '문서도 사람도 제자리를 찾았다. 상관은 우연이라 했지만 병사들은 네 명령을 기억했다.',
          ['통솔 +2', '조정 +2', '민심 +2', '스트레스 +3'],
          {
            stats: { leadership: 2, stress: 3 },
            factions: { court: 2, people: 2 },
          },
        ),
      ],
    }),
  }
  return scenes[sceneId]?.() ?? null
}

function buildRippleScene(
  _context: ChanganContext,
  sceneId: string,
): ChanganScene | null {
  const scenes: Record<string, () => ChanganScene> = {
    relocation_procession: () => ({
      id: sceneId,
      kind: 'ripple',
      kicker: '역사의 잔물결 · 190년 4월',
      title: '불탄 낙양에서 사람들이 밀려오다',
      paragraphs: [
        '황제의 수레 뒤로 관리와 군대, 짐수레, 맨발의 피난민이 끝없이 이어졌다.',
        '장안 성문은 귀한 사람에게 먼저 열렸고 해가 지자 수백 명이 성 밖에 남았다.',
      ],
      question: '새로운 황도의 첫날 밤, 어디에 설까?',
      npcId: 'yeonhwa',
      choices: [
        choice(
          'gate',
          '구호',
          '성문 밖에 죽을 푼다',
          '재산을 써서 피난민을 돕는다.',
          '성문 밖의 첫 가마솥',
          '연화라는 아이가 빈 그릇을 모으며 네 이름을 물었다.',
          ['금전 −12', '식량 −6', '민심 +8', '연화를 만남'],
          { stats: { gold: -12 }, food: -6, factions: { people: 8 } },
        ),
        choice(
          'court',
          '궁정',
          '천도 문서를 나른다',
          '조정의 혼란을 기회로 궁문 안에 자리를 만든다.',
          '황도의 첫 문서',
          '궁문 낭관 서문이 네게 다음 출입 시각을 알려줬다.',
          ['조정 +6', '영향력 +2', '서문을 만남'],
          { factions: { court: 6 }, influence: 2, npcsAdd: ['seo_mun'] },
        ),
        choice(
          'market',
          '장사',
          '빈집과 짐수레를 중개한다',
          '밀려든 수요를 돈으로 바꾼다.',
          '천도 특수',
          '하룻밤에 큰돈을 벌었지만 남시의 집값도 함께 올랐다.',
          ['금전 +25', '민심 −4', '상업 정보'],
          {
            stats: { gold: 25 },
            factions: { people: -4 },
            flagsAdd: ['knowledge:relocation_market'],
          },
        ),
      ],
    }),
    debased_wuzhu: () => ({
      id: sceneId,
      kind: 'ripple',
      kicker: '역사의 잔물결 · 190년 7월',
      title: '오수전이 저울에서 반 토막 나다',
      paragraphs: [
        '관청이 새 동전을 한 자루씩 풀었지만 시장 사람들은 받기를 거부했다.',
        '어제 모은 돈으로 오늘 살 수 있는 곡식은 절반뿐이었다.',
      ],
      quote:
        '이란이 얇은 동전을 손가락으로 튕겼다. “숫자는 그대로인데 모두 가난해졌군.”',
      question: '가벼워진 돈 앞에서 무엇을 지킬까?',
      npcId: 'yi_ran',
      choices: [
        choice(
          'food',
          '비축',
          '금전을 식량으로 바꾼다',
          '손해를 감수하고 실물을 확보한다.',
          '곡식으로 바뀐 재산',
          '돈주머니는 가벼워졌지만 창고는 겨울을 버틸 만큼 찼다.',
          ['금전 −25', '식량 +18', '이란을 만남'],
          { stats: { gold: -25 }, food: 18 },
        ),
        choice(
          'coins',
          '투기',
          '악화를 대량으로 받아들인다',
          '명목상 큰돈을 벌고 물가 위험을 감수한다.',
          '자루 가득한 악화',
          '금전 수치는 늘었지만 남시는 네 거래를 곱게 보지 않았다.',
          ['금전 +35', '민심 −5'],
          {
            stats: { gold: 35 },
            factions: { people: -5 },
            flagsAdd: ['economy:held_debased_coin'],
          },
        ),
        choice(
          'ledger',
          '분석',
          '가격과 무게를 모두 기록한다',
          '당장 이익보다 앞으로의 시세 우위를 택한다.',
          '첫 물가 장부',
          '이란은 네 장부 한쪽에 서역 은화의 환율을 적어줬다.',
          ['지략 +3', '물가 장부 즉시 해금', '이란 인연'],
          {
            stats: { intelligence: 3 },
            flagsAdd: ['knowledge:coin_debasement'],
          },
        ),
      ],
    }),
    seal_rumor: () => ({
      id: sceneId,
      kind: 'ripple',
      kicker: '역사의 잔물결 · 191년 3월',
      title: '손견이 옥새를 찾았다는 소문',
      paragraphs: [
        '낙양 폐허에 들어간 손견이 우물에서 황제의 옥새를 찾았다는 이야기가 장안을 뒤덮었다.',
        '같은 날 관청 전령은 그런 물건은 없었다고 단언했다.',
      ],
      question: '서로 다른 두 소문 가운데 무엇에 투자할까?',
      choices: [
        choice(
          'verify',
          '검증',
          '상단을 통해 출처를 추적한다',
          '돈을 써서 관동의 여러 증언을 비교한다.',
          '세 개의 서로 다른 옥새',
          '이야기는 모두 달랐지만 누가 소문을 사고 있는지는 알게 됐다.',
          ['금전 −12', '지략 +2', '관동 +4', '옥새 정보'],
          {
            stats: { gold: -12, intelligence: 2 },
            factions: { coalition: 4 },
            flagsAdd: ['rumor:seal_investigated'],
          },
        ),
        choice(
          'spread',
          '선동',
          '소문을 더 크게 퍼뜨린다',
          '동탁 정권의 정통성을 흔든다.',
          '시장에 번진 옥새',
          '다음 날 아이들까지 옥새 노래를 불렀고 서량군은 노래한 사람을 잡기 시작했다.',
          ['민심 +4', '서량군 −4', '영향력 +2'],
          { factions: { people: 4, liang: -4 }, influence: 2 },
        ),
        choice(
          'ignore',
          '신중',
          '확인되지 않은 이야기에 돈을 걸지 않는다',
          '자원을 지키고 소문의 위험에서 빠진다.',
          '사지 않은 소문',
          '옥새 이야기는 남았지만 네 이름은 어느 장부에도 오르지 않았다.',
          ['스트레스 −3', '금전 +5'],
          { stats: { stress: -3, gold: 5 } },
        ),
      ],
    }),
    mei_conscription: () => ({
      id: sceneId,
      kind: 'ripple',
      kicker: '역사의 잔물결 · 191년 6월',
      title: '미오를 쌓을 이름을 내놓으라',
      paragraphs: [
        '서량군 징발대가 골목마다 장정의 이름을 요구했다.',
        '미오에는 수십 년치 곡식과 동탁의 재물이 쌓이고, 성벽을 쌓는 사람은 돌아오지 못한다는 소문이 돌았다.',
      ],
      question: '징발 명부가 네 앞에 놓였을 때 어떻게 할까?',
      npcId: 'maehwa',
      choices: [
        choice(
          'assist',
          '협력',
          '징발대의 명부를 정리한다',
          '서량군의 신뢰와 돈을 얻는다.',
          '완성된 징발 명부',
          '마흥은 수고비를 건넸고 매화는 네 쪽을 보지 않았다.',
          ['금전 +20', '서량군 +6', '민심 −7'],
          { stats: { gold: 20 }, factions: { liang: 6, people: -7 } },
        ),
        choice(
          'erase',
          '저항',
          '골목 사람들의 이름을 지운다',
          '적발 위험을 감수하고 부역자를 숨긴다.',
          '비어 버린 골목 명부',
          '매화는 네가 지운 이름 수만큼 빈 그릇에 죽을 채웠다.',
          ['민심 +9', '서량군 −5', '스트레스 +6', '매화를 만남'],
          {
            stats: { stress: 6 },
            factions: { people: 9, liang: -5 },
            flagsAdd: ['resistance:mei_register'],
          },
        ),
        choice(
          'supply',
          '상업',
          '사람 대신 자재를 대겠다고 협상한다',
          '금전으로 인명을 대신하고 미오 공급망에 들어간다.',
          '사람 대신 목재',
          '사람 몇은 돌아왔지만 네 수레는 계속 미오로 향하게 됐다.',
          ['금전 −20', '서량군 +3', '민심 +4', '미오 거래망'],
          {
            stats: { gold: -20 },
            factions: { liang: 3, people: 4 },
            flagsAdd: ['trade:mei_supplies'],
          },
        ),
      ],
    }),
  }
  return scenes[sceneId]?.() ?? null
}

function choice(
  id: string,
  stance: string,
  title: string,
  description: string,
  resultTitle: string,
  outcome: string,
  changes: string[],
  effects: ChanganEffect,
): ChanganSceneChoice {
  return {
    id,
    stance,
    title,
    description,
    resultTitle,
    outcome,
    changes,
    effects,
  }
}

function commandCount(context: ChanganContext, commandId: string) {
  return context.campaign.commandHistory.filter(
    (record) => record.commandId === commandId,
  ).length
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

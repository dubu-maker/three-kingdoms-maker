import { useEffect, useMemo, useState } from 'react'
import {
  cities,
  getTalent,
  type CityId,
} from '@/features/character-creation/model/character-generation'
import { statLabels } from '@/features/character-creation/model/character-creation'
import { useGameStore } from '@/features/game/model/game-store'
import {
  buildLifeCardHand,
  getCardLocationName,
  lifeAxisLabels,
  lifeCardSlotLabels,
  type LifeAxisKey,
  type LifeCard,
} from '../model/life-cards'
import {
  getContinuationScene,
  getLocation,
  getMonthlyEventById,
  resolveEventChoice,
  type CoreStatKey,
  type EventContext,
  type LocationId,
  type MonthPhase,
  type MonthlyEvent,
  type OutcomeTier,
  type PhaseRecordSnapshot,
} from '../model/monthly-events'
import './monthly-life.css'

const coreStats: CoreStatKey[] = [
  'martial',
  'intelligence',
  'leadership',
  'charisma',
]

const phaseOrder: MonthPhase[] = ['early', 'middle', 'late']
const lifeAxisOrder: LifeAxisKey[] = [
  'learning',
  'people',
  'martial',
  'authority',
  'commerce',
  'wandering',
]
const phaseLabels: Record<MonthPhase, string> = {
  early: '상순',
  middle: '중순',
  late: '하순',
}
const outcomeTierLabels: Record<OutcomeTier, string> = {
  great_success: '뜻밖의 성과까지 거두었다',
  success: '행동이 뜻을 이루었다',
  partial_success: '대가를 치렀지만 앞으로 나아갔다',
  failure: '뜻대로 되지 않았지만 흔적은 남았다',
}

const monthTransitionLines: Record<LocationId, string> = {
  home: '낙양의 밤길에서 낯선 발소리가 자주 들리기 시작했다.',
  market: '성남의 쌀값이 조금 오르고 빈 수레가 늘어났다.',
  academy: '서책방마다 특정 글귀를 찾는 손님이 늘었다.',
  training_ground: '성문 근처의 순찰과 군용 물자 검사가 강화되었다.',
  government_office: '관청 앞에 세금 문제를 호소하는 사람이 늘어섰다.',
  inn: '객잔에는 북쪽에서 내려온 불길한 소문이 번지고 있다.',
  common_quarter: '약재와 곡식을 구하려는 사람들이 성남으로 몰렸다.',
  shrine: '누런 부적을 지닌 사람들이 조용히 서로를 알아보기 시작했다.',
  outskirts: '도성 밖에 머무는 유민과 표식 없는 수레가 늘어났다.',
}

const monthOmens = [
  '찬바람 속에서도 시장은 이른 새벽부터 소란스럽다.',
  '찬비가 사흘째 그치지 않는다.',
  '성벽 아래에 이름 모를 들꽃이 피기 시작했다.',
  '따뜻한 바람과 함께 먼 지방의 소식이 밀려온다.',
  '낮이 길어지고 거리의 사람들도 늦게까지 돌아다닌다.',
  '무더위에 우물가의 다툼이 잦아졌다.',
  '장맛비가 길을 진창으로 만들었다.',
  '창고의 곡식 냄새가 골목까지 퍼진다.',
  '아침저녁으로 서늘한 기운이 돈다.',
  '수확을 앞둔 들판과 달리 도성의 표정은 어둡다.',
  '첫서리가 내리고 장작값이 오르기 시작했다.',
  '긴 밤마다 성문의 경계 종이 자주 울린다.',
]

export function MonthlyLife() {
  const game = useGameStore()
  const startMonthlyActivity = useGameStore(
    (state) => state.startMonthlyActivity,
  )
  const applyMonthlyPhase = useGameStore((state) => state.applyMonthlyPhase)
  const closeMonth = useGameStore((state) => state.closeMonth)
  const keepLifeCard = useGameStore((state) => state.keepLifeCard)
  const redrawLifeCards = useGameStore((state) => state.redrawLifeCards)
  const [transition, setTransition] = useState<MonthTransitionState | null>(
    null,
  )

  const city = cities.find((item) => item.id === game.cityId) ?? cities[0]
  const cityId = city.id as CityId
  const context = useMemo<EventContext>(
    () => ({
      cityId,
      generationSeed: game.generationSeed ?? 0,
      elapsedMonths: game.elapsedMonths,
      stats: game.stats,
      completedEventIds: game.completedEventIds,
    }),
    [
      cityId,
      game.completedEventIds,
      game.elapsedMonths,
      game.generationSeed,
      game.stats,
    ],
  )

  const lifeCards = useMemo(
    () =>
      buildLifeCardHand({
        eventContext: context,
        lifeAxes: game.lifeAxes,
        fateBundleIds: game.fateBundleIds,
        redrawCount: game.cardRedrawCount,
        keptCard: game.keptLifeCard as LifeCard | null,
        recentCardIds: game.recentLifeCardIds,
      }),
    [
      context,
      game.cardRedrawCount,
      game.fateBundleIds,
      game.keptLifeCard,
      game.lifeAxes,
      game.recentLifeCardIds,
    ],
  )

  const openLifeCard = (card: LifeCard) => {
    startMonthlyActivity(card.locationId, card.eventId, card.id)
  }

  const selectChoice = (choiceId: string) => {
    if (!currentEvent) return
    applyMonthlyPhase(resolveEventChoice(currentEvent, choiceId, context))
  }

  const selectedLocationId = game.selectedLocationId as LocationId | null
  const rootEvent = useMemo(() => {
    if (!selectedLocationId || !game.activeEventId || game.monthReadyToClose) {
      return null
    }
    return getMonthlyEventById(selectedLocationId, game.activeEventId, context)
  }, [context, game.activeEventId, game.monthReadyToClose, selectedLocationId])
  const phaseSnapshots = game.phaseRecords.map<PhaseRecordSnapshot>(
    ({ phase, choiceId, outcomeTier }) => ({ phase, choiceId, outcomeTier }),
  )
  const currentEvent = useMemo(() => {
    if (!rootEvent) return null
    if (game.monthPhase === 'early') return rootEvent
    return getContinuationScene(rootEvent, game.monthPhase, phaseSnapshots)
  }, [game.monthPhase, phaseSnapshots, rootEvent])

  const startMonthTransition = () => {
    if (!game.lastMonthlyRecord || !selectedLocationId) return
    const nextDate = getNextDate(game.year, game.month)
    setTransition({
      fromYear: game.year,
      fromMonth: game.month,
      toYear: nextDate.year,
      toMonth: nextDate.month,
      worldLine: monthTransitionLines[selectedLocationId],
      omen: monthOmens[nextDate.month - 1]!,
    })
    closeMonth()
  }

  return (
    <main className="monthly-life">
      <MonthlyHeader year={game.year} month={game.month} />

      {game.monthReadyToClose && game.lastMonthlyRecord ? (
        <MonthlyResult
          record={game.lastMonthlyRecord}
          talentDiscovered={game.talentDiscovered}
          talentJustDiscovered={game.elapsedMonths === 2}
          talentName={getTalent(game.talentId)?.name}
          onClose={startMonthTransition}
        />
      ) : currentEvent ? (
        <EventView
          event={currentEvent}
          locationName={getLocation(currentEvent.locationId).names[cityId]}
          phase={game.monthPhase}
          completedPhases={game.phaseRecords.map((record) => record.phase)}
          stats={game.stats}
          onChoice={selectChoice}
        />
      ) : (
        <div className="monthly-layout">
          <LifeCardBoard
            cityId={cityId}
            cityName={city.name}
            cityProvince={city.province}
            cityDescription={city.description}
            cards={lifeCards}
            keptCardId={game.keptLifeCard?.id ?? null}
            redrawUsed={game.cardRedrawCount > 0}
            onSelect={openLifeCard}
            onKeep={keepLifeCard}
            onRedraw={redrawLifeCards}
          />
          <CharacterPanel />
        </div>
      )}

      {transition && (
        <MonthTransition
          state={transition}
          onFinish={() => setTransition(null)}
        />
      )}
    </main>
  )
}

function MonthlyHeader({ year, month }: { year: number; month: number }) {
  return (
    <header className="monthly-header">
      <div className="monthly-brand">
        <span aria-hidden="true">三</span>
        <div>
          <b>삼국지 메이커</b>
          <small>한 사람의 삶으로 다시 쓰는 난세</small>
        </div>
      </div>
      <div className="monthly-date" aria-label={`${year}년 ${month}월`}>
        <small>中平紀年</small>
        <strong>{year}</strong>
        <span>년</span>
        <strong>{month}</strong>
        <span>월</span>
      </div>
    </header>
  )
}

type LifeCardBoardProps = {
  cityId: CityId
  cityName: string
  cityProvince: string
  cityDescription: string
  cards: LifeCard[]
  keptCardId: string | null
  redrawUsed: boolean
  onSelect: (card: LifeCard) => void
  onKeep: (card: LifeCard) => void
  onRedraw: () => void
}

function LifeCardBoard({
  cityId,
  cityName,
  cityProvince,
  cityDescription,
  cards,
  keptCardId,
  redrawUsed,
  onSelect,
  onKeep,
  onRedraw,
}: LifeCardBoardProps) {
  return (
    <section className="life-card-board" aria-labelledby="life-card-title">
      <header className="life-card-board__intro">
        <div>
          <p>{cityProvince}</p>
          <h1 id="life-card-title">이번 달에 찾아온 네 갈래</h1>
          <blockquote>{cityDescription}</blockquote>
        </div>
        <div className="life-card-board__actions">
          <span>
            천명패 <b>4</b>
          </span>
          <button type="button" onClick={onRedraw} disabled={redrawUsed}>
            {redrawUsed ? '이번 달은 다시 물었다' : '천명을 다시 묻기'}
            <small>{redrawUsed ? '사용 완료' : '월 1회'}</small>
          </button>
        </div>
      </header>

      <div className="life-card-rules" aria-label="손패 구성 규칙">
        <span>회복의 길</span>
        <span>성장의 길</span>
        <span>시대의 움직임</span>
        <span>나만의 운명</span>
      </div>

      <div className="life-card-hand" aria-label={`${cityName}의 삶의 카드`}>
        {cards.map((card, index) => {
          const isKept = keptCardId === card.id
          return (
            <article
              key={card.id}
              className="life-card"
              data-slot={card.slot}
              data-kept={isKept || undefined}
              style={{ '--card-order': index } as React.CSSProperties}
            >
              <div className="life-card__face">
                <header>
                  <span>{lifeCardSlotLabels[card.slot]}</span>
                  <b>0{index + 1}</b>
                </header>
                <div className="life-card__symbol" aria-hidden="true">
                  {card.symbol}
                </div>
                <p className="life-card__location">
                  {getCardLocationName(card, cityId)}
                </p>
                <h2>{card.title}</h2>
                <p className="life-card__description">{card.description}</p>
                <div className="life-card__tags">
                  {card.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
                <dl>
                  <div>
                    <dt>전망</dt>
                    <dd data-outlook={card.outlook}>{card.outlook}</dd>
                  </div>
                  <div>
                    <dt>위험</dt>
                    <dd>{card.risk}</dd>
                  </div>
                </dl>
              </div>
              <button
                type="button"
                className="life-card__choose"
                onClick={() => onSelect(card)}
                aria-label={`${card.title} 선택`}
              >
                이 길을 택한다 <span aria-hidden="true">→</span>
              </button>
              <button
                type="button"
                className="life-card__keep"
                onClick={() => onKeep(card)}
                aria-pressed={isKept}
                aria-label={`${card.title} ${isKept ? '간직 취소' : '간직하기'}`}
              >
                <span aria-hidden="true">{isKept ? '◆' : '◇'}</span>
                {isKept ? '간직한 카드' : '다음 달까지 간직하기'}
              </button>
            </article>
          )
        })}
      </div>

      <p className="life-card-board__note">
        한 장을 고르면 그 장소에서 상순·중순·하순의 이야기가 이어진다. 고르지
        않은 한 장은 다음 달까지 간직할 수 있다.
      </p>
    </section>
  )
}

function CharacterPanel() {
  const game = useGameStore()
  const talent = game.talentDiscovered ? getTalent(game.talentId) : null

  return (
    <aside className="character-panel" aria-label="현재 육성 상태">
      <header>
        <span>人物錄</span>
        <small>{game.age}세</small>
      </header>
      <div className="character-panel__portrait" aria-hidden="true">
        <span>{game.gender === 'male' ? '男' : '女'}</span>
      </div>
      <div className="character-panel__name">
        <small>이번 달의 주인공</small>
        <strong>{game.characterName}</strong>
      </div>

      <dl className="character-panel__stats">
        {coreStats.map((key) => (
          <div key={key}>
            <dt>{statLabels[key]}</dt>
            <dd>
              <span style={{ width: `${game.stats[key]}%` }} />
              <b>{game.stats[key]}</b>
            </dd>
          </div>
        ))}
      </dl>

      <div className="condition-grid">
        <p>
          <span>체력</span>
          <strong>{game.stats.health}</strong>
        </p>
        <p>
          <span>스트레스</span>
          <strong>{game.stats.stress}</strong>
        </p>
        <p>
          <span>금전</span>
          <strong>{game.stats.gold}</strong>
        </p>
      </div>

      <div className="talent-panel" data-discovered={game.talentDiscovered}>
        <span>잠재 재능</span>
        <strong>
          {talent?.name ?? `${Math.max(0, 3 - game.elapsedMonths)}개월 뒤 발견`}
        </strong>
        {!game.talentDiscovered && (
          <div aria-label={`재능 발견까지 ${game.elapsedMonths}개월 진행`}>
            {[0, 1, 2].map((step) => (
              <i
                key={step}
                data-filled={step < game.elapsedMonths || undefined}
              />
            ))}
          </div>
        )}
      </div>

      <MonthProgress
        phase={game.monthPhase}
        completedPhases={game.phaseRecords.map((record) => record.phase)}
        hasLocation={game.selectedLocationId !== null}
      />

      <section className="life-axis-panel" aria-label="삶의 기울기">
        <header>
          <span>삶의 기울기</span>
          <small>앞으로 올 카드에 영향</small>
        </header>
        <div>
          {lifeAxisOrder.map((axis) => (
            <p key={axis}>
              <span>{lifeAxisLabels[axis]}</span>
              <i>
                <b
                  style={{
                    width: `${Math.min(100, game.lifeAxes[axis] * 12)}%`,
                  }}
                />
              </i>
              <strong>{game.lifeAxes[axis]}</strong>
            </p>
          ))}
        </div>
      </section>

      <div className="record-counts">
        <p>
          <span>인연</span>
          <b>{Object.keys(game.relationships).length}</b>
        </p>
        <p>
          <span>단서</span>
          <b>{game.clues.length}</b>
        </p>
        <p>
          <span>방문</span>
          <b>{game.visitedLocationIds.length}</b>
        </p>
      </div>
    </aside>
  )
}

type EventViewProps = {
  event: MonthlyEvent
  locationName: string
  phase: MonthPhase
  completedPhases: MonthPhase[]
  stats: ReturnType<typeof useGameStore.getState>['stats']
  onChoice: (choiceId: string) => void
}

function EventView({
  event,
  locationName,
  phase,
  completedPhases,
  stats,
  onChoice,
}: EventViewProps) {
  return (
    <div className="event-layout">
      <section className="event-page" aria-labelledby="event-title">
        <div className="event-location-lock">
          <span>이번 달의 행선지는 정해졌다</span>
          <b>{locationName}</b>
        </div>
        <header className="event-title-block">
          <div>
            <p>{event.kicker}</p>
            <h1 id="event-title">{event.title}</h1>
          </div>
          <span aria-hidden="true">{event.symbol}</span>
        </header>

        <div className="event-illustration" aria-hidden="true">
          <span>{event.symbol}</span>
        </div>

        <div className="event-copy">
          {event.intro.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        <div className="event-choices" aria-label="행동 선택">
          {event.choices.map((choice, index) => (
            <button
              key={choice.id}
              type="button"
              onClick={() => onChoice(choice.id)}
            >
              <span className="event-choice__number">0{index + 1}</span>
              <span className="event-choice__body">
                <strong>{choice.label}</strong>
                {choice.quote && <q>{choice.quote}</q>}
                <small>{choice.description}</small>
              </span>
              {choice.check && (
                <span className="event-choice__check">
                  <b>{statLabels[choice.check.stat]}</b>
                  <small>
                    {getCheckOutlook(
                      stats[choice.check.stat],
                      choice.check.difficulty,
                    )}
                    {choice.check.risk === '위험' && ' · 위험'}
                  </small>
                </span>
              )}
              <span className="event-choice__arrow" aria-hidden="true">
                →
              </span>
            </button>
          ))}
        </div>
      </section>

      <aside className="event-sidebar" aria-label="판정에 쓰이는 현재 능력치">
        <MonthProgress
          phase={phase}
          completedPhases={completedPhases}
          hasLocation
        />
        <span>현재 능력치</span>
        <dl>
          {coreStats.map((key) => (
            <div key={key}>
              <dt>{statLabels[key]}</dt>
              <dd>{stats[key]}</dd>
            </div>
          ))}
        </dl>
        <p>
          숫자는 결과를 보장하지 않아. 실패하더라도 경험과 이야기는 계속 남는다.
        </p>
      </aside>
    </div>
  )
}

type MonthProgressProps = {
  phase: MonthPhase
  completedPhases: MonthPhase[]
  hasLocation: boolean
}

function MonthProgress({
  phase,
  completedPhases,
  hasLocation,
}: MonthProgressProps) {
  return (
    <section className="month-progress" aria-label="이번 달의 시간">
      <header>
        <span>이번 달의 시간</span>
        <b>남은 시간 {3 - completedPhases.length}</b>
      </header>
      <ol>
        {phaseOrder.map((item) => {
          const completed = completedPhases.includes(item)
          const current = hasLocation && !completed && phase === item
          const status = completed
            ? '완료'
            : current
              ? '진행 중'
              : item === 'early' && !hasLocation
                ? '장소 선택'
                : '남음'

          return (
            <li
              key={item}
              data-status={
                completed ? 'completed' : current ? 'current' : 'pending'
              }
            >
              <i aria-hidden="true" />
              <span>{phaseLabels[item]}</span>
              <b>{status}</b>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

type MonthTransitionState = {
  fromYear: number
  fromMonth: number
  toYear: number
  toMonth: number
  worldLine: string
  omen: string
}

function MonthTransition({
  state,
  onFinish,
}: {
  state: MonthTransitionState
  onFinish: () => void
}) {
  useEffect(() => {
    const timer = window.setTimeout(onFinish, 1800)
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === ' ' ||
        event.key === 'Enter' ||
        event.key === 'Escape'
      ) {
        event.preventDefault()
        onFinish()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onFinish])

  return (
    <section className="month-transition" aria-label="새달로 넘어가는 중">
      <div className="month-transition__ink" aria-hidden="true" />
      <div className="month-transition__seal" aria-hidden="true">
        終
      </div>
      <p className="month-transition__closing">
        {state.fromMonth}월의 기록을 마치다
      </p>
      <p className="month-transition__world">{state.worldLine}</p>
      <div className="month-transition__date">
        <span>
          {state.fromYear}년 {state.fromMonth}월
        </span>
        <i aria-hidden="true">↓</i>
        <strong>
          {state.toYear}년 {state.toMonth}월
        </strong>
      </div>
      <p className="month-transition__omen">{state.omen}</p>
      <button type="button" onClick={onFinish}>
        클릭 또는 Space로 넘기기
      </button>
    </section>
  )
}

type MonthlyResultProps = {
  record: NonNullable<
    ReturnType<typeof useGameStore.getState>['lastMonthlyRecord']
  >
  talentDiscovered: boolean
  talentJustDiscovered: boolean
  talentName?: string
  onClose: () => void
}

function MonthlyResult({
  record,
  talentDiscovered,
  talentJustDiscovered,
  talentName,
  onClose,
}: MonthlyResultProps) {
  return (
    <section className="monthly-result" aria-labelledby="monthly-result-title">
      <div className="monthly-result__paper">
        <header>
          <p>
            {record.year}년 {record.month}월의 기록
          </p>
          <span>{record.locationName}</span>
        </header>
        <div className="monthly-result__seal" aria-hidden="true">
          記
        </div>
        <small>{outcomeTierLabels[record.outcomeTier]}</small>
        <h1 id="monthly-result-title">{record.eventTitle}</h1>
        <blockquote>{record.narrative}</blockquote>
        <div className="monthly-result__phases" aria-label="이달의 세 장면">
          {record.phaseSummaries.map((summary, index) => (
            <p key={`${summary}-${index}`}>
              <span>{phaseLabels[phaseOrder[index]!]}</span>
              {summary}
            </p>
          ))}
        </div>
        <p className="monthly-result__summary">{record.summary}</p>

        {talentJustDiscovered && (
          <div className="talent-reveal-note">
            <span>잠재 재능이 모습을 드러냈다</span>
            <strong>{talentName ?? '이름 붙일 수 없는 재능'}</strong>
          </div>
        )}

        <button type="button" onClick={onClose}>
          기록을 덮는다
          <span aria-hidden="true">→</span>
        </button>
      </div>

      <aside className="monthly-result__changes" aria-label="이번 달의 변화">
        <span>이번 달의 변화</span>
        <dl>
          {record.changeLabels.map((label, index) => {
            const [name, ...value] = label.split(/\s(?=[+-]|[^ ]+$)/)
            return (
              <div key={`${label}-${index}`}>
                <dt>{name}</dt>
                <dd>{value.join(' ')}</dd>
              </div>
            )
          })}
        </dl>
        <p>
          <span>잠재 재능</span>
          <b>{talentDiscovered ? '발견됨' : '흔적이 선명해짐'}</b>
        </p>
      </aside>
    </section>
  )
}

function getCheckOutlook(stat: number, difficulty: number) {
  const difference = stat - difficulty
  if (difference >= 2) return '유리'
  if (difference <= -2) return '불리'
  return '보통'
}

function getNextDate(year: number, month: number) {
  return month === 12
    ? { year: year + 1, month: 1 }
    : { year, month: month + 1 }
}

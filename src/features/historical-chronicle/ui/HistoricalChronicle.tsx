import { useEffect, useMemo, useState } from 'react'
import { cities } from '@/features/character-creation/model/character-generation'
import { useGameStore } from '@/features/game/model/game-store'
import {
  affiliationLabels,
  factionLabels,
  getHistoricalEpilogue,
  getHistoricalScene,
  getNextHistoricalDate,
  getWorldOutcome,
  historicalFigureLabels,
  influenceLabels,
  type FactionKey,
  type HistoricalFigureId,
  type HistoricalChoice,
  type HistoricalScene,
} from '../model/history'
import './historical-chronicle.css'

const chapterSteps = [
  { date: '183 겨울', title: '태평도의 소문' },
  { date: '184 2월', title: '황건의 난 발발' },
  { date: '184 봄', title: '선택의 대가' },
  { date: '184 여름', title: '전쟁의 확대' },
  { date: '184 겨울', title: '역사가 갈라지는 밤' },
]

export function HistoricalChronicle() {
  const game = useGameStore()
  const chooseHistoricalPath = useGameStore(
    (state) => state.chooseHistoricalPath,
  )
  const advanceHistoricalScene = useGameStore(
    (state) => state.advanceHistoricalScene,
  )
  const [transition, setTransition] = useState<{
    from: string
    to: string
    line: string
  } | null>(null)

  const city = cities.find((item) => item.id === game.cityId) ?? cities[0]
  const scene = useMemo(
    () =>
      getHistoricalScene({
        characterName: game.characterName,
        cityName: city.name,
        originId: game.originId,
        historySceneIndex: game.historySceneIndex,
        affiliation: game.historicalAffiliation,
        conductTags: game.conductTags,
        contacts: game.historicalResources.contacts,
        information: game.historicalResources.information,
        figureRelations: game.historicalFigureRelations,
        yellowTurbanState: game.yellowTurbanState,
        worldOrder: game.worldOrder,
      }),
    [
      city.name,
      game.characterName,
      game.conductTags,
      game.historicalAffiliation,
      game.historicalResources.contacts,
      game.historicalResources.information,
      game.historicalFigureRelations,
      game.historySceneIndex,
      game.originId,
      game.worldOrder,
      game.yellowTurbanState,
    ],
  )

  const dateLabel =
    game.lastHistoricalRecord?.dateLabel ?? scene?.dateLabel ?? '189년 8월'

  const selectChoice = (choice: HistoricalChoice) => {
    if (!scene || game.lastHistoricalRecord) return
    chooseHistoricalPath(scene, choice)
  }

  const continueChronicle = () => {
    if (!game.lastHistoricalRecord) return
    const nextDate = getNextHistoricalDate(
      game.historySceneIndex,
      game.worldOrder,
    )
    setTransition({
      from: game.lastHistoricalRecord.dateLabel,
      to: nextDate,
      line: transitionLine(game.historySceneIndex, game.historicalAffiliation),
    })
    advanceHistoricalScene()
  }

  return (
    <main className="historical-chronicle">
      <ChronicleHeader dateLabel={dateLabel} />

      {game.lastHistoricalRecord ? (
        <HistoricalResult onContinue={continueChronicle} />
      ) : scene ? (
        <div className="history-layout">
          <HistoricalSceneView scene={scene} onSelect={selectChoice} />
          <ChroniclePanel />
        </div>
      ) : (
        <HistoricalEpilogue />
      )}

      {transition && (
        <HistoricalTransition
          state={transition}
          onFinish={() => setTransition(null)}
        />
      )}
    </main>
  )
}

function ChronicleHeader({ dateLabel }: { dateLabel: string }) {
  return (
    <header className="chronicle-header">
      <div className="chronicle-brand">
        <span aria-hidden="true">史</span>
        <div>
          <b>삼국지 메이커</b>
          <small>무명의 인물이 남기는 후한 말의 연대기</small>
        </div>
      </div>
      <div className="chronicle-date" aria-label={dateLabel}>
        <small>中平紀年</small>
        <strong>{dateLabel}</strong>
      </div>
    </header>
  )
}

function HistoricalSceneView({
  scene,
  onSelect,
}: {
  scene: HistoricalScene
  onSelect: (choice: HistoricalChoice) => void
}) {
  return (
    <section className="history-scene" aria-labelledby="history-scene-title">
      <header className="history-scene__heading">
        <div>
          <p>{scene.kicker}</p>
          <span>{scene.chapter}</span>
          <h1 id="history-scene-title">{scene.title}</h1>
        </div>
        <div className="history-scene__seal" aria-hidden="true">
          {scene.kind === 'turning_point'
            ? '決'
            : scene.kind === 'collapse'
              ? '終'
              : '記'}
        </div>
      </header>

      <div className="history-scene__illustration" aria-hidden="true">
        <span>{scene.choices.map((choice) => choice.symbol).join(' · ')}</span>
      </div>

      {scene.encounter && (
        <section
          className="historical-encounter"
          aria-label={`${scene.encounter.name} 인물과의 만남`}
        >
          <div className="historical-encounter__portrait" aria-hidden="true">
            {scene.encounter.name.slice(0, 1)}
          </div>
          <div>
            <span>역사 인물과 마주치다</span>
            <h2>
              {scene.encounter.name}{' '}
              <small>자 {scene.encounter.courtesyName}</small>
            </h2>
            <p>{scene.encounter.role}</p>
          </div>
          <blockquote>“{scene.encounter.quote}”</blockquote>
          <b>{scene.encounter.attitude}</b>
        </section>
      )}

      <div className="history-scene__copy">
        {scene.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <blockquote>{scene.question}</blockquote>
      </div>

      <div className="historical-choice-grid" aria-label="역사적 선택">
        {scene.choices.map((choice, index) => (
          <article
            key={choice.id}
            className="historical-choice-card"
            data-risk={choice.risk}
            style={{ '--choice-order': index } as React.CSSProperties}
          >
            <header>
              <span>{choice.stance}</span>
              <b>0{index + 1}</b>
            </header>
            <div className="historical-choice-card__symbol" aria-hidden="true">
              {choice.symbol}
            </div>
            <h2>{choice.title}</h2>
            <p>{choice.description}</p>
            {choice.advantage && (
              <div className="historical-choice-card__advantage">
                <span>준비된 수단</span>
                <b>{choice.advantage}</b>
              </div>
            )}
            <div className="historical-choice-card__stakes">
              <section>
                <span>얻게 되는 것</span>
                {choice.gains.map((gain) => (
                  <p key={gain}>+ {gain}</p>
                ))}
              </section>
              <section>
                <span>잃을 수 있는 것</span>
                {choice.losses.map((loss) => (
                  <p key={loss}>− {loss}</p>
                ))}
              </section>
            </div>
            <div className="historical-choice-card__risk">
              <span>위험</span>
              <b>{choice.risk}</b>
            </div>
            <button
              type="button"
              onClick={() => onSelect(choice)}
              aria-label={`${choice.title} 선택`}
            >
              이 선택을 역사에 남긴다
              <span aria-hidden="true">→</span>
            </button>
          </article>
        ))}
      </div>

      {scene.kind === 'turning_point' && (
        <p className="history-scene__warning">
          이 선택은 재추첨할 수 없다. 소속은 훗날 바꿀 수 있지만 과거의 기록은
          사라지지 않는다.
        </p>
      )}
    </section>
  )
}

function ChroniclePanel() {
  const game = useGameStore()
  const visibleRelations = (
    Object.entries(factionLabels) as Array<[FactionKey, string]>
  ).filter(([key]) => (game.factionRelations[key] ?? 0) !== 0)
  const visibleFigures = (
    Object.entries(historicalFigureLabels) as Array<
      [HistoricalFigureId, string]
    >
  ).filter(([key]) => (game.historicalFigureRelations[key] ?? 0) !== 0)

  return (
    <aside className="chronicle-panel" aria-label="인물의 현재 위치">
      <header>
        <span>人物紀</span>
        <small>영향력 {game.influenceLevel}단계</small>
      </header>
      <div className="chronicle-panel__portrait" aria-hidden="true">
        <span>{game.gender === 'male' ? '男' : '女'}</span>
      </div>
      <div className="chronicle-panel__identity">
        <small>{game.historicalStanding}</small>
        <strong>{game.characterName}</strong>
      </div>

      <dl className="chronicle-position">
        <div>
          <dt>소속</dt>
          <dd>{affiliationLabels[game.historicalAffiliation]}</dd>
        </div>
        <div>
          <dt>직위</dt>
          <dd>{game.historicalPosition}</dd>
        </div>
        <div>
          <dt>거점</dt>
          <dd>{game.historicalBase}</dd>
        </div>
        <div>
          <dt>영향력</dt>
          <dd>{influenceLabels[game.influenceLevel - 1]}</dd>
        </div>
      </dl>

      <PanelSection title="세력과의 관계">
        <div className="faction-relations">
          {visibleRelations.length > 0 ? (
            visibleRelations.map(([key, label]) => (
              <p key={key}>
                <span>{label}</span>
                <b data-tone={relationTone(game.factionRelations[key] ?? 0)}>
                  {relationLabel(game.factionRelations[key] ?? 0)}
                </b>
              </p>
            ))
          ) : (
            <small>아직 어느 세력도 이 이름을 알지 못한다.</small>
          )}
        </div>
      </PanelSection>

      {visibleFigures.length > 0 && (
        <PanelSection title="역사 인물과의 인연">
          <div className="figure-relations">
            {visibleFigures.map(([key, label]) => (
              <p key={key}>
                <span>{label}</span>
                <b
                  data-tone={relationTone(
                    game.historicalFigureRelations[key] ?? 0,
                  )}
                >
                  {relationLabel(game.historicalFigureRelations[key] ?? 0)}
                </b>
              </p>
            ))}
          </div>
        </PanelSection>
      )}

      <PanelSection title="흔들리는 천하">
        <dl className="world-pressure">
          <div>
            <dt>황건 군세</dt>
            <dd>{game.yellowTurbanState.militaryPower}</dd>
          </div>
          <div>
            <dt>민심</dt>
            <dd>{game.yellowTurbanState.popularSupport}</dd>
          </div>
          <div>
            <dt>군량</dt>
            <dd>{game.yellowTurbanState.supplies}</dd>
          </div>
          <div>
            <dt>결속</dt>
            <dd>{game.yellowTurbanState.leadershipCohesion}</dd>
          </div>
        </dl>
        <small className="world-pressure__hint">
          수치는 정답이 아니라 다음 역사의 가능성을 나타낸다.
        </small>
      </PanelSection>

      <PanelSection title="보유한 수단">
        <dl className="historical-means">
          <div>
            <dt>자금</dt>
            <dd>{game.historicalResources.funds}</dd>
          </div>
          <div>
            <dt>병력</dt>
            <dd>{game.historicalResources.troops || '없음'}</dd>
          </div>
          <div>
            <dt>인연</dt>
            <dd>{game.historicalResources.contacts.length}</dd>
          </div>
          <div>
            <dt>정보</dt>
            <dd>{game.historicalResources.information.length}</dd>
          </div>
        </dl>
        <p className="historical-residence">
          <span>거처</span>
          <b>{game.historicalResources.residence ?? '정해진 곳 없음'}</b>
        </p>
      </PanelSection>

      <PanelSection title="지금까지 남긴 행보">
        <ul className="conduct-list">
          {game.conductTags.length > 0 ? (
            game.conductTags.slice(-4).map((tag) => <li key={tag}>{tag}</li>)
          ) : (
            <li>아직 역사에 남은 행보가 없다.</li>
          )}
        </ul>
      </PanelSection>

      <ol className="chapter-progress" aria-label="첫 번째 역사 장 진행도">
        {chapterSteps.map((step, index) => (
          <li
            key={step.date}
            data-status={
              index < game.historySceneIndex
                ? 'completed'
                : index === game.historySceneIndex
                  ? 'current'
                  : 'pending'
            }
          >
            <i aria-hidden="true" />
            <span>{step.date}</span>
            <b>{step.title}</b>
          </li>
        ))}
      </ol>
    </aside>
  )
}

function PanelSection({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="chronicle-panel__section">
      <h2>{title}</h2>
      {children}
    </section>
  )
}

function HistoricalResult({ onContinue }: { onContinue: () => void }) {
  const record = useGameStore((state) => state.lastHistoricalRecord)!
  return (
    <section
      className="historical-result"
      aria-labelledby="historical-result-title"
    >
      <div className="historical-result__paper">
        <header>
          <p>{record.dateLabel}</p>
          <span>역사에 남은 선택</span>
        </header>
        <div className="historical-result__seal" aria-hidden="true">
          史
        </div>
        <small>{record.sceneTitle}</small>
        <h1 id="historical-result-title">{record.choiceLabel}</h1>
        <blockquote>{record.statement}</blockquote>

        <ResultGroup
          title="새로운 상태"
          items={record.statusChanges}
          tone="state"
        />
        <ResultGroup
          title="관계의 변화"
          items={record.relationshipChanges}
          tone="relation"
        />
        <ResultGroup
          title="사라진 가능성"
          items={record.lostPossibilities}
          tone="lost"
        />

        <div className="historical-result__future">
          <span>앞으로 돌아올 일</span>
          <p>{record.future}</p>
        </div>

        <button type="button" onClick={onContinue}>
          연대기의 다음 장을 넘긴다
          <span aria-hidden="true">→</span>
        </button>
      </div>
      <ChroniclePanel />
    </section>
  )
}

function ResultGroup({
  title,
  items,
  tone,
}: {
  title: string
  items: string[]
  tone: string
}) {
  return (
    <section className="historical-result__group" data-tone={tone}>
      <h2>{title}</h2>
      {items.map((item) => (
        <p key={item}>{item}</p>
      ))}
    </section>
  )
}

function HistoricalEpilogue() {
  const game = useGameStore()
  const epilogue = getHistoricalEpilogue(game.historicalEndingId)
  const worldOutcome = getWorldOutcome(game.worldOrder)
  return (
    <section className="historical-epilogue" aria-labelledby="epilogue-title">
      <div className="historical-epilogue__hero">
        <p>첫 번째 역사 장을 마치다</p>
        <span>184년 겨울</span>
        <h1 id="epilogue-title">{epilogue.title}</h1>
        <strong>{epilogue.role}</strong>
        <blockquote>{epilogue.summary}</blockquote>
      </div>

      <div className="historical-epilogue__body">
        <section className="personal-chronicle">
          <header>
            <span>個人年表</span>
            <b>{game.characterName}의 첫 기록</b>
          </header>
          <ol>
            {game.historyRecords.map((record) => (
              <li key={record.sceneId}>
                <span>{record.dateLabel}</span>
                <div>
                  <b>{record.choiceLabel}</b>
                  <p>{record.statement}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="next-chapter-preview" data-world={game.worldOrder}>
          <span>
            {worldOutcome.tone} · {worldOutcome.dateLabel}
          </span>
          <h2>{worldOutcome.title}</h2>
          <p>{worldOutcome.summary}</p>
          <div>
            <span>예고</span>
            <b>{worldOutcome.preview}</b>
          </div>
          <button type="button" disabled>
            두 번째 역사 장 준비 중
          </button>
        </section>
      </div>
    </section>
  )
}

function HistoricalTransition({
  state,
  onFinish,
}: {
  state: { from: string; to: string; line: string }
  onFinish: () => void
}) {
  useEffect(() => {
    const timer = window.setTimeout(onFinish, 2000)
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
    <section
      className="historical-transition"
      aria-label="역사의 시간이 흐르는 중"
    >
      <div className="historical-transition__ink" aria-hidden="true" />
      <span>後漢末</span>
      <p>{state.line}</p>
      <div>
        <small>{state.from}</small>
        <i aria-hidden="true">↓</i>
        <strong>{state.to}</strong>
      </div>
      <button type="button" onClick={onFinish}>
        클릭 또는 Space로 넘기기
      </button>
    </section>
  )
}

function relationLabel(value: number) {
  if (value >= 4) return '깊은 신뢰'
  if (value >= 2) return '호의'
  if (value === 1) return '희미한 인연'
  if (value <= -4) return '원수'
  if (value <= -2) return '적대'
  if (value === -1) return '경계'
  return '낯선 관계'
}

function relationTone(value: number) {
  return value > 0 ? 'positive' : value < 0 ? 'negative' : 'neutral'
}

function transitionLine(index: number, affiliation: string) {
  const lines = [
    '소문은 겨울을 넘기지 못하고 봉기의 외침으로 변했다.',
    `${affiliationLabels[affiliation as keyof typeof affiliationLabels]}의 선택은 곧 대가를 요구했다.`,
    '봄의 전투가 끝나기도 전에 전쟁은 더 넓은 땅으로 번졌다.',
    '여름이 지나자 누런 깃발은 하나씩 쓰러지기 시작했다.',
    '봉기는 끝났지만 살아남은 사람들의 역사는 끝나지 않았다.',
  ]
  return lines[index] ?? lines.at(-1)!
}

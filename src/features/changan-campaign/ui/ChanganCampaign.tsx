import { useMemo } from 'react'
import { statLabels } from '@/features/character-creation/model/character-creation'
import { useGameStore } from '@/features/game/model/game-store'
import {
  changanEndingDefinitions,
  changanFactionLabels,
  changanPhaseDefinitions,
  changanRoleDefinitions,
  getChanganCommands,
  getChanganMilestone,
  getChanganWaveForecast,
  getChanganWorldState,
  type ChanganCommand,
  type ChanganContext,
  type ChanganFactionKey,
  type ChanganMilestone,
} from '../model/changan-campaign'
import {
  changanNpcDefinitions,
  getChanganRippleScene,
  getPendingChanganInterrupt,
  type ChanganNpcId,
  type ChanganScene,
} from '../model/changan-scenes'
import './changan-campaign.css'

const coreStats = ['martial', 'intelligence', 'leadership', 'charisma'] as const
const factionOrder: ChanganFactionKey[] = [
  'court',
  'liang',
  'coalition',
  'people',
]
const phaseOrder = ['terror', 'brief_spring', 'dogs_war', 'escape'] as const
const careerRecords = [
  { flag: 'career:wuzhang', name: '오장', benefit: '급여 +5 · 통솔 성장' },
  { flag: 'career:shizhang', name: '십장', benefit: '급여 +8 · 통솔 가속' },
  { flag: 'career:minor_official', name: '승진 낭관', benefit: '녹봉 +6' },
  { flag: 'career:local_clerk', name: '현리', benefit: '영향력 +1' },
  { flag: 'asset:shop', name: '장안 점포', benefit: '수익 +8' },
  {
    flag: 'career:faction_broker',
    name: '세력 중개자',
    benefit: '파동 정보 최고 등급',
  },
  {
    flag: 'career:resident_representative',
    name: '주민 대표',
    benefit: '민심 +1 · 식량 +4',
  },
  {
    flag: 'career:militia_leader',
    name: '민병 지도자',
    benefit: '통솔 성장 · 자경단',
  },
] as const

export function ChanganCampaign() {
  const game = useGameStore()
  const chooseCommand = useGameStore((state) => state.chooseChanganCommand)
  const chooseInterrupt = useGameStore((state) => state.chooseChanganInterrupt)
  const chooseRipple = useGameStore((state) => state.chooseChanganRipple)
  const chooseMilestone = useGameStore((state) => state.chooseChanganMilestone)
  const dismissResult = useGameStore((state) => state.dismissChanganResult)
  const advanceTurn = useGameStore((state) => state.advanceChanganTurn)
  const context = useMemo<ChanganContext>(
    () => ({
      year: game.year,
      month: game.month,
      stats: game.stats,
      campaign: game.changanCampaign,
    }),
    [game.changanCampaign, game.month, game.stats, game.year],
  )
  const milestone = useMemo(() => getChanganMilestone(context), [context])
  const pendingInterrupt = useMemo(
    () => getPendingChanganInterrupt(context),
    [context],
  )
  const ripple = useMemo(() => getChanganRippleScene(context), [context])
  const commands = useMemo(() => getChanganCommands(context), [context])
  const phase = changanPhaseDefinitions[game.changanCampaign.phase]

  return (
    <main className="changan-campaign" data-phase={game.changanCampaign.phase}>
      <ChanganHeader
        year={game.year}
        month={game.month}
        phaseName={phase.name}
        phaseSubtitle={phase.subtitle}
      />

      {game.changanCampaign.endingId ? (
        <CampaignEnding />
      ) : game.changanCampaign.lastResult ? (
        <CampaignResult
          onContinue={
            game.changanCampaign.lastResult.kind === 'command'
              ? advanceTurn
              : dismissResult
          }
        />
      ) : pendingInterrupt ? (
        <ChanganSceneView scene={pendingInterrupt} onChoose={chooseInterrupt} />
      ) : ripple ? (
        <ChanganSceneView
          scene={ripple}
          onChoose={(choiceId) => chooseRipple(ripple.id, choiceId)}
        />
      ) : milestone ? (
        <MilestoneView
          milestone={milestone}
          onChoose={(choiceId) => chooseMilestone(milestone.id, choiceId)}
        />
      ) : (
        <div className="changan-layout">
          <CommandBoard commands={commands} onChoose={chooseCommand} />
          <ChanganStatusPanel />
        </div>
      )}
    </main>
  )
}

function ChanganSceneView({
  scene,
  onChoose,
}: {
  scene: ChanganScene
  onChoose: (choiceId: string) => void
}) {
  const npc = scene.npcId ? changanNpcDefinitions[scene.npcId] : null
  return (
    <div className="changan-layout changan-layout--event">
      <section className="changan-scene" aria-labelledby="changan-scene-title">
        <header>
          <div>
            <span>{scene.kicker}</span>
            <h1 id="changan-scene-title">{scene.title}</h1>
          </div>
          <b aria-hidden="true">{scene.kind === 'ripple' ? '波' : '遇'}</b>
        </header>

        <div className="changan-scene__story">
          {scene.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          {scene.quote && <blockquote>{scene.quote}</blockquote>}
          {npc && (
            <div className="changan-scene__npc">
              <strong>{npc.symbol}</strong>
              <div>
                <span>이번 장면의 인물</span>
                <b>{npc.name}</b>
                <small>{npc.role}</small>
              </div>
            </div>
          )}
          <h2>{scene.question}</h2>
        </div>

        <div className="changan-scene__choices">
          {scene.choices.map((choice) => (
            <article key={choice.id} data-locked={choice.locked || undefined}>
              <span>{choice.stance}</span>
              <h3>{choice.title}</h3>
              <p>{choice.description}</p>
              {choice.requirement && <small>{choice.requirement}</small>}
              <button
                type="button"
                disabled={choice.locked}
                onClick={() => onChoose(choice.id)}
                aria-label={`${choice.title} 선택`}
              >
                {choice.locked ? '조건이 부족하다' : '이렇게 행동한다'}
                <b aria-hidden="true">→</b>
              </button>
            </article>
          ))}
        </div>
      </section>
      <ChanganStatusPanel />
    </div>
  )
}

function ChanganHeader({
  year,
  month,
  phaseName,
  phaseSubtitle,
}: {
  year: number
  month: number
  phaseName: string
  phaseSubtitle: string
}) {
  return (
    <header className="changan-header">
      <div className="changan-brand">
        <span aria-hidden="true">帝</span>
        <div>
          <b>황제의 도시</b>
          <small>장안 190–196 · 역사는 자격을 갖춘 자에게만 휘어진다</small>
        </div>
      </div>
      <div className="changan-phase-label">
        <small>{phaseSubtitle}</small>
        <strong>{phaseName}</strong>
      </div>
      <div className="changan-date" aria-label={`${year}년 ${month}월`}>
        <strong>{year}</strong>
        <span>년</span>
        <strong>{month}</strong>
        <span>월</span>
      </div>
    </header>
  )
}

function CommandBoard({
  commands,
  onChoose,
}: {
  commands: ChanganCommand[]
  onChoose: (commandId: string) => void
}) {
  const game = useGameStore()
  const phase = changanPhaseDefinitions[game.changanCampaign.phase]
  const role = changanRoleDefinitions[game.changanCampaign.role]
  const context: ChanganContext = {
    year: game.year,
    month: game.month,
    stats: game.stats,
    campaign: game.changanCampaign,
  }
  const worldState = getChanganWorldState(context)
  const forecast = getChanganWaveForecast(context)
  const basicCommands = commands.filter((command) => command.tier === 1)
  const advancedCommands = commands.filter((command) => command.tier > 1)
  return (
    <section className="command-board" aria-labelledby="command-board-title">
      <header className="command-board__intro">
        <div>
          <p>{phase.cityState}</p>
          <h1 id="command-board-title">이번 달, 무엇을 쌓을까?</h1>
          <blockquote>
            역사 사건이 오기 전까지는 네 삶의 시간이다. {role.name}으로 시작한
            사다리를 오르거나 전혀 다른 힘을 준비할 수 있다.
          </blockquote>
        </div>
        <div className="command-board__month-count">
          <span>지나온 일상</span>
          <strong>{game.changanCampaign.commandHistory.length}</strong>
          <small>약 80개월 중</small>
        </div>
      </header>

      <section className="changan-world-pulse" aria-label="현재 역사 환경">
        <div>
          <span>{worldState.label}</span>
          <h2>{worldState.title}</h2>
          <p>{worldState.description}</p>
          <small>{worldState.economy}</small>
        </div>
        <div data-information-level={forecast.informationLevel}>
          <span>{forecast.eyebrow}</span>
          <h2>{forecast.title}</h2>
          <strong>{forecast.timing}</strong>
          <p>{forecast.detail}</p>
        </div>
      </section>

      <section
        className="advanced-opportunities"
        aria-labelledby="advanced-title"
      >
        <header>
          <div>
            <span>해금되는 삶</span>
            <h2 id="advanced-title">고급 기회</h2>
          </div>
          <p>
            열린 카드는 선택할 수 있고, 회색 카드는 다음 육성 목표를 보여준다.
          </p>
        </header>
        <div className="advanced-command-grid">
          {advancedCommands.map((command, index) => (
            <CommandCard
              key={command.id}
              command={command}
              index={index}
              compact
              onChoose={onChoose}
            />
          ))}
        </div>
      </section>

      <div className="basic-command-heading">
        <span>항상 열려 있는 여섯 사다리</span>
        <h2>기본 커맨드</h2>
      </div>
      <div className="command-grid" aria-label="기본 커맨드">
        {basicCommands.map((command, index) => (
          <CommandCard
            key={command.id}
            command={command}
            index={index}
            onChoose={onChoose}
          />
        ))}
      </div>

      <p className="command-board__rule">
        아무것도 하지 않으면 역사는 정사대로 흐른다. 반역사 선택은 요구 조건을
        만족했을 때만 열린다.
      </p>
    </section>
  )
}

function CommandCard({
  command,
  index,
  compact = false,
  onChoose,
}: {
  command: ChanganCommand
  index: number
  compact?: boolean
  onChoose: (commandId: string) => void
}) {
  return (
    <article
      className="command-card"
      data-compact={compact || undefined}
      data-grade={command.grade}
      data-locked={command.locked || undefined}
      style={{ '--command-order': index } as React.CSSProperties}
    >
      <header>
        <span>{command.category}</span>
        <b>{command.grade}</b>
      </header>
      <div className="command-card__symbol" aria-hidden="true">
        {command.symbol}
      </div>
      <h2>{command.title}</h2>
      <p>{command.description}</p>
      <div className="command-card__gains">
        {command.gains.map((gain) => (
          <span key={gain}>+ {gain}</span>
        ))}
      </div>
      <small>{command.cost}</small>
      {command.requirement && (
        <div className="command-card__requirement">
          {command.locked ? '해금 조건' : '조건 충족'} · {command.requirement}
        </div>
      )}
      <button
        type="button"
        disabled={command.locked}
        onClick={() => onChoose(command.id)}
        aria-label={`${command.title} 실행`}
      >
        {command.locked
          ? '조건을 충족하면 열린다'
          : command.tier === 1
            ? '한 달을 보낸다'
            : '이 기회를 잡는다'}{' '}
        <span aria-hidden="true">→</span>
      </button>
    </article>
  )
}

function MilestoneView({
  milestone,
  onChoose,
}: {
  milestone: ChanganMilestone
  onChoose: (choiceId: string) => void
}) {
  return (
    <div className="changan-layout changan-layout--event">
      <section className="changan-milestone" aria-labelledby="milestone-title">
        <header>
          <div>
            <p>{milestone.kicker}</p>
            <span>{milestone.dateLabel}</span>
            <h1 id="milestone-title">{milestone.title}</h1>
          </div>
          <b aria-hidden="true">史</b>
        </header>
        <div className="changan-milestone__copy">
          {milestone.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <blockquote>{milestone.question}</blockquote>
          <small>
            <b>정사의 관성</b> {milestone.historicalDefault}
          </small>
        </div>
        <div className="milestone-choice-grid">
          {milestone.choices.map((choice) => (
            <article key={choice.id} data-locked={choice.locked || undefined}>
              <header>
                <span>{choice.stance}</span>
                <b>{choice.symbol}</b>
              </header>
              <h2>{choice.title}</h2>
              <p>{choice.description}</p>
              {choice.requirement && (
                <div className="milestone-requirement">
                  <span>{choice.locked ? '자격 부족' : '개입 조건'}</span>
                  <b>{choice.requirement}</b>
                </div>
              )}
              {choice.warning && <small>{choice.warning}</small>}
              <button
                type="button"
                disabled={choice.locked}
                onClick={() => onChoose(choice.id)}
                aria-label={`${choice.title} 선택`}
              >
                {choice.locked ? '아직 선택할 수 없다' : '역사에 개입한다'}
                <span aria-hidden="true">→</span>
              </button>
            </article>
          ))}
        </div>
      </section>
      <ChanganStatusPanel />
    </div>
  )
}

function ChanganStatusPanel() {
  const game = useGameStore()
  const campaign = game.changanCampaign
  const role = changanRoleDefinitions[campaign.role]
  const phase = changanPhaseDefinitions[campaign.phase]
  const careers = careerRecords.filter((record) =>
    campaign.flags.includes(record.flag),
  )
  const encounteredNpcs = (campaign.encounteredNpcIds ?? [])
    .filter((npcId): npcId is ChanganNpcId => npcId in changanNpcDefinitions)
    .map((npcId) => changanNpcDefinitions[npcId])
  return (
    <aside className="changan-status" aria-label="장안 캠페인 현재 상태">
      <header>
        <span>長安人物錄</span>
        <small>{game.age}세</small>
      </header>
      <div className="changan-status__portrait" aria-hidden="true">
        {game.gender === 'male' ? '男' : '女'}
      </div>
      <div className="changan-status__identity">
        <small>{role.ladder}</small>
        <strong>{game.characterName}</strong>
        <span>{role.name}</span>
      </div>

      <section className="changan-status__section">
        <h2>능력</h2>
        <dl className="changan-stat-list">
          {coreStats.map((stat) => (
            <div key={stat}>
              <dt>{statLabels[stat]}</dt>
              <dd>
                <span
                  style={{ width: `${Math.min(100, game.stats[stat])}%` }}
                />
                <b>{game.stats[stat]}</b>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="changan-status__section">
        <h2>네 개의 세력</h2>
        <div className="changan-factions">
          {factionOrder.map((faction) => {
            const value = campaign.factionRelations[faction]
            return (
              <p key={faction}>
                <span>{changanFactionLabels[faction]}</span>
                <b
                  data-tone={
                    value > 0 ? 'positive' : value < 0 ? 'negative' : 'neutral'
                  }
                >
                  {value > 0 ? '+' : ''}
                  {value}
                </b>
              </p>
            )
          })}
        </div>
      </section>

      <section className="changan-status__section">
        <h2>움직일 수 있는 자본</h2>
        <dl className="changan-resources">
          <div>
            <dt>금전</dt>
            <dd>{game.stats.gold}</dd>
          </div>
          <div>
            <dt>식량</dt>
            <dd>{campaign.food}</dd>
          </div>
          <div>
            <dt>영향력</dt>
            <dd>{campaign.influence}</dd>
          </div>
          <div>
            <dt>호송 공적</dt>
            <dd>{campaign.escortMerit}</dd>
          </div>
        </dl>
      </section>

      {careers.length > 0 && (
        <section className="changan-status__section">
          <h2>도달한 자리 · 매달 적용</h2>
          <div className="changan-careers">
            {careers.map((career) => (
              <p key={career.flag}>
                <strong>{career.name}</strong>
                <span>{career.benefit}</span>
              </p>
            ))}
          </div>
        </section>
      )}

      {encounteredNpcs.length > 0 && (
        <section className="changan-status__section">
          <h2>장안에서 만난 사람</h2>
          <div className="changan-npc-records">
            {encounteredNpcs.map((npc) => (
              <article key={npc.name}>
                <strong>{npc.symbol}</strong>
                <div>
                  <b>{npc.name}</b>
                  <span>{npc.role}</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <ol className="changan-timeline" aria-label="장안 시나리오 국면">
        {phaseOrder.map((phaseId, index) => {
          const currentIndex = phaseOrder.indexOf(
            campaign.phase as (typeof phaseOrder)[number],
          )
          const alternative =
            campaign.phase === 'dong_zhuo_rule' ||
            campaign.phase === 'reconstruction'
          return (
            <li
              key={phaseId}
              data-status={
                alternative
                  ? index === 0
                    ? 'completed'
                    : 'diverged'
                  : index < currentIndex
                    ? 'completed'
                    : index === currentIndex
                      ? 'current'
                      : 'pending'
              }
            >
              <i />
              <span>{changanPhaseDefinitions[phaseId].subtitle}</span>
              <b>{changanPhaseDefinitions[phaseId].name}</b>
            </li>
          )
        })}
        {(campaign.phase === 'dong_zhuo_rule' ||
          campaign.phase === 'reconstruction') && (
          <li data-status="current">
            <i />
            <span>갈라진 역사</span>
            <b>{phase.name}</b>
          </li>
        )}
      </ol>
    </aside>
  )
}

function CampaignResult({ onContinue }: { onContinue: () => void }) {
  const result = useGameStore((state) => state.changanCampaign.lastResult)!
  const isCommand = result.kind === 'command'
  return (
    <div className="changan-layout changan-layout--result">
      <section
        className="changan-result"
        aria-labelledby="changan-result-title"
      >
        <header>
          <span>{isCommand ? '이번 달의 기록' : '역사가 갈라진 순간'}</span>
          <b aria-hidden="true">錄</b>
        </header>
        <h1 id="changan-result-title">{result.title}</h1>
        <blockquote>{result.narrative}</blockquote>
        <div>
          {result.changes.map((change, index) => (
            <p key={`${change}-${index}`}>{change}</p>
          ))}
        </div>
        <button type="button" onClick={onContinue}>
          {isCommand ? '다음 달로 넘어간다' : '이 달의 삶으로 돌아간다'}
          <span aria-hidden="true">→</span>
        </button>
      </section>
      <ChanganStatusPanel />
    </div>
  )
}

function CampaignEnding() {
  const game = useGameStore()
  const ending = changanEndingDefinitions[game.changanCampaign.endingId!]
  const records = game.changanCampaign.commandHistory
  const lordRoute = game.changanCampaign.flags.includes('lord_route:official')
    ? 'official'
    : game.changanCampaign.flags.includes('lord_route:people')
      ? 'people'
      : null
  const endingSummary =
    game.changanCampaign.endingId === 'lord_of_changan' && lordRoute
      ? lordRoute === 'official'
        ? '조정의 임명장으로 장안을 넘겨받았다. 황제가 떠난 뒤에도 관청과 법도가 네 이름 아래 남았다.'
        : '관군이 달아난 도시에서 민병과 주민이 너를 선택했다. 장안의 성문은 아래에서 올라온 명령으로 다시 열렸다.'
      : ending.summary
  return (
    <section className="changan-ending" aria-labelledby="changan-ending-title">
      <div className="changan-ending__hero">
        <p>장안 190–196 · 황제의 도시</p>
        <span>{ending.tone}</span>
        <h1 id="changan-ending-title">{ending.title}</h1>
        <strong>{ending.role}</strong>
        <blockquote>{endingSummary}</blockquote>
      </div>
      <div className="changan-ending__record">
        <header>
          <span>七年紀錄</span>
          <b>{game.characterName}의 장안 생활</b>
        </header>
        <dl>
          <div>
            <dt>보낸 일상</dt>
            <dd>{records.length}개월</dd>
          </div>
          <div>
            <dt>최종 영향력</dt>
            <dd>{game.changanCampaign.influence}</dd>
          </div>
          <div>
            <dt>장안 민심</dt>
            <dd>{game.changanCampaign.factionRelations.people}</dd>
          </div>
          <div>
            <dt>호송 공적</dt>
            <dd>{game.changanCampaign.escortMerit}</dd>
          </div>
        </dl>
        <ol>
          {records.slice(-8).map((record) => (
            <li key={`${record.year}-${record.month}-${record.commandId}`}>
              <span>
                {record.year}.{String(record.month).padStart(2, '0')}
              </span>
              <b>{record.title}</b>
            </li>
          ))}
        </ol>
        <p>다음 캠페인에서는 이 결말이 군웅 시대의 시작 위치가 된다.</p>
      </div>
    </section>
  )
}

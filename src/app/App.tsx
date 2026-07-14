import { useGameStore } from '@/features/game/model/game-store'
import './app.css'

const foundations = [
  ['인물 육성', '능력치와 성향이 선택에 따라 달라지는 월간 성장'],
  ['난세의 사건', '연도와 지역, 관계에 반응하는 삼국지 이벤트'],
  ['다양한 결말', '장수, 군주, 책사부터 이름 없는 삶까지'],
] as const

export function App() {
  const { characterName, year, month, stats, advanceMonth } = useGameStore()

  return (
    <main className="game-shell">
      <header className="topbar">
        <span className="brand-mark" aria-hidden="true">
          三
        </span>
        <div>
          <p className="eyebrow">THREE KINGDOMS MAKER</p>
          <p className="brand-name">삼국지 메이커</p>
        </div>
        <span className="build-label">FOUNDATION v0.1</span>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow">한 사람의 삶으로 다시 쓰는 삼국지</p>
          <h1 id="hero-title">
            난세에 태어나
            <br />
            천하를 길러내다
          </h1>
          <p className="hero-description">
            프린세스 메이커의 육성 감성과 삼국지의 시대상을 결합한 PC 웹
            시뮬레이션입니다. 지금은 앞으로의 시스템을 쌓기 위한 단단한 기반을
            준비하고 있습니다.
          </p>
          <button
            type="button"
            className="primary-button"
            onClick={advanceMonth}
          >
            한 달 진행
            <span aria-hidden="true">→</span>
          </button>
        </div>

        <aside className="status-card" aria-label="개발용 게임 상태 미리보기">
          <div className="status-card__header">
            <span>육성 기록</span>
            <span>
              {year}년 {month}월
            </span>
          </div>
          <div className="portrait-placeholder" aria-hidden="true">
            <span>人</span>
          </div>
          <div className="character-summary">
            <div>
              <span className="label">이름</span>
              <strong>{characterName}</strong>
            </div>
            <div>
              <span className="label">신분</span>
              <strong>평민</strong>
            </div>
          </div>
          <dl className="stat-list">
            {Object.entries(stats).map(([key, value]) => (
              <div key={key}>
                <dt>{key}</dt>
                <dd>
                  <span style={{ width: `${value}%` }} />
                  <b>{value}</b>
                </dd>
              </div>
            ))}
          </dl>
        </aside>
      </section>

      <section className="foundation-grid" aria-label="게임의 핵심 방향">
        {foundations.map(([title, description], index) => (
          <article key={title}>
            <span>0{index + 1}</span>
            <h2>{title}</h2>
            <p>{description}</p>
          </article>
        ))}
      </section>
    </main>
  )
}

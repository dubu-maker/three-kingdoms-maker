import { useState, type ReactNode } from 'react'
import {
  cities,
  createGenerationSeed,
  defaultGenerationConfig,
  generateCharacter,
  genderLabels,
  scenarios,
  type CityId,
  type GeneratedCharacter,
  type Gender,
  type GenerationConfig,
  type ScenarioId,
} from '../model/character-generation'
import './character-creation.css'

type CharacterCreationProps = {
  onExit: () => void
  onComplete: (character: GeneratedCharacter) => void
}

type GenerationDraft = Omit<GenerationConfig, 'gender' | 'cityId'> & {
  gender: Gender | null
  cityId: CityId | null
}

export function CharacterCreation({
  onExit,
  onComplete,
}: CharacterCreationProps) {
  const [draft, setDraft] = useState<GenerationDraft>({
    ...defaultGenerationConfig,
    gender: null,
    cityId: null,
  })
  const [generated, setGenerated] = useState<GeneratedCharacter | null>(null)
  const [rollCount, setRollCount] = useState(0)

  const updateDraft = <Key extends keyof GenerationDraft>(
    key: Key,
    value: GenerationDraft[Key],
  ) => {
    setDraft((current) => ({ ...current, [key]: value }))
    setGenerated(null)
    setRollCount(0)
  }

  const selectScenario = (scenarioId: ScenarioId) => {
    setDraft((current) => ({
      ...current,
      scenarioId,
      cityId: scenarioId === 'changan_emperor' ? 'changan' : null,
    }))
    setGenerated(null)
    setRollCount(0)
  }

  const availableCities =
    draft.scenarioId === 'changan_emperor'
      ? cities.filter((city) => city.id === 'changan')
      : cities.filter((city) => city.id !== 'changan')

  const canGenerate =
    draft.name.trim().length > 0 &&
    draft.gender !== null &&
    draft.cityId !== null

  const rollFate = () => {
    if (!canGenerate || !draft.gender || !draft.cityId) return

    const seed = createGenerationSeed()
    setGenerated(
      generateCharacter(
        {
          name: draft.name,
          gender: draft.gender,
          scenarioId: draft.scenarioId,
          cityId: draft.cityId,
        },
        seed,
      ),
    )
    setRollCount((current) => current + 1)
  }

  return (
    <main className="generation-screen">
      <GenerationHeader onExit={onExit} />

      <div className="generation-layout">
        <section className="generation-form" aria-labelledby="generation-title">
          <header className="generation-intro">
            <p>후한 말의 역사에 들어설 한 사람</p>
            <h1 id="generation-title">어디에서 첫 기록을 남길까?</h1>
            <blockquote>
              이름과 머물 곳을 정해줘. 출신은 능력치가 아니라 역사에 접근하는 첫
              번째 문이 될 거야.
            </blockquote>
          </header>

          <IdentityFields draft={draft} onChange={updateDraft} />

          <ChoiceSection
            number="02"
            title="시나리오"
            description="역사는 무대만 정해줘. 수십 달 동안 쌓은 힘이 임계 사건에서 정사를 꺾을 자격이 돼."
          >
            <div className="scenario-grid">
              {scenarios.map((scenario) => (
                <button
                  key={scenario.id}
                  type="button"
                  className="scenario-card"
                  data-selected={draft.scenarioId === scenario.id || undefined}
                  aria-pressed={draft.scenarioId === scenario.id}
                  onClick={() => selectScenario(scenario.id)}
                >
                  <span className="scenario-card__year">{scenario.year}</span>
                  <span className="scenario-card__content">
                    <strong>{scenario.name}</strong>
                    <b>{scenario.subtitle}</b>
                    <small>{scenario.description}</small>
                  </span>
                  <span className="scenario-card__age">
                    시작 {scenario.age}세
                    {scenario.id === 'changan_emperor' && ' · NEW 장기 캠페인'}
                  </span>
                </button>
              ))}
            </div>
          </ChoiceSection>

          <ChoiceSection
            number="03"
            title="시작 도시"
            description={
              draft.scenarioId === 'changan_emperor'
                ? '이 시나리오는 황제와 함께 장안에서 시작해. 출신에 따라 궁정·군부·재야 사다리가 정해져.'
                : '같은 역사도 머문 곳과 출신에 따라 다른 문이 열려.'
            }
          >
            <div className="city-grid">
              {availableCities.map((city) => (
                <button
                  key={city.id}
                  type="button"
                  className="city-card"
                  data-selected={draft.cityId === city.id || undefined}
                  aria-pressed={draft.cityId === city.id}
                  onClick={() => updateDraft('cityId', city.id)}
                >
                  <span className="city-card__symbol" aria-hidden="true">
                    {city.symbol}
                  </span>
                  <span className="city-card__body">
                    <small>{city.province}</small>
                    <strong>{city.name}</strong>
                    <span>{city.description}</span>
                    <span className="city-card__features">
                      {city.features.map((feature) => (
                        <b key={feature}>{feature}</b>
                      ))}
                    </span>
                  </span>
                  {draft.cityId === city.id && (
                    <i className="city-card__stamp">定</i>
                  )}
                </button>
              ))}
            </div>
          </ChoiceSection>
        </section>

        <FateRecord
          generated={generated}
          rollCount={rollCount}
          canGenerate={canGenerate}
          onRoll={rollFate}
          onStart={() => generated && onComplete(generated)}
        />
      </div>
    </main>
  )
}

type IdentityFieldsProps = {
  draft: GenerationDraft
  onChange: <Key extends keyof GenerationDraft>(
    key: Key,
    value: GenerationDraft[Key],
  ) => void
}

function IdentityFields({ draft, onChange }: IdentityFieldsProps) {
  return (
    <ChoiceSection
      number="01"
      title="이름과 성별"
      description="성별은 시대 속 반응 일부에만 쓰이고 진로와 선택권을 제한하지 않아."
    >
      <div className="identity-fields">
        <label className="generation-name-field">
          <span>이름</span>
          <input
            value={draft.name}
            maxLength={20}
            placeholder="이름을 입력해줘"
            onChange={(event) => onChange('name', event.target.value)}
          />
        </label>
        <fieldset className="gender-field">
          <legend>성별</legend>
          <div>
            {(Object.entries(genderLabels) as Array<[Gender, string]>).map(
              ([id, label]) => (
                <button
                  key={id}
                  type="button"
                  data-selected={draft.gender === id || undefined}
                  aria-pressed={draft.gender === id}
                  onClick={() => onChange('gender', id)}
                >
                  <span aria-hidden="true">
                    {id === 'female' ? '女' : '男'}
                  </span>
                  {label}
                </button>
              ),
            )}
          </div>
        </fieldset>
      </div>
    </ChoiceSection>
  )
}

type ChoiceSectionProps = {
  number: string
  title: string
  description: string
  children: ReactNode
}

function ChoiceSection({
  number,
  title,
  description,
  children,
}: ChoiceSectionProps) {
  return (
    <section className="generation-section">
      <header>
        <span>{number}</span>
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </header>
      {children}
    </section>
  )
}

function GenerationHeader({ onExit }: { onExit: () => void }) {
  return (
    <header className="generation-header">
      <button type="button" className="generation-back" onClick={onExit}>
        <span aria-hidden="true">←</span>
        시작 화면
      </button>
      <div className="generation-brand">
        <span aria-hidden="true">三</span>
        <div>
          <b>삼국지 메이커</b>
          <small>인물 등록</small>
        </div>
      </div>
      <span className="generation-seal" aria-hidden="true">
        命
      </span>
    </header>
  )
}

type FateRecordProps = {
  generated: GeneratedCharacter | null
  rollCount: number
  canGenerate: boolean
  onRoll: () => void
  onStart: () => void
}

function FateRecord({
  generated,
  rollCount,
  canGenerate,
  onRoll,
  onStart,
}: FateRecordProps) {
  return (
    <aside className="fate-record" aria-label="생성된 운명" aria-live="polite">
      <header className="fate-record__heading">
        <span>天命錄</span>
        <h2>{generated ? '운명 기록' : '아직 쓰이지 않은 기록'}</h2>
        <p>
          {generated
            ? `제 ${rollCount}번째 운명`
            : '이름과 성별, 도시를 정해줘'}
        </p>
      </header>

      {generated ? (
        <GeneratedResult character={generated} />
      ) : (
        <div className="empty-fate">
          <span aria-hidden="true">命</span>
          <p>
            이름과 도시는 정할 수 있지만, 어떤 출신의 문이 열릴지는 아무도 알 수
            없어.
          </p>
          <small>
            배경을 생성하면 출신과 첫 인연, 접근 가능한 세계가 여기에 기록돼.
          </small>
        </div>
      )}

      <div className="fate-actions">
        <button
          type="button"
          className="roll-fate-button"
          disabled={!canGenerate}
          onClick={onRoll}
        >
          <span aria-hidden="true">◇</span>
          {generated ? '다른 배경 뽑기' : '삶의 배경을 정한다'}
        </button>
        {generated && (
          <button type="button" className="start-fate-button" onClick={onStart}>
            이 인물로 역사에 들어간다
            <span aria-hidden="true">→</span>
          </button>
        )}
      </div>
    </aside>
  )
}

function GeneratedResult({ character }: { character: GeneratedCharacter }) {
  const city = cities.find((item) => item.id === character.cityId)!
  const scenario = scenarios.find((item) => item.id === character.scenarioId)!

  return (
    <div className="generated-result">
      <div className="generated-identity">
        <span className="generated-identity__portrait" aria-hidden="true">
          {character.gender === 'female' ? '女' : '男'}
        </span>
        <div>
          <small>{genderLabels[character.gender]} · 후한 말의 무명인</small>
          <strong>{character.name}</strong>
          <span>
            {scenario.year}년 1월 · {city.name}
          </span>
        </div>
      </div>

      <blockquote className="generated-biography">
        {character.biography}
      </blockquote>

      <dl className="generated-history">
        <div>
          <dt>출신</dt>
          <dd>{character.origin.name}</dd>
        </div>
        <div>
          <dt>익숙한 세계</dt>
          <dd>{character.environment.name}</dd>
        </div>
        <div>
          <dt>초기 접근</dt>
          <dd>{character.origin.tags.join(' · ')}</dd>
        </div>
        <div>
          <dt>소속</dt>
          <dd>없음 · 선택으로 정해질 역사</dd>
        </div>
      </dl>

      <div className="historical-entry-note">
        <span aria-hidden="true">史</span>
        <p>
          {character.scenarioId === 'changan_emperor'
            ? '출신과 성장 환경이 말단 낭관·서량군 병사·저잣거리 상인 중 하나의 사다리를 열어. 시작부터 성주인 사람은 없어.'
            : '출신은 첫 역사 장에서 다른 사람은 볼 수 없는 선택과 인연을 열어 줄 거야.'}
        </p>
      </div>

      <div className="regional-omen">
        <span>지역의 징조</span>
        <p>{character.omen}</p>
      </div>
    </div>
  )
}

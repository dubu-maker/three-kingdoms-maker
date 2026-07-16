import { useState } from 'react'
import { CharacterCreation } from '@/features/character-creation/ui/CharacterCreation'
import { ChanganCampaign } from '@/features/changan-campaign/ui/ChanganCampaign'
import { useGameStore } from '@/features/game/model/game-store'
import { HistoricalChronicle } from '@/features/historical-chronicle/ui/HistoricalChronicle'
import './app.css'

export function App() {
  const [screen, setScreen] = useState<'title' | 'creation' | 'game'>('title')
  const startNewGame = useGameStore((state) => state.startNewGame)
  const scenarioId = useGameStore((state) => state.scenarioId)

  if (screen === 'title') {
    return <TitleScreen onNewGame={() => setScreen('creation')} />
  }

  if (screen === 'creation') {
    return (
      <CharacterCreation
        onExit={() => setScreen('title')}
        onComplete={(character) => {
          startNewGame(character)
          setScreen('game')
        }}
      />
    )
  }

  return scenarioId === 'changan_emperor' ? (
    <ChanganCampaign />
  ) : (
    <HistoricalChronicle />
  )
}

type TitleScreenProps = {
  onNewGame: () => void
}

function TitleScreen({ onNewGame }: TitleScreenProps) {
  return (
    <main className="title-screen" aria-labelledby="game-title">
      <div className="title-screen__content">
        <p className="title-screen__kicker">한 사람의 삶으로 다시 쓰는 난세</p>
        <h1
          id="game-title"
          className="title-screen__title"
          aria-label="삼국지 메이커"
        >
          <span className="title-screen__hanja">三國志</span>
          <span className="title-screen__name">삼국지 메이커</span>
        </h1>
        <div className="title-screen__divider" aria-hidden="true">
          <span />
          <b>◆</b>
          <span />
        </div>
        <button type="button" className="new-game-button" onClick={onNewGame}>
          <span className="new-game-button__mark" aria-hidden="true">
            始
          </span>
          <span>새 게임</span>
          <span className="new-game-button__arrow" aria-hidden="true">
            →
          </span>
        </button>
      </div>
      <p className="title-screen__version">THREE KINGDOMS MAKER · v0.1</p>
    </main>
  )
}

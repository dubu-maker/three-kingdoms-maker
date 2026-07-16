import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { useGameStore } from '@/features/game/model/game-store'
import { App } from './App'

describe('App', () => {
  beforeEach(() => {
    useGameStore.getState().reset()
  })

  it('shows only the new game action on the title screen', () => {
    render(<App />)

    expect(
      screen.getByRole('heading', { name: '삼국지 메이커' }),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('button')).toHaveLength(1)
    expect(screen.getByRole('button', { name: '새 게임' })).toBeInTheDocument()
  })

  it('plays the first historical chapter from rumor to a conditional next history', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: '새 게임' }))
    expect(
      screen.getByRole('heading', { name: '어디에서 첫 기록을 남길까?' }),
    ).toBeInTheDocument()

    await user.type(screen.getByLabelText('이름'), '윤하')
    await user.click(screen.getByRole('button', { name: /여성/ }))
    await user.click(screen.getByRole('button', { name: /누런 하늘의 전야/ }))
    await user.click(screen.getByRole('button', { name: /낙양/ }))
    await user.click(screen.getByRole('button', { name: '삶의 배경을 정한다' }))

    expect(
      screen.getByRole('heading', { name: '운명 기록' }),
    ).toBeInTheDocument()
    expect(screen.getByText('윤하')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: '다른 배경 뽑기' }),
    ).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: /이 인물로 역사에 들어간다/ }),
    )

    expect(screen.getByLabelText('183년 겨울')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: '누런 두건을 감춘 여인' }),
    ).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: '여인을 약방에 숨긴다 선택' }),
    )
    expect(screen.getByText('역사에 남은 선택')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: '여인을 약방에 숨긴다' }),
    ).toBeInTheDocument()
    expect(screen.getByText('수례의 신뢰')).toBeInTheDocument()

    await continueChronicle(user)

    expect(screen.getByLabelText('184년 2월')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: '누런 하늘이 일어나다' }),
    ).toBeInTheDocument()
    expect(screen.getByText('수례가 신원을 보증할 수 있음')).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', {
        name: '전쟁에 휘말린 백성을 피신시킨다 선택',
      }),
    )
    expect(screen.getByText('소속: 없음')).toBeInTheDocument()
    await continueChronicle(user)

    expect(
      screen.getByRole('heading', { name: '길을 막은 두 개의 깃발' }),
    ).toBeInTheDocument()
    await user.click(
      screen.getByRole('button', {
        name: '탁군 의용군에 피난길을 부탁한다 선택',
      }),
    )
    expect(screen.getByText('유비 의용군과 첫 인연')).toBeInTheDocument()
    await continueChronicle(user)

    expect(
      screen.getByRole('heading', {
        name: '무너지는 깃발, 남겨진 사람들',
      }),
    ).toBeInTheDocument()
    await user.click(
      screen.getByRole('button', {
        name: '소속보다 민가와 피난민을 먼저 지킨다 선택',
      }),
    )
    await continueChronicle(user)

    expect(
      screen.getByRole('heading', { name: '광종의 성문 앞에서' }),
    ).toBeInTheDocument()
    await user.click(
      screen.getByRole('button', {
        name: '유비와 양군 사이에 피난로를 연다 선택',
      }),
    )
    await continueChronicle(user)

    expect(
      screen.getByRole('heading', { name: '기록 밖에서 불린 이름' }),
    ).toBeInTheDocument()
    expect(screen.getByText('백성에게 알려진 독립 인물')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: '낙양 궁궐의 피바람' }),
    ).toBeInTheDocument()
    expect(screen.getByText('두 번째 역사 장 준비 중')).toBeDisabled()
  })

  it('starts the long Changan campaign and advances by monthly commands', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: '새 게임' }))
    await user.type(screen.getByLabelText('이름'), '해솔')
    await user.click(screen.getByRole('button', { name: /여성/ }))
    await user.click(
      screen.getByRole('button', { name: /^사례 · 임시 황도장안/ }),
    )
    await user.click(screen.getByRole('button', { name: '삶의 배경을 정한다' }))
    await user.click(
      screen.getByRole('button', { name: /이 인물로 역사에 들어간다/ }),
    )

    expect(screen.getByLabelText('190년 1월')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: '이번 달, 무엇을 쌓을까?' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('공포의 치세', {
        selector: '.changan-phase-label strong',
      }),
    ).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: '저잣거리에서 돈을 번다 실행' }),
    )
    expect(
      screen.getByRole('heading', { name: '저잣거리에서 돈을 번다' }),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '다음 달로 넘어간다' }))

    expect(screen.getByLabelText('190년 2월')).toBeInTheDocument()
    expect(
      screen.getByText('1', { selector: '.command-board__month-count strong' }),
    ).toBeInTheDocument()
  })
})

async function continueChronicle(user: ReturnType<typeof userEvent.setup>) {
  await user.click(
    screen.getByRole('button', { name: /연대기의 다음 장을 넘긴다/ }),
  )
  expect(screen.getByLabelText('역사의 시간이 흐르는 중')).toBeInTheDocument()
  await user.click(
    screen.getByRole('button', { name: '클릭 또는 Space로 넘기기' }),
  )
}

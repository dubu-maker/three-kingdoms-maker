# three-kingdoms-maker

삼국지풍 난세를 배경으로 한 **프린세스 메이커식 육성 시뮬레이션**. 무명의 가상 인물을
15세부터 25세까지(120턴, 월 단위) 키워 장군·책사·호족·상인·낙향·요절 중 하나의 엔딩에
도달한다. 실존 장수가 아닌 가상 인물이 주인공.

## 기술 스택
- **Vite + Vanilla TypeScript** (프레임워크 없음)
- 게임 콘텐츠(커맨드/이벤트/엔딩)는 `src/data/*.json`으로 분리 (데이터 주도)
- 세이브: `localStorage` (`src/game/save.ts`로 추상화)
- **PC 웹 가로형 대시보드** — 넓은 화면에 정보를 밀도 높게. 모바일/앱 미고려

## 개발
```bash
npm install
npm run dev        # 개발 서버
npm run typecheck  # tsc --noEmit
npm run build      # 프로덕션 빌드
```

## 구조
- `src/game/` — 게임 엔진 (DOM-free, 순수 함수). state / stats / random / schedule / events / endings / save
- `src/data/` — 콘텐츠 JSON (커맨드 8 / 이벤트 / 엔딩 6)
- `src/ui/` — DOM 렌더 + 화면 전환 + 인게임 대시보드
- `CLAUDE.md` — 프로젝트 규칙 / `HANDOFF.md` — 세션 인수인계

현재 **v0.1.0 (세션 2 — 플레이 가능한 코어)**. 진행 상황은 `HANDOFF.md` 참고.

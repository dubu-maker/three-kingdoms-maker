# three-kingdoms-maker

삼국지풍 난세 배경의 프린세스 메이커식 육성 시뮬레이션. 가상 인물을 15세부터 25세까지
월 단위 스케줄로 육성하여 엔딩(장군/책사/호족/상인/낙향/요절)에 도달한다.

## 기술 규칙
- Vite + Vanilla TypeScript. 프레임워크 도입 금지 (React/Vue 등 제안하지 말 것)
- 게임 콘텐츠(커맨드/이벤트/엔딩)는 반드시 `src/data/*.json`에 정의.
  엔진 코드(`src/game/`)에 콘텐츠를 하드코딩하지 않는다.
- `src/game/`은 DOM을 몰라야 한다 — UI 없이 순수 함수로 테스트 가능해야 함.
  DOM 접근은 `src/ui/`에서만.
- 난수는 `src/game/random.ts`의 시드 기반 RNG만 사용. `Math.random()` 직접 호출 금지
  (같은 seed면 세이브가 동일하게 재현돼야 버그를 잡을 수 있다).
- 모든 세이브에 `schemaVersion`을 넣는다. 구조가 바뀌면 `save.ts`의 migrate에서 변환.
- UI 텍스트는 전부 한국어
- **PC 웹 가로형 우선.** 넓은 화면(중앙 정렬 max-width ~1240px)에 정보를 밀도 높게
  담는 대시보드 레이아웃. 모바일/안드로이드/Capacitor는 고려하지 않는다.
- localStorage 접근은 `src/game/save.ts`를 통해서만 (저장 백엔드 교체 대비 추상화)
- 커밋 메시지는 한국어로 간결하게

## 워크플로우
- 세션 시작 시 `HANDOFF.md`를 먼저 읽는다
- 세션 종료 시 `HANDOFF.md`에 완료 항목/미완료 항목/다음 세션 할 일을 갱신한다
- 기능 단위로 커밋. `dist/`는 커밋하지 않는다

## 도메인 용어
- 턴 = 1개월. 1년 = 12턴, 총 120턴(10년)
- 스탯: 무력/지략/통솔/인망/체력/스트레스, 자원: 금전
- DC(난이도)가 있는 선택지는 스탯 판정: 성공확률 = clamp((stat - dc + 50) / 100)

## 개발 환경 (중요)
- 이 프로젝트는 **Windows 네이티브**에서 개발한다 (WSL2 미사용).
- 로컬 경로: `C:\dev\three-kingdoms-maker`
- 배포 대상은 PC 웹 브라우저 (정적 사이트). 서버/모바일 앱 없음.
- Node.js는 `C:\Program Files\nodejs`에 설치됨. **새 PowerShell 세션에서 `node`를 못 찾으면**
  머신 PATH를 갱신해야 함: `$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine")+";"+[System.Environment]::GetEnvironmentVariable("Path","User")`
- 실행: `npm run dev` (Vite), `npm run typecheck` (tsc --noEmit), `npm run build`

## 폴더 구조
```
src/
├─ main.ts            진입점 (UI 부트스트랩)
├─ game/              게임 엔진 (DOM-free, 순수)
│  ├─ state.ts        GameState 타입 + 초기 상태 + schemaVersion
│  ├─ stats.ts        스탯 정의, clamp, DC 판정
│  ├─ random.ts       시드 기반 RNG
│  ├─ schedule.ts     월 커맨드 실행 엔진 (data/commands.json 해석)
│  ├─ events.ts       이벤트 트리거/분기 엔진 (data/events.json 해석)
│  ├─ endings.ts      엔딩 판정 (data/endings.json 해석)
│  └─ save.ts         localStorage 세이브/로드 (추상화 경계)
├─ data/              콘텐츠 (JSON) — 코드와 분리
│  ├─ commands.json   커맨드 8종
│  ├─ events.json     이벤트 (현재 테스트 3개)
│  └─ endings.json    엔딩 6종
├─ ui/                DOM 렌더 / 화면 (엔진을 import, 역방향 금지)
│  ├─ render.ts       DOM 헬퍼 (h, mount)
│  ├─ screens.ts      화면 라우터 (title/new-game/load/settings + 게임 진입)
│  └─ game.ts         인게임 대시보드 (HUD/스탯/커맨드/로그) + 턴 루프 + 이벤트·엔딩 오버레이
└─ styles/main.css    PC 웹 가로형 대시보드 테마
```

# HANDOFF

세션 간 인수인계 문서. **세션 시작 시 이 파일을 먼저 읽고**, 종료 시 갱신한다.

---

## 현재 버전: v0.0.0 (세션 1 완료)

## 세션 1 — 스캐폴딩 (완료)
- [x] Vite + Vanilla TypeScript 초기화 (Vite 8 / TS 6 / Node 24, Windows 네이티브 `C:\dev`)
- [x] tsconfig에 `resolveJsonModule` + `strict` 추가
- [x] 폴더 구조 생성 (game / data / ui / styles)
- [x] 타입 + 엔진 스캐폴드:
  - state.ts (GameState, schemaVersion, 120턴/15→25세, turnToDate, createInitialState)
  - stats.ts (스탯 6종, clamp, applyStatDeltas, successChance)
  - random.ts (시드 기반 RNG — xmur3+mulberry32)
  - schedule.ts (커맨드 8종 해석, runCommand로 1턴 진행)
  - events.ts (트리거/조건 매칭, DC 판정 resolveChoice)
  - endings.ts (우선순위 기반 판정, collapse/finish)
  - save.ts (localStorage 추상화, auto+수동3 슬롯, export/import, migrate 훅)
- [x] 데이터: commands.json(8), events.json(테스트 3), endings.json(6)
- [x] UI: render.ts(h/mount), screens.ts(title/new-game/load/settings 라우터)
- [x] 타이틀 화면 "삼국지 메이커 / Maker of Three Kingdoms" 렌더 + 새 게임/이어하기/설정 버튼
- [x] CLAUDE.md 생성, HANDOFF.md 초기화

## 세션 2 할 일 — 게임 코어 (턴 루프가 도는 것까지)
- [ ] **새 게임 화면**: 이름/출신 입력 → seed 발급 → createInitialState → 게임 화면 진입
- [ ] **게임 화면 (스케줄)**: 현재 날짜/나이/스탯 6종/금전 표시 + 월 커맨드 8종 버튼
- [ ] runCommand로 턴 진행 → 상태 갱신 → 자동 저장(save.ts autoSave)
- [ ] 체력 0 → collapse 엔딩 처리 훅 (판정은 endings.ts, 화면은 세션 4)
- [ ] ui/render.ts에 스탯 바/커맨드 목록 컴포넌트 추가
- [ ] (권장) game 엔진 단위 테스트 붙일지 검토 — 붙인다면 Vitest 추가

## 이후 세션 계획
- 세션 3: events 엔진을 턴 루프에 연결 + 이벤트 10개 + 선택지 모달 UI
- 세션 4: endings 화면 + 이벤트 10개 추가 + 세이브/로드 UI 완성
- 세션 5: 밸런싱 패스 + 스탯 곡선 튜닝 + 폴리시
- 0.3 이후: Capacitor로 Android 앱화 (save.ts의 localStorage → @capacitor/preferences)

## 메모
- 커맨드/이벤트/엔딩 수치는 **임시 플레이스홀더** — 밸런싱은 세션 5.
- events.json의 이벤트들은 `[테스트]` 표기. 실제 콘텐츠로 교체 예정.
- 아직 없음(의도적): 서버/로그인/전투 애니메이션/온라인 — 재미 검증 후에만.

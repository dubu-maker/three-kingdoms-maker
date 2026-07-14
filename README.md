# 삼국지 메이커

프린세스 메이커식 월간 육성과 삼국지의 인물·사건·시대를 결합한 PC 웹 게임입니다.

## 기술 구성

- React 19 + TypeScript 6
- Vite 8
- Zustand: 클라이언트 게임 상태
- Zod: 세이브 데이터와 외부 데이터 검증
- Vitest + Testing Library: 단위·컴포넌트 테스트
- Oxlint + Prettier: 코드 품질과 포맷

## 시작하기

Node.js 24 이상과 npm 11 이상이 필요합니다.

```bash
npm install
npm run dev
```

개발 서버는 기본적으로 `http://localhost:5173`에서 실행됩니다.

## 명령어

| 명령어               | 용도                                 |
| -------------------- | ------------------------------------ |
| `npm run dev`        | 개발 서버 실행                       |
| `npm run build`      | 타입 검사 후 배포 빌드 생성          |
| `npm run test`       | 테스트 1회 실행                      |
| `npm run test:watch` | 테스트 감시 모드                     |
| `npm run lint`       | Oxlint 검사                          |
| `npm run format`     | Prettier로 파일 정리                 |
| `npm run check`      | 타입·린트·테스트·빌드·포맷 전체 확인 |

## 폴더 구조

```text
src/
├─ app/                  # 앱 진입 UI와 전역 조립
├─ features/             # 기능 단위 모듈
│  └─ game/model/        # 게임 상태와 세이브 스키마
├─ shared/               # 여러 기능이 함께 쓰는 코드와 스타일
└─ test/                 # 공통 테스트 설정
```

도메인 로직은 React 컴포넌트와 분리하고, 저장 가능한 데이터는 Zod 스키마를 기준으로 관리합니다. 게임 시스템이 커지면 `features` 아래에 일정, 인물, 관계, 이벤트, 결말 모듈을 각각 추가합니다.

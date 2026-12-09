---
title: "발표 자료·HTML의 AI 디자인 슬롭 제거 기준"
wiki_type: concept
tags: [anti-ai-design, design-system, html, presentation, avoid-ai-design, hallmark, impeccable, clear-artifact, editable-html]
last_modified_at: 2026-12-08
excerpt: "AI가 만든 웹 화면이나 발표 자료가 엇비슷하게 촌스러워 보이는 이유는 분포 수렴(Distributional Convergence) 때문이다. 실제로 v11 발표 연습 HTML을 avoid-ai-design/scripts/detect.mjs(v0.5.0)로 검사하자 다크 네이비 슬레이트 배경(SD9), 좌측 컬러 선(K4), 포커스 링 누락(K7), 가운뎃"
---

<span class="wiki-type-badge">concept</span>

## Summary
AI가 만든 웹 화면이나 발표 자료가 엇비슷하게 촌스러워 보이는 이유는 분포 수렴(Distributional Convergence) 때문이다. 실제로 `v11` 발표 연습 HTML을 `avoid-ai-design/scripts/detect.mjs`(`v0.5.0`)로 검사하자 다크 네이비 슬레이트 배경(`SD9`), 좌측 컬러 선(`K4`), 포커스 링 누락(`K7`), 가운뎃점 메타 연결 69회(`SD4d`)와 중첩 카드(`K11`)가 한꺼번에 잡혔다. 이를 오프화이트 에디토리얼 지면으로 바꾸고 `avoid-ai-design`·`hallmark`·`impeccable` 기준과 다중 뷰포트 렌더 검사를 결합하자 `v12` HTML은 `0 findings`로 통과했다. 2026-12-08에는 읽기 뷰를 유지하다 수정 버튼으로만 열리는 편집 가능 리허설 HTML과 샌드박스 폴백을 얹고도 `detect.mjs` 0건과 인라인 512KB 이하를 그대로 지켰다.

비유하면 프랜차이즈 모델하우스 인테리어와 같다. 어디에 맡겨도 어두운 네이비 벽지(`SD9`), 문 옆 세로 포인트 띠(`K4`), 액자 안에 또 넣은 액자(`K11`), 문패마다 붙인 가운뎃점(`SD4d`)을 기계적으로 붙여 놓는다. 이 습관적 장식을 코드와 시각 규칙에서 덜어내야 사람이 조판한 에디토리얼 화면이 된다.

## Key Facts
- **분포 수렴(Distributional Convergence)**: Anthropic 엔지니어링 블로그(*Improving frontend design through Skills*)는 모델이 학습 분포의 평균적인 UI 관습으로 쏠리는 현상을 `frontend-design` 맥락의 핵심 문제로 다룬다.
- **코드·시각 슬롭 분류(`SD1~SD9`, `K1~K14`)**: `funboy322/avoid-ai-design`(`v0.5.0`)은 `ai-tells-catalog.md`와 정적 검사기 `detect.mjs`로 AI 디자인 패턴을 수치·코드로 판별한다.
- **바닥선 금지 규칙(`hallmark`, `impeccable`)**: `Nutlope/hallmark`(`v2.0.0`)의 The Floor는 #9 아이브로우 금지와 #10 가운뎃점·화살표 메타 크롬 금지를 못 박고, `pbakaus/impeccable`(`v4.13.1`/`skill-v4.13.2`, `craft-floor.md`)은 좌측 컬러 선·중첩 카드·반복 아이브로우를 배제한다.
- **발표 덱 전용 기준**: `changemaner/design-taste-frontend`(`deck-mode.md`)는 발표 슬라이드 맥락의 디자인 기준을 제공한다.
- **검증 수렴(`v11 -> v12`)**: `detect.mjs` 기준 `v11`의 코드 확정 결함 4건(`P0 0 · P1 3 · P2 1 · stack 4`)이 `v12` 워크스페이스·인라인 HTML에서 모두 `0 findings (P0 0 · P1 0 · P2 0)`으로 줄었다.
- **읽기 우선 편집 HTML과 샌드박스 폴백**: 리허설 HTML에 대본 편집 기능을 추가할 때는 모바일 스크롤 중 오터치로 키보드가 뜨지 않도록 기본 읽기 뷰를 유지하고 `대본 수정`·`전체 수정` 버튼을 눌렀을 때만 `<textarea>`로 전환한다. 채팅 인라인 등 `localStorage`·클립보드 권한이 막힌 환경을 대비해 안내 전환, 수동 복사 상자, `.md` 내려받기, 2회 클릭 확인 초기화 폴백을 함께 둔다.

## Details

### 1. 먼저 눈에 띄는 대표 AI 디자인 슬롭
실제 `v11` 발표 자료와 HTML 진단에서 반복 검출된 코드·시각 결함 목록이다.

- **색상·면 장식 클리셰(`SD9`, `SD2/SD8`, `K4`)**: 다크 네이비 슬레이트(`#12161d`, `SD9`), 아시드 그린(`SD2/SD8`), 카드나 인용 블록 왼쪽에 세로로 긋는 컬러 선(`K4`)이 대표적이다.
- **카드·배지 과밀(`K11`, `K5/K12`, `L4`)**: 카드 안에 카드를 또 넣는 다중 중첩(`K11`), 알약 배지 남발(`K5/K12`), 3열 지표 카드 도배(`L4`)가 화면 피로도를 키운다.
- **메타 크롬과 장식 기호(`SD4d`, `hallmark` #9·#10)**: 제목 위에 작게 올리는 반복 아이브로우(#9), `항목 A · 항목 B · 항목 C`처럼 가운뎃점(`SD4d`)이나 장식 화살표로 메타 정보를 잇는 습관(#10)이다. `v11` HTML에서는 가운뎃점 메타 연결만 69회 이상 잡혔다.
- **접근성 기본기 누락(`K7`)**: 키보드 이동 시 초점을 보여 주는 `:focus-visible` 포커스 링이 빠져 있었다.

### 2. 참고한 외부 디자인 기준

| 출처 | 버전 · 문서 | 핵심 규칙 |
|---|---|---|
| Anthropic 블로그 | *Improving frontend design through Skills* | Distributional Convergence 진단 및 `frontend-design` 맥락 |
| `funboy322/avoid-ai-design` | `v0.5.0`, `ai-tells-catalog.md`, `detect.mjs` | `SD1~SD9`, `K1~K14` 카탈로그 및 정적 스캔 |
| `Nutlope/hallmark` | `v2.0.0`, The Floor | #9 아이브로우 금지, #10 가운뎃점·화살표 메타 크롬 금지 |
| `pbakaus/impeccable` | `v4.13.1`/`skill-v4.13.2`, `craft-floor.md` | 좌측 컬러 선·중첩 카드·반복 아이브로우 배제 |
| `changemaner/design-taste-frontend` | `deck-mode.md` | 발표 덱 모드 기준 |

### 3. `v12` 에디토리얼 리디자인과 전후 비교
`v12`에서는 장식 요소를 걷어내고 지면 중심 배색과 단일 포인트 컬러로 재구성했다.

| 구분 | `v11` | `v12` (에디토리얼 리디자인) |
|---|---|---|
| 지면 · 색 체계 | 다크 네이비 슬레이트(`#12161d`, `SD9`) | 오프화이트(`#fcfcfc`), 잉크(`#18181b`), 딥 잉크 블루 1색 |
| 구조 · 장식 | `K4` 좌측 바, `K11` 중첩 카드, `K5/K12` 배지, `L4` 3열 지표 | 좌측 바·중첩 카드·알약 배지 제거, `:focus-visible` 복구 |
| 기호 사용 | `SD4d` 가운뎃점 메타 69회+ | 수치 차트 내 1건 외 장식 화살표·가운뎃점 배제 |
| `detect.mjs` 결과 | 코드 결함 4건(`P0 0 · P1 3 · P2 1 · stack 4`) | 워크스페이스·인라인 모두 `0 findings (P0 0 · P1 0 · P2 0)` |

### 4. 다층 검증 게이트와 인라인 512KB 분리 전략
디자인 품질은 눈짐작이 아니라 덱·PDF·HTML·브라우저 4단계 검사로 확인한다.

```mermaid
flowchart TD
  A["슬라이드 · HTML 빌드"] --> B["구조 · 슬롭 정적 검사<br/>check-deck.py + detect.mjs + check_page.py"]
  B --> C["PDF 렌더 무결성<br/>verify_render.py + review-state.py"]
  C --> D["실브라우저 다중 뷰포트<br/>Playwright 390x844 · 1280x800"]
  D --> E["배포 용량 분리<br/>인라인 512KB 이하 vs 보관용 고화질"]
```

- **덱 · PDF 검증**: `check-deck.py` 16슬라이드·429개 편집 텍스트에서 `errors: []`, `warnings: []`를 확인했고, `verify_render.py` 16쪽 PDF에서 `overlap: []`, `body_near_footer: []`, `offcanvas: []` 및 `Pretendard` 3종만 사용함을 확인했다. `review-state.py check`도 `current: true`, `stale_files: []`를 통과했다.
- **HTML · 실브라우저 검증**: `check_page.py` 오류 0(HTML UI chrome 문구 경고 9건), Playwright Chromium 5종(워크스페이스 `390x844` 라이트/다크·`1280x800` 라이트, 인라인 `390x844` 라이트/다크)에서 `errs: []`, `ov: 0`, `imgs_ok: true`(16장), 타이머 동작과 섹션 점프 여백까지 확인했다.
- **채팅 인라인 HTML 용량 분리**: Chat 인라인 HTML 512KB 제한을 지키기 위해 인라인 버전은 600px JPEG(q=60, `490,319 bytes`)로, 워크스페이스 보관용은 880px JPEG(q=76, `1,063,756 bytes`)로 분리 생성했다.
- **미검증 한계**: 실제 PowerPoint 실시간 슬라이드쇼 재생과 강의실 프로젝터 가독성은 아직 확인하지 않았다.

### 5. 편집 가능한 리허설 HTML과 샌드박스 방어 패턴 (2026-12-08)
리허설 HTML 위에서 발표자가 대본을 직접 고쳐 쓸 수 있게 개편할 때 적용한 UI·저장 폴백 기준이다.

- **읽기 우선 토글(모바일 오터치 차단)**: 모바일 스크롤 중 잘못 탭해 가상 키보드가 튀어나오면 리허설 흐름이 끊긴다. 기본 화면은 읽기 뷰로 잠그고 장별 `대본 수정`/`완료`·`원본 복구` 또는 상단 `전체 수정` 버튼을 눌렀을 때만 자동 높이 조절 `<textarea>`로 전환하며, 상단에 실시간 총 글자 수·예상 시간·수정 장수를 집계한다.
- **저장·내보내기 3중 폴백**: 채팅 인라인 뷰어처럼 브라우저 저장소나 클립보드가 막힌 샌드박스에서도 편집본을 잃지 않게 계층을 나눴다.

| 기능 | 일반 브라우저 동작 | 샌드박스 차단·실수 방어 폴백 |
|---|---|---|
| `localStorage` 자동 저장 | 새로고침 뒤에도 장별 수정본 유지 | 차단 환경 시 조용히 실패하지 않고 안내 문구로 전환 |
| 클립보드 `대본 복사` | 전체 대본 클립보드 복사 | 권한 거부 시 수동 선택 상자 자동 열림 |
| 파일 내보내기·초기화 | `.md` 파일 내려받기 | `수정 모두 초기화`는 2회 클릭 확인으로 오작동 방지 |

- **도식 무변경 대본 수정 시 PPTX/PDF 동기화**: 슬라이드 도식(`slide_copy.json`)을 건드리지 않고 대본만 바꿀 때는 `publish_v12.py`로 16장 PPTX 발표자 노트와 PDF·렌더 이미지를 다시 동기화해 `check-deck.py`(오류·경고 0), `verify_render.py`(overlap/off-canvas 0), `review-state.py check`(`current: true`)를 재통과시켰다.
- **편집 UI 추가 후 회귀·용량 재검증**: 편집 기능을 얹은 뒤에도 워크스페이스 HTML(`1,115,024 bytes`)과 채팅 인라인 HTML(`487,386 bytes` < 512KB) 분리를 유지했다. `check_page.py`(`오류 0 · 경고 9`)와 `avoid-ai-design detect.mjs`(`0 findings`)를 통과했고, Playwright Chromium(`390x844` 라이트/다크, `1280x800` 라이트)에서 이미지 16장 로드, 가로 넘침 `0`, 가운뎃점 `0`, 줄표 `0`, 타이머, `#S14` 점프 여백(`65px`/`105px`), `localStorage` 재로드 유지(`수정 1장`), `전체 수정`(16개 `<textarea>`), `.md` 내려받기(`8,756 chars`), `localStorage` 차단 폴백 안내까지 오류 `0`을 확인했다.

## Connections
- → [한국어 AI 문체 디슬롭: 진단 맹점과 다단계 윤문 파이프라인](/wiki/concept-korean-ai-text-deslop/) : 같은 발표 개편에서 병행한 텍스트 디슬롭과 구술 대본 다듬기 기준
- → [카드뉴스 디자인 시스템: 3-Track과 디자인 잠금](/wiki/concept-cardnews-design-system-three-tracks/) : 카드뉴스 영역에서 쓰는 3-Track과 코드 지문 잠금
- → [편집 가능한 아티팩트와 SSOT 대기함 패턴](/wiki/concept-editable-artifact-staging/) : 라이브 아티팩트 SSOT 대기함 대신 독립 HTML의 `localStorage`·마크다운 내려받기로 편집을 처리하는 대조 패턴
- → [Henry Agentic System](/wiki/entity-henry-agentic-system/) : `frontend-design`·`clear-artifact`와 외부 디자인 스캐너를 결합하는 하네스

## Open Questions
- `avoid-ai-design/detect.mjs`와 `hallmark`/`impeccable` 규칙을 `clear-artifact`·`research-slides` 공통 게이트로 정식 편입할지 추가 검증이 필요하다(`Assess`).
- 실제 프로젝터 투사 환경에서 `#fcfcfc` 오프화이트 지면과 딥 잉크 블루 포인트 1색 대비가 충분히 유지되는지 현장 확인이 필요하다.
- 데스크톱 Chromium 에뮬레이션(`390x844`)은 통과했으나 실제 휴대폰 브라우저에서 로컬 HTML 파일을 직접 열어 대본 편집과 `.md` 내려받기가 매끄럽게 동작하는지 실기기 검증이 남아 있다.

<p class="wiki-sources"><b>근거 자료</b> <code>039-vwm-presentation-v12-deslop-log-2026-12-07.md</code> · <code>040-ai-deslop-mechanisms-research-2026-12-07.md</code> · <code>041-vwm-script-editable-html-2026-12-08.md</code></p>

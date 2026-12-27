---
title: "Henry Agentic System"
wiki_type: entity
tags: [agentic-system, harness, claude-code, workers, orchestration, expert-pool, henry]
last_modified_at: 2026-12-27
excerpt: "> 한 줄로: 내가 Claude Code · Orca 위에 직접 만든 개인 자동화 하네스다. 폴더 하나가 작업자(워커) 한 명이고, 단일 작업은 현재 세션에서 바로 끝내고, 여러 에이전트를 섞거나 병렬로 돌릴 때만 Orca 내장 오케스트레이션 스킬을 부른다. 2026-12-17 기준으로는 로컬 Git 리포 작업대·산출물 단일 정본(~/repos/dev-dr"
---

<span class="wiki-type-badge">entity</span>

## Summary
> **한 줄로**: 내가 Claude Code · Orca 위에 직접 만든 개인 자동화 하네스다. **폴더 하나가 작업자(워커) 한 명**이고, 단일 작업은 현재 세션에서 바로 끝내고, 여러 에이전트를 섞거나 병렬로 돌릴 때만 Orca 내장 오케스트레이션 스킬을 부른다. 2026-12-17 기준으로는 로컬 Git 리포 작업대·산출물 단일 정본(`~/repos/dev-drive`) · Orca 인라인 HTML 검토(50MB 초과 대용량만 Google Drive 창고 예외)와 호스트 역할 분산(Claude · Codex · Gemini)을 적용했고, 설계도 상단 흐름 도식과 **목적·프로젝트 범위 × 실행 기능** 두 축으로 요청을 읽으며 훅은 0개다(12-05 제거). 2026-11-28 실측은 워커 폴더 11(휴면 6 별도) · 에이전트 10(+ 벤더링 3) · 스킬 14다. 이후 수치는 `harness_map.py`가 실측한다.

사무실에 비유하면 이렇다. 워커는 각자 자기 책상(폴더)에서 일하고, 앞사람이 `output/` 트레이에 서류를 두면 뒷사람이 `input/` 트레이에서 가져간다. 9월 v12에서는 하네스 내부의 별도 안내데스크(supervisor 에이전트)를 없애고 `CLAUDE.md` 라우팅표 한 장으로 줄였다. 11월에는 여기에 모델 라우팅과 PC 공통 규칙을 얹고, 세션 간 협업만 **Orca 내장 오케스트레이션**에 맡기도록 역할을 나눴다.

## Key Facts
- **2계층 실행 구조 (세션 안 하네스 + 세션 간 Orca)**: 단일 작업과 탐색은 현재 세션(직접 처리 또는 내부 서브에이전트)이 끝낸다. `claude` · `codex` · `antigravity`처럼 에이전트를 교차하거나 병렬 감독이 필요할 때만 Orca 내장 `orchestration` · `orca-cli` 스킬로 세션을 띄운다.
- **단일 워크스페이스(`main`) + 주제별 채팅 탭 분리 (2026-12-16 통합)**: 별도 폴더 워크스페이스나 질문별 Git Worktree 분배 대신 `dev-drive` `main` 하나만 두고 주제별 채팅 탭으로 맥락을 나눈다. 대용량 체크아웃과 `.gitignore` 원자료 누락·머지 비용 없이 바로 작업할 수 있다.
- **라우팅 SSOT = `CLAUDE.md` 표 하나**: 라우터 에이전트를 한 단 더 거치면 컨텍스트가 두 번 쌓인다.
- **정의는 한 벌 + 외부 스킬 벤더링**: 에이전트는 `.claude/agents/*.md`, 스킬은 `.claude/skills/*/SKILL.md`에 두고, 의존하는 외부 스킬(`humanize-korean`, `frontend-design`)은 리포에 내장해 PC마다 플러그인 설치 상태가 달라도 같은 규칙·스킬을 쓴다(클라우드 세션은 12-05에 하네스에서 뺐다).
- **모델 × 노력 강도(Effort) 매트릭스와 Orca 인계 규약 (2026-12-16)**: 외부 공식 문서·Overthinking 연구(단순 과제에 `high`/`max` 사용 시 5~20배 비용 및 정확도 저하)와 내부 실측을 바탕으로 상황·작업별 모델과 effort(`low`·`medium`·`high`·`xhigh`)를 사전 정의하고, Orca 세션 인계 시 기본값 방치 대신 `--model`과 `--effort`를 쌍으로 명시하도록 규칙 경로를 연결했다.
- **훅 0개 + 점검 분리**: 11-28에는 클라우드 안내용 `SessionStart` 훅 1개가 남아 있었으나, 2026-12-05에 클라우드 안내 훅·클라우드 전용 도구·음성 모드까지 제거했다. 지금은 세션 자동 훅이 없고 로그 저장·백업·위키 동기화·Git 커밋은 요청할 때만 실행한다. 스크립트 점검(`weekly_check.py`)은 OS 스케줄러가 토큰 0원으로 돌리고, 세션 정리 점검은 Orca 정리 봇이 읽고 보고만 한다. 폰은 Orca로 이 PC에 연결해 쓰며 클라우드 세션용 규칙은 두지 않는다.
- **두 축 라우팅 (2026-12-10 설계도)**: 먼저 목적에 맞는 프로젝트 범위와 자료를 정하고, 그 안에서 스킬·에이전트·도구를 고른다. 요청의 키워드는 둘을 찾는 단서다. 패턴 자체는 [목적별 범위 × 실행 기능: 하네스 설계도 패턴](/wiki/concept-purpose-scoped-agent-harness-blueprint/)에 정리했다.
- **공통 규칙 9묶음**: 목적과 요청 범위 · 자료와 공개 범위 · 외부 기능 조사와 이식 · 담당·모델·도구 선택 · 작업 공간과 파일 인계 · 산출물 공통 제작 방식 · 검수와 승인 · 전달·발행·배포 · 기록과 다음 작업. 유입 쪽에 4묶음, 처리에 2묶음, 전달 쪽에 3묶음이 걸리고 기록이 다음 요청으로 이어진다. 각 묶음의 내용은 위 concept 페이지에 둔다.
- **공통 조사 에이전트 + 호스트 공통 모델 선택**: 새 도구·방식을 고르거나 처음 하는 종류의 일이면 읽기 전용 `capability-scout`로 외부 기능을 조사하고, 메인 세션이 작은 시험을 거쳐 이식한다(12-23 범위 조정). 모델은 Claude · GPT/Codex · Copilot · Gemini 모두 탐색·변환 / 조사·실행 / 판단·검토 세 능력 층과 통과 기준으로 고른다.
- **진입 문서 구조 (2026-12-23)**: `CLAUDE.md`를 목차 → 범위·기능 라우팅 → 분류별 규칙으로 묶어 10,462자에서 5,519자로 줄였다. 자동 compact 시점은 호스트 기본값을 유지한다.
- **디자이너와 감도 (2026-12-23)**: 화면·장표·카드를 새로 만들거나 크게 고칠 때 `designer` 에이전트가 참여한다. 감도(너무 많은 걸 넣지 않고도 임팩트를 줄 수 있는 힘)가 가장 위의 원칙이다. 이 항목이 더해져 설계도의 공통 규칙은 10묶음이 됐다. 흐름은 아래 "디자이너와 감도" 절에 적었다.
- **외부 비서 연결 (2026-12-27)**: API로 부를 수 없는 개인 AI 비서와는 비공개 깃허브 저장소의 이슈로 일과 메모를 주고받는다. 공통 규칙은 11묶음이 됐다. 흐름은 아래 "외부 비서와 일, 메모 주고받기" 절에 적었다.
- **정합성 점검**: `tools/harness_map.py --check`가 연결·톤 SSOT 경유·Mermaid 배선·고정 로딩 예산을 보고, `ref/harness-map/build.py --check`가 설계도 원고와 저장된 HTML의 일치를 본다.
- **세션 고정 로딩 19,965자 / 예산 20,000자 (2026-12-16 실측)**: 2026-11-28 시점(21,181자) 대비 예산 안쪽으로 들어왔으며, 구조 정합성은 `python tools/harness_map.py --check`로 자동 검사한다.

## Details

### 요청 하나가 흐르는 길 (2026-11-28 기준)

```mermaid
flowchart TD
  R([요청]) --> S{"단일 작업인가,<br/>세션 간 협업인가?"}
  S -- "단일 · 탐색" --> T["CLAUDE.md<br/>라우팅표"]
  S -- "교차 · 병렬 · 감독" --> ORCA["Orca 내장 스킬<br/>orchestration · orca-cli"]
  ORCA --> T
  T --> A["ms_specialist"]
  T --> B["writing"]
  T --> C["llm_wiki"]
  T --> D["church_posting"]
  T -.-> E["직접 처리<br/>human-agency · portfolio · thesis 등"]
  A -- "output/ → input/" --> B
  A --> V["🗣️ voice.md<br/>톤 게이트"]
  B --> V
  C --> V
  D --> V
  E --> V
  V --> O["답변 · 문서 · 시각물"]
  O --> P["발행<br/>blog_sync · datatous.github.io"]
  classDef gate fill:#2563eb,color:#ffffff,stroke:#1d4ed8,stroke-width:2px;
  class V gate;
```

- **워커별 담당 에이전트**: `ms_specialist` → `update-tracker-agent`, `writing` → `write-for-me` · `write-for-company`, `llm_wiki` → `wiki-ingest` · `wiki-query` · `wiki-lint`, `church_posting` → `church-poster`, 특정 프로젝트 전담 에이전트 1종. `human-agency` · `portfolio` · `thesis` · `wedding` · `finance`는 메인 세션이 직접 처리하거나 공용 에이전트를 조합한다.
- **웹 조사는 `research-agent`가 공용으로** 맡는다. Write · Bash 권한을 빼서 비신뢰 웹 콘텐츠를 격리한다.
- **모든 산출은 `knowledge/voice.md`를 거친다.** 글이면 `writing-styles.md`와 `humanize-korean`, 시각물이면 `frontend-design` · `clear-artifact`가 붙는다. 완성된 글에서 몇 줄만 고칠 때는 윤문을 빼고, 형식을 정하지 않은 장표는 당분간 HTML로 만든다 (2026-12-25).
- 라우팅표 원문은 여기 옮겨 적지 않는다. 정본은 `CLAUDE.md`다.

### 지금 물려 있는 것 (2026-11-28 실측)

| 구분 | 수 | 구성 요약 |
|------|----|-----------|
| 워커 폴더 | 11 | 상시·도메인 워커 9 + 연재 종료 1(`automation-series`) + 라우팅 제외 1(`memo`) |
| 에이전트 | 10 (+3) | 도메인·공용 에이전트 9 + 프로젝트 전담 1 (+ 벤더링 윤문 에이전트 3종) |
| 스킬 | 14 | 글·발행·윤문(4)·위키·로그·시각물·점검·자료 빌더 등 |
| 파이프라인 | 3 | `ms_specialist → writing`, `writing → tools/blog_sync`, `llm_wiki → datatous.github.io` |
| 프로젝트 훅 | 1 → 0 | 11-28 시점 클라우드 안내용 `SessionStart` 1개. 2026-12-05 제거되어 현재 0개 |
| 휴면 워커 | 6 | `ppt_team_agent` · `data_analysis` · `ideaing` · `retrospective` · `higgsfield` · `daily_brief` |

### 메모리: 4가지 타입

Claude Code 자동 메모리(`~/.claude/projects/<프로젝트>/memory/`)와 리포 공용 규칙(`.claude/rules/`)을 함께 쓴다. 오래 갈 피드백은 리포 `.claude/rules/feedback.md`로 올려 여러 PC가 함께 읽도록 맞췄다. 한 PC의 auto-memory에만 남긴 규칙은 다른 PC로 이어지지 않기 때문이다.

- `user`: 나에 대한 것(역할, 선호, CLI 숙련도)
- `feedback`: 내가 교정하거나 확인해 준 작업 방식. 오래 갈 규칙은 리포로 승격
- `project`: 진행 중인 일의 상태·기한
- `reference`: 외부 시스템 포인터와 도구 함정

### 공개 위키 발행: llm_wiki → datatous.github.io

`python tools/blog_sync/publish_wiki.py` 한 줄이 변환(`wiki_to_blog.py`)부터 블로그 repo 커밋·푸시까지 한다.

- **fail-closed**: 프론트매터에 `visibility: public`이 없으면 안 나간다.
- **공개본은 읽기 좋게 가공한다**. `위키링크`는 실제 링크로 바꾸고, 출처 태그는 페이지 끝 "근거 자료" 한 줄로 모은다. Mermaid 블록은 사이트에서 그림으로 렌더된다.
- **발행은 한 체크아웃에서만**: 변환기는 원본에 없는 공개 페이지를 지우므로 정본 체크아웃 한 곳에서만 발행한다.

### 디슬롭 검증 · 리서치 레이더 연동 (2026-12-07)
- **벤더링 스킬 원본 보존 + 외부 스캐너 결합**: `ref/humanize-korean.md` 규정에 따라 `.claude/skills/humanize-korean/` 원본은 수정하지 않고, 발표 자료·안내 HTML 윤문 시 `--genre report` 대신 `--genre blog`로 `diagnostician -> monolith -> finalizer` 3단계를 모두 돌린다. 여기에 외부 결정적 스캐너(`pebblous/measure.py`, `avoid-ai-design/detect.mjs`)와 `C-13` 제목 검사, `hallmark`·`impeccable` 규칙을 작업 파이프라인에 결합했다(발표 파이프라인 `Adopt`, 하네스 정식 벤더 승격 여부는 `Assess`).
- **외부 조사 레지스트리 확장**: 문체·디자인 디슬롭에 관한 공개 GitHub 저장소 9건을 `ref/research/sources.json`에 추가하고 `research_radar.py record`/`refresh`/`check`를 통과시켰다(누적 `103 sources, 99 observations`).

### 디자이너와 감도 (2026-12-23)

감도는 장식의 양이나 유행이 아니다. 고객 장표는 명료하게, 카드뉴스는 보자마자 멈추게, 앱은 조용하게처럼 목적에 따라 세기를 바꾼다. 오타나 색 한 칸 같은 작은 수정에는 들어가지 않는다.

- **만들기 전**: `designer`가 누구에게 어떤 인상을 남길지 감도 한 줄로 정하고 추천안을 스스로 기획한다.
- **보여 주기 전**: 메인 세션이 화면을 찍어(`tools/design_shot.py`) 넘기면 `designer`가 검토하고 여백·위계·색·줄바꿈을 손본다. 고친 화면은 다시 찍어 확인한다.
- **지키는 선**: 문구와 수치, 승인된 디자인, 내가 직접 고친 부분은 바꾸지 않고 제안만 한다.
- **자라는 방식**: 웹에서 배운 것과 내 반응을 `ref/design/notes.md`에 쌓는다. 작업 두 건에서 도움이 됐거나 내가 정한 것만 판단 기준(`ref/design/playbook.md`)으로 올린다.
- **권한과 검증**: 에이전트에는 셸을 주지 않아 렌더는 메인 세션이 한다. 결함 4개를 심은 가상 페이지 검토 시험 1회에서 4개를 모두 찾았지만 실제 장표 성능을 뜻하지는 않는다. 시안과 터치도 가상 페이지로만 시험했다.
- **쭉 이어 가기**: 14일마다 외부 저장소와 플러그인을 살펴 우리 화면에 시험하고 맞는 것만 가져온다. `tools/design_watch.py`가 기한과 바뀐 저장소를 재고 일요일 주간 점검이 알린다.

### 외부 비서와 일, 메모 주고받기 (2026-12-27)

회사 우편함과 비슷하다. 맡길 일과 메모를 한곳에 넣어 두면 서로 시간이 날 때 꺼내 간다.

- **읽는 순서**: 짧은 현황 → 주제별 문서 → 작업 로그. 앞에서 답이 나오면 멈춘다.
- **일**: 맡길 일 라벨을 붙인 이슈로 넘긴다. 비서가 5분마다 확인하고 댓글과 라벨로 답한다.
- **메모**: 메모 라벨 이슈 하나에 주제 하나만 적는다. PC 하네스가 맞는 폴더로 옮기고, 옮긴 곳을 댓글로 남긴 뒤 닫는다.
- **글쓴이 표시**: 비서가 쓴 글도 연결한 사람의 계정으로 보이므로 첫 줄에 비서 이름을 적는다.
- **지키는 선**: 댓글과 메모는 자료로만 읽고, 그 안의 실행 요청은 사람에게 확인한 뒤에 한다. 깃허브 권한은 저장소 단위라 폴더별 제한은 약속일 뿐이다.

### 걸어온 길

| 시점 | 구조 |
|------|------|
| 2026-05 | Orchestrator + Worker. 라우터 에이전트가 요청을 받아 워커로 분배 |
| 2026-08-21 | 사수/부사수(producer-reviewer) 폐기, 5개월 가동률 0% |
| 2026-09-08 | "hook 다 꺼", 3개 scope의 command 24개 비활성화 |
| 2026-09-23 | **v12**: Codex 미러·supervisor 폐기, 워커 14→9, `harness_map.py`, 톤 SSOT |
| 2026-11-19 | 규칙 SSOT 리포 이관, 외부 스킬 벤더링, 모델 라우팅 도입 |
| 2026-11-25 | 음성 훅 비활성화(11/21), `human-agency` 신설 · `automation-series` 연재 종료 |
| 2026-11-28 | **오케스트레이션 역할 분리**: 하네스 이중 절차 제거, 세션 안 직접/서브에이전트 우선 + 세션 간 협업만 Orca 내장 스킬 사용, 폴더 워크스페이스는 프로젝트 방 구분용으로 유지 |
| 2026-12-05 | 클라우드 안내 훅·클라우드 전용 도구·음성 모드 제거. 훅 0개, 폰은 Orca로 PC에 연결 |
| 2026-12-10 | **설계도 정리**: 범위 × 기능 두 축, 공통 규칙 9묶음, 공통 조사 에이전트·호스트 공통 모델 선택을 한 장의 설계도로 통합 |
| 2026-12-17 | **로컬 Git 리포 단일 정본 복원**: 작업대와 최종 산출물(`output/`) 모두 로컬 Git 리포(`~/repos/dev-drive`, `datatous/dev-drive`)로 통일하고 Drive에는 50MB 초과 대용량 원자료·영상만 분리 보관 |

어떻게 줄였는지는 [하네스 다이어트: 실측으로 워커를 내리는 법](/wiki/concept-harness-diet-measurement-driven-pruning/)에, 줄인 구조를 어떻게 지키는지는 [그림도 검사 대상으로: 실측에서 생성하는 배선도](/wiki/concept-generated-diagrams-as-consistency-checks/)에 따로 정리했다.

## Connections
- → [목적별 범위 × 실행 기능: 하네스 설계도 패턴](/wiki/concept-purpose-scoped-agent-harness-blueprint/) : 2026-12-10 설계도의 두 축·공통 규칙 9묶음·조사 에이전트·모델 선택 상세
- → [하네스 다이어트: 실측으로 워커를 내리는 법](/wiki/concept-harness-diet-measurement-driven-pruning/) : 14개까지 늘었던 워커를 줄이고 유지하는 방법
- → [그림도 검사 대상으로: 실측에서 생성하는 배선도](/wiki/concept-generated-diagrams-as-consistency-checks/) : `harness_map.py --check`와 자동 생성 배선도
- → [카드뉴스 디자인 시스템: 3-Track과 디자인 잠금](/wiki/concept-cardnews-design-system-three-tracks/) : 공용 카드뉴스 도구의 3-Track 디자인과 코드 잠금
- → [한국어 AI 문체 디슬롭: 진단 맹점과 다단계 윤문 파이프라인](/wiki/concept-korean-ai-text-deslop/) : `humanize-korean` 3단계 실행과 외부 텍스트 스캐너 결합 기준
- → [발표 자료·HTML의 AI 디자인 슬롭 제거 기준](/wiki/concept-anti-ai-design-presentation-html/) : `avoid-ai-design`·`hallmark`·`impeccable` 기반 HTML·슬라이드 품질 게이트
- → [Harness Engineering](/wiki/concept-harness-engineering/) : 이 시스템이 따르는 상위 관점
- → [12 Agentic Harness Patterns](/wiki/concept-12-harness-patterns/) : 패턴 목록
- → [Claude Code Architecture](/wiki/concept-claude-code-architecture/) : 기반 아키텍처
- → [메일 첨부파일 자동화의 MCP 제약과 우회 경로](/wiki/concept-mail-attachment-automation-constraint/) : 개인 데이터 파이프라인을 붙일 때의 제약
- → [로컬 음성 에이전트 파이프라인 구성 패턴 (Windows)](/wiki/concept-local-voice-agent-pipeline/) : 음성 입출력 확장의 상세(2026-11-21 이후 비활성화)
- → [네이버 메일 IMAP 연동: 인증 강제와 인코딩 함정](/wiki/concept-naver-mail-imap-integration/) : 읽기 전용 메일 조회 도구와 구현 함정

## Open Questions
- 세션 고정 로딩은 2026-12-16 기준 예산(20,000자) 안쪽(19,965자)이지만 향후 규칙 추가 시 예산 관리가 필요하다.
- 워커 간 `output/ → input/` 전달은 메인 세션이 직접 이어 준다.
- 토큰 사용량은 세션 단위로만 보며 워커별 비용 대시보드는 없다.

<p class="wiki-sources"><b>근거 자료</b> <code>023-harness-v12-orchestration-slimming-2026-09-23.md</code> · <code>034-harness-v13-orca-orchestration-update-2026-11-28.md</code> · <code>026-harness-v12-technical-details-2026-09-23.md</code> · <code>048-harness-system-blueprint-2026-12-10.md</code> · <code>066-harness-entry-restructure-defaults-first-2026-12-23.md</code> · <code>068-harness-designer-agent-and-gamdo-2026-12-23.md</code> · <code>076-external-assistant-handoff-and-memo-inbox-2026-12-27.md</code> · <code>024-harness-generated-diagram-check-gate-2026-09-23.md</code> · <code>007-harness-claude-md-snapshot.md</code> · <code>025-wiki-publish-pipeline-fixes-2026-09-23.md</code> · <code>039-vwm-presentation-v12-deslop-log-2026-12-07.md</code> · <code>040-ai-deslop-mechanisms-research-2026-12-07.md</code></p>

---
title: "HTML 장표 CSS 함정: 애니메이션이 막는 카드 뒤집기와 클래스 이름 충돌"
wiki_type: concept
tags: [html, css, animation, transform, flip-card, naming, gotcha, presentation]
last_modified_at: 2026-12-17
excerpt: "HTML 장표에 카드 뒤집기나 목업 표를 더하다 만나는 CSS 함정 두 가지다. 하나는 등장 애니메이션이 끝난 뒤에도 transform 값을 쥐고 있어 뒤집기 선언이 무시되는 문제다. 다른 하나는 덱 전역의 짧은 클래스 이름이 새 블록에 새어 들어와 엉뚱한 도형이 그려지는 문제다. 둘 다 코드에는 오류가 없고 화면만 이상해서 찾기 어렵다."
---

<span class="wiki-type-badge">concept</span>

## Summary
HTML 장표에 카드 뒤집기나 목업 표를 더하다 만나는 CSS 함정 두 가지다. 하나는 등장 애니메이션이 끝난 뒤에도 `transform` 값을 쥐고 있어 뒤집기 선언이 무시되는 문제다. 다른 하나는 덱 전역의 짧은 클래스 이름이 새 블록에 새어 들어와 엉뚱한 도형이 그려지는 문제다. 둘 다 코드에는 오류가 없고 화면만 이상해서 찾기 어렵다.

## Key Facts
- `animation-fill-mode: both`는 애니메이션이 끝난 뒤에도 마지막 keyframe 값을 유지한다. keyframes가 `transform`을 쓰면 `transform:none`이 계속 남는다.
- 애니메이션이 만드는 값은 일반 선언보다 우선한다. 그래서 `.flipped{transform:rotateY(180deg)}`는 이름대로 클래스가 붙어도 적용되지 않는다.
- 해결은 둘이다. 앞뒷면을 안쪽 래퍼로 감싸 회전을 맡기거나, 개별 속성 `rotate`·`scale`을 쓴다.
- 오래 덧쓴 덱에는 `dn`, `up`, `on` 같은 짧은 이름이 전역 규칙으로 이미 있다. 새 블록의 `td.dn`이 그 스타일을 받아 화살표 도형이 그려졌다. 새 블록에는 접두사를 붙인다.

## Details

### 1. 등장 애니메이션이 카드 뒤집기를 막는 이유
비유하면 사진을 액자에 고정한 것과 같다. 등장 애니메이션이 끝났는데도 `both`가 마지막 장면(`transform:none`)을 액자에 못 박아 두고, 뒤집기 규칙이 그 위에서 아무리 돌리라고 해도 액자가 안 돈다.

```css
/* 문제: 같은 요소에 등장 애니메이션과 회전이 겹친다 */
.card { animation: rv .7s both; }          /* keyframes 안에 transform이 있다 */
.card.flipped { transform: rotateY(180deg); } /* 무시된다 */
```

해결 A는 층을 나누는 방법이다. 바깥 카드는 등장 애니메이션과 `perspective`만 맡고, 앞뒷면을 감싼 안쪽 래퍼가 회전한다. 두 transform이 서로 다른 요소에 있어 겹치지 않는다.

```css
.card { animation: rv .7s both; perspective: 900px; }
.flip-in { transform-style: preserve-3d; transition: transform .6s; }
.card.flipped .flip-in { transform: rotateY(180deg); }
```

해결 B는 개별 속성을 쓰는 방법이다. `rotate`·`scale`은 `transform`과 별개 속성이라 애니메이션의 `transform`과 합성된다. 구조를 바꾸지 않아도 되지만 3D 뒤집기(`rotateY`)는 이 방법만으로 어렵다. 3D 뒤집기는 A가 맞다.

점검 방법은 브라우저 개발자 도구에서 해당 요소의 Computed 값을 보는 것이다. 클래스는 붙었는데 `transform`이 `none`이면 애니메이션이 쥐고 있는 것이다.

### 2. 짧은 일반 클래스 이름의 충돌
오래 덧쓴 덱은 CSS가 한 파일에 계속 쌓인다. 처음 화살표 도형용으로 만든 `.dn`이 전역으로 남아 있는데, 나중에 목업 표에서 "내려감"을 뜻하는 `td.dn`을 만들면 같은 이름이라 도형 스타일이 따라온다.

| 구분 | 위험한 이름 | 안전한 이름 |
|---|---|---|
| 방향 표시 | `dn`, `up` | `mock-dn`, `mock-up` |
| 상태 표시 | `on` | `mock-on` |

새 블록을 더할 때는 먼저 기존 CSS에서 이름을 검색하고, 짧은 일반 이름은 처음부터 블록 접두사를 붙인다. 충돌이 의심되면 증상이 나타난 요소의 적용 규칙 목록에서 엉뚱한 선택자가 걸렸는지 본다.

## Connections
- → [발표 자료·HTML의 AI 디자인 슬롭 제거 기준](/wiki/concept-anti-ai-design-presentation-html/) : 같은 HTML 장표 제작의 디자인·검증 쪽 기준
- → [편집 가능한 아티팩트와 SSOT 대기함 패턴](/wiki/concept-editable-artifact-staging/) : HTML 산출물을 다루는 인접 패턴

## Open Questions
- 카드 4장 이상, 모바일 브라우저에서의 뒤집기 동작은 실기기에서 확인하지 않았다.

<p class="wiki-sources"><b>근거 자료</b> <code>063-html-deck-css-pitfalls-2026-12-17.md</code></p>

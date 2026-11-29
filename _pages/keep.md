---
title: "연구 노트 · Human Edge"
permalink: /keep/
layout: single
author_profile: false
classes: wide
toc: true
toc_sticky: true
toc_label: "연구 노트"
header:
  overlay_image: /assets/images/header-banner.png
  overlay_filter: 0.35
excerpt: "다 맡길 수 있어도, 이건 내가 한다.<br>AI에게 넘기지 말아야 할 것과 직접 해야 할 일의 근거를 모읍니다."
---

<style>
.kp-jump{display:flex;gap:10px;flex-wrap:wrap;margin:0 0 24px}
.kp-jump a{display:inline-block;padding:10px 16px;border:1px solid #bfdbfe;border-radius:99px;font-size:.9rem;text-decoration:none}
.kp-kind{scroll-margin-top:24px}
.kp-intro{font-size:1.02rem;line-height:1.8}
.kp-keep{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:1rem 0 1.4rem}
.kp-keep div{border:1px solid #dbeafe;background:#eff6ff;border-radius:14px;padding:16px 18px;color:#0f172a;line-height:1.6}
.kp-keep b{display:block;color:#1d4ed8;font-size:1.02rem;margin-bottom:4px}
.kp-ask{border-left:3px solid #2563eb;padding:4px 0 4px 16px;margin:1rem 0 1.4rem;line-height:1.9}
.kp-kind{margin:2.2rem 0 .4rem}
.kp-kind p{margin:.2rem 0 1rem;color:#64748b;font-size:.95rem}
.kp-list{display:flex;flex-direction:column;gap:10px}
.kp-item{border:1px solid #e5e7eb;border-radius:14px;padding:14px 18px;background:#fff}
.kp-item .t{font-weight:800;color:#0f172a;line-height:1.45}
.kp-item .t a{color:#0f172a;text-decoration:none;border-bottom:1px solid #bfdbfe}
.kp-item .t a:hover{color:#1d4ed8}
.kp-item .m{margin-top:2px;font-size:.86rem;color:#64748b}
.kp-item .l{margin-top:8px;font-size:.93rem;line-height:1.65;color:#334155}
.kp-item .b{margin-top:10px;display:flex;flex-wrap:wrap;gap:6px}
.kp-item .b span{font-size:.76rem;font-weight:700;border-radius:99px;padding:3px 10px;background:#f1f5f9;color:#475569}
.kp-item .b .st{background:#eff6ff;color:#1d4ed8}
.kp-item .b a{font-size:.76rem;font-weight:700;border-radius:99px;padding:3px 10px;background:#2563eb;color:#fff;text-decoration:none}
@media (max-width:640px){.kp-keep{grid-template-columns:1fr}}
</style>

<nav class="kp-jump" aria-label="연구 노트 바로가기" markdown="0">
  <a href="{{ '/posts/what-we-keep/' | relative_url }}">첫 글에서 시작하기</a>
  <a href="#shelf">모아 둔 자료 보기</a>
</nav>

## 무엇을 연구하나요

<p class="kp-intro">AI가 할 수 있는 일은 계속 늘어납니다. 이 연구 노트는 그 반대쪽을 봅니다. <b>AI에게 넘기지 말아야 할 것, 사람이 끝까지 직접 해야 할 것</b>은 무엇인지. 논문·트렌드·책을 모으고 하나 읽을 때마다 남김 노트를 씁니다. 시작한 이유는 <a href="{{ '/posts/what-we-keep/' | relative_url }}">첫 글</a>에 적었습니다.</p>

<div id="shelf"></div>

## 모아 둔 자료

<div class="hub-filter" role="group" aria-label="자료 종류" markdown="0">
<button type="button" data-kind-filter="all" aria-pressed="true">전체</button><button type="button" data-kind-filter="paper" aria-pressed="false">논문</button><button type="button" data-kind-filter="trend" aria-pressed="false">트렌드</button><button type="button" data-kind-filter="book" aria-pressed="false">책</button>
</div>
<label class="hub-search" for="research-search">자료 검색<input id="research-search" type="search" placeholder="제목, 저자, 내용으로 검색" autocomplete="off"></label>
<p id="research-count" role="status" aria-live="polite"></p>
<p class="hub-help">직접 만든 자동화 경험은 <a href="/posts/?cat=ax">AX 실전 노트 · 자동화 연대기</a>에서 읽을 수 있어요.</p>

상태는 **꽂아 둠 → 읽는 중 → 노트 발행 → 다시 봄** 순서로 바뀝니다. 읽은 범위는 항목마다 따로 적습니다.

{% assign shelf = site.data.shelf %}
{% assign kinds = "paper|논문|실험과 조사. 맡긴 뒤 사람에게 실제로 무슨 일이 생기는지;trend|트렌드|기업 보고서와 제도. 세상이 지금 무엇을 맡기려 하는지;book|책|이 질문을 오래 고민해 온 사람들의 생각" | split: ";" %}
{% for kd in kinds %}
{% assign kp = kd | split: "|" %}
{% assign items = shelf | where: "kind", kp[0] %}
<div class="kp-kind" id="{{ kp[0] }}" markdown="0">
  <h3>{{ kp[1] }} <small>· {{ items | size }}</small></h3>
  <p>{{ kp[2] }}</p>
  <div class="kp-list">
  {% for it in items %}
    {% assign head = it.url | slice: 0 %}
    {% if head == "/" %}{% assign href = it.url | relative_url %}{% else %}{% assign href = it.url %}{% endif %}
    <div class="kp-item" data-kind="{{ kp[0] }}">
      <div class="t">{% if it.url != "" %}<a href="{{ href }}">{{ it.title | escape }}</a>{% else %}{{ it.title | escape }}{% endif %}</div>
      <div class="m">{{ it.by | escape }} · {{ it.year }} · {{ it.venue | escape }}</div>
      <div class="l">{{ it.line | escape }}</div>
      <div class="b"><span class="st">{{ it.status }}</span><span>읽은 범위 · {{ it.checked | escape }}</span>{% if it.note_url != "" %}<a href="{{ it.note_url | relative_url }}">노트 읽기</a>{% endif %}</div>
    </div>
  {% endfor %}
  </div>
</div>
{% endfor %}


<details class="hub-details" markdown="0"><summary>Human Edge 기준과 노트 쓰는 법</summary>
<h3>넘기지 않을 것 네 가지</h3>
<p>길 찾기는 내비에 맡겨도 목적지는 내가 찍습니다. 그 비유에서 나온 기준입니다.</p>
<div class="kp-keep">
  <div><b>목적</b>어디로 갈지, 무엇이 좋은 결과인지는 내가 정합니다.</div>
  <div><b>판단과 책임</b>틀린 걸 알아채고 내 이름으로 내보낼지는 내가 결정합니다.</div>
  <div><b>숙련과 배움</b>맡기면 실력이 줄어드는 연습은 직접 합니다.</div>
  <div><b>관계와 의미</b>함께하는 과정 자체가 목적인 일은 줄이지 않습니다.</div>
</div>
<h3>맡기기 전에 묻는 네 가지</h3>
<div class="kp-ask">
<b>되돌릴 수 있나</b> · 틀려도 다시 할 수 있는 일인가<br>
<b>결과를 확인할 수 있나</b> · 맞는지 볼 근거가 같이 돌아오나<br>
<b>목적을 먼저 적었나</b> · 맡기기 전에 목적과 제약을 한 줄로 직접 썼나<br>
<b>배움을 해치지 않나</b> · 이미 익힌 일이거나 답 대신 힌트를 받는 방식인가
</div>
<p>넷 다 '예'면 마음 놓고 맡깁니다. 이 기준은 정답이 아니라 고쳐 쓸 가설입니다. 노트가 쌓이면 개정판을 냅니다.</p>
<h3>연구 노트는 이렇게 씁니다</h3>
<ul>
  <li><b>확인한 것</b>: 자료가 실제로 말한 것과 읽은 범위 (원문 본문 · 초록 · 공식 소개)</li>
  <li><b>넘기지 않을 것</b>: 네 가지 중 무엇이고, 왜인지</li>
  <li><b>맡겨도 되는 조건</b>: 맡긴다면 어떤 조건에서인지</li>
  <li><b>바뀐 생각</b>: 읽고 나서 달라진 판단</li>
  <li><b>아직 모르는 것</b>: 다음에 확인할 것과 반대 근거</li>
</ul>
<p>연구가 말한 것과 내 해석을 나눠 적습니다. 실험 · 설문 · 기업 보고서 · 저자 주장은 같은 무게로 다루지 않습니다. 생각이 바뀌면 예전 노트를 지우지 않고 고친 이유를 덧붙입니다.</p>
<h3>시작 글</h3>
<p>이 질문을 시작한 글이다. 자료를 읽고 쓴 남김 노트는 자료 목록의 ‘노트 읽기’ 링크로 따로 이어 간다.</p>
{% assign notes = site.categories['연구 노트'] %}
{% if notes and notes.size > 0 %}
<div class="entries-list">
{% for post in notes %}
  <p><a href="{{ post.url | relative_url }}"><b>{{ post.title }}</b></a> <small>· {{ post.date | date: "%Y.%m.%d" }}</small></p>
{% endfor %}
</div>
{% else %}
<p>첫 노트를 쓰는 중입니다.</p>
{% endif %}
</details>

<script src="{{ "/assets/js/hub-filters.js" | relative_url }}" defer></script>

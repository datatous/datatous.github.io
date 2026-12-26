---
title: "생각의 서가"
permalink: /keep/
layout: hub_collection
excerpt: "AI에게 어디까지 맡길지 궁금해서 책과 논문을 모으기 시작했다. 각 자료에 어디까지 읽었는지 적어 뒀다."
---

{% assign shelf = site.data.shelf %}
{% assign books = shelf | where: 'kind', 'book' %}
{% assign papers = shelf | where: 'kind', 'paper' %}
{% assign trends = shelf | where: 'kind', 'trend' %}
<header class="wrap archive-head">
  <h1 data-edit>{{ page.title }}</h1>
  <p data-edit>{{ page.excerpt }}</p>
  <a class="text-link" href="{{ '/posts/what-we-keep/' | relative_url }}"><span data-src="_pages/keep.md">서가를 만든 이유</span></a>
</header>
<div class="wrap">{% include shelf-spines.html all=true %}</div>
<div class="wrap" id="shelf">
  <div class="catalogue-tools" hidden>
    <div class="catalogue-tabs" role="group" aria-label="자료 종류">
      <button type="button" data-kind-filter="all" aria-pressed="true"><span data-src="_pages/keep.md">전체</span> <small data-no-edit>{{ shelf.size }}</small></button>
      <button type="button" data-kind-filter="paper" aria-pressed="false"><span data-src="_pages/keep.md">논문</span> <small data-no-edit>{{ papers.size }}</small></button>
      <button type="button" data-kind-filter="trend" aria-pressed="false"><span data-src="_pages/keep.md">트렌드</span> <small data-no-edit>{{ trends.size }}</small></button>
      <button type="button" data-kind-filter="book" aria-pressed="false"><span data-src="_pages/keep.md">책</span> <small data-no-edit>{{ books.size }}</small></button>
    </div>
    <label class="search-box" for="research-search">서가에서 찾기<input id="research-search" type="search" placeholder="제목, 저자, 내용" autocomplete="off"></label>
  </div>
  <p class="catalogue-count" id="research-count" role="status" data-no-edit>{{ shelf.size }}건의 자료</p>
  {% assign kinds = 'paper|논문;trend|트렌드;book|책' | split: ';' %}
  {% for kd in kinds %}
  {% assign kp = kd | split: '|' %}
  {% assign items = shelf | where: 'kind', kp[0] %}
  <section class="kp-kind" id="{{ kp[0] }}" aria-labelledby="heading-{{ kp[0] }}">
    <div class="shelf-heading"><h2 id="heading-{{ kp[0] }}"><span data-src="_pages/keep.md">{{ kp[1] }}</span> <small data-no-edit>{{ items.size }}</small></h2></div>
    {% for it in items %}
    {% assign first_char = it.url | slice: 0 %}
    {% if first_char == '/' %}{% assign href = it.url | relative_url %}{% else %}{% assign href = it.url %}{% endif %}
    <article class="kp-item" data-kind="{{ kp[0] }}" id="shelf-{{ kp[0] }}-{{ forloop.index }}">
      <div>
        <h3>{% if href and href != '' %}<a data-src="_data/shelf.yml" href="{{ href }}">{{ it.title | escape }}</a>{% unless first_char == '/' %} <span class="leaves-site" aria-hidden="true">↗</span>{% endunless %}{% else %}<span data-src="_data/shelf.yml">{{ it.title | escape }}</span>{% endif %}</h3>
        <p class="m"><span data-src="_data/shelf.yml">{{ it.by | escape }}</span><span data-no-edit> · </span><span data-src="_data/shelf.yml">{{ it.year }}</span>{% if it.venue and it.venue != '' %}<span data-no-edit> · </span><span data-src="_data/shelf.yml">{{ it.venue | escape }}</span>{% endif %}</p>
        <p class="l" data-src="_data/shelf.yml">{{ it.line | escape }}</p>
      </div>
      <div class="shelf-record">
        <span class="kp-status" data-src="_data/shelf.yml">{{ it.status | escape }}</span><small><span data-src="_pages/keep.md">읽은 범위</span><span data-no-edit> · </span><span data-src="_data/shelf.yml">{{ it.checked | escape }}</span></small>
        {% if it.note_url and it.note_url != '' %}<a href="{{ it.note_url | relative_url }}"><span data-src="_pages/keep.md">노트 읽기</span></a>{% endif %}
      </div>
    </article>
    {% endfor %}
  </section>
  {% endfor %}
  <p class="catalogue-count">꽂아 둠 → 읽는 중 → 노트 발행 → 다시 봄</p>
<details id="principles" class="hub-details" markdown="0"><summary>Human Edge 기준과 노트 쓰는 법</summary>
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
</div>
<script src="{{ "/assets/js/hub-filters.js" | relative_url }}" defer></script>

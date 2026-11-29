---
title: "생각의 서가 · Human Edge"
permalink: /keep/
layout: hub_collection
studio_class: library-page
excerpt: "AI에게 무엇을 맡기고, 무엇을 남길까. 이 질문 옆에 논문과 트렌드, 책을 꽂아 둡니다."
---

{% assign shelf = site.data.shelf %}
{% assign books = shelf | where: 'kind', 'book' %}
{% assign papers = shelf | where: 'kind', 'paper' %}
{% assign trends = shelf | where: 'kind', 'trend' %}
{% assign book_colors = '#294c79|#537396|#1b3453|#456281|#355f96|#6a7e95|#25405f|#526984|#3f5c80' | split: '|' %}
{% assign book_heights = '238|210|262|226|250|216|242' | split: '|' %}
<section class="library-entrance" aria-labelledby="library-title">
<div class="library-hero wrap">
  <div><p class="library-kicker">Henry's personal library</p><h1 id="library-title">생각의 서가</h1><p class="library-subtitle">연구 노트 · Human Edge</p>
  <p class="library-lead">AI에게 무엇을 맡기고, 무엇을 남길까.<br> 이 질문 옆에 논문과 트렌드, 책을 꽂아 둡니다.</p>
  <p class="library-fineprint">다 읽은 목록은 아닙니다. 읽은 범위와 지금 상태를 함께 적습니다.</p>
  <div class="hero-actions"><a class="studio-button" href="#shelf">책장 둘러보기</a><a class="text-link" href="{{ '/posts/what-we-keep/' | relative_url }}">이 서가를 만든 이유</a></div></div>
  <div><nav class="spine-shelf" aria-label="책등에서 골라 보기">
  {% for book in books limit:7 %}
  <a class="spine" href="#shelf-book-{{ forloop.index }}" style="--book-height:{{ book_heights[forloop.index0] }}px;--book-color:{{ book_colors[forloop.index0] }}" title="{{ book.title | escape }}"><span class="spine-title">{{ book.title | split: ' (' | first | escape }}</span><span class="spine-year">{{ book.year }}</span></a>
  {% endfor %}
  </nav><p class="shelf-caption">논문 {{ papers | size }} · 트렌드 {{ trends | size }} · 책 {{ books | size }} / 꽂아 둔 생각 {{ shelf | size }}건</p></div>
</div></section>
<div class="catalogue wrap" id="shelf">
  <div class="catalogue-tools"><div class="catalogue-tabs" role="group" aria-label="자료 종류">
  <button type="button" data-kind-filter="all" aria-pressed="true">전체 <small>{{ shelf | size }}</small></button><button type="button" data-kind-filter="paper" aria-pressed="false">논문 <small>{{ papers | size }}</small></button><button type="button" data-kind-filter="trend" aria-pressed="false">트렌드 <small>{{ trends | size }}</small></button><button type="button" data-kind-filter="book" aria-pressed="false">책 <small>{{ books | size }}</small></button>
  </div><label class="search-box"><span aria-hidden="true">⌕</span><input id="research-search" aria-label="서가에서 찾기" type="search" placeholder="제목, 저자, 내용으로 검색" autocomplete="off"></label></div>
  <p class="catalogue-count" id="research-count" role="status" aria-live="polite">{{ shelf | size }}건의 자료</p>
  {% assign kinds = 'paper|논문 서가|실험과 조사에서 확인할 것들|P;trend|트렌드 서가|일하는 방식이 바뀌는 자리|T;book|책 서가|이 질문을 오래 생각한 사람들|B' | split: ';' %}
  {% for kd in kinds %}
  {% assign kp = kd | split: '|' %}
  {% assign items = shelf | where: 'kind', kp[0] %}
  <section class="kp-kind" id="{{ kp[0] }}" aria-labelledby="heading-{{ kp[0] }}"><div class="shelf-heading"><h2 id="heading-{{ kp[0] }}">{{ kp[1] }} <small>{{ items | size }}</small></h2><p>{{ kp[2] }}</p></div>
  <div class="kp-list{% if kp[0] == 'book' %} book-list{% endif %}">
  {% for it in items %}
  {% assign head = it.url | slice: 0 %}
  {% if head == '/' %}{% assign href = it.url | relative_url %}{% else %}{% assign href = it.url %}{% endif %}
  {% if kp[0] == 'book' %}
  <article class="kp-item book-item" data-kind="book" id="shelf-book-{{ forloop.index }}">
    <div class="book-cover" style="--book-color:{{ book_colors[forloop.index0] }}"><span class="catalogue-code">HENRY'S LIBRARY / {{ it.year }}</span><h3 class="t">{{ it.title | escape }}</h3><p class="m">{{ it.by | escape }}</p></div>
    <div class="book-info"><span class="kp-status">{{ it.status }}</span><p class="l">{{ it.line | escape }}</p><div class="b"><span>읽은 범위 · {{ it.checked | escape }}</span>{% if it.note_url != '' %}<a href="{{ it.note_url | relative_url }}">노트 읽기</a>{% endif %}</div><p class="m">{{ it.venue | escape }}</p>{% if it.url != '' %}<a class="text-link" href="{{ href }}">원문 보기</a>{% endif %}</div>
  </article>
  {% else %}
  <article class="kp-item" data-kind="{{ kp[0] }}">
    <div class="catalogue-stamp"><span class="catalogue-code">{{ kp[3] }} / {{ forloop.index }} · {{ it.year }}</span><span class="kp-status">{{ it.status }}</span></div>
    <h3 class="t">{% if it.url != '' %}<a href="{{ href }}">{{ it.title | escape }}</a>{% else %}{{ it.title | escape }}{% endif %}</h3>
    <p class="m">{{ it.by | escape }}<br>{{ it.venue | escape }}</p><p class="l">{{ it.line | escape }}</p>
    <div class="b"><span>읽은 범위 · {{ it.checked | escape }}</span>{% if it.note_url != '' %}<a href="{{ it.note_url | relative_url }}">노트 읽기</a>{% elsif it.url != '' %}<a href="{{ href }}">원문 보기</a>{% endif %}</div>
  </article>
  {% endif %}
  {% endfor %}
  </div></section>
  {% endfor %}
  <div class="reading-key"><strong>서가의 상태</strong><p>꽂아 둠 → 읽는 중 → 노트 발행 → 다시 봄</p></div>
  <p class="catalogue-note">책등과 표지는 서가 탐색을 위해 만든 디자인입니다. 실제 출판 표지와 다릅니다.</p>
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

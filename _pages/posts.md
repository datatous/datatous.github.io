---
title: "작업 노트와 연구 노트"
layout: hub_collection
permalink: /posts/
excerpt: "직접 만들고 굴린 AI·자동화 기록, 그리고 사람이 끝까지 쥐어야 할 기준."
---
<header class="archive-head wrap"><p class="eyebrow">HENRY'S FIELD NOTES</p><h1>만들고, 써 보고,<br>남긴 것들.</h1><p>AX 실전 노트 · 자동화 연대기와 연구 노트를 모았습니다.</p>
<div class="hub-filter" role="group" aria-label="글 주제">
  <button type="button" data-cat="all" aria-pressed="true">전체</button><button type="button" data-cat="ax" aria-pressed="false">AX 실전 노트</button><button type="button" data-cat="research" aria-pressed="false">연구 노트</button>
</div><p class="hub-result" id="post-count" role="status" aria-live="polite"></p></header>
<div class="archive-content wrap"><div class="hub-posts" id="post-list">
{% for post in site.posts %}{% include hub-post-card.html %}{% endfor %}
</div></div>
<script src="{{ '/assets/js/hub-filters.js' | relative_url }}" defer></script>

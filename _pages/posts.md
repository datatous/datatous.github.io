---
title: "전체 글"
layout: single
permalink: /posts/
author_profile: false
classes: wide
toc: false
excerpt: "직접 만들고 굴린 AI·자동화 기록, 그리고 사람이 끝까지 쥐어야 할 기준."
---

<p>출퇴근길 개발부터 결혼 준비까지. 직접 해 본 기록과 그 과정에서 남긴 질문을 모았습니다.</p>
<div class="hub-filter" role="group" aria-label="글 주제">
  <button type="button" data-cat="all" aria-pressed="true">전체</button>
  <button type="button" data-cat="ax" aria-pressed="false">AX 실전 노트</button>
  <button type="button" data-cat="research" aria-pressed="false">연구 노트</button>
</div>
<p class="hub-result" id="post-count" role="status" aria-live="polite"></p>
<div class="hub-posts" id="post-list">
{% for post in site.posts %}
{% include hub-post-card.html %}
{% endfor %}
</div>
<p class="hub-help">읽는 시간은 본문 약 500자당 1분으로 계산한 예상값입니다.</p>
<script src="{{ '/assets/js/hub-filters.js' | relative_url }}" defer></script>

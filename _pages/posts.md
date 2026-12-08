---
title: "글"
layout: hub_collection
permalink: /posts/
excerpt: "직접 만들고 써 본 AI·자동화 이야기와, AI에게 어디까지 맡길지 고민한 글."
---
{% assign ax_posts = site.posts | where_exp: 'post', "post.categories contains 'AX 실전 노트'" %}
{% assign research_count = site.posts.size | minus: ax_posts.size %}
<header class="wrap archive-head">
  <h1 data-edit>{{ page.title }}</h1>
  <p data-edit>{{ page.excerpt }}</p>
  <div class="hub-filter" role="group" aria-label="글 종류" hidden>
    <button type="button" data-cat="all" aria-pressed="true"><span data-src="_pages/posts.md">전체</span> <small data-no-edit>{{ site.posts.size }}</small></button>
    <button type="button" data-cat="ax" aria-pressed="false"><span data-src="_pages/posts.md">AX 실전 노트</span> <small data-no-edit>{{ ax_posts.size }}</small></button>
    <button type="button" data-cat="research" aria-pressed="false"><span data-src="_pages/posts.md">연구 노트</span> <small data-no-edit>{{ research_count }}</small></button>
  </div>
  <p class="visually-hidden" id="post-count" role="status"></p>
</header>
<div class="wrap hub-posts" id="post-list">
{% for post in site.posts %}{% include hub-post-card.html post=post %}{% endfor %}
</div>
<script src="{{ '/assets/js/hub-filters.js' | relative_url }}" defer></script>

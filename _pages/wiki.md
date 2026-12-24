---
title: "지식 위키"
permalink: /wiki/
layout: hub_collection
excerpt: "공부하거나 만들다가 다시 볼 만했던 개념과 도구. 출처를 함께 적는다."
---
<header class="wrap archive-head">
  <h1 data-edit>{{ page.title }}</h1>
  <p data-edit>{{ page.excerpt }}</p>
  <a class="text-link" href="{{ '/search/?in=wiki' | relative_url }}"><span data-src="_pages/wiki.md">위키 본문 검색</span></a>
</header>
{% assign groups = "concept|개념,entity|도구·시스템,topic|주제,project|프로젝트,event|이벤트" | split: "," %}
<div class="wrap wiki-index">
{% for group in groups %}
  {% assign pair = group | split: "|" %}
  {% assign docs = site.wiki | where: "wiki_type", pair[0] | sort: "last_modified_at" | reverse %}
  {% if docs.size > 0 %}
  <section class="wiki-group" id="{{ pair[0] }}">
    <h2><span data-src="_pages/wiki.md">{{ pair[1] }}</span> <small data-no-edit>{{ docs.size }}</small></h2>
    <ul class="entry-list entry-list--notes">
      {% for doc in docs %}
      <li><a data-src="{{ doc.path }}" href="{{ doc.url | relative_url }}">{{ doc.title | escape }}</a>{% if doc.excerpt %}<p data-src="{{ doc.path }}">{{ doc.excerpt | strip_html | remove_first: '> 한 줄로: ' | remove: '**' | remove: '`' | normalize_whitespace | truncate: 140 | escape }}</p>{% endif %}{% if doc.last_modified_at %}<time datetime="{{ doc.last_modified_at | date: '%Y-%m-%d' }}">{{ doc.last_modified_at | date: '%Y.%m.%d' }}</time>{% endif %}</li>
      {% endfor %}
    </ul>
  </section>
  {% endif %}
{% endfor %}
</div>

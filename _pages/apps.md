---
title: "앱"
permalink: /apps/
layout: hub_collection
excerpt: "필요해서 직접 만든 앱. 브라우저에서 바로 써 볼 수 있어요."
share_image: /assets/images/apps/focus-timer/share.jpg
---
<header class="wrap app-list-head">
  <h1 data-edit>{{ page.title }}</h1>
  <p data-edit>{{ page.excerpt }}</p>
</header>
<div class="wrap app-list{% if site.data.apps.size > 4 %} app-list--many{% endif %}">
{% for app in site.data.apps %}
  {% assign now = site.data.app_releases[app.slug] | first %}
  <article>
    {% if forloop.first %}{% include app-stage.html app=app eager=true %}{% else %}{% include app-stage.html app=app %}{% endif %}
    <div class="app-caption">
      <div><p data-src="_data/apps.yml">{{ app.line | escape }}</p><p class="app-caption-version">{{ now.version }} <span>{{ now.date | date: '%Y.%m.%d' }}</span></p></div>
      <div class="app-caption-links"><a class="app-btn app-btn--ink" href="{{ '/apps/' | append: app.slug | append: '/' | append: app.web | relative_url }}" target="_blank" rel="noopener">바로 써 보기<span class="visually-hidden"> {{ app.name | escape }} (새 탭)</span></a><a class="app-more" href="{{ '/apps/' | append: app.slug | append: '/' | relative_url }}">자세히 보기<span class="visually-hidden"> {{ app.name | escape }}</span></a></div>
    </div>
  </article>
{% endfor %}
</div>

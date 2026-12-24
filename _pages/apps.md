---
title: "앱"
permalink: /apps/
layout: hub_collection
excerpt: "필요해서 직접 만든 앱. 브라우저에서 바로 써 볼 수 있어요."
share_image: /assets/images/apps/focus-timer/share.jpg
---
<header class="wrap archive-head">
  <h1 data-edit>{{ page.title }}</h1>
  <p data-edit>{{ page.excerpt }}</p>
</header>
{% assign lead = site.data.apps | first %}
<section class="wrap app-lead" aria-labelledby="app-lead-title">
  <div class="app-lead-copy">
    {% include app-icon.html app=lead %}
    <h2 id="app-lead-title"><a href="{{ '/apps/' | append: lead.slug | append: '/' | relative_url }}" data-src="_data/apps.yml">{{ lead.name | escape }}</a></h2>
    <p data-src="_data/apps.yml">{{ lead.summary | escape }}</p>
    {% include app-actions.html app=lead %}
    <a class="app-more" href="{{ '/apps/' | append: lead.slug | append: '/' | relative_url }}">자세히 보기</a>
  </div>
  {% include app-scene.html app=lead eager=true %}
</section>
{% if site.data.apps.size > 1 %}
<div class="wrap app-rows">
{% for app in site.data.apps offset:1 %}
  {% capture detail %}{{ '/apps/' | append: app.slug | append: '/' | relative_url }}{% endcapture %}
  <article class="app-row">
    {% include app-icon.html app=app %}
    <div>
      <h2><a href="{{ detail }}" data-src="_data/apps.yml">{{ app.name | escape }}</a></h2>
      <p data-src="_data/apps.yml">{{ app.summary | escape }}</p>
      {% include app-actions.html app=app %}
      <a class="app-more" href="{{ detail }}">자세히 보기</a>
    </div>
    <img class="app-row-shot" src="{{ '/assets/images/apps/' | append: app.slug | append: '/' | append: app.scene | relative_url }}" alt="{{ app.scene_alt | escape }}" width="1440" height="900" loading="lazy">
  </article>
{% endfor %}
</div>
{% endif %}

---
title: "앱"
permalink: /apps/
layout: hub_collection
excerpt: "필요해서 직접 만든 앱. 브라우저에서 바로 써 볼 수 있어요."
share_image: /assets/images/apps/focus-timer/share.jpg
---
<h1 class="wrap apps-title" data-edit>{{ page.title }}</h1>
<div class="fan fan--apps" style="--n:{{ site.data.apps.size }}">
{% for app in site.data.apps %}{% if forloop.first %}{% include app-panel.html app=app lead=true %}{% else %}{% include app-panel.html app=app %}{% endif %}{% endfor %}
</div>

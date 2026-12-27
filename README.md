# datatous.github.io

Henry의 AX Hub. 직접 만들고 써 본 AI·자동화 기록과, AI에게 어디까지 맡길지 고민한 글을 모은다.

[Jekyll](https://jekyllrb.com/) + [Minimal Mistakes](https://mmistakes.github.io/minimal-mistakes/) (remote_theme) 기반.


## 새 글 추가

`_posts/YYYY-MM-DD-제목.md` 형식으로 파일을 추가하고 front matter를 채운다.

```yaml
---
title: "제목"
date: YYYY-MM-DD
categories:
  - AX 실전 노트   # 또는 연구 노트
tags:
  - 태그1
  - 태그2
work_tools: [Claude Code]   # 선택. 본문에 실제로 나온 도구만
header:
  teaser: /assets/images/posts/xxx.png
excerpt: "한 줄 요약"
---
```

이미지는 웹용 사본을 만들어 본문에 넣는다. 원본 PNG·JPG는 그대로 둔다.

1. `tools/optimize_images.py`의 `CROPS`에 새 글 slug 한 줄을 더한다. 글 목록 썸네일과 공유 이미지가 여기서 나온다.
2. `python tools/optimize_images.py`를 돌리고 본문 이미지 주소는 `.webp`로 쓴다.
3. 빌드한 뒤 `python tools/site_check.py _site`로 끊긴 링크와 400KB 넘는 이미지를 확인한다.

### 카드뉴스

카드는 이미지가 아니라 HTML이다. 원고 하나로 글 속 카드, 공유 이미지, 목록 썸네일, 인스타 PNG가 모두 나온다.

- 글자: `_data/decks/<slug>.yml` · 디자인: `assets/cardnews/deck.css` · 틀: `_layouts/deck.html`
- 색은 홈과 같은 톤이다. 바탕은 남색, 제목은 흰색과 물빛 파랑 두 색이고 파란 글자는 제목에만 쓴다. 장식을 덧그리지 않는다.
- 화면 캡처는 폰 폭(350px)에서 글자가 읽히게 필요한 부분만 잘라 넣는다.
- 새 카드: YAML을 만들고 `assets/cardnews/<slug>/index.html`에 `layout: deck`, `deck: <slug>`, `sitemap: false`만 적는다.
- 글에는 `<iframe class="cardnews-frame" src="/assets/cardnews/<slug>/" title="..." loading="lazy" scrolling="no"></iframe>`을 넣는다.
- 사이트를 띄운 뒤 `python tools/cards_export.py`를 돌리면 공유 이미지와 썸네일이 나온다. 인스타용은 `<slug> --png <폴더>`를 붙인다. 카드가 있는 글은 `CROPS`에 적지 않는다.

### 앱

`/apps/`에는 직접 만들어 나눠 주는 앱을 모은다. 첫 항목이 목록 맨 위와 홈에 크게 나온다.

- 소개 문구는 `_data/apps.yml`에서 고친다. 새 앱은 여기에 한 항목, `_pages/app-<slug>.md`에 머리말, `_includes/app-hero-<hero>.html`에 직접 만져 보는 첫 장면을 넣는다. 나머지 화면은 `_layouts/app_page.html`이 그린다.
- 버전, 날짜, 바뀐 점, 받는 파일은 `_data/app_releases.json`에서 나온다. 손으로 고치지 않는다. `dev-drive`의 `tools/blog_sync/app_release.py`가 쓴다.
- 브라우저판(`apps/<slug>/app/`)과 화면 캡처(`assets/images/apps/`)도 `dev-drive`에서 `python -X utf8 tools/blog_sync/sync_apps.py --shots`로 다시 만든다. 영상이 바뀌면 `--media`도 붙인다. 공유 이미지는 첫 장면을 그대로 찍으므로, 첫 장면이 바뀌면 사이트를 띄우고 `--share http://localhost:4000`을 돌린다.
- `horizon`은 그림에서 수평선이 있는 높이(%)다. 이름이 이 선 위에 서므로 바다 영상을 바꾸면 다시 잰다.
- 받는 파일은 이 저장소의 Releases에 올린다. **릴리즈를 먼저 올리고 페이지를 배포한다.**
- 별점이나 다운로드 수처럼 확인할 수 없는 숫자는 넣지 않는다.

홈의 "이런 고민이라면" 목록은 `_data/entry_points.yml`에서 고친다.

## 배포

GitHub Pages가 `master` 브랜치를 자동 빌드/배포한다. 저장소 이름이 `<username>.github.io`이므로 별도 설정 없이 `https://datatous.github.io`에서 바로 서비스된다.

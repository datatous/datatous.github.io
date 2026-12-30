# AX Hub 사이트 편집기

`tools/admin.html`은 로컬 편집 화면이고, 온라인 관리 화면은 Netlify 서버 기능이 제공합니다. 온라인 초안은 Netlify Blobs에만 보관하며, **배포**를 눌렀을 때만 GitHub `master`에 커밋해요. GitHub Pages는 그 커밋을 받아 공개 사이트를 다시 만들어요.

관리 화면 주소는 배포 후 Netlify가 만든 `https://<site-name>.netlify.app/admin`이에요. 사이트 파일은 `tools/`가 GitHub Pages에서 제외되어 있어 공개 URL로 열리지 않아요. 로그인 페이지는 서버가 비밀번호를 확인하고, API·미리보기도 같은 인증 쿠키를 검사해요.

## 온라인 관리 화면 연결

1. Netlify에서 이 공개 저장소를 연결하고 배포해요. `netlify.toml`이 전용 빈 공개 폴더와 서버 기능을 지정해요.
2. GitHub Settings → Developer settings → GitHub Apps에서 전용 앱을 만들어요. Repository permissions는 **Contents: Read and write**만 주고, 앱을 `datatous/datatous.github.io` 한 곳에 설치해요.
3. 앱에서 private key를 한 번 내려받아 Netlify site의 Environment variables에 아래 값을 설정해요. 비밀번호·세션 키·private key는 코드나 채팅에 넣지 마세요.

| 변수 | 값 |
|---|---|
| `AX_ADMIN_PASSWORD` | Henry가 직접 정하는 16자 이상 공유 비밀번호 |
| `AX_SESSION_SECRET` | 48바이트 이상의 무작위 문자열(코드에서 32자 이상을 확인) |
| `GITHUB_APP_ID` | 방금 만든 GitHub App ID |
| `GITHUB_PRIVATE_KEY` | 내려받은 PEM private key 전체 |
| `GITHUB_REPOSITORY` | `datatous/datatous.github.io` |
| `GITHUB_BRANCH` | `master` |

비밀 변수는 Netlify에서 **Functions scope + Production deploy context**에만 넣어요. 공개 저장소에서 만든 Deploy Preview가 운영 자격 증명을 받지 않게 하기 위해서예요. `AX_SESSION_SECRET`은 로컬 PowerShell에서 `python -c "import secrets; print(secrets.token_urlsafe(48))"`로 만들 수 있어요. Netlify에 환경 변수를 저장한 뒤 새 배포를 해야 함수에 적용돼요. GitHub App은 설치된 저장소에만 접근하고, 자격 증명은 Netlify 함수에서만 읽어요.

## 온라인 사용

1. `/admin`에서 비밀번호를 입력해 로그인해요.
2. 페이지 검색에서 홈·고정 페이지·글을 제목이나 주소로 찾아요.
3. 미리보기에서 문장을 클릭해 고치고 위쪽 **초안 저장**을 눌러요. 공개 사이트는 그대로예요.
4. **보기만**으로 바꾸면 편집 표시 없이 방문자처럼 볼 수 있어요. 필요 없는 초안은 **빼기**로 하나씩 지워요.
5. **배포**를 누르면 공개될 문구 목록이 나와요. 확정하면 한 개의 커밋으로 `master`에 반영해요.
6. GitHub Pages 배포가 끝나면 공개 사이트에 보여요. 그 전까지는 미리보기에도 이전 문구가 나와요.

초안에 든 원본 파일이 저장 이후 바뀌면 배포를 막고 초안을 보존해요. 그 항목을 **빼기**로 지운 뒤 새 화면에서 다시 고쳐요. 관계없는 파일의 커밋은 배포를 막지 않아요. 같은 문구가 원본 파일에 여러 번 있으면 화면에서 계산한 발생 위치를 사용하고, 위치를 찾지 못한 수정은 저장하지 않아요. HTML 태그, `{{ }}`, YAML 값을 깨뜨리는 따옴표나 콜론도 저장 전에 거부해요.

위키 본문(`_wiki/`)은 자동 동기화가 덮어쓰기 때문에 편집하지 않아요.

## 로컬 편집기 시작하기

사이트 저장소 폴더에서 터미널 두 개를 열어요.

**1. Jekyll 미리보기**

```powershell
bundle exec jekyll serve --host 127.0.0.1 --livereload
```

**2. 관리 화면과 로컬 저장 서버**

```powershell
python tools/admin_edit_server.py
```

또는 `tools/admin_serve.bat`을 실행해요.

브라우저에서 <http://localhost:4001>을 열고 페이지를 골라요. 미리보기에서는 문장을 클릭해 수정할 수 있어요. Enter를 누르면 수정 목록에 담기고, Esc를 누르면 편집 중인 문장만 되돌아가요. 수정 목록에서 **저장**을 누르면 원본 파일이 바뀌고, Jekyll 미리보기가 다시 고쳐져요.

## 로컬 저장

저장 서버는 loopback 주소에서만 열리고, 홈 화면 및 페이지·글·사이트 구성 파일을 수정해요. Git 작업은 하지 않아요.

미리보기와 저장된 파일을 확인한 뒤 평소 배포 절차로 직접 커밋하고 푸시해요. GitHub Pages 빌드가 끝나야 방문자 화면에도 바뀐 내용이 보여요.

## 편집 범위와 원본 위치

| 화면 | 원본 파일 |
|---|---|
| 페이지·글 본문과 제목 | `_pages/*.md`, `_posts/*.md`, `index.html` |
| 공통 헤더·푸터, 카드 설명 | `_includes/*.html` |
| 홈의 고정 소개 문구와 화면 구성 | `_layouts/*.html` |
| 주 메뉴 제목 | `_data/navigation.yml` |

미리보기에서 본문·제목·공통 영역·링크/버튼 라벨처럼 화면에 렌더된 텍스트를 눌러 고칠 수 있어요. 다른 페이지에서 가져온 글 제목·카드 설명은 해당 글 파일을 원본으로 연결해요. 같은 문구가 다른 문장 안에 포함된 경우는 별도 문구로 세지 않고, 원본의 실제 위치가 불명확한 중복만 안전을 위해 저장하지 않아요.

이미지·대체 텍스트·링크 주소·스타일·레이아웃 속성, 날짜처럼 원본에서 자동 계산하는 값은 이 편집기로 바꾸지 않아요. 인라인 서식이 들어간 문구는 원본 위치가 정확히 확인될 때만 저장돼요.

## 포트 바꾸기

저장 서버 포트는 기본 `4001`이에요.

```powershell
python tools/admin_edit_server.py --port 4005
```

관리 화면의 **미리보기 주소**도 실제 Jekyll 주소에 맞춰 바꿔요. 저장 서버의 `--host`는 외부에서 접근할 수 없도록 loopback IP만 허용해요.

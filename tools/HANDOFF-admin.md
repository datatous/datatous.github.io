# AX Hub 관리 화면 인계 노트 (2026-12-30)

브랜치 `datatous/axhub-admin-ux`, 기준 커밋 `e161168`. `master`에 합쳤어요. Netlify 연결, 자격 증명, 환경 변수는 아직 설정하지 않았어요.

## 선택

기존 vanilla HTML/CSS/JS + Netlify Functions를 유지했어요. Tailwind는 없던 빌드 단계만 더하고, CMS는 인증·초안·레이아웃 문구 편집을 다시 만들어야 해요. 새 의존성은 없어요.

## 바뀐 파일

| 파일 | 내용 |
|---|---|
| `netlify/functions/editor.mjs` | 초안 읽기 오류, 되돌린 문구 제거, 무관한 커밋에 막히던 문제, `//host/` 외부 프록시 수정. 확인한 초안만 배포. 페이지 제목 표시 |
| `netlify/functions/editor-core.mjs` | 사이트 빌드를 깨뜨릴 문구 거부 |
| `tools/admin.html`, `tools/admin-console.{js,css}` | 위쪽 저장·배포 버튼, 편집/보기만 전환, 수정·초안 목록, 배포 전 목록 확인, 알림, 모바일 배치 |
| `assets/js/admin.js`, `assets/css/admin.css` | 콘솔 연동, 미리보기 안 링크 이동, 목차·위키 본문을 편집 대상에서 제외 |
| `tests/admin_editor_handler.test.mjs`, `tests/helpers/editor-fixture.mjs`, `package.json` | handler 통합 테스트 추가 |
| `tools/README-admin.md` | 사용법 갱신 |

## 검증

- `npm test` 13개, `python -m unittest tests.test_admin_edit_server` 13개, `node --test tests/daily-views.test.mjs` 2개 통과
- Chrome에서 로그인 → 수정 → 초안 저장 → 보기만 → 배포 → 로그인 만료까지 확인. 공개 사이트는 읽기만 했고 GitHub는 메모리 모형, blob은 로컬 서버를 썼어요.
- 1440·1024·768·390·360·320px에서 가로 넘침과 잘린 버튼 없음

## 남은 것

- 실제 Netlify, GitHub App과의 연결은 확인하지 않았어요.
- 굵은 글씨·링크가 섞인 문단, 이미지, 링크 주소, 컴포넌트 추가·이동은 편집할 수 없어요.
- 원본에 같은 문구가 더 있거나 자동 생성된 문구는 저장할 때 이유와 함께 거부돼요.
- 로컬 편집기(`admin_edit_server.py`)에는 빌드를 깨뜨릴 문구 검사가 없어요. 커밋 전에 diff를 확인해 주세요.

## Henry의 다음 작업

1. `tools/README-admin.md`의 "온라인 관리 화면 연결"대로 Netlify 사이트, GitHub App, 환경 변수 6개를 설정하고 다시 배포해요.
2. `/admin`에서 문구 하나를 저장하고 **빼기**로 지워 본 뒤 첫 배포를 해요.

# -*- coding: utf-8 -*-
"""AX Hub 로컬 편집 화면과 원본 저장을 위한 loopback 서버.

브라우저(admin.js)에서 보낸 "바뀌기 전 텍스트 → 바뀐 텍스트" 쌍을 받아
원본 소스 파일에서 그 문자열만 정확히(유일하게 일치할 때만) 교체한다.
HTML→Markdown 변환을 하지 않으므로 커스텀 컴포넌트/Liquid 태그가 안전하다.

핵심 안전장치
- 원본 문자열이 파일에 정확히 1번 등장할 때만 교체. 0번(못 찾음)/2번 이상(모호)이면 건너뛰고 사유를 리포트.
- loopback 주소·로컬 브라우저 origin만 허용하고 편집 경로를 제한한다.
- 저장 후에도 git 커밋은 사람이 직접(리뷰 후). 이 서버는 working tree만 건드린다.

실행:
    python tools/admin_edit_server.py            # 기본 포트 4001
    python tools/admin_edit_server.py --port 4005

관리 화면 http://localhost:4001 에서 Jekyll 미리보기를 열어 편집한다.
(실제 발행은 평소처럼 git push → GitHub Pages 렌더)
"""
import argparse
import ipaddress
import json
import mimetypes
import re
import sys
import urllib.parse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

# Windows PowerShell(cp949) 콘솔에서도 한글 로그가 깨지지 않도록
for _s in (sys.stdout, sys.stderr):
    try:
        _s.reconfigure(encoding="utf-8")
    except Exception:
        pass

# repo 루트 = 이 스크립트(tools/…)의 부모의 부모
REPO_ROOT = Path(__file__).resolve().parent.parent
ALLOWED_SUFFIXES = {".md", ".markdown", ".html", ".htm", ".yml", ".yaml"}
EDITABLE_ROOTS = {"_data", "_includes", "_layouts", "_pages", "_posts"}
MAX_BODY_BYTES = 512 * 1024
MAX_EDITS = 100
MAX_TEXT_LENGTH = 20_000

# admin.js 의 normText 와 동일한 정규화(연속 공백 → 한 칸, 앞뒤 trim, NBSP 처리)
_WS = re.compile(r"\s+")


def norm(s: str) -> str:
    return _WS.sub(" ", s.replace(" ", " ")).strip()


def resolve_src(src: str) -> Path:
    """repo 내부의 안전한 경로로만 해석. 아니면 ValueError."""
    if not isinstance(src, str):
        raise ValueError("파일 경로는 문자열이어야 해요.")
    src = (src or "").lstrip("/").replace("\\", "/")
    if not src:
        raise ValueError("빈 경로")
    full = (REPO_ROOT / src).resolve()
    if REPO_ROOT not in full.parents and full != REPO_ROOT:
        raise ValueError("repo 밖 경로 거부")
    if full.suffix.lower() not in ALLOWED_SUFFIXES:
        raise ValueError("허용되지 않는 파일 형식: " + full.suffix)
    relative = full.relative_to(REPO_ROOT)
    if any(part.startswith(".") for part in relative.parts):
        raise ValueError("숨김 경로는 편집할 수 없어요.")
    if relative == Path("index.html"):
        if full.suffix.lower() != ".html":
            raise ValueError("홈 화면은 index.html만 편집할 수 있어요.")
    elif (
        not relative.parts
        or relative.parts[0] not in EDITABLE_ROOTS
        or (relative.parts[0] == "_posts" and full.suffix.lower() not in {".md", ".markdown"})
    ):
        raise ValueError("홈(index.html), 페이지·글·사이트 구성 파일만 편집할 수 있어요.")
    if not full.is_file():
        raise ValueError("파일이 없음: " + src)
    return full


def find_and_replace(
    text: str,
    original: str,
    updated: str,
    occurrence_index=None,
    occurrence_count=None,
    validate_occurrence_count=True,
):
    """original 을 유일하게 찾아 교체한 새 텍스트를 반환. (new_text, message) or (None, 사유)."""
    for needle in _candidates(original):
        positions = []
        start = 0
        while True:
            position = text.find(needle, start)
            if position < 0:
                break
            end = position + len(needle)
            if _is_standalone_source_text(text, position, end):
                positions.append(position)
                start = end
            else:
                start = position + 1
        if not positions:
            continue
        if occurrence_index is not None:
            if (
                validate_occurrence_count
                and occurrence_count is not None
                and occurrence_count != len(positions)
            ):
                return None, (
                    f"화면에서 확인한 문구는 {occurrence_count}개지만 원본 파일에는 "
                    f"{len(positions)}개 있어요. 잘못된 위치를 바꾸지 않도록 저장을 멈췄어요."
                )
            if len(positions) > 1 and occurrence_count is None:
                n = len(positions)
                return None, f'원본이 파일에 {n}번 등장(화면 위치 확인 정보가 없어 모호) — 수동 수정 필요: "{_clip(original)}"'
            if occurrence_index >= len(positions):
                return None, f'같은 문구의 {occurrence_index + 1}번째 위치를 찾지 못했어요: "{_clip(original)}"'
            position = positions[occurrence_index]
            replacement = _sub_repl(needle, original, updated)
            return text[:position] + replacement + text[position + len(needle):], None
        if len(positions) == 1:
            position = positions[0]
            replacement = _sub_repl(needle, original, updated)
            return text[:position] + replacement + text[position + len(needle):], None
        if len(positions) > 1:
            n = len(positions)
            return None, f'원본이 파일에 {n}번 등장(모호) — 수동 수정 필요: "{_clip(original)}"'
    return None, f'원본 텍스트를 파일에서 못 찾음(인라인 서식/줄바꿈일 수 있음): "{_clip(original)}"'


def _candidates(original: str):
    """원본 텍스트를 파일에서 찾기 위한 후보 문자열들(정규화 편차 흡수)."""
    seen = []
    for c in (original, original.strip()):
        if c and c not in seen:
            seen.append(c)
    return seen


def _is_standalone_source_text(text: str, start: int, end: int) -> bool:
    def is_boundary(index: int) -> bool:
        return index < 0 or index >= len(text) or text[index].isspace() or text[index] in '<>*_~#`"\''

    return is_boundary(start - 1) and is_boundary(end)


def _sub_repl(needle: str, original: str, updated: str) -> str:
    """needle 이 original 을 감싼 형태(앞뒤 공백 차이)일 때 공백은 보존."""
    lead = needle[: len(needle) - len(needle.lstrip())]
    trail = needle[len(needle.rstrip()):]
    return lead + updated.strip() + trail


def _clip(s: str, n: int = 42) -> str:
    s = s.replace("\n", " ")
    return s if len(s) <= n else s[:n] + "…"


def build_index():
    return (REPO_ROOT / "tools" / "admin.html").read_text(encoding="utf-8")


def guess_type(path):
    t, _ = mimetypes.guess_type(str(path))
    return t or "application/octet-stream"


def is_loopback_name(host):
    if not host:
        return False
    if host.lower() == "localhost":
        return True
    try:
        return ipaddress.ip_address(host).is_loopback
    except ValueError:
        return False


def is_local_origin(origin):
    if not origin:
        return False
    try:
        parsed = urllib.parse.urlsplit(origin)
        return (
            parsed.scheme == "http"
            and is_loopback_name(parsed.hostname)
            and not parsed.username
            and not parsed.password
            and not parsed.path
            and not parsed.query
            and not parsed.fragment
        )
    except ValueError:
        return False


class Handler(BaseHTTPRequestHandler):
    def _cors(self):
        origin = self.headers.get("Origin", "")
        if is_local_origin(origin):
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Vary", "Origin")

    def _local_host_request(self):
        try:
            host = urllib.parse.urlsplit("//" + self.headers.get("Host", "")).hostname
            return is_loopback_name(host)
        except ValueError:
            return False

    def _drain_body(self):
        # Closing with unread bytes makes Windows drop the connection before the reply arrives.
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            return
        if 0 < length <= MAX_BODY_BYTES:
            self.rfile.read(length)

    def _forbidden(self):
        self._json(403, {"ok": False, "error": "로컬 미리보기에서만 사용할 수 있어요."})

    def do_OPTIONS(self):
        if not self._local_host_request() or not is_local_origin(self.headers.get("Origin", "")):
            self._forbidden()
            return
        self.send_response(204)
        self._cors()
        self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self):
        if not self._local_host_request():
            self._forbidden()
            return
        parsed = urllib.parse.urlparse(self.path)
        route = parsed.path

        if route == "/health":
            self._json(200, {"ok": True})
            return

        if route == "/" or route == "":
            try:
                self._send_html(200, build_index())
            except OSError as e:
                self._json(500, {"ok": False, "error": f"관리 화면을 읽지 못했어요: {e}"})
            return

        # 그 외에는 관리 화면에 필요한 정적 파일만 제공한다.
        self._serve_static(urllib.parse.unquote(route))

    def _serve_static(self, route):
        rel = route.lstrip("/").replace("\\", "/")
        allowed_static = {
            "admin-console.css": "tools/admin-console.css",
            "admin-console.js": "tools/admin-console.js",
            "tools/admin-console.css": "tools/admin-console.css",
            "tools/admin-console.js": "tools/admin-console.js",
        }
        asset = allowed_static.get(rel)
        if not asset:
            self.send_response(404)
            self.end_headers()
            return
        full = (REPO_ROOT / asset).resolve()
        if not full.is_file():
            self.send_response(404)
            self.end_headers()
            return
        data = full.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", guess_type(full))
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def _send_html(self, code, text):
        data = text.encode("utf-8")
        self.send_response(code)
        self._cors()
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def do_POST(self):
        if not self._local_host_request() or not is_local_origin(self.headers.get("Origin", "")):
            self._drain_body()
            self._forbidden()
            return
        if self.path.rstrip("/") != "/save":
            self._drain_body()
            self.send_response(404)
            self.end_headers()
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            self._json(400, {"ok": False, "error": "요청 크기를 확인할 수 없어요."})
            return
        if length < 1:
            self._json(400, {"ok": False, "error": "저장할 내용이 없어요."})
            return
        if length > MAX_BODY_BYTES:
            self._json(413, {"ok": False, "error": "한 번에 저장할 수 있는 크기를 넘었어요."})
            return
        try:
            payload = json.loads(self.rfile.read(length).decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            self._json(400, {"ok": False, "error": "요청 내용을 JSON으로 읽을 수 없어요."})
            return
        if not isinstance(payload, dict) or not isinstance(payload.get("edits"), list):
            self._json(400, {"ok": False, "error": "수정 목록이 올바르지 않아요."})
            return
        edits = payload["edits"]
        if not edits:
            self._json(400, {"ok": False, "error": "저장할 수정 내용이 없어요."})
            return
        if len(edits) > MAX_EDITS:
            self._json(413, {"ok": False, "error": f"한 번에 {MAX_EDITS}건까지만 저장할 수 있어요."})
            return

        # 파일별로 묶어 순차 적용(같은 파일에 여러 수정)
        results = [None] * len(edits)
        file_cache = {}   # src -> current text
        file_dirty = {}   # src -> bool
        file_edit_indexes = {}
        validated_occurrences = set()
        invalid_occurrences = {}

        order = sorted(
            range(len(edits)),
            key=lambda index: (
                edits[index].get("src", "") if isinstance(edits[index], dict) else "",
                edits[index].get("original", "") if isinstance(edits[index], dict) else "",
                -edits[index].get("occurrence_index", -1)
                if isinstance(edits[index], dict)
                and isinstance(edits[index].get("occurrence_index", -1), int)
                and not isinstance(edits[index].get("occurrence_index", -1), bool)
                else 0,
                index,
            ),
        )
        for i in order:
            ed = edits[i]
            if not isinstance(ed, dict):
                results[i] = {"ok": False, "message": "수정 항목 형식이 올바르지 않아요."}
                continue
            src = ed.get("src")
            original = ed.get("original")
            updated = ed.get("updated")
            occurrence_index = ed.get("occurrence_index")
            occurrence_count = ed.get("occurrence_count")
            if not all(isinstance(value, str) for value in (src, original, updated)):
                results[i] = {"ok": False, "message": "파일 경로와 문구는 문자열이어야 해요."}
                continue
            if occurrence_index is not None and (
                not isinstance(occurrence_index, int)
                or isinstance(occurrence_index, bool)
                or occurrence_index < 0
            ):
                results[i] = {"ok": False, "message": "문구 위치 정보가 올바르지 않아요."}
                continue
            if occurrence_count is not None and (
                not isinstance(occurrence_count, int)
                or isinstance(occurrence_count, bool)
                or occurrence_count < 1
            ):
                results[i] = {"ok": False, "message": "화면에 표시된 문구 개수 정보가 올바르지 않아요."}
                continue
            if not original or max(len(src), len(original), len(updated)) > MAX_TEXT_LENGTH:
                results[i] = {"ok": False, "message": "문구가 비어 있거나 저장 가능한 길이를 넘었어요."}
                continue
            if norm(original) == norm(updated):
                results[i] = {"ok": True, "message": "변경 없음"}
                continue
            try:
                full = resolve_src(src)
            except ValueError as e:
                results[i] = {"ok": False, "message": str(e)}
                continue
            key = str(full)
            if key not in file_cache:
                try:
                    file_cache[key] = full.read_text(encoding="utf-8")
                except OSError as e:
                    results[i] = {"ok": False, "message": f"파일을 읽지 못했어요: {e}"}
                    continue
                file_dirty[key] = False
                file_edit_indexes[key] = []
            group = (key, original)
            if group in invalid_occurrences:
                results[i] = {"ok": False, "message": invalid_occurrences[group]}
                continue
            validate_count = group not in validated_occurrences
            new_text, msg = find_and_replace(
                file_cache[key],
                original,
                updated,
                occurrence_index,
                occurrence_count,
                validate_count,
            )
            if new_text is None:
                results[i] = {"ok": False, "message": msg}
                if validate_count and occurrence_count is not None and "화면에서 확인한 문구" in msg:
                    invalid_occurrences[group] = msg
            else:
                file_cache[key] = new_text
                file_dirty[key] = True
                file_edit_indexes[key].append(i)
                results[i] = {"ok": True, "message": "교체됨"}
                validated_occurrences.add(group)

        # 실제 파일 기록 (개행 보존: newline="")
        for key, dirty in file_dirty.items():
            if dirty:
                try:
                    Path(key).write_text(file_cache[key], encoding="utf-8", newline="")
                except OSError as e:
                    for index in file_edit_indexes[key]:
                        results[index] = {"ok": False, "message": f"파일을 저장하지 못했어요: {e}"}

        saved = sum(1 for r in results if r and r.get("ok") and r.get("message") == "교체됨")
        print(f"[save] {saved}건 저장, {len(edits) - saved}건 스킵/무변경")
        self._json(200, {"ok": all(result and result.get("ok") for result in results), "results": results})

    def _json(self, code, obj):
        data = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self._cors()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, *args):
        pass  # 기본 접근 로그 소음 억제


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=4001)
    args = ap.parse_args()
    srv = ThreadingHTTPServer(("127.0.0.1", args.port), Handler)
    url = f"http://localhost:{args.port}"
    print(f"datatous 편집 서버 실행 중 → {url}")
    print(f"  · 관리 화면:      {url}/")
    print("  · 사이트 미리보기: http://localhost:4000")
    print("종료: Ctrl+C")
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print("\n종료됨")


if __name__ == "__main__":
    main()

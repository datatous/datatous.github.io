import http.client
import json
import sys
import tempfile
import threading
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
import admin_edit_server


class AdminEditServerTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        (self.root / "tools").mkdir()
        (self.root / "tools" / "admin.html").write_text("<h1>Local editor</h1>", encoding="utf-8")
        (self.root / "tools" / "admin-console.css").write_text("body { color: black; }", encoding="utf-8")
        (self.root / "tools" / "admin-console.js").write_text("const editor = true;", encoding="utf-8")
        (self.root / "_pages").mkdir()
        (self.root / "_pages" / "sample.md").write_text("Before text", encoding="utf-8")
        (self.root / "_pages" / "search.html").write_text("Search page", encoding="utf-8")
        (self.root / "_includes").mkdir()
        (self.root / "_includes" / "header.html").write_text("Shared label", encoding="utf-8")
        (self.root / "_data").mkdir()
        (self.root / "_data" / "navigation.yml").write_text("title: Home", encoding="utf-8")
        (self.root / ".git").mkdir()
        (self.root / ".git" / "config").write_text("private", encoding="utf-8")

        self.original_root = admin_edit_server.REPO_ROOT
        admin_edit_server.REPO_ROOT = self.root
        self.server = admin_edit_server.ThreadingHTTPServer(("127.0.0.1", 0), admin_edit_server.Handler)
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()
        self.port = self.server.server_address[1]

    def tearDown(self):
        self.server.shutdown()
        self.server.server_close()
        self.thread.join(timeout=2)
        admin_edit_server.REPO_ROOT = self.original_root
        self.temp.cleanup()

    def request(self, method, path, body=None, origin="http://localhost:4000", host_header=None):
        connection = http.client.HTTPConnection("127.0.0.1", self.port, timeout=3)
        headers = {}
        if origin:
            headers["Origin"] = origin
        if host_header:
            headers["Host"] = host_header
        encoded = None
        if body is not None:
            encoded = json.dumps(body).encode("utf-8")
            headers["Content-Type"] = "application/json"
        connection.request(method, path, body=encoded, headers=headers)
        response = connection.getresponse()
        result = response.read()
        status = response.status
        response_headers = dict(response.getheaders())
        connection.close()
        return status, response_headers, result

    def test_root_serves_local_management_page(self):
        status, headers, body = self.request("GET", "/")
        self.assertEqual(status, 200)
        self.assertIn("no-store", headers["Cache-Control"])
        self.assertIn(b"Local editor", body)

    def test_only_management_assets_are_served(self):
        status, headers, body = self.request("GET", "/admin-console.css")
        self.assertEqual(status, 200)
        self.assertEqual(headers["Content-Type"], "text/css")
        self.assertIn(b"color: black", body)
        status, _, _ = self.request("GET", "/assets/js/admin.js")
        self.assertEqual(status, 404)

    def test_local_origin_can_save_unique_text(self):
        status, _, body = self.request("POST", "/save", {
            "edits": [{"src": "_pages/sample.md", "original": "Before text", "updated": "After text"}]
        })
        self.assertEqual(status, 200)
        self.assertTrue(json.loads(body)["results"][0]["ok"])
        self.assertEqual((self.root / "_pages" / "sample.md").read_text(encoding="utf-8"), "After text")

    def test_nonlocal_origin_cannot_save(self):
        status, headers, _ = self.request("POST", "/save", {
            "edits": [{"src": "_pages/sample.md", "original": "Before text", "updated": "After text"}]
        }, origin="https://example.com")
        self.assertEqual(status, 403)
        self.assertNotIn("Access-Control-Allow-Origin", headers)
        self.assertEqual((self.root / "_pages" / "sample.md").read_text(encoding="utf-8"), "Before text")

    def test_request_without_browser_origin_cannot_save(self):
        status, _, _ = self.request("POST", "/save", {
            "edits": [{"src": "_pages/sample.md", "original": "Before text", "updated": "After text"}]
        }, origin=None)
        self.assertEqual(status, 403)
        self.assertEqual((self.root / "_pages" / "sample.md").read_text(encoding="utf-8"), "Before text")

    def test_nonlocal_host_cannot_open_management_server(self):
        status, _, _ = self.request("GET", "/", origin="https://example.com", host_header="example.com")
        self.assertEqual(status, 403)

    def test_editor_rejects_paths_outside_content_files(self):
        self.assertRaises(ValueError, admin_edit_server.resolve_src, "../.git/config")
        self.assertRaises(ValueError, admin_edit_server.resolve_src, "_config.yml")
        self.assertRaises(ValueError, admin_edit_server.resolve_src, "_posts/invalid.html")
        self.assertEqual(
            admin_edit_server.resolve_src("_includes/header.html"),
            admin_edit_server.REPO_ROOT / "_includes" / "header.html",
        )
        self.assertEqual(
            admin_edit_server.resolve_src("_data/navigation.yml"),
            admin_edit_server.REPO_ROOT / "_data" / "navigation.yml",
        )
        self.assertEqual(
            admin_edit_server.resolve_src("_pages/search.html"),
            admin_edit_server.REPO_ROOT / "_pages" / "search.html",
        )

    def test_ambiguous_text_is_not_changed(self):
        source = self.root / "_pages" / "sample.md"
        source.write_text("repeat once, repeat twice", encoding="utf-8")
        status, _, body = self.request("POST", "/save", {
            "edits": [{"src": "_pages/sample.md", "original": "repeat", "updated": "changed"}]
        })
        self.assertEqual(status, 200)
        self.assertFalse(json.loads(body)["results"][0]["ok"])
        self.assertEqual(source.read_text(encoding="utf-8"), "repeat once, repeat twice")

    def test_occurrence_index_updates_the_selected_duplicate(self):
        source = self.root / "_pages" / "sample.md"
        source.write_text("repeat once, repeat twice", encoding="utf-8")
        status, _, body = self.request("POST", "/save", {
            "edits": [{
                "src": "_pages/sample.md",
                "original": "repeat",
                "updated": "changed",
                "occurrence_index": 1,
                "occurrence_count": 2,
            }]
        })
        self.assertEqual(status, 200)
        self.assertTrue(json.loads(body)["results"][0]["ok"])
        self.assertEqual(source.read_text(encoding="utf-8"), "repeat once, changed twice")

    def test_duplicate_edits_are_applied_in_reverse_document_order(self):
        source = self.root / "_pages" / "sample.md"
        source.write_text("repeat once, repeat twice", encoding="utf-8")
        status, _, body = self.request("POST", "/save", {
            "edits": [
                {
                    "src": "_pages/sample.md",
                    "original": "repeat",
                    "updated": "first",
                    "occurrence_index": 0,
                    "occurrence_count": 2,
                },
                {
                    "src": "_pages/sample.md",
                    "original": "repeat",
                    "updated": "second",
                    "occurrence_index": 1,
                    "occurrence_count": 2,
                },
            ]
        })
        self.assertEqual(status, 200)
        self.assertTrue(json.loads(body)["ok"])
        self.assertEqual(source.read_text(encoding="utf-8"), "first once, second twice")

    def test_duplicate_source_count_mismatch_is_rejected(self):
        source = self.root / "_pages" / "sample.md"
        source.write_text("repeat once, repeat twice", encoding="utf-8")
        status, _, body = self.request("POST", "/save", {
            "edits": [{
                "src": "_pages/sample.md",
                "original": "repeat",
                "updated": "changed",
                "occurrence_index": 0,
                "occurrence_count": 1,
            }]
        })
        self.assertEqual(status, 200)
        result = json.loads(body)["results"][0]
        self.assertFalse(result["ok"])
        self.assertIn("원본 파일에는 2개", result["message"])
        self.assertEqual(source.read_text(encoding="utf-8"), "repeat once, repeat twice")

    def test_phrase_inside_a_longer_source_text_is_not_counted_as_duplicate(self):
        source = self.root / "_posts"
        source.mkdir()
        post = source / "entry.md"
        phrase = "다 맡길 수 있어도, 이건 내가 한다"
        post.write_text(f"<div>{phrase}</div><div>{phrase}. 🌿</div>", encoding="utf-8")
        status, _, body = self.request("POST", "/save", {
            "edits": [{
                "src": "_posts/entry.md",
                "original": phrase,
                "updated": "바꾼 제목",
                "occurrence_index": 0,
                "occurrence_count": 1,
            }]
        })
        self.assertEqual(status, 200)
        self.assertTrue(json.loads(body)["results"][0]["ok"])
        self.assertEqual(
            post.read_text(encoding="utf-8"),
            f"<div>바꾼 제목</div><div>{phrase}. 🌿</div>",
        )

    def test_local_origin_parser_rejects_public_origins(self):
        self.assertTrue(admin_edit_server.is_local_origin("http://localhost:4000"))
        self.assertTrue(admin_edit_server.is_local_origin("http://127.0.0.1:4000"))
        self.assertFalse(admin_edit_server.is_local_origin("https://example.com"))
        self.assertFalse(admin_edit_server.is_local_origin("null"))


if __name__ == "__main__":
    unittest.main()

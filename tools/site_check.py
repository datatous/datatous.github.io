"""Check a built site folder: python tools/site_check.py _site

Reports broken internal links and anchors, missing or oversized images, images without alt,
duplicate ids, pages without exactly one h1, and posts whose share image is missing.
"""
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

MAX_IMAGE_KB = 400
SKIP = ("assets/", "tests/")


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids, self.links, self.images, self.h1, self.share = [], [], [], 0, ""

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("id"):
            self.ids.append(a["id"])
        if tag == "a" and a.get("href"):
            self.links.append(a["href"])
        if tag == "img":
            self.images.append((a.get("src", ""), "alt" in a))
        if tag == "video":  # card scenes: the clip and its still
            self.images += [(a[k], True) for k in ("src", "poster") if a.get(k) and not (k == "src" and a.get("preload") == "none")]
        if tag == "h1":
            self.h1 += 1
        if tag == "meta" and a.get("property") == "og:image":
            self.share = a.get("content", "")


def target(site, path):
    p = site / unquote(path).lstrip("/")
    return p / "index.html" if path.endswith("/") or p.is_dir() else p


def main():
    site = Path(sys.argv[1] if len(sys.argv) > 1 else "_site")
    pages, problems = {}, []
    for f in site.rglob("*.html"):
        rel = f.relative_to(site).as_posix()
        if not rel.startswith(SKIP) or rel.startswith("assets/cardnews/"):
            pages[f] = Page()
            pages[f].feed(f.read_text(encoding="utf-8"))
    for f, page in pages.items():
        rel = "/" + f.relative_to(site).as_posix().replace("index.html", "")
        problems += [f"{rel}: duplicate id {i}" for i in {i for i in page.ids if page.ids.count(i) > 1}]
        if page.h1 != 1 and not re.match(r"/apps/[^/]+/app/", rel):  # the app itself, not a page about it
            problems.append(f"{rel}: {page.h1} h1")
        for href in page.links:
            u = urlsplit(href)
            if u.scheme and u.netloc != "datatous.github.io" or href.startswith(("mailto:", "tel:")):
                continue
            t = target(site, u.path) if u.path else f
            if not t.exists():
                problems.append(f"{rel}: broken link {href}")
            elif u.fragment and t in pages and unquote(u.fragment) not in pages[t].ids:
                problems.append(f"{rel}: missing anchor {unquote(href)}")
        for src, has_alt in page.images:
            if not has_alt:
                problems.append(f"{rel}: no alt {src}")
            if src.startswith("/"):
                t = target(site, src)
                if not t.exists():
                    problems.append(f"{rel}: missing image {src}")
                elif t.stat().st_size > MAX_IMAGE_KB * 1024:
                    problems.append(f"{rel}: {t.stat().st_size // 1024}KB image {src}")
        if page.share and not target(site, urlsplit(page.share).path).exists():
            problems.append(f"{rel}: missing share image {page.share}")
    print("\n".join(sorted(set(problems))) or "no problems")
    print(f"{len(pages)} pages checked, {len(set(problems))} problems")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())

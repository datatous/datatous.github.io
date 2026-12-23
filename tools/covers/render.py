"""Render tools/covers/<name>.html to an image under assets/images.

usage: python tools/covers/render.py <slug>                      # posts/<slug>/cover.png, 1200x800
       python tools/covers/render.py <name> <out.webp> <WxH>     # any path under assets/images
"""
import io
import sys
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
name = sys.argv[1]
out = HERE.parents[1] / "assets" / "images" / (sys.argv[2] if len(sys.argv) > 2 else f"posts/{name}/cover.png")
width, height = map(int, (sys.argv[3] if len(sys.argv) > 3 else "1200x800").split("x"))
out.parent.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    page = p.chromium.launch().new_page(viewport={"width": width, "height": height})
    page.goto((HERE / f"{name}.html").as_uri(), wait_until="networkidle")
    page.evaluate("document.fonts.ready")
    image = Image.open(io.BytesIO(page.screenshot())).convert("RGB")
image.save(out, **({"quality": 90, "method": 6} if out.suffix == ".webp" else {}))
print(out)

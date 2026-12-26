"""Make pictures from the HTML card decks, so one deck file feeds every channel.

usage: python tools/cards_export.py                      # list thumbnail + share image for every deck
       python tools/cards_export.py --png OUT [slug ...] # 1080x1350 PNG per card, for Instagram

Needs the built site running locally (default http://localhost:4000, change with --base).
Text lives in _data/decks/<slug>.yml, the look in assets/cardnews/deck.css.
"""
import argparse
import asyncio
import io
import re
from pathlib import Path

from PIL import Image
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parent.parent
IMG = ROOT / "assets" / "images"
STILL = "*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}"


def decks():
    """slug -> card folder, read from the front matter of assets/cardnews/<folder>/index.html"""
    found = {}
    for page in sorted((ROOT / "assets" / "cardnews").glob("*/index.html")):
        slug = re.search(r"^deck:\s*[\"']?([\w-]+)", page.read_text(encoding="utf-8"), re.M)
        if slug:
            found[slug[1]] = page.parent.name
    return found


async def open_deck(browser, base, folder, size, classes, scale=1):
    page = await browser.new_page(viewport={"width": size[0], "height": size[1]}, device_scale_factor=scale, reduced_motion="reduce")
    reply = await page.goto(f"{base}/assets/cardnews/{folder}/", wait_until="networkidle")
    if not reply or not reply.ok:
        raise SystemExit(f"{folder}: page did not open ({reply and reply.status})")
    await page.add_style_tag(content=STILL)
    await page.evaluate(
        """async classes => {
          document.documentElement.classList.add(...classes);
          document.querySelectorAll('.card').forEach((c, i, all) => {
            c.classList.add('seen');
            c.querySelector('.copy').dataset.page = (i + 1) + ' / ' + all.length;
          });
          const imgs = [...document.images];
          imgs.forEach(i => { i.loading = 'eager'; });
          await Promise.all(imgs.map(i => i.decode()));
          await document.fonts.ready;
        }""", classes)
    return page


async def shot(page, index=0):
    await page.evaluate("i => { const d = document.getElementById('deck'); d.scrollTo(i * d.clientWidth, 0); }", index)
    await page.wait_for_timeout(150)
    return Image.open(io.BytesIO(await page.screenshot())).convert("RGB")


async def web_images(browser, base, slug, folder):
    page = await open_deck(browser, base, folder, (1200, 630), ["export", "wide"])
    (await shot(page)).save(IMG / "og" / f"{slug}.jpg", quality=88, optimize=True)
    await page.close()
    # Drawn at twice the size: the home page and the post list show it up to 760px wide.
    page = await open_deck(browser, base, folder, (1008, 672), ["export", "wide", "scene"], scale=2)
    (await shot(page)).resize((1296, 864), Image.LANCZOS).save(IMG / "covers" / f"{slug}.webp", quality=84, method=6)
    await page.close()
    print(slug, "thumb + share image")


async def pngs(browser, base, slug, folder, out):
    page = await open_deck(browser, base, folder, (1080, 1350), ["export"])
    target = out / slug
    target.mkdir(parents=True, exist_ok=True)
    total = await page.locator(".card").count()
    for i in range(total):
        (await shot(page, i)).save(target / f"{i + 1:02d}.png")
    await page.close()
    print(slug, total, "cards ->", target)


async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("slugs", nargs="*")
    ap.add_argument("--png", type=Path)
    ap.add_argument("--base", default="http://localhost:4000")
    a = ap.parse_args()
    known = decks()
    unknown = set(a.slugs) - set(known)
    if unknown:
        raise SystemExit(f"no deck: {', '.join(sorted(unknown))} (have: {', '.join(known)})")
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        picked = a.slugs or list(known)
        await asyncio.gather(*[
            pngs(browser, a.base, s, known[s], a.png) if a.png else web_images(browser, a.base, s, known[s])
            for s in picked])
        await browser.close()


asyncio.run(main())

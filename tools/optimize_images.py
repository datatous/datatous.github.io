"""Make web copies of site images. Originals stay untouched.

usage: python tools/optimize_images.py            # build every missing copy (delete the old copy after replacing a source)
       python tools/optimize_images.py --check    # only list what is missing (exit 1)

- assets/images/posts/**/*.png|jpg  -> same path, .webp (max 1600px wide)
- CROPS below                             -> assets/images/covers/<slug>.webp (3:2, home and post list)
                                             assets/images/og/<slug>.jpg (1200x630, link previews)
Posts with a card deck get both files from tools/cards_export.py instead, so they are not listed here.
Add one CROPS line when a post without a deck is published; the layouts pick the files up by slug
through the `thumb` and `og_image` front matter fields.
"""
import sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
IMG = ROOT / "assets" / "images"
# slug: (source, thumb crop box, og crop box) - boxes are in source pixels
CROPS = {
    "harness-v12-slimming": ("posts/harness-v12-slimming/cover.png", (0, 0, 1200, 800), (0, 85, 1200, 715)),
    "orchestration-role-split": ("posts/orchestration/room-board.webp", (0, 14, 1000, 681), (0, 8, 1000, 533)),
}


def jobs():
    for base in ("posts",):
        for src in sorted((IMG / base).rglob("*")):
            if src.suffix.lower() in (".png", ".jpg", ".jpeg") and src.stem != "teaser":
                yield src, src.with_suffix(".webp"), None, (1600, None), 84
    portrait = IMG / "henry-portrait.png"
    yield portrait, portrait.with_suffix(".webp"), None, (640, None), 86
    for slug, (src, thumb, og) in CROPS.items():
        yield IMG / src, IMG / "covers" / f"{slug}.webp", thumb, (1200, 800), 84
        yield IMG / src, IMG / "og" / f"{slug}.jpg", og, (1200, 630), 86


def build(src, dst, box, size, quality):
    im = Image.open(src)
    im = im.convert("RGBA" if im.mode in ("RGBA", "P") and dst.suffix == ".webp" else "RGB")
    if box:
        im = im.crop(box).resize(size, Image.LANCZOS)
    elif im.width > size[0]:
        im = im.resize((size[0], round(im.height * size[0] / im.width)), Image.LANCZOS)
    dst.parent.mkdir(parents=True, exist_ok=True)
    im.save(dst, quality=quality, method=6) if dst.suffix == ".webp" else im.save(dst, quality=quality, optimize=True)


def main():
    check = "--check" in sys.argv
    before = after = todo = 0
    for src, dst, box, size, quality in jobs():
        if not src.exists():
            continue
        if not dst.exists():
            todo += 1
            if check:
                print("missing:", dst.relative_to(ROOT).as_posix())
                continue
            build(src, dst, box, size, quality)
        if dst.exists() and box is None:
            before += src.stat().st_size
            after += dst.stat().st_size
    print(f"web copies: {before / 1e6:.1f}MB -> {after / 1e6:.1f}MB, {todo} {'missing' if check else 'built'}")
    return 1 if check and todo else 0


if __name__ == "__main__":
    sys.exit(main())

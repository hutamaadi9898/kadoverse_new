"""design/aset/**/*.png (master dari Codex) -> public/kado/*.webp. Jalankan: python3 scripts/aset.py"""
from pathlib import Path
from PIL import Image

AKAR = Path(__file__).resolve().parent.parent
LEBAR = {"kampung": 1000, "jendela": 1000, "kain": 800, "wajan": 900, "mangkuk": 720, "roket": 900}
KECIL = {"kubus", "hati", "bintang", "bunga", "bulat", "senyum"}
KELUAR = AKAR / "public/kado"

for f in sorted((AKAR / "design/aset").glob("*/*.png")):
    im = Image.open(f)
    if im.mode == "RGBA":
        # Buang tepi transparan supaya posisi di CSS bisa dipercaya.
        im = im.crop(im.getchannel("A").point(lambda a: 255 if a > 24 else 0).getbbox())
    batas = LEBAR.get(f.stem, 200 if f.stem in KECIL else 560)
    im.thumbnail((batas, batas * 2) if f.stem in ("kampung", "jendela", "kain") else (batas, batas), Image.LANCZOS)
    im.save(KELUAR / f"{f.stem}.webp", quality=80, method=6)
    print(f"{f.stem:10} {im.size} {(KELUAR / f'{f.stem}.webp').stat().st_size // 1024} KB")

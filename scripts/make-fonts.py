"""Rebuild the two small web fonts in src/assets/fonts from the full Anek family.

Anek is made by Ek Type and licensed under the SIL Open Font License 1.1.
The full Devanagari file is 700 KB, and the site only needs it for place names,
so this keeps just the letters used in src/data. Run it again after adding a
place whose Devanagari name uses new letters:

    pip install fonttools brotli
    python scripts/make-fonts.py
"""
import re
from pathlib import Path

from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "node_modules/@fontsource-variable"
OUT = ROOT / "src/assets/fonts"


def build(source, target, limits, text):
    font = TTFont(source)
    font = instantiateVariableFont(font, limits)
    options = Options()
    options.flavor = "woff2"
    options.layout_features = ["*"]
    options.name_IDs = ["*"]
    subsetter = Subsetter(options)
    subsetter.populate(text=text)
    subsetter.subset(font)
    font.flavor = "woff2"
    font.save(target)
    print(f"{target.name}: {target.stat().st_size / 1024:.0f} KB")


data = "".join(p.read_text(encoding="utf8") for p in (ROOT / "src/data").glob("*.ts"))
devanagari = "".join(sorted(set(re.findall(r"[\u0900-\u097F\u200c\u200d]", data)))) + " "
latin = "".join(map(chr, range(0x20, 0x7F))) + "\u00a0\u00a9\u00b7\u00d7\u00e9\u2013\u2014\u2018\u2019\u201c\u201d\u2026\u2190\u2191\u2192\u2193\u20b9"

build(
    SRC / "anek-latin/files/anek-latin-latin-wdth-normal.woff2",
    OUT / "anek-latin.woff2",
    {"wght": (400, 800), "wdth": (75, 100)},
    latin,
)
build(
    SRC / "anek-devanagari/files/anek-devanagari-devanagari-wdth-normal.woff2",
    OUT / "anek-devanagari.woff2",
    {"wght": 700, "wdth": 75},
    devanagari,
)

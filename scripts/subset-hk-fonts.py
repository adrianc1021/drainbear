"""After prerender, run with Python 3, fonttools[woff] and a local NotoSansHK[wght].ttf.

Source https://github.com/google/fonts/tree/main/ofl/notosanshk (OFL).
Run again when public copy changes, then rebuild to publish the new subsets.
"""
from html.parser import HTMLParser
from pathlib import Path
import sys

from fontTools import subset
from fontTools.ttLib import TTFont


class Text(HTMLParser):
    def __init__(self, page):
        super().__init__()
        self.skip = False
        self.chars = set()
        self.feed(page.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style"):
            self.skip = True
        for name, value in attrs:
            if name in ("alt", "placeholder", "aria-label") and value:
                self.chars.update(value)

    def handle_endtag(self, tag):
        if tag in ("script", "style"):
            self.skip = False

    def handle_data(self, data):
        if not self.skip:
            self.chars.update(data)


public = Path("dist/public")
core = Text(public / "index.html").chars | set(map(chr, range(32, 127)))
all_chars = core.copy()
for page in public.rglob("*.html"):
    all_chars.update(Text(page).chars)
# Include copy rendered only after interaction, e.g. form errors.
for folder in ("client/src", "shared"):
    for path in Path(folder).rglob("*.ts*"):
        if path.suffix in (".ts", ".tsx") and ".test." not in path.name:
            chars = set(path.read_text(encoding="utf-8"))
            all_chars.update(c for c in chars if ord(c) > 127)

for name, chars in (("core", core), ("extra", all_chars - core)):
    font = TTFont(sys.argv[1], recalcTimestamp=False)
    supported = set(map(ord, chars)) & font.getBestCmap().keys()
    missing = sorted(c for c in chars if ord(c) not in supported and c.isprintable())
    print(name, len(supported), "outside source font:", "".join(missing))
    subsetter = subset.Subsetter()
    subsetter.populate(unicodes=supported)
    subsetter.subset(font)
    font.flavor = "woff2"
    font.save(f"client/src/fonts/drainbear-hk-{name}.woff2")

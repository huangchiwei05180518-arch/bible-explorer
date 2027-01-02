"""Drop a <script> tag that six graduation hymn pages in bible-site.zip point at a file that never existed.

/song-hymn/numbered-web.js is absent from every published archive. The scores are inline SVG and the
piano button is hymn-media.js, so nothing used it; each visit only made a 404 request.
Runs on the assembled _site, so no score is copied into the repository. Only that tag is removed.
"""
from pathlib import Path

DEAD = b'<script defer src="/song-hymn/numbered-web.js?v=1"></script>'
PAGES = ("01", "07", "12", "13", "19", "23")

for number in PAGES:
    page = Path("_site/song-hymn/graduation") / number / "index.html"
    html = page.read_bytes()
    if html.count(DEAD) != 1:
        raise SystemExit(f"{page}: expected one dead script tag, found {html.count(DEAD)}; "
                         "if the archive was fixed, delete this script and its publish step")
    page.write_bytes(html.replace(DEAD, b""))
print(f"Graduation hymns: dead script tag removed from {len(PAGES)} pages, nothing else changed")

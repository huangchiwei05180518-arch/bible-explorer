"""Small exact corrections to pages that exist only inside bible-site.zip.

Runs on the assembled _site, so the pages (and their scores and verses) are not copied into the
repository. Each entry replaces one string that must occur exactly once in every page listed.
"""
from pathlib import Path

PATCHES = [
    # The file never existed in any published archive; scores are inline SVG, so each visit only made a 404.
    ([f"song-hymn/graduation/{n}/index.html" for n in ("01", "07", "12", "13", "19", "23")],
     '<script defer src="/song-hymn/numbered-web.js?v=1"></script>',
     ""),
    # Labelled 聖經探索館 but opened the old external studio. The on-site Reader takes the same #Song.2.1.
    (["dialogue.html"],
     '<a href="https://bible-studio.nchuee.chatgpt.site/reader/#Song.2.1" target="_blank" rel="noopener noreferrer">聖經探索館</a>',
     '<a href="./reader/#Song.2.1">聖經探索館</a>'),
]

count = 0
for pages, old, new in PATCHES:
    for name in pages:
        page = Path("_site") / name
        html = page.read_bytes()
        found = html.count(old.encode())
        if found != 1:
            raise SystemExit(f"{page}: expected one occurrence, found {found}: {old}\n"
                             "If the archive itself was corrected, delete this entry.")
        page.write_bytes(html.replace(old.encode(), new.encode()))
        count += 1
print(f"Archive pages: {count} exact corrections applied")

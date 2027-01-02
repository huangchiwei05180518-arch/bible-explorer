#!/usr/bin/env python3
"""Link, entry-link and key-page checks for 聖經探索館. Standard library only; read-only.

  python3 scripts/check-site.py --build          assemble the site like the publish workflow (temp dir) and check it
  python3 scripts/check-site.py --root _site     check an already assembled directory
  python3 scripts/check-site.py --live           check the public site over HTTP after a deployment

Exit code 0 = every check passed, 1 = at least one FAIL. Add --json FILE to keep the full report.

Not covered: links that JavaScript assembles at run time, #fragments (most are
JavaScript routes), and whether external sites respond (they are only counted).
"""
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import unquote, urldefrag, urljoin, urlsplit
from urllib.request import Request, urlopen
import argparse, json, os, re, shutil, subprocess, sys, tempfile, time, zipfile

PUBLIC = "https://huangchiwei05180518-arch.github.io/bible-explorer/"
OLD_STUDIO = "bible-studio.nchuee.chatgpt.site"
READER_NAME = "聖經研讀室（四語閱讀）"
TOOLS_NAME = "研讀工具"

# path -> text that must be in <title>, so an error page answering 200 still fails.
KEY_PAGES = {
    "": "聖經探索館",
    "reader/": READER_NAME,
    "study.html": TOOLS_NAME,
    "bible.html": "",
    "song.html": "",
    "song-hymn/": "",
    "hymns/": "",
    "messages/": "",
    "old-testament-index.html": "",
    "new-testament-index.html": "",
    "genealogy.html": "",
    "camp.html": "",
    "priest-garments.html": "",
    "offerings.html": "",
    "404.html": "找不到頁面",
}
# Must never be reachable on the public site.
FORBIDDEN_PATHS = ("scripture-login-test.html", "scripture-login-test")
FORBIDDEN_NAME = re.compile(r"(^|[-_./])(login|signin|staging)([-_./]|$)", re.I)
FORBIDDEN_TEXT = ("scripture-studio-login-staging", "accounts.google.com/gsi/", "Google 登入測試")

# Broken before this check existed; printed as KNOWN on every run, and only excused for these referrers.
# The script is missing from bible-site.zip itself. The scores are inline SVG, so the pages still render.
KNOWN_BROKEN = {"https://huangchiwei05180518-arch.github.io/song-hymn/numbered-web.js?v=1": "song-hymn/graduation/"}

VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}
# A complete file path written as a string in a script. Bare names such as source('index.json') are
# skipped (a helper adds the folder), and so are fragments glued on with "+".
JS_PATH = re.compile(r"""(?<![+\s])\s*['"`]((?:\.{1,2}/)?\w[\w./-]*\.(?:html|css|m?js|json|gz|svg|webp|png|jpg|pdf|mp3))(?:[?#][^'"`]*)?['"`](?!\s*\+)""")
CSS_URL = re.compile(r"""url\(\s*['"]?([^'")]+)""")


class Page(HTMLParser):
    def __init__(self, text):
        super().__init__(convert_charrefs=True)
        self.refs, self.anchors, self.headings = [], [], []
        self.title, self._stack = "", []
        self.feed(text)
        self.close()

    def handle_starttag(self, tag, attrs):
        a = {k: v or "" for k, v in attrs}
        for name in ("href", "xlink:href", "src", "poster", "data"):
            if name in a and not (name == "data" and tag != "object") and "preconnect" not in a.get("rel", ""):
                self.refs.append(a[name])
        for item in a.get("srcset", "").split(","):
            if item.strip():
                self.refs.append(item.split()[0])
        self.refs += CSS_URL.findall(a.get("style", ""))
        node = {"tag": tag, "attrs": a, "text": ""}
        if tag == "a" and "href" in a:
            node["ids"] = [n["attrs"].get("id") for n in self._stack]
            node["hidden"] = "hidden" in a or any(
                "hidden" in n["attrs"] or n["tag"] in ("noscript", "template", "details") for n in self._stack)
            self.anchors.append(node)
        if tag in ("h1", "h2", "h3", "h4"):
            node["ids"] = [n["attrs"].get("id") for n in self._stack]
            self.headings.append(node)
        if tag not in VOID:
            self._stack.append(node)

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID:
            self._stack.pop()

    def handle_endtag(self, tag):
        for i in range(len(self._stack) - 1, -1, -1):
            if self._stack[i]["tag"] == tag:
                del self._stack[i:]
                break

    def handle_data(self, data):
        if not self._stack:
            return
        if self._stack[-1]["tag"] == "style":
            self.refs += CSS_URL.findall(data)
        elif self._stack[-1]["tag"] == "title" and not any(n["tag"] == "svg" for n in self._stack):
            self.title += data
        for node in self._stack:
            node["text"] += data


def drop_index(path):
    return path[:-len("index.html")] if path == "index.html" or path.endswith("/index.html") else path


class LocalSite:
    """Answers like GitHub Pages would for an assembled directory."""
    base = PUBLIC

    def __init__(self, root):
        self.root = Path(root).resolve()

    def file(self, path):
        target = self.root / unquote(path)
        return target / "index.html" if path == "" or path.endswith("/") or target.is_dir() else target

    def get(self, path, body=True):
        target = self.file(path)
        if not target.is_file() or not target.resolve().is_relative_to(self.root):
            return 404, b""
        return 200, target.read_bytes() if body else b""

    def start_pages(self):
        return [drop_index(p.relative_to(self.root).as_posix()) for p in sorted(self.root.rglob("*.html"))]


class LiveSite:
    def __init__(self, base):
        parts = urlsplit(base)
        if parts.scheme != "https" and parts.hostname not in ("127.0.0.1", "localhost"):
            raise SystemExit("--live needs an https URL")
        self.base = base if base.endswith("/") else base + "/"

    def get(self, path, body=True):
        req = Request(self.base + path, method="GET" if body else "HEAD",
                      headers={"User-Agent": "site-link-check", "Cache-Control": "no-cache"})
        status = 0
        for delay in (0, 2, 5):
            time.sleep(delay)
            try:
                with urlopen(req, timeout=30) as r:
                    if not r.geturl().startswith(self.base):
                        return 0, b""
                    return r.status, r.read() if body else b""
            except HTTPError as e:
                status = e.code
                if status != 429 and status < 500:
                    return status, b""
            except (URLError, OSError):
                status = 0
        return status, b""

    def start_pages(self):
        return list(KEY_PAGES)


def classify(base, page_path, ref):
    """-> ('internal', path) | ('external', url) | ('outside', url) | None"""
    ref = ref.strip()
    if not ref or ref.startswith("#") or re.match(r"(mailto|tel|data|blob|javascript|about):", ref, re.I):
        return None
    url = urldefrag(urljoin(base + page_path, ref))[0]
    bare = url.split("?")[0]
    if bare == base.rstrip("/"):
        return "internal", ""
    if bare.startswith(base):
        return "internal", drop_index(bare[len(base):])
    # A relative or root-relative link that leaves /bible-explorer/ works on no environment.
    return ("external" if re.match(r"(https?:)?//", ref, re.I) else "outside"), url


def check_pages(site):
    """Key pages, entry links, names and test-page exposure."""
    fails, pages = [], {}
    for path, title in KEY_PAGES.items():
        status, body = site.get(path)
        if status != 200:
            fails.append(f"key page {path or 'index'}: HTTP {status or 'no response'}")
            continue
        pages[path] = page = Page(body.decode("utf-8", "replace"))
        if title not in page.title or not page.title.strip():
            fails.append(f"key page {path or 'index'}: title {page.title.strip()!r} lacks {title!r}")

    def visible_links(page, source, target):
        return [a for a in pages[page].anchors
                if not a["hidden"] and classify(site.base, source, a["attrs"]["href"]) == ("internal", target)]

    if "" in pages:
        cards = [a for a in pages[""].anchors
                 if "scripture-studio" in a["ids"] and "catalog-card" in a["attrs"].get("class", "").split()]
        if len(cards) != 1 or classify(site.base, "", cards[0]["attrs"]["href"]) != ("internal", "reader/"):
            fails.append(f"entry home->reader: card links to {[a['attrs']['href'] for a in cards]}")
        elif READER_NAME not in cards[0]["text"]:
            fails.append(f"name: home card is not called {READER_NAME}")
        if any(OLD_STUDIO in a["attrs"]["href"] for a in pages[""].anchors):
            fails.append("entry home: still links to the old external studio")
        if not any(h["text"].startswith(TOOLS_NAME) for h in pages[""].headings):
            fails.append(f"name: home has no {TOOLS_NAME} section")
        if not visible_links("", "", "study.html"):
            fails.append("entry home->study tools: missing")
    if "reader/" in pages:
        # The footer link alone sits thousands of pixels down; require the one above the chapter.
        top = [a for a in visible_links("reader/", "reader/", "") if a["attrs"].get("id") == "reader-home-link"]
        if len(top) != 1:
            fails.append("entry reader->home: visible top link missing")
    for path, source in (("study.html", "study.html"), ("404.html", "404.html")):
        if path in pages and not visible_links(path, source, ""):
            fails.append(f"entry {path}->home: missing")
    if "404.html" in pages and not visible_links("404.html", "404.html", "reader/"):
        fails.append("entry 404.html->reader: missing")

    for path in FORBIDDEN_PATHS:
        status, _ = site.get(path)
        if status != 404:
            fails.append(f"test page {path}: expected 404, got HTTP {status or 'no response'}")
    return fails


def check_links(site, workers):
    """Every static internal link/asset answers 200. Live mode follows links from the key pages."""
    fails, known, outcome, referrers, external = [], [], {}, {}, set()
    scanned, queue = set(), set(site.start_pages())

    def visit(path):
        html = path == "" or path.endswith(("/", ".html"))
        css = path.endswith(".css")
        status, body = site.get(path, html or css)
        text = body.decode("utf-8", "replace") if status == 200 and (html or css) else ""
        refs = Page(text).refs if html else CSS_URL.findall(text)
        return path, status, refs, html, text

    with ThreadPoolExecutor(workers) as pool:
        while queue:
            found = set()
            for path, status, refs, html, text in pool.map(visit, sorted(queue)):
                outcome[path] = status
                if html and status == 200:
                    scanned.add(path)
                for word in FORBIDDEN_TEXT:
                    if word in text:
                        fails.append(f"test page content {word!r} in {path}")
                for ref in refs:
                    hit = classify(site.base, path, ref)
                    if not hit:
                        continue
                    kind, value = hit
                    if kind == "external":
                        external.add(value)
                        continue
                    referrers.setdefault(value, set()).add(path or "index")
                    if kind == "outside":
                        outcome[value] = 404
                    else:
                        found.add(value)
            queue = found - set(outcome)
    for path, status in sorted(outcome.items()):
        if status != 200:
            by = sorted(referrers.get(path, ()))
            excused = KNOWN_BROKEN.get(path)
            target = known if excused and all(b.startswith(excused) for b in by) else fails
            target.append(f"broken link {path}: HTTP {status or 'no response'}, from {', '.join(by[:3])}"
                         + (f" and {len(by) - 3} more" if len(by) > 3 else ""))
    return fails, {"knownIssues": known, "htmlPagesScanned": len(scanned), "internalTargets": len(outcome),
                   "externalLinksNotFetched": sorted(external)}


def check_inventory(root):
    """Local only: no login/staging file packaged, linked or not; file paths written in scripts exist."""
    fails, root = [], Path(root)
    for p in sorted(root.rglob("*")):
        rel = p.relative_to(root).as_posix()
        if p.is_file() and FORBIDDEN_NAME.search(rel):
            fails.append(f"test page file packaged: {rel}")
        if p.suffix in (".js", ".mjs", ".html") and p.is_file():
            text = p.read_text("utf-8", "replace")
            if p.suffix == ".html":
                text = "\n".join(re.findall(r"<script[^>]*>(.*?)</script>", text, re.S | re.I))
            else:
                fails += [f"test page content {w!r} in {rel}" for w in FORBIDDEN_TEXT if w in text]
            fails += [f"broken path in script {rel}: {ref}" for ref in sorted(set(JS_PATH.findall(text)))
                      if ("/" in ref or ref.endswith(".html")) and not (p.parent / ref).is_file() and not (root / ref).is_file()]
    return fails


def build(into):
    """Same steps as publish-pages.yml, in a temp dir; the checkout is not touched."""
    repo = Path(__file__).resolve().parent.parent
    for name in ("bible-site.zip", "bible-site.sha256"):
        os.symlink(repo / name, Path(into) / name)
    for name in ("pages-overlay", "reader-release"):  # the overlay step rejects symlinked directories
        shutil.copytree(repo / name, Path(into) / name)
    subprocess.run(["sha256sum", "--check", "--strict", "--quiet", "bible-site.sha256"], cwd=into, check=True)
    with zipfile.ZipFile(Path(into) / "bible-site.zip") as z:
        z.extractall(Path(into) / "_site")
    for script in ("apply-pages-overlay.py", "publish-reader.py"):
        subprocess.run([sys.executable, str(repo / "scripts" / script)], cwd=into, check=True)
    return Path(into) / "_site"


def run(site, root=None, workers=8, settle=(0,)):
    # Right after a deployment the CDN may still serve the previous version for a moment.
    for delay in settle:
        time.sleep(delay)
        page_fails = check_pages(site)
        if not page_fails:
            break
    link_fails, stats = check_links(site, workers)
    fails = page_fails + link_fails + (check_inventory(root) if root else [])
    return {"target": str(root or site.base), "status": "FAIL" if fails else "PASS", "failures": fails,
            "keyPages": len(KEY_PAGES), **stats}


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    mode = ap.add_mutually_exclusive_group(required=True)
    mode.add_argument("--build", action="store_true")
    mode.add_argument("--root")
    mode.add_argument("--live", nargs="?", const=PUBLIC, metavar="URL")
    ap.add_argument("--json", metavar="FILE")
    args = ap.parse_args(argv)
    if args.live:
        report = run(LiveSite(args.live), settle=(0, 15, 45))
    elif args.root:
        if not Path(args.root).is_dir():
            ap.error(f"{args.root} is not a directory")
        report = run(LocalSite(args.root), args.root)
    else:
        with tempfile.TemporaryDirectory() as tmp:
            root = build(tmp)
            report = run(LocalSite(root), root)
            report["target"] = "local build of this checkout"
    for line in report["knownIssues"]:
        print("KNOWN", line)
    for line in report["failures"]:
        print("FAIL", line)
    print(f"{report['status']} {report['target']}: {report['keyPages']} key pages, "
          f"{report['htmlPagesScanned']} HTML pages scanned, {report['internalTargets']} internal targets, "
          f"{len(report['externalLinksNotFetched'])} external links listed but not fetched, "
          f"{len(report['knownIssues'])} known issues, {len(report['failures'])} failures")
    if args.json:
        Path(args.json).write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", "utf-8")
    return 1 if report["failures"] else 0


if __name__ == "__main__":
    raise SystemExit(main())

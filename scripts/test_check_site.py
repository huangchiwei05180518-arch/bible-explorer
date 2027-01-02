"""python3 scripts/test_check_site.py : proves each check can fail. Tiny fixture site, no internet."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from unittest.mock import patch
import contextlib, importlib.util, io, tempfile, threading, unittest

spec = importlib.util.spec_from_file_location("check_site", Path(__file__).with_name("check-site.py"))
cs = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cs)

HOME = ('<title>聖經探索館</title><h3>研讀工具</h3><a href="./study.html#words">詞卡</a>'
        '<ul><li id="scripture-studio"><a class="catalog-card" href="./reader/"><h4>聖經研讀室（四語閱讀）</h4></a></li></ul>')
READER = '<title>聖經研讀室（四語閱讀）</title><nav><a id="reader-home-link" href="../">首頁</a></nav><script src="app.js"></script>'


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


class CheckSite(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        for path in cs.KEY_PAGES:
            self.write(path + "index.html" if path == "" or path.endswith("/") else path, "<title>頁</title>")
        self.write("index.html", HOME)
        self.write("reader/index.html", READER)
        self.write("reader/app.js", "open('./index.html')")
        self.write("study.html", '<title>研讀工具</title><a href="./">首頁</a>')
        self.write("404.html", '<title>找不到頁面</title><a href="/bible-explorer/">首頁</a><a href="/bible-explorer/reader/">研讀室</a>')

    def write(self, path, text):
        target = self.root / path
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(text, "utf-8")

    def local(self):
        return cs.run(cs.LocalSite(self.root), self.root)["failures"]

    def assertFails(self, needle):
        fails = self.local()
        self.assertTrue(any(needle in f for f in fails), fails)

    def test_good_site_passes(self):
        self.assertEqual(self.local(), [])

    def test_old_external_studio_card(self):
        self.write("index.html", HOME.replace("./reader/", "https://bible-studio.nchuee.chatgpt.site/reader/"))
        self.assertFails("entry home->reader")
        self.assertFails("old external studio")

    def test_old_external_studio_link_on_any_page_but_the_reader(self):
        link = '<title>頁</title><a href="https://bible-studio.nchuee.chatgpt.site/reader/#Song.2.1">聖經探索館</a>'
        self.write("reader/source.html", link)
        self.assertEqual(self.local(), [])
        self.write("dialogue.html", link)
        self.assertFails("dialogue.html links to the old external studio")

    def test_old_names(self):
        self.write("index.html", HOME.replace("聖經研讀室（四語閱讀）", "聖經研讀室").replace("研讀工具", "按主題讀經"))
        self.assertFails("home card is not called")
        self.assertFails("no 研讀工具 section")

    def test_reader_return_missing_or_hidden(self):
        for bad in (READER.replace('href="../"', 'href="#"'), READER.replace("<nav>", "<nav hidden>"),
                    READER.replace("nav>", "noscript>")):
            self.write("reader/index.html", bad)
            self.assertFails("entry reader->home")

    def test_login_test_page(self):
        self.write("scripture-login-test.html", "<title>Google 登入測試</title>")
        self.assertFails("expected 404, got HTTP 200")
        self.assertFails("test page file packaged")

    def test_renamed_login_page_is_found_by_content(self):
        self.write("x.html", "<title>x</title><script src='https://accounts.google.com/gsi/client'></script>")
        self.assertFails("test page content")

    def test_broken_link_asset_script_path_and_key_page(self):
        self.write("camp.html", '<title>營</title><a href="./gone.html">x</a><img src="gone.webp"><a href="/elsewhere">y</a>')
        self.write("reader/app.js", "open('./gone-too.html')")
        (self.root / "offerings.html").unlink()
        for needle in ("broken link gone.html", "broken link gone.webp", "github.io/elsewhere",
                       "broken path in script", "key page offerings.html: HTTP 404"):
            self.assertFails(needle)

    def test_known_issue_is_only_excused_for_its_pages(self):
        bad = '<title>詩</title><script src="/song-hymn/gone.js"></script>'
        self.write("song-hymn/graduation/01/index.html", bad)
        self.assertFails("gone.js")
        known = {"https://huangchiwei05180518-arch.github.io/song-hymn/gone.js": "song-hymn/graduation/"}
        with patch.object(cs, "KNOWN_BROKEN", known):
            self.assertEqual(self.local(), [])
            self.write("camp.html", bad)
            self.assertFails("gone.js")

    def test_live_mode_over_http(self):
        outer = tempfile.TemporaryDirectory()
        self.addCleanup(outer.cleanup)
        (Path(outer.name) / "bible-explorer").symlink_to(self.root)
        server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=outer.name))
        self.addCleanup(server.server_close)
        self.addCleanup(server.shutdown)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        live = lambda: cs.run(cs.LiveSite(f"http://127.0.0.1:{server.server_port}/bible-explorer/"))["failures"]
        self.assertEqual(live(), [])
        self.write("scripture-login-test.html", "test")
        self.write("camp.html", '<title>營</title><a href="./gone.html">x</a>')
        fails = live()
        self.assertTrue(any("scripture-login-test.html" in f for f in fails), fails)
        self.assertTrue(any("broken link gone.html" in f for f in fails), fails)

    def test_exit_codes(self):
        with contextlib.redirect_stdout(io.StringIO()):
            self.assertEqual(cs.main(["--root", str(self.root)]), 0)
            self.write("camp.html", "")
            self.assertEqual(cs.main(["--root", str(self.root)]), 1)


if __name__ == "__main__":
    unittest.main()

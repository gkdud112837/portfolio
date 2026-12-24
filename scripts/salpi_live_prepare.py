# 살피 실제 프런트엔드(salpi_agent/web)를 이 폴더로 복사하면서, 정적 서버의 하위 폴더에서 돌도록 주소만 고친다.
# 화면 코드(app.js · appnav.js · style.css · index.html)의 로직은 그대로 두고, /api/* 는 demo/mock.js 가 가짜 서버로 받는다.
# 실행: python _prepare.py <salpi_agent/web 폴더>   (한 번만. 빌드 단계 아님 — 결과 파일을 그대로 올림)
import re, shutil, sys
from pathlib import Path

SRC = Path(sys.argv[1])
OUT = Path(__file__).resolve().parent.parent / "public/demo/salpi/live"  # 이 스크립트는 scripts/ 에 둠


def paths(s):
    s = s.replace("/static/", "./")                                  # 정적 파일 → 이 폴더
    s = s.replace("/receipts_demo/", "./receipts_demo/")
    s = re.sub(r"""(["'`])/([?#])""", r"\1./\2", s)                # "/?page=store" · "/#mart" → "./?…"
    s = s.replace('location.replace("/")', 'location.replace("./")').replace('location.assign("/")', 'location.assign("./")')
    s = s.replace('href="/"', 'href="./"')
    return s


app = paths((SRC / "app.js").read_text(encoding="utf-8"))
# 서비스 워커 · 푸시는 데모에서 쓰지 않음 (정적 사이트를 가로채지 않게)
app = app.replace('if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));',
                  '/* 데모: 서비스 워커 등록 안 함 */')
assert "/sw.js\").catch(() => {}));" not in app.split("데모: 서비스 워커")[0][-200:]
(OUT / "app.js").write_text(app, encoding="utf-8")

nav = paths((SRC / "appnav.js").read_text(encoding="utf-8"))
nav = nav.replace('location.pathname === "/" && !location.search', '/\\/(index\\.html)?$/.test(location.pathname) && !location.search')
assert "index\\.html" in nav
(OUT / "appnav.js").write_text(nav, encoding="utf-8")

css = (SRC / "style.css").read_text(encoding="utf-8").replace('url("/static/', 'url("./')
(OUT / "style.css").write_text(css, encoding="utf-8")

html = paths((SRC / "index.html").read_text(encoding="utf-8-sig"))
html = re.sub(r'\s*<link rel="manifest"[^>]*>', "", html)
html = html.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n  <script src="demo/mock.js"></script>   <!-- 데모: 가짜 서버 · 데모 로그인 (다른 스크립트보다 먼저) -->', 1)
html = html.replace('https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js', 'vendor/chart.umd.min.js')
html = html.replace("</body>", '<script src="demo/scenario.js"></script>\n</body>', 1)
assert "demo/mock.js" in html and "demo/scenario.js" in html and "vendor/chart" in html
(OUT / "index.html").write_text(html, encoding="utf-8")

shutil.copytree(SRC / "img", OUT / "img", dirs_exist_ok=True)
print("ok")

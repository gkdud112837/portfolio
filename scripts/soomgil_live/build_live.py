"""Copy the real SOOMGIL frontend into portfolio/public/demo/soomgil/live/ with flat, relative paths.
Hand-written files in live/ (mock.js, demo.html, scenario.js, fixtures/) are left alone.
Run: python build_live.py
"""
import re
import shutil
from pathlib import Path

SRC = Path(r"C:\Users\admin\Desktop\pjt\llm-02-p2-team01\prototype")
BRAND = Path(r"C:\Users\admin\Desktop\pjt\llm-02-p2-team01\brand")
DST = Path(r"C:\Users\admin\Desktop\포폴\portfolio\public\demo\soomgil\live")
SKIP = {"sw.js", "soomgil.apk"}
SUPA = '<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>'


def rewrite(text: str) -> str:
    text = text.replace(SUPA, "")  # mock.js defines window.supabase
    text = text.replace('loadScript("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2")', "Promise.resolve()")
    text = text.replace("/screens/", "")  # screens/*.html are flattened next to index.html
    # "/x.js" "/brand/.." "/data/.." → relative (all pages now live in one folder)
    text = re.sub(r"""(["'`(=])/(?=(brand/|data/|wind\.json|index\.html|[A-Za-z0-9_-]+\.(js|css|json|html|png|webp)))""", r"\1", text)
    # links home: "/" and "/?dong=" → "./"
    text = re.sub(r"""(href=|src=|location\.href\s*=\s*|location\.replace\(|\?\s*|:\s*|MAIN\s*=\s*)(["'`])/(?=["'`?])""", r"\1\2./", text)
    text = re.sub(r"`/\?dong=", "`./?dong=", text)
    text = re.sub(r"""(from\s*|import\()(["'`])(?=[A-Za-z0-9_-]+\.js)""", r"\1\2./", text)  # module specifiers need ./
    # 원본 버그: rAF 첫 시각이 재생 단추를 누른 때보다 앞서면 t<0 → 첫 그림이 비어 콘솔 오류 한 번
    text = text.replace("s = Math.min(t * m, m - 1e-6)", "s = Math.max(0, Math.min(t * m, m - 1e-6))")
    return text


def main():
    DST.mkdir(parents=True, exist_ok=True)
    pages = [SRC / "index.html", *sorted((SRC / "screens").glob("*.html"))]
    for p in pages:
        html = rewrite(p.read_text(encoding="utf-8"))
        # mock.js must run before anything else on the page
        html = re.sub(r"(<head[^>]*>)", r'\1\n<script src="mock.js"></script>', html, count=1)
        (DST / p.name).write_text(html, encoding="utf-8")
    for p in SRC.iterdir():
        if p.is_file() and p.suffix in (".js", ".css", ".json") and p.name not in SKIP:
            (DST / p.name).write_text(rewrite(p.read_text(encoding="utf-8")), encoding="utf-8")
    shutil.copytree(SRC / "data", DST / "data", dirs_exist_ok=True)
    (DST / "brand").mkdir(exist_ok=True)
    for p in BRAND.iterdir():
        if p.is_file() and p.stat().st_size < 400_000 and p.name != "character_original.png":
            shutil.copy2(p, DST / "brand" / p.name)
    shutil.copytree(BRAND / "mascot", DST / "brand" / "mascot", dirs_exist_ok=True)
    print("ok", sum(f.stat().st_size for f in DST.rglob("*") if f.is_file()) // 1024 // 1024, "MB")


if __name__ == "__main__":
    main()

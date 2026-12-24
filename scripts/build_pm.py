"""개발자 포트폴리오(hy_gkdud.html)에서 PM/PO 포트폴리오(hy_gkdud_pm.html)를 만든다.
   - hy_gkdud.html 의 <!--@pm:이름-->…<!--/@pm:이름--> 자리를 scripts/pm_blocks.html 의 같은 이름 블록으로 바꿈
   - 'css' 블록은 </style> 앞에 붙임
   - 기획을 하지 않은 프로젝트(PM_SKIP)는 뺌
   사용: python -X utf8 scripts/build_pm.py  (hy_gkdud.html 을 고친 뒤마다 다시 실행)"""
import re, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
PM_SKIP = ["bunmin", "oracaree", "ssabree", "goldfish"]  # 기획 내용이 없거나 아직 안 넣은 프로젝트


def blocks():
    text = (ROOT / "scripts/pm_blocks.html").read_text(encoding="utf-8")
    parts = re.split(r"<!--@block (\w+)-->\n", text)[1:]
    return dict(zip(parts[::2], parts[1::2]))


def build(src, b):
    names = re.findall(r"<!--@pm:(\w+)-->", src)
    assert names and set(names) <= set(b), set(names) - set(b)
    for n in names:
        val = b[n].rstrip("\n") if n in ("role", "role2") else b[n]
        src, k = re.subn(rf"<!--@pm:{n}-->.*?<!--/@pm:{n}-->\n?", lambda m: val, src, flags=re.S)
        assert k == 1, n
    # <title> 안 주석은 글자로 보이므로 제목은 통째로 바꿈
    src, k = re.subn(r"<title>.*?</title>", lambda m: f"<title>{b['title'].strip()}</title>", src, count=1)
    assert k == 1
    if "css" in b:
        src = src.replace("</style>", b["css"] + "</style>", 1)
    for pid in PM_SKIP:
        # 프로젝트 카드는 다음 카드 또는 섹션 끝까지
        src, k = re.subn(rf'\n    <article class="project {pid}" id="project-{pid}">.*?(?=\n    <article class="project |\n  </div>\n</section>)', "", src, flags=re.S)
        assert k == 1, pid
    assert "<!--@pm" not in src and 'id="project-salpi"' in src
    return src


if __name__ == "__main__":
    src = (ROOT / "hy_gkdud.html").read_text(encoding="utf-8")
    out = build(src, blocks())
    (ROOT / "hy_gkdud_pm.html").write_text(out, encoding="utf-8")
    print("hy_gkdud_pm.html", len(out))

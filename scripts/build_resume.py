"""wiki/ 의 프론트매터를 읽어 resume.html(한 장 이력서)을 만든다.

실행: python -X utf8 scripts/build_resume.py
위키 값만 고치고 다시 실행하면 이력서가 새로 만들어진다.
"""
from html import escape
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
WIKI = ROOT / "wiki"


def front(path: Path) -> dict:
    text = path.read_text(encoding="utf-8")
    if not text.startswith("---"):
        return {}
    return yaml.safe_load(text.split("---", 2)[1]) or {}


def e(v) -> str:
    # [[링크]] 표기는 이력서에선 글자만 남긴다
    return escape(str(v or "")).replace("[[", "").replace("]]", "")


def load() -> dict:
    projects = [front(p) for p in sorted((WIKI / "projects").glob("*.md")) if not p.name.startswith("_")]
    projects = sorted((p for p in projects if p.get("featured")), key=lambda p: p.get("order", 99))
    return {
        "profile": front(WIKI / "profile.md"),
        "edu": front(WIKI / "education.md"),
        "awards": front(WIKI / "awards.md"),
        "skills": front(WIKI / "skills.md"),
        "projects": projects,
    }


def render(d: dict) -> str:
    p, edu, aw, sk = d["profile"], d["edu"], d["awards"], d["skills"]
    rows = []
    for x in edu.get("education", []):
        rows.append(f"<li><span>{e(x['period'])}</span><b>{e(x['school'])}</b> {e(x.get('major'))} · {e(x.get('status'))}</li>")
    for x in edu.get("training", []):
        rows.append(f"<li><span>{e(x['period'])}</span><b>{e(x['name'])}</b> · {e(x.get('status'))}<em>{e(x.get('summary'))}</em></li>")
    awards = [f"<li>{e(a['title'])}</li>" for a in aw.get("awards", [])]
    awards += [f"<li>특허 {e(a['number'])} {e(a['title'])} <em>{e(a.get('filed'))} 출원 · {e(a.get('registered'))} 등록</em></li>" for a in aw.get("patents", [])]
    skills = "".join(f"<li><b>{e(g['name'])}</b>{e(' · '.join(g['items']))}</li>" for g in sk.get("groups", []))

    projs = []
    for x in d["projects"]:
        links = " ".join(
            f'<a href="{e(u)}">{k}</a>' for k, u in (x.get("links") or {}).items() if u
        )
        metrics = "".join(f"<li><b>{e(m['value'])}</b> {e(m['label'])}</li>" for m in x.get("metrics") or [])
        projs.append(f"""
  <article>
    <header><h3>{e(x['title'])} <small>{e(x.get('title_en'))}</small></h3><span>{e(x.get('period'))} · {e(x.get('team_size'))}명 · {e(x.get('status'))}</span></header>
    <p>{e(x.get('one_liner'))}</p>
    <p class="role"><b>담당</b> {e(x.get('my_role'))}</p>
    {f'<ul class="metrics">{metrics}</ul>' if metrics else ''}
    <p class="stack">{e(' · '.join(x.get('stack') or []))}</p>
    {f'<p class="links">{links}</p>' if links else ''}
  </article>""")

    return f"""<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(p['name'])} 이력서</title>
<!-- wiki/ 에서 scripts/build_resume.py 로 만든 파일입니다. 직접 고치지 말고 위키를 고치세요. -->
<style>
  :root {{ --ink:#101522; --sub:#5b6577; --line:#e3e7ee; --accent:#3f7f17; }}
  * {{ box-sizing:border-box; }}
  body {{ margin:0; font-family:Pretendard,"Apple SD Gothic Neo","Malgun Gothic",sans-serif; color:var(--ink); background:#f4f6f8; line-height:1.55; }}
  main {{ max-width:860px; margin:32px auto; background:#fff; padding:48px 56px; border-radius:14px; }}
  h1 {{ margin:0; font-size:30px; }} h1 small {{ font-size:15px; color:var(--sub); margin-left:8px; }}
  .role-line {{ margin:4px 0 0; font-weight:800; color:var(--accent); }}
  .headline {{ margin:12px 0 0; font-size:17px; font-weight:700; }}
  .contact {{ margin:10px 0 0; color:var(--sub); font-size:14px; }} .contact a {{ color:inherit; }}
  h2 {{ font-size:14px; letter-spacing:.12em; color:var(--accent); border-bottom:2px solid var(--line); padding-bottom:6px; margin:34px 0 14px; }}
  ul {{ margin:0; padding:0; list-style:none; }} li {{ margin:4px 0; }}
  .list li span {{ display:inline-block; min-width:150px; color:var(--sub); font-size:14px; }}
  .list li em, article em {{ display:block; font-style:normal; color:var(--sub); font-size:13.5px; padding-left:150px; }}
  .skills li b {{ display:inline-block; min-width:130px; }}
  article {{ padding:14px 0; border-bottom:1px solid var(--line); }} article:last-child {{ border:0; }}
  article header {{ display:flex; justify-content:space-between; gap:12px; align-items:baseline; flex-wrap:wrap; }}
  article h3 {{ margin:0; font-size:18px; }} article h3 small {{ color:var(--sub); font-size:12px; letter-spacing:.08em; }}
  article header span {{ color:var(--sub); font-size:13.5px; }}
  article p {{ margin:6px 0 0; }} .role b {{ color:var(--accent); margin-right:6px; }}
  .metrics {{ display:flex; flex-wrap:wrap; gap:6px 18px; margin-top:6px; font-size:14px; }} .metrics b {{ color:var(--accent); }}
  .stack {{ color:var(--sub); font-size:13.5px; }} .links a {{ margin-right:12px; font-size:13.5px; color:var(--accent); }}
  @media (max-width:640px) {{ main {{ padding:28px 20px; margin:0; border-radius:0; }} .list li em {{ padding-left:0; }} }}
  @media print {{ body {{ background:#fff; }} main {{ margin:0; padding:0; }} }}
</style>
</head>
<body>
<main>
  <h1>{e(p['name'])}<small>{e(p.get('name_en'))}</small></h1>
  <p class="role-line">{e(p.get('role'))}</p>
  <p class="headline">{e(p.get('headline'))}</p>
  <p class="contact"><a href="mailto:{e(p.get('email'))}">{e(p.get('email'))}</a> · <a href="{e(p.get('github'))}">GitHub</a> · <a href="{e(p.get('portfolio'))}">포트폴리오</a></p>

  <h2>EDUCATION · TRAINING</h2>
  <ul class="list">{''.join(rows)}</ul>

  <h2>PROJECTS</h2>
  {''.join(projs)}

  <h2>SKILLS</h2>
  <ul class="skills">{skills}</ul>

  <h2>AWARDS · PATENTS</h2>
  <ul>{''.join(awards)}</ul>
</main>
</body>
</html>
"""


if __name__ == "__main__":
    data = load()
    html = render(data)
    # 스스로 확인: 위키에 있는 프로젝트가 모두 이력서에 들어갔는지
    for proj in data["projects"]:
        assert e(proj["title"]) in html, proj["id"]
    assert data["profile"].get("name"), "wiki/profile.md 의 name 이 비어 있음"
    (ROOT / "resume.html").write_text(html, encoding="utf-8")
    print(f"resume.html 생성 · 프로젝트 {len(data['projects'])}개")

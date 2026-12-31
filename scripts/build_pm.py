"""개발자 포트폴리오(hy_gkdud.html)에서 PM 포트폴리오(hy_gkdud_pm.html)를 만든다.
   - 내용은 같고, 인트로 · 제목 · 직무 표기만 다름
   - hy_gkdud.html 의 <!--@pm:이름-->…<!--/@pm:이름--> 자리를 scripts/pm_blocks.html 의 같은 이름 블록으로 바꿈 (블록이 없으면 원래 내용 그대로)
   - 'css' 블록은 </style> 앞에 붙임
   - 기획을 하지 않은 프로젝트(PM_SKIP)는 뺌
   - 주요 4개 프로젝트(PM_ORDER 앞 4개)는 기획 중심으로 재구성: 문제 정의 → 시장 · 경쟁 → 해결 · 전략 → AI 도입 → 사용자 흐름
     (블록 pm_<id>), 역할은 직무 · 기여도 · 담당 범위 · 사용 기술만, 트러블슈팅은 문제 · 결과만, 설계는 접고 다이어그램만
   사용: python -X utf8 scripts/build_pm.py  (hy_gkdud.html 을 고친 뒤마다 다시 실행)"""
import re, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
PM_SKIP = []  # PM 버전에서 뺄 프로젝트 (지금은 모두 보임)
PM_ORDER = ["salpi", "soomgil", "bunmin", "oracaree", "ssabree", "goldfish"]  # 카드 순서
PM_PLAN = ["salpi", "soomgil", "bunmin", "oracaree"]  # 기획 중심으로 재구성할 카드
KEEP_ROLE = ("직무", "기여도", "담당 범위", "사용 기술")


def div_end(s, i):
    """s[i] 에서 시작하는 <div …> 의 짝 </div> 끝 위치"""
    depth = 0
    for m in re.finditer(r"<div\b|</div>", s[i:]):
        depth += 1 if m.group(0) == "<div" else -1
        if depth == 0:
            return i + m.end()
    raise ValueError("unbalanced div")


def cut(s, start_pat):
    """start_pat 로 시작하는 div 하나를 잘라 (남은 글, 잘린 div) 반환. 없으면 (s, '')"""
    i = s.find(start_pat)
    if i < 0:
        return s, ""
    j = div_end(s, i)
    return s[:i] + s[j:], s[i:j]


def plan_card(card, pid, b):
    card, _ = cut(card, '<div class="proj-plan">')
    card = re.sub(r'\s*<details class="more"><summary><span>기획 자세히.*?</details>', "", card, count=1, flags=re.S)
    card, _ = cut(card, '<div class="proj-section">\n              <div class="proj-label">AI 에이전트')
    # 역할: 기술 상세 줄은 빼고 요약만
    card = re.sub(r'\n\s*<div><span class="rk">([^<]+)</span>.*?</div>(?=\n)',
                  lambda m: m.group(0) if m.group(1).strip() in KEEP_ROLE else "", card)
    while True:  # 여러 줄짜리 '구현 내용' 줄
        card, row = cut(card, '<div class="impl-row">')
        if not row:
            break
    # 사용자 흐름 보드 · AI 처리 흐름 그림을 꺼내 기획 블록으로
    i = card.find('<div class="board-embed')
    board = card[i:div_end(card, i)]
    card, figs = cut(card, '<div class="proj-section proj-figs">\n              <details class="more board-more">')
    if not figs:  # 숨길: 프론트 파트 안에 접힌 보드
        card = re.sub(r'<details class="more board-more">.*?</details>', "", card, count=1, flags=re.S)
    card, aifig = cut(card, '<div class="proj-section proj-figs">\n              <div class="proj-label">AI 처리 흐름')
    aifig = re.search(r"<figure.*?</figure>", aifig, re.S).group(0) if aifig else ""
    # 트러블슈팅: 문제 · 결과만
    i = card.find('<div class="trouble-card">')
    if i >= 0:
        tc = card[i:div_end(card, i)]
        prob = tc[tc.find('<div class="ts-problem-box">'):div_end(tc, tc.find('<div class="ts-problem-box">'))]
        lis = re.findall(r'<li class="tf [^"]*">.*?</li>(?=\s*(?:<li class="tf|</ol>))', tc, re.S)
        last = lis[-1] if lis else ""
        mt = re.search(r'<div class="ts-metrics">.*?</div></div>(?=</div>)', last, re.S)
        if mt:
            res = f'<ol class="ts-flow pm-res"><li class="tf tf--result"><span class="tf-k"><span>결과</span></span><div>{mt.group(0)}</div></li></ol>'
        else:
            bm = re.search(r"<div><b>(.*?)</b><p>(.*?)</p>", last, re.S)
            res = f'<p class="pm-why"><b>{bm.group(1)}</b> — {bm.group(2)}</p>' if bm else ""
        card = card[:i] + f'<div class="trouble-card"><div class="ts-badge">트러블 슈팅</div>{prob}{res}</div>' + card[i + len(tc):]
    # 설계 · 아키텍처: 접고, 다이어그램만
    card = card.replace('<details class="more" open>', '<details class="more">', 1)
    card, _ = cut(card, '<div class="board-card api-sum"')
    while True:
        card, fe = cut(card, '<div class="pa-part"><div class="pa-h"><i class="pa-tag fe">')
        if not fe:
            break
    card = re.sub(r'<ul class="pa-why">.*?</ul>', "", card, flags=re.S)
    plan = b[f"pm_{pid}"].replace("{{BOARD}}", board).replace("{{AIFIG}}", aifig)
    i = card.find('<div class="trouble-card">')
    return card[:i] + plan + "\n        " + card[i:]


def blocks():
    text = (ROOT / "scripts/pm_blocks.html").read_text(encoding="utf-8")
    parts = re.split(r"<!--@block (\w+)-->\n", text)[1:]
    return dict(zip(parts[::2], parts[1::2]))


def build(src, b):
    names = re.findall(r"<!--@pm:(\w+)-->", src)
    assert names
    for n in names:
        if n in b:
            val = b[n].rstrip("\n") if n in ("role", "role2") else b[n]
            src, k = re.subn(rf"<!--@pm:{n}-->.*?<!--/@pm:{n}-->\n?", lambda m: val, src, flags=re.S)
        else:
            src, k = re.subn(rf"<!--@pm:{n}-->(.*?)<!--/@pm:{n}-->\n?", lambda m: m.group(1), src, flags=re.S)
        assert k == 1, n
    # <title> 안 주석은 글자로 보이므로 제목은 통째로 바꿈
    src, k = re.subn(r"<title>.*?</title>", lambda m: f"<title>{b['title'].strip()}</title>", src, count=1)
    assert k == 1
    if "css" in b:
        src = src.replace("</style>", b["css"] + "</style>", 1)
    # 핵심 역량 02 · 03: PM은 기획자 역량 카드로 통째 교체
    for rf in ("rf2", "rf3"):
        i = src.index(f'<article class="role-card sl" id="rf-{rf[-1]}">'); j = src.index("</article>", i) + len("</article>")
        src = src[:i] + b[rf].strip() + src[j:]
    # 교육 경험: PM은 CJ 올리브네트웍스 과정을 위로
    i = src.index('<b>교육 경험</b><ul class="pi-ul">') + len('<b>교육 경험</b><ul class="pi-ul">')
    lis, j = [], i
    while src.startswith("<li>", j):
        d, k = 0, j
        while True:  # 안쪽 li까지 짝 맞춰 끝 찾기
            a, z = src.find("<li", k), src.find("</li>", k)
            if a != -1 and a < z:
                d, k = d + 1, a + 3
            else:
                d, k = d - 1, z + 5
                if d == 0:
                    break
        lis.append(src[j:k]); j = k
    assert len(lis) == 2 and "CJ 올리브네트웍스" in lis[1], len(lis)
    src = src[:i] + lis[1] + lis[0] + src[j:]
    for pid in PM_SKIP:
        # 프로젝트 카드는 다음 카드 또는 섹션 끝까지
        src, k = re.subn(rf'\n    <article class="project {pid}" id="project-{pid}">.*?(?=\n    <article class="project |\n  </div>\n</section>)', "", src, flags=re.S)
        assert k == 1, pid
    # 프로젝트 카드 순서 · 기획 중심 재구성
    starts = [m.start() for m in re.finditer(r'\n    <article class="project ', src)]
    end = src.find("\n  </div>\n</section>", starts[-1])
    cards = {re.search(r'id="project-(\w+)"', src[a:z]).group(1): src[a:z] for a, z in zip(starts, starts[1:] + [end])}
    assert set(cards) == set(PM_ORDER) - set(PM_SKIP), cards.keys()
    for pid in PM_PLAN:
        cards[pid] = plan_card(cards[pid], pid, b)
    # 나머지 프로젝트도 PM에서는 보드 펼침 · 아키텍처 접힘
    rest = "".join(cards[p] for p in PM_ORDER if p in cards and p not in PM_PLAN)
    rest = rest.replace('<details class="more" open>', '<details class="more">').replace('<details class="more board-more">', '<details class="more board-more" open>')
    src = src[:starts[0]] + "".join(cards[p] for p in PM_PLAN if p in cards) + rest + src[end:]
    assert "<!--@pm" not in src and 'id="project-salpi"' in src and "{{" not in src
    return src


if __name__ == "__main__":
    src = (ROOT / "hy_gkdud.html").read_text(encoding="utf-8")
    out = build(src, blocks())
    (ROOT / "hy_gkdud_pm.html").write_text(out, encoding="utf-8")
    print("hy_gkdud_pm.html", len(out))

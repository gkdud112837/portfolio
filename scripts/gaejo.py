"""포트폴리오 글을 개조식으로 바꾼다: '~했습니다 / ~합니다 / ~했다' → '~했음 / ~함', 문장 끝 마침표 없앰.
   화면 글자만 바꾸고 script · style · 태그 속성 · 따옴표 안 말(서비스가 하는 말)은 그대로 둔다.
   사용: python -X utf8 scripts/gaejo.py 파일.html [파일2.html ...]"""
import re, sys, pathlib

BASE, JONG = 0xAC00, 28
JAMO_M = 16  # 종성 ㅁ 번호


def syl(c):
    o = ord(c) - BASE
    return (o // JONG, o % JONG) if 0 <= o < 11172 else None


def with_m(c):
    """받침 없는 글자에 ㅁ 받침 (보 → 봄)."""
    o = ord(c) - BASE
    return chr(ord(c) - o % JONG + JAMO_M)


L_STEM = {"풉": "풂", "만듭": "만듦", "듭": "듦", "엽": "엶", "놉": "놂", "삽": "삶"}  # ㄹ 받침 동사


def present_b(m):
    """'X ㅂ니다' → 'X+ㅁ' (바꿉니다 → 바꿈, 봅니다 → 봄)."""
    word = m.group(1)
    for k, v in L_STEM.items():
        if word.endswith(k):
            return word[: -len(k)] + v
    last = word[-1]
    o = ord(last) - BASE
    return word[:-1] + chr(ord(last) - o % JONG + JAMO_M)


RULES = [
    (re.compile(r"([가-힣]*[었았였했됐뺐쟀냈갔왔졌켰웠렸쳤겼났섰썼봤줬놨셨폈랐났렀])습니다"), r"\1음"),
    (re.compile(r"있습니다"), "있음"), (re.compile(r"없습니다"), "없음"), (re.compile(r"않습니다"), "않음"),
    (re.compile(r"([가-힣])습니다"), r"\1음"),  # 찾습니다 → 찾음, 맞습니다 → 맞음
    (re.compile(r"([가-힣]+)니다"), None),  # ㅂ니다 (합니다 · 입니다 · 봅니다 …)
    # 반말 문장 끝 (~했다 · ~한다 · ~있다)
    (re.compile(r"([었았였했됐뺐쟀냈갔졌켰겼났썼봤줬])다(?=[.\s<]|$)"), r"\1음"),
    (re.compile(r"한다(?=[.\s<]|$)"), "함"), (re.compile(r"된다(?=[.\s<]|$)"), "됨"),
    (re.compile(r"있다(?=[.\s<]|$)"), "있음"), (re.compile(r"없다(?=[.\s<]|$)"), "없음"),
    (re.compile(r"좁혔다(?=[.\s<]|$)"), "좁힘"), (re.compile(r"달라서 튄다"), "달라서 튐"), (re.compile(r"많아서 느리다"), "많아서 느림"),
]


def convert_text(t, next_br=False):
    # 따옴표 안은 건드리지 않음
    parts = re.split(r'(“[^”]*”|"[^"]*"|‘[^’]*’)', t)
    out = []
    for i, p in enumerate(parts):
        if i % 2 == 0:
            for rx, rp in RULES:
                if rp is None:
                    p = rx.sub(lambda m: present_b(m) if syl(m.group(1)[-1]) and syl(m.group(1)[-1])[1] == 17 else m.group(0), p)
                else:
                    p = rx.sub(rp, p)
            # 개조식 끝말 뒤 마침표 없앰 — 문장이 이어지면 줄을 바꿔 한 줄 = 한 항목 (숫자 소수점은 그대로)
            E = "가-힣%)'’"   # 한글 · % · 닫는 괄호 뒤 마침표 = 문장 끝 (숫자 사이 소수점은 그대로)
            p = re.sub(rf"([{E}])\.[ \t]+(?=\S)", r"\1<br>", p)
            p = re.sub(rf"([{E}])\.[ \t]+$", r"\1" + ("" if next_br else "<br>"), p)
            p = re.sub(rf"([{E}])\.(?=\s|$)", r"\1", p)
            if i:  # 따옴표로 끝난 문장 뒤 마침표
                p = re.sub(r"^\.[ \t]+(?=\S)", "<br>", p)
                p = re.sub(r"^\.(?=\s|$)", "", p)
        out.append(p)
    return "".join(out)


def convert_html(h):
    out, skip = [], None
    toks = re.split(r"(<[^>]+>)", h)
    for n, tok in enumerate(toks):
        if tok.startswith("<"):
            m = re.match(r"<\s*(/?)\s*(script|style|title)\b", tok, re.I)
            if m:
                skip = None if m.group(1) else m.group(2).lower()
            elif "data-raw" in tok:  # 사용자가 문장 그대로 쓰라고 한 글 (자식 태그 없는 요소에만)
                skip = "raw"
            elif skip == "raw" and tok.startswith("</"):
                skip = None
            out.append(tok)
        elif skip:
            out.append(tok)
        else:
            nxt = toks[n + 1] if n + 1 < len(toks) else ""
            out.append(convert_text(tok, nxt.lower().startswith("<br")))
    return "".join(out)


assert convert_text("줄였습니다. 바꿉니다. 검증합니다") == "줄였음<br>바꿈<br>검증함", convert_text("줄였습니다. 바꿉니다. 검증합니다")
assert convert_text('"내려갈 거예요" 라고 말했습니다.') == '"내려갈 거예요" 라고 말했음'
assert convert_text("서비스입니다. 문제를 풉니다. 화면을 만듭니다. 쟀다") == "서비스임<br>문제를 풂<br>화면을 만듦<br>쟀음"
assert convert_html('<p data-raw>볼 수 있습니다.</p><p>합니다.</p>') == '<p data-raw>볼 수 있습니다.</p><p>함</p>'
assert convert_text("41.5%에서 26.2%로") == "41.5%에서 26.2%로"
assert convert_text('"오를 가능성". 계수는 감이었습니다.') == '"오를 가능성"<br>계수는 감이었음'

if __name__ == "__main__":
    for f in sys.argv[1:]:
        p = pathlib.Path(f)
        p.write_text(convert_html(p.read_text(encoding="utf-8")), encoding="utf-8")
        print("ok", f)

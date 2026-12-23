"""숨길 · 살피 로컬 서버(127.0.0.1:8000)를 실제로 조작하며 단계마다 캡처하고 타임라인을 남긴다.
결과(<flow>-NN.jpg, <flow>.js)를 public/demo/<프로젝트>/flows/ 에 넣으면 public/demo/player.html#<프로젝트>/<화면> 이 재생한다.
python -I -X utf8 scripts/capture_demo.py <web|app|officer|admin|salpi> <outdir> [로그인 storage_state.json]
"""
import asyncio, json, sys
from pathlib import Path
from playwright.async_api import async_playwright

BASE = "http://127.0.0.1:8000"
FLOW, OUT = sys.argv[1], Path(sys.argv[2])
STATE = sys.argv[3] if len(sys.argv) > 3 else None
MOBILE = FLOW in ("app", "salpi")
W, H = (390, 844) if MOBILE else (1280, 800)
# 데모 화면에 내 캡처 도구 흔적이 남지 않게 스크롤바만 숨긴다
INIT = "addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='::-webkit-scrollbar{display:none}';document.head.appendChild(s)})"


async def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob(f"{FLOW}-*.jpg"):
        old.unlink()
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome")
        ctx = await b.new_context(viewport={"width": W, "height": H}, device_scale_factor=2 if MOBILE else 1,
                                  is_mobile=MOBILE, has_touch=MOBILE, storage_state=STATE,
                                  locale="ko-KR", timezone_id="Asia/Seoul")
        await ctx.add_init_script(INIT)
        pg = await ctx.new_page()
        frames, state = [], {"step": None, "n": 0}

        async def shot(hold=2600, tap=None):
            state["n"] += 1
            name = f"{FLOW}-{state['n']:02d}.jpg"
            await pg.screenshot(path=str(OUT / name), type="jpeg", quality=82)
            frames.append({"img": name, "hold": hold, "tap": tap, "step": state["step"]})

        def step(n, text):
            state["step"] = [n, text]

        async def click(sel, wait=2500, hold=700):
            loc = pg.locator(sel).first
            await loc.scroll_into_view_if_needed()
            box = await loc.bounding_box()
            tap = [round(box["x"] + box["width"] / 2), round(box["y"] + box["height"] / 2)]
            await shot(hold, tap)            # 누르기 직전 화면 + 누를 자리
            # 폰 화면은 위에 덮인 안내 카드가 좌표 클릭을 가로채서 요소에 직접 클릭을 보낸다
            await (loc.evaluate("e => e.click()") if MOBILE else loc.click())
            await pg.wait_for_timeout(wait)

        async def go(path, wait=6000):
            await pg.goto(BASE + path, wait_until="networkidle", timeout=60000)
            await pg.wait_for_timeout(wait)

        async def scroll(dy, wait=1500):
            await pg.mouse.move(W / 2, H / 2)
            await pg.mouse.wheel(0, dy)
            await pg.wait_for_timeout(wait)

        if FLOW in ("web", "app"):
            await go("/", 9000)
            step(1, "우리 동네 악취 예보 · 생활 안내")
            await shot(3600)
            if MOBILE:
                await scroll(430)
                await shot(3000)
            step(2, "앞으로 시간별 냄새 흐름 재생")
            await click("#play", 1300)
            for _ in range(5):              # 재생 중인 지도를 여러 장으로
                await shot(1300)
                await pg.wait_for_timeout(1300)
            if MOBILE:
                await scroll(-430)
            step(3, "색 단계 · 법 기준 OU")
            await click("#lgBtn", 1500)
            await shot(3200)
            await pg.locator("#lgBtn").first.evaluate("e => e.click()")
            await pg.wait_for_timeout(600)
            step(4, "지도에서 냄새 난 곳 제보")
            await click("a:visible:has-text(\"악취 제보\")", 6000)
            await shot(3600)
            step(5, "22개 동 단계 비교")
            await click("a:visible:has-text(\"동네별 비교\")", 5500)
            await shot(3000)
            await scroll(520)
            await shot(3000)
            step(6, "지난 예보 · 실제 센서와 채점")
            await click("a:visible:has-text(\"지난 예보\")", 6000)
            await shot(3000)
            await scroll(520)
            await shot(3400)
        elif FLOW == "officer":
            await go("/screens/public.html", 10000)
            step(1, "실시간 악취 현황 · 동별 단계")
            await shot(3800)
            await scroll(520)
            await shot(3000)
            step(2, "배출 변경 시뮬레이션 · 전후 비교")
            await go("/screens/public-sim.html", 10000)
            await shot(4200)
            step(3, "악취 현황 리포트 · AI 종합 의견")
            await go("/screens/public.html?view=weekly", 8000)
            await shot(4200)
        elif FLOW == "salpi":
            await go("/", 9000)
            step(1, "시세 대시보드 · 다음 주 예측")
            await shot(3600)
            await click("#nextSlide", 2200)
            await shot(3000)
            step(2, "살피 예측률 · 최근 1년 성적 공개")
            await click("button:visible:has-text('살피 예측률')", 4500)
            await shot(3400)
            await scroll(600)
            await shot(3000)
            step(3, "가격 비교 · 참가격 · 전통시장 최저가")
            await click("button:visible:has-text('가격 비교')", 4500)
            await shot(3400)
            await scroll(600)
            await shot(3000)
            step(4, "살피 챗봇 · 근거 숫자와 함께 답")
            await click("button:visible:has-text('살피 챗봇')", 3500)
            await shot(3000)
            await click("button:visible:has-text('다음 주에 오를 야채 알려줘')", 16000)
            await shot(5200)
        elif FLOW == "admin":
            await go("/screens/admin.html", 7000)
            step(1, "AI가 판단하지 못한 제보 목록")
            await shot(3600)
            step(2, "제보 상세 · AI 판단 · 처리 단계")
            await click("tbody tr", 6000)
            await shot(4000)
            step(3, "리포트 이용 현황")
            await go("/screens/admin-usage.html", 6000)
            await shot(3600)
            step(4, "구청 계정 · 서비스 상태")
            await go("/screens/admin-service.html", 6000)
            await shot(3600)

        tl = json.dumps({"w": W, "h": H, "frames": frames}, ensure_ascii=False)
        (OUT / f"{FLOW}.js").write_text(f"window.FLOW = {tl};\n", encoding="utf-8")
        print(FLOW, len(frames), "frames")
        await b.close()

asyncio.run(main())

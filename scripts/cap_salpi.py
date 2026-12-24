# 살피 보드 캡처: 공개 화면은 로컬 실제 서버(8000), 로그인 화면은 같은 최신 화면 코드의 라이브 데모(8811)
import sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright

OUT = Path(r"C:\Users\admin\Desktop\포폴\portfolio\public\demo\salpi\board\shots"); OUT.mkdir(parents=True, exist_ok=True)
REAL = "http://localhost:8000"
DEMO = "http://127.0.0.1:8811/public/demo/salpi/live/"
only = set(sys.argv[1:])
done = []

def shot(pg, name, full=False):
    pg.screenshot(path=str(OUT / f"{name}.jpg"), type="jpeg", quality=82, full_page=full)
    done.append(name); print("shot", name, flush=True)

def top(pg, sel, off=90):
    pg.evaluate("([s,o]) => { const e=document.querySelector(s); scrollTo(0, scrollY + e.getBoundingClientRect().top - o); }", [sel, off])
    time.sleep(0.9)

def center(pg, sel):
    pg.evaluate("s => document.querySelector(s).scrollIntoView({block:'center'})", sel); time.sleep(0.9)

def nohover(pg): pg.mouse.move(2, 600)

with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome")
    web = b.new_context(viewport={"width": 1440, "height": 900}, locale="ko-KR")
    pg = web.new_page()

    if not only or "pub" in only:
        pg.goto(REAL + "/"); pg.wait_for_selector("#slider .slide:not(.loading-card)", timeout=90000); time.sleep(3)
        shot(pg, "home")
        pg.click("#pauseSlide") if pg.is_visible("#pauseSlide") else None
        pg.click("#nextSlide"); time.sleep(1.5); nohover(pg); shot(pg, "dash")
        pg.goto(REAL + "/?item=%EB%B0%B0%EC%B6%94"); pg.wait_for_selector("#itemDash canvas", timeout=90000); time.sleep(3)
        shot(pg, "item-full", full=True)

    if not only or "store" in only:
        pg.goto(DEMO + "?page=store#kiosk"); pg.wait_for_selector("#menuForecast .dm-card", timeout=30000); time.sleep(2.5)
        nohover(pg); shot(pg, "store-full", full=True)
        top(pg, "#costs"); shot(pg, "cost-before")
        top(pg, "#receipt"); pg.click("#receipt .demo-fold summary"); time.sleep(1); top(pg, "#receipt"); nohover(pg); shot(pg, "r-start")
        pg.click('#demoReceipts button[data-f="receipt_1102_handwritten"]'); time.sleep(0.9); shot(pg, "r-reading")
        pg.wait_for_selector("#receiptResult .receipt-edit", timeout=20000); time.sleep(1)
        top(pg, "#receiptResult"); shot(pg, "r-result-top")
        q = pg.locator("#receiptResult tr.rc-unclear .rc-qty").first
        q.fill("3"); q.dispatch_event("input"); q.dispatch_event("change"); time.sleep(0.8); shot(pg, "r-edited")
        center(pg, "#receiptResult .rc-save"); nohover(pg); shot(pg, "r-result-bottom")
        pg.click("#receiptResult .rc-save"); pg.wait_for_selector("#receiptResult .ok", timeout=20000); time.sleep(1.5); shot(pg, "r-saved")
        try: pg.wait_for_selector(".praise-pop .praise-x", timeout=6000); pg.click(".praise-pop .praise-x"); pg.wait_for_selector(".praise-pop", state="detached", timeout=5000)
        except Exception as e: print("praise", e)
        time.sleep(0.6)
        top(pg, "#costs"); center(pg, "#costCard .cost-change"); shot(pg, "cost-after")
        top(pg, "#receipt"); pg.click(".rc-open"); pg.wait_for_selector(".receipt-view", timeout=10000)
        try: pg.wait_for_selector(".praise-pop .praise-x", timeout=4000); pg.click(".praise-pop .praise-x"); pg.wait_for_selector(".praise-pop", state="detached", timeout=5000)
        except Exception as e: print("praise2", e)
        time.sleep(0.8); nohover(pg); shot(pg, "r-modal")
        pg.keyboard.press("Escape"); time.sleep(0.5)

    if not only or "chat" in only:
        pg.goto(DEMO + "?page=store#kiosk"); pg.wait_for_selector("#menuForecast .dm-card", timeout=30000); time.sleep(1.5)
        pg.goto(DEMO + "#kiosk"); pg.wait_for_selector("#slider .slide:not(.loading-card)", timeout=30000); time.sleep(1.5)
        pg.click("#fabMain"); time.sleep(1.2)
        for i, (qtext, done_re) in enumerate([("내일 김치찌개 얼마나 팔릴까?", "그릇"), ("비빔밥 5,000원에 팔면 남아?", "고정비는 빼고")]):
            pg.fill("#chatText", qtext); time.sleep(0.4); shot(pg, f"c{i}-typed")
            pg.evaluate("document.querySelector('#chatForm').requestSubmit()"); time.sleep(0.9); shot(pg, f"c{i}-wait")
            pg.wait_for_function("t => document.querySelector('#chatBody').textContent.includes(t)", arg=done_re, timeout=30000)
            time.sleep(4.5); shot(pg, f"c{i}-answer")

    if not only or "app" in only:
        app = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True, locale="ko-KR")
        ap = app.new_page()
        ap.goto(REAL + "/"); ap.wait_for_selector("#appNav", timeout=90000); ap.wait_for_selector("#slider .slide:not(.loading-card)", timeout=90000); time.sleep(3)
        shot(ap, "a01")
        ap.click("#nextSlide"); time.sleep(1.5); shot(ap, "a03")
        ap.click('#appNav button[data-tab="score"]'); ap.wait_for_selector("#scoreCard .score-num", timeout=60000); time.sleep(2); shot(ap, "a05")
        ap.click('#appNav button[data-tab="buy"]'); time.sleep(3)
        top(ap, "#mart", 76); time.sleep(1.5); shot(ap, "a09")
        # 챗봇은 로그인 기능이라 라이브 데모 폰 화면(같은 화면 코드)에서
        ap.goto(DEMO + "#appin+kiosk"); ap.wait_for_selector("#appNav", timeout=30000); time.sleep(2)
        # 전통시장 최저가: 실제 DB 글은 팀원 시험 글이라 데모 점포로
        ap.click('#appNav button[data-tab="buy"]'); ap.wait_for_selector("#dealsCard .deal", timeout=30000); time.sleep(2); shot(ap, "a08")
        ap.click('#appNav button[data-tab="chat"]'); time.sleep(1.5); shot(ap, "a11")
        ap.fill("#chatText", "내일 김치찌개 얼마나 팔릴까?"); ap.evaluate("document.querySelector('#chatForm').requestSubmit()")
        ap.wait_for_function("() => document.querySelector('#chatBody').textContent.includes('그릇')", timeout=30000); time.sleep(4.5); shot(ap, "a13")
    b.close()
print("done", len(done), done)

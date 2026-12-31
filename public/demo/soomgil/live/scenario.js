// 숨길 시연 시나리오: demo.html 안의 iframe 에 뜬 진짜 화면을 가짜 커서로 누르고, 쓰고, 넘긴다.
// 화면 요소는 진짜 DOM 을 찾아 그 자리로 커서를 옮긴 뒤 누른다(좌표를 외워 두지 않는다). 단계 이름은 flows/*.js 와 같다.
(() => {
  "use strict";
  const tokens = location.hash.slice(1).split("+").filter(Boolean);
  const ROLE = ["web", "officer", "admin", "app"].find(t => tokens.includes(t)) || "web";
  const has = t => tokens.includes(t);
  addEventListener("hashchange", () => location.reload());
  const APP = ROLE === "app", KIOSK = has("kiosk");
  const SW = APP ? 360 : 1280, SH = APP ? 780 : 800;

  // ── 틀 ──
  const html = document.documentElement;
  html.classList.toggle("app", APP);
  html.style.width = document.body.style.width = (APP ? 440 : 1280) + "px";
  html.style.height = document.body.style.height = (APP ? 880 : 800) + "px";
  const stage = document.createElement("div");
  stage.className = "stage"; stage.style.width = SW + "px"; stage.style.height = SH + "px";
  if (APP) { const ph = document.createElement("div"); ph.className = "phone"; ph.appendChild(stage); document.body.appendChild(ph); }
  else document.body.appendChild(stage);
  stage.innerHTML = `<iframe id="frame" title="숨길 실제 화면"></iframe>
    <div class="veil">숨길을 여는 중…</div>
    <div class="tap"></div>
    <div class="cursor"><svg width="26" height="26" viewBox="0 0 26 26"><path d="M4 2l17 11-7.6 1.4L17.6 23l-3.4 1.6-4.2-8.4L4 21z" fill="#fff" stroke="#101522" stroke-width="1.6" stroke-linejoin="round"/></svg></div>
    <div class="step"></div>
    <button class="resume" type="button">▶ 이어서 보기</button>`;
  const frame = stage.querySelector("#frame"), veil = stage.querySelector(".veil"), tapEl = stage.querySelector(".tap"),
    cur = stage.querySelector(".cursor"), stepEl = stage.querySelector(".step"), resumeBtn = stage.querySelector(".resume");

  // ── 화면마다: 직접 누르면 멈추기 · 시연에 필요 없는 링크 숨기기 ──
  const KIOSK_CSS = `
    #logout, a[href="admin-login.html"], .top .right, a[target="_blank"], .skip { display: none !important; }
    html { scrollbar-width: none; } ::-webkit-scrollbar { display: none; }`;
  function hook(win) {
    let doc;
    try { doc = win.document; } catch { return; }
    if (!doc || doc.__sgHooked) return;
    doc.__sgHooked = true;
    ["pointerdown", "keydown", "wheel"].forEach(t => doc.addEventListener(t, e => { if (e.isTrusted && playing) pause(); }, true));
    if (KIOSK) {
      const st = doc.createElement("style"); st.textContent = KIOSK_CSS; (doc.head || doc.documentElement).appendChild(st);
      doc.addEventListener("click", e => { const a = e.target.closest && e.target.closest("a[target=_blank]"); if (a) e.preventDefault(); }, true);
    }
    // 안에 든 지도 iframe 에도 단다
    const sub = () => doc.querySelectorAll("iframe").forEach(f => { f.addEventListener("load", () => hook(f.contentWindow)); hook(f.contentWindow); });
    sub(); new MutationObserver(sub).observe(doc.documentElement, { childList: true, subtree: true });
  }
  let loadWaiters = [];
  frame.addEventListener("load", () => { hook(frame.contentWindow); loadWaiters.splice(0).forEach(f => f()); });

  // ── 재생 제어 ──
  let playing = false, paused = false, gen = 0, stepIdx = 0;
  class Stop extends Error {}
  const opt = p => p.catch(e => { if (e instanceof Stop) throw e; });  // 없어도 되는 동작: 실패는 넘기고 멈춤은 그대로
  function pause() {
    if (!playing) return;
    paused = true; html.classList.add("paused");
    window.parent !== window && window.parent.postMessage({ type: "demo-phase", text: "직접 조작 중" }, "*");
  }
  resumeBtn.onclick = () => { paused = false; html.classList.remove("paused"); run(stepIdx); };
  const alive = g => { if (g !== gen) throw new Stop(); };
  async function sleep(ms, g = gen) {
    const end = performance.now() + ms;
    while (performance.now() < end) { alive(g); if (paused) throw new Stop(); await new Promise(r => setTimeout(r, 50)); }
    alive(g);
  }
  const D = () => frame.contentDocument, W = () => frame.contentWindow;
  const $ = (sel, root) => (typeof sel === "string" ? (root || D()).querySelector(sel) : typeof sel === "function" ? sel() : sel);
  const visible = el => el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden";
  async function waitFor(fn, ms = 25000) {
    const end = performance.now() + ms;
    for (;;) {
      let v = null;
      try { v = typeof fn === "string" ? ($(fn) && visible($(fn)) ? $(fn) : null) : fn(); } catch { }
      if (v) return v;
      if (performance.now() > end) throw new Error("기다리다 멈춤: " + fn);
      await sleep(120);
    }
  }
  async function go(page) {
    const loaded = new Promise(r => loadWaiters.push(r));
    frame.src = page;
    await Promise.race([loaded, sleep(30000)]);
    veil.classList.add("off");
    await sleep(200);
  }
  // 다른 화면으로 넘어가는 링크를 누른 뒤 새 화면이 뜰 때까지
  async function clickNav(sel) {
    const loaded = new Promise(r => loadWaiters.push(r));
    await click(sel);
    await Promise.race([loaded, sleep(30000)]);
    await sleep(200);
  }
  // 요소의 자리(틀 좌표). 지도처럼 안쪽 iframe 에 든 요소도 바깥까지 더해 준다
  function rectOf(el) {
    const r = el.getBoundingClientRect();
    let x = r.left, y = r.top, w = el.ownerDocument.defaultView;
    while (w && w !== W() && w.frameElement) { const f = w.frameElement.getBoundingClientRect(); x += f.left; y += f.top; w = w.parent; }
    return { x, y, w: r.width, h: r.height };
  }
  let cx = SW * 0.62, cy = SH * 0.55;
  function place(x, y) { cx = x; cy = y; cur.style.transform = `translate(${x}px, ${y}px)`; }
  place(cx, cy);
  async function moveTo(x, y, ms = 650) {
    cur.classList.add("on");
    const x0 = cx, y0 = cy, t0 = performance.now(), g = gen;
    for (;;) {
      alive(g); if (paused) throw new Stop();
      const k = Math.min(1, (performance.now() - t0) / ms), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      place(x0 + (x - x0) * e, y0 + (y - y0) * e);
      if (k >= 1) break;
      await new Promise(r => requestAnimationFrame(r));
    }
  }
  async function reveal(el) {
    const r = rectOf(el), limit = APP ? SH - 70 : SH;  // 앱은 아래 탭 막대를 피한다
    if (r.y < 0 || r.y + Math.min(r.h, 80) > limit) { el.scrollIntoView({ block: "center", behavior: "smooth" }); await sleep(700); }
  }
  async function point(sel, ox = .5, oy = .5) {
    const el = await waitFor(() => { const e = $(sel); return e && visible(e) ? e : null; });
    await reveal(el);
    const r = rectOf(el);
    await moveTo(r.x + r.w * ox, r.y + r.h * oy);
    return el;
  }
  function tap() { tapEl.style.left = cx + "px"; tapEl.style.top = cy + "px"; tapEl.classList.remove("go"); void tapEl.offsetWidth; tapEl.classList.add("go"); }
  async function click(sel, ox, oy) {
    const el = await point(sel, ox, oy);
    tap(); await sleep(180);
    el.click();
    await sleep(350);
    return el;
  }
  // 3D 지도처럼 포인터를 직접 보는 곳: 그 자리에 pointerdown/up 을 보낸다
  async function pointerTap(sel, ox, oy) {
    const el = await point(sel, ox, oy);
    const r = el.getBoundingClientRect(), x = r.left + r.width * ox, y = r.top + r.height * oy, PE = el.ownerDocument.defaultView.PointerEvent;
    tap(); await sleep(150);
    for (const t of ["pointerdown", "pointerup"]) el.dispatchEvent(new PE(t, { bubbles: true, clientX: x, clientY: y, pointerId: 1, isPrimary: true, button: 0 }));
    await sleep(350);
  }
  async function type(sel, text) {
    const el = await click(sel);
    el.focus();
    for (const ch of text) { el.value += ch; el.dispatchEvent(new Event("input", { bubbles: true })); await sleep(70 + Math.random() * 60); }
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }
  // 범위 막대를 끌듯이 값을 바꾼다
  async function slide(sel, to, ms = 1200) {
    const el = await point(sel);
    const from = +el.value, min = +el.min || 0, max = +el.max || 100, r = rectOf(el), n = 12;
    const at = v => r.x + 8 + (r.w - 16) * (v - min) / (max - min);
    await moveTo(at(from), r.y + r.h / 2, 400); tap();
    for (let i = 1; i <= n; i++) {
      const v = Math.round(from + (to - from) * i / n);
      el.value = v; el.dispatchEvent(new Event("input", { bubbles: true }));
      await moveTo(at(v), r.y + r.h / 2, ms / n);
    }
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }
  async function scrollBy(dy, sel) {
    const box = sel ? $(sel) : D().scrollingElement;
    box.scrollBy({ top: dy, behavior: "smooth" }); await sleep(800);
  }
  let lastStep = "";
  function caption(n, text) {
    const label = n + "|" + text;
    if (label === lastStep) return;
    lastStep = label; stepEl.classList.add("hide");
    setTimeout(() => { stepEl.innerHTML = `<i>${n}</i><span>${text}</span>`; stepEl.classList.remove("hide"); }, 220);
    window.parent !== window && window.parent.postMessage({ type: "demo-phase", text }, "*");
  }
  const S = { $, D, W, reveal, go, clickNav, click, point, pointerTap, type, slide, scrollBy, sleep, waitFor, moveTo, caption, visible };

  // ── 시나리오 ──
  // 고르기 칸: 커서로 누른 뒤 값을 바꾼다
  async function choose(sel, value) {
    const el = await click(sel);
    el.value = typeof value === "function" ? value() : value; el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
    await sleep(500);
  }
  const mapReady = () => { const b = $("#boot"); return $("#play") && $(".cur") && (!b || !visible(b) || +getComputedStyle(b).opacity < .1); };
  const canvas = () => D().querySelector("#stage canvas, canvas");
  const RESIDENT = [
    { n: 1, t: "3D 지도에서 동을 누르면 킁이가 나와 설명", run: async () => {
      await go("index.html");
      await waitFor(mapReady, 40000); await sleep(3200);  // 처음 날아 들어가기가 끝날 때까지
      await pointerTap(canvas, .5, APP ? .5 : .58);
      await sleep(7000);  // 킁이가 그 동 위에 나와 냄새가 오는 쪽을 말하고 들어갈 때까지
    } },
    { n: 2, t: "3D 지도 전체 보기", run: async () => {
      await click("#homeView"); await sleep(4200);
      await click("#homeView"); await sleep(1500);
    } },
    { n: 3, t: "냄새 난 자리를 지도에서 골라 악취 제보", run: async () => {
      await clickNav("#tabReport, a[data-view=report]");
      await waitFor("#rp [data-k]");
      const mapDoc = () => { const f = $("#map"); return f && f.contentDocument; };
      await waitFor(() => { const d = mapDoc(); const b = d && d.querySelector("#boot"); return d && d.querySelector("canvas") && (!b || !visible(b)); }, 40000);
      await sleep(1500);
      await pointerTap(() => mapDoc().querySelector("canvas"), .56, .55); await sleep(1400);
      await click('#rp [data-t="0"]');
      await click('#rp [data-k="화학약품 냄새"]');
      await click('#rp [data-p="4"]'); await sleep(800);
      await click('#rp [data-r="submit"]');
      await waitFor(".rpask-go"); await sleep(1200);
      await click(".rpask-go");
    } },
    { n: 4, t: "제보가 지도에 반영되고 킁이가 튀어나옴", run: async () => {
      await sleep(1200);
      const m = $("#map"); if (m) await reveal(m);
      await sleep(5000);  // 킁이가 튀어나와 후~ 불며 냄새 색이 퍼질 때까지
    } },
  ];
  const OFFICER = [
    { n: 1, t: "배출 변경 시뮬레이션 · 전후 비교", run: async () => {
      await go("public-sim.html");
      await waitFor("#saveBtn"); await sleep(2800);
      await click("button[data-v='315']"); await sleep(1400);
      await click("button[data-v='1']"); await sleep(1600);
      await slide("input[type=range][data-j='0']", 20); await sleep(1400);
      await opt(point("#map_after", .5, .4)); await sleep(2800);
    } },
    { n: 2, t: "리포트 작성 · 일주일(12/17~12/23) · 서구", run: async () => {
      await click('.tabnav a[aria-label="리포트"]'); await sleep(700);
      await clickNav('#rsubnav a[href*="rsub=make"]');
      await waitFor("[data-act='make']"); await sleep(1200);  // 달력이 다 그려지기 전에 누르면 시작일이 빠짐
      for (let i = 0; i < 2; i++) {  // 달력은 누를 때마다 시작일 · 종료일을 번갈아 받음: 안 잡혔으면 한 번 더
        await click("[data-day='2026-12-17']"); await sleep(600);
        await click("[data-day='2026-12-23']"); await sleep(900);
        if ($("[data-day='2026-12-20']")?.getAttribute("aria-pressed") === "true") break;
      }
      await click("[data-rgu='서구']"); await sleep(1000);
      await type("#rTitle", "서구 주간 악취 현황"); await sleep(700);
      await click("[data-act='make']");
    } },
    { n: 3, t: "완성된 일주일 리포트 확인", run: async () => {
      await waitFor("#doc .sec", 60000);  // 집계 · 글 작성이 끝나 리포트가 뜰 때까지
      // 리포트 글이 한 줄씩 써지는 동안 쓰는 줄을 따라 내려간다
      for (let t = 0; t < 40 && ($("#doc li.typing") || $("#doc .sec.pend")); t++) {
        const li = $("#doc li.typing"); if (li) await reveal(li);
        await sleep(700);
      }
      await sleep(1800);
      await scrollBy(450); await sleep(2600);
      await opt(reveal($("#doc"))); $("#doc") && $("#doc").scrollIntoView({ block: "start", behavior: "smooth" }); await sleep(2200);  // 리포트 맨 위(제목 · 기간)로 돌아와 마침
    } },
  ];
  const ADMIN = [
    { n: 1, t: "AI가 알아서 반영한 제보 · 판단 근거", run: async () => {
      sessionStorage.removeItem("sg-demo-admin");
      await go("admin.html");
      await waitFor("tr.pick"); await sleep(1600);
      await click("[data-rf='applied']"); await sleep(1400);
      await clickNav("tr.pick[data-go='9001']");
      await sleep(2200); await scrollBy(300); await sleep(2400);
    } },
    { n: 2, t: "AI가 보류한 제보를 관리자가 직접 반영", run: async () => {
      await go("admin.html"); await waitFor("tr.pick"); await sleep(900);
      await click("[data-rf='held']"); await sleep(1400);
      await clickNav("tr.pick[data-go='9004']");
      await sleep(1800);
      await point(".act, [data-do='apply']"); await sleep(1200);
      await click("[data-do='apply']"); await sleep(2400);
    } },
    { n: 3, t: "근거가 맞지 않는 제보 거절", run: async () => {
      await go("admin.html"); await waitFor("tr.pick"); await sleep(900);
      await click("[data-rf='held']"); await sleep(1400);
      await clickNav("tr.pick[data-go='9007']");
      await sleep(1600);
      await click("[data-tab='dismiss']"); await sleep(900);
      await choose("#reason", () => [...$("#reason").options].find(o => o.value).value);
      await click("[data-do='dismiss']"); await sleep(2400);
    } },
    { n: 4, t: "처리 결과가 목록에 반영됨", run: async () => {
      await go("admin.html"); await waitFor("tr.pick"); await sleep(1500);
      await click("[data-rf='dismissed']"); await sleep(1800);
      await click("[data-rf='applied']"); await sleep(2200);
    } },
  ];
  const STEPS = { web: RESIDENT, app: RESIDENT, officer: OFFICER, admin: ADMIN }[ROLE];
  const HOME = { officer: "public.html", admin: "admin.html" }[ROLE] || "index.html";

  async function run(from = 0) {
    const g = ++gen; playing = true;
    try {
      if (from > 0 && !frame.getAttribute("src")) await go(HOME);  // 중간 단계부터 볼 때 첫 화면을 먼저 연다
      for (stepIdx = from; stepIdx < STEPS.length; stepIdx++) {
        const s = STEPS[stepIdx];
        caption(s.n, s.t);
        try { await s.run(S); }
        catch (e) { if (e instanceof Stop) throw e; console.warn("시연 단계 건너뜀:", s.t, e && e.message); }
      }
      await sleep(1500, g);
      // 처음부터: 시계·가짜 자료를 새로
      sessionStorage.removeItem("sg-demo-clock"); sessionStorage.removeItem("sg-demo-admin");
      veil.classList.remove("off"); cur.classList.remove("on"); await sleep(500, g);
      run(0);
    } catch (e) { if (!(e instanceof Stop)) console.error(e); }
  }

  // +from3: 3단계부터 재생(확인용)
  const start = () => { sessionStorage.removeItem("sg-demo-clock"); sessionStorage.removeItem("sg-demo-admin"); if (has("autoplay")) run(Math.max(0, (+(tokens.find(t => /^from\d$/.test(t)) || "from1").slice(4)) - 1)); else { go(HOME).then(() => veil.classList.add("off")); } };
  if (has("sync") && window.parent !== window) {
    window.addEventListener("message", e => { if (e.data && e.data.type === "demo-start" && !playing) start(); });
    window.parent.postMessage({ type: "demo-ready" }, "*");
  } else start();
})();

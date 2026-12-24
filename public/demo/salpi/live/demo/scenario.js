/* ============================================================
   살피 데모 — 자동 시연 (#autoplay)
   실제 화면의 진짜 버튼 · 입력칸을 찾아 보이는 커서로 눌러 가며 진행한다 (캡처 이어 붙이기 아님).
   - 장면(scene)마다 한 페이지. 페이지를 옮기는 장면은 다음 장면 번호를 window.name 에 적고 이동 → 새 페이지에서 이어서
   - 보는 사람이 직접 누르거나 키를 치면 멈춤 (아래 캡션을 누르면 그 장면 처음부터 다시)
   - 끝나면 처음 화면으로 돌아가 다시 (가게 자료도 처음 상태)
   ============================================================ */
(function () {
  "use strict";
  var demo = window.SALPI_DEMO;
  if (!demo || demo.stop) return;
  var st = demo.state, flags = st.flags, APP = !!flags.appin;
  var $ = function (s) { return document.querySelector(s); };

  // 키오스크: 스크롤 막대 숨김 (제품 화면만 보이게)
  if (flags.kiosk) {
    var ks = document.createElement("style");
    ks.textContent = "html.demo-kiosk{scrollbar-width:none}html.demo-kiosk::-webkit-scrollbar,html.demo-kiosk body::-webkit-scrollbar{display:none}";
    document.head.appendChild(ks);
  }
  if (!flags.autoplay) return;

  // ---------------------------------------------------------------
  // 커서 · 단계 캡션 (player.html 의 .step 과 같은 모양)
  // ---------------------------------------------------------------
  var css = document.createElement("style");
  css.textContent = [
    "#demoCursor{position:fixed;left:0;top:0;z-index:2147483646;pointer-events:none;transition:transform .7s cubic-bezier(.45,0,.2,1),opacity .3s;will-change:transform}",
    "#demoCursor svg{display:block;width:22px;height:22px;filter:drop-shadow(0 1px 2px rgba(0,0,0,.35))}",
    "html.demo-app #demoCursor svg{display:none}",
    "html.demo-app #demoCursor::before{content:'';position:absolute;left:-17px;top:-17px;width:34px;height:34px;border-radius:50%;background:rgba(16,21,34,.18);border:2px solid rgba(255,255,255,.85);box-shadow:0 1px 4px rgba(0,0,0,.25)}",
    "#demoTap{position:fixed;z-index:2147483645;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:999px;background:rgba(61,125,12,.36);opacity:0;pointer-events:none}",
    "#demoTap.go{animation:demoTap .6s ease-out}",
    "@keyframes demoTap{0%{opacity:1;transform:scale(.35)}100%{opacity:0;transform:scale(1.5)}}",
    "#demoStep{position:fixed;left:16px;bottom:16px;z-index:2147483647;display:flex;align-items:center;gap:8px;max-width:calc(100% - 32px);padding:8px 14px 8px 8px;border-radius:999px;background:rgba(16,21,34,.8);color:#fff;font:800 13px/1.35 Pretendard,-apple-system,'Segoe UI','Noto Sans KR',sans-serif;letter-spacing:-.01em;transition:opacity .3s ease;pointer-events:none}",
    "html.demo-app #demoStep{left:10px;right:10px;bottom:74px;font-size:12px}html.demo-app body.app-chat #demoStep{top:62px;bottom:auto}",
    "#demoStep i{display:grid;place-items:center;flex:none;width:22px;height:22px;border-radius:999px;background:#fff;color:#101522;font-style:normal;font-size:11.5px;font-weight:950}",
    "#demoStep.hide{opacity:0}#demoStep:empty{display:none}",
    "#demoStep.paused{pointer-events:auto;cursor:pointer;background:rgba(61,125,12,.92)}",
  ].join("");
  document.head.appendChild(css);
  var cur = document.createElement("div");
  cur.id = "demoCursor";
  cur.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 2l15 11.5-6.6.9 3.9 7.4-2.9 1.5-3.8-7.5L4 20z" fill="#111" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>';
  var tap = document.createElement("div"); tap.id = "demoTap";
  var stepEl = document.createElement("div"); stepEl.id = "demoStep";
  var mount = function () { document.body.append(cur, tap, stepEl); };
  var pos = st.cursor || [innerWidth * 0.62, innerHeight * 0.55];
  var place = function (x, y) { pos = [x, y]; st.cursor = pos; cur.style.transform = "translate(" + x + "px," + y + "px)"; };

  var lastCap = "";
  function caption(n, text) {
    var key = n + "|" + text;
    if (key === lastCap) return;
    lastCap = key;
    stepEl.classList.add("hide");
    setTimeout(function () { stepEl.innerHTML = "<i>" + n + "</i><span>" + text + "</span>"; stepEl.classList.remove("hide"); }, 220);
  }

  // ---------------------------------------------------------------
  // 멈춤: 보는 사람이 직접 누르거나 키를 치면 (자동 시연이 만든 이벤트는 isTrusted=false 라 해당 없음)
  // ---------------------------------------------------------------
  var Stop = {};
  var live = true;
  function pause() {
    if (!live) return;
    live = false; st.paused = true; demo.save();
    cur.style.opacity = "0";
    stepEl.classList.remove("hide");
    stepEl.classList.add("paused");
    stepEl.innerHTML = "<i>❚❚</i><span>직접 써 보는 중 · 여기를 누르면 자동 시연을 이어서 봐요</span>";
  }
  ["pointerdown", "keydown", "wheel", "touchstart"].forEach(function (t) {
    addEventListener(t, function (e) { if (e.isTrusted && !(e.target && e.target.closest && e.target.closest("#demoStep"))) pause(); }, { capture: true, passive: true });
  });
  stepEl.addEventListener("click", function () {   // 이어 보기: 멈춘 장면을 그 장면 첫 화면에서 다시
    if (live) return;
    st.paused = false; demo.save();
    go(SCENES[st.step].url, st.step);
  });

  var sleep = function (ms) { return new Promise(function (ok, no) { setTimeout(function () { live ? ok() : no(Stop); }, ms); }); };
  var check = function () { if (!live) throw Stop; };
  async function find(sel, timeout) {
    var t0 = Date.now();
    for (;;) {
      check();
      var el = typeof sel === "function" ? sel() : $(sel);
      if (el && el.getClientRects().length) return el;
      if (Date.now() - t0 > (timeout || 12000)) throw new Error("데모: 못 찾음 " + sel);
      await sleep(120);
    }
  }
  function centerOf(el) { var r = el.getBoundingClientRect(); return [r.left + Math.min(r.width / 2, 60 + r.width / 4), r.top + r.height / 2]; }
  var fixedIn = function (el) { for (var e = el; e && e !== document.body; e = e.parentElement) { var p = getComputedStyle(e).position; if (p === "fixed" || p === "sticky") return true; } return false; };
  async function scrollTo(el, block) {
    if (fixedIn(el)) return;
    var r = el.getBoundingClientRect(), H = innerHeight;
    var y = block === "start" ? r.top - (APP ? 80 : 90) : r.top + r.height / 2 - H / 2;
    if (block !== "start" && r.top >= (APP ? 70 : 60) && r.bottom <= H - (APP ? 70 : 10)) return;   // 이미 보이면 그대로 (아래 고정 메뉴 등)
    if (Math.abs(y) < 30) return;
    scrollBy({ top: y, behavior: "smooth" });
    await sleep(900);
  }
  async function point(el) {
    await scrollTo(el);
    var c = centerOf(el);
    place(c[0], c[1]);
    await sleep(750);
  }
  async function click(sel, opts) {
    var el = await find(sel, opts && opts.timeout);
    await point(el);
    tap.style.left = pos[0] + "px"; tap.style.top = pos[1] + "px";
    tap.classList.remove("go"); void tap.offsetWidth; tap.classList.add("go");
    await sleep(160);
    check();
    el.click();
    await sleep(350);
    return el;
  }
  async function type(sel, text, clear) {
    var el = await click(sel);
    el.focus();
    if (clear) { el.select && el.select(); el.value = ""; el.dispatchEvent(new Event("input", { bubbles: true })); await sleep(250); }
    for (var i = 0; i < text.length; i++) {
      check();
      el.value += text[i];
      el.dispatchEvent(new Event("input", { bubbles: true }));
      await sleep(90 + Math.random() * 60);
    }
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return el;
  }
  async function scrollEl(sel, block) { var el = await find(sel); await scrollTo(el, block || "start"); return el; }
  function go(url, step) {
    st.step = step; demo.save();
    location.href = url;
  }
  async function waitText(sel, re, timeout) {
    return find(function () { var el = $(sel); return el && re.test(el.textContent) ? el : null; }, timeout || 15000);
  }

  // ---------------------------------------------------------------
  // 장면
  // ---------------------------------------------------------------
  var WEB = [
    { url: "index.html", run: async function () {
      caption(1, "시세 대시보드 · 다음 주 오를 재료부터");
      await find("#slider .slide:not(.loading-card)");
      await sleep(2200);
      await click("#nextSlide"); await sleep(2400);
      await click("#nextSlide"); await sleep(2200);
      caption(2, "재료 검색 · 다음 주 예측과 그렇게 본 이유");
      await type("#searchInput", "배추");
      await sleep(900);
      var hit = await find('#searchList a.search-hit[href*="item="]');
      st.step = 1; demo.save();
      await click(function () { return hit; });
    } },
    { url: "index.html?item=%EB%B0%B0%EC%B6%94", run: async function () {
      caption(2, "재료 상세 · 다음 주 예측과 그렇게 본 이유");
      await find("#itemDash canvas");
      await sleep(2600);
      await scrollEl("#boardCard"); await sleep(2600);
      await scrollEl("#forecastCard"); await sleep(1500);
      var f = await find(function () { return [].slice.call(document.querySelectorAll("#forecastCard *")).filter(function (e) { return /가격 변동 요인/.test(e.textContent) && e.children.length < 3; })[0]; });
      await scrollTo(f, "start"); await sleep(3400);
      caption(3, "나의 가게 · 내일 판매 예상 · 주문량 · 원가율");
      st.step = 2; demo.save();
      await click("#storeBtn");
    } },
    { url: "index.html?page=store", run: async function () {
      caption(3, "나의 가게 · 내일 판매 예상");
      await find("#menuForecast .dm-card");
      await sleep(1200);
      await scrollEl("#store"); await sleep(1400);
      await click("#menuForecast .dm-card"); await sleep(3000);
      caption(3, "재고 관리 · 오늘 주문할 양 (시세 예측 반영)");
      await click("#orderCard .stock-row"); await sleep(2800);
      caption(3, "메뉴별 원가율 · 기준을 넘으면 낮추는 방법까지");
      await scrollEl("#costs"); await sleep(2000);
      var high = await find("#costCard .cost-card.high");
      await scrollTo(high, "start"); await sleep(3600);

      caption(4, "영수증 사진 올리기 · 손글씨 영수증");
      await scrollEl("#receipt"); await sleep(1000);
      await click("#receipt .demo-fold summary"); await sleep(1100);
      await click('#demoReceipts button[data-f="receipt_1102_handwritten"]');
      caption(4, "AI가 품목 · 양 · 금액을 읽는 중");
      await find("#receiptResult .receipt-edit", 20000);
      caption(5, "읽은 내용 확인 · 흐린 줄은 사장님이 고치기");
      await sleep(1600);
      var row = await find("#receiptResult tr.rc-unclear .rc-qty");
      await sleep(1200);
      await type(function () { return row; }, "3", true);
      await sleep(1200);
      caption(6, "저장 → 원가율 다시 계산");
      await click("#receiptResult .rc-save");
      await find("#receiptResult .ok", 20000);
      await sleep(3200);
      var x = document.querySelector(".praise-pop .praise-x");
      if (x) { await click(function () { return x; }); }
      caption(6, "다시 계산된 원가율 · 바뀐 만큼 표시");
      await scrollEl("#costs"); await sleep(1000);
      var ch = await find("#costCard .cost-change");
      await scrollTo(ch); await sleep(3800);

      caption(7, '챗봇 · "내일 김치찌개 얼마나 팔릴까?"');
      await click("#fabMain"); await sleep(1200);
      await type("#chatText", "내일 김치찌개 얼마나 팔릴까?");
      await sleep(500);
      $("#chatForm").requestSubmit();
      await waitText("#chatBody", /그릇\*?\*?\(|그릇\(/, 20000);
      await sleep(5200);
      caption(8, '챗봇 · "비빔밥 5,000원에 팔면 남아?"');
      await type("#chatText", "비빔밥 5,000원에 팔면 남아?");
      await sleep(500);
      $("#chatForm").requestSubmit();
      await waitText("#chatBody", /고정비는 빼고/, 20000);
      await sleep(6500);
      go("index.html", 0);
    } },
  ];
  // 폰(앱) — flows/app.js 의 단계 이름 그대로. 홈 · 예측률 · 가격 비교 · 챗봇은 한 페이지 안의 화면 전환
  var APPS = [
    { url: "index.html", run: async function () {
      caption(1, "시세 대시보드 · 다음 주 예측");
      await find("#appNav");
      await find("#slider .slide:not(.loading-card)");
      await sleep(2600);
      await click("#nextSlide"); await sleep(2800);
      await click("#nextSlide"); await sleep(2600);
      caption(2, "살피 예측률 · 최근 1년 성적 공개");
      await click('#appNav button[data-tab="score"]');
      await find("#scoreCard .score-num"); await sleep(2600);
      await click('#scoreCard .score-group-head[data-sfold="good"]'); await sleep(3000);
      caption(3, "가격 비교 · 참가격 · 전통시장 최저가");
      await click('#appNav button[data-tab="buy"]');
      await find("#dealsCard .deal"); await sleep(3000);
      await scrollEl("#mart"); await sleep(1500);
      await type("#kcaQ", "두부"); await sleep(3200);
      var found = document.querySelector("#kcaFound");
      if (found && found.getClientRects().length) { await scrollTo(found, "start"); await sleep(3000); }
      caption(4, "살피 챗봇 · 근거 숫자와 함께 답");
      await click('#appNav button[data-tab="chat"]'); await sleep(1500);
      await type("#chatText", "내일 김치찌개 얼마나 팔릴까?");
      await sleep(400);
      $("#chatForm").requestSubmit();
      await waitText("#chatBody", /그릇\(/, 20000);
      await sleep(6000);
      await click('#appNav button[data-tab="home"]'); await sleep(600);
      go("index.html", 0);
    } },
  ];
  var SCENES = APP ? APPS : WEB;

  async function run() {
    mount();
    place(pos[0], pos[1]);
    if (st.paused) { live = true; pause(); return; }
    var i = Math.min(st.step || 0, SCENES.length - 1);
    try { await SCENES[i].run(); }
    catch (e) {
      if (e === Stop) return;
      console.warn(e); (window.__demoErrors || []).push(String(e && e.message || e));   // 화면이 예상과 다르면 처음부터 다시
      setTimeout(function () { if (live) go("index.html", 0); }, 1500);
    }
  }
  function start() {
    if (start.done) return; start.done = true;
    st.started = true; demo.save();
    run();
  }
  var ready = function (fn) { document.readyState === "complete" ? fn() : addEventListener("load", fn); };
  if (flags.sync && !st.started) {
    addEventListener("message", function (e) { if (e.data && e.data.type === "demo-start") ready(start); });
  } else ready(start);
})();

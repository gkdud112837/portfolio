/* ============================================================
   살피 데모 — 가짜 서버 (실제 프런트엔드 app.js 를 그대로 돌리고 /api/* 만 여기서 답한다)
   - 시세 · 예측 · 참가격(공개 자료): fixtures/*.json (12/23 로컬 캐시로 실제 서버 코드가 계산한 값)
   - 가게 자료(메뉴 · 판매 · 영수증 · 재고 · 원가율): 데모용으로 만든 값 (아래 DEMO). 실제 사장님 자료 아님
   - 영수증 읽기(AI) · 챗봇: 미리 만든 답을 잠깐 기다린 뒤 돌려줌 (외부 요청 없음)
   - 주소 해시: #autoplay · #kiosk · #app(폰) · #sync(부모가 demo-start 를 보낼 때 시작). '+' 로 묶음
   - 페이지를 옮겨도(./?page=store) 설정 · 진행 단계는 window.name 에 남김 (같은 페이지에 웹 · 폰 데모가 같이 있어도 섞이지 않게)
   ============================================================ */
(function () {
  "use strict";
  var KEY = "salpiDemo:";
  var st = {};
  try { if (window.name.indexOf(KEY) === 0) st = JSON.parse(window.name.slice(KEY.length)); } catch (e) { st = {}; }
  var toks = location.hash.slice(1).split("+");
  var FLAG_NAMES = ["autoplay", "kiosk", "app", "appin", "sync"];
  if (toks.some(function (t) { return FLAG_NAMES.indexOf(t) >= 0; })) {   // 해시로 새로 시작 → 처음부터
    st = { flags: {}, step: 0, paused: false, db: null };
    FLAG_NAMES.forEach(function (f) { st.flags[f] = toks.indexOf(f) >= 0; });
  }
  st.flags = st.flags || {};
  var save = function () { try { window.name = KEY + JSON.stringify(st); } catch (e) {} };
  save();
  window.SALPI_DEMO = { state: st, save: save };

  // 폰 데모: 바깥(440 x 880 폰 틀)은 phone.html 이 그리고, 안쪽 iframe 에서 같은 페이지를 #appin 으로 엶
  if (st.flags.app && !st.flags.appin) {
    document.documentElement.style.display = "none";
    location.replace("phone.html" + location.hash);
    window.SALPI_DEMO.stop = true;
    return;
  }
  window.__demoErrors = [];   // 시연 점검용: 화면 코드 오류를 모아 둠
  addEventListener("error", function (e) { window.__demoErrors.push(String(e.message)); });
  addEventListener("unhandledrejection", function (e) { window.__demoErrors.push("promise: " + String(e.reason && e.reason.message || e.reason)); });
  var D = document.documentElement;
  if (st.flags.kiosk) D.classList.add("demo-kiosk");
  if (st.flags.appin) D.classList.add("demo-app");

  // 데모 로그인 (가짜 사장님 · 가짜 가게). 만료가 먼 표라 새로 받기(/api/auth/refresh)를 부르지 않음
  var PROFILE = { id: "demo-user", name: "데모 사장님", store_name: "살피 시연 한식당", store_id: "demo-store", provider: "local",
    login_id: "demo", email: "demo@example.com", kind: "restaurant", phone: null, costs: {} };
  try {
    localStorage.setItem("salpi_login", JSON.stringify({ id: "demo", provider: "local", name: PROFILE.name, store: PROFILE.store_name,
      store_id: PROFILE.store_id, profile: PROFILE, access_token: "demo-token", refresh_token: "demo-refresh",
      expires_at: Math.floor(Date.now() / 1000) + 10 * 365 * 86400, at: Date.now() }));
    localStorage.setItem("salpi_theme", "light");
  } catch (e) {}

  // 서비스 워커 · 알림은 데모에서 안 씀
  try { if (navigator.serviceWorker) navigator.serviceWorker.register = function () { return Promise.reject(new Error("demo")); }; } catch (e) {}

  // ---------------------------------------------------------------
  // 날짜 도우미 (브라우저 날짜 기준)
  // ---------------------------------------------------------------
  var pad = function (n) { return String(n).padStart(2, "0"); };
  var ymd = function (d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  var shift = function (s, n) { var d = new Date(s + "T00:00:00"); d.setDate(d.getDate() + n); return ymd(d); };
  var TODAY = ymd(new Date());
  var WD = "일월화수목금토";
  var wd = function (s) { return WD[new Date(s + "T00:00:00").getDay()]; };
  // 시연 영수증 그림에 적힌 날짜(11/2 등)는 올해 것으로 보되, 아직 안 온 날이면 작년
  var imgDay = function (md) { var y = +TODAY.slice(0, 4), s = y + "-" + md; return s > TODAY ? (y - 1) + "-" + md : s; };

  // ---------------------------------------------------------------
  // 데모 가게 (dummy_store 와 같은 메뉴 · 레시피 바탕, 김치볶음밥 대신 비빔밥)
  // ---------------------------------------------------------------
  var ITEMS = [   // id, 이름, 기준 단위, 분류, 영수증 단가(원/기준 단위)
    [1, "배추김치", "kg", "가공", 3860], [2, "돼지고기 앞다리", "kg", "육류", 14300], [3, "두부", "모", "가공", 1170],
    [4, "양파", "kg", "채소", 1430], [5, "대파", "kg", "채소", 2630], [6, "고춧가루", "kg", "양념", 13600],
    [7, "쌀", "kg", "곡류", 3060], [8, "청양고추", "kg", "채소", 8200], [9, "고추장", "kg", "양념", 7130],
    [10, "깐마늘", "kg", "채소", 11100], [11, "된장", "kg", "양념", 7010], [12, "애호박", "kg", "채소", 3400],
    [13, "감자", "kg", "채소", 2720], [14, "계란", "개", "육류", 240], [15, "당근", "kg", "채소", 2300],
    [16, "시금치", "kg", "채소", 6200], [17, "콩나물", "kg", "채소", 2600],
  ].map(function (r) { return { id: r[0], name: r[1], base_unit: r[2], unit: r[2], category: r[3], price: r[4] }; });
  var item = function (id) { return ITEMS.filter(function (i) { return i.id === id; })[0]; };
  var MENUS = [
    { id: 1, name: "김치찌개", price: 9000, base: 95, r: [[1, .15], [2, .04], [3, .25], [4, .0075], [5, .01, .1], [6, .005], [7, .11]] },
    { id: 2, name: "제육볶음", price: 9000, base: 62, r: [[2, .2], [4, .08], [5, .02, .1], [8, .005], [9, .03], [6, .008], [10, .01], [7, .11]] },
    { id: 3, name: "된장찌개", price: 8000, base: 48, r: [[11, .04], [3, .25], [12, .05, .05], [13, .05, .15], [4, .03], [8, .003], [7, .11]] },
    { id: 4, name: "비빔밥", price: 9000, base: 40, r: [[7, .12], [12, .03, .05], [15, .02], [16, .03, .1], [17, .04], [14, 1], [9, .02]] },
    { id: 5, name: "순두부찌개", price: 9000, base: 40, r: [[3, .5], [2, .02], [4, .02], [5, .01, .1], [6, .006], [12, .03, .05], [14, 1], [7, .11]] },
  ];
  var STOCK = { 1: 5.4, 2: 2.5, 3: 6, 4: 15.3, 5: 1.3, 6: 6.2, 7: 143.6, 8: 0.08, 9: 11.2, 10: 3.7, 11: 10.9, 12: 0.65, 13: 4.8, 14: 36, 15: 1.2, 16: 0.4, 17: 0.8 };
  var TARGET = 40;

  // 다음 주 시세 예측(%) — 야채는 시세 대시보드 예측 그대로
  var nextPct = {};
  var fx = {};
  var fixture = function (name) {
    if (!fx[name]) fx[name] = fetch("fixtures/" + name + ".json").then(function (r) { return r.json(); });
    return fx[name];
  };
  var outlookReady = fixture("overview").then(function (o) {
    o.items.forEach(function (r) { if (r.forecast) nextPct[r.item] = r.forecast.expected_change_pct; });
  }).catch(function () {});

  // 가게 자료는 한 페이지 안에서 바뀜 (영수증 저장 → 단가 · 원가율 · 재고). 페이지를 옮기면 처음 상태로 (루프마다 같은 시연)
  var db = { prices: {}, stock: Object.assign({}, STOCK), receipts: null, saved: null };
  ITEMS.forEach(function (i) { db.prices[i.id] = i.price; });

  var NEW_RECEIPT_IMG = "receipts_demo/receipt_1102_handwritten.png";
  var BASE_RECEIPTS = [
    { id: 104, md: "11-04", supplier: "살피마트 (시연용)", img: "receipts_demo/receipt_1104_mart_up.png", source: "ocr",
      lines: [["깐양파15K", 4, 15, 31500], ["대파1KG", 5, 3, 10200], ["두부(국산)1모", 3, 30, 36000]] },
    { id: 103, md: "10-26", supplier: "동네 식자재 도매상", img: "receipts_demo/receipt_1026_mart.png", source: "seed",
      lines: [["깐양파 15kg", 4, 15, 21400], ["돈앞다리 1kg", 2, 15, 214500], ["포기김치 10kg", 1, 10, 38600], ["대파 1kg", 5, 12, 31000]] },
    { id: 102, md: "10-19", supplier: "동네 식자재 도매상", img: "receipts_demo/receipt_1019_photo_tilted.png", source: "seed",
      lines: [["돈앞다리 1kg", 2, 12, 171600], ["국산두부 1모", 3, 60, 70200], ["애호박", 12, 3, 10200], ["감자 10kg", 13, 10, 27200]] },
    { id: 101, md: "10-12", supplier: "동네 식자재 도매상", img: "receipts_demo/receipt_1012_statement.png", source: "seed",
      lines: [["쌀 20kg", 7, 40, 122400], ["재래된장 2kg", 11, 4, 28000], ["태양초고추장 3kg", 9, 6, 42800], ["고춧가루 1kg", 6, 2, 27200], ["계란 1판", 14, 60, 14400]] },
  ];
  var receiptRow = function (p) {
    return { id: p.id, purchased_on: p.date || imgDay(p.md), supplier: p.supplier, total_amount: p.lines.reduce(function (s, l) { return s + l[3]; }, 0),
      source: p.source, image_url: p.img, items: p.lines.length, names: p.lines.map(function (l) { return l[0]; }) };
  };
  var allReceipts = function () { return (db.saved ? [db.saved] : []).concat(BASE_RECEIPTS); };

  // 원가율 (서버 store/receipts.py cost_report 와 같은 모양)
  var perServing = function (m, prices, k) {
    return m.r.reduce(function (s, x) {
      var it = item(x[0]), p = prices[x[0]] * (k && it.category === "채소" ? 1 + (nextPct[it.name] || 0) / 100 : 1);
      return s + x[1] / (1 - (x[2] || 0)) * p;
    }, 0);
  };
  var r1 = function (v) { return Math.round(v * 10) / 10; };
  function costReport(before) {
    var rows = MENUS.map(function (m) {
      var c = Math.round(perServing(m, db.prices)), v = r1(c / m.price * 100), nx = r1(perServing(m, db.prices, true) / m.price * 100);
      return { menu_id: m.id, menu: m.name, price: m.price, cost_per_serving: c, cost_ratio_pct: v, next_ratio_pct: nx, margin: m.price - c,
        items_without_price: 0, verdict: v >= TARGET ? "높아요" : nx >= TARGET ? "다음 주 높아져요" : "괜찮아요", high: v >= TARGET || nx >= TARGET };
    });
    rows.forEach(function (row) {
      if (before) { var b = before.filter(function (x) { return x.menu_id === row.menu_id; })[0]; row.change_pt = b ? r1(row.cost_ratio_pct - b.cost_ratio_pct) : 0; }
      if (!row.high) return;
      var m = MENUS.filter(function (x) { return x.id === row.menu_id; })[0];
      var price = Math.ceil(row.cost_per_serving / (TARGET - 3) * 100 / 500) * 500;   // 기준보다 3%p 아래가 되는 가격 (500원 단위)
      row.price_up = { price: price, new_ratio_pct: r1(row.cost_per_serving / price * 100), new_margin: price - row.cost_per_serving, basis: "지금 원가" };
      var pork = m.r.filter(function (x) { return x[0] === 2; })[0];
      if (pork) {
        var porkCost = pork[1] * db.prices[2], swapPrice = 13510;   // 수입 돼지고기 삼겹살: 대구 소매 평균 (fixtures/meat-seafood)
        var saving = Math.round(pork[1] * (db.prices[2] - swapPrice));
        if (saving > 0) row.swap = { from: "돼지고기 앞다리", to: "수입 돼지고기 삼겹살", share_pct: Math.round(porkCost / row.cost_per_serving * 100),
          saving_per_serving: saving, new_ratio_pct: r1((row.cost_per_serving - saving) / m.price * 100),
          origin_notice: "원산지 표시: 바꾸면 메뉴판 돼지고기 원산지를 수입산으로 고쳐 써야 해요" };
      }
      var best = rows.filter(function (x) { return !x.high; }).sort(function (a, b) { return b.margin - a.margin; })[0];
      if (best) row.push_menu = { menu: best.menu, cost_ratio_pct: best.cost_ratio_pct, margin: best.margin };
    });
    return { target_ratio_pct: TARGET, menus: rows, locked: false };
  }
  var lastCost = null;
  function costs() { var r = costReport(); lastCost = r.menus; return Object.assign(r, { receipts: allReceipts().map(receiptRow) }); }

  // 판매 기록 · 내일 예상 (같은 씨앗의 흔들림이라 매번 같은 숫자)
  var rnd = function (s) { var x = Math.sin(s * 9301 + 49297) * 233280; return x - Math.floor(x); };
  var dayNum = function (s) { return Math.round(new Date(s + "T00:00:00").getTime() / 864e5); };
  var WEEK = { 0: 0, 1: -0.08, 2: -0.03, 3: 0, 4: 0.02, 5: 0.14, 6: 0.18 };
  var qtyOn = function (m, s) {
    var d = new Date(s + "T00:00:00").getDay();
    if (d === 0) return null;   // 일요일 휴무
    return Math.round(m.base * (1 + WEEK[d]) * (0.9 + rnd(dayNum(s) * 7 + m.id) * 0.2));
  };
  function sales(date) {
    date = date || TODAY;
    var isToday = date === TODAY, open = new Date(date + "T00:00:00").getDay() !== 0;
    var menus = MENUS.map(function (m) {
      var q = open ? qtyOn(m, date) : null, part = isToday ? 0.55 : 1, share = m.id === 4 ? 0.35 : 0.3;   // 오늘은 점심까지만
      var tot = q == null ? null : Math.round(q * part);
      return { menu_id: m.id, name: m.name, price: m.price, hall: tot == null ? null : tot - Math.round(tot * share), delivery: tot == null ? null : Math.round(tot * share) };
    });
    var total = menus.reduce(function (s, m) { return s + (m.hall || 0) + (m.delivery || 0); }, 0);
    return { date: date, today: TODAY, entered: open, menus: menus, total: total,
      sales_won: menus.reduce(function (s, m) { return s + ((m.hall || 0) + (m.delivery || 0)) * m.price; }, 0),
      last_sales_date: open ? date : shift(date, -1), open_time: "11:00", close_time: "21:00" };
  }
  var HOLI = { "12-25": "기독탄신일", "01-01": "1월1일", "03-01": "삼일절", "05-05": "어린이날", "06-06": "현충일", "08-15": "광복절", "10-03": "개천절", "10-09": "한글날" };
  function demand() {
    var t = shift(TODAY, 1), twd = wd(t), dow = new Date(t + "T00:00:00").getDay(), hol = HOLI[t.slice(5)];
    var isOpen = dow !== 0;
    var need = {};
    var menus = MENUS.map(function (m) {
      var recent = [];
      for (var k = 1; recent.length < 12 && k < 30; k++) { var s = shift(t, -k), q = qtyOn(m, s); if (q != null) recent.unshift({ date: s, qty: q }); }
      var usual = recent.reduce(function (a, x) { return a + x.qty; }, 0) / recent.length;
      var f = {}; f[twd + "요일"] = WEEK[dow] || 0;
      if (hol) f["공휴일"] = -0.12;
      f["최근 2주 흐름"] = 0.02;
      if (m.id === 1 || m.id === 3 || m.id === 5) f["기온"] = 0.06;   // 추우면 찌개 ↑ (데모 규칙)
      var mult = 1 + Object.keys(f).reduce(function (a, k2) { return a + f[k2]; }, 0);
      var p = isOpen ? Math.round(usual * mult / (1 + (WEEK[dow] || 0)) * (1 + (WEEK[dow] || 0))) : 0;
      var ings = m.r.map(function (x) { var it = item(x[0]); need[x[0]] = (need[x[0]] || 0) + x[1] * p; return { item: it.name, qty: Math.round(x[1] * p * 100) / 100, unit: it.base_unit }; });
      return { menu_id: m.id, menu: m.name, predicted: p, range: [Math.round(p * 0.9), Math.round(p * 1.1)], recent: recent, factors: f, ingredients: ings };
    });
    var items = ITEMS.filter(function (i) { return need[i.id]; }).map(function (i) {
      var n = need[i.id] * 2, on = db.stock[i.id], ord = Math.max(0, n * 1.1 - on), ch = nextPct[i.name] || 0;   // 다음 입고(이틀 뒤)까지
      ord = i.base_unit === "개" || i.base_unit === "모" ? Math.ceil(ord) : Math.round(ord * 10) / 10;
      return { item_id: i.id, item: i.name, unit: i.base_unit, on_hand: on, need_target: Math.round(need[i.id] * 10) / 10, order_qty: ord,
        price_change_pct: ch, decision: ord > 0 ? (ch <= -2 ? "나눠 사기" : "지금 사기") : "기다리기" };
    });
    return { target_date: t, target_weekday: twd, is_holiday: !!hol, is_open: isOpen,
      total_predicted: menus.reduce(function (a, m) { return a + m.predicted; }, 0), last_sales_date: TODAY, sales_days: 312,
      method: "판매 기록으로 배운 모델 (요일 · 공휴일 · 기온 · 최근 흐름) — 데모 가게 자료", menus: menus, items: items };
  }

  // 영수증 읽기(AI) — 손글씨 영수증 그림(11/2) 그대로. 대파 무게는 손글씨가 흐려 8kg 으로 잘못 읽은 척 (노란 줄 → 사장님이 고침)
  function readResult() {
    var day = imgDay("11-02"), min = shift(TODAY, -182);
    if (day < min) day = shift(TODAY, -1);   // shortcut: 그림 날짜가 6개월을 넘으면 어제로 (저장 막힘 방지)
    return { date: day, supplier: "매천시장 살피네 (시연용)", total: 192600, line_sum: 192600, total_matches: true,
      unclear_msg: "손글씨가 흐린 줄이 있어요.",
      items: [
        { raw_name: "양파 1망", item_id: 4, base_unit: "kg", qty_base: 15, amount: 28500, qty: 1 },
        { raw_name: "돼지 앞다리", item_id: 2, base_unit: "kg", qty_base: 12, amount: 153600, qty: 12 },
        { raw_name: "대파", item_id: 5, base_unit: "kg", qty_base: 8, amount: 10500, qty: 8, unclear: true },
      ],
      items_list: ITEMS.map(function (i) { return { id: i.id, name: i.name, base_unit: i.base_unit }; }),
      trial: { locked: false, left: 21, since: shift(TODAY, -9), paid: false, found: 0 } };
  }
  function saveReceipt(body) {
    var before = (lastCost || costReport().menus);
    var lines = (body.items || []).filter(function (x) { return x.raw_name && x.amount; });
    lines.forEach(function (x) {
      if (x.item_id && x.qty_base) { db.prices[x.item_id] = Math.round(x.amount / x.qty_base); db.stock[x.item_id] = Math.round((db.stock[x.item_id] + x.qty_base) * 100) / 100; }
    });
    var date = body.date || TODAY;
    db.saved = { id: 105, date: date, supplier: body.supplier || "판매처 모름", img: NEW_RECEIPT_IMG, source: "ocr",
      lines: lines.map(function (x) { return [x.raw_name, x.item_id, x.qty_base, x.amount]; }) };
    var r = costReport(before);
    lastCost = r.menus;
    return Object.assign(r, { date: date, saved_items: lines.length, purchase_id: 105 });
  }
  var USUAL = { 2: 14300, 4: 1430, 5: 2630 };   // 이 가게 평소 단가 (저장 전 영수증 평균)
  function judge(id) {
    var p = allReceipts().filter(function (x) { return x.id === +id; })[0] || allReceipts()[0];
    var lines = p.lines.map(function (l) {
      var it = item(l[1]), unit = l[2] ? l[3] / l[2] : null, usual = USUAL[l[1]] && p.id === 105 ? USUAL[l[1]] : null;
      var o = { raw_name: l[0], item: it ? it.name : null, amount: l[3], verdict: "비슷해요", why: "평소 값과 비슷해요", saved: 0, extra_paid: 0 };
      if (usual && unit) {
        var diff = Math.round((unit - usual) * l[2]);
        if (diff <= -1000) Object.assign(o, { verdict: "싸게 샀어요", why: "평소 kg당 " + usual.toLocaleString("ko-KR") + "원보다 싸요", saved: -diff });
        else if (diff >= 1000) Object.assign(o, { verdict: "평소보다 비싸요", why: "평소 kg당 " + usual.toLocaleString("ko-KR") + "원보다 비싸요", extra_paid: diff });
      }
      return o;
    });
    return { purchase_id: p.id, lines: lines, summary: { saved: lines.reduce(function (s, x) { return s + x.saved; }, 0), extra_paid: lines.reduce(function (s, x) { return s + x.extra_paid; }, 0) } };
  }
  function receiptDetail(id) {
    var p = allReceipts().filter(function (x) { return x.id === +id; })[0];
    if (!p) return null;
    var row = receiptRow(p);
    return Object.assign(row, { items_list: ITEMS.map(function (i) { return { id: i.id, name: i.name, base_unit: i.base_unit }; }),
      items: p.lines.map(function (l) { var it = item(l[1]); return { raw_name: l[0], item_id: l[1], item: it && it.name, unit: it && it.base_unit, qty_base: l[2], amount: l[3], unit_price: l[2] ? Math.round(l[3] / l[2]) : null }; }) });
  }

  // 예측률: 큰 숫자(최근 1년 80.7% · 67.9%)와 묶음 개수(20 · 14 · 8개)는 실제 화면 캡처와 같게, 품목별 값은 데모용
  function forecastScore() {
    return Promise.all([fixture("overview"), fixture("meat-seafood")]).then(function (a) {
      var names = a[0].items.filter(function (r) { return (r.history || []).length; }).map(function (r) { return [r.item, r.kind]; })
        .concat(a[1].items.map(function (r) { return [r.item, r.group]; }));
      var items = {}, kinds = {};
      names.forEach(function (n, i) {
        var tier = i % 21 < 10 ? 0 : i % 21 < 17 ? 1 : 2;   // 42개 → 20 · 14 · 8
        var rp = [74 + (i * 7) % 20, 55 + (i * 5) % 14, 36 + (i * 3) % 13][tier];
        var ud = Math.max(40, Math.min(85, rp - 8 + (i * 11) % 12)), n2 = 12 + (i * 5) % 9;
        items[n[0]] = { kind: n[1], in_range_pct: rp, range_n: n2, up_down_hit_pct: ud, up_down_n: n2 };
        var k = kinds[n[1]] = kinds[n[1]] || { n: 0, range_n: 0, up_down_n: 0, r: 0, u: 0 };
        k.n += n2; k.range_n += n2; k.up_down_n += n2; k.r += rp * n2; k.u += ud * n2;
      });
      var all = { n: 0, range_n: 0, up_down_n: 0, r: 0, u: 0 };
      Object.keys(kinds).forEach(function (kk) {
        var k = kinds[kk]; all.n += k.n; all.range_n += k.n; all.up_down_n += k.n; all.r += k.r; all.u += k.u;
        Object.assign(k, { in_range_pct: r1(k.r / k.n), up_down_hit_pct: r1(k.u / k.n), range_guess_pct: 52.3, up_down_guess_pct: 55.1 });
      });
      Object.assign(all, { in_range_pct: r1(all.r / all.n), up_down_hit_pct: r1(all.u / all.n), range_guess_pct: 52.3, up_down_guess_pct: 55.1 });
      return { all: all, kinds: kinds, items: items, since: shift(TODAY, -28), until: shift(TODAY, -7),
        test: { "야채": { n: 3000, range_hit_pct: 82.1, range_guess_pct: 61.4, range_half_pct: 9.8, up_down_hit_pct: 69.0, up_down_guess_pct: 54.2 },
                "과일": { n: 2000, range_hit_pct: 78.6, range_guess_pct: 59.0, range_half_pct: 10.4, up_down_hit_pct: 66.3, up_down_guess_pct: 53.1 } },
        test_period: { from: shift(TODAY, -372), to: shift(TODAY, -7) } };
    });
  }

  // 전통시장 최저가: 상인이 올린 값과 참가격 최저가(fixtures/mart) 비교. 점포 · 값은 데모용 (실제 상인 아님)
  var DEALS = [
    { id: 1, market: "살피 데모시장", store: "살피네 채소", location: "1동 3호", district: "중구", kca_item: "양파(껍질 있는 망포장, 1.5kg)", note: "오늘 들어온 햇양파", price: 2500, qty: 1.5, unit: "kg", save_pct: 25, save: 817, category: "채소 · 버섯" },
    { id: 2, market: "살피 데모시장", store: "두부공방", location: "2동 11호", district: "중구", kca_item: "국산콩두부 찌개용(380g)", note: null, price: 2200, qty: 380, unit: "g", save_pct: 20, save: 550, category: "유제품 · 두부" },
    { id: 3, market: "살피 데모시장", store: "살피네 채소", location: "1동 3호", district: "중구", kca_item: "대파(흙대파, 500~800g)", note: null, price: 1800, qty: 1, unit: "단", save_pct: 17, save: 360, category: "채소 · 버섯" },
  ];

  // ---------------------------------------------------------------
  // 챗봇 (서버는 한 줄 JSON 을 흘려보냄: {s} 하는 일 → {t} 글자 조각 → {done, reply})
  // ---------------------------------------------------------------
  var won = function (v) { return Math.round(v).toLocaleString("ko-KR") + "원"; };
  function chatReply(q) {
    var t = q.replace(/\s/g, "");
    if (/김치찌개/.test(t) && /팔릴|판매|몇그릇|준비/.test(t)) {
      var d = demand(), m = d.menus.filter(function (x) { return x.menu === "김치찌개"; })[0];
      var top = Object.keys(m.factors).sort(function (a, b) { return Math.abs(m.factors[b]) - Math.abs(m.factors[a]); })[0];
      var mine = m.ingredients.map(function (g) { return g.item; });
      var low = d.items.filter(function (i) { return i.order_qty > 0 && mine.indexOf(i.item) >= 0; }).slice(0, 4);
      return { steps: ["판매 기록을 살펴보는 중이에요", "내일 날씨와 공휴일을 확인하는 중이에요"],
        reply: "우리 가게 판매 기록 기준, 내일(" + d.target_date.slice(5).replace("-", "/") + " " + d.target_weekday + ") 김치찌개는 **" + m.range[0] + "~" + m.range[1] + "그릇**(" + m.predicted + "그릇 예상) 팔릴 거예요.\n" +
          "가장 큰 이유는 " + top + " 영향(" + (m.factors[top] > 0 ? "+" : "−") + Math.round(Math.abs(m.factors[top]) * 100) + "%)이에요.\n\n" +
          "김치찌개에 들어가는 재료 중 다음 입고 전에 모자란 것:\n" +
          low.map(function (i) { return "- " + i.item + " " + i.order_qty + i.unit + " 주문"; }).join("\n") +
          "\n\n자세한 건 나의 가게 › 재고 관리에서 볼 수 있어요." };
    }
    if (/비빔밥/.test(t)) {
      var mm = MENUS.filter(function (x) { return x.id === 4; })[0], c = Math.round(perServing(mm, db.prices));
      var price = (t.match(/(\d[\d,]*)원/) || [])[1]; price = price ? +price.replace(/,/g, "") : 5000;
      var parts = mm.r.map(function (x) { var it = item(x[0]); return [it.name, x[1] / (1 - (x[2] || 0)) * db.prices[x[0]]]; }).sort(function (a, b) { return b[1] - a[1]; });
      var ratio = r1(c / price * 100);
      return { steps: ["메뉴별 원가를 계산하는 중이에요", "도매 시세와 비교하는 중이에요"],
        reply: "비빔밥을 " + won(price) + "에 팔면 1인분 재료비는 **" + won(c) + "**, 원가율은 **" + ratio + "%**, 남는 돈은 **" + won(price - c) + "**이에요.\n" +
          (ratio >= TARGET ? "원가율 기준 " + TARGET + "%를 넘어서 남는 게 적어요. 지금 판매가 " + won(mm.price) + "이면 원가율 " + r1(c / mm.price * 100) + "%예요.\n" : "원가율 기준 " + TARGET + "% 안이라 괜찮아요.\n") +
          "\n가장 비싼 재료는 **" + parts[0][0] + "(" + won(parts[0][1]) + ")**과 **" + parts[1][0] + "(" + won(parts[1][1]) + ")**이에요.\n" +
          "애호박은 다음 주 도매 시세가 " + Math.abs(nextPct["애호박"] || 0) + "% " + ((nextPct["애호박"] || 0) < 0 ? "내릴" : "오를") + " 것 같아요. 임대료 같은 고정비는 빼고 재료비만 본 계산이에요." };
    }
    return { steps: ["질문을 살펴보는 중이에요"],
      reply: "데모 화면이라 미리 준비한 질문에만 답할 수 있어요.\n\n- 내일 김치찌개 얼마나 팔릴까?\n- 비빔밥 5,000원에 팔면 남아?\n\n실제 서비스에서는 시세 · 판매 기록 · 영수증 단가를 찾아 숫자와 함께 답해요." };
  }
  function chatStream(body) {
    var a = chatReply(String((body && body.message) || "")), enc = new TextEncoder();
    var chunks = [], txt = a.reply;
    for (var i = 0; i < txt.length; i += 3) chunks.push(txt.slice(i, i + 3));
    return new Response(new ReadableStream({
      start: function (ctl) {
        var send = function (o) { ctl.enqueue(enc.encode(JSON.stringify(o) + "\n")); };
        var t = 0;
        a.steps.forEach(function (s) { setTimeout(function () { send({ s: s }); }, t); t += 700; });
        chunks.forEach(function (c) { setTimeout(function () { send({ t: c }); }, t); t += 22; });
        setTimeout(function () { send({ done: true, reply: txt }); ctl.close(); }, t + 50);
      },
    }), { status: 200, headers: { "Content-Type": "application/x-ndjson" } });
  }

  // ---------------------------------------------------------------
  // 주소 → 답
  // ---------------------------------------------------------------
  var json = function (v, status) { return new Response(JSON.stringify(v), { status: status || 200, headers: { "Content-Type": "application/json" } }); };
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  function route(path, q, method, body) {
    var m;
    if (path === "/api/overview") return fixture("overview");
    if (path === "/api/meat-seafood") return fixture("meat-seafood");
    if (path === "/api/mart") return fixture("mart");
    if (path === "/api/products") return fixture("products");
    if (path === "/api/context") return fixture("context");
    if (path === "/api/forecast-score") return forecastScore();
    if (path === "/api/market/deals") return { deals: DEALS };
    if (path === "/api/buy-links") return { shops: [], ad_note: null };
    if (path === "/api/auth/me") return PROFILE;
    if (path === "/api/auth/refresh") return { user: PROFILE, access_token: "demo-token", refresh_token: "demo-refresh", expires_at: Math.floor(Date.now() / 1000) + 86400 * 3650 };
    if (path === "/api/receipt/trial") return { locked: false, left: 21, since: shift(TODAY, -9), paid: false, found: 0 };
    if (path === "/api/receipt/trial/found") return { locked: false, left: 21, since: shift(TODAY, -9), paid: false, found: 8340 };
    if (path === "/api/subscribe") return { paid: false, mode: "mock" };
    if (path === "/api/sales" && method === "GET") return sales(q.get("date"));
    if (path === "/api/sales") return Object.assign(sales(body && body.date), { ok: true });
    if (path === "/api/demand") return outlookReady.then(demand);
    if (path === "/api/costs") return outlookReady.then(costs);
    if (path === "/api/receipts") return { receipts: allReceipts().map(receiptRow) };
    if (path === "/api/receipt/read") return wait(2600).then(readResult);
    if (path === "/api/receipt/save") return wait(1400).then(function () { return saveReceipt(body || {}); });
    if (path === "/api/price-judge") return judge(q.get("purchase_id") || (db.saved ? 105 : 104));
    if ((m = path.match(/^\/api\/receipt\/(\d+)$/))) {
      if (method === "GET") return receiptDetail(m[1]) || [404, { detail: "영수증을 찾지 못했어요" }];
      return Object.assign(costReport(lastCost), { saved_items: (body && body.items || []).length, purchase_id: +m[1] });
    }
    if (path === "/api/my-items") {
      var mi = {}; MENUS.forEach(function (mn) { mn.r.forEach(function (x) { var n = item(x[0]).name; (mi[n] = mi[n] || []).push(mn.name); }); });
      return { items: mi, menus: MENUS.map(function (mn) { return mn.name; }) };
    }
    if (path === "/api/cost-alerts") return { alerts: [{ id: 1, message: "제육볶음 원가율이 기준 40%를 넘었어요. 돼지고기 앞다리 값이 올라서예요", sent_at: new Date(Date.now() - 5 * 36e5).toISOString() }] };
    if (path === "/api/menus") return { items: ITEMS.map(function (i) { return { id: i.id, name: i.name, unit: i.base_unit, category: i.category, price: db.prices[i.id], note: null }; }),
      menus: MENUS.map(function (mn) { return { id: mn.id, name: mn.name, price: mn.price, is_active: true, recipe: mn.r.map(function (x) { return { item_id: x[0], qty: x[1], loss_rate: x[2] || 0 }; }) }; }), templates: [] };
    if (path === "/api/inventory") return { items: ITEMS.map(function (i) { return { item_id: i.id, item: i.name, unit: i.base_unit, category: i.category, on_hand: db.stock[i.id], updated_at: shift(TODAY, -2) + "T09:00:00Z", in_menu: true }; }), catalog: [] };
    if (path === "/api/push/status" || path === "/api/kakao/status") return { on: false, ready: false, subscribed: false };
    if (path === "/api/cheaper") return { item: q.get("item"), sellers: [] };
    if (path === "/api/chat/stream") return chatStream(body);
    // 결제 · 카카오 연결 · 알림 등록 · 탈퇴처럼 바깥 서비스로 이어지는 일은 데모에서 막고 안내만
    if (/^\/api\/(subscribe\/|market\/promo|kakao\/|push\/|auth\/(kakao|login|signup|store))/.test(path) || (path === "/api/auth/me" && method === "DELETE"))
      return [400, { detail: "데모 화면에서는 할 수 없는 기능이에요." }];
    console.warn("[살피 데모] 준비하지 않은 주소", method, path);
    (window.__demoMissing = window.__demoMissing || []).push(method + " " + path);
    return method === "GET" ? {} : { ok: true };
  }
  var realFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var url = new URL(typeof input === "string" ? input : input.url, location.href);
    if (url.pathname.indexOf("/api/") < 0) return realFetch(input, init);
    var method = ((init && init.method) || "GET").toUpperCase(), body = null;
    try { body = init && init.body ? JSON.parse(init.body) : null; } catch (e) {}
    var path = url.pathname.slice(url.pathname.indexOf("/api/"));
    return wait(120 + Math.random() * 180).then(function () { return route(path, url.searchParams, method, body); }).then(function (v) {
      if (v instanceof Response) return v;
      return Array.isArray(v) && typeof v[0] === "number" ? json(v[1], v[0]) : json(v);
    });
  };
  // keepalive 로그아웃 같은 다른 길도 막음 (실제 서버로 나가지 않게)
  if (navigator.sendBeacon) navigator.sendBeacon = function () { return true; };
})();

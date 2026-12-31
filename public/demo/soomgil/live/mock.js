// 숨길 시연용 가짜 서버. 진짜 화면 코드(이 폴더의 *.html, *.js)를 그대로 돌리고 /api/* 와 wind.json 만 여기서 답한다.
// - 시계를 2026-12-24 15:16(한국 시간)에 맞춘다: 예보·바람·검증·지난 기록(fixtures/)은 그때 로컬에서 실제 서버를 켜고 받은 응답 그대로다.
// - 로그인은 가짜(데모 주민 · 데모 담당자 · 데모 관리자, demo@example.com). 진짜 서버·Supabase·기상청에는 아무것도 보내지 않는다.
// - 이 파일은 모든 화면의 <head> 맨 앞에서 불린다.
(() => {
  // 맨 위 창에서 #web / #officer / #admin / #app 으로 열면 시연 틀(demo.html)로 보낸다
  if (window.top === window && /^#(web|officer|admin|app)\b/.test(location.hash)) {
    location.replace("demo.html" + location.hash);
    return;
  }
  const BASE = new URL(".", document.currentScript.src).href;

  // ── 시계 ──
  const RealDate = Date, T0 = RealDate.UTC(2026, 11, 24, 6, 16);  // 15:16 KST
  let start = +sessionStorage.getItem("sg-demo-clock");
  if (!start) { start = RealDate.now(); sessionStorage.setItem("sg-demo-clock", start); }
  const now = () => T0 + (RealDate.now() - start);
  function FakeDate(...a) {
    if (!new.target) return new RealDate(now()).toString();
    return a.length ? new RealDate(...a) : new RealDate(now());
  }
  FakeDate.prototype = RealDate.prototype;
  FakeDate.now = now; FakeDate.parse = RealDate.parse; FakeDate.UTC = RealDate.UTC;
  window.Date = FakeDate;

  // ── 가짜 로그인(supabase-js 대신) ──
  const USER = { id: "00000000-0000-4000-8000-000000000001", email: "demo@example.com", user_metadata: { name: "데모 주민" }, app_metadata: { provider: "email", providers: ["email"] } };
  const session = () => ({ access_token: "demo-token", token_type: "bearer", expires_at: Math.floor(now() / 1000) + 3600, user: USER });
  const auth = {
    getSession: async () => ({ data: { session: session() }, error: null }),
    getUser: async () => ({ data: { user: USER }, error: null }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
    signOut: async () => ({ error: null }),
    signInWithPassword: async () => ({ data: { session: session() }, error: null }),
    signInWithOAuth: async () => ({ error: { message: "시연 화면에서는 카카오 로그인을 쓰지 않아요." } }),
    resend: async () => ({ error: null }), resetPasswordForEmail: async () => ({ error: null }), updateUser: async () => ({ error: null }),
  };
  window.supabase = { createClient: () => ({ auth }) };
  localStorage.setItem("sumgil-keep", "1");
  try {  // 위치정보 동의는 이미 한 것으로
    const k = "sumgil-loc-consent", all = JSON.parse(localStorage.getItem(k) || "{}");
    all[USER.id] = { at: now(), ver: "2026-12-11" }; localStorage.setItem(k, JSON.stringify(all));
  } catch { }

  // ── 브라우저 기능 막기: 서비스 워커·알림 ──
  if (navigator.serviceWorker) {
    const fake = { pushManager: { getSubscription: async () => null, subscribe: async () => { throw new Error("demo"); } }, showNotification: async () => {}, unregister: async () => true };
    try {
      Object.defineProperty(navigator, "serviceWorker", { configurable: true, value: { register: async () => fake, getRegistration: async () => undefined, ready: Promise.resolve(fake), addEventListener() {} } });
    } catch { }
  }

  // ── 자료 ──
  const cache = {};
  const fixture = name => cache[name] ||= window.__sgFetch(BASE + "fixtures/" + name).then(r => r.json());
  const kst = t => new RealDate(t + 9 * 3600e3);
  const iso = t => { const d = kst(t); return d.toISOString().slice(0, 19) + "+09:00"; };
  const HOME = { zone_id: "27170610", zone_name: "비산7동", gu: "서구", in_service: true, lat: 35.886, lon: 128.557 };
  const myReports = [];
  const reportCount = { "27170610": 3 };

  function points() {
    const t = now(), day = 86400e3, d = kst(t);
    const days = [1, 2, 3, 5, 8, 9, 10, 11, 12, 15, 16, 17].filter(x => x <= d.getUTCDate());
    return { total: 1240, att: 320, bonus: 300, report: 620, month: { report: 140 }, expiring: 0, streak: 3, today: true, days, months: { "2026-11": [20, 21, 24, 25, 27, 28, 30] },
      history: [
        { kind: "report", title: "악취 제보 · 비산7동", p: 20, at: t - 2 * 3600e3 }, { kind: "att", title: "출석", p: 10, at: t - 3600e3 },
        { kind: "bonus", title: "3일 연속 출석", p: 30, at: t - day }, { kind: "report", title: "악취 제보 반영 · 비산7동", p: 50, at: t - 2 * day },
        { kind: "att", title: "출석", p: 10, at: t - 2 * day }, { kind: "report", title: "악취 제보 · 평리3동", p: 20, at: t - 5 * day }],
      assumed: true };
  }

  function report(body) {
    const t = now(), zid = body.zone_id;
    const people = Math.max(3, (reportCount[zid] || 0) + 1); reportCount[zid] = people;  // 시연: 제보가 바로 반영되는 장면(킁이가 후~ 부는 장면)을 보여 준다
    const r = { id: 9100 + myReports.length, zone_id: zid, smell: body.smell, strength: body.strength, forecast_risk: 2,
      occurred_at: iso(t - (body.minutes_ago || 0) * 60e3), created_at: iso(t), updated_at: iso(t), status: people >= 3 ? "applied" : "pending",
      handled_by: people >= 3 ? "auto" : null, handled_at: people >= 3 ? iso(t) : null, handle_note: null, reason_code: null, wind: null,
      report_details: { score: body.score || null, place: body.place || null, other_smell: body.other_smell || null, memo: body.memo || null } };
    myReports.unshift(r);
    return { report: r, zone_id: zid, people, need: 3, status: r.status, reflected: people >= 3, before: 2, after: people >= 3 ? Math.max(3, body.strength) : 2 };
  }

  // 현황 리포트(backend/report.py make_report · scope_of · period_stats 를 옮김). 제보 집계와 AI 글은 지난 기록에 없어 넣지 않는다
  const GU_NAME = { 서구: "서구", 북구: "북구 하단" }, HIGH = 4;
  async function officerReport(b) {
    const rows = (await fixture("zones.json")).filter(z => z.service);
    let scope = null;
    if (b.gu) scope = { gu: b.gu, zones: rows.filter(r => r.gu === b.gu).map(r => r.id), label: GU_NAME[b.gu] };
    else if (b.zones && b.zones.length && b.zones.length < rows.length) {
      const picked = rows.filter(r => b.zones.includes(r.id)), nm = picked.map(r => r.name);
      scope = { zones: picked.map(r => r.id), label: nm.length <= 3 ? nm.join(" · ") : `${nm[0]} 외 ${nm.length - 1}곳` };
    }
    const zs = scope ? rows.filter(r => scope.zones.includes(r.id)) : rows;
    const days = {};
    for (let t = Date.parse(b.start + "T00:00:00Z"); t <= Date.parse(b.end + "T00:00:00Z"); t += 864e5) {
      const d = new Date(t).toISOString().slice(0, 10); days[d] = { date: d, max_risk: null, high_hours: 0 };
    }
    const per = {}, clock = Array(24).fill(0);
    for (const z of zs) {
      let h; try { h = await fixture("history/" + z.id + ".json"); } catch { continue; }
      for (const day of h.days || []) {
        const d = days[day.date]; if (!d) continue;
        (day.hours || []).forEach((risk, hr) => {
          if (risk == null) return;
          const p = per[z.name] ||= { high_hours: 0, max_risk: 0 };
          p.max_risk = Math.max(p.max_risk, risk); d.max_risk = Math.max(d.max_risk || 0, risk);
          if (risk >= HIGH) { p.high_hours++; clock[hr]++; d.high_hours++; }
        });
      }
    }
    const at = new Date(now()).toISOString();
    const stats = { range: { start: b.start, end: b.end }, period: { zones: per, days: Object.values(days), clock }, ...(scope ? { scope } : {}), ...(b.title ? { title: b.title } : {}) };
    return { id: "demo-rep-" + Date.now(), kind: "current", mine: true, created_at: at, period_start: b.start + "T00:00:00+09:00", period_end: b.end + "T23:59:59+09:00", stats, content: null, has_virtual: false };
  }

  const handled = () => { try { return JSON.parse(sessionStorage.getItem("sg-demo-admin") || "{}"); } catch { return {}; } };
  const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });
  const body = init => { try { return init && init.body ? JSON.parse(init.body) : {}; } catch { return {}; } };

  async function api(path, q, method, init) {
    const k = method + " " + path;
    if (path === "/api/config") return json({ supabaseUrl: "https://demo.invalid", publishableKey: "demo-publishable-key" });
    if (path === "/api/forecast") return json(await fixture("forecast.json"));
    if (path === "/api/zones") return json(await fixture("zones.json"));
    if (path === "/api/verification") return json(await fixture("verification.json"));
    if (path === "/api/history") return json(await fixture("history/" + (q.get("zone") || "27170610").replace(/\D/g, "") + ".json"));
    if (path === "/api/reports/count") { const p = reportCount[q.get("zone")] || 0; return json({ zone_id: q.get("zone"), people: p, need: 3, reflected: p >= 3 }); }
    if (path === "/api/coach") return json({ ok: false }, 503);  // 화면이 정해진 문장으로 돌아간다
    if (path === "/api/address/search") return json({ results: [] });
    if (k === "GET /api/me") return json({ role: "resident", home: HOME, consent_ok: true });
    if (k === "DELETE /api/me") return json({ ok: true });
    if (path === "/api/me/consent") return json({ ok: true });
    if (path === "/api/me/home") return json({ home: HOME });
    if (path === "/api/me/points") return json(points());
    if (path === "/api/me/attend") return json({ ...points(), got: 0 });
    if (path === "/api/me/reports") return json({ reports: myReports });
    if (/^\/api\/me\/reports\/\d+\/cancel$/.test(path)) return json({ id: +path.split("/")[4], status: "canceled" });
    if (k === "GET /api/me/alerts") return json({ settings: { on: true, level: 3, quiet: [23, 7], zones: [HOME.zone_id] }, push_devices: 1, kakao: false });
    if (path.startsWith("/api/me/") || path === "/api/push/key") return json({ ok: true, key: "demo" });
    if (k === "POST /api/reports") return json(report(body(init)));
    if (path === "/api/officer/me") return json({ role: "officer" });
    if (path === "/api/officer/suspects") return json(await fixture("suspects.json"));
    if (path === "/api/officer/usage") return json({ ok: true });
    if (k === "GET /api/officer/sims") return json({ runs: [] });
    if (path.startsWith("/api/officer/sims")) return json({ ok: true, id: "demo-sim" });
    if (k === "GET /api/officer/reports") return json([]);
    // 리포트 발행: 글쓰기(LLM)는 빼고, 집계는 backend/report.py period_stats 와 같은 셈을 지난 기록(fixtures/history)으로 한다
    if (k === "POST /api/officer/reports") { await wait(2500); return json(await officerReport(body(init))); }
    if (path.startsWith("/api/officer/reports/")) return json({ ok: true });
    if (path === "/api/admin/me") return json({ ok: true });
    if (k === "GET /api/admin/reports") { const a = await fixture("admin_reports.json"); a.reports.forEach(r => Object.assign(r, handled()[r.id] || {})); return json(a); }
    if (k === "POST /api/admin/reports/handle") {
      const b = body(init), all = (await fixture("admin_reports.json")).reports;
      const status = { apply: "applied", dismiss: "dismissed", restore: "pending", withdraw: "dismissed" }[b.action] || "pending";
      const h = handled();
      all.filter(r => (b.ids || []).includes(r.id)).forEach(r => { h[r.id] = { status, handled_by: "admin", handled_at: iso(now()), handle_note: b.note || null, reason_code: b.reason || null }; Object.assign(r, h[r.id]); });
      sessionStorage.setItem("sg-demo-admin", JSON.stringify(h));  // 목록 · 상세 화면을 오가도 처리한 결과가 남게
      return json({ handled: (b.ids || []).length, status });
    }
    if (path === "/api/admin/usage") return json(await fixture("admin_usage.json"));
    if (k === "GET /api/admin/officers") return json(await fixture("admin_officers.json"));
    if (path.startsWith("/api/admin/officers")) return json({ ok: true, ...body(init) });
    return json({ detail: "시연 화면에서는 쓰지 않는 기능이에요." }, 404);
  }

  const realFetch = window.__sgFetch = window.fetch.bind(window);
  const wait = ms => new Promise(ok => setTimeout(ok, ms));
  window.fetch = async function (input, init = {}) {
    const url = new URL(typeof input === "string" || input instanceof URL ? input : input.url, location.href);
    const method = (init.method || (input && input.method) || "GET").toUpperCase();
    if (url.origin === location.origin && url.pathname.startsWith("/api/")) {
      await wait(120 + Math.random() * 180);  // 진짜 서버처럼 조금 늦게
      return api(url.pathname, url.searchParams, method, init);
    }
    if (url.origin === location.origin && url.pathname.endsWith("/wind.json")) return json(await fixture("wind.json"));
    return realFetch(input, init);
  };
})();

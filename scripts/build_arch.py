"""살피 최종산출물의 움직이는 아키텍처 그림(그림 엔진)을 가져와
   public/demo/salpi/arch.html (그대로 + 임베드 모드) 와
   public/demo/soomgil/arch.html (같은 엔진 + 숨길 내용) 을 만든다.
   사용: python -X utf8 scripts/build_arch.py <살피1-1_..._moving.html 경로>
   ?embed=arch|flow|seq 로 열면 그림 하나만 머리말 없이 보여 준다 (포트폴리오 iframe 용)."""
import re, sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from gaejo import convert_html  # 설명 글은 개조식

src = pathlib.Path(sys.argv[1]).read_text(encoding="utf-8")
ROOT = pathlib.Path(__file__).resolve().parent.parent

EMBED_CSS = """
.embed,.embed body{background:#fff;overflow:hidden}
.embed header,.embed footer{display:none}
.embed .card{display:none;max-width:none;margin:0;box-shadow:none;border-radius:0;padding:14px 20px 10px}
html[data-embed=arch] #arch,html[data-embed=flow] #flow,html[data-embed=seq] #seq{display:block}
.embed .card .desc,.embed .card .legend{display:none}
</style>"""
EMBED_JS = """const ONLY = new URLSearchParams(location.search).get("only");
const EMBED = new URLSearchParams(location.search).get("embed");
if (EMBED) { document.documentElement.classList.add("embed"); document.documentElement.dataset.embed = EMBED; }"""


def sub_once(text, old, new):
    assert text.count(old) == 1, old[:60]
    return text.replace(old, new)


def between(text, start, end, new):
    i, j = text.index(start), text.index(end)
    return text[:i] + new + text[j:]


base = sub_once(src, "</style>", EMBED_CSS)
base = sub_once(base, 'const ONLY = new URLSearchParams(location.search).get("only");', EMBED_JS)
(ROOT / "public/demo/salpi/arch.html").write_text(convert_html(base), encoding="utf-8")

# ---------- 숨길 ----------
g = base
g = sub_once(g, "<title>살피 — 움직이는 아키텍처 · 데이터 플로우 · 시퀀스</title>", "<title>숨길 — 움직이는 아키텍처 · 데이터 플로우 · 시퀀스</title>")
g = re.sub(r'<div class="k">.*?</div>', '<div class="k">숨길 · 대구 서구 악취 예측 · 생활 안내 AI 에이전트</div>', g, count=1)
g = re.sub(r"<p>시스템 아키텍처 설계서 그림.*?</p>", "<p>숨길 시스템 아키텍처 설계도를 움직이는 그림으로 옮긴 것. 상자에 마우스를 올리면 연결과 설명이 보입니다.</p>", g, count=1)
g = re.sub(r'(<section class="card" id="arch">.*?<div class="desc">).*?(</div>\s*<div class="legend">).*?(</div>\s*<div id="archSvg">)',
           r'\1주민 · 구청 · 관리자 화면 → Vercel 위 FastAPI 서버(API 48개, 요청마다 역할 확인) → AI 에이전트 5개 + 계산 코드 → Supabase. 초록 점은 화면 요청, 주황 점은 예약 작업 · AI · 알림.\2'
           r'<span><i style="background:#5E9A1E"></i>숨길 서버</span><span><i style="background:#1C9A78"></i>데이터 (Supabase)</span><span><i style="background:#E86A2E"></i>외부 연계 · AI · 예약 작업</span><span><i style="background:#E3E8E0;border:1px solid #bbb"></i>사용자 기기</span>\3',
           g, count=1, flags=re.S)
g = re.sub(r'(<section class="card" id="flow">.*?<div class="desc">).*?(</div>\s*<div id="flowSvg">)',
           r'\1세 갈래 — <b style="color:var(--g)">매시 악취 예보</b> (확산 계산 → 학습 모델 → 1~5단계 → 이유 글) / <b style="color:var(--o)">주민 제보 반영</b> (AI는 믿을 만한지만, 반영은 코드가 사람 수로) / <b style="color:var(--t)">채점 · 매일 재학습</b> (센서로 채점 → 새 모델은 시험을 거쳐 교체)\2',
           g, count=1, flags=re.S)
g = re.sub(r'<h2><span class="no">3</span>시퀀스 — .*?</h2>', '<h2><span class="no">3</span>시퀀스 — 주민 제보 → 확인 → 예보 반영</h2>', g, count=1)
g = re.sub(r"<footer>.*?</footer>", "<footer>숨길 시스템 아키텍처 설계도 부록 · 2026-12-17</footer>", g, count=1)
g = g.replace("살피 구성 요소를 하나씩 살펴봅니다", "숨길 구성 요소를 하나씩 살펴봅니다")

ARCH = r'''/* ① 아키텍처 */
const C = { w: 52, d: 40, h: 18 }, X = { w: 54, d: 40, h: 22 };
const EXT = [
  ["kma", "gov", "기상청", "바람 · 날씨 · 예보", "서구 관측소 풍향 · 풍속, 대구 기온 · 습도 · 비, 단기 예보 바람 — 1시간마다", { label: "1시간마다" }],
  ["sensor", "bolt", "서구청 악취 센서", "NH₃ · H₂S · TVOC", "서구청 대기정보시스템 센서값 약 10분마다 — 모델 입력 · 예보 채점. 끊기면 센서 입력 없이 예측", { flow: true }],
  ["groq", "ai", "Groq", "gpt-oss-120b + 예비 2개", "에이전트 5개의 판단 · 글. 코드가 집계한 숫자를 JSON 으로 넘기고 글만 받음. 막히면 qwen3.8-27b → gpt-oss-20b → 정해진 문장", { flow: true, acc: true }],
  ["vworld", "doc", "브이월드", "주소 → 행정동 · 좌표", "가입 · 주소 변경 때 집 동 확인. 3D 건물 자료는 미리 받아 화면 파일로", { dash: true }],
  ["push", "bell", "Firebase · Web Push", "앱 · 브라우저 알림", "앱은 FCM, 웹은 Web Push(VAPID). 실패해도 검증 결과는 저장", { flow: true, acc: true, dur: 3.2 }],
  ["kakao", "kakao", "카카오", "로그인 · 카톡 알림", "카카오 로그인, 설정한 단계 이상이면 카톡 '나에게 보내기'", {}],
];
const extBoxes = EXT.map(([id, ic, title, sub, detail], k) => ({ id, x: -20 + k * 125, y: -170, ...X, tone: "o", ic, title, sub, detail, label: "above" }));
const extPaths = EXT.map(([id, , , , , o], k) => {
  const sx = 130 + k * 15, lane = -110 + k * 20, cx = -20 + k * 125 + 27;
  return { pts: [[sx, 100], [sx, lane], [cx, lane], [cx, -128]], from: "api", to: id, seg: 1, dy: -6, ...o };
});
const renderArch = () => scene(document.getElementById("archSvg"), document.getElementById("archCap"), {
  w: 1300, h: 680, origin: [560, 175], hint: "상자에 마우스를 올리면 연결된 곳만 밝게 남고 설명이 나옵니다",
  plates: [
    { x: 0, y: 0, w: 300, d: 300, label: "VERCEL · 서버리스", tone: "g" },
    { x: 360, y: 40, w: 230, d: 250, label: "SUPABASE (BaaS)", tone: "t" },
  ],
  paths: [
    { pts: [[-68, 30], [-30, 30], [-30, 150], [120, 150]], from: "res", to: "api", flow: true, grn: true, label: "HTTPS · Bearer 토큰", seg: 2, dx: -30, dy: -8 },
    { pts: [[-68, 105], [-30, 105]], from: "app", to: "api", noArrow: true, grn: true },
    { pts: [[-68, 180], [-30, 180], [-30, 150]], from: "gov", to: "api", noArrow: true, grn: true },
    { pts: [[-68, 255], [-30, 255], [-30, 180]], from: "adm", to: "api", noArrow: true, grn: true },
    { pts: [[70, 70], [70, 120], [120, 120]], from: "static", to: "api", label: "화면 파일", seg: 1, dy: -6 },
    { pts: [[100, 213], [150, 213], [150, 196]], from: "agent", to: "api", both: true, flow: true, acc: true, label: "판단 · 글", seg: 0, dy: 16 },
    { pts: [[210, 110], [380, 110]], from: "api", to: "pg", flow: true, both: true, label: "REST · RLS", dy: -8 },
    { pts: [[210, 160], [525, 160], [525, 200]], from: "api", to: "auth" },
    { pts: [[407, 200], [407, 160]], from: "cron", to: "api", acc: true, flow: true, dur: 3, label: "매시 :07", dx: 30, dy: 0 },
    ...extPaths,
    { pts: [[620, 170], [600, 170], [600, 140], [212, 140]], from: "gha", to: "api", acc: true, flow: true, dur: 3.4, dash: true, label: "/api/cron/* (CRON_SECRET)", seg: 2, dx: -150, dy: 2 },
    { pts: [[650, 200], [650, 290], [407, 290], [407, 256]], from: "gha", to: "cron", acc: true, dash: true, label: "06:30 재학습 · :37 검증 백업", seg: 1, dx: 95, dy: 20 },
  ],
  boxes: [
    { id: "res", x: -120, y: 10, ...C, tone: "n", ic: "monitor", title: "주민 웹", sub: "3D 지도 · 예보 · 제보", label: "left", detail: "동네 악취 1~5단계 예보를 3D 지도(Three.js)로. 로그인 표를 Authorization: Bearer 로 보냄" },
    { id: "app", x: -120, y: 85, ...C, tone: "n", ic: "android", title: "주민 앱", sub: "Capacitor · FCM", label: "left", detail: "같은 화면을 안드로이드 앱으로 감쌈. 앱 알림은 FCM, 화면은 배포하면 바로 바뀜" },
    { id: "gov", x: -120, y: 160, ...C, tone: "n", ic: "user", title: "구청 담당자 웹", sub: "현황 · 리포트", label: "left", detail: "실시간 악취 현황, 배출량 바꿔 보기(시뮬레이션), 기간 · 범위를 골라 리포트 작성" },
    { id: "adm", x: -120, y: 235, ...C, tone: "n", ic: "shield", title: "관리자 웹", sub: "제보 · 계정", label: "left", detail: "보류된 제보 반영 · 거절, 담당자 계정 만들기 · 사용 중지, 서비스 상태 확인" },
    { id: "static", x: 40, y: 30, w: 60, d: 40, h: 16, tone: "g", ic: "doc", title: "화면 정적 파일", sub: "HTML · JS · Three.js", label: "above", detail: "프레임워크 없이 직접 쓴 HTML · CSS · JS. 한 서버가 화면 파일과 API를 함께 제공" },
    { id: "api", x: 120, y: 100, w: 90, d: 96, h: 40, tone: "g", ic: "server", title: "FastAPI 서버", sub: "예보 · 제보 · 알림 · 구청 · 관리자", label: "below", detail: "REST API 48개 (예보 · 공개 8 / 회원 · 제보 12 / 알림 · 예약 10 / 구청 10 / 관리자 8). 요청마다 주민 · 구청 · 관리자 역할 확인" },
    { id: "agent", x: 40, y: 200, w: 60, d: 26, h: 12, tone: "o", ic: "ai", title: "AI 에이전트 5개", sub: "+ 계산 코드 도구", label: "left", detail: "① 악취 예측 이유 ② 생활 코치 ③ 리포트 ④ 제보 확인 ⑤ 예측 검증. 숫자는 확산 계산 · LightGBM · 채점 코드가, 에이전트는 판단과 글만" },
    { id: "pg", x: 380, y: 60, w: 70, d: 70, h: 44, tone: "t", shape: "cyl", ic: "db", title: "PostgreSQL", sub: "표 19개 · 예보 · 제보 · 검증 · 모델", label: "right", detail: "forecasts(동 49곳 × 20시간), reports, verification_runs, forecast_models 등 19개 표 — 모든 표 행 보안(RLS)" },
    { id: "auth", x: 500, y: 200, w: 50, d: 44, h: 20, tone: "t", ic: "lock", title: "Auth", sub: "이메일 · 카카오 · JWT", label: "above", detail: "Supabase Auth 로그인 → 토큰. 서버가 토큰으로 사람과 역할을 확인" },
    { id: "cron", x: 380, y: 200, w: 54, d: 54, h: 34, tone: "t", ic: "clock", title: "pg_cron", sub: "매시 :07 채점 · 03:30 정리", label: "below", detail: "매시 7분 서버의 /api/cron/verify 를 불러 채점 · 알림, 매일 03:30 14일 지난 옛 예보 정리" },
    ...extBoxes,
    { id: "gha", x: 620, y: 150, w: 60, d: 50, h: 28, tone: "o", ic: "git", title: "GitHub Actions", sub: "매일 06:30 재학습", label: "right", detail: "어제까지 자료로 LightGBM 재학습 → 마지막 61일로 시험 → forecast_models 저장. 서버는 1시간 안에 새 모델을 읽음(재배포 없음)" },
  ],
});

'''

FLOW = r'''/* ② 데이터 플로우 */
const R = { w: 58, d: 42, h: 24 };
const row = (x, i) => ({ x, y: 20 + i * 120, ...R });
const renderFlow = () => scene(document.getElementById("flowSvg"), document.getElementById("flowCap"), {
  w: 1300, h: 730, origin: [640, 30], hint: "번호 순서대로 자료가 흐릅니다 — 상자에 마우스를 올려 단계 설명 보기",
  plates: [{ x: 0, y: 0, w: 720, d: 600, tone: "g", grid: 60 }],
  paths: [
    { pts: [[49, 62], [49, 140]], from: "a1", to: "a2", label: "바람 · 센서", dx: 46, dy: 3, flow: true, grn: true },
    { pts: [[49, 182], [49, 260]], from: "a2", to: "a3", label: "확산 단계", dx: 44, dy: 3, flow: true, grn: true },
    { pts: [[49, 302], [49, 380]], from: "a3", to: "a4", label: "OU → 1~5단계", dx: 54, dy: 3, flow: true, grn: true },
    { pts: [[49, 422], [49, 500]], from: "a4", to: "a5", label: "단계 · 근거 숫자", dx: 56, dy: 3, flow: true, acc: true },
    { pts: [[349, 62], [349, 140]], from: "b1", to: "b2", label: "동 · 냄새 · 세기", dx: 56, dy: 3, flow: true, grn: true },
    { pts: [[349, 182], [349, 260]], from: "b2", to: "b3", label: "믿을 만한지", dx: 46, dy: 3, flow: true, acc: true },
    { pts: [[349, 302], [349, 380]], from: "b3", to: "b4", label: "30분 · 3명", dx: 44, dy: 3, flow: true, grn: true },
    { pts: [[349, 422], [349, 500]], from: "b4", to: "b5", label: "2시간 반영", dx: 46, dy: 3, flow: true, grn: true },
    { pts: [[649, 62], [649, 140]], from: "c1", to: "c2", label: "/api/cron/verify", dx: 58, dy: 3, flow: true, acc: true },
    { pts: [[649, 182], [649, 260]], from: "c2", to: "c3", label: "적중률 · 헛경보", dx: 56, dy: 3, flow: true, acc: true },
    { pts: [[649, 302], [649, 380]], from: "c3", to: "c4", label: "06:30 재학습", dx: 50, dy: 3, flow: true, acc: true },
    { pts: [[649, 422], [649, 500]], from: "c4", to: "c5", label: "나을 때만 저장", dx: 56, dy: 3, flow: true, acc: true },
  ],
  boxes: [
    { id: "a1", step: 1, ...row(20, 0), tone: "o", ic: "gov", title: "기상청 · 서구청 센서", sub: "매시 바람 · 날씨 · 센서", label: "left", detail: "풍향 · 풍속 · 낮밤, 기온 · 습도, 서구청 NH₃ · H₂S · TVOC 센서값을 모음" },
    { id: "a2", step: 2, ...row(20, 1), tone: "g", ic: "bolt", title: "확산 단계 고르기", sub: "8방위 × 4풍속 × 낮밤 = 64가지", label: "left", detail: "산단 500m 칸 · 처리 시설 등 후보 25곳에서 냄새가 퍼지는 64가지 바람 조건을 미리 계산해 두고, 지금 바람에 맞는 것을 고름" },
    { id: "a3", step: 3, ...row(20, 2), tone: "g", ic: "ai", title: "LightGBM 예측", sub: "변수 15개 · 나무 200개", label: "left", detail: "확산 결과 + 날씨 + 센서 15가지 변수로 악취 세기(OU) 예측 → 법 기준으로 1~5단계. 센서 없는 동은 확산 계산 단계를 씀" },
    { id: "a4", step: 4, ...row(20, 3), tone: "t", shape: "cyl", ic: "db", title: "forecasts 저장", sub: "동 49곳 × 20시간", label: "left", detail: "지난 2시간 안에 반영한 제보는 새 예보에도 다시 얹음" },
    { id: "a5", step: 5, ...row(20, 4), tone: "o", ic: "chat", title: "이유 글 → 3D 지도", sub: "① 예측 에이전트 · 글 검사", label: "left", detail: "Groq 가 '왜 이 단계인지' 글만 씀. 숫자가 틀리면 정해진 문장으로 바꿔 저장 → 주민 3D 지도에 표시" },
    { id: "b1", step: 1, ...row(320, 0), tone: "n", ic: "phone", title: "주민 제보", sub: "위치 · 시각 · 냄새 · 세기", label: "left", detail: "POST /api/reports — 좌표는 약 100m로 줄여 저장" },
    { id: "b2", step: 2, ...row(320, 1), tone: "o", ic: "ai", title: "④ 제보 확인 에이전트", sub: "센서 · 바람 · 예보와 비교", label: "left", detail: "그 시각 센서 · 바람 · 예보를 모아 믿을 만한지 판단. 어렵거나 30분 안 다른 내용 재제보면 보류(held)" },
    { id: "b3", step: 3, ...row(320, 2), tone: "g", ic: "user", title: "사람 수 세기 (코드)", sub: "같은 동 30분 · 다른 계정 3명", label: "left", detail: "반영 여부는 AI 가 아니라 코드가 사람 수로 정함. 같은 냄새를 다시 보내면 세기만 고침" },
    { id: "b4", step: 4, ...row(320, 3), tone: "t", shape: "cyl", ic: "db", title: "예보 단계 고치기", sub: "2시간 유지", label: "left", detail: "해당 동 예보를 2시간 동안 한 단계 올려 저장, 포인트 적립" },
    { id: "b5", step: 5, ...row(320, 4), tone: "n", ic: "shield", title: "지도 반영 · 보류는 관리자", sub: "주민 제보 내역에 결과", label: "left", detail: "보류된 제보는 관리자 화면에서 반영 · 거절 · 대기 → 결과는 주민 제보 내역에" },
    { id: "c1", step: 1, ...row(620, 0), tone: "o", ic: "clock", title: "pg_cron 매시 :07", sub: "GitHub Actions :37 백업", label: "left", detail: "Supabase pg_cron 이 서버를 부르고, 실패하면 GitHub Actions 가 30분 뒤 한 번 더" },
    { id: "c2", step: 2, ...row(620, 1), tone: "g", ic: "bolt", title: "지난 예보 채점", sub: "3단계 이상을 맞혔나", label: "left", detail: "서구청 센서 실측과 비교해 적중률 · 헛경보율 계산 — 계산만, AI 미사용" },
    { id: "c3", step: 3, ...row(620, 2), tone: "t", shape: "cyl", ic: "db", title: "verification_runs · 알림", sub: "⑤ 검증 에이전트 하루 한 번", label: "left", detail: "검증 기록 저장, 설정한 단계 이상이면 앱 · 브라우저 · 카톡 알림. ⑤ 가 하루 평가 글을 씀" },
    { id: "c4", step: 4, ...row(620, 3), tone: "o", ic: "git", title: "LightGBM 재학습", sub: "1년치 + 새 자료 · 61일 시험", label: "left", detail: "GitHub Actions 매일 06:30. 서버에는 학습 패키지를 올리지 않고 모델 파일만 읽음" },
    { id: "c5", step: 5, ...row(620, 4), tone: "t", shape: "cyl", ic: "folder", title: "forecast_models", sub: "서버가 1시간 안에 읽음", label: "left", detail: "재배포 없이 다음 예보부터 새 모델 사용" },
  ],
  extra: `<text class="plab" x="${640 + (49 - 600) * CX}" y="${40 + (49 + 600) * SY + 8}" text-anchor="middle">매시 악취 예보</text>` +
         `<text class="plab o" x="${640 + (349 - 600) * CX}" y="${40 + (349 + 600) * SY + 8}" text-anchor="middle">주민 제보 반영</text>` +
         `<text class="plab t" x="${640 + (649 - 600) * CX}" y="${40 + (649 + 600) * SY + 8}" text-anchor="middle">채점 · 매일 재학습</text>`,
});

'''

SEQ_ACTORS = '''  const actors = [
    { name: "주민 앱", tone: "n", ic: "phone" }, { name: "FastAPI 서버", tone: "g", ic: "server" },
    { name: "Groq 에이전트", tone: "o", ic: "ai" }, { name: "Supabase", tone: "t", ic: "db", shape: "cyl" },
  ];
  const M = [
    [0, 1, "POST /api/reports (동 · 냄새 · 세기, 좌표 약 100m)"], [1, 3, "로그인 표로 주민 확인 · reports 저장"],
    [3, 1, "그 시각 센서 · 바람 · 예보", 1], [1, 2, "④ 제보 확인: 숫자는 코드가 모아 JSON 으로"],
    [2, 1, "믿을 만함 / 보류 + 이유 (글만)", 1], [1, 3, "같은 동 30분 안 다른 계정 제보 수 조회"],
    [3, 1, "3명 모임", 1], [1, 1, "예보 한 단계 올려 2시간 유지 — AI 미사용"],
    [1, 3, "forecasts 보정 · 포인트 적립"], [1, 0, "people 3 / need 3 · reflected: true → 지도 갱신", 1],
  ];
'''

g = between(g, "/* ① 아키텍처 */", "/* ② 데이터 플로우 */", ARCH)
g = between(g, "/* ② 데이터 플로우 */", "/* ③ 시퀀스 */", FLOW)
g = re.sub(r"  const actors = \[.*?\n  \];\n  const M = \[.*?\n  \];\n", lambda m: SEQ_ACTORS, g, count=1, flags=re.S)
assert "영수증" not in g.split("<script>")[1], "살피 내용이 남음"
(ROOT / "public/demo/soomgil/arch.html").write_text(convert_html(g), encoding="utf-8")
print("ok")

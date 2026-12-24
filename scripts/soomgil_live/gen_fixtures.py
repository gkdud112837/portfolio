"""Demo fixtures for live/fixtures/: the real forecast model (backend/forecast.predict) on an invented weather day.
Everything personal (reports, officers, usage) is invented. Demo clock: 2026-12-17 16:05 KST (mock.js freezes Date there).
Run with the project root as cwd so `backend` and `scripts` import.
"""
import json
import random
import shutil
import sys
import types
from datetime import datetime, timedelta
from pathlib import Path

ROOT = Path(r"C:\Users\admin\Desktop\pjt\llm-02-p2-team01")
OUT = Path(r"C:\Users\admin\Desktop\포폴\portfolio\public\demo\soomgil\live\fixtures")
sys.path.insert(0, str(ROOT))
stub = types.ModuleType("supabase"); stub.Client = object; stub.create_client = lambda *a, **k: None
sys.modules["supabase"] = stub

import backend.forecast as F  # noqa: E402
from scripts import live_server as W  # noqa: E402

KST = W.KST
NOW = datetime(2026, 12, 17, 16, 5, tzinfo=KST)
rnd = random.Random(1217)
model = F.file_model()
data = json.loads((ROOT / "prototype/data/data.js").read_text(encoding="utf-8").split("=", 1)[1].strip().rstrip(";"))
ZN = {z["id"]: z for z in data["zones"]}
SERVICE = [z["id"] for z in data["zones"]]
nearby = json.loads((ROOT / "prototype/data/nearby.js").read_text(encoding="utf-8").split("=", 1)[1].strip().rstrip(";"))
NB = {z["id"]: z for z in (nearby if isinstance(nearby, list) else nearby.get("zones", [])) if isinstance(z, dict) and "id" in z}


def name(zid):
    return (ZN.get(zid) or NB.get(zid) or {}).get("name", zid)


# 바람: [시, 풍향, 풍속, 하늘, 기온, 습도]. 오후 남서풍 → 밤 고요한 북서풍(냄새가 고인다) → 아침 서풍
DAY = [(16, 225, 0.6, 3, 7, 45), (17, 240, 0.8, 3, 6, 48), (18, 260, 0.9, 3, 5, 52), (19, 275, 0.7, 1, 4, 56), (20, 290, 0.5, 1, 3, 60),
       (21, 300, 0.4, 1, 2, 63), (22, 315, 0.4, 1, 1, 66), (23, 315, 0.5, 1, 1, 68), (0, 320, 0.6, 1, 0, 70), (1, 330, 0.7, 1, 0, 72),
       (2, 315, 0.9, 1, -1, 73), (3, 315, 1.1, 1, -1, 74), (4, 300, 1.2, 1, -2, 74), (5, 300, 1.0, 1, -2, 75), (6, 290, 0.9, 1, -2, 75),
       (7, 280, 1.2, 3, -1, 72), (8, 270, 1.6, 3, 1, 66), (9, 260, 2.0, 3, 3, 58), (10, 250, 2.4, 3, 5, 52), (11, 250, 2.6, 3, 6, 48)]
PAST = [(10, 240, 1.4), (11, 230, 1.2), (12, 225, 1.0), (13, 220, 0.9), (14, 225, 0.8), (15, 225, 0.7)]


def at(h, base=NOW):
    d = base.replace(minute=0, second=0, microsecond=0)
    t = d.replace(hour=h)
    return t + timedelta(days=1) if h < base.hour else t


obs = {"tm": NOW.replace(minute=0), "wd": 225.0, "ws": 0.6}
fc_rows = [{"tm": at(h), "wd": float(wd), "ws": ws, "sky": sky, "pty": 0, "ta": ta, "hm": hm} for h, wd, ws, sky, ta, hm in DAY[1:]]
past_rows = [{"tm": NOW.replace(hour=h, minute=0), "wd": float(wd), "ws": ws} for h, wd, ws in PAST]
wind = W.build(NOW, {**obs, "tm": NOW.replace(minute=0)}, {"base": NOW.replace(hour=14, minute=0), "rows": fc_rows}, past_rows)
wind["obsAt"] = "12/17 16:00"

rows = F.snap([{"tm": NOW.replace(minute=0), "wd": 225.0, "ws": 0.6, "sky": 3, "pty": 0, "ta": 7, "hm": 45}] + [dict(r) for r in fc_rows])
SENS = {"27170610": (1, NOW.replace(minute=0) - timedelta(hours=1), ["H₂S"], 17.0), "27170640": (1, NOW.replace(minute=0) - timedelta(hours=1), ["NH₃"], 11.0)}
preds = F.predict(rows, model, SENS)
prow = F.snap([{**r, "sky": 1, "pty": 0, "ta": 6, "hm": 45} for r in past_rows])
ppreds = F.predict(prow, model)
issued = NOW.replace(minute=0)


def row(p, issued_at):
    return {"zone_id": p["zone_id"], "target_at": p["target_at"].isoformat(), "risk": p["base_risk"], "base_risk": p["base_risk"],
            "adjusted_at": None, "wind_dir": p["wind_dir"], "wind_speed": p["wind_speed"], "is_virtual": False,
            "ou": None if p.get("ou") is None else round(p["ou"], 3)}


zones = {}
for p in preds:
    zones.setdefault(p["zone_id"], {"hours": [], "past": []})["hours"].append(row(p, issued))
for p in ppreds:
    zones[p["zone_id"]]["past"].append(row(p, p["target_at"] - timedelta(hours=1)))

# 시연 이야기: 밤에 바람이 잦아들면 산단 둘레 동이 짙어진다(모델 출력이 하루 내내 같아 재생이 밋밋해서 밤 시간만 올린다)
STORY = {"27170610": 4, "27170640": 3, "27170661": 3, "27170675": 3, "27170550": 3, "27170590": 3, "27170660": 3}
MID_OU = {3: 12.4, 4: 17.2}
for zid, lv in STORY.items():
    for h in zones[zid]["hours"]:
        hr = datetime.fromisoformat(h["target_at"]).hour
        if hr >= 21 or hr <= 3:
            bump = lv if (hr >= 22 or hr <= 1) else max(2, lv - 1)
            if bump > h["risk"]:
                h["risk"] = h["base_risk"] = bump
                h["ou"] = MID_OU.get(bump, 6.0)

# 제보 반영: 비산7동에 30분 안 주민 3명 제보 → 지금부터 2시간 3단계(관리자 화면의 '반영됨' 제보와 같은 이야기)
SPOT_Z = "27170610"
for h in zones[SPOT_Z]["hours"][:3]:
    if h["risk"] < 3:
        h["risk"], h["adjusted_at"] = 3, (NOW - timedelta(minutes=12)).isoformat()

explain_zones = []
for zid, z in zones.items():
    explain_zones.append({"id": zid, "name": name(zid), "hours": [{"hour": datetime.fromisoformat(h["target_at"]).hour, "risk": h["risk"],
                          "dir": W.DIRS[int(((h["wind_dir"] + 22.5) % 360) // 45)], "ws": h["wind_speed"], "source": None} for h in z["hours"]]})
texts = {z["id"]: F.fallback(z) for z in explain_zones}
by_agent = set()
# 에이전트가 쓴 것처럼 다듬은 글: 단계가 높은 동 몇 곳
for z in sorted(explain_zones, key=lambda z: -max(h["risk"] for h in z["hours"][:12]))[:6]:
    top = max(z["hours"][:12], key=lambda h: h["risk"])
    if top["risk"] < 3:
        continue
    texts[z["id"]] = {"reason": f"밤 {top['hour'] - 12 if top['hour'] > 12 else top['hour']}시쯤 바람이 약해지면서 염색산단 쪽 공기가 {z['name']}에 머물 것으로 보여요.",
                      "action": "창문을 닫아 두고, 늦은 밤 외출할 때는 마스크를 챙겨 주세요." if top["risk"] >= 4 else "환기는 낮에 짧게 해 주세요."}
    by_agent.add(z["id"])

sz = F.sensor_zones()
sp = F.sensor_points()
forecast = {"issued_at": issued.isoformat(), "kind": "예측", "label": model.get("label"),
            "report_spots": {SPOT_Z: [[35.885, 128.556], [35.887, 128.559]]},
            "zones": [{"zone_id": zid, "sensor": zid in sz, "sensor_xy": sp.get(zid, []), "hours": z["hours"], "past": z["past"],
                       "explanation": {"zone_id": zid, **texts[zid]}, "by_agent": zid in by_agent} for zid, z in zones.items()]}

# 지난 4주: 날마다 다른 바람으로 같은 모델을 돌린다
today0 = NOW.replace(hour=0, minute=0, second=0, microsecond=0)
DAYS = 28
start = today0 - timedelta(days=DAYS)
hist_rows = []
for d in range(DAYS):
    base_dir = rnd.choice([225, 250, 270, 290, 315, 315, 330, 45])
    for h in range(24):
        night = h < 8 or h > 18
        ws = max(0.2, rnd.gauss(0.7 if night else 1.6, 0.35))
        hist_rows.append({"tm": start + timedelta(days=d, hours=h), "wd": float((base_dir + rnd.gauss(0, 20)) % 360), "ws": round(ws, 1),
                          "sky": 1, "pty": 0, "ta": 3.0, "hm": 60.0})
hpreds = F.predict(F.snap(hist_rows), model)
SMELLS = ["chemical", "burnt", "sewage", "ironing", "food"]
history = {}
for zid in SERVICE:
    fc = [{"target_at": p["target_at"].isoformat(), "issued_at": (p["target_at"] - timedelta(hours=2)).isoformat(), "risk": p["base_risk"]}
          for p in hpreds if p["zone_id"] == zid]
    if zid in STORY:  # 시연 이야기: 바람이 잦은 밤마다 산단 둘레가 짙어진다(오늘 예보와 같은 모양)
        hot = {d for d in range(DAYS) if rnd.random() < 0.45}
        for f in fc:
            t = datetime.fromisoformat(f["target_at"])
            if (t - start).days in hot and (t.hour >= 21 or t.hour <= 3):
                f["risk"] = max(f["risk"], STORY[zid] if t.hour >= 22 or t.hour <= 1 else STORY[zid] - 1)
    reps = []
    for f in fc:
        if f["risk"] >= 3 and rnd.random() < (0.35 if zid in sz else 0.15):
            for k in range(rnd.randint(1, 3)):
                reps.append({"user_id": f"u{rnd.randint(1, 40)}", "occurred_at": f["target_at"], "smell": rnd.choice(SMELLS[:3])})
        elif rnd.random() < 0.01:
            reps.append({"user_id": f"u{rnd.randint(1, 40)}", "occurred_at": f["target_at"], "smell": rnd.choice(SMELLS)})
    import backend.odor_reports as R
    history[zid] = {"zone_id": zid, "days": list(reversed(R.history_days(fc, reps, start, DAYS)))}

OUT.mkdir(parents=True, exist_ok=True)
(OUT / "history").mkdir(exist_ok=True)
dump = lambda n, o: (OUT / n).write_text(json.dumps(o, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
dump("forecast.json", forecast)
dump("wind.json", wind)
for zid, h in history.items():
    dump(f"history/{zid}.json", h)
dump("zones.json", [{"id": z["id"], "name": z["name"], "gu": z["gu"], "service": True} for z in data["zones"]] +
     [{"id": zid, "name": name(zid), "gu": "", "service": False} for zid in zones if zid not in ZN])
shutil.copy2(ROOT / "backend/suspects.json", OUT / "suspects.json")

# 예보 정확도(운영 중 지난 7일 채점, verify.metrics 모양). 숫자는 시연용
def g(n, p, o):
    return {"n": n, "pred_rate": p, "obs_rate": o, "bias": round(p - o, 3)}
metrics = {"n": 812, "events": 74, "event_rate": 0.091,
           "model": {"hit_rate": 0.716, "false_alarm": 0.412, "accuracy": 0.902, "auc": 0.781},
           "never": {"hit_rate": 0.0, "false_alarm": None, "accuracy": 0.909},
           "level_error": {"n": 812, "mae": 0.41, "exact": 0.642, "within1": 0.951, "events": 74, "event_mae": 0.86, "event_bias": -0.38},
           "persistence": {"hit_rate": 0.554, "false_alarm": 0.446, "accuracy": 0.873, "n": 790},
           "groups": {"낮밤:낮": g(338, 0.071, 0.062), "낮밤:밤": g(474, 0.139, 0.112), "예보 시간:0~2시간": g(122, 0.098, 0.09),
                      "예보 시간:3~5시간": g(121, 0.107, 0.091), "예보 시간:6~11시간": g(240, 0.113, 0.093), "예보 시간:12시간 이상": g(329, 0.118, 0.089),
                      "풍향:북서": g(268, 0.149, 0.101), "풍향:서": g(176, 0.108, 0.097), "풍향:남서": g(141, 0.078, 0.085), "풍향:북": g(96, 0.073, 0.062)}}
content = {"grade": "좋음", "summary": "지난 7일 동안 냄새 의심 74번 가운데 53번을 미리 맞혔어요. '그대로 예측'보다 적중률이 높아요.",
           "claims": [{"group": "풍향:북서", "problem": "over", "text": "북서풍인 밤에는 실제보다 높게 예보하는 편이에요."},
                      {"group": "풍향:남서", "problem": "under", "text": "남서풍일 때는 조금 낮게 예보해요."}]}
live = {"kind": "live", "period_start": (NOW - timedelta(days=7)).isoformat(), "period_end": NOW.replace(minute=7).isoformat(), "metrics": metrics,
        "content": content, "meta": {"rule_grade": "좋음", "grade_match": True, "claims": [{**c, "correct": True} for c in content["claims"]], "claim_accuracy": 1.0},
        "created_at": NOW.replace(minute=7).isoformat()}
back = {**live, "kind": "backtest", "period_start": "2026-11-01T00:00:00+09:00", "period_end": "2026-11-30T23:00:00+09:00",
        "metrics": {**metrics, "n": 3360, "events": 301, "model": {"hit_rate": 0.684, "false_alarm": 0.431, "accuracy": 0.893, "auc": 0.762}}}
dump("verification.json", {"live": live, "backtest": back})

# 관리자 제보 목록(지어낸 제보). 반영됨 3건 = 비산7동 지금 3단계
KO = {"ironing": "다림질 냄새", "burnt": "타는 냄새", "sewage": "하수구 냄새", "food": "음식물 쓰레기 냄새", "chemical": "화학약품 냄새", "other": "기타"}
def rep(i, zid, smell, strength, mins, status, verdict, reason, memo=None, handled=None, note=None, code=None):
    t = (NOW - timedelta(minutes=mins)).isoformat()
    z = ZN[zid]
    return {"id": 9000 + i, "zone_id": zid, "smell": smell, "strength": strength, "forecast_risk": 2, "occurred_at": t, "created_at": t, "status": status,
            "ai_verdict": verdict, "ai_reason": reason,
            "ai_facts": {"sensor": "냄새 의심(H₂S)" if verdict == "ok" else ("이 동에는 센서가 없어요" if zid not in sz else "냄새 의심 아님"),
                         "wind": "남서풍 0.6m/s", "upwind_sources_percent": [["염색산단", 71], ["하수·폐수 처리 시설", 18]] if verdict != "suspect" else [["다른 산업단지", 12]],
                         "forecast_level_now": 2, "data_support": {"ok": "맞음", "unsure": "판단 어려움", "suspect": "안 맞음"}[verdict]},
            "handled_by": handled, "handled_at": (NOW - timedelta(minutes=max(mins - 3, 1))).isoformat() if handled else None,
            "handle_note": note, "reason_code": code, "zones": {"name": z["name"], "gu": z["gu"]},
            "report_details": {"score": strength * 2, "place": "out", "other_smell": None, "memo": memo}}
reports = [
    rep(1, "27170610", "chemical", 4, 14, "applied", "ok", "제보 시각 비산7동 센서에서 황화수소 냄새 의심 값이 잡혔고, 바람이 염색산단 쪽에서 불어와 제보와 맞아요.", "퇴근길에 시큼한 약품 냄새가 계속 났어요", "auto"),
    rep(2, "27170610", "chemical", 3, 19, "applied", "ok", "같은 시간 같은 동 제보가 이어지고 센서 값도 올라 믿을 만해요.", None, "auto"),
    rep(3, "27170610", "burnt", 3, 23, "applied", "ok", "바람 위쪽에 염색산단이 있어 냄새가 올 수 있는 때예요.", "창문 열어 두니 탄 냄새", "auto"),
    rep(4, "27170640", "chemical", 5, 41, "held", "unsure", "센서 값은 보통인데 세기를 가장 높게 골랐어요. 사람이 확인해 주세요.", "아이가 머리 아프다고 해요"),
    rep(5, "27170550", "sewage", 4, 58, "filtered", "suspect", "바람이 제보한 동 쪽으로 불지 않고 센서 값도 낮아요.", None),
    rep(6, "27230715", "food", 2, 75, "pending", "ok", "세기가 낮아 사람 수에만 넣었어요.", None),
    rep(7, "27170661", "chemical", 4, 96, "held", "unsure", "제보 자리가 산단 경계라 바람 영향이 애매해요.", "공장 쪽에서 매캐한 냄새"),
    rep(8, "27170675", "burnt", 3, 130, "dismissed", "suspect", "같은 계정이 여러 동에 잇따라 제보했어요.", None, "admin", "같은 시간 여러 동 제보라 반영하지 않았어요.", "duplicate"),
    rep(9, "27170620", "ironing", 2, 190, "applied", "ok", "평리1동 센서와 바람이 제보와 맞아요.", None, "admin", "확인 후 반영했어요."),
    rep(10, "27170610", "chemical", 4, 260, "dismissed", "suspect", "그 시각 바람이 반대쪽이었어요.", None, "admin", "그 시간 자료와 맞지 않아요.", "data_mismatch"),
    rep(11, "27230550", "sewage", 3, 420, "pending", "ok", "하수 처리 시설 쪽에서 바람이 불어와요.", None),
    rep(12, "27170630", "other", 2, 900, "dismissed", "suspect", "악취와 관계없는 내용이에요.", "담배 냄새", "admin", None, "unrelated"),
    rep(13, "27170640", "chemical", 4, 1500, "applied", "ok", "평리3동 센서 값이 높았어요.", None, "auto"),
]
dump("admin_reports.json", {"reports": reports, "need": 3})

# 리포트 이용(구청 담당자가 쓴 기능 기록). 부서는 지어낸 것
KINDS = ["make", "make", "weekly", "weekly", "weekly", "copy"]
DEPTS = ["서구청 환경관리과", "서구청 환경관리과", "서구청 기후대기팀", "북구청 환경위생과"]
usage = []
for d in range(28):
    for _ in range(rnd.randint(0, 6) + (3 if d % 7 in (1, 2) else 0)):
        t = NOW - timedelta(days=d, hours=rnd.randint(0, 9), minutes=rnd.randint(0, 59))
        usage.append({"kind": rnd.choice(KINDS), "at": t.isoformat(), "department": rnd.choice(DEPTS)})
dump("admin_usage.json", {"usage": sorted(usage, key=lambda u: u["at"], reverse=True)})
dump("admin_officers.json", {"officers": [
    {"login_id": "demo-seogu", "name": "데모 담당자", "department": "서구청 환경관리과", "active": True, "created_at": "2026-12-02T10:00:00+09:00"},
    {"login_id": "demo-seogu2", "name": "데모 담당자2", "department": "서구청 기후대기팀", "active": True, "created_at": "2026-12-05T14:20:00+09:00"},
    {"login_id": "demo-bukgu", "name": "데모 담당자3", "department": "북구청 환경위생과", "active": False, "created_at": "2026-12-09T09:30:00+09:00"}]})
print("zones", len(zones), "levels now", {name(z): v["hours"][0]["risk"] for z, v in zones.items() if z in ZN})
print("max next 20h", {name(z): max(h["risk"] for h in v["hours"]) for z, v in zones.items() if z in ZN})

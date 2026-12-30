window.BOARD = {
 "w": 2550,
 "h": 2200,
 "nodes": [
  {
   "id": "lstart",
   "img": "shots/start.jpg",
   "x": 60,
   "y": 130,
   "w": 480,
   "h": 300,
   "label": "시작 화면",
   "group": "웹 · 강의자 — 자료 업로드 → 강의 · 자막"
  },
  {
   "id": "lup",
   "img": "shots/l-upload.jpg",
   "x": 690,
   "y": 130,
   "w": 480,
   "h": 300,
   "label": "강의자료 업로드 · 인식 · 번역",
   "group": "웹 · 강의자 — 자료 업로드 → 강의 · 자막"
  },
  {
   "id": "llive",
   "img": "shots/l-live.jpg",
   "x": 1320,
   "y": 130,
   "w": 480,
   "h": 300,
   "label": "강의 시작 · 슬라이드",
   "group": "웹 · 강의자 — 자료 업로드 → 강의 · 자막"
  },
  {
   "id": "lsub",
   "img": "shots/l-sub.jpg",
   "x": 1950,
   "y": 130,
   "w": 480,
   "h": 300,
   "label": "실시간 자막",
   "group": "웹 · 강의자 — 자료 업로드 → 강의 · 자막"
  },
  {
   "id": "lcur",
   "img": "shots/l-cursor.jpg",
   "x": 60,
   "y": 680,
   "w": 480,
   "h": 300,
   "label": "커서 스팟라이트 · 판서",
   "group": "웹 · 강의자 — 판서 · 화면 공유"
  },
  {
   "id": "lshare",
   "img": "shots/l-share.jpg",
   "x": 690,
   "y": 680,
   "w": 480,
   "h": 300,
   "label": "화면 공유",
   "group": "웹 · 강의자 — 판서 · 화면 공유"
  },
  {
   "id": "lend",
   "img": "shots/l-summary.jpg",
   "x": 1320,
   "y": 680,
   "w": 480,
   "h": 300,
   "label": "마지막 장 · 채팅 질문",
   "group": "웹 · 강의자 — 판서 · 화면 공유"
  },
  {
   "id": "sstart",
   "img": "shots/start.jpg",
   "x": 60,
   "y": 1230,
   "w": 480,
   "h": 300,
   "label": "이름 · 언어 고르기",
   "group": "웹 · 수강자 — 입장 → 번역 슬라이드 · 자막"
  },
  {
   "id": "swait",
   "img": "shots/s-wait.jpg",
   "x": 690,
   "y": 1230,
   "w": 480,
   "h": 300,
   "label": "강의 시작 대기",
   "group": "웹 · 수강자 — 입장 → 번역 슬라이드 · 자막"
  },
  {
   "id": "slive",
   "img": "shots/s-live.jpg",
   "x": 1320,
   "y": 1230,
   "w": 480,
   "h": 300,
   "label": "번역 슬라이드",
   "group": "웹 · 수강자 — 입장 → 번역 슬라이드 · 자막"
  },
  {
   "id": "ssub",
   "img": "shots/s-sub.jpg",
   "x": 1950,
   "y": 1230,
   "w": 480,
   "h": 300,
   "label": "영어 자막 · 실시간 자막 목록",
   "group": "웹 · 수강자 — 입장 → 번역 슬라이드 · 자막"
  },
  {
   "id": "scur",
   "img": "shots/s-cursor.jpg",
   "x": 60,
   "y": 1780,
   "w": 480,
   "h": 300,
   "label": "커서 · 판서 동기화",
   "group": "웹 · 수강자 — 판서 · 화면 공유 동기화"
  },
  {
   "id": "sshare",
   "img": "shots/s-share.jpg",
   "x": 690,
   "y": 1780,
   "w": 480,
   "h": 300,
   "label": "공유 화면 전환",
   "group": "웹 · 수강자 — 판서 · 화면 공유 동기화"
  },
  {
   "id": "spause",
   "img": "shots/s-pause.jpg",
   "x": 1320,
   "y": 1780,
   "w": 480,
   "h": 300,
   "label": "일시정지 안내",
   "group": "웹 · 수강자 — 판서 · 화면 공유 동기화"
  }
 ],
 "edges": [
  {
   "from": "lstart",
   "to": "lup",
   "label": "강의자로 시작"
  },
  {
   "from": "lup",
   "to": "llive",
   "label": "강의 시작"
  },
  {
   "from": "llive",
   "to": "lsub",
   "label": "말하기"
  },
  {
   "from": "lsub",
   "to": "lcur",
   "label": "다음 장"
  },
  {
   "from": "lcur",
   "to": "lshare",
   "label": "화면 공유"
  },
  {
   "from": "lshare",
   "to": "lend",
   "label": "자료로"
  },
  {
   "from": "lend",
   "to": "sstart",
   "label": "수강자 화면"
  },
  {
   "from": "sstart",
   "to": "swait",
   "label": "강의 참여"
  },
  {
   "from": "swait",
   "to": "slive",
   "label": "강의 시작"
  },
  {
   "from": "slive",
   "to": "ssub",
   "label": "강의자 발화"
  },
  {
   "from": "ssub",
   "to": "scur",
   "label": "판서"
  },
  {
   "from": "scur",
   "to": "sshare",
   "label": "화면 공유"
  },
  {
   "from": "sshare",
   "to": "spause",
   "label": "일시정지"
  }
 ],
 "groups": [
  {
   "name": "웹 · 강의자 — 자료 업로드 → 강의 · 자막",
   "x": 0,
   "y": 0,
   "w": 2490,
   "h": 490
  },
  {
   "name": "웹 · 강의자 — 판서 · 화면 공유",
   "x": 0,
   "y": 550,
   "w": 1860,
   "h": 490
  },
  {
   "name": "웹 · 수강자 — 입장 → 번역 슬라이드 · 자막",
   "x": 0,
   "y": 1100,
   "w": 2490,
   "h": 490
  },
  {
   "name": "웹 · 수강자 — 판서 · 화면 공유 동기화",
   "x": 0,
   "y": 1650,
   "w": 1860,
   "h": 490
  }
 ]
};

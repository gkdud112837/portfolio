window.BOARD = {
 "w": 2730,
 "h": 882,
 "nodes": [
  {
   "id": "splash",
   "img": "shots/splash.jpg",
   "x": 60,
   "y": 130,
   "w": 300,
   "h": 632,
   "label": "스플래시",
   "group": "앱 · 시작 → 홈 → 게시판 → 도감 (진행 중)"
  },
  {
   "id": "login",
   "img": "shots/login.jpg",
   "x": 510,
   "y": 130,
   "w": 300,
   "h": 632,
   "label": "소셜 로그인",
   "group": "앱 · 시작 → 홈 → 게시판 → 도감 (진행 중)"
  },
  {
   "id": "home",
   "img": "shots/home.jpg",
   "x": 960,
   "y": 130,
   "w": 300,
   "h": 632,
   "label": "홈 · 나의 최대어 · 출조 기록",
   "group": "앱 · 시작 → 홈 → 게시판 → 도감 (진행 중)"
  },
  {
   "id": "board",
   "img": "shots/board.jpg",
   "x": 1410,
   "y": 130,
   "w": 300,
   "h": 632,
   "label": "게시판 · 조황 · 팁",
   "group": "앱 · 시작 → 홈 → 게시판 → 도감 (진행 중)"
  },
  {
   "id": "dex",
   "img": "shots/dex.jpg",
   "x": 1860,
   "y": 130,
   "w": 300,
   "h": 632,
   "label": "도감 · 획득 어종 도장",
   "group": "앱 · 시작 → 홈 → 게시판 → 도감 (진행 중)"
  },
  {
   "id": "detail",
   "img": "shots/detail.jpg",
   "x": 2310,
   "y": 130,
   "w": 300,
   "h": 632,
   "label": "도감 상세 · 나의 기록",
   "group": "앱 · 시작 → 홈 → 게시판 → 도감 (진행 중)"
  }
 ],
 "edges": [
  {
   "from": "splash",
   "to": "login",
   "label": ""
  },
  {
   "from": "login",
   "to": "home",
   "label": "카카오 로그인"
  },
  {
   "from": "home",
   "to": "board",
   "label": "게시판 탭"
  },
  {
   "from": "board",
   "to": "dex",
   "label": "도감 탭"
  },
  {
   "from": "dex",
   "to": "detail",
   "label": "어종 누르기"
  }
 ],
 "groups": [
  {
   "name": "앱 · 시작 → 홈 → 게시판 → 도감 (진행 중)",
   "x": 0,
   "y": 0,
   "w": 2670,
   "h": 822
  }
 ]
};

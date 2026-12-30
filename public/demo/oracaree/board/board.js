window.BOARD = {
 "w": 3180,
 "h": 1764,
 "nodes": [
  {
   "id": "home",
   "img": "shots/home.jpg",
   "x": 60,
   "y": 130,
   "w": 300,
   "h": 632,
   "label": "홈 · 무인 택시 부르기",
   "group": "앱 · 호출 → 탑승 위치 → 도착지 → 경로 · 요금"
  },
  {
   "id": "pks",
   "img": "shots/pickup-search.jpg",
   "x": 510,
   "y": 130,
   "w": 300,
   "h": 632,
   "label": "탑승 위치 검색",
   "group": "앱 · 호출 → 탑승 위치 → 도착지 → 경로 · 요금"
  },
  {
   "id": "pk",
   "img": "shots/pickup.jpg",
   "x": 960,
   "y": 130,
   "w": 300,
   "h": 632,
   "label": "탑승 위치 지정",
   "group": "앱 · 호출 → 탑승 위치 → 도착지 → 경로 · 요금"
  },
  {
   "id": "dest",
   "img": "shots/dest.jpg",
   "x": 1410,
   "y": 130,
   "w": 300,
   "h": 632,
   "label": "도착지 설정",
   "group": "앱 · 호출 → 탑승 위치 → 도착지 → 경로 · 요금"
  },
  {
   "id": "route",
   "img": "shots/route.jpg",
   "x": 1860,
   "y": 130,
   "w": 300,
   "h": 632,
   "label": "경로 · 예상 금액 확인",
   "group": "앱 · 호출 → 탑승 위치 → 도착지 → 경로 · 요금"
  },
  {
   "id": "srch",
   "img": "shots/searching.jpg",
   "x": 60,
   "y": 1012,
   "w": 300,
   "h": 632,
   "label": "근처 택시 찾는 중",
   "group": "앱 · 배차 → 운행 → 도착 · 자동 결제"
  },
  {
   "id": "come",
   "img": "shots/coming.jpg",
   "x": 510,
   "y": 1012,
   "w": 300,
   "h": 632,
   "label": "택시가 탑승지로 이동",
   "group": "앱 · 배차 → 운행 → 도착 · 자동 결제"
  },
  {
   "id": "arr",
   "img": "shots/arrived.jpg",
   "x": 960,
   "y": 1012,
   "w": 300,
   "h": 632,
   "label": "도착 알림 · 탑승 완료",
   "group": "앱 · 배차 → 운행 → 도착 · 자동 결제"
  },
  {
   "id": "ride",
   "img": "shots/riding.jpg",
   "x": 1410,
   "y": 1012,
   "w": 300,
   "h": 632,
   "label": "목적지까지 운행 · 실시간 위치",
   "group": "앱 · 배차 → 운행 → 도착 · 자동 결제"
  },
  {
   "id": "push",
   "img": "shots/push.jpg",
   "x": 1860,
   "y": 1012,
   "w": 300,
   "h": 632,
   "label": "결제 안내 푸시",
   "group": "앱 · 배차 → 운행 → 도착 · 자동 결제"
  },
  {
   "id": "done",
   "img": "shots/done.jpg",
   "x": 2310,
   "y": 1012,
   "w": 300,
   "h": 632,
   "label": "도착 · 자동 결제 2,500원",
   "group": "앱 · 배차 → 운행 → 도착 · 자동 결제"
  },
  {
   "id": "end",
   "img": "shots/home-end.jpg",
   "x": 2760,
   "y": 1012,
   "w": 300,
   "h": 632,
   "label": "결제 완료 알림 · 최근 목적지",
   "group": "앱 · 배차 → 운행 → 도착 · 자동 결제"
  }
 ],
 "edges": [
  {
   "from": "home",
   "to": "pks",
   "label": "지금 호출하기"
  },
  {
   "from": "pks",
   "to": "pk",
   "label": "검색 결과 고르기"
  },
  {
   "from": "pk",
   "to": "dest",
   "label": "이 위치에서 탑승"
  },
  {
   "from": "dest",
   "to": "route",
   "label": "도착지로 설정"
  },
  {
   "from": "route",
   "to": "srch",
   "label": "호출하기"
  },
  {
   "from": "srch",
   "to": "come",
   "label": "배차"
  },
  {
   "from": "come",
   "to": "arr",
   "label": "탑승지 도착"
  },
  {
   "from": "arr",
   "to": "ride",
   "label": "탑승 완료"
  },
  {
   "from": "ride",
   "to": "push",
   "label": "목적지 근처"
  },
  {
   "from": "push",
   "to": "done",
   "label": "도착"
  },
  {
   "from": "done",
   "to": "end",
   "label": "홈으로"
  }
 ],
 "groups": [
  {
   "name": "앱 · 호출 → 탑승 위치 → 도착지 → 경로 · 요금",
   "x": 0,
   "y": 0,
   "w": 2220,
   "h": 822
  },
  {
   "name": "앱 · 배차 → 운행 → 도착 · 자동 결제",
   "x": 0,
   "y": 882,
   "w": 3120,
   "h": 822
  }
 ]
};

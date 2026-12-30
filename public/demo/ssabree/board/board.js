window.BOARD = {
 "w": 2280,
 "h": 2646,
 "nodes": [
  {
   "id": "login",
   "img": "shots/login.jpg",
   "x": 60,
   "y": 130,
   "w": 300,
   "h": 632,
   "label": "로그인",
   "group": "앱 · 로그인 → 홈 → 게시판"
  },
  {
   "id": "home",
   "img": "shots/home.jpg",
   "x": 510,
   "y": 130,
   "w": 300,
   "h": 632,
   "label": "홈 · 모집 배너 · 점심 메뉴",
   "group": "앱 · 로그인 → 홈 → 게시판"
  },
  {
   "id": "board",
   "img": "shots/board.jpg",
   "x": 960,
   "y": 130,
   "w": 300,
   "h": 632,
   "label": "게시판 · Hot · 공지",
   "group": "앱 · 로그인 → 홈 → 게시판"
  },
  {
   "id": "post",
   "img": "shots/post.jpg",
   "x": 1410,
   "y": 130,
   "w": 300,
   "h": 632,
   "label": "게시글 · 투표 · 댓글",
   "group": "앱 · 로그인 → 홈 → 게시판"
  },
  {
   "id": "write",
   "img": "shots/write.jpg",
   "x": 1860,
   "y": 130,
   "w": 300,
   "h": 632,
   "label": "글 작성",
   "group": "앱 · 로그인 → 홈 → 게시판"
  },
  {
   "id": "group",
   "img": "shots/group.jpg",
   "x": 60,
   "y": 1012,
   "w": 300,
   "h": 632,
   "label": "그룹 찾기 · 프로젝트 / 스터디",
   "group": "앱 · 그룹 찾기 → 지원 → 나의 그룹"
  },
  {
   "id": "glist",
   "img": "shots/glist.jpg",
   "x": 510,
   "y": 1012,
   "w": 300,
   "h": 632,
   "label": "스터디 모집 목록",
   "group": "앱 · 그룹 찾기 → 지원 → 나의 그룹"
  },
  {
   "id": "gdetail",
   "img": "shots/gdetail.jpg",
   "x": 960,
   "y": 1012,
   "w": 300,
   "h": 632,
   "label": "모집 상세",
   "group": "앱 · 그룹 찾기 → 지원 → 나의 그룹"
  },
  {
   "id": "apply",
   "img": "shots/apply.jpg",
   "x": 1410,
   "y": 1012,
   "w": 300,
   "h": 632,
   "label": "지원서 · 내 포트폴리오",
   "group": "앱 · 그룹 찾기 → 지원 → 나의 그룹"
  },
  {
   "id": "mygroups",
   "img": "shots/mygroups.jpg",
   "x": 1860,
   "y": 1012,
   "w": 300,
   "h": 632,
   "label": "나의 그룹",
   "group": "앱 · 그룹 찾기 → 지원 → 나의 그룹"
  },
  {
   "id": "chats",
   "img": "shots/chats.jpg",
   "x": 60,
   "y": 1894,
   "w": 300,
   "h": 632,
   "label": "쪽지 목록",
   "group": "앱 · 쪽지 → 알림"
  },
  {
   "id": "chat",
   "img": "shots/chat.jpg",
   "x": 510,
   "y": 1894,
   "w": 300,
   "h": 632,
   "label": "실시간 쪽지",
   "group": "앱 · 쪽지 → 알림"
  },
  {
   "id": "noti",
   "img": "shots/noti.jpg",
   "x": 960,
   "y": 1894,
   "w": 300,
   "h": 632,
   "label": "알림함",
   "group": "앱 · 쪽지 → 알림"
  }
 ],
 "edges": [
  {
   "from": "login",
   "to": "home",
   "label": "로그인"
  },
  {
   "from": "home",
   "to": "board",
   "label": "게시판 탭"
  },
  {
   "from": "board",
   "to": "post",
   "label": "글 누르기"
  },
  {
   "from": "post",
   "to": "write",
   "label": "글쓰기"
  },
  {
   "from": "write",
   "to": "group",
   "label": "그룹 찾기 탭"
  },
  {
   "from": "group",
   "to": "glist",
   "label": "스터디"
  },
  {
   "from": "glist",
   "to": "gdetail",
   "label": "모집글 누르기"
  },
  {
   "from": "gdetail",
   "to": "apply",
   "label": "지원하기"
  },
  {
   "from": "apply",
   "to": "mygroups",
   "label": "지원 후"
  },
  {
   "from": "mygroups",
   "to": "chats",
   "label": "쪽지 탭"
  },
  {
   "from": "chats",
   "to": "chat",
   "label": "대화 누르기"
  },
  {
   "from": "chat",
   "to": "noti",
   "label": "알림 확인"
  }
 ],
 "groups": [
  {
   "name": "앱 · 로그인 → 홈 → 게시판",
   "x": 0,
   "y": 0,
   "w": 2220,
   "h": 822
  },
  {
   "name": "앱 · 그룹 찾기 → 지원 → 나의 그룹",
   "x": 0,
   "y": 882,
   "w": 2220,
   "h": 822
  },
  {
   "name": "앱 · 쪽지 → 알림",
   "x": 0,
   "y": 1764,
   "w": 1320,
   "h": 822
  }
 ]
};

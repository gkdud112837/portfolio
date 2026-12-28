---
name: portfolio
description: 이하영 커리어 위키(wiki/)를 원본으로 포트폴리오(hy_gkdud.html)와 이력서(resume.html)를 만들거나 고친다. "포트폴리오 반영", "apply", "새 프로젝트 추가", "이력서 갱신", "위키 정리", 프로젝트 폴더 경로를 주며 "넣어줘"라고 할 때 사용.
---

# 포트폴리오 스킬

원본은 항상 `wiki/`다. HTML을 먼저 고치지 말고, 위키를 고친 뒤 위키에서 HTML로 옮긴다.

## 1. 새 프로젝트를 받았을 때 (경로를 받음)

1. 저장소의 `README.md`, `CLAUDE.md`/`AGENTS.md`, `docs/`, `.github/readme/`(화면 캡처)를 읽는다.
2. 내 몫은 커밋으로 확인한다: `git -C <경로> log --no-merges --author=gkdud112837 --format='%ad %s' --date=short`
   (작성자 이름 `lhy`도 같은 사람). 팀원별 커밋 수: `git shortlog -sn --no-merges`.
3. 공개 여부 확인: `curl -s -o /dev/null -w '%{http_code}' https://api.github.com/repos/<owner>/<repo>` — 404면 비공개, `links.github`를 비운다. 배포 주소도 200인지 확인한다.
4. `wiki/projects/_template.md`를 복사해 `wiki/projects/<id>.md`를 채운다. 모르는 칸은 비운다. 숫자는 README · 커밋에 있는 것만.
5. 화면 파일을 `public/demo/<id>/`로 복사하고 `media:`에 적는다. (`.gitignore`가 `public/demo/`만 올리게 되어 있다.)
6. 문제 해결 이야기(트러블슈팅)는 `fix`·`feat` 커밋 본문에서 고른다. 증상 → 원인 → 해결 → 숫자 순서.

## 2. 위키 → 포트폴리오 반영 (apply)

`hy_gkdud.html`은 base64 이미지가 박혀 있어 3MB가 넘는다. 통째로 읽지 말고 grep으로 필요한 줄만 본다:
`sed -E 's/base64,[A-Za-z0-9+\/=]{100,}/base64,…/g' hy_gkdud.html > "$TEMP/p.html"` 후 `grep -n`.

- 프로젝트 하나 = `<article class="project <id>" id="project-<id>">`. 기존 article(살피 · 숨길)을 복사해 구조를 그대로 쓴다:
  `.project-cover`(색 · 제목 · 캐릭터 · 데모) / `.project-info`(제목 · proj-metrics · 프로젝트 개요 · 역할 — 기여도 % 는 `.contrib`로 강조, 팀 표 · 설명 목록 없음) / `.trouble-card` / 그림(흐름 보드 · 서비스 구조 · 화면 구성 · AI 처리 흐름)은 `.proj-figs`로 트러블 슈팅 바로 아래(닫힌 카드에선 숨김).
- 카드 배너 · 펼치기는 JS가 `.project-cover`에서 자동으로 만든다. 따로 만들지 않는다.
- **데모는 모두 왼쪽(`.project-cover`)에만** 둔다. 오른쪽(`.project-info`)에는 화면 캡처를 다시 넣지 않는다.
- 사진을 나열하지 않는다. 실제 서비스를 조작한 단계별 캡처 + 누른 자리 + 단계 자막으로 자동 재생하는 데모로 만든다.
  예: 살피 `public/demo/salpi/index.html`, 공용 재생기 `public/demo/player.html#<프로젝트>/<화면>` (예: `#soomgil/web`, `#salpi/app`, 타임라인은 `public/demo/<프로젝트>/flows/<화면>.js`)
  (캡처: `scripts/capture_demo.py`, 배포 사이트가 멈춰 있으면 프로젝트를 로컬에서 띄워 캡처).
- 웹 데모는 `laptop-frame` 안 `data-demo data-src=... data-w data-h`, 폰 데모는 `phone-wrap--bare` + `phone-shell` + `demo-embed--bare`(440 × 880). 전체보기 버튼은 JS가 자동으로 붙인다.
- 순서: 주 사용자 웹 → 관리자 화면 → 담당자 화면 → 모바일 앱.
- 첫 화면(`#intro`)의 4단계(문제 찾기 · AI로 풀기 · 검증하기 · 끝까지 운영)는 `wiki/profile.md` 표가 근거다. 항목마다 `<a class="work-link" href="#project-<id>">`로 프로젝트에 연결한다.
- 포트폴리오는 둘: 개발자용 `hy_gkdud.html`(주소 `/`)과 PM/PO + 개발용 `hy_gkdud_pm.html`(주소 `/pm`). PM용은 직접 고치지 않음. `hy_gkdud.html`의 `<!--@pm:이름-->` 자리를 `scripts/pm_blocks.html` 블록으로 바꿔 `python -X utf8 scripts/build_pm.py`가 만듦. 개발자용을 고칠 때마다 다시 실행. 기획을 안 한 프로젝트는 `build_pm.py`의 `PM_SKIP`으로 PM용에서 뺌 (오라카이 · 황금어장 기획 내용은 사용자가 나중에 줌).
- 한 줄 소개 + 핵심 4가지가 인트로 말풍선 → 핵심 역량 카드에 같은 제목 · 같은 순서로 이어져야 함. 축은 집요함 · 책임감. 개발자용: 원인이 나올 때까지 파고듦 → 고치기 전에 먼저 잼 → 배포 후까지 책임짐 → 만들기 전에 문제부터 확인함. PM용: 현장에서 진짜 문제를 찾음 → 없는 자료는 직접 구함 → 숫자로 고객 · 범위 · 수익을 정함 → 운영까지 책임짐.
- 섹션 순서: 인트로 → 프로필(`#strength`: 프로필 카드 가로 전체, 사진 아래 연락처 · 스택, 오른쪽은 학력(가로 전체) → 교육 경험(가로 전체, 과정마다 이름 / - 기간 / - 커리큘럼 줄줄이) → 자격 및 경력 + 특허 | 프로젝트 + 수상 (따로 칸을 만들지 않고 카드 안에) → 스킬 `#skills` 아이콘 + 상/중, 상 = 혼자 구현 가능 · 중 = 프로젝트에서 사용) → 핵심 역량(4가지 + 협업 및 소통 역량: 팀 프로젝트에서 일한 방식 4가지(질문 · 공유 · 조율 · 공통 구조 먼저), 프로젝트 사례로) → (PM용만 `#planning` 기획 사례 + 살피 소개 영상) → `#projects` → 연락처.
- 프로젝트 순서: 번역의 민족 → 오라카이 → 살피 → 숨길 → 싸브리타임 → 황금어장 (한 목록, "전체 프로젝트"). 주요 · 기타 프로젝트 나누기는 PPT에서만. 카드마다 `proj-detail` 맨 앞에 프로젝트 개요 표(개요 · 기술 스택 · 역할 · 주요 특징 쓴 것/한 것/수상 · 리뷰). 이미지 + 설명은 PPT용, HTML은 데모 그대로.
- 개발자용 `#projects` 맨 위 책상(`<!--@pm:desk-->`, PM용은 빈 블록): 물건(PM/PO · 웹 · 모바일 · AI)을 누르면 바로 아래 `.desk-panel` 에 그 분야 내용이 펼쳐지고, 다시 누르면 접힘. 덮는 상세 페이지(열고 닫기)는 쓰지 않음. 관련 프로젝트는 `#project-아이디` 링크로 아래 카드를 펼침.
- 기술 나열 섹션 · 누구나 하는 내용(예: AI로 빠르게 만듦)은 넣지 않음. 기술은 프로필 Stack · 스킬 아이콘과 프로젝트 안에서만. AI가 대신 못 하는 것(현장 조사 · 판단 · 원인 추적 · 책임)을 앞세움.
- 프로젝트 카드마다 서비스 한 줄 아래 `.cover-solve` 한 줄: "고민 → 해결(숫자)". 닫힌 카드 배너에 '해결' 배지로 보임. 트러블 슈팅은 각 프로젝트의 `.trouble-card`에만.
- 수상은 '몇 팀 중 몇 위'로 적음.
- 백엔드 · 프론트 · 기획은 따로 섹션을 만들지 않고 **프로젝트 article 안**에 넣는다. 순서: `.project-hero` → `.proj-plan` → `.proj-arch` → `.trouble-card`.
  - 표지 `.project-index` 끝에 `<span class="cover-scope">기획 · 풀스택</span>` 처럼 맡은 범위(기획 / 풀스택 / 백엔드 / 프론트).
  - `.proj-plan`(기획 · PM, 기획한 프로젝트만): "내가 던진 질문과 결정" Q1~Q4(질문 → 근거 숫자 → 결정), 자료 조사 · 데이터 수집, 시장 분석(TAM · SAM · SOM 원), 전망 · 다음 단계. 근거는 최종발표 · 질의응답 자료, 없으면 비워 두고 사용자에게 묻는다.
  - `.proj-arch`: `.pa-scope`(풀스택 / 백엔드 · AI / 프론트) 아래 `.pa-part` 를 맡은 만큼. 각 부분에 `.pa-own`(내 담당 / 팀원 담당)과 `.pa-why`(왜 이렇게 설계했나 2~3줄).
    - 백엔드: 움직이는 그림(`data-diag="<id>"`, `public/demo/<id>/arch.html?embed=arch|flow|seq`) + API 묶음별 수 · 공통 규칙. 그림은 `scripts/build_arch.py`가 살피 최종산출물의 그림 엔진으로 만든다.
    - 프론트: `.fa-pipe`(칸 4개, 점이 지나가며 칸이 차례로 떠오름) + `.fa-back` + `.fa-chips`, 사용자 흐름 보드가 있으면 `public/demo/<id>/board/`(`.shot`, 긴 보드는 `board-tall data-tall`).
  - 트러블 슈팅은 따로 섹션 없이 각 프로젝트 카드 안 `.trouble-card`로만 보여 줌.
  - 최종산출물(화면설계서 · API 설계서 · 아키텍처)을 근거로 쓴다. 비밀키 · .env · firebase json 은 열지도 싣지도 않는다.
- 담당과 팀 몫을 나눠 쓴다(`역할` 칸 = 내 몫, `팀` 칸 = 팀원별).
- 쓰기 규칙은 `PORTFOLIO_GUIDE.md`를 따른다(수식어 금지, 숫자 · 사실, 한 줄 = 한 사실, **모든 글은 개조식** — 끝나면 `scripts/gaejo.py` 실행).

## 3. 이력서

`python -X utf8 scripts/build_resume.py` → `resume.html`. 위키만 고치고 다시 실행한다. resume.html을 직접 고치지 않는다.

## 4. 끝내기 전 확인

- 브라우저로 `hy_gkdud.html`을 열어 새 카드가 펼쳐지는지, 화면 크게 보기가 열리는지, `#project-<id>` 링크가 그 카드를 여는지 본다.
- 개인정보(전화번호 · 키) 노출, 비공개 저장소 링크가 없는지 확인한다.
- `main` 브랜치에 push하면 Netlify가 배포한다(사이트 설정의 Production branch가 main인지 한 번 확인).

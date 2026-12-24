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
  `.project-cover`(색 · 제목 · 캐릭터 · 데모) / `.project-info`(제목 · proj-lead · proj-metrics · 프로젝트 정보 · 역할 · 팀) / `.trouble-card`.
- 카드 배너 · 펼치기는 JS가 `.project-cover`에서 자동으로 만든다. 따로 만들지 않는다.
- **데모는 모두 왼쪽(`.project-cover`)에만** 둔다. 오른쪽(`.project-info`)에는 화면 캡처를 다시 넣지 않는다.
- 사진을 나열하지 않는다. 실제 서비스를 조작한 단계별 캡처 + 누른 자리 + 단계 자막으로 자동 재생하는 데모로 만든다.
  예: 살피 `public/demo/salpi/index.html`, 공용 재생기 `public/demo/player.html#<프로젝트>/<화면>` (예: `#soomgil/web`, `#salpi/app`, 타임라인은 `public/demo/<프로젝트>/flows/<화면>.js`)
  (캡처: `scripts/capture_demo.py`, 배포 사이트가 멈춰 있으면 프로젝트를 로컬에서 띄워 캡처).
- 웹 데모는 `laptop-frame` 안 `data-demo data-src=... data-w data-h`, 폰 데모는 `phone-wrap--bare` + `phone-shell` + `demo-embed--bare`(440 × 880). 전체보기 버튼은 JS가 자동으로 붙인다.
- 순서: 주 사용자 웹 → 관리자 화면 → 담당자 화면 → 모바일 앱.
- 첫 화면(`#intro`)의 4단계(문제 찾기 · AI로 풀기 · 검증하기 · 끝까지 운영)는 `wiki/profile.md` 표가 근거다. 항목마다 `<a class="work-link" href="#project-<id>">`로 프로젝트에 연결한다.
- 섹션 순서: 인트로(말풍선 4개) → 자기소개 → 강점 → `#projects` → `#troubles` → 기술 스택 → 팀업 후기.
- `#projects` 맨 위는 책상 이미지(`public/exp/desk.webp`, 배경 투명 · `scripts/cut_desk.py`): 기획 자료 = PM/PO, 컴퓨터 = 웹, 휴대폰 = 모바일, 미어캣 = AI. 누르면 `.xp-page` 상세 페이지(화면 전체)가 열림. 각 페이지 = 한눈에 숫자 → 방식/사례(PM: 문제를 찾은 과정 · 자료 조사 방법 · 결정, AI: 문제 → AI 도입 → 결과, 웹/모바일: 프로젝트마다 범위 배지 · 맡은 일 · 해결한 문제 · 사용 기술) → 관련 프로젝트. 관련 프로젝트는 `data-ids`의 실제 카드를 열 때 옮겨 오고 닫으면 제자리로 돌려놓음. 웹앱(살피 · 숨길)은 웹 · 모바일 둘 다. AI 상세(활용 / 학습 / 활용 모델)는 `#ai` 페이지 안, FAB의 AI 경험 링크가 그 페이지를 엶. 오라카이 · 황금어장 기획 사례는 사용자가 나중에 추가.
- 백엔드 · 프론트 · 기획은 따로 섹션을 만들지 않고 **프로젝트 article 안**에 넣는다. 순서: `.project-hero` → `.proj-plan` → `.proj-arch` → `.trouble-card`.
  - 표지 `.project-index` 끝에 `<span class="cover-scope">기획 · 풀스택</span>` 처럼 맡은 범위(기획 / 풀스택 / 백엔드 / 프론트).
  - `.proj-plan`(기획 · PM, 기획한 프로젝트만): "내가 던진 질문과 결정" Q1~Q4(질문 → 근거 숫자 → 결정), 자료 조사 · 데이터 수집, 시장 분석(TAM · SAM · SOM 원), 전망 · 다음 단계. 근거는 최종발표 · 질의응답 자료, 없으면 비워 두고 사용자에게 묻는다.
  - `.proj-arch`: `.pa-scope`(풀스택 / 백엔드 · AI / 프론트) 아래 `.pa-part` 를 맡은 만큼. 각 부분에 `.pa-own`(내 담당 / 팀원 담당)과 `.pa-why`(왜 이렇게 설계했나 2~3줄).
    - 백엔드: 움직이는 그림(`data-diag="<id>"`, `public/demo/<id>/arch.html?embed=arch|flow|seq`) + API 묶음별 수 · 공통 규칙. 그림은 `scripts/build_arch.py`가 살피 최종산출물의 그림 엔진으로 만든다.
    - 프론트: `.fa-pipe`(칸 4개, 점이 지나가며 칸이 차례로 떠오름) + `.fa-back` + `.fa-chips`, 사용자 흐름 보드가 있으면 `public/demo/<id>/board/`(`.shot`, 긴 보드는 `board-tall data-tall`).
  - `#troubles`: 프로젝트마다 `tb-card` 하나(문제 → 원인 → 해결 + 결과 전후 숫자 막대), `#project-<id>` 로 자세히 링크. 숫자가 없으면 전후 말로만, 숫자를 지어내지 않는다.
  - 최종산출물(화면설계서 · API 설계서 · 아키텍처)을 근거로 쓴다. 비밀키 · .env · firebase json 은 열지도 싣지도 않는다.
- 담당과 팀 몫을 나눠 쓴다(`역할` 칸 = 내 몫, `팀` 칸 = 팀원별).
- 쓰기 규칙은 `PORTFOLIO_GUIDE.md`를 따른다(수식어 금지, 숫자 · 사실, 한 줄 = 한 사실, **모든 글은 개조식** — 끝나면 `scripts/gaejo.py` 실행).

## 3. 이력서

`python -X utf8 scripts/build_resume.py` → `resume.html`. 위키만 고치고 다시 실행한다. resume.html을 직접 고치지 않는다.

## 4. 끝내기 전 확인

- 브라우저로 `hy_gkdud.html`을 열어 새 카드가 펼쳐지는지, 화면 크게 보기가 열리는지, `#project-<id>` 링크가 그 카드를 여는지 본다.
- 개인정보(전화번호 · 키) 노출, 비공개 저장소 링크가 없는지 확인한다.
- `main` 브랜치에 push하면 Netlify가 배포한다(사이트 설정의 Production branch가 main인지 한 번 확인).

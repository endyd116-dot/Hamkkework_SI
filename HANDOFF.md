# 📦 함께워크 AX 프로젝트 인수인계 (Handoff)

> 2026-12-21에 **함께워크_SI → 함께워크 AX**로 이름을 바꿨다. 저장소·도메인·허브 카드 이름은 아직 예전 표기를 쓴다.

> **다음 세션의 AI 또는 개발자**: 이 문서 한 장만 읽으면 프로젝트 상태를 완전히 파악할 수 있습니다.

---

## 🧭 다음 세션 시작점 (2026-12-25 기준 · 여기부터 읽을 것)

### 지금 상태
- **라이브 = `main`** (12/28 `41bbb10`까지 배포). **`main`에 push하면 자동으로 라이브에 배포된다**(12/28에 확인. 그 전에는 모르고 `netlify deploy --prod`까지 해서 매번 두 번씩 배포됐다). 문서만 고친 커밋은 제목 끝에 `[skip netlify]`를 붙인다. 사이트 https://siax.tbfa.co.kr
- **메인 = 12/22 디자인(첫 화면에 크리스탈 고래) + 첫 미팅 위주 (12/23 PM 승인)**
  - 12/23 오전 «직원 눈높이» 개편안(AM 메인 창이 «대표님 지시»로 전달)을 올렸다가, 같은 날 PM이 «기존 메인이 더 좋았다, 첫 화면에서 바로 고래»라며 되돌리게 했다. 그 판의 시작 가격 3칸·한 장 요약은 폐기, `/summary`는 홈으로 301
  - PM 방향(12/23): «가격이 바로 나오기보다 첫 미팅을 잡는 것이 목표. 개발 수준에 따라 다르니 가격도 견적도 빼고, 모든 목표를 최초 컨택과 1차 미팅 위주로»
  - 메인: 견적 계산기 구역·메뉴 제거, 약속 칸은 금액 대신 항목만(«견적서: 첫 미팅 뒤»), 단추·메뉴·진행 1단계·상담 구역 «30분 무료 첫 미팅», 분야별 링크는 자주 묻는 질문 아래
  - 폼: 이메일이나 연락처 하나만 있으면 접수(서버 기준과 같음), «편한 미팅 시간(선택)»은 설명 끝에 붙여 보냄, 예산 기본값 «정해지지 않음 / 미팅에서 상의». 알림 메일 이름 «첫 미팅 신청(홈페이지)»·«첫 미팅 신청(비용 페이지)»
  - 챗봇: 방문자에게 금액을 말하지 않고 첫 미팅을 권하며 이름·연락처를 묻는다(가격표·견적 산출 규칙·계산기 채우기·견적서 초안은 운영자 모드만). store v5가 기본값 그대로인 인사말·자동 답변만 바꿨다. 라이브에서 가격 질문으로 확인함
  - 챗봇 접수(12/23 `9b47326`): 손님이 «김민수 010-…»처럼 이름과 번호만 답해도, AI가 접수 명령을 빠뜨려도 접수된다. 전에는 «연락드리겠습니다»라고 말만 하고 사라졌다. 알림 메일에 «관심: …», «선호 시간: 내일 오전»이 들어간다. 점검은 `chatlead.mjs`·`extract.mjs`
  - 관리자에서 문의 보기(12/23 `02b015d`): 허브로 로그인하면 «리드 관리 → 신규»에 새 문의가 1분마다 들어온다(`/api/inbox`, 읽기 전용). 옮긴 단계·지운 문의는 그 브라우저에만 남는다. 새 문의는 보관함 `inbox/`에만 저장하고 공용 `leads` 목록에는 쓰지 않는다. **전체 동기화(`ADMIN_API_TOKEN`)를 켜기 전에** 서버의 5월 자료를 정리할 것 — 관리자 브라우저의 최신 자료를 덮어쓴다
  - 챗봇 이용자 세기(12/24): 관리자 «AI 분석» 맨 위에 연 사람·질문한 사람·연락처 남긴 사람(오늘·7일·30일, 광고로 온 사람, 말투별). 하루에 한 브라우저당 한 번, 숫자만 저장하고 누구인지와 대화 내용은 남기지 않는다(`netlify/functions/chat-stat.js`, `chatbot.js`의 `countUse`). 사람을 구분하는 값을 더하려면 처리방침부터 고칠 것. 점검은 `usefn.mjs`·`useui.mjs`
  - 챗봇은 메인과 비용 페이지 7장에 있다(12/24 PM 요청). 창은 `index.html` 한 곳에서 고치면 prerender가 비용 페이지에 옮긴다(추천 질문만 다름). 비용 페이지에서는 화면이 뜬 뒤에 불러오고(`cost.js`), 신청은 그 페이지의 폼(`#ask`)으로 보내고, 보던 분야를 AI와 알림 메일(«보던 페이지: …»)에 알린다. 점검은 `costchat.mjs`
  - 서버 함수는 «열쇠나 로그인이 없으면 닫힘»이 기본이다(`calendar`, `auto-followup`, `sync`, `inbox`). 점검은 `inboxfn.mjs`
  - 비용 페이지 7장: 맨 위 큰 금액과 목록 카드의 금액을 내렸고, 아래 «규모별 예시» 금액은 남겼다(PM 결정 — «얼마» 검색으로 오는 사람용). 검색 제목·설명·구조화 데이터의 예시 금액도 유지. 공유 이미지는 금액 없이 `og-cost-<slug>-m.jpg`(이미지 폴더는 1년 고정 캐시라 새 이름)
  - 첫 화면 문구 «대기업 SI 결과물, 1/2 가격에»는 5월 첫 사이트부터 있던 PM 문구라 그대로. 챗봇도 «시장가 50~60%» 같은 포지셔닝은 말할 수 있다(금액은 말하지 않는다)
  - CSS: `landing.css?v=10`, `cost.css?v=5`, `work.css?v=1`. 비용 페이지 예시 금액 숫자는 본문 글꼴(Pretendard)
- **레퍼런스 상세페이지 4장 (12/25 PM 요청·승인, 라이브)**
  - `/work/siren`·`/work/houserent`·`/work/on`·`/work/am`. 내용은 `scripts/work-pages.mjs`, 모양은 `assets/css/work.css`, 동작은 `assets/js/work.js`(폼·챗봇은 `cost.js` 재사용). prerender가 `work/*.html`을 만든다 — 직접 고치지 말 것
  - 레퍼런스 카드는 16건. `seed.json` 사례에 `page`가 있으면 카드가 창 대신 그 페이지로 가고 «상세 페이지» 이름표가 붙는다. 순서도 `seed.json` 순서. store v6이 예전 방문자 브라우저에 새 카드를 넣는다(숨김·직접 추가한 카드는 유지)
  - 숫자는 저장소에서 센 값과 운영 기록만, 센 때를 같이 적었다. 고객사·회원 화면은 실제 자료가 아니라 **프로그램을 이 컴퓨터에서 지어낸 자료로 띄워** 찍었고 캡션에 밝혔다. 다시 찍는 법은 `../_siax-checks/README.md`
  - 3D 대표 이미지 작업실을 임시 폴더에서 `../_siax-checks/lab/kv`로 옮겼다(장면 `on`·`am`·`houserent-2` 추가). 점검은 `worktest.mjs`·`widecheck.mjs`
  - 신청은 «첫 미팅 신청(레퍼런스 페이지)»로 구분되고, 챗봇 이용자 세기에도 «레퍼런스 상세페이지» 줄이 생겼다
- 개인정보 처리방침(`/privacy`): 수집 항목에서 «계산한 견적»을 12/31부터 뺀다는 공지를 12/23에 올렸다(PM 승인). 12/31 이후 `node scripts/prerender.mjs` → 배포하면 항목이 빠지고 공지는 «바뀔 때» 아래 기록으로 자동으로 넘어간다(`scripts/privacy-page.mjs`의 `CHANGE`). 그 전에 배포해도 글은 틀리지 않는다
- **같은 폴더를 다른 Claude 창(AM 메인, 함께워크 ON 메인)도 쓴다.** 작업이 끝나면 반드시 `main`으로 돌려 둘 것. 라이브 배포는 `main`에서만

### 2026-12-21~23에 한 일 (커밋 순)
1. `fb01490` 함께워크 AX 리브랜딩 + 메인 전면 리디자인 + SEO·GEO
2. `63e157f` 상담 신청이 5/17부터 아무에게도 안 가던 문제 수리(서버 보관 + Netlify Forms 메일), 검색엔진 알림 도구
3. `9fba571` 알림 메일 endy0718@naver.com, 개인정보 필수 동의(5년 보관), 관리자 «후속 메일 발송» 거짓 표시 수정
4. `8946cc3`·`faa8a98` 비용 페이지(npo·qms·rental), `/privacy`, 결제 조건 30·30·40(옛 견적서는 옛 조건), 보이는 메일 endy0718, store v4, 방문 측정 `visit.js`, 끊긴 «1분 AI 진단» 단추 → `/l/magnet.html?slug=m-359`
5. `e55a0d0`·`1b38cab` 네이버 검색량 기준 비용 페이지(app·ai·erp·web) + 목록 `/cost`, 사업자 정보(869-77-00639) 표기
6. (12/23) `3ef976e`·`839da59` 직원 눈높이 메인 라이브 → 같은 날 `55d42cd`로 12/22 메인 복귀
7. (12/23) `527a48c`(미리보기)·`367fc32`(합침) 가격·견적을 빼고 첫 미팅 위주, `86efc81` 비용 페이지 맨 위 금액 내림 + 공유 이미지 새로, `9b47326` 챗봇이 연락처를 놓치던 문제 수리, `12ff3c7` 처리방침 공지, `56cdd1e` 열쇠 없이 열리던 함수 닫음, `02b015d` 관리자에서 문의 보기
8. (12/24~25) `c90ed0f` 챗봇 이용자 세기, `7905dfc` 비용 페이지 챗봇, `6ea95fb` 챗봇이 기간·연락 시점을 지어내지 않게, 레퍼런스 상세페이지 4장(`feat/work-pages` 합침)
9. (12/28) `41bbb10` 숙소 관리 카드 설명을 확인된 기능으로 바로잡음(사진 인식은 없는 기능), 챗봇은 레퍼런스에 적힌 기능·성과만 말하게(점검은 `askapi.mjs`)

### PM 결정 (12/23, 이 창에서 직접)
1. 메인은 12/22 디자인(첫 화면 고래). «직원 눈높이» 개편안은 폐기
2. 목표는 최초 컨택과 1차 미팅. 메인과 챗봇에서 가격·견적을 뺐다(라이브)
3. 비용 페이지는 맨 위 금액만 내리고 아래 예시 금액은 유지(라이브). 검색 결과에 뜨는 제목·설명의 금액도 그대로 둔다
4. «24시간 안 미팅 시 20% 할인» → **하지 않는다**(정가가 부풀려진 셈이라 공정위 다크패턴 가이드라인의 «거짓 할인» 위험, 계약마다 20% 손실)
5. 사진 → 지금은 이니셜 원(팀 구역), 사진이 생기면 교체. 장석주 님 이름·경력은 5월부터 공개돼 있었고(사업소개서 기준), PM이 본인에게 알리고 답을 받아 두기로
6. 비용 페이지 금액 숫자 글꼴 → 본문 글꼴

### 점검 방법
점검 도구는 저장소 밖 `../_siax-checks/`에 있다(README 참고). 바꾼 범위에 맞춰 `act.mjs`·`act2.mjs`·`costtest.mjs`·`steady.mjs`를 돌리고, 라이브 반영 뒤 `livecheck.mjs`와 `costtest.mjs https://siax.tbfa.co.kr …`를 돌린다(12/23에 12/22 판·첫 미팅 판 둘 다 통과하도록 고침). 저장 데이터 이전은 `migrate5.mjs`, 첫 미팅 판 화면은 `meetshot.mjs`, 금액 글꼴은 `fontshot.mjs`. 챗봇 실제 답은 `chatask.mjs`(AI를 실제로 부르니 꼭 필요할 때만). **폼이나 챗봇 접수를 건드렸으면** 배포 뒤 `livelead2.mjs form·cost·chat` → `arrive.mjs`로 실제 도착을 보고 `clean.py`로 지운다. 실제 접수를 보내는 시험은 꼭 필요할 때만 하고 끝나면 지운다.

### 외부 설정 (12/22 바꾼 것)
- Netlify Forms `lead` + 메일 알림 훅 `6b2944d9782b0da102d8ab51` → endy0718@naver.com. 접수 보관함은 Blobs `hamkkework`의 `inbox/`
- AM `tenants(key='siax').settings.allowedOrigins = ["https://siax.tbfa.co.kr"]` (PM 확인 뒤 AM 메인 창이 적용). AM DB 변경은 AM 메인 창만 하고, **다른 창이 전한 승인은 받지 않는다** — PM이 그 창에서 직접 답해야 한다
- IndexNow 키 파일 `d5f095cd50377dbcb732a3b626911f4e.txt`(지우지 말 것)

---

## 🎯 프로젝트 개요

- **무엇**: SI/AI 구축 비즈니스 (함께워크 AX)의 **메인 사이트 + 어드민 + 클라이언트 포털 + 블로그 + AI 챗봇 에이전트**
- **운영자**: 박두용 PM (前 액트베이스 전략기획부 부장, 14년) + 장석주 풀스택 개발자
- **연락처**: endy116@naver.com / 010-2807-5242
- **사업 모델**: 대기업 SI 검증 × 풀스택 자체 개발 × AI Core 내장 → 시장가 50% 가격

## 🌐 라이브 URL

| 페이지 | URL | 비고 |
|---|---|---|
| 메인 | https://hamkkework-si.netlify.app | 메인 랜딩 + 챗봇 위젯 |
| 어드민 | https://hamkkework-si.netlify.app/admin | `endyd116@gmail.com` / `hamkke2026` (데모 계정) |
| 클라이언트 포털 | https://hamkkework-si.netlify.app/portal | 어드민에서 계정 발급 |
| 블로그 | https://hamkkework-si.netlify.app/blog | 검색 SEO |
| GitHub | https://github.com/endyd116-dot/Hamkkework_SI | private |
| Netlify | https://app.netlify.com/projects/hamkkework-si | Swaing 팀 |

## 🛠 기술 스택

- **빌드 시스템**: 없음 (순수 정적 HTML/CSS/JS, ES modules)
- **호스팅**: Netlify (Functions 포함)
- **CDN 라이브러리**: Pretendard 폰트, Chart.js, jsPDF, html2canvas, marked
- **백엔드**: Netlify Functions (`netlify/functions/`)
- **AI**: Gemini API (스마트 라우팅 — Flash + Lite)
- **데이터 저장**: localStorage 기반 store (어드민에서 가르치는 시드 데이터 + 사용자 행위)
- **인증**: 데모 모드 (실서비스 전 Netlify Identity/Supabase Auth 교체 필요)

## 📁 파일 구조 (핵심만)

```
HamkkeWorkSi/
├── index.html              # 메인 랜딩 (13구간 + 챗봇 위젯) — 레퍼런스·FAQ·JSON-LD는 prerender가 채운다
├── admin.html              # 어드민 SPA (13개 뷰 + 챗봇 위젯)
├── portal.html             # 클라이언트 포털
├── blog.html               # 블로그
├── cost.html, cost/        # 분야별 개발 비용 목록과 7장 (app·ai·erp·web·npo·qms·rental) — 직접 고치지 말 것. 내용은 scripts/cost-pages.mjs, cost-topics.mjs
├── work/                   # 레퍼런스 상세페이지 4장 — 직접 고치지 말 것. 내용은 scripts/work-pages.mjs
├── privacy.html            # 개인정보 처리방침 — 직접 고치지 말 것. 내용은 scripts/privacy-page.mjs
├── forms.html              # 상담 접수용 숨은 폼 (Netlify Forms가 배포 때 읽는다 — 지우면 메일 알림이 끊긴다)
├── d5f095cd….txt           # 검색엔진 알림(IndexNow) 소유 확인 파일 — 지우지 말 것
├── netlify.toml            # 라우팅 + Functions 설정
│
├── assets/
│   ├── images/logo-mark.svg # 고래 심볼(벡터) / logo-ax.png 글자 포함 로고 / og-hamkkework-ax.jpg 공유 이미지
│   ├── images/covers/      # 레퍼런스 키비주얼 (id.webp + id-sm.webp), video/covers/id.mp4 는 호버 영상
│   ├── css/
│   │   ├── tokens.css      # 디자인 토큰
│   │   ├── landing.css     # 메인페이지 (2026-12 리디자인)
│   │   ├── blog.css        # 인사이트
│   │   ├── main.css        # 옛 메인 스타일 — 지금은 아무 페이지도 쓰지 않음 (백업과 동일, 지워도 됨)
│   │   ├── admin.css       # 어드민
│   │   └── animations.css  # 애니메이션
│   ├── data/
│   │   └── seed.json       # 초기 시드 (14 cases, 12 FAQ, 3 blog, 가격표, chat intents) — 바꾸면 prerender 실행
│   └── js/
│       ├── store.js        # 통합 localStorage 추상화 (모든 페이지 공유)
│       ├── main.js         # 메인페이지 오케스트레이션
│       ├── deliver.js      # ⭐ 상담 신청 전달 (폼·챗봇 공용): 서버 보관 + 메일 알림
│       ├── visit.js        # 방문 측정: 페이지 주소와 유입 경로만 AM으로 보낸다
│       ├── animations.js   # 움직임 엔진 (스크롤·장면·배경 전환을 한 루프로)
│       ├── ocean.js        # WebGL 배경: 물빛·옅은 물결·크리스탈 고래
│       ├── whale-geometry.js # 로고에서 딴 고래 조각 좌표
│       ├── templates.js    # 레퍼런스 카드·FAQ 마크업 (브라우저와 prerender가 공유)
│       ├── calculator.js   # 견적 계산기 (챗봇이 prefill_quote로 제어 가능)
│       ├── chatbot.js      # AI 에이전트 (도구 9 + 운영자 도구 4)
│       ├── admin.js        # 어드민 라우터 + 인증
│       ├── admin-ui.js     # 공용 헬퍼 (토스트·드로어·CSV)
│       └── admin-views.js  # 13개 뷰 렌더러 + 챗봇 도구 결과 카드
│
└── netlify/functions/
    ├── send-lead.js        # 상담 신청을 서버 보관함(Blobs `inbox/`)에 한 건씩 저장. 실패하면 502
    ├── chat.js             # Gemini API 프록시 + 스마트 라우팅 + LRU 캐시 + SSE 스트리밍 ⭐ (v2)
    └── webhook.js          # 범용 웹훅

.github/workflows/
└── keepalive.yml           # 5분마다 /api/chat GET → Cold Start 회피 (Top 10)
```

## 🔑 환경변수 (Netlify Site settings → Environment variables)

| 변수 | 설명 | 기본값 |
|---|---|---|
| `GEMINI_API_KEY` | **필수** — Google AI Studio 키 | — |
| `GEMINI_MODEL_FLASH` | 추론 모델 | `gemini-2.5-flash` |
| `GEMINI_MODEL_LITE` | 단순 응대 모델 | `gemini-3.1-flash-lite` |
| `GEMINI_PRICE_FLASH_IN` | input $/M tokens | `0.30` |
| `GEMINI_PRICE_FLASH_OUT` | output $/M tokens | `2.50` |
| `GEMINI_PRICE_LITE_IN` | input $/M tokens | `0.10` |
| `GEMINI_PRICE_LITE_OUT` | output $/M tokens | `0.40` |
| `GEMINI_MONTHLY_BUDGET_USD` | 월 한도 (정보 표시) | `50` |
| `RESEND_API_KEY` | (선택) 상담 알림 메일을 한 겹 더 + 어드민 메일 발송. **지금 미설정** | — |
| `EMAIL_TO` | (선택) 위 알림을 받을 주소 | `endy0718@naver.com` |
| `SLACK_WEBHOOK_URL` | (선택) 상담 알림을 Slack으로도 | — |
| `ADMIN_API_TOKEN` | 어드민 ↔ 서버 동기화 열쇠. **지금 미설정**이라 어드민은 서버에 쌓인 신청을 못 본다 | — |
| `SIAX_SSO_SECRET` | **허브 SSO 필수** — 허브와 동일 값(HS256 서명키). Swain이 양쪽 등록 | — |
| `SIAX_SESSION_SECRET` | (선택) SI 세션 독립 서명키. 미설정 시 SSO 키에서 단방향 파생 | (파생) |

설정 변경:
```bash
netlify env:set GEMINI_API_KEY "AIza..."
netlify deploy --prod --dir .
```

## 🤖 AI 챗봇 아키텍처

### 두 가지 모드
1. **고객 모드** (메인페이지): 폴백 우선 → Lite 우선 → Flash (복잡 키워드 시)
2. **운영자 모드** (어드민): Flash 항상 + 추가 데이터 컨텍스트 (chatLogs/leads/tasks)

### 13개 도구
**고객용 (9개)**:
- `create_lead` — 상담 신청 DB 등록 (가장 중요)
- `prefill_contact` — 폼 미리 채우기
- `navigate` — 섹션 스크롤
- `prefill_quote` — 견적 계산기 자동 입력
- `draft_quote` — 견적서 초안 (PM 검토 후 PDF 발행)
- `create_case_draft` — 케이스 비공개 추가
- `draft_blog_post` — 블로그 마크다운 초안
- `schedule_followup` — Follow-up 메일 예약
- `request_pm_callback` — PM 직접 통화 요청

**운영자용 (4개)**:
- `list_callback_requests` — 통화 요청 조회
- `mark_task_done` — 작업 완료 표시
- `summarize_chat` — 대화 요약
- `update_lead_stage` — 리드 단계 이동

### 동작 흐름
```
사용자 메시지 → chatbot.js send()
              ↓
1. 폴백 체크 (인사·감사 등) → 비용 0 응답
2. Rate limit 체크 (분당 12회, 세션 30턴, 도구 10회, 동일 도구 3회)
3. POST /api/chat → chat.js
              ↓
4. LRU 캐시 확인 (5분 TTL, 비운영자·첫 질문만) → hit이면 비용 0
5. selectModel() — 휴리스틱 라우팅 (Flash/Lite)
6. buildSystemPrompt() — 압축된 RAG 컨텍스트 (어드민이면 chatLogs/leads/tasks 동적 포함)
7. Gemini API 호출 (maxOutputTokens 보수적: Lite 250 / Flash 500 / Admin 600)
8. 응답에 cost_usd 포함
              ↓
9. chatbot.js — ```action``` 블록 파싱 → store CRUD 실행
10. store.usageLog에 누적 → 어드민 비용 카드에 자동 표시
```

## ✅ 적용된 비용 최적화 + UX 개선 12개

| # | 항목 | 효과 |
|---|---|---|
| 1 | 스마트 모델 라우팅 (Flash/Lite) | -45% |
| 2 | 무한루프 5중 방지 (도구 10회·동일 3회·턴 30·분당 12·토큰 캡) | 사고 보호 |
| 3 | 휴리스틱 폴백 (인사·감사 등) | -20% (트래픽 의존) |
| 4 | **Top 4** 시스템 프롬프트 압축 (5,500 → 2,100 토큰) | -40% 입력 |
| 5 | 운영자 컨텍스트 동적 (키워드 매칭 시만 chatLogs/leads/tasks 포함) | 운영자 -50% |
| 6 | 대화 히스토리 12개 제한 | 긴 대화 -60% |
| 7 | **Top 7** 인메모리 LRU 응답 캐시 (5분 TTL) | -15-30% (반복 질문 시) |
| 8 | 출력 토큰 캡 강화 (Lite 250 / Flash 500 / Admin 600) | -40% 출력 |
| 9 | **Top 11** 일일 비용 추세 + 어뷰즈 감지 | 사고 조기 발견 |
| 10 | **Top 9** SSE 응답 스트리밍 (Functions v2) | 체감 속도 5× ↑ |
| 11 | **Top 10** Cold Start 회피 (GitHub Actions 5분 cron + GET 헬스체크) | 첫 응답 3~7초 → ~1초 |
| 12 | **Top 12** A/B 테스트 + AI 분석 대시보드 (변형 A/B/히트맵/상위 질문) | 데이터 기반 최적화 |

**현재 예상 비용**: 월 1만 건 트래픽 시 **~$2~3 / 월** ($50 한도의 4~6%)

## 🔮 미적용 2개 (트리거 시점)

| # | 항목 | 트리거 시점 |
|---|---|---|
| Top 1 | Gemini Context Caching | corpus가 32K 토큰 넘을 때 (Top 8 RAG 구축 후) |
| Top 8 | 진짜 벡터 RAG (Option A 권장) | 케이스 50건+ 또는 사업소개서 PDF 통합 |

각각의 구현 방법은 다음 세션에서 "Top X 적용해줘" 한 마디로 진행 가능.

## 🧪 A/B 테스트 (12/24부터 실제 방문자 숫자를 셈)

> 말투별로 연 사람·질문한 사람·연락처 남긴 사람은 관리자 «AI 분석» 맨 위 «챗봇을 쓴 방문자»에서 본다(12/24부터). 그 아래 화면(히트맵, 상위 질문, 전환율)은 이 컴퓨터에 남은 대화로만 계산하므로 방문자 대화가 들어 있지 않다. 대화는 방문자 브라우저에만 남는다.

- **변형 A (50%)**: 친근 톤 (기본 시스템 프롬프트)
- **변형 B (50%)**: 격식 톤 (`[A/B 실험: 변형 B] 정중하고 격식 있는 존댓말…` 지침 추가)
- **할당 위치**: [chatbot.js](assets/js/chatbot.js) `pickVariant()` — 비운영자 세션 무작위, 운영자는 항상 A
- **측정 위치**: 어드민 → 사이드바 **AI 분석 (A/B)**
  - 변형별: 세션 수 / 평균 메시지 / 리드 전환율 / 세션당 비용
  - 챗봇 퍼널 (오픈 → 메시지 → 리드)
  - 시간대 히트맵 (24h × 7day)
  - 상위 첫 질문 TOP 10 + 키워드 TOP 20
- **결정**: 50+ 세션 후 우세한 쪽으로 통일하려면 `pickVariant()` 수정

## 🔐 허브 SSO 연동 (SP) + 3단 권한

허브(SIREN/tbfa.co.kr)가 IdP로 단일로그인 토큰을 발급하고, SI는 SP로 검증해 자체 세션을 발급한다.
허브 관리자가 허브의 "④ 함께워크_SI" 카드를 클릭하면 SI 관리자로 바로 진입한다. **SI 별도 로그인 없음.**

> **상태(2026-05-28): 라이브·연동 종결.** 허브 IdP(`/api/sso-si`)+카드 ④ 라이브, `siax.tbfa.co.kr` SSL 발급, MIS cutover(`a79785f`) 완료. 허브 토큰 형식↔SI 검증 양측 계약 일치 확인(iss/aud/role/exp/secret), 운영 도메인에서 operator·admin·super_admin 3종 진입 + 거부 경로(만료·aud·키·무쿠키) 전부 검증 통과.

| 경로 | 함수 | 역할 |
|---|---|---|
| `GET /api/sso/enter?t=<JWT>` | `sso-enter.js` | 허브 토큰 검증(서명·만료·iss·aud 전부) → SI 관리자 upsert → 세션 쿠키 발급 → `/admin` 302. 실패 시 허브로 302 |
| `GET /api/sso/session` | `sso-session.js` | 관리자 페이지 부팅 시 호출. httpOnly 세션 쿠키 검증 → 신원/권한 JSON |
| `GET /api/sso/logout` | `sso-logout.js` | 세션 쿠키 만료 → 허브 관리자 페이지로 302 |

- **JWT 검증/발급**: 외부 라이브러리 없이 `_lib/sso.js`가 Node 내장 `crypto`로 HS256 처리 (이 프로젝트는 빌드/설치 단계가 없으므로). 허브가 어떤 라이브러리로 서명하든 HS256 표준 포맷이라 호환.
- **SI 세션 쿠키**: `siax_session` — HttpOnly · Secure · SameSite=Lax · host-only(Domain 미지정 → siax.tbfa.co.kr 한정, 허브와 격리) · 만료 2h. 서명키는 SI 자체(허브 키와 분리).
- **3단 권한 매핑** (SI 자체 정의, 허브 권한 DB 미조회 — [admin.js](assets/js/admin.js) `VIEW_MIN_ROLE`):
  - `operator` (조회·접수처리) → 대시보드 · 리드 · 캘린더 · KPI · AI분석
  - `admin` (일반관리) → + 견적 · 프로젝트 · 결제 · 케이스 · 블로그 · FAQ · 챗봇 · 지식 · 자동화 · 답변생성 · 포털
  - `super_admin` (삭제·설정) → + 설정 + 전체 백업
  - 권한 밖 메뉴는 사이드바에서 숨김 + `navTo` 차단. 액션 단위는 `window.siCan('super_admin')`로 확장 가능.
- **게이트 동작**: 관리자 페이지 부팅 시 세션 확인 → 유효하면 진입, **운영 환경에서 세션 없으면 허브(`admin-hub.html`)로 되돌림**. localhost는 기존 데모 로그인 유지(개발용). 사용자 페이지(index/portal/blog)는 공개 유지.
- **배포**: SI는 기존 Netlify 사이트 그대로. Swain이 `siax.tbfa.co.kr`를 custom domain으로 추가(SSL 자동), `SIAX_SSO_SECRET` 등록(허브와 동일 값).

## 🔎 SEO · GEO (siax.tbfa.co.kr)

> **2026-12-21 함께워크 AX 기준으로 재구성.** AI 크롤러(GPTBot·ClaudeBot·PerplexityBot 등)는 자바스크립트를 실행하지 않으므로, 레퍼런스·FAQ·블로그 본문을 HTML에 미리 박아 둔다.

**내용을 바꿀 때 순서**: `assets/data/seed.json`(또는 `scripts/prerender.mjs`의 `FACTS`) 수정 → `node scripts/prerender.mjs` → 배포.
이 한 번으로 `index.html`(레퍼런스·FAQ·JSON-LD), `blog.html`, `blog/*.html`, `llms.txt`, `llms-full.txt`, `sitemap.xml`이 함께 갱신된다. `<!-- prerender:… -->` 표식은 지우지 말 것.

- 구조화 데이터: Organization(옛 이름은 `alternateName`), Person 2명, WebSite, OfferCatalog(단가), ItemList(레퍼런스), FAQPage, BlogPosting
- `robots.txt`: AI 크롤러 명시 허용, 관리자·포털·백업 차단
- **분야별 개발 비용 페이지** `/cost`(목록)와 `/cost/app` · `ai` · `erp` · `web` · `npo` · `qms` · `rental` (2026-12-22): 비용을 검색한 발주자에게 금액부터 답하는 페이지. 내용은 `scripts/cost-topics.mjs`(앱·AI·업무 프로그램)와 `scripts/cost-pages.mjs`(나머지), 공용 계산식과 표는 `scripts/cost-kit.mjs`, 모양은 `assets/css/cost.css`, 폼은 `assets/js/cost.js`
  - **주제는 검색량을 보고 고른다.** 네이버 월간 검색량(2026-12-22, AM 키워드 도구): 어플제작비용 430 · 앱개발비용 410 · 어플개발비용 280 / AI개발 390 · AI앱개발 220 · AX컨설팅 210 · AI업체 200 / 전자결재시스템 620 · 프로그램개발 290 · ERP개발 150 / 스마트공장지원사업 720 · QMS 1,040 · 회원관리프로그램 320. 후원관리프로그램·숙소관리프로그램은 10 미만이라 검색 유입보다 영업 자료로 쓴다
  - 홈페이지만 만드는 일도 받는다(PM 결정, 홈페이지제작비용 월 1,490). 아직 만들지 않은 큰 주제: 병원홈페이지제작 3,370 (레퍼런스 없음), MES시스템 2,190
  - `/cost/ai`의 월 사용료 표는 Gemini 3.8 Flash 2027년 1월 단가 기준이다. 단가가 바뀌면 `cost-topics.mjs`의 `use` 값을 고칠 것. `/cost/app`의 크몽·애플·구글 수치는 원문을 확인하고 출처를 달았다
  - 금액 규칙: 협회·비영리는 PM이 2026-11-06 확정한 요금(tbfa.co.kr/2와 동일). 나머지는 `seed.json` 공개 단가로 **계산**하므로 단가를 바꾸고 prerender를 돌리면 함께 바뀐다. 금액을 손으로 적지 말 것
  - 새 분야를 더할 때: `topicPages()`에 항목 추가 → prerender → 공유 이미지 `assets/images/og-cost-<slug>.jpg`(1200×630) 만들기 → 메인 `.cost-links`와 `blog.html` 바닥글에 링크
  - `/cost/qms`의 정부 지원 문단은 2027년 공고(신청 2026-12-07~2027-01-06) 기준이다. **새 공고가 나오면 날짜와 금액을 고칠 것**
  - 아워홈 화면 이미지(`cases/ourhome.webp`)는 코드로 그린 목업이다. 실제 화면이라고 쓰지 말 것
- **배포가 끝나면** `node scripts/indexnow.mjs` — 바뀐 주소를 네이버·Bing에 바로 알린다(무료, 계정 없음). 구글은 이 방식을 받지 않아 서치콘솔에서 따로 요청
- 배포 뒤 할 일: 구글 서치콘솔·네이버 서치어드바이저에서 홈 재수집 요청 + 사이트맵 다시 제출 (사이트 이름 반영에 며칠 걸림)

> **상태(2026-05-28): SI 검색 등록 완료.** 구글 Search Console · 네이버 서치어드바이저 양쪽 모두 소유확인 + `sitemap.xml` 제출 완료, 홈 색인 생성 요청 완료. 색인은 자동 진행 — 최초 검색노출까지 보통 1~7일(신생 도메인 기준).

- **코드 측 영구 반영**: title · description · OG (canonical · og:url · 절대 og:image) · JSON-LD(Organization) · `google-site-verification` · `naver-site-verification` · `robots.txt`(siax 도메인 정정 + `/admin`·`/portal` 차단) · `sitemap.xml`(/, /blog).
- **펜딩 작업** (PM이 시작 신호 주면 진행):
  - **MIS** (`tbfa.co.kr`, 교사유가족협의회): robots.txt·sitemap.xml 없음, OG 없음, admin noindex 미확인 → 보강 필요. tbfa-mis 레포 접근 가능, 배포는 MIS 파이프라인.
  - **ON** (`hamkkework-on.netlify.app`): 전체 noindex(BETA 의도 추정). 정식 오픈 시 noindex 해제 + 커스텀 도메인 + 메타 보강. 레포 위치 필요.
- **추가 SEO 가속 옵션** (선택): `/blog` URL도 GSC에서 색인 생성 요청, 네이버 "웹페이지 수집"으로 홈 수집요청.

## ⚙️ 자주 쓰는 명령어

```powershell
# 배포 = main에 push (Netlify가 GitHub와 연결돼 자동으로 라이브에 올린다)
cd "c:\Users\Administrator\Desktop\작업\dev\HamkkeWorkSi"
git add -A
git commit -m "..."        # 문서만 고쳤으면 제목 끝에 [skip netlify]
git push origin main

# 미리보기 (라이브는 그대로)
netlify deploy --dir . --alias 이름

# 배포한 뒤 네이버·Bing에 알리기
node scripts/indexnow.mjs

# 들어온 상담 신청 확인 (서버 보관함)
netlify blobs:list hamkkework --prefix inbox/

# 환경변수 설정
netlify env:set KEY "value"
netlify env:list

# 로컬 테스트
npx serve .

# 어드민 로그인 (데모)
# ID: endyd116@gmail.com
# PW: hamkke2026
# ⚠ 실서비스 전 반드시 교체
```

## ⚠️ 알려진 이슈 및 주의사항

1. **로고 파일 크기**: ~~1.5MB~~ → **22KB로 리사이즈 완료** (512×512 JPEG q85). 원본은 `logo.original.jpg`로 백업.
2. **데모 인증**: 어드민 비밀번호가 코드에 하드코딩됨 (`assets/js/admin.js`). 실서비스 전 Netlify Identity로 교체.
3. **데이터 저장**: localStorage 기반 — 브라우저별 분리. 백업은 어드민 → 설정 → 백업 (JSON).
4. **GitHub 자동배포**: 연결돼 있다(`main`). push하면 1~2분 뒤 라이브에 반영된다. `netlify deploy --prod`를 또 하면 두 번 배포된다.
5. **`gemini-3.1-flash-lite` 모델명**: 실제 존재 여부 확인 필요. 안 되면 `gemini-2.5-flash-lite`로 fallback.
6. **무한루프 한도**: 세션당 10회 / 동일 도구 3회 / 분당 12회 / 30턴 — 운영 중 한도 초과 신호 보이면 LIMITS 조정.

## 🗂 백업 브랜치

- `backup/v5-pdf-content-attempt` — PDF v1.0 첫 시도 (롤백 전 상태). 필요 시 `git checkout backup/v5-pdf-content-attempt`로 복원.

## 🎯 다음 작업 후보 (우선순위 추정)

1. ~~GitHub 자동배포 연결~~ → 연결돼 있음(12/28 확인)
2. **로고 리사이즈** (이미지 도구 사용, 5분) — 페이지 로딩 속도 ↑
3. **방문 측정 확인** — `assets/js/visit.js`는 붙어 있다. AM의 `tenants.settings.allowedOrigins`(siax)에 `https://siax.tbfa.co.kr`이 들어가야 쌓이기 시작한다(12-22 AM 메인 세션에 요청, PM 답 대기). 그 전에는 403이 나는 것이 정상
4. **어드민 인증 교체** (Netlify Identity, 1시간) — 데모 비밀번호 제거
5. **Top 12 분석 대시보드** — 한 달 후 데이터 축적되면 의미 있음
6. **케이스 추가** (어드민 → 케이스 관리에서 직접) — 신규 프로젝트 완료 시
7. **블로그 글 작성** (어드민 → 블로그) — SEO 유입용

## 💬 새 세션 시작 가이드

새 Claude/Codex 세션을 열면:

1. 이 파일(`HANDOFF.md`)을 먼저 읽혀주세요:
   > "프로젝트 인수인계 파일을 읽어줘: c:\Users\Administrator\Desktop\작업\dev\HamkkeWorkSi\HANDOFF.md"

2. 그러면 새 세션이 즉시 컨텍스트 복원되어 작업 이어갈 수 있습니다.

3. 자주 쓰는 시작 프롬프트 예시:
   - "Top 10 (Cold start 회피) 적용해줘"
   - "케이스 관리에 새 프로젝트 추가하고 싶어"
   - "어드민 챗봇 새 도구 만들어줘 — ○○ 기능"
   - "비용이 갑자기 늘었어. 원인 분석해줘"

---

**마지막 업데이트**: 2026-12-22
**총 커밋**: 12개 (+ 미커밋 변경: 로고 + Top 9/10/12)
**현재 코드 라인 수**: ~11,000줄 (HTML+CSS+JS)
**현재 시스템 프롬프트 토큰**: 비운영자 ~1,650 / 운영자 ~2,100

## 🆕 2026-12-22 변경 사항 (2) — 비용 페이지, 처리방침, 결제 조건, 방문 측정

PM 승인으로 반영했다.

- **결제 조건 30·40·30 → 30·30·40** (계약 · 디자인 확정 · 검수 합격). 사업소개서(tbfa.co.kr/1)와 맞췄다. `admin-views.js`의 `payTerms()`가 **2026-12-22 전에 만든 견적서는 옛 조건 그대로** 출력한다. 이 갈림을 없애지 말 것
- **보이는 메일 endy116 → endy0718@naver.com**
- `store.js` `VERSION 3 → 4`: 방문자·운영자 브라우저에 저장된 값 중 **기본값 그대로인 것만** 새 값으로 바꾼다(`updateTerms()`). PM이 고친 값은 그대로 둔다
- **사업자 정보**: 함께워크 AX(869-77-00639, 대표 박두용, 공항대로 426 6층 619호, 개업 2026-07-01). **함께워크 ON(744-35-01509, 618호)과 다른 사업자다.** 바닥글(`index.html`, `blog.html`), 구조화 데이터·llms(`prerender.mjs`의 `FACTS.biz`), 처리방침, 새 견적서(`admin-views.js`)에 들어 있다. 등록증의 생년월일은 공개하지 않는다
- **스마트공장 지원사업**: 지원금은 공장이 있는 제조기업이 신청한다. 우리는 «공급기업»으로만 참여할 수 있고, 아직 POOL에 등록돼 있지 않다(PM 확인). 등록은 상시 접수(smart-factory.kr 공지 1077). 등록되면 `/cost/qms`의 지원사업 문단을 고칠 것
- **개인정보 처리방침** `/privacy`. 저장 위치나 보내는 항목이 바뀌면 `scripts/privacy-page.mjs`도 함께 고칠 것
- **방문 측정** `visit.js`: AM의 `track.js`는 다른 주소의 사이트에서 브라우저가 막아(CORS) 쓰지 않는다. `metadata.site='siax'`는 AM이 홈페이지 방문을 구분하는 표시라 바꾸지 말 것
- 🐞 **«1분 AI 진단» 단추 2개가 끊겨 있었다.** AM에 `si-ax-diagnosis` 진단이 없어 «페이지를 찾을 수 없습니다»가 떴다(AM 방문 기록상 2026-07-13이 마지막). 지금 열리는 «1분 AI 에이전트 유형 테스트»(`/l/magnet.html?slug=m-359`)로 바꿨다. **AM 주소를 옮길 때는 눌러서 확인할 것** (`/l/?slug=m-359`도 열리지 않는다)

## 🚨 2026-12-22 변경 사항 — 상담 신청이 아무에게도 전달되지 않던 문제 수리

**증상.** 상담 폼은 «접수되었습니다»라고 답했지만 실제로는 어디에도 보내지 않았다. 알림 키(`RESEND_API_KEY` 등)가 하나도 없는데 함수가 성공으로 답했기 때문이다. 챗봇 통화 요청은 서버로 보내는 코드 자체가 없었고, 5월 17일 보안 수정으로 방문자 브라우저의 동기화도 막혀 **5월 17일부터 12월 21일까지의 신청은 기록이 남아 있지 않다.** 서버에 남은 옛 기록(5월 13~16일 리드 2건·통화 요청 8건·대화 27건)은 내용상 내부 시험으로 보인다. 12월 22일에 조회한 최근 7일 서버 로그에도 방문자 문의는 없었다.

**지금 구조.** 폼·챗봇·통화 요청이 모두 `assets/js/deliver.js` 한 곳을 지난다.

1. `/api/send-lead` → Netlify Blobs `inbox/<시각>-<id>`에 한 건씩 영구 보관
2. `/forms.html` → Netlify Forms 접수 → 메일 알림(`endy0718@naver.com`, 2026-12-22 PM 지정). 크레딧 요금제라 무료·무제한

- 둘 중 하나라도 받아야 «접수됐다»고 말한다. 둘 다 실패하면 폼은 메일 앱을 열고, 챗봇은 전화번호와 메일 주소를 안내한다. **이 원칙을 깨지 말 것**
- 신청 목록 보기: Netlify → 프로젝트 → Forms → `lead` (걸러진 것은 Spam submissions 칸)
- 챗봇 대화 원문은 메일에 넣지 않는다. 넣어서 보낸 2건은 접수함에 나타나지 않았고(스팸 분류로 추정), 빼고 보내니 들어왔다. 원문은 서버 보관함에 있다
- 받는 주소 바꾸기: Netlify → Project configuration → Notifications → Form submission notifications
- 되돌리기: Netlify → Deploys에서 `6b2927a5ad748095175450ad`(12-21) 다시 게시. 단, 되돌리면 신청이 다시 새어 나간다

**개인정보.** 보관 기간은 5년(2026-12-22 PM 결정). 안내 문구와 필수 동의는 `assets/js/templates.js`의 `privacyConsent()` 한 곳에 있고 prerender가 폼에 넣는다. 자동 삭제 기능은 없으므로 **2031년 12월부터** Netlify Forms `lead` 접수함과 Blobs `inbox/`·`leads`에서 5년이 지난 신청을 지워야 한다.

**관리자 «후속 메일 보내기».** 고객이 아니라 접수 창구로 보내면서 «발송했습니다»라고 표시하던 것을 메일 앱을 여는 방식으로 바꿨다.

## 🆕 이번 세션 (2026-12-21) 변경 사항 — 함께워크 AX 리브랜딩 + 메인 전면 리디자인

> 요청: webon.cc 느낌처럼 화려하고, 레퍼런스가 이미지로 나오고, 섬세한 반응과 애니메이션이 가득한 고급스러운 디자인. 이름은 함께워크 AX로, SEO·GEO도 다시. AM처럼 AI 영상·그래픽도.

**움직임 원칙 (1차 프리뷰 피드백 «글자가 너무 흔들린다» 반영).** 글자는 제자리에서 나타나기만 하고, 움직이는 것은 고래와 이미지뿐이다. 글자를 밀거나 돌리거나 일그러뜨리는 효과를 다시 넣지 말 것.

**컨셉 — 한 번의 잠수.** 로고의 고래 조각을 그대로 3D 크리스탈로 세웠다. 첫 화면에서 조각이 모여 고래가 되고, 심해로 내려가며 레퍼런스를 지나, «시장의 문제»에서 산산이 흩어졌다가 «우리의 약속»에서 다시 모이고, 상담 구간에서 수면으로 올라온다.

- ✅ 메인 전면 교체. 레퍼런스 14건은 직접 렌더링한 3D 키비주얼 + 호버 영상 + 상세 창(이전·다음·상담 연결)
- ✅ 이름 변경: 화면, 챗봇, 관리자·포털, 견적서 머리글, 메일 제목, 캘린더, AI 프롬프트. 이미 저장된 설정·문구는 `store.js`의 `renameBrand()`가 한 번 바꾼다(발행된 견적서는 그대로)
- ✅ `store.js` `VERSION 2 → 3`: 레퍼런스 갱신 시 PM이 숨긴 사례는 숨김 유지, FAQ는 새 질문 5개만 추가
- ✅ 6월 9일 원격에만 있던 AI 진단 CTA 2곳(UTM 포함)을 새 디자인에 반영하고 main에 합침
- 🐞 고친 버그: 견적 계산기 AI 옵션을 글자로 누르면 켜졌다 바로 꺼지던 문제 / Pretendard 주소가 `[email protected]`로 깨져 전 페이지가 시스템 글꼴로 보이던 문제
- ✏️ 사실 정리(2026-11 사업소개서 규칙 «근거 없는 수치 금지» 기준): +60%·30%·-50%·정확도 90% 삭제, SIREN 규모는 11월 집계값, «라이브 캡처»라던 옛 시안 6장은 실제 캡처·녹화로 교체
- 🔒 상세 창의 레퍼런스 화면 2장은 가림 처리본(국방부 화면의 부대명·내부 번호, 숙소 화면의 투숙객 이름). 소개서 `/1`의 원본은 PM이 그대로 두기로 함
- 🚀 2026-12-21 라이브 배포 완료
- ↩️ **되돌리기**: 가장 빠른 방법은 Netlify → Deploys에서 직전 라이브 배포 `6a28654821455bee198255a6`(2026-06-09)를 다시 게시하는 것. 코드는 `_legacy/2026-06-cobalt/` 안의 파일을 같은 경로로 복사하면 6월 상태로 돌아간다 (외부에서는 접근이 막혀 있음)

## 2026-06-15 변경 사항 — 레퍼런스 고도화

> 제안서 2종(`tbfa.co.kr/1`, `/2`)을 검토해 메인페이지 레퍼런스를 실사진 기반으로 확장.

- ✅ **레퍼런스 6 → 14건** — `assets/data/seed.json` `cases[]` 전면 확장 (아워홈·신세계·의사협회·미래에셋·현대 제네시스·컬리·미래에셋생명 망분리·법무법인 바른·NFLUX 스마트항만·강릉 데이터허브·합참 다크트레이스·마쿠키친·HouseRentAms + 라이브 SIREN). 제안서 원문 카피 반영, `image`·`metric`·`link` 필드 추가.
- ✅ **실사진 전량 교체** — `tbfa.co.kr/img/*.png` 19장 다운로드 → sharp로 webp 변환·리사이즈 (**7.2MB → 0.46MB**). `assets/images/cases/` (13) + `assets/images/platform/` (6).
- ✅ **케이스 카드 렌더 개편** — [main.js](assets/js/main.js) `renderCases()`가 실제 이미지 + 지표 배지 + 라이브 링크 렌더, 이미지 로드 실패 시 라벨 박스로 자동 폴백. CSS `.case-img.has-photo`/`.case-badge`/`.case-live` 추가.
- ✅ **어드민 케이스 편집기** — [admin-views.js](assets/js/admin-views.js)에 대표이미지·핵심지표·외부링크 입력 필드 추가 (`store.cases.update`는 머지라 기존 이미지 보존).
- ✅ **신규 섹션 — 라이브 AI 플랫폼(SIREN)** — `#platform` 섹션 추가 (제안서 2 실화면 6장: 통합 대시보드·AI 일일브리핑·AI 칸반 리스크·AI 지출분류·AX 자연어·익명신고). 상·하단 nav 모두 등록. ※ PM "전용 쇼케이스 섹션 추가" 승인하에 진행 (디자인 제약의 예외).
- ✅ **시드 재시드 로직** — [store.js](assets/js/store.js) `VERSION 1 → 2`. 버전 업 시 시드 케이스는 최신본으로 갱신하되 어드민이 직접 추가한 케이스(시드 id 아님)는 보존하는 머지 방식. (기존 방문자도 새 레퍼런스 노출됨)
- ✅ **트러스트 마퀴 + 카피** — 컬리·강릉시 로고 추가, 케이스 섹션 서브카피에 라이브 플랫폼 언급.
- 🔎 검증: 로컬 serve + 헤드리스 크롬 스크린샷으로 케이스 캐러셀·SIREN 그리드 렌더 확인, 디자인 무너짐 없음.

## 🆕 이번 세션 (2026-05-13) 변경 사항

- ✅ 로고 1.5MB → 22KB (98.5%↓)
- ✅ **Top 9** SSE 스트리밍 — `chat.js` Netlify Functions v2 + `streamGenerateContent` SSE / `chatbot.js`에 `paintStreamingBubble` + `stripActionsLive`
- ✅ **Top 10** Cold Start 회피 — `chat.js`에 GET 분기 + `.github/workflows/keepalive.yml` (5분 cron)
- ✅ **Top 12** A/B + 분석 대시보드 — `chatbot.js` `pickVariant()` / `chat.js` variantInstruction / `admin-views.js` `renderAnalytics`+`mountAnalytics` / `admin.html` 사이드바 링크 + `admin.js` 라우팅

## 📌 PM (박두용) 작업 필요 — 다음 배포 전

1. **GitHub Actions 권한 활성화** — repo Settings → Actions → General → Allow all (keepalive 워크플로 동작용)
2. **(선택) keepalive URL 커스터마이즈** — repo Settings → Secrets and variables → Actions → Variables → New variable: `KEEPALIVE_URL` (기본값 `https://hamkkework-si.netlify.app/api/chat` 그대로 OK)
3. ~~GitHub 자동배포 연결~~ → 연결돼 있음(12/28 확인)
4. **Netlify Identity 인증 교체** (선택, 보안 강화) — Netlify Identity 토글 ON → 본인 이메일 초대 → 어드민 코드 수정은 다음 세션에서 진행 가능

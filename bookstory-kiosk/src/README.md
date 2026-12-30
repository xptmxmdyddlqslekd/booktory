# 검색 PC 화면 조각

검색 PC가 여는 것은 여전히 `../index.html` 한 파일이에요. 여기 있는 조각을 고친 뒤 합쳐서 그 파일을 만들어요.

```
node bookstory-kiosk/src/build.js            # 합쳐서 index.html 새로 쓰기
node bookstory-kiosk/src/build.js --check    # index.html이 조각들과 같은지 확인
node bookstory-kiosk/src/build.js --line 1234  # 화면에 뜬 오류의 줄 번호가 어느 조각인지
```

책 위치를 넣는 휴대폰 화면(`../shelf/index.html`)은 `shelf.html`에서 만들어요. 같은 명령으로 함께 만들어져요.

## 지킬 것
- `index.html`을 직접 고치지 않기. 조각을 고치고 합친 뒤 **둘 다** 커밋하기 (다르면 PR의 '검색 PC 조각 검사'가 실패).
- `js/01`~`js/38`은 합치면 **한 함수 안**이라서 이름을 함께 써요. 같은 이름의 `const`·`let`·`function`을 두 번 만들지 않기.
- 순서가 중요해요. js는 위에서부터 실행되고, css는 뒤에 있는 것이 이겨요. 순서는 `template.html`에 적힌 대로예요.
- 새 조각은 파일을 만들고 `template.html`에 `@@include` 줄을 더하기.
- 고칠 때마다 `js/07-admin-status.js`의 `BS_VERSION` 올리기.

## 기능 (js)

| 조각 | 내용 |
|---|---|
| `js/01-base.js` | 공통 도구(날짜·숫자·요소 만들기) |
| `js/02-records.js` | 기록 화면: 기간·집계·그래프·우리 반 |
| `js/03-lucky.js` | 오늘의 책 뽑기 |
| `js/04-my-loans.js` | 대출증 찍기 → 내 대출 기록 |
| `js/05-barcode-input.js` | 바코드 입력 읽기(한글 자판 보정) |
| `js/06-admin-build.js` | 교사: 대출 기록·이용자·장서 엑셀 변환 |
| `js/07-admin-status.js` | 교사: 상태판, 프로그램 버전(`BS_VERSION`) |
| `js/08-attract.js` | 대기 화면 |
| `js/09-admin-save.js` | 교사: 저장(이 PC·사이트 폴더), 리포트 |
| `js/10-book-info.js` | 책 바코드 → 이 책 정보 |
| `js/11-attendance.js` | 출석 도장·출석 CSV |
| `js/12-auto-archive.js` | 자동 백업 폴더에 저장 (`backup`이 든 이름은 .gitignore가 막아서 archive) |
| `js/13-badges.js` | 도전 과제 배지, 독서로 인증 |
| `js/14-winter-tasks.js` | 겨울방학 과제, 새 학년 배지 새로 시작 |
| `js/15-home-wide.js` | 첫 화면 아래 긴 칸(출석·D-day·목표) |
| `js/16-mine-tabs-stop.js` | 출석 창 탭, 키오스크 끄기 |
| `js/17-posters.js` | 교사: 포스터 넣기 |
| `js/18-news.js` | 도서관 소식 창 |
| `js/19-admin-pin.js` | 교사 비밀번호, 출석 CSV 불러오기 |
| `js/20-search-link-usage.js` | 독서로 검색 주소, 이용 횟수 |
| `js/21-likes.js` | 학생 👍 추천 |
| `js/22-points.js` | 포인트(학생 쪽) |
| `js/23-test-card.js` | 테스트 대출증, 바코드 인쇄 |
| `js/24-admin-layout-points.js` | 교사 화면 칸 정리, 포인트 탭 |
| `js/25-admin-stats.js` | 교사: 통계, 전체 백업·되살리기 |
| `js/26-admin-tabs-likes.js` | 교사: 탭 바꾸기, 추천 관리 |
| `js/27-admin-editors.js` | 교사: 추천 책·소식 편집기 |
| `js/28-class-lock.js` | 수업 시간 잠금 |
| `js/29-tooltip-autoclose.js` | 그래프 설명 풍선, 15초 자동 닫힘 |
| `js/30-record-restore.js` | 출석·배지·추천 보관본 되살리기 |
| `js/31-home-search.js` | 첫 화면 검색창·추천 카드 |
| `js/32-newbooks-clock.js` | 새로 온 책 창, 시계 |
| `js/33-admin-students.js` | 교사: 학생 기록 보기 |
| `js/34-records-new-mark.js` | 기록 갱신 NEW 표시 |
| `js/35-a-locate-core.js` | 책 위치 계산(칸·따로 둔 책). 입력 화면 `shelf/`도 함께 씀 |
| `js/35-book-locate.js` | 책 위치 찾기 |
| `js/36-admin-move-old.js` | 교사: 예전 자료 옮기기 |
| `js/37-season-phone.js` | 눈·크리스마스 꾸미기, 휴대폰 메뉴 |
| `js/38-public-events.js` | 교무수첩 공개 행사 읽기 |
| `js/99-start.js` | 시작: 자료를 모아서 위 프로그램 실행 |

## 화면 틀 (html)

| 조각 | 내용 |
|---|---|
| `html/home.html` | 처음 화면 |
| `html/records.html` | 도서관 기록 화면 |
| `html/lucky.html` | 오늘의 책 뽑기 창 |
| `html/admin.html` | 교사용 화면 |
| `html/small-dialogs.html` | 비밀번호·책 정보·새로 온 책·배지·소식 창 |
| `html/mine.html` | 출석 체크·내 기록 창 |
| `html/fallback-search.html` | 본 프로그램이 고장 나도 책 찾기는 되게 하는 독립 스크립트 |
| `html/net-and-attract.html` | 인터넷 끊김 안내, 대기 화면 틀 |

## 모양 (css)

| 조각 | 내용 |
|---|---|
| `css/01-base.css` | 글꼴, 기본 색·크기, 공통 모양 |
| `css/02-kids-and-class.css` | 학생용 글자·안내, 학년→반 고르기 |
| `css/03-records-lucky.css` | 기록 화면, 오늘의 책 뽑기 |
| `css/04-my-loans.css` | 내 대출 기록 창 |
| `css/05-admin-build.css` | 교사용 데이터 변환 |
| `css/06-map-attract-report.css` | 탐험 지도·대기 화면·리포트 등 (가장 큼) |
| `css/07-home-layout.css` | 첫 화면 배치 |
| `css/08-website.css` | 웹사이트판에서 더한 것 |
| `css/09-newbooks-winter-stats.css` | 새로 온 책, 방학 과제, 교사 통계 |
| `css/10-polish.css` | 큰 화면 다듬기, 팝업 배경 |
| `css/11-phone.css` | 휴대폰 |
| `css/12-records-badges.css` | 기록 화면·배지 2차 |
| `css/13-home-wide.css` | 첫 화면 아래 긴 칸 |
| `css/14-dokseoro.css` | 독서로 인증 |
| `css/15-newbook-cards-files.css` | 새로 온 책 카드, 파일 버튼 |
| `css/16-goals.css` | 목표 게이지, 알림 |
| `css/17-home-button-subject-colors.css` | '처음 화면' 버튼, 분류 색 |
| `css/18-admin-fold-test-points.css` | 교사 화면 접는 칸, 테스트 대출증, 포인트 |
| `css/19-high-contrast.css` | 화면 선명하게 보기 |

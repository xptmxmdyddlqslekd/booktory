# 운암초 함박꽃북토리 · 도서검색 PC 화면

검색 PC 주소: https://xptmxmdyddlqslekd.github.io/booktory/bookstory-kiosk/

이 저장소에는 **화면과 기능, 공개해도 되는 자료만** 있어요.
대출 기록·이용자 목록·출석·배지 같은 학생 기록은 넣지 않고, 검색 PC 안(크롬 저장소와 `C:\bookstory\backup`)에만 둬요.

## 파일 구성

| 파일 | 내용 | 고치는 법 |
|---|---|---|
| `index.html` | 검색 PC 화면 (`src/` 조각을 합쳐서 만든 것) | 직접 고치지 않음 |
| `src/` | 검색 PC 화면을 기능별로 나눈 조각 (`src/README.md`에 목록) | Claude에게 부탁 |
| `site-data.json`, `posters/` | 추천 도서·도서관 소식·이용 안내·포스터 | 검색 PC 화면에서 Ctrl+Shift+Y → 📢 탭 → 💾 → 이 폴더 고르기 |
| `locate.json` | 책 위치 찾기 규칙 (별치기호·주제 → 서가, 연·단 범위표) | Claude에게 부탁 |
| `map/` | 3D 배치도 (책 위치 찾기에서 씀) | Claude에게 부탁 |
| `vendor/` | 3D 도구(three.js), 인터넷 없이도 열리게 | 고치지 않음 |
| `sw.js` | 인터넷이 끊겨도 화면이 열리게 저장해 두는 장치 | 고치지 않음 |
| `setup/` | 새 검색 PC 설치 파일과 `설치안내.txt` | |

## 올리는 법
GitHub Desktop에서 **Commit to main** → **Push origin**. 1~2분 뒤 검색 PC에 반영돼요.

## 절대 올리지 말 것
`library.html`(예전 검색 PC 파일), `북토리_자료_*.json`, `북토리_출석백업_*.json`, `북토리_전체백업_*.json`, DLS 엑셀 파일

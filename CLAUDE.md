# booktory

- 검색 PC 화면(`bookstory-kiosk/index.html`)은 `bookstory-kiosk/src/` 조각을 합친 결과물이다. `index.html`을 직접 고치지 말고, 조각을 고친 뒤 `node bookstory-kiosk/src/build.js`를 돌려 둘 다 커밋한다. 조각 목록과 규칙은 `bookstory-kiosk/src/README.md`.
- 학생 자료(대출 기록·이용자 목록·출석·백업)는 커밋하지 않는다. `backup`·`대출`·`이용자` 등이 든 파일 이름은 `.gitignore`와 '학생 자료 검사'가 막는다.
- `robot-room/`은 독서교실 방탈출 화면이다(검색 PC와 별개). 정답과 인쇄물은 공개 저장소에 올리지 않는다. 설명은 `robot-room/README.md`.

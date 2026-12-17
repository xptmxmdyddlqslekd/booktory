; 함박꽃북토리 검색 PC: 학생이 다른 창으로 가지 못하게 키 막기 (AutoHotkey v2)
; - kiosk.bat이 켜고, '키오스크 끄기'나 stop.bat이 끕니다.
; - 선생님이 잠깐 풀려면: Ctrl + Alt + Shift + F12 (이 프로그램만 꺼짐)
; - Ctrl + Alt + Del 은 윈도가 막지 못하게 해 둔 키라서 언제나 쓸 수 있어요.
#Requires AutoHotkey v2.0
#SingleInstance Force
#NoTrayIcon
InstallKeybdHook

*LWin::return            ; 윈도 키 (시작 메뉴, Win+Tab, Win+D 등)
*RWin::return
LAlt & Tab::return       ; Alt+Tab
RAlt & Tab::return
!Esc::return             ; Alt+Esc
^Esc::return             ; Ctrl+Esc (시작 메뉴)
!F4::return              ; Alt+F4 (창 닫기)
^+Esc::return            ; Ctrl+Shift+Esc (작업 관리자)
AppsKey::return          ; 메뉴 키

; ---- 크롬 안에서 다른 곳으로 빠져나가는 단축키 막기 ----
; (글자 입력·바코드·복사/붙여넣기·Ctrl+Shift+Y 교사 화면은 그대로 돼요)
#HotIf WinActive("ahk_exe chrome.exe")
^n::return               ; 새 창
^+n::return              ; 시크릿 창
^t::return               ; 새 탭
^+t::return              ; 닫은 탭 다시 열기
^w::return               ; 탭 닫기
^+w::return              ; 창 닫기
^F4::return
^q::return
^+q::return              ; 크롬 끝내기
^Tab::return             ; 탭 옮겨 다니기
^+Tab::return
^PgUp::return
^PgDn::return
^1::return
^2::return
^3::return
^4::return
^5::return
^6::return
^7::return
^8::return
^9::return
^l::return               ; 주소창
!d::return
F6::return
^k::return               ; 검색창
^e::return
^o::return               ; 파일 열기
^s::return               ; 저장
^p::return               ; 인쇄
^+p::return
^h::return               ; 방문 기록
^j::return               ; 다운로드
^d::return               ; 북마크
^+d::return
^+b::return
^+o::return              ; 북마크 관리자
^+a::return              ; 탭 검색
^+m::return              ; 프로필 바꾸기
^+Delete::return         ; 인터넷 사용 기록 삭제
^u::return               ; 소스 보기
F12::return              ; 개발자 도구
^+i::return
^+j::return
^+c::return
F1::return               ; 도움말 페이지
F7::return               ; 캐럿 브라우징
F10::return              ; 메뉴
F11::return
!f::return               ; 크롬 메뉴
!e::return
!Home::return            ; 홈페이지
MButton::return          ; 가운데 클릭(새 탭)
^LButton::return         ; Ctrl+클릭(새 탭)
+LButton::return         ; Shift+클릭(새 창)
#HotIf

^!+F12::ExitApp

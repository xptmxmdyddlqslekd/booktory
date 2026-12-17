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

^!+F12::ExitApp

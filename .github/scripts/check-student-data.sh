#!/usr/bin/env bash
# 저장소에 학생 개인 자료가 들어왔는지 검사해요. 하나라도 걸리면 실패(빨간 X)로 끝나요.
set -u
fail=0
bad() { echo "::error file=$1::$2"; fail=1; }

while IFS= read -r -d '' f; do
  base="${f##*/}"
  lower="$(printf '%s' "$f" | tr 'A-Z' 'a-z')"
  case "$lower" in
    *.xls|*.xlsx|*.xlsm|*.csv|*.tsv) bad "$f" "엑셀·CSV 파일은 올릴 수 없어요(대출 기록·이용자 목록일 수 있음)"; continue;;
    *.zip|*.7z|*.rar) bad "$f" "압축 파일은 올릴 수 없어요(안에 학생 자료가 있을 수 있음)"; continue;;
  esac
  case "$base" in
    library*.html) bad "$f" "옛 설치본 library.html에는 학생 자료가 들어 있어요"; continue;;
    북토리_*|*backup*|*Backup*|*백업*|*이용자*|*대출*|*회원*) bad "$f" "백업·이용자·대출 자료로 보이는 파일 이름이에요"; continue;;
  esac
  case "$lower" in
    *.json|*.webmanifest)
      case "$f" in
        bookstory-kiosk/catalog.json|bookstory-kiosk/site-data.json|bookstory-kiosk/locate.json|bookstory-kiosk/manifest.webmanifest|bookstory-kiosk/setup/return-button/manifest.json) ;;
        *) bad "$f" "허용되지 않은 자료 파일이에요. 올려도 되는 건 catalog.json·site-data.json·locate.json뿐이에요";;
      esac
      # 학생 자료에만 있는 항목이 들어 있으면 실패
      if grep -Eq '"(cards|cardSalt|pupils|events|hist|arch|attendance|badges)"[[:space:]]*:' "$f"; then
        bad "$f" "학생 자료(대출증·대출 기록·출석·배지) 항목이 들어 있어요"
      fi
      ;;
  esac
done < <(git ls-files -z)

# catalog.json은 책 정보 열만 있어야 해요
if [ -f bookstory-kiosk/catalog.json ]; then
  cols="$(head -c 2000 bookstory-kiosk/catalog.json | grep -o '"cols":\[[^]]*\]' || true)"
  if printf '%s' "$cols" | grep -Eq '이용자|대출자|회원|이름|성명|학번|학년|반|전화|생년'; then
    bad bookstory-kiosk/catalog.json "자료 목록에 사람 정보로 보이는 열이 있어요: $cols"
  fi
fi

if [ "$fail" = 0 ]; then echo "✔ 학생 개인 자료 없음"; fi
exit $fail

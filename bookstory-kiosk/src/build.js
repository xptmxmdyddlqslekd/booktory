#!/usr/bin/env node
/* 검색 PC 화면 합치기: src/ 조각들 → ../index.html (검색 PC), ../shelf/index.html (책 위치 입력 화면)
   node bookstory-kiosk/src/build.js          합쳐서 index.html 새로 쓰기
   node bookstory-kiosk/src/build.js --check  index.html이 조각들과 같은지 확인만 (다르면 실패)
   node bookstory-kiosk/src/build.js --line 1234  index.html 1234번째 줄이 어느 조각인지 (화면에 뜬 오류의 '줄 번호' 찾기)
   template.html의 @@include 경로@@ 줄이 그 파일 내용으로 바뀌어요. 다른 도구 설치는 필요 없어요. */
'use strict';
const fs = require('fs'), path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/\r\n/g, '\n');
/* [조각 틀, 만들어지는 파일] */
const PAGES = [['template.html', 'index.html'], ['shelf.html', 'shelf/index.html']];

const used = new Set();
const pages = PAGES.map(([tpl, name]) => {
  const mine = new Set(), at = [];
  const html = read(tpl).replace(/@@include (\S+)@@\n/g, (_, f) => {
    if (mine.has(f)) throw new Error('두 번 넣은 조각: ' + f);
    mine.add(f);
    used.add(f);
    const s = read(f);
    if (!s.endsWith('\n')) throw new Error('파일 끝에 줄바꿈이 없어요: ' + f);
    at.push([f, s]);
    return s;
  });
  if (html.includes('@@include')) throw new Error(tpl + '의 @@include 줄 모양이 잘못됐어요');
  return { name, out: path.join(__dirname, '..', name), html, at };
});
const { html, at } = pages[0];

/* 만들어 놓고 틀에 안 넣은 조각 찾기 */
for (const dir of ['css', 'html', 'js'])
  for (const f of fs.readdirSync(path.join(__dirname, dir)))
    if (!used.has(dir + '/' + f)) throw new Error('template.html에 없는 조각: ' + dir + '/' + f);

const li = process.argv.indexOf('--line');
if (li > 0) {
  const n = +process.argv[li + 1], lineOf = i => html.slice(0, i).split('\n').length;
  let from = 0, hit = 'template.html (조각 밖)';
  for (const [f, s] of at) {
    const i = html.indexOf(s, from), a = lineOf(i), b = a + s.split('\n').length - 2;
    from = i + s.length;
    if (n >= a && n <= b) { hit = f + ':' + (n - a + 1); break; }
  }
  console.log(hit);
} else if (process.argv.includes('--check')) {
  for (const p of pages) {
    const now = fs.existsSync(p.out) ? fs.readFileSync(p.out, 'utf8').replace(/\r\n/g, '\n') : '';
    if (now === p.html) continue;
    const a = now.split('\n'), b = p.html.split('\n');
    const i = b.findIndex((l, k) => l !== a[k]);
    console.error('✖ ' + p.name + '이 src/ 조각들과 달라요 (' + p.name + ' ' + ((i < 0 ? b.length : i) + 1) + '번째 줄부터).\n'
      + '  src/를 고친 뒤 node bookstory-kiosk/src/build.js 를 돌려 주세요. 만들어진 파일을 직접 고쳤다면 같은 내용을 src/에 옮겨 주세요.');
    process.exit(1);
  }
  console.log('✔ ' + pages.map(p => p.name).join('·') + ' = src/ 조각 ' + used.size + '개');
} else {
  for (const p of pages) {
    fs.mkdirSync(path.dirname(p.out), { recursive: true });
    fs.writeFileSync(p.out, p.html);
  }
  console.log('✔ ' + pages.map(p => p.name).join('·') + ' 새로 씀 (조각 ' + used.size + '개)');
}

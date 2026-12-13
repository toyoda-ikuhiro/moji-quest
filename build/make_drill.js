'use strict';
// 紙のドリル（ローマ字で 書く）と ローマ字表の もとデータを 作る → build/drill.json
//   こたえの ローマ字は ゲームと 同じ build/romaji.js で 出すので、画面の ガイドと かならず 同じに なる。
const fs = require('fs'), path = require('path'), R = require('./romaji.js');
const ROOT = path.resolve(__dirname, '..'), D = JSON.parse(fs.readFileSync(path.join(ROOT, 'ゲームデータ.json'), 'utf8'));
const NG = /答え|選[ばびぶべんぼ]|出来|下さい|全て|変換|間違|正確さ|[０-９Ａ-Ｚａ-ｚ]|～|  /;   // 表記統一_InCopy.jsx が 直す ことば。お手本に あると 書きかわって しまう
const bad = []; D.stages.forEach(s => s.list.forEach(p => { if (NG.test(p[0]) || NG.test(p[1])) bad.push(p[0]); }));
if (bad.length) { console.error('校正ルールに かかる お手本: ' + bad.join(' / ')); process.exit(1); }
const stages = D.stages.map(s => { const n = 6; return { id: s.id, name: s.name, enemy: s.enemy, img: s.img, kind: s.kind, theme: s.theme, rule: s.rule, list: s.list.slice(0, n).map(p => ({ t: p[0], k: p[1], r: R.hepburn(p[1]) })) }; });
const cell = k => { if (!k) return ['', '']; const o = R.parse(k)[0].opts; let a = [o[0]]; if (o[1] && /^(si|ti|tu|hu|zi|sy[auo]|ty[auo]|zy[auo])$/.test(o[1])) a.push(o[1]); if (k === 'ん') a = ['nn']; return [k, a.join('・')]; };
const main = ['あいうえお', 'かきくけこ', 'さしすせそ', 'たちつてと', 'なにぬねの', 'はひふへほ', 'まみむめも', 'や　ゆ　よ', 'らりるれろ', 'わ　を　ん', 'がぎぐげご', 'ざじずぜぞ', 'だぢづでど', 'ばびぶべぼ', 'ぱぴぷぺぽ'].map(r => r.split('').map(c => cell(c === '　' ? '' : c)));
const you = ['き', 'し', 'ち', 'に', 'ひ', 'み', 'り', 'ぎ', 'じ', 'び', 'ぴ'].map(c => ['ゃ', 'ゅ', 'ょ'].map(y => cell(c + y)));
fs.writeFileSync(path.join(__dirname, 'drill.json'), JSON.stringify({ stages, roma: { main, you } }, null, 1));
console.log('OK drill.json', stages.map(s => s.id + ':' + s.list.length).join(' '));
console.log(stages.map(s => s.theme + ' | ' + s.rule).join('\n'));
console.log(main.map(r => r.map(c => c.join('=')).join(' ')).join('\n')); console.log(you.map(r => r.map(c => c.join('=')).join(' ')).join('\n'));
console.log(stages.map(s => s.list.map(q => q.t + '=' + q.r).join(' / ')).join('\n'));

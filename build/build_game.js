'use strict';
// ゲーム（1つの HTML ファイル）を組み立てる：build/game_template.html ＋ 図版/svg ＋ 背景 ＋ ゲームデータ.json ＋ デザイン設定.json ＋ build/romaji.js
// 使い方: node build/build_game.js  →  もじうちクエスト.html
//         node build/build_game.js クリスマス  →  もじうちクエスト_クリスマス.html（登場人物だけ 図版_クリスマス/svg に さしかえる）
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const rd = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const A = {}, XMAS = process.argv[2] === 'クリスマス', OUT = XMAS ? 'もじうちクエスト_クリスマス.html' : 'もじうちクエスト.html';
for (const dir of XMAS ? ['図版/svg', '図版_クリスマス/svg'] : ['図版/svg']) for (const f of fs.readdirSync(path.join(ROOT, dir))) if (f.endsWith('.svg')) {
  let s = rd(dir + '/' + f).replace(/<\?xml[^>]*\?>\s*/, '').replace(/<!--[\s\S]*?-->\s*/g, '').replace(/\s+id="[^"]*"/g, '').replace(/>\s+</g, '><');
  A[f.replace('.svg', '')] = 'data:image/svg+xml;base64,' + Buffer.from(s).toString('base64');
}
for (const f of fs.readdirSync(path.join(ROOT, '背景'))) if (f.endsWith('.jpg')) A[f.replace('.jpg', '')] = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(ROOT, '背景', f)).toString('base64');
const TK = JSON.parse(rd('デザイン設定.json')), D = JSON.parse(rd('ゲームデータ.json'));
const colors = Object.keys(TK.color).map(k => `--${k}: ${TK.color[k].hex};`).join(' ');
let h = rd('build/game_template.html');
if (XMAS) { D.final.img = 'enemy6'; const a = 'filter: hue-rotate(250deg) saturate(1.5) drop-shadow'; if (!h.includes(a)) throw new Error('大魔王の 色がえの CSSが 見つからない'); h = h.replace(a, 'filter: drop-shadow').replace('<title>もじうちクエスト', '<title>もじうちクエスト クリスマス版'); }
// クリスマス版だけ：BGM（build/bgm_xmas.js）と 音楽の ボタンを 入れる
if (XMAS) { const put = (a, b) => { if (h.split(a).length !== 2) throw new Error('入れる 場所が 見つからない：' + a); h = h.replace(a, () => b); }, btn = '<button class="tgl bgmb"></button>';
  put('\nconst POS = [[', '\n' + rd('build/bgm_xmas.js') + 'const POS = [[');
  put('― 行き先を えらぼう ―</div></div>', `― 行き先を えらぼう ―</div><div class="tools">${btn}</div></div>`);
  put('<div class="tools"><button class="tgl" id="bHint">', `<div class="tools">${btn}<button class="tgl" id="bHint">`);
  put('<section class="screen on" id="title">', `<section class="screen on" id="title"><div class="bgmt">${btn}</div>`);
  put('</style>', '.bgmb.off { opacity: .75; } .bgmt { position: absolute; right: 22px; top: 112px; z-index: 5; }\n</style>'); }
h = h.replace('/*__COLORS__*/', colors).replace('__KIT__', TK.webFontKit).replace('/*__MONDAI__*/', () => rd('build/romaji.js')).replace('/*__ASSETS__*/{}', () => JSON.stringify(A)).replace('/*__DATA__*/{}', () => JSON.stringify(D));
fs.writeFileSync(path.join(ROOT, OUT), h);
console.log('OK ' + OUT, (h.length / 1024 / 1024).toFixed(2) + 'MB', '素材', Object.keys(A).length);

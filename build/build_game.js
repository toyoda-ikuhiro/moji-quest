'use strict';
// ゲーム（1つの HTML ファイル）を組み立てる：build/game_template.html ＋ 図版/svg ＋ 背景 ＋ ゲームデータ.json ＋ デザイン設定.json ＋ build/romaji.js
// 使い方: node build/build_game.js  →  もじうちクエスト.html
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const rd = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const A = {};
for (const f of fs.readdirSync(path.join(ROOT, '図版/svg'))) if (f.endsWith('.svg')) {
  let s = rd('図版/svg/' + f).replace(/<\?xml[^>]*\?>\s*/, '').replace(/<!--[\s\S]*?-->\s*/g, '').replace(/\s+id="[^"]*"/g, '').replace(/>\s+</g, '><');
  A[f.replace('.svg', '')] = 'data:image/svg+xml;base64,' + Buffer.from(s).toString('base64');
}
for (const f of fs.readdirSync(path.join(ROOT, '背景'))) if (f.endsWith('.jpg')) A[f.replace('.jpg', '')] = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(ROOT, '背景', f)).toString('base64');
const TK = JSON.parse(rd('デザイン設定.json')), D = JSON.parse(rd('ゲームデータ.json'));
const colors = Object.keys(TK.color).map(k => `--${k}: ${TK.color[k].hex};`).join(' ');
let h = rd('build/game_template.html');
h = h.replace('/*__COLORS__*/', colors).replace('__KIT__', TK.webFontKit).replace('/*__MONDAI__*/', () => rd('build/romaji.js')).replace('/*__ASSETS__*/{}', () => JSON.stringify(A)).replace('/*__DATA__*/{}', () => JSON.stringify(D));
fs.writeFileSync(path.join(ROOT, 'もじうちクエスト.html'), h);
console.log('OK もじうちクエスト.html', (h.length / 1024 / 1024).toFixed(2) + 'MB', '素材', Object.keys(A).length);

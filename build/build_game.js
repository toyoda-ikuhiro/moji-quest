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
  // 大きい 絵と After Effects の 動き（動き/シート・動き/道すじ.json）
  for (const f of fs.readdirSync(path.join(ROOT, '動き/シート'))) if (f.endsWith('.webp')) A['m_' + f.replace('.webp', '')] = 'data:image/webp;base64,' + fs.readFileSync(path.join(ROOT, '動き/シート', f)).toString('base64');
  const all = (a, b, n) => { if (h.split(a).length !== n + 1) throw new Error('かえる 場所の 数が ちがう：' + a); h = h.split(a).join(b); };
  put('\nconst POS = [[', rd('build/anim_xmas.js').replace('/*__WAY__*/{}', () => rd('動き/道すじ.json').trim()) + 'const POS = [[');
  put('<img id="enemyImg" alt="">', '<img id="enemyImg" alt=""><div class="spr" id="sprL" role="img" aria-label="ゆうしゃ"></div><div class="spr" id="sprR"></div><div class="spr" id="fxL"></div><div class="spr" id="fxR"></div><div class="num" id="dmg">-1</div>');
  put('<img class="who" id="rWho" alt="">', '<img class="who" id="rWho" alt=""><div class="spr" id="sprW"></div>');
  put('SE.appear(); e.classList.add("a-shake"); setTimeout(() => e.classList.remove("a-shake"), 500);', 'SE.appear(); enter(s.img);');
  put('SE.ok(); SE.hit(); const J', 'SE.ok(); const J');
  put('anim($("heroImg"), "a-lunge", 420); anim($("fx"), "go", 1000); setTimeout(() => anim($("enemyImg"), "a-hurt"), 180);', 'heroAttack();');
  put('}, B.boss ? 420 : 780);', '}, B.boss ? 420 : 960);');
  put('anim($("enemyImg"), "a-lungeE"); setTimeout(() => { anim($("heroImg"), "a-hurt"); anim($("flash"), "go"); }, 200);', 'enemyAttack();');
  put('return finish(false); B.lock = false; }, 800);', 'return finish(false); B.lock = false; }, 960);');
  all('$("enemyImg").classList.add("a-fall");', 'enemyFall();', 2); all('}, win ? 1000 : 700);', '}, win ? 1700 : 700);', 2);
  // 点数（40文字 ミスなしで 加点・20文字中 2文字 まちがいで 減点）
  put('\nconst POS = [[', rd('build/score_xmas.js') + 'const POS = [[');
  put('<div id="judge"></div>', '<div id="score">点数<span class="num" id="ptNum">100</span>　れんぞく<span><span class="num" id="ptRun">0</span>/40</span><div class="pb"><i id="ptBar"></i></div></div><div id="ptPop" role="status"></div><div id="judge"></div>');
  put('  drawStatus(); show("battle"); setPhase("intro");', '  ptStart(); drawStatus(); show("battle"); setPhase("intro");');
  put('if (r.ok) { B.keys++;', 'if (r.ok) { B.keys++; ptOk(1);');
  put('B.miss++; if (!B.boss) B.gauge++;', 'B.miss++; ptMiss(B.keys); if (!B.boss) B.gauge++;');
  put('if (v === t) { B.keys += t.length;', 'if (v === t) { B.keys += t.length; ptOk(B.fixed === B.n ? 0 : t.length);');
  put('B.miss++; let k = 0;', 'B.miss++; B.fixed = B.n; ptDiff(v, t).forEach(p => ptMiss(B.keys + p)); let k = 0;');
  put('<div class="sum"><div>正しさ', '<div class="sum"><div class="pt">点数<b class="num" id="rPt"></b></div><div>正しさ');
  put('<b class="num" id="rTime"></b></div></div>', '<b class="num" id="rTime"></b></div></div><p id="rPtSub"></p>');
  put('<th>いちばん 速い（1分間）</th>', '<th>いちばん 速い（1分間）</th><th>さいこう点</th>');
  put('<td class="num">${r.spd || "－"}</td></tr>', '<td class="num">${r.spd || "－"}</td><td class="num">${r.pt || "－"}</td></tr>');
  put('正しさ 97%いじょうで 勝ちです。</p>', '正しさ 97%いじょうで 勝ちです。<br><b>点数</b>：100点から はじまり、40文字 つづけて ミスなしで ＋10点、20文字の 中で 2文字 まちがえると −10点。</p>');
  put('</style>', rd('build/score_xmas.css') + '</style>');
  put('</style>', rd('build/anim_xmas.css') + '</style>');
  put('</style>', '.bgmb.off { opacity: .75; } .bgmt { position: absolute; right: 22px; top: 112px; z-index: 5; }\n</style>'); }
h = h.replace('/*__COLORS__*/', colors).replace('__KIT__', TK.webFontKit).replace('/*__MONDAI__*/', () => rd('build/romaji.js')).replace('/*__ASSETS__*/{}', () => JSON.stringify(A)).replace('/*__DATA__*/{}', () => JSON.stringify(D));
fs.writeFileSync(path.join(ROOT, OUT), h);
console.log('OK ' + OUT, (h.length / 1024 / 1024).toFixed(2) + 'MB', '素材', Object.keys(A).length);

'use strict';
// クリスマス版の 点数の 確認：本物の キー入力で 40文字 ミスなし・20文字中 2文字 まちがいを ためす
const path = require('path'), open = require('./cdp.js'), ROOT = path.resolve(__dirname, '..'), OUT = process.argv[2] || '/tmp';
(async () => {
  const c = await open(9493, 1280, 720, 1), { js, shot, sleep, send } = c, P = n => path.join(OUT, 'score_' + n + '.png'); let bad = 0;
  const CODE = { '-': 'Minus', ',': 'Comma', '.': 'Period' }, hit = async ch => { const code = CODE[ch] || (/\d/.test(ch) ? 'Digit' + ch : 'Key' + ch.toUpperCase()); await send('Input.dispatchKeyEvent', { type: 'keyDown', key: ch, code, text: ch }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: ch, code }); };
  const ready = async () => { for (let i = 0; i < 60 && await js('B.phase!=="q"||B.lock'); i++) await sleep(100); }, good = async n => { for (let i = 0; i < n; i++) { await ready(); await hit(await js('B.T.view().next')); } }, miss = async () => { await ready(); await hit('9'); };
  const is = async (n, e, w) => { const v = await js(e); const ok = String(v) === String(w); if (!ok) bad++; console.log((ok ? '○ ' : '× ') + n + '：' + v + (ok ? '' : '（正しくは ' + w + '）')); }, st = '[B.pt,B.run,B.ups,B.downs].join()';
  const start = async (i, x) => js(`S.openAll=true; ${x || ''}; startStage(${i}); $("bFight").click(); true`);
  await c.go('file://' + path.join(ROOT, 'もじうちクエスト_クリスマス.html').split('/').map(encodeURIComponent).join('/')); await js('localStorage.clear(); location.reload(); true'); await sleep(2000);
  await start(5); await good(39); await is('39文字では まだ', st, '100,39,0,0'); await good(1); await is('40文字で +10', st, '110,0,1,0'); await sleep(350); await shot(P('1up')); await good(40); await is('80文字で もう +10', st, '120,0,2,0');
  await good(5); await miss(); await is('1文字 ミス：れんぞくは 0、点は そのまま', st, '120,0,2,0'); await miss(); await miss(); await is('同じ 文字を 3回 ミスしても 1文字', st, '120,0,2,0'); await good(19); await miss(); await is('19文字 あとの ミス（20文字の 中）で −10', st, '110,0,2,1'); await sleep(350); await shot(P('2down'));
  await good(3); await miss(); await is('へらした あとは 数え なおし', st, '110,0,2,1'); await good(20); await miss(); await is('20文字 あとの ミス（20文字の 外）は へらない', st, '110,0,2,1');
  await start(0); await js('B.pt=5;true'); await good(1); await miss(); await good(1); await miss(); await is('0点より 下に ならない', st, '0,0,0,1');
  await start(0, 'S.input="henkan"'); await sleep(200); await js('$("hin").value=B.P[0].slice(0,3)+"X"+B.P[0].slice(4); submit(); true'); await is('へんかん：1文字 ちがい', st, '100,0,0,0'); await sleep(1100); await js('$("hin").value="XY"+B.P[0].slice(2); submit(); true'); await is('へんかん：つぎは べつの 2文字 → −10', 'B.pt+","+B.downs', '90,1');
  await start(1, 'S.input="henkan"'); let L = 0; for (let i = 0; i < 5; i++) { await ready(); L += await js('norm(B.P[0]).length'); await js('$("hin").value=B.P[0]; submit(); true'); await sleep(300); } await is('へんかん：' + L + '文字 ミスなし', 'B.pt', 100 + 10 * Math.floor(L / 40)); await sleep(3200); await shot(P('3result')); await is('さいこう点の きろく', 'S.st[ST[1].id].pt', 100 + 10 * Math.floor(L / 40));
  await js('modal("result",false); S.input="romaji"; drawRec(); modal("rec"); true'); await sleep(300); await shot(P('4rec')); await js('modal("rec",false); show("title"); modal("how"); true'); await sleep(300); await shot(P('5how'));
  await is('はみ出し', '["how","rec","result"].map(i=>{$(i).classList.add("on");const r=$(i).querySelector(".box").getBoundingClientRect(),b=$(i).querySelector(".box");const o=r.top<0||r.bottom>720||b.scrollWidth>b.clientWidth+1||b.scrollHeight>b.clientHeight+1;$(i).classList.remove("on");return o}).join()', 'false,false,false');
  console.log('だめ: ' + bad + ' エラー: ' + (c.errors.join('|') || 'なし')); c.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('ERR', e); process.exit(1); });

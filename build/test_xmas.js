'use strict';
// クリスマス版の 確認：全員の 場面を 撮り、1ステージと さいごの たたかいを 本物の キー入力で 勝つまで 通す
const path = require('path'), fs = require('fs'), open = require('./cdp.js'), ROOT = path.resolve(__dirname, '..'), OUT = path.join(ROOT, 'プレビュー');
const CODE = { '-': 'Minus', ',': 'Comma', '.': 'Period' };
(async () => {
  const c = await open(9484, 1280, 720, 1), { js, shot, sleep, send } = c, P = n => path.join(OUT, 'クリスマス_' + n + '.png');
  const hit = async ch => { const code = CODE[ch] || 'Key' + ch.toUpperCase(); await send('Input.dispatchKeyEvent', { type: 'keyDown', key: ch, code, text: ch }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: ch, code }); };
  await c.go('file://' + path.join(ROOT, 'もじうちクエスト_クリスマス.html').split('/').map(encodeURIComponent).join('/')); await js('localStorage.clear(); location.reload(); true'); await sleep(3500);
  console.log(await js('document.title')); await shot(P('01_タイトル'));
  await js('S.openAll=true; drawMap(); show("map"); true'); await sleep(400); await shot(P('02_地図'));
  for (let i = 0; i < 6; i++) { await js(`startStage(${i}); $("bFight").click(); true`); await sleep(900); await shot(P('0' + (i + 3) + '_' + ['モジムシ', 'テンテンガエル', 'チビキノコ', 'ブンブック', '魔王', '大魔王'][i]));
    if (i > 0 && i < 5) continue;
    let g = 0; while (await js('B.phase') !== 'end' && g++ < 80) { if (await js('B.phase !== "q" || B.lock')) { await sleep(100); continue; }
      for (const k of await js('B.T.view().list.filter(x=>!x.space&&x.state!=="done").map(x=>x.rest).join("")')) { await hit(k); if (await js('B.phase') === 'end') break; } await sleep(200); }
    await sleep(2300); console.log('ステージ' + (i + 1) + ': ' + await js('$("rTtl").textContent')); if (i === 5) await shot(P('09_けっか')); await js('modal("result", false); true'); }
  console.log('絵の 読みこみ失敗: ' + await js('[...document.images].filter(e=>e.getAttribute("src")&&!e.naturalWidth).length') + ' エラー: ' + (c.errors.join('|') || 'なし')); c.close(); process.exit(0);
})().catch(e => { console.error('ERR', e); process.exit(1); });

'use strict';
// クリスマス版の 動きの 確認：こうげき・ダメージ・たおれる・けっかの 画面を コマごとに 撮る。文の まどや 手と 絵が 重ならないか、動きを へらす 設定で 止まるかも 見る
const path = require('path'), open = require('./cdp.js'), ROOT = path.resolve(__dirname, '..'), OUT = process.argv[2] || '/tmp';
(async () => {
  const c = await open(9491, 1280, 720, 1), { js, shot, sleep, send } = c, P = n => path.join(OUT, 'anim_' + n + '.png'), url = 'file://' + path.join(ROOT, 'もじうちクエスト_クリスマス.html').split('/').map(encodeURIComponent).join('/');
  await c.go(url); await js('localStorage.clear(); location.reload(); true'); await sleep(2500); await js('S.openAll=true; true');
  await shot(P('00title')); await js('startStage(1); true'); await sleep(150); await shot(P('01enter')); await sleep(1300); await shot(P('02intro')); await js('$("bFight").click(); true'); await sleep(900); await shot(P('03battle'));
  const ov = await js(`(() => { const R = id => $(id).getBoundingClientRect(), o = []; const hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1; const ids = ["heroPlate","enemyPlate","gauge","stat","msg","kb"]; for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) if (hit(R(ids[i]), R(ids[j]))) o.push(ids[i] + "×" + ids[j]); const L = R("sprL"), r = R("sprR"), L2 = { left: L.left + 60, right: L.right - 60, top: L.top + 60, bottom: L.bottom - 40 }, r2 = { left: r.left + 60, right: r.right - 60, top: r.top + 60, bottom: r.bottom - 40 }; ids.forEach(k => { if (hit(L2, R(k))) o.push("ゆうしゃ×" + k); if (hit(r2, R(k))) o.push("まもの×" + k); }); const m = $("msg"); if (m.scrollHeight > m.clientHeight + 1) o.push("文の まどが はみだす " + m.scrollHeight + ">" + m.clientHeight); return o.join(", ") || "なし"; })()`); console.log('重なり:', ov);
  await js('heroAttack(); true'); for (const n of [1, 2, 3, 4, 5]) { await sleep(110); await shot(P('1hero' + n)); }
  await sleep(1200); await js('enemyAttack(); true'); for (const n of [1, 2, 3, 4, 5]) { await sleep(110); await shot(P('2enemy' + n)); }
  await sleep(1200); console.log('もどる位置:', await js('[$("sprL").style.transform, $("sprR").style.transform, $("battle").style.transform, $("sprL")._a, $("sprR")._a].join("|")'));
  await js('enemyFall(); true'); for (const n of [1, 2, 3, 4]) { await sleep(300); await shot(P('3fall' + n)); }
  console.log('エラー:', c.errors.join('|') || 'なし');
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); await c.go(url); await sleep(1500); await js('S.openAll=true; startStage(0); $("bFight").click(); true'); await sleep(500); const a = await js('$("sprR").style.backgroundPosition'); await js('heroAttack(); true'); await sleep(800); await shot(P('4calm')); console.log('動きを へらす:', a, '→', await js('$("sprR").style.backgroundPosition+" "+$("sprL").style.transform+" fx:"+$("fxR").style.visibility'), 'エラー:', c.errors.join('|') || 'なし');
  c.close(); process.exit(0);
})().catch(e => { console.error('ERR', e); process.exit(1); });

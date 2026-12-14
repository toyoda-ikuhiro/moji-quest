'use strict';
// ゲームの動作確認：本物の キー入力で 全ステージを 通し、ミス・へんかんモード・時間・まけ も たしかめて、画面を プレビュー/ に撮る
const path = require('path'), fs = require('fs'), open = require('./cdp.js');
const ROOT = path.resolve(__dirname, '..'), OUT = path.join(ROOT, 'プレビュー'); fs.mkdirSync(OUT, { recursive: true });
const furl = p => 'file://' + p.split('/').map(encodeURIComponent).join('/');
const CODE = { '-': 'Minus', ',': 'Comma', '.': 'Period', ';': 'Semicolon', '/': 'Slash' };
(async () => {
  const c = await open(9473, 1280, 720, 1); const { js, shot, sleep, send } = c;
  const hit = async ch => { const code = CODE[ch] || (/[0-9]/.test(ch) ? 'Digit' + ch : 'Key' + ch.toUpperCase()); await send('Input.dispatchKeyEvent', { type: 'keyDown', key: ch, code, text: ch }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: ch, code }); };
  const P = n => path.join(OUT, n);
  await c.go(furl(path.join(ROOT, 'もじうちクエスト.html'))); await js('localStorage.clear(); location.reload(); true'); await sleep(1200);
  const log = [];
  await sleep(2500); log.push('フォント: ' + await js(`[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family+' '+f.weight).join(', ')`));
  await shot(P('ゲーム_01_タイトル.png'));
  await js(`$("bHow").click()`); await sleep(300); await shot(P('ゲーム_02_あそびかた.png')); await js(`$("bHowClose").click()`);
  await js(`$("bSet").click()`); await sleep(300); await shot(P('ゲーム_03_せってい.png')); await js(`$("bSetClose").click()`);
  await js(`$("bStart").click()`); await sleep(300); await shot(P('ゲーム_04_地図.png'));
  log.push('最初に ひらいている ステージ: ' + await js(`[...document.querySelectorAll('.node')].map(n=>n.classList.contains('lock')?'×':'○').join('')`));
  const alt = s => s.replace(/shi/g, 'si').replace(/chi/g, 'ti').replace(/tsu/g, 'tu').replace(/fu/g, 'hu').replace(/ji/g, 'zi').replace(/sh([auo])/g, 'sy$1').replace(/ch([auo])/g, 'ty$1').replace(/j([auo])/g, 'zy$1');
  for (let i = 0; i < 5; i++) {
    await js(`drawMap(); show("map"); document.querySelectorAll('.node')[${i}].click()`); await sleep(400);
    if (i === 0) await shot(P('ゲーム_05_まものが出た.png'));
    await hit('Enter').catch(() => 0); await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter' }); await sleep(250);
    let guard = 0, shotN = 0;
    while (await js('B.phase') !== 'end' && guard++ < 40) {
      if (await js('B.phase !== "q" || B.lock')) { await sleep(120); continue; }
      let keys = await js(`Romaji.hepburn(B.P[1]).replace(/ /g, "")`); if (i === 1 || i === 4) keys = alt(keys);   // 2・5 は 訓令式（si, ti, tu…）で 打つ
      if (i === 2 && guard < 3) { for (const w of 'qqqqq') await hit(w); await sleep(350); if (!shotN++) await shot(P('ゲーム_08_こうげきされた.png')); await sleep(700);
        await js(`$("bHint").click()`); await sleep(250); await shot(P('ゲーム_09_ヒント.png')); await js(`$("bHintClose").click()`); }
      const half = Math.floor(keys.length / 2);
      for (let k = 0; k < keys.length; k++) { await hit(keys[k]); if (k === half - 1 && guard === 1 && (i === 0 || i === 3 || i === 4)) { await sleep(200); await shot(P(i === 0 ? 'ゲーム_06_はじまりの草原.png' : i === 3 ? 'ゲーム_11_文を打つ.png' : 'ゲーム_12_長い文を打つ.png')); } }
      if (i === 0 && guard === 1) { await sleep(330); await shot(P('ゲーム_07_せいかい.png')); }
      await sleep(900);
    }
    await sleep(2300);
    const r = await js(`({ttl:$("rTtl").textContent, acc:$("rAcc").textContent, ng:$("rNg").textContent, spd:$("rSpd").textContent, stars:document.querySelectorAll('#rStars img.got').length, ok:B.ok, max:B.max})`);
    log.push(`ステージ${i + 1}: ${r.ttl} 打てた文${r.ok}/${r.max} 割合${r.acc} ミス${r.ng} 速さ${r.spd} ほし${r.stars}`);
    if (i === 2 || i === 4) await shot(P(`ゲーム_${i === 2 ? '10' : '13'}_けっか.png`));
    if (i === 2) log.push('けっかの ボタン（3つ）が 画面の 中か: ' + await js(`Math.round($('rBtns').getBoundingClientRect().bottom) + '/' + Math.round(document.querySelector('#result .box').getBoundingClientRect().bottom)`));
    if (i === 0) log.push('文の まどの 中か: ' + await js(`Math.round($('tNote').getBoundingClientRect().bottom) + '/' + Math.round($('msg').getBoundingClientRect().bottom)`));
    await js(`modal("result", false)`);
  }
  // さいごの たたかい（3分で 500文字・正しさ 97%いじょう）
  log.push('さいごの たたかいが ひらいたか: ' + await js(`drawMap(), [...document.querySelectorAll('.node')].map(n=>n.classList.contains('lock')?'×':'○').join('')`));
  const boss = async (name, missEvery, shots) => {
    await js(`drawMap(); show("map"); document.querySelectorAll('.node')[5].click()`); await sleep(400); if (shots) await shot(P('ゲーム_21_さいごのたたかい.png'));
    await js(`$("bFight").click()`); await sleep(250); let n = 0, g2 = 0, shotN2 = 0;
    while (await js('B.phase') !== 'end' && g2++ < 60) {
      if (await js('B.phase !== "q" || B.lock')) { await sleep(100); continue; }
      const keys = await js(`(()=>{ const v=B.T.view(); return v.list.filter(c=>!c.space&&c.state!=="done").map(c=>c.rest).join(""); })()`);
      if (shots && g2 > 2 && !shotN2++) { for (const k of keys.slice(0, 9)) await hit(k); await hit('1'); await sleep(200); await shot(P('ゲーム_22_さいごのたたかい_打つ.png')); continue; }
      for (const k of keys) { if (missEvery && ++n % missEvery === 0) await hit('1'); await hit(k); if (await js('B.phase') === 'end') break; }
      await sleep(200);
    }
    await sleep(2300); log.push(`さいごの たたかい${name}: ` + await js(`$("rTtl").textContent + ' ／' + $("rSub").textContent + ' 打った' + B.keys + ' 正しさ' + $("rAcc").textContent + ' ミス' + $("rNg").textContent + ' 速さ' + $("rSpd").textContent + ' 時間' + $("rTime").textContent + ' ほし' + document.querySelectorAll('#rStars img.got').length`));
    if (shots) await shot(P('ゲーム_23_さいごのたたかい_けっか.png')); await js(`modal("result", false)`);
  };
  await boss('（25回に 1回 ミス）', 25, false); log.push('  まだ ほし: ' + await js('rec(6).stars'));
  await boss('（1回 ミス）', 0, true);
  await js(`startStage(5); $("bFight").click(); true`); await sleep(300); for (const k of 'qqq') await hit(k); await js('B.left = 0.4; true'); await sleep(2200);
  log.push('さいごの たたかい（時間ぎれ）: ' + await js(`$("rTtl").textContent + ' ／' + $("rSub").textContent`)); await shot(P('ゲーム_24_さいごのたたかい_時間ぎれ.png')); await js(`modal("result", false)`);
  await js(`S.input="henkan"; startStage(5); $("bFight").click(); true`); await sleep(300); log.push('へんかんの せっていでも ローマ字で 打つか: ' + await js(`!$("battle").classList.contains("henkan") && getComputedStyle($("kb")).display !== "none"`)); await js('B.phase="end"; S.input="romaji"; true');
  // へんかんモード
  await js(`S.input="henkan"; startStage(3); $("bFight").click()`); await sleep(400); await shot(P('ゲーム_14_へんかんモード.png'));
  await js(`$("hin").value = B.P[0].slice(0, 3) + "ん" + B.P[0].slice(4); submit()`); await sleep(1100); await shot(P('ゲーム_15_へんかん_ちがい.png'));
  log.push('へんかん：ちがう文 → ' + await js(`$("tNote").textContent + '（ハート ' + B.life + '）'`));
  let g = 0; while (await js('B.phase') !== 'end' && g++ < 30) { if (await js('B.lock')) { await sleep(150); continue; } await js(`$("hin").value = B.P[0]; submit()`); await sleep(950); }
  await sleep(2000); log.push('へんかん：' + await js(`$("rTtl").textContent + ' ミス' + $("rNg").textContent + ' ほし' + document.querySelectorAll('#rStars img.got').length`)); await js(`modal("result", false)`);
  // まけるまで まちがえる
  await js(`S.input="romaji"; startStage(0); $("bFight").click()`); await sleep(300);
  for (let k = 0; k < 15; k++) { while (await js('B.lock')) await sleep(100); if (await js('B.phase') !== 'q') break; await hit('1'); await sleep(60); }
  await sleep(2200); log.push('ハートが なくなると: ' + await js(`$("rTtl").textContent`)); await shot(P('ゲーム_16_まけ.png')); await js(`modal("result", false)`);
  // 時間で こうげき
  await js(`S.timer=true; startStage(0); $("bFight").click(); B.tLeft=0.3; true`); await sleep(900); log.push('時間ぎれ: ハート ' + await js('B.life') + ' / ' + await js('life()') + '「' + await js('$("tNote").textContent') + '」'); await sleep(500); await shot(P('ゲーム_17_時間あり.png')); await js('S.timer=false; B.phase="end"; true');
  // ガイドなし・たっぷり
  await js(`S.guide=false; S.len=3; startStage(4); $("bFight").click()`); await sleep(400); await shot(P('ゲーム_18_ガイドなし.png')); log.push('たっぷり：魔王の 文の 数 ' + await js('B.max') + '、ハート ' + await js('B.life')); await js('S.guide=true; S.len=1; B.phase="end"; true');
  await js(`drawRec(); modal("rec")`); await sleep(200); await shot(P('ゲーム_19_きろく.png')); await js(`modal("rec", false); drawMap(); show("map")`); await sleep(300); await shot(P('ゲーム_20_地図クリア後.png'));
  log.push('きろく: ' + await js(`JSON.stringify(S.st)`));
  // どの 文も まどに おさまるか
  await js(`startStage(4); $("bFight").click()`); await sleep(200);
  log.push('文が まどに おさまるか: ' + await js(`(()=>{ let bad=[], n=0; D.stages.forEach(s=>s.list.forEach(p=>{ B.P=p; B.T=new Romaji.Typer(p[1]); drawType(); n++; ["tT","tK","tR"].forEach(id=>{ const w=$(id).scrollWidth; if (w>1196) bad.push(p[0]+" "+id+" "+w); }); })); return n+"文 はみ出し "+(bad.length?bad.join(" / "):"なし"); })()`));
  log.push('キーボードが 画面の 中か: ' + await js(`(()=>{ const r=$("kb").getBoundingClientRect(), k=[...document.querySelectorAll("#kb .k")].map(e=>e.getBoundingClientRect()); return Math.round(Math.max(...k.map(x=>x.bottom)))+"/720 右 "+Math.round(Math.max(...k.map(x=>x.right)))+" 手の左 "+Math.round($("handR").getBoundingClientRect().left); })()`));
  log.push('けっかの ボタンが 画面の 中か: ' + await js(`(()=>{ modal('result'); const r=$('rBtns').getBoundingClientRect(); modal('result',false); return Math.round(r.bottom)+'/720'; })()`));
  log.push('エラー: ' + (c.errors.length ? c.errors.join(' | ') : 'なし'));
  console.log(log.join('\n')); fs.writeFileSync(path.join(__dirname, 'test_game.txt'), log.join('\n') + '\n'); c.close(); process.exit(0);
})().catch(e => { console.error('ERR', e.stack || e); process.exit(1); });

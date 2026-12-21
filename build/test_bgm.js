'use strict';
// クリスマス版の 音楽の 確認：曲の 切りかえ・あり／なし・音の 大きさ（音われ）・画面
const path = require('path'), fs = require('fs'), open = require('./cdp.js'), ROOT = path.resolve(__dirname, '..'), SHOT = process.argv[2] || path.join(ROOT, 'プレビュー');
(async () => {
  const c = await open(9486, 1280, 720, 1), { js, shot, sleep, send } = c;
  await c.go('file://' + path.join(ROOT, 'もじうちクエスト_クリスマス.html').split('/').map(encodeURIComponent).join('/')); await js('localStorage.clear(); location.reload(); true'); await sleep(3000);
  const st = async n => console.log(n + ': 曲=' + await js('BGM.cur') + ' 音量=' + await js('BGM.bus ? BGM.bus.gain.value.toFixed(2) : "-"') + ' ' + await js('AC ? AC.state : "まだ"'));
  const click = async sel => { const r = await js(`(()=>{const e=[...document.querySelectorAll(${JSON.stringify(sel)})].find(e=>e.offsetParent),r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`); for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x: r[0], y: r[1], button: 'left', clickCount: 1 }); await sleep(900); };
  await st('開いた 直後'); await shot(SHOT + '/音楽_1_タイトル.png'); await click('#bStart'); await st('地図'); await shot(SHOT + '/音楽_2_地図.png');
  await js('S.openAll=true; drawMap(); true');
  for (const i of [0, 3, 4, 5]) { await js(`startStage(${i}); $("bFight").click(); true`); await sleep(900); await st('ステージ' + (i + 1)); if (i === 0) await shot(SHOT + '/音楽_3_たたかい.png'); }
  await js('B.left = 0; finishBoss(); true'); await sleep(1800); await st('けっか'); await js('modal("result", false); drawMap(); show("map"); true');
  await click('.bgmb'); await st('なしに した'); console.log('保存: ' + await js('JSON.parse(localStorage.getItem(KEY)).bgm') + ' ' + await js('document.querySelector(".bgmb").textContent')); await click('.bgmb'); await st('ありに した');
  await js('show("title"); drawSet(); modal("setting"); true'); await sleep(300); await shot(SHOT + '/音楽_4_せってい.png'); console.log('せっていの はみ出し: ' + await js('(()=>{const r=document.querySelector("#setting .box").getBoundingClientRect();return r.top<0||r.bottom>720})()'));
  for (const k of ['map', 'battle', 'boss']) { const r = JSON.parse(await js(`(async()=>{const T=BGM_T["${k}"],sec=T.roots.length*4*60/T.bpm,o=new OfflineAudioContext(1,Math.ceil((sec+1)*22050),22050);const n=bgmLoop(o,o.destination,T,0);const b=await o.startRendering(),d=b.getChannelData(0);let p=0,q=0;for(const v of d){p=Math.max(p,Math.abs(v));q+=v*v}const w=new Int16Array(d.length);d.forEach((v,i)=>w[i]=Math.max(-1,Math.min(1,v))*32767);let s="";const u=new Uint8Array(w.buffer);for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return JSON.stringify({name:T.name,n,p,rms:Math.sqrt(q/d.length),pcm:btoa(s)})})()`));
    console.log(`${k}「${r.name}」 ${r.n.toFixed(1)}秒 さいだい ${r.p.toFixed(2)} 平均 ${r.rms.toFixed(3)}`);
    if (process.argv[2]) { const d = Buffer.from(r.pcm, 'base64'), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(22050, 24); h.writeUInt32LE(44100, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40); fs.writeFileSync(`${SHOT}/${k}.wav`, Buffer.concat([h, d])); } }
  console.log('エラー: ' + (c.errors.join('|') || 'なし')); c.close(); process.exit(0);
})().catch(e => { console.error('ERR', e); process.exit(1); });

'use strict';
// XD プラグイン（XDプラグイン/moji-quest/main.js）を Chrome 上の再現環境で動かし、画面のプレビュー PNG を作る
// 使い方: node build/xd_preview.js   → 画面/*.png（XD から本番の PNG を書き出したら上書きされる）と build/ud_check.txt
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, '画面'); fs.mkdirSync(OUT, { recursive: true });
const PLUG = path.join(process.env.HOME, 'Library/Application Support/Adobe/Adobe XD/develop/moji-quest');
const LT = path.join(process.env.HOME, 'Library/Application Support/Adobe/CoreSync/plugins/livetype');
const PORT = 9367, CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const furl = p => 'file://' + p.split('/').map(encodeURIComponent).join('/');
const FONTS = { 'DNPShueiMinPr6|B': '.r/.35693.otf', 'FOT-UDMarugo_Large Pr6N|M': '.w/.35676.otf', 'FOT-UDMarugo_Large Pr6N|B': '.w/.51884.otf', 'DNP 秀英明朝 Pr6|B': '.r/.35693.otf', 'FOT-UD丸ゴ_ラージ Pr6N|M': '.w/.35676.otf', 'FOT-UD丸ゴ_ラージ Pr6N|B': '.w/.51884.otf', 'Montserrat|Bold': '.w/.37466.otf', 'Montserrat|ExtraBold': '.r/.37469.otf' };
function tree(dir) { const o = {}; for (const n of fs.readdirSync(dir)) { if (n.startsWith('.')) continue; const p = path.join(dir, n); o[n] = fs.statSync(p).isDirectory() ? { children: tree(p) } : { name: n, isFile: true, isFolder: false, url: furl(p), nativePath: p }; } return o; }
(async () => {
  const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, '--remote-allow-origins=*', '--allow-file-access-from-files', `--user-data-dir=/tmp/claude-501/xdemu-moji`,
    '--window-size=7000,1800', '--hide-scrollbars', '--no-first-run', '--disable-gpu', '--lang=ja', 'about:blank'], { stdio: 'ignore' });
  process.on('exit', () => { try { chrome.kill('SIGKILL'); } catch {} });
  let targets; for (let i = 0; i < 60; i++) { try { targets = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); break; } catch { await sleep(250); } }
  const ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);
  let id = 0; const pend = new Map(), lis = [];
  ws.onmessage = m => { const j = JSON.parse(m.data); if (j.id && pend.has(j.id)) { const { res, rej } = pend.get(j.id); pend.delete(j.id); j.error ? rej(new Error(j.error.message)) : res(j.result); } else lis.forEach(l => l(j)); };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  const js = async e => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text); return r.result.value; };
  await send('Page.enable'); await send('Runtime.enable');
  const loaded = new Promise(r => lis.push(j => { if (j.method === 'Page.loadEventFired') r(); }));
  const pre = `window.__FONT_FILES=${JSON.stringify({})};window.__PLUGIN_TREE=${JSON.stringify(tree(PLUG))};`;
  await send('Page.addScriptToEvaluateOnNewDocument', { source: pre });
  await send('Page.navigate', { url: furl(path.join(__dirname, 'xd_emu', 'index.html')) }); await loaded;
  for (const k in FONTS) await js(`__defineFont(${JSON.stringify(k)}, ${JSON.stringify(furl(path.join(LT, FONTS[k])))})`);
  await js('document.fonts.ready.then(()=>true)');
  const src = fs.readFileSync(path.join(PLUG, 'main.js'), 'utf8'), tk = fs.readFileSync(path.join(PLUG, 'tokens.js'), 'utf8');
  const out = await js(`__runPlugin(${JSON.stringify(src)}, ${JSON.stringify(tk)}, "buildAll")`);
  console.log('--- プラグインのログ ---\n' + out);
  console.log('足りないフォント:', await js('[...__xd.missingFonts].join(", ")') || 'なし');
  console.log('アセット: 色', await js('window.__assetColors'), '文字', await js('window.__assetStyles'));
  await sleep(800);
  // UD の自動チェック（文字の大きさ・押せる範囲）
  const ud = await js(`(()=>{const res=[];for(const ab of __xd.root.children){const walk=(n)=>{for(const c of n.children){walk(c);}};
    const els=ab.el.querySelectorAll('.n');let small=[],taps=[],cnt=0;
    els.forEach(e=>{if(e.dataset.kind==='text'){cnt++;const fs=parseFloat(e.style.fontSize);if(fs<18&&!/^10 /.test(ab.name))small.push(fs+'pt「'+e.textContent.slice(0,12)+'」');}
      if((e.dataset.name||'').startsWith('押せる範囲')){const w=parseFloat(e.style.width),h=parseFloat(e.style.height);taps.push((w>=44&&h>=44?'○ ':'× ')+e.dataset.name);}});
    res.push({ab:ab.name,texts:cnt,small,taps});}return res;})()`);
  const lines = ['XD 画面の UD 自動チェック（' + new Date().toLocaleString('ja-JP') + '）', '基準：文字18pt以上（スタイル見本の 注記は のぞく）、押せる範囲44×44pt以上', ''];
  for (const r of ud) { lines.push('■ ' + r.ab + '　文字 ' + r.texts + ' 個'); lines.push('  18pt未満の文字：' + (r.small.length ? r.small.join(' / ') : 'なし')); if (r.taps.length) lines.push('  押せる範囲：' + r.taps.join(' / ')); }
  fs.writeFileSync(path.join(__dirname, 'xd_check.txt'), lines.join('\n') + '\n');
  // アートボードごとに撮影（2倍）
  await send('Emulation.setDeviceMetricsOverride', { width: 7000, height: 1800, deviceScaleFactor: 1.5, mobile: false });
  await sleep(500);
  const abs = await js(`__xd.root.children.map(a=>({name:a.name,x:a.tx,y:a.ty,w:a.width,h:a.height}))`);
  const man = {};
  for (const a of abs) {
    const img = await send('Page.captureScreenshot', { format: 'png', clip: { x: a.x, y: a.y, width: a.w, height: a.h, scale: 1 }, captureBeyondViewport: true });
    const fn = a.name.replace(/[\/\\:*?"<>|]/g, '_') + '.png'; fs.writeFileSync(path.join(OUT, fn), Buffer.from(img.data, 'base64')); man[a.name] = { file: fn, w: a.w, h: a.h, x: a.x, y: a.y };
    console.log('shot', fn, a.w + 'x' + a.h);
  }
  fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify({ source: 'xd_preview（再現環境）', made: new Date().toISOString(), boards: man }, null, 1));
  chrome.kill('SIGKILL'); process.exit(0);
})().catch(e => { console.error('ERR', e.stack || e); process.exit(1); });

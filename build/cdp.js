'use strict';
// ヘッドレス Chrome を CDP で動かす小さな道具（ゲームの動作確認・画面撮影用）
const { spawn } = require('child_process');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const sleep = ms => new Promise(r => setTimeout(r, ms));
module.exports = async function open(port, w, h, scale) {
  const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, '--remote-allow-origins=*', '--allow-file-access-from-files', `--user-data-dir=/tmp/claude-501/zq-${port}`,
    `--window-size=${w},${h}`, '--hide-scrollbars', '--no-first-run', '--disable-gpu', '--lang=ja', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore' });
  process.on('exit', () => { try { chrome.kill('SIGKILL'); } catch {} });
  let targets; for (let i = 0; i < 80; i++) { try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); break; } catch { await sleep(250); } }
  const ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  let id = 0; const pend = new Map(), lis = [];
  ws.onmessage = m => { const j = JSON.parse(m.data); if (j.id && pend.has(j.id)) { const { res, rej } = pend.get(j.id); pend.delete(j.id); j.error ? rej(new Error(j.error.message)) : res(j.result); } else lis.forEach(l => l(j)); };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  const js = async e => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text); return r.result.value; };
  const errors = []; lis.push(j => { if (j.method === 'Runtime.exceptionThrown') errors.push(j.params.exceptionDetails.exception ? j.params.exceptionDetails.exception.description : j.params.exceptionDetails.text); if (j.method === 'Runtime.consoleAPICalled' && j.params.type === 'error') errors.push(j.params.args.map(a => a.value).join(' ')); });
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: scale || 1, mobile: false });
  const go = async url => { const loaded = new Promise(r => { const f = j => { if (j.method === 'Page.loadEventFired') r(); }; lis.push(f); }); await send('Page.navigate', { url }); await loaded; };
  const shot = async (file, clip) => { const r = await send('Page.captureScreenshot', Object.assign({ format: 'png' }, clip ? { clip: Object.assign({ scale: 1 }, clip) } : {})); require('fs').writeFileSync(file, Buffer.from(r.data, 'base64')); };
  return { send, js, go, shot, errors, sleep, close: () => chrome.kill('SIGKILL') };
};

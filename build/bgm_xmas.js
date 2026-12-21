/* ---------- クリスマスの BGM（クリスマス版だけ。ブラウザーで 音を 作って 鳴らす） ----------
   map：ひいらぎ かざろう ／ battle：雪原の たたかい（このソフト用の 曲。後半は ジングルベルを 短調に した もの）
   boss：世の人 忘るな（決戦用の はげしい 編曲）。もとの 歌は どれも 作曲者の 権利が 切れた 昔の 歌。
   mel=[音の高さ（MIDI番号。0は 休み）, 長さ（拍）]、roots=小節ごとの ベースの 音、minor=短調の 小節の 和音に する 音
   dr=1拍の 半分ごとの 打楽器（k 大だいこ・s 小だいこ・j すず）、rock=戦いの 曲の 音色（電気ギター風の 音・きざむ ベース） */
const BGM_T = (() => {
  const deck = [[72,1.5],[70,.5],[69,1],[67,1], [65,1],[67,1],[69,1],[65,1], [67,.5],[69,.5],[70,.5],[67,.5],[69,1.5],[67,.5], [65,1],[64,1],[65,2]];
  const rest = [[69,1],[76,1],[76,1],[74,1], [72,1],[71,1],[69,1],[67,1], [69,1],[71,1],[72,1],[74,1]];
  return {
    map: { name: "ひいらぎ かざろう", bpm: 112, mv: .1, bv: .075, dr: "j.j.j.j.",
      roots: [[53],[53],[48,53],[48,53], [53],[53],[48,53],[48,53], [48],[53],[53],[43,48], [53],[53],[46,53],[48,53]],
      mel: [...deck, ...deck, [67,1.5],[69,.5],[70,1],[67,1], [69,1.5],[70,.5],[72,1],[67,1], [69,.5],[71,.5],[72,1],[74,.5],[76,.5],[77,1], [76,1],[74,1],[72,2],
        [72,1.5],[70,.5],[69,1],[67,1], [65,1],[67,1],[69,1],[65,1], [74,.5],[74,.5],[74,.5],[74,.5],[72,1.5],[70,.5], [69,1],[67,1],[65,2]] },
    battle: { name: "雪原の たたかい", rock: true, bpm: 152, mv: .085, bv: .13, dr: "kjsjkksj",
      roots: [[50],[50],[46],[48], [50],[53],[43],[45], [50],[50],[46,48],[50], [43],[50],[45],[50,45]], minor: [50,43],
      mel: [[69,.5],[74,.5],[76,.5],[77,.5],[76,1],[74,1], [69,.5],[74,.5],[76,.5],[77,.5],[81,2], [82,1],[81,.5],[79,.5],[77,1],[74,1], [79,1],[77,.5],[76,.5],[72,2],
        [69,.5],[74,.5],[76,.5],[77,.5],[76,1],[74,1], [77,.5],[79,.5],[81,.5],[82,.5],[84,2], [82,1],[79,1],[81,.5],[79,.5],[77,.5],[76,.5], [76,1],[73,1],[69,2],
        [77,1],[77,1],[77,2], [77,1],[77,1],[77,2], [77,1],[81,1],[74,1.5],[76,.5], [77,3],[0,1], [79,1],[79,1],[79,1.5],[79,.5], [79,1],[77,1],[77,1],[77,.5],[77,.5], [81,1],[81,1],[79,1],[76,1], [74,2],[69,1],[73,1]] },
    boss: { name: "世の人 忘るな（決戦）", rock: true, bpm: 168, mv: .085, bv: .14, dr: "kkskkksk",
      roots: [[45],[45,40],[41,50],[40], [45],[45,40],[41,50],[40], [50],[48,43],[45],[43], [48],[40],[45],[50], [48,41],[40],[45],[45]], minor: [45,50],
      mel: [...rest, [76,3],[69,1], ...rest, [76,3],[76,1], [77,1],[74,1],[76,1],[77,1], [79,1],[81,1],[76,1],[74,1], [72,1],[69,1],[71,1],[72,1], [74,2],[72,1],[74,1],
        [76,2],[77,1],[76,1], [76,1],[74,1],[72,1],[71,1], [69,2],[72,.5],[71,.5],[69,1], [74,2],[72,1],[74,1], [76,1],[77,1],[79,1],[81,1], [76,1],[74,1],[72,1],[71,1], [69,4], [0,3],[69,1]] }
  };
})();
// 1回ぶんを t0 から 鳴らす 予約を して、長さ（秒）を 返す
function bgmLoop(ctx, out, T, t0) {
  const b = 60 / T.bpm, hz = m => 440 * Math.pow(2, (m - 69) / 12);
  if (!ctx._nz) { const n = ctx.createBuffer(1, Math.floor(ctx.sampleRate * .2), ctx.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; ctx._nz = n; }
  // かねの ような 音：たたいて すぐ 小さく なる
  const bell = (f, t, len, type, vol) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + .02); };
  const jing = (t, vol) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = ctx._nz; f.type = "bandpass"; f.frequency.value = 8200; f.Q.value = 2.5; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + .09); s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + .11); };
  const kick = t => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(48, t + .11); g.gain.setValueAtTime(.13, t); g.gain.exponentialRampToValueAtTime(0.0001, t + .15); o.connect(g).connect(out); o.start(t); o.stop(t + .17); };
  // 戦いの 曲の 音：のこぎり波を フィルターで まるく した のびる 音
  const lead = (f, t, len, type, vol, cut) => { const g = ctx.createGain(), q = ctx.createBiquadFilter(); q.type = "lowpass"; q.frequency.value = cut; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.setValueAtTime(vol, t + Math.max(.03, len - .05)); g.gain.linearRampToValueAtTime(0.0001, t + len); q.connect(g).connect(out); [-5, 5].forEach(c => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = c; o.connect(q); o.start(t); o.stop(t + len + .02); }); };
  const snare = t => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = ctx._nz; f.type = "highpass"; f.frequency.value = 1400; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(0.0001, t + .13); s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + .15); };
  if (T.rock) {
    let u = t0; T.mel.forEach(([m, l]) => { if (m) { lead(hz(m), u, l * b * .94, "sawtooth", T.mv, 3200); bell(hz(m + 12), u, Math.max(.3, l * b), "triangle", T.mv * .5); } u += l * b; });
    T.roots.forEach((rs, i) => { const tb = t0 + i * 4 * b; for (let j = 0; j < 8; j++) { const r = rs[Math.floor(j * rs.length / 8)], th = (T.minor || []).includes(r) ? 3 : 4; lead(hz(r + (j % 4 === 3 ? 12 : 0)), tb + j * b / 2, b * .42, "sawtooth", T.bv, 900);
      if (j % 4 === 0) [12, 12 + th, 19].forEach(k => lead(hz(r + k), tb + j * b / 2, b * .8, "square", T.mv * .22, 1800)); }
      T.dr.split("").forEach((c, k) => { const td = tb + k * b / 2; if (c === "k") kick(td); if (c === "s") snare(td); jing(td, c === "j" ? .08 : .05); }); });
    return T.roots.length * 4 * b;
  }
  let t = t0; T.mel.forEach(([m, l]) => { if (m) { const f = hz(m + 12), n = Math.max(.5, l * b * 1.3); bell(f, t, n, "triangle", T.mv); bell(f * 2, t, n * .5, "sine", T.mv * .4); bell(f * 4.07, t, .12, "sine", T.mv * .15); } t += l * b; });
  T.roots.forEach((rs, i) => { const tb = t0 + i * 4 * b;
    for (let j = 0; j < 4; j++) { const r = rs[Math.floor(j * rs.length / 4)], th = (T.minor || []).includes(r) ? 3 : 4, first = j % (4 / rs.length) === 0;
      if (first || j === 2) bell(hz(first ? r : r + 7), tb + j * b, b * 1.6, "triangle", T.bv * 1.5); else [th, 7, 12].forEach(k => bell(hz(r + 12 + k), tb + j * b, b * .8, "sine", T.bv * .45)); }
    T.dr.split("").forEach((c, k) => { const td = tb + k * b / 2; if (c === "k") kick(td); if (c !== ".") jing(td, c === "J" ? .16 : .08); }); });
  return T.roots.length * 4 * b;
}
if (S.bgm === undefined) S.bgm = true;
const BGM = { cur: null, want: "map", bus: null, next: 0, timer: null, touched: false, vol: 1.6 };
function playBgm(k) {
  BGM.want = k; if (!S.bgm || !BGM.touched) k = null; if (BGM.cur === k) return;
  if (BGM.bus) { const g = BGM.bus; try { g.gain.cancelScheduledValues(0); g.gain.setTargetAtTime(0, AC.currentTime, .08); } catch (e) {} setTimeout(() => { try { g.disconnect(); } catch (e) {} }, 700); }
  clearInterval(BGM.timer); BGM.cur = k; BGM.bus = null; if (!k) return;
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume();
    const bus = BGM.bus = AC.createGain(); bus.gain.value = BGM.vol; bus.connect(AC.destination); BGM.next = AC.currentTime + .15;
    const tick = () => { if (BGM.bus === bus && AC.currentTime > BGM.next - 2.5) BGM.next = Math.max(BGM.next, AC.currentTime + .05) + bgmLoop(AC, bus, BGM_T[k], Math.max(BGM.next, AC.currentTime + .05)); }; tick(); BGM.timer = setInterval(tick, 400); } catch (e) {}
}
function bgmVol(v) { BGM.vol = v; if (BGM.bus) try { BGM.bus.gain.setTargetAtTime(v, AC.currentTime, .15); } catch (e) {} }
// 画面に 合わせて 曲を えらぶ。文を 打つ 間は 小さめに する
{ const show0 = show, modal0 = modal;
  show = id => { show0(id); if (id === "battle") { bgmVol(S.voice ? .3 : .6); playBgm(B && B.i >= D.stages.length - 1 ? "boss" : "battle"); } else { bgmVol(1.6); playBgm("map"); } };
  modal = (id, on) => { modal0(id, on); if (id === "result" && on !== false) { bgmVol(1.6); playBgm("map"); } }; }
["pointerdown", "keydown"].forEach(ev => addEventListener(ev, () => { if (BGM.touched) return; BGM.touched = true; playBgm(BGM.want); }, true));
// ほかの タブを 見て いる 間は 止める
document.addEventListener("visibilitychange", () => { if (AC) try { document.hidden ? AC.suspend() : AC.resume(); } catch (e) {} });
// 音楽の ボタン（タイトル・地図・たたかい）と せってい
function drawBgm() { document.querySelectorAll(".bgmb").forEach(e => { e.textContent = "♪ 音楽 " + (S.bgm ? "あり" : "なし"); e.classList.toggle("off", !S.bgm); e.setAttribute("aria-pressed", S.bgm); }); }
function setBgm() { S.bgm = !S.bgm; playBgm(BGM.want); drawBgm(); }
document.querySelectorAll(".bgmb").forEach(e => e.onclick = () => { setBgm(); save(); SE.tap(); e.blur(); if (B && B.phase === "q" && mode() === "henkan" && $("battle").classList.contains("on")) $("hin").focus(); });
SET.splice(5, 0, ["bgm", () => `音楽（BGM）：<b>${S.bgm ? "あり" : "なし"}</b><small>クリスマスの 曲が ながれます</small>`, setBgm]);
drawBgm();


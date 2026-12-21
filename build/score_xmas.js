
/* ---------- 点数（クリスマス版）：40文字 つづけて ミスなし → 加点、20文字の 中で 2文字 まちがい → 減点 ---------- */
const PT = { start: 100, run: 40, up: 10, span: 20, wrong: 2, down: 10 };   // 数字を かえると きまりが かわる
function ptStart() { B.pt = PT.start; B.run = 0; B.bad = []; B.seen = new Set(); B.ups = B.downs = 0; $("ptPop").className = ""; ptDraw(); }
function ptDraw() { $("ptNum").textContent = B.pt; $("ptRun").textContent = B.run; $("ptBar").style.width = B.run / PT.run * 100 + "%"; }
function ptPop(t, up) { const e = $("ptPop"); e.textContent = t; e.className = up ? "up" : "down"; void e.offsetWidth; e.classList.add("go"); }
// 正しく n文字 打った
function ptOk(n) { B.run += n; let k = 0; while (B.run >= PT.run) { B.run -= PT.run; B.pt += PT.up; B.ups++; k++; }
  if (k) { ptPop(`${PT.run}文字 ミスなし！ +${PT.up * k}点`, true); [784, 988, 1319].forEach((f, i) => tone(f, i * .07, .12, "triangle", .1)); } ptDraw(); }
// pos＝はじめから 何文字めを まちがえたか。同じ 文字を 何回 まちがえても 1文字と 数える
function ptMiss(pos) { B.run = 0; if (!B.seen.has(pos)) { B.seen.add(pos); B.bad = B.bad.filter(p => pos - p < PT.span); B.bad.push(pos);
    if (B.bad.length >= PT.wrong) { B.bad = []; const d = Math.min(B.pt, PT.down); B.pt -= d; B.downs++; ptPop(`${PT.span}文字で ${PT.wrong}ミス −${d}点`, false); tone(260, 0, .14, "sawtooth", .1); tone(196, .12, .2, "sawtooth", .1); } } ptDraw(); }
// へんかんモード：お手本と ちがう 文字の 場所（たりない・よぶんも 1文字ずつ 数える）
function ptDiff(v, t) { const m = v.length, n = t.length, d = Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => i ? (j ? 0 : i) : j)), o = [];
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (v[i - 1] === t[j - 1] ? 0 : 1));
  let i = m, j = n; while (i || j) { if (i && j && v[i - 1] === t[j - 1] && d[i][j] === d[i - 1][j - 1]) { i--; j--; } else if (i && j && d[i][j] === d[i - 1][j - 1] + 1) { o.push(j - 1); i--; j--; } else if (j && d[i][j] === d[i][j - 1] + 1) { o.push(j - 1); j--; } else { o.push(j + .5); i--; } } return o.reverse(); }
{ const modal2 = modal; modal = (id, on) => { if (id === "result" && on !== false) { const r = rec(B.s.id), win = $("rWho").getAttribute("src") === A.hero, best = win && B.pt > (r.pt || 0); if (best) { r.pt = B.pt; save(); }
    $("rPt").innerHTML = B.pt + "<small>点</small>"; $("rPtSub").textContent = `40文字 ミスなし ${B.ups}回　20文字で 2ミス ${B.downs}回${best ? "　★ さいこう点！" : ""}`; } modal2(id, on); }; }


// 「もじうちクエスト」（文章入力の RPGドリル）の画面構成を Adobe XD に組み立てるプラグイン
// 「プラグイン」→「開発版」→「もじうちクエストの画面を作る」で、10 枚のアートボード（1280×720）を作り PNG を書き出す。
//   01 タイトル／02 ぼうけんの地図／03 まものが 出た／04 たたかい（ローマ字で 打つ）／05 せいかい（こうげき）
//   06 ミス（まものの こうげき）／07 漢字に へんかんして 打つ／08 ヒント（図解）／09 けっか／10 スタイル見本と部品
// 色・書体・ステージの内容は tokens.js（デザイン設定.json とゲームデータ.json から作ったもの）を使う。
// 絵は Illustrator（assets/zu）、背景は Photoshop（assets/bg）で作ったもの。
const sg = require("scenegraph");
const { Artboard, Rectangle, Ellipse, Text, Color, Line, ImageFill, Shadow, GraphicNode } = sg;
const commands = require("commands");
const application = require("application");
const fs = require("uxp").storage.localFileSystem;
const TK = require("./tokens.js");

const C = {}; for (const k in TK.color) C[k] = TK.color[k].hex;
// XD は日本語フォントを英語のファミリー名で探す（Adobe Fonts の名前表と同じ）
const XDFAM = { "DNP 秀英明朝 Pr6": "DNPShueiMinPr6", "FOT-UD丸ゴ_ラージ Pr6N": "FOT-UDMarugo_Large Pr6N" };
function fam(fk) { return XDFAM[fk.family] || fk.family; }
const F = TK.font, D = TK.data, ST = TK.data.stages;
const IMG = {}, log = [];
let BAG = [];
/* ---------- 部品の土台 ---------- */
async function loadAssets() {
  const pf = await fs.getPluginFolder();
  const top = await pf.getEntry("assets");
  for (const s of await top.getEntries()) { if (!s.isFolder) continue; for (const e of await s.getEntries()) if (e.isFile) IMG[s.name + "/" + e.name.replace(/\.(png|jpg)$/, "")] = e; }
}
function file(key) { const e = IMG[key]; if (!e) throw new Error("画像がありません: " + key); return e; }
function put(p, n, x, y) { p.addChild(n); const lb = n.localBounds; n.placeInParentCoordinates({ x: lb.x, y: lb.y }, { x: x, y: y }); if (BAG.length) BAG[BAG.length - 1].push(n); return n; }
function comp(name, fn) {
  BAG.push([]); fn(); const nodes = BAG.pop(); if (!nodes.length) return null;
  let g = nodes[0];
  if (nodes.length > 1) { sg.selection.items = nodes; commands.group(); g = sg.selection.items[0]; sg.selection.items = []; }
  g.name = name; if (BAG.length) BAG[BAG.length - 1].push(g); return g;
}
function rect(p, x, y, w, h, fill, r, o) {
  o = o || {};
  const n = new Rectangle(); n.width = w; n.height = h;
  if (fill) n.fill = new Color(fill, o.alpha == null ? 1 : o.alpha); else n.fillEnabled = false;
  if (typeof r === "object" && r) n.cornerRadii = r; else if (r) n.setAllCornerRadii(r);
  if (o.stroke) { n.stroke = new Color(o.stroke); n.strokeWidth = o.sw || 1; n.strokeEnabled = true; n.strokePosition = GraphicNode.INNER_STROKE; if (o.dash) n.strokeDashArray = o.dash; }
  if (o.shadow) n.shadow = new Shadow(0, o.shadow[0], o.shadow[1], new Color("#141a3c", o.shadow[2]), true);
  n.name = o.name || "四角"; return put(p, n, x, y);
}
function hit(p, x, y, w, h, what) { return rect(p, x, y, w, h, null, 6, { name: "押せる範囲 " + Math.round(w) + "×" + Math.round(h) + "（" + what + "）" }); }
function oval(p, cx, cy, r, fill, o) {
  o = o || {};
  const n = new Ellipse(); n.radiusX = r; n.radiusY = r;
  if (fill) n.fill = new Color(fill); else n.fillEnabled = false;
  if (o.stroke) { n.stroke = new Color(o.stroke); n.strokeWidth = o.sw || 1; n.strokeEnabled = true; n.strokePosition = GraphicNode.INNER_STROKE; }
  n.name = o.name || "円"; return put(p, n, cx - r, cy - r);
}
function hline(p, x, y, w, color, sw) { const l = new Line(); l.setStartEnd(0, 0, w, 0); l.stroke = new Color(color || C.line); l.strokeWidth = sw || 1; l.name = "けい線"; return put(p, l, x, y - (sw || 1) / 2); }
// 文字。o: f（書体キー title/body/bodyB/num/numX/en）, size, color, width, align, lh, mid
function text(p, x, y, str, o) {
  o = o || {};
  const fk = F[o.f || "body"], size = o.size || 16;
  const t = new Text(); t.text = str;
  t.styleRanges = [{ length: str.length, fontFamily: fam(fk), fontStyle: fk.style, fontSize: size, fill: new Color(o.color || C.ink), charSpacing: o.cs || 0 }];
  t.lineSpacing = o.lh || Math.round(size * 1.55);
  if (o.width) { try { t.layoutBox = { type: Text.AUTO_HEIGHT, width: o.width }; } catch (e) { t.areaBox = { width: o.width, height: (o.lh || size * 1.55) * 4 }; } }
  if (o.align === "center") t.textAlign = Text.ALIGN_CENTER; else if (o.align === "right") t.textAlign = Text.ALIGN_RIGHT;
  p.addChild(t);
  const lb = t.localBounds; let px = x, py = y;
  if (!o.width && o.align === "center") px = x - lb.width / 2;
  if (!o.width && o.align === "right") px = x - lb.width;
  if (o.mid) py = y - lb.height / 2;
  t.placeInParentCoordinates({ x: lb.x, y: lb.y }, { x: px, y: py });
  t.name = o.name || ("文字：" + str.replace(/\n/g, " ").slice(0, 20));
  if (BAG.length) BAG[BAG.length - 1].push(t);
  return t;
}
function image(p, x, y, w, h, key, r, name) {
  const n = new Rectangle(); n.width = w; n.height = h; n.fill = new ImageFill(file(key));
  if (r) n.setAllCornerRadii(r); n.name = name || ("画像：" + key); return put(p, n, x, y);
}
function newArtboard(name, x, y, w, h, fill) {
  const ab = new Artboard(); ab.width = w; ab.height = h; ab.name = name; ab.fill = new Color(fill || "#FFFFFF");
  sg.root.addChild(ab); ab.placeInParentCoordinates({ x: 0, y: 0 }, { x: x, y: y }); log.push(name); return ab;
}

const W = 1280, H = 720;
/* ---------- ゲームの部品 ---------- */
function bg(ab, key, dark) { image(ab, 0, 0, W, H, "bg/" + key, 0, "背景（Photoshop）：" + key); if (dark) rect(ab, 0, 0, W, H, "#0d1128", 0, { alpha: dark, name: "くらくする幕" }); }
// 立体ボタン（下に 6px の かげ）
function btn(p, x, y, w, h, label, o) {
  o = o || {};
  return comp("ボタン：" + label, () => {
    rect(p, x, y + 6, w, h, C.ink, o.r || 18, { name: "ボタンの かげ" });
    rect(p, x, y, w, h, o.fill || C.gold, o.r || 18, { stroke: C.ink, sw: 4 });
    text(p, x + w / 2, y + h / 2, label, { f: o.f || "bodyB", size: o.size || 30, color: o.color || C.ink, align: "center", mid: true });
    hit(p, x, y, w, h + 6, label);
  });
}
function toggle(p, x, y, w, label, icon, off) {
  return comp("切りかえ：" + label, () => {
    rect(p, x, y + 4, w, 46, C.ink, 14); rect(p, x, y, w, 46, off ? "#cfd3e0" : C.white, 14, { stroke: C.ink, sw: 3 });
    if (icon) image(p, x + 12, y + 8, 30, 30, "zu/" + icon, 0);
    text(p, x + (icon ? 50 : 14), y + 23, label, { f: "bodyB", size: 20, color: off ? C.gray : C.ink, mid: true });
    hit(p, x, y, w, 50, label);
  });
}
function win(p, x, y, w, h, name) { return comp(name || "メッセージの わく", () => { rect(p, x - 4, y - 4, w + 8, h + 8, C.ink, 22); rect(p, x, y, w, h, "#141a3c", 18, { stroke: C.white, sw: 5, alpha: 0.93 }); }); }
function card(p, x, y, w, h, name) { return comp(name || "カード", () => { rect(p, x, y + 8, w, h, C.ink, 20, { alpha: 0.35, name: "カードの かげ" }); rect(p, x, y, w, h, C.cream, 20, { stroke: C.ink, sw: 4 }); }); }
function plate(p, x, y, w, h, fn, name) { return comp(name, () => { rect(p, x - 3, y - 3, w + 6, h + 6, C.ink, 17); rect(p, x, y, w, h, "#141a3c", 14, { stroke: C.white, sw: 4, alpha: 0.9 }); fn(); }); }
function topbar(ab, back, title, dark) { btn(ab, 18, 12, 150, 44, "◀ " + back, { fill: C.white, size: 22, r: 14 }); text(ab, 188, 35, title, { f: "bodyB", size: 30, color: dark ? C.ink : C.white, mid: true, name: "画面の 見出し" }); }
function hearts(p, x, y, n, max) { comp("ハート（のこり " + n + "）", () => { for (let i = 0; i < max; i++) image(p, x + i * 42, y, 38, 38, "zu/" + (i < n ? "icon_heart" : "icon_heart_off"), 0); }); }
function stars(p, x, y, n, size) { comp("ほし " + n + "こ", () => { for (let i = 0; i < 3; i++) image(p, x + i * (size + 6), y, size, size, "zu/" + (i < n ? "icon_star" : "icon_star_off"), 0); }); }
function hpbar(p, x, y, w, rate) { comp("HP バー", () => { rect(p, x, y, w, 22, "#3a4170", 11, { stroke: C.white, sw: 2 }); rect(p, x + 2, y + 2, Math.max(18, (w - 4) * rate), 18, C.red, 9); }); }
function rule(p, x, y, w, h, label, body, o) { o = o || {}; comp("せつめい：" + label, () => { rect(p, x, y, w, h, C.white, 14, { stroke: C.line, sw: 3 }); text(p, x + 14, y + 10, label, { f: "bodyB", size: 18, color: C.red }); text(p, x + 14, y + 36, body, { f: o.f || "body", size: o.size || 22, color: o.color || C.ink, width: w - 28, lh: Math.round((o.size || 22) * 1.45) }); }); }


// たたかいの 場面（背景・ゆうしゃ・まもの・なまえ・HP・ミスの 数）
function scene(ab, s, o) {
  o = o || {};
  bg(ab, s.bg);
  topbar(ab, "地図へ", "ステージ " + s.id + "　" + s.name);
  toggle(ab, 962, 12, 130, "ヒント", "icon_hint"); toggle(ab, 1104, 12, 158, "文を きく", "icon_sound");
  image(ab, 34 + (o.heroDx || 0), 82, 214, 214, "zu/hero", 0, "ゆうしゃ（Illustrator）");
  image(ab, 1036 + (o.enemyDx || 0), 70, 226, 226, "zu/" + s.img, 0, "まもの（Illustrator）：" + s.enemy);
  plate(ab, 256, 92, 266, 54, () => { text(ab, 272, 119, D.hero, { f: "bodyB", size: 22, color: C.white, mid: true }); hearts(ab, 366, 100, o.life == null ? 3 : o.life, 3); }, "ゆうしゃの なまえと ハート");
  plate(ab, 620, 92, 404, 82, () => { text(ab, 636, 102, s.enemy, { f: "bodyB", size: 22, color: C.white }); hpbar(ab, 636, 138, 372, o.hp == null ? 1 : o.hp); }, "まものの なまえと HP");
  if (o.plain) return;
  comp("ミスの 数と 正しさ", () => { rect(ab, 256, 168, 266, 40, C.white, 12, { stroke: C.ink, sw: 3, alpha: 0.92 }); text(ab, 270, 188, "ミス", { f: "bodyB", size: 18, mid: true }); text(ab, 312, 188, String(o.miss || 0), { f: "numX", size: 22, color: C.red, mid: true }); text(ab, 334, 188, "回　正しさ", { f: "bodyB", size: 18, mid: true }); text(ab, 432, 188, (o.acc == null ? 100 : o.acc) + "%", { f: "numX", size: 22, color: C.red, mid: true }); });
  comp("こうげきまで（1つの 文で ミス 5回）", () => { rect(ab, 620, 190, 404, 40, C.white, 12, { stroke: C.ink, sw: 3, alpha: 0.92 }); text(ab, 634, 210, "こうげきまで", { f: "bodyB", size: 18, mid: true }); for (let i = 0; i < 5; i++) oval(ab, 776 + i * 32, 210, 11, i < (o.gauge || 0) ? C.red : C.white, { stroke: C.ink, sw: 3 }); });
}
// 打つ 文の まど。done = 打ちおわった ローマ字の 文字数
function typing(ab, t, kana, roma, done, qno, note, o) {
  o = o || {};
  win(ab, 20, 290, 1240, 190, "打つ 文の まど");
  if (qno) comp("なんもんめ", () => { rect(ab, 1124, 268, 120, 40, C.gold, 14, { stroke: C.ink, sw: 4 }); text(ab, 1184, 288, qno, { f: "bodyB", size: 22, align: "center", mid: true }); });
  text(ab, 640, 326, t, { f: "bodyB", size: 42, color: o.ok ? "#7dffa0" : C.white, align: "center", mid: true, name: "お手本の 文" });
  text(ab, 640, 372, kana, { f: "body", size: 26, color: "#cfd6ff", align: "center", mid: true, name: "よみ（ひらがな）" });
  if (roma) comp("ローマ字の ガイド", () => {
    // 3つに 分けて 作り、はばを はかってから 中央に ならべる（文字ごとに はばが ちがう 書体のため）
    const at = (n, x, y) => { const lb = n.localBounds; n.placeInParentCoordinates({ x: lb.x, y: lb.y }, { x: x, y: y - lb.height / 2 }); return lb.width; };
    const fin = o.ok || done >= roma.length, parts = [roma.slice(0, done), fin ? "" : roma[done], fin ? "" : roma.slice(done + 1)];
    const hl = fin ? null : rect(ab, 0, 394, 30, 42, C.gold, 7, { name: "つぎに 打つ 文字の しるし" });
    const mk = (str, color, name) => str ? text(ab, 0, 415, str.replace(/ /g, "\u00a0"), { f: "numX", size: Math.min(34, Math.floor(1150 / (roma.length * 0.68))), color: color, mid: true, name: name }) : null;
    const ns = [mk(parts[0], "#7dffa0", "打ちおわった 文字"), mk(parts[1], C.ink, "つぎの 文字"), mk(parts[2], "#9aa3d0", "これから 打つ 文字")];
    const ws = ns.map(n => n ? n.localBounds.width : 0), gap = 3, total = ws[0] + ws[1] + ws[2] + (ws[1] ? gap * 2 + 8 : 0);
    let x = 640 - total / 2;
    if (ns[0]) { at(ns[0], x, 415); x += ws[0]; }
    if (ns[1]) { x += gap + 4; hl.width = ws[1] + 10; at(hl, x - 5, 415); at(ns[1], x, 415); x += ws[1] + gap + 4; }
    if (ns[2]) at(ns[2], x, 415);
  });
  if (note) text(ab, 640, 456, note, { f: "body", size: 19, color: "#ffe98a", align: "center", mid: true, name: "ひとこと" });
}
// キーボードと 手。next = つぎに 打つ キー、err = まちがえた キー
const ROWS = ["1234567890-", "qwertyuiop", "asdfghjkl;", "zxcvbnm,./"], OFF = [0, 30, 46, 76];
const FIN = {}; [["qaz1", 0, "L", 1], ["wsx2", 1, "L", 2], ["edc3", 2, "L", 3], ["rfvtgb45", 3, "L", 4], ["yhnujm67", 3, "R", 5], ["ik8,", 2, "R", 3], ["ol9.", 1, "R", 2], ["p0;/-", 0, "R", 1]].forEach(v => v[0].split("").forEach(ch => FIN[ch] = { f: v[1], hand: v[2], col: v[3] }));
const TINT = ["", "#e6d6f7", "#d3e5fb", "#d2efdc", "#fbdcd2", "#fcefc9"], FNAME = ["小ゆび", "くすりゆび", "中ゆび", "人さしゆび"], FPOS = [[9, 25], [19.5, 16], [30, 12], [40.5, 17]];
function keyboard(ab, next, err) {
  comp("キーボード（指の 色わけ）", () => ROWS.forEach((r, y) => r.split("").forEach((ch, x) => { if (ch === next || ch === err) return; const kx = 300 + OFF[y] + x * 60, ky = 488 + y * 53;
    rect(ab, kx, ky + 4, 54, 48, C.ink, 10, { name: "キーの かげ" }); rect(ab, kx, ky, 54, 48, TINT[FIN[ch].col], 10, { stroke: C.ink, sw: 3, name: "キー " + ch.toUpperCase() }); text(ab, kx + 27, ky + 23, ch.toUpperCase(), { f: "num", size: 25, align: "center", mid: true });
    if (ch === "f" || ch === "j") rect(ab, kx + 18, ky + 38, 18, 4, C.ink, 2, { name: "ホームポジションの しるし" }); })));
  const big = (ch, fill, color, name) => { const y = ROWS.findIndex(r => r.includes(ch)), x = ROWS[y].indexOf(ch), kx = 300 + OFF[y] + x * 60 - 4, ky = 488 + y * 53 - 8;
    comp(name + "：" + ch.toUpperCase(), () => { rect(ab, kx - 5, ky - 5, 72, 66, C.white, 14, { name: "白い ふち" }); rect(ab, kx, ky + 6, 62, 56, C.ink, 11); rect(ab, kx, ky, 62, 56, fill, 11, { stroke: C.ink, sw: 3 }); text(ab, kx + 31, ky + 27, ch.toUpperCase(), { f: "numX", size: 30, color: color, align: "center", mid: true }); }); };
  if (err) big(err, C.red, C.white, "まちがえた キー");
  comp("左手（Illustrator）", () => image(ab, 62, 496, 200, 200, "zu/hand_l", 0)); comp("右手（Illustrator）", () => image(ab, 1018, 496, 200, 200, "zu/hand_r", 0));
  if (next) { big(next, C["f" + FIN[next].col], C.ink, "つぎに 打つ キー"); const f = FIN[next], hx = f.hand === "L" ? 62 : 1018, px = f.hand === "L" ? FPOS[f.f][0] : 60 - FPOS[f.f][0];
    comp("つかう 指の しるし", () => { oval(ab, hx + px / 60 * 200, 496 + FPOS[f.f][1] / 60 * 200, 24, C.white); oval(ab, hx + px / 60 * 200, 496 + FPOS[f.f][1] / 60 * 200, 20, null, { stroke: C.red, sw: 6 }); });
    text(ab, hx + 100, 493, (f.hand === "L" ? "左手の " : "右手の ") + FNAME[f.f], { f: "bodyB", size: 19, color: C.white, align: "center", mid: true, name: "つかう 指の 名前" }); }
}
function judge(ab, str, color) { const w = str.length * 56 + 70; rect(ab, 640 - w / 2, 212, w, 74, C.ink, 30, { stroke: C.white, sw: 5, name: "はんていの 台" }); text(ab, 640, 249, str, { f: "bodyB", size: 52, color: color, align: "center", mid: true, name: "はんていの 文字" }); }

/* ---------- 01 タイトル ---------- */
function board01(ab) {
  bg(ab, "bg_title");
  image(ab, 60, 30, 860, 264, "zu/logo", 0, "ロゴ（Illustrator）");
  const cast = [["hero", 70, 230], ["enemy1", 320, 180], ["enemy2", 505, 180], ["enemy3", 690, 185], ["enemy4", 875, 180], ["enemy5", 1040, 230]];
  comp("登場キャラクター", () => { for (const c of cast) image(ab, c[1], 550 - c[2], c[2], c[2], "zu/" + c[0], 0, "キャラクター：" + c[0]); });
  comp("いまの せってい", () => { rect(ab, 1010, 22, 248, 78, "#141a3c", 14, { stroke: C.white, sw: 3, alpha: 0.85 }); text(ab, 1026, 34, "入力：ローマ字\nもんだいの 数：ふつう", { f: "body", size: 19, color: C.white, lh: 28 }); });
  btn(ab, 106, 600, 220, 68, "あそびかた", { fill: C.white }); btn(ab, 352, 590, 400, 88, "ぼうけんに 出る", { fill: C.red, color: C.white, size: 40 }); btn(ab, 778, 600, 190, 68, "せってい", { fill: C.white }); btn(ab, 994, 600, 160, 68, "きろく", { fill: C.white });
}
/* ---------- 02 ぼうけんの地図 ---------- */
const POS = [[190, 420], [430, 250], [700, 450], [930, 235], [1128, 420]];
function board02(ab) {
  bg(ab, "bg_map"); topbar(ab, "タイトル", "ぼうけんの 地図　― 行き先を えらぼう ―", true);
  const open = [true, true, true, false, false], st = [3, 2, 0, 0, 0];
  comp("道（点線）", () => { for (let i = 0; i < 4; i++) for (let k = 1; k < 10; k++) { const t = k / 10; oval(ab, POS[i][0] + (POS[i + 1][0] - POS[i][0]) * t, POS[i][1] + (POS[i + 1][1] - POS[i][1]) * t, 5, open[i + 1] ? C.red : C.gray); } });
  ST.forEach((s, i) => comp("ステージ " + s.id + "：" + s.name + (open[i] ? "" : "（まだ 行けない）"), () => {
    const x = POS[i][0], y = POS[i][1];
    oval(ab, x, y - 8, 69, C.ink, { name: "まるの かげ" }); oval(ab, x, y - 15, 69, open[i] ? C.white : "#cfd3e0", { stroke: st[i] ? C.green : (open[i] ? C.red : C.ink), sw: 6 });
    if (open[i]) image(ab, x - 56, y - 71, 112, 112, "zu/" + s.img, 0); else image(ab, x - 35, y - 50, 70, 70, "zu/icon_lock", 0);
    oval(ab, x - 56, y - 71, 25, C.red, { stroke: C.ink, sw: 4 }); text(ab, x - 56, y - 71, String(s.id), { f: "numX", size: 26, color: C.white, align: "center", mid: true });
    const nw = s.name.length * 21 + 26; rect(ab, x - nw / 2, y + 64, nw, 36, C.ink, 12); text(ab, x, y + 82, s.name, { f: "bodyB", size: 21, color: C.white, align: "center", mid: true });
    if (open[i]) stars(ab, x - 54, y + 104, st[i], 32);
    hit(ab, x - 70, y - 84, 140, 190, "ステージ " + s.id);
  }));
  card(ab, 24, 590, 560, 110, "ゆうしゃの ひとこと"); image(ab, 40, 603, 84, 84, "zu/hero", 0); text(ab, 140, 645, "まるい ボタンを おして、\nまものに ちょうせん しよう！", { f: "body", size: 22, mid: true, lh: 33 });
}
/* ---------- 03 まものが 出た ---------- */
function board03(ab) {
  const s = ST[0]; scene(ab, s, { plain: true }); win(ab, 20, 290, 1240, 190, "メッセージの わく");
  text(ab, 640, 352, s.enemy + "が あらわれた！", { f: "bodyB", size: 31, color: C.white, align: "center", mid: true }); text(ab, 640, 400, "「" + s.say + "」", { f: "body", size: 25, color: "#ffe98a", align: "center", mid: true });
  card(ab, 150, 486, 980, 216, "ステージの せつめい"); image(ab, 168, 500, 334, 188, "zu/" + s.zu, 10, "図解（Illustrator）：" + s.zu); hit(ab, 168, 500, 334, 188, "図解を 大きく 見る");
  rule(ab, 520, 500, 356, 86, "この ステージで 打つ もの", s.theme, { size: 19 }); rule(ab, 520, 596, 356, 92, "きまり", s.rule, { f: "bodyB", size: 19, color: C.navy });
  comp("入力の しかた", () => { rect(ab, 894, 522, 220, 46, C.white, 14, { stroke: C.line, sw: 3 }); text(ab, 1004, 545, "ローマ字で 打つ", { f: "bodyB", size: 19, align: "center", mid: true }); });
  btn(ab, 894, 590, 220, 76, "たたかう！", { fill: C.red, color: C.white, size: 34 });
}
/* ---------- 04 たたかい（ローマ字で 打つ） ---------- */
function board04(ab) { const s = ST[3]; scene(ab, s, {}); typing(ab, "担当の者に代わりますので、お待ちください。", "たんとうの ものに かわりますので、おまちください。", "tantouno mononi kawarimasunode,omachikudasai.", 18, "1 / 5"); keyboard(ab, "w"); }
/* ---------- 05 せいかい（こうげき） ---------- */
function board05(ab) {
  const s = ST[0]; scene(ab, s, { hp: 0.8, miss: 0 });
  comp("こうげきの 光", () => { rect(ab, 1040, 176, 220, 14, C.white, 7, { name: "剣の あと" }); oval(ab, 1150, 150, 44, C.red, { stroke: C.white, sw: 5 }); text(ab, 1148, 150, "-1", { f: "numX", size: 48, color: C.white, align: "center", mid: true }); });
  judge(ab, "せいかい！", "#ffe14d"); typing(ab, "私は受付の机に座り、来た人の名前を聞きます。", "わたしは うけつけの つくえに すわり、きた ひとの なまえを ききます。", "watashiha uketsukeno tsukueni suwari,kita hitono namaewo kikimasu.", 66, "1 / 5", null, { ok: true }); keyboard(ab, null);
}
/* ---------- 06 ミス（まものの こうげき） ---------- */
function board06(ab) {
  const s = ST[2]; scene(ab, s, { life: 2, miss: 5, acc: 88, gauge: 0 });
  rect(ab, 0, 0, W, H, C.red, 0, { alpha: 0.18, name: "赤い 光（こうげきを うけた）" });
  judge(ab, "まものの こうげき！", "#d7dcff"); typing(ab, "資料を二十部コピーして、会議室に運びます。", "しりょうを にじゅうぶ こぴーして、かいぎしつに はこびます。", "shiryouwo nijuubu kopi-shite,kaigishitsuni hakobimasu.", 2, "2 / 5", "この 文で ミスが 5回に なった！ ハートが 1つ へった。"); keyboard(ab, "i", "o");
}
/* ---------- 07 漢字に へんかんして 打つ ---------- */
function board07(ab) {
  const s = ST[3]; scene(ab, s, { life: 2, miss: 1 }); win(ab, 20, 290, 1240, 190, "打つ 文の まど");
  comp("なんもんめ", () => { rect(ab, 1124, 268, 120, 40, C.gold, 14, { stroke: C.ink, sw: 4 }); text(ab, 1184, 288, "1 / 5", { f: "bodyB", size: 22, align: "center", mid: true }); });
  comp("お手本（ちがう 文字に しるし）", () => { rect(ab, 701, 312, 46, 52, C.red, 6, { name: "ちがう 文字の しるし" }); text(ab, 640, 338, "会議は、午後二時から三階で始まります。", { f: "bodyB", size: 42, color: C.white, align: "center", mid: true }); });
  text(ab, 640, 392, "よみ：かいぎは、ごご にじから さんがいで はじまります。", { f: "body", size: 26, color: "#cfd6ff", align: "center", mid: true });
  text(ab, 640, 446, "赤い 文字「階」の ところから ちがうよ。なおして もういちど。", { f: "body", size: 19, color: "#ffe98a", align: "center", mid: true });
  card(ab, 150, 500, 980, 160, "入力の カード");
  comp("入力らん", () => { rect(ab, 172, 518, 706, 68, C.white, 14, { stroke: C.ink, sw: 4 }); rect(ab, 168, 514, 714, 76, null, 18, { stroke: C.gold, sw: 5, name: "えらんでいる しるし" }); text(ab, 192, 552, "会議は、午後二時から三回で始まります。", { f: "bodyB", size: 28, mid: true }); });
  btn(ab, 894, 518, 214, 68, "こたえる！", { fill: C.red, color: C.white });
  text(ab, 640, 624, "漢字に へんかんして、お手本と 同じ 文に しよう。できたら Enterキーか「こたえる！」。", { f: "body", size: 21, align: "center", mid: true });
}
/* ---------- 08 ヒント（図解） ---------- */
function board08(ab) {
  const s = ST[2]; scene(ab, s, {}); typing(ab, "切手を貼って、郵便局の窓口に出しました。", "きってを はって、ゆうびんきょくの まどぐちに だしました。", "kittewo hatte,yuubinkyokuno madoguchini dashimashita.", 2, "3 / 5"); keyboard(ab, "t");
  rect(ab, 0, 0, W, H, "#0d1128", 0, { alpha: 0.72, name: "くらくする幕" });
  card(ab, 130, 30, 1020, 660, "ヒントの カード");
  text(ab, 170, 52, "ヒント：" + s.rule, { f: "bodyB", size: 23, color: C.navy, align: "center", width: 940, lh: 34 });
  image(ab, 290, 130, 700, 394, "zu/" + s.zu, 12, "図解（Illustrator）：" + s.zu);
  text(ab, 170, 536, s.tip, { f: "body", size: 20, align: "center", width: 940, lh: 30 });
  btn(ab, 370, 610, 330, 56, "ホームポジションを 見る", { fill: C.white, size: 22 }); btn(ab, 720, 606, 160, 62, "とじる");
}
/* ---------- 09 けっか ---------- */
function board09(ab) {
  const s = ST[2]; scene(ab, s, { hp: 0, life: 2, miss: 6, acc: 87 }); win(ab, 20, 290, 1240, 190);
  rect(ab, 0, 0, W, H, "#0d1128", 0, { alpha: 0.72, name: "くらくする幕" });
  card(ab, 230, 36, 820, 648, "けっかの カード");
  image(ab, 565, 54, 150, 150, "zu/hero", 0);
  text(ab, 640, 208, s.enemy + "を たおした！", { f: "bodyB", size: 46, color: C.navy, align: "center" });
  text(ab, 640, 272, "やったね！ つぎは ほし 3つを めざそう。", { f: "body", size: 25, align: "center" });
  stars(ab, 469, 318, 2, 104);
  const sum = [["正しさ", "87%"], ["ミス", "6回"], ["速さ（1分間）", "92打"], ["時間", "1:12"]];
  sum.forEach((v, i) => comp("まとめ：" + v[0], () => { const x = 264 + i * 190; rect(ab, x, 446, 178, 104, C.white, 16, { stroke: C.line, sw: 3 }); text(ab, x + 89, 458, v[0], { f: "body", size: 20, align: "center" }); text(ab, x + 89, 490, v[1], { f: "numX", size: 38, color: C.red, align: "center" }); }));
  btn(ab, 286, 584, 170, 68, "地図へ", { fill: C.white }); btn(ab, 476, 584, 210, 68, "もういちど", { fill: C.white }); btn(ab, 706, 584, 290, 68, "つぎの ステージへ ▶", { fill: C.red, color: C.white, size: 26 });
}
/* ---------- 10 スタイル見本と部品 ---------- */
function board10(ab) {
  text(ab, 40, 30, "スタイル見本と 部品", { f: "bodyB", size: 30, color: C.navy });
  text(ab, 40, 84, "色（デザイン設定.json）", { f: "bodyB", size: 18, color: C.gray });
  let i = 0; for (const k in TK.color) { const x = 40 + (i % 6) * 104, y = 112 + Math.floor(i / 6) * 78; comp("色：" + TK.color[k].name, () => { rect(ab, x, y, 92, 44, TK.color[k].hex, 10, { stroke: C.line, sw: 1 }); text(ab, x, y + 48, TK.color[k].name.replace(/（.*/, ""), { f: "body", size: 13 }); text(ab, x, y + 65, TK.color[k].hex, { f: "num", size: 13, color: C.gray }); }); i++; }
  const y0 = 112 + Math.ceil(i / 6) * 78 + 4;
  text(ab, 40, y0, "書体（すべて Adobe Fonts）", { f: "bodyB", size: 18, color: C.gray });
  const fs2 = [["title", "もじうちクエスト", 36, "ロゴ：DNP 秀英明朝 Pr6 B"], ["bodyB", "お電話ありがとうございます。", 30, "お手本・ボタン：FOT-UD丸ゴ_ラージ Pr6N B"], ["body", "おでんわ ありがとう", 22, "よみ・せつめい：FOT-UD丸ゴ_ラージ Pr6N M"], ["numX", "odenwa arigatou", 32, "ローマ字・数字：Montserrat ExtraBold"]];
  let y = y0 + 28; for (const f of fs2) { text(ab, 40, y, f[1], { f: f[0], size: f[2] }); text(ab, 40, y + f[2] * 1.35, f[3], { f: "body", size: 13, color: C.gray }); y += f[2] * 1.35 + 18; }
  text(ab, 700, 84, "部品", { f: "bodyB", size: 18, color: C.gray });
  btn(ab, 700, 116, 230, 68, "たたかう！", { fill: C.red, color: C.white }); btn(ab, 950, 116, 150, 68, "とじる"); btn(ab, 1120, 116, 130, 68, "地図へ", { fill: C.white, size: 24 });
  toggle(ab, 700, 212, 168, "ヒント", "icon_hint"); toggle(ab, 884, 212, 190, "文を きく", "icon_sound"); toggle(ab, 1090, 212, 160, "なし", "icon_sound", true);
  hearts(ab, 700, 290, 2, 3); stars(ab, 850, 288, 2, 40); hpbar(ab, 1010, 298, 240, 0.6);
  comp("キャラクター（Illustrator）", () => { ["hero", "enemy1", "enemy2", "enemy3", "enemy4", "enemy5"].forEach((k, n) => image(ab, 700 + n * 70, 356, 66, 66, "zu/" + k, 0, k)); image(ab, 1124, 356, 66, 66, "zu/hand_l", 0, "hand_l"); image(ab, 1194, 356, 66, 66, "zu/hand_r", 0, "hand_r"); });
  comp("キーと 指の 色（5色）", () => { ["小ゆび", "くすりゆび", "中ゆび", "左人さし", "右人さし"].forEach((nm, n) => { const x = 700 + n * 112; rect(ab, x, 454, 54, 48, C.ink, 10); rect(ab, x, 450, 54, 48, TINT[n + 1], 10, { stroke: C.ink, sw: 3 }); text(ab, x + 27, 473, "AQWRU"[n], { f: "num", size: 25, align: "center", mid: true }); oval(ab, x + 78, 474, 12, C["f" + (n + 1)], { stroke: C.ink, sw: 2 }); text(ab, x, 508, nm, { f: "body", size: 14 }); }); });
  comp("図解（Illustrator）", () => { ["zu_home", "zu1", "zu2", "zu3", "zu4", "zu5"].forEach((k, n) => image(ab, 700 + n * 94, 544, 88, 49.5, "zu/" + k, 4, k)); });
  text(ab, 700, 620, "文字は 18pt 以上、押せる ところは 44pt 以上。\n色だけに たよらず、ことばと 絵でも つたえる。", { f: "body", size: 18, color: C.navy, lh: 28 });
}

/* ---------- アセット（色・文字スタイル） ---------- */
function registerAssets() {
  let assets; try { assets = require("assets"); } catch (e) { log.push("アセット不可：" + e.message); return; }
  try {
    const have = {}; (assets.colors.get() || []).forEach(c => { if (c && c.name) have[c.name] = 1; });
    const cols = []; for (const k in TK.color) if (!have[TK.color[k].name]) cols.push({ name: TK.color[k].name, color: new Color(TK.color[k].hex) });
    if (cols.length) assets.colors.add(cols); log.push("アセット：色 " + cols.length);
  } catch (e) { log.push("色の登録エラー：" + e.message); }
  const styles = [["ロゴ", "title", 54], ["メッセージ", "bodyB", 31], ["せつめい", "body", 22], ["ボタン", "bodyB", 30], ["数字", "numX", 44]];
  let have = {}; try { (assets.characterStyles.get() || []).forEach(c => { if (c && c.name) have[c.name] = 1; }); } catch (e) {}
  let ok = 0;
  for (const s of styles) {
    if (have[s[0]]) continue; const fk = F[s[1]];
    const st = { fontFamily: fam(fk), fontStyle: fk.style, fontSize: s[2], fill: new Color(C.ink), charSpacing: 0, lineSpacing: Math.round(s[2] * 1.6), underline: false, strikethrough: false, textTransform: "none", textScript: "none", paragraphSpacing: 0 };
    try { assets.characterStyles.add([{ name: s[0], style: st }]); ok++; } catch (e) { log.push("文字スタイル " + s[0] + "：" + e.message); }
  }
  log.push("アセット：文字スタイル " + ok);
}

async function exportAll() {
  const boards = sg.root.children.filter(n => n instanceof Artboard);
  const df = await fs.getDataFolder();
  let out; try { out = await df.getEntry("export"); } catch (e) { out = await df.createFolder("export"); }
  const rs = [];
  for (const ab of boards) { const f = await out.createFile(ab.name.replace(/[\/\\:*?"<>|]/g, "_") + ".png", { overwrite: true }); rs.push({ node: ab, outputFile: f, type: application.RenditionType.PNG, scale: 2 }); }
  await application.createRenditions(rs);
  const lf = await out.createFile("_log.txt", { overwrite: true });
  await lf.write("書き出し " + rs.length + " 枚\n" + out.nativePath + "\n" + log.join("\n"));
  return out.nativePath;
}

async function buildAll() {
  await loadAssets();
  sg.root.children.filter(n => n instanceof Artboard && /^\d\d /.test(n.name)).forEach(n => n.removeFromParent());
  const specs = [["01 タイトル", board01], ["02 ぼうけんの地図", board02], ["03 まものが 出た", board03], ["04 たたかい（ローマ字で 打つ）", board04], ["05 せいかい（こうげき）", board05],
    ["06 ミス（まものの こうげき）", board06], ["07 漢字に へんかんして 打つ", board07], ["08 ヒント（図解）", board08], ["09 けっか", board09], ["10 スタイル見本と部品", board10]];
  specs.forEach((s, i) => { const ab = newArtboard(s[0], (i % 5) * (W + 80), Math.floor(i / 5) * (H + 120), W, H, i === 9 ? "#FFFFFF" : "#1f2747"); try { s[1](ab); } catch (e) { log.push("エラー " + s[0] + "：" + e.message + " / " + e.stack); } });
  registerAssets();
  sg.selection.items = [];
  try { const p = await exportAll(); log.push("PNG：" + p); } catch (e) { log.push("書き出しエラー：" + e.message); }
  console.log(log.join("\n"));
}

module.exports = { commands: { buildAll: buildAll, exportAll: exportAll } };

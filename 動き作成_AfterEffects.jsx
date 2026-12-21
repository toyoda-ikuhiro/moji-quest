// ============================================================
// 「もじうちクエスト クリスマス版」の 動きを After Effects で 作るスクリプト
//   図版_クリスマス/動き部品/*.ai（部品ごとに レイヤーが 分かれた 絵）を 読みこみ、
//   7体 × 5つの 動き（待つ・アピール・こうげき・ダメージ・よろこぶ／たおれる）と、効果 3つ、
//   画面の 中を 走る「道すじ」（ダッシュ・とうじょう・画面の ゆれ・-1 の 数字）を 作る。
//   できる もの： 動き/クリスマス_動き.aep、動き/道すじ.aepx、動き/コマ/（TIFF の 連番）、動き/クリスマス_動き見本.mp4
//   このあと build/sheet_motion.py が コマを シート（動き/シート/*.webp）と 動き/道すじ.json に まとめる。
// ============================================================
var DIR = File($.fileName).parent.fsName; app.beginSuppressDialogs();
if (app.project && app.project.numItems > 0 && app.project.dirty) { var bk = new Date(); app.project.save(new File(DIR + "/動き/退避_開いていたもの_" + bk.getTime() + ".aep")); }   // 開いて いた 作業は べつの 名前で のこす
if (app.project) app.project.close(CloseOptions.DO_NOT_SAVE_CHANGES); app.newProject(); var proj = app.project;
var FPS = 15, PX = 380, CHARPX = 270, OFFX = 55, OFFY = 75, MM = 72/25.4, LOGS = [];
var SEG = {i: [0,20], a: [20,34], k: [34,46], h: [46,54], e: [54,72]}, ORD = ["i","a","k","h","e"], ALLF = 72;
function t(f){ return f / FPS; }
function imp(name){ var io = new ImportOptions(new File(DIR + "/図版_クリスマス/動き部品/" + name + ".ai")); io.importAs = ImportAsType.COMP; return proj.importFile(io); }
function keys(prop, list, hold){ var i, k, n, e, j; for (i = 0; i < list.length; i++){ k = prop.addKey(t(list[i][0])); prop.setValueAtKey(k, list[i][1]); }
  for (k = 1; k <= prop.numKeys; k++){ if (hold){ prop.setInterpolationTypeAtKey(k, KeyframeInterpolationType.HOLD, KeyframeInterpolationType.HOLD); continue; }
    n = (prop.value instanceof Array && !prop.isSpatial) ? prop.value.length : 1; e = []; for (j = 0; j < n; j++) e.push(new KeyframeEase(0, 45)); prop.setTemporalEaseAtKey(k, e, e);
    if (prop.isSpatial) prop.setSpatialTangentsAtKey(k, [0,0,0], [0,0,0]); } }
function tr(L, n){ return L.property("ADBE Transform Group").property(n); }
// 動きの 区間ごとの キー（区間の はじめからの コマ数）を 1本に つなぐ。区間の さかいめでは もとの 形に もどる
function T(rest, o){ var r = [[0].concat(rest)], i, j, q, sg; for (i = 0; i < 5; i++){ q = ORD[i]; sg = SEG[q]; if (o[q]) for (j = 0; j < o[q].length; j++) r.push([sg[0] + o[q][j][0]].concat(o[q][j].slice(1))); if (!(q == "e" && o.stay)) r.push([q == "e" ? ALLF - 0.1 : sg[1]].concat(rest)); } return r; }
function R(o, z){ return T([z || 0], o); } function P(o){ return T([0,0], o); } function S(o){ return T([100,100], o); }
function move(L, base, m, hold){ if (!m) return; var i, a;
  if (m.r) keys(tr(L, "ADBE Rotate Z"), m.r, hold);
  if (m.p){ a = []; for (i = 0; i < m.p.length; i++) a.push([m.p[i][0], [base[0] + m.p[i][1]*MM, base[1] + m.p[i][2]*MM, 0]]); keys(tr(L, "ADBE Position"), a, hold); }
  if (m.s){ a = []; for (i = 0; i < m.s.length; i++) a.push([m.s[i][0], [m.s[i][1], m.s[i][2], 100]]); keys(tr(L, "ADBE Scale"), a, hold); }
  if (m.o) keys(tr(L, "ADBE Opacity"), m.o, m.hold || hold); }
// par = {部品: 親の 部品}（ぼうし・目などは 頭と いっしょに 動く）
function rig(name, frames, charPx, ox, oy, feet, anchors, body, parts, shadow, par){
  var c = imp(name), i, L, n, a, b, map = {}; par = par || {}; c.name = name; c.frameRate = FPS; c.duration = t(frames); c.width = PX; c.height = PX; c.motionBlur = true; c.shutterAngle = 90;
  var scl = charPx/(60*MM)*100, root = c.layers.addNull(c.duration); root.name = "全体"; root.enabled = false; tr(root, "ADBE Anchor Point").setValue([0,0,0]); tr(root, "ADBE Position").setValue([ox, oy, 0]); tr(root, "ADBE Scale").setValue([scl, scl, 100]);
  var bd = c.layers.addNull(c.duration); bd.name = "体"; bd.enabled = false; bd.parent = root; tr(bd, "ADBE Anchor Point").setValue([0,0,0]); var bb = [feet[0]*MM, feet[1]*MM]; tr(bd, "ADBE Position").setValue([bb[0], bb[1], 0]); tr(bd, "ADBE Scale").setValue([100,100,100]); tr(bd, "ADBE Rotate Z").setValue(0);
  for (i = 1; i <= c.numLayers; i++){ L = c.layer(i); if (!L.nullLayer) map[L.name.replace(/[\/ ].*$/, "")] = L; }
  function anc(q){ return anchors[q] || (par[q] ? anc(par[q]) : feet); }
  for (n in map){ L = map[n]; L.inPoint = 0; L.outPoint = c.duration; L.collapseTransformation = true; L.motionBlur = true; a = anc(n); tr(L, "ADBE Anchor Point").setValue([a[0]*MM, a[1]*MM, 0]); }
  move(bd, bb, body);
  for (n in map){ L = map[n]; a = anc(n); var sh = n == "shadow";
    if (sh){ L.parent = root; b = [a[0]*MM, a[1]*MM]; } else if (par[n]){ L.parent = map[par[n]]; b = [a[0]*MM, a[1]*MM]; } else { L.parent = bd; b = [(a[0] - feet[0])*MM, (a[1] - feet[1])*MM]; }
    tr(L, "ADBE Position").setValue([b[0], b[1], 0]); tr(L, "ADBE Scale").setValue([100,100,100]); tr(L, "ADBE Rotate Z").setValue(0);
    move(L, b, sh ? shadow : parts[n]); if (!sh && body.fade && !(parts[n] && parts[n].o)) keys(tr(L, "ADBE Opacity"), body.fade); }
  for (n in parts) if (!map[n]) LOGS.push(name + ": レイヤー " + n + " が ない"); for (n in par) if (!map[n]) LOGS.push(name + ": 親つきの " + n + " が ない");
  return c; }

// ---------- 体 全体の 動き ----------
// d=1 は 右むき（ゆうしゃ）、-1 は 左むき（まもの）。hov=うかぶ 高さ、jmp=アピールの ジャンプ
function bodyOf(d, o){ var hov = o.hov || 0, jmp = o.jmp == null ? 7 : o.jmp, al = d > 0, pull = o.pull == null ? 3 : o.pull;
  var pp = {i: [[5,0,-hov*0.4],[10,0,-1.2 - hov],[15,0,-hov*0.4]], a: [[3,0,0.4],[7,0,-jmp],[10.5,0,0]], k: [[3,-pull*d,0],[5,al ? -8 : -1.5*d,-3],[8,al ? -8 : -1*d,0]], h: [[1.5,-2.5*d,-1.5],[4,-2*d,0],[6,1*d,0]]};
  var ss = {i: [[5,103,95],[10,98,103.5],[15,103,95]], a: [[3,109,86],[7,93,109],[10.5,110,87],[12.5,98,103]], k: [[2.5,108,88],[5,92,108],[7,107,94],[10,99,101]], h: [[1.5,112,82],[4,94,107],[6,103,97]]};
  var rr = {i: [[5,-1*d],[15,1*d]], a: [[3,-3*d],[7,4*d],[11,-1*d]], k: [[3,-10*d],[5.5,13*d],[8,9*d]], h: [[1.5,-12*d],[4,6*d],[6,-3*d]]};
  if (al){ pp.e = [[2,0,0.4],[5,0,-8],[8,0,0],[11,0,-7.5],[14,0,0]]; ss.e = [[2,109,86],[5,94,107],[8,109,87],[11,95,106],[14,107,90]]; rr.e = [[5,-5],[8,0],[11,5],[14,0]]; return {p: P(pp), s: S(ss), r: R(rr)}; }
  pp.stay = ss.stay = rr.stay = true; pp.e = [[2,2,-4],[5,2,-1],[8,0,0],[13,-9,-5],[17,-12,-9]]; ss.e = [[2,90,112],[5,112,84],[9,97,102],[13,94,92],[17,66,64]]; rr.e = [[3,12],[6,-9],[9,10],[13,28],[17,40]];
  return {p: P(pp), s: S(ss), r: R(rr), fade: [[0,100],[67,100],[71,0]]}; }
var SHJ = {s: S({i: [[10,96,96]], a: [[3,106,106],[7,70,70],[10.5,106,106]], k: [[5,82,82]], e: [[5,68,68],[8,105,105],[11,70,70],[14,104,104]]})}, SHD = {s: S({i: [[10,96,96]], a: [[3,106,106],[7,72,72],[10.5,106,106]], k: [[5,84,84]]}), o: [[0,100],[66,100],[71,0]]};
// ゆれる 部品：amp=待つ ときの ゆれ、a k h e=大きな ゆれ
function sway(amp, f, m){ m = m || {}; var o = {i: [[5,amp],[15,-amp]]}, g = f || 1; o.a = m.a || [[3,-amp*3*g],[7,amp*4*g],[10,-amp*3*g],[12.5,amp*g]]; o.k = m.k || [[3,-amp*4*g],[6,amp*5*g],[9,-amp*2*g]]; o.h = m.h || [[1.5,amp*6*g],[4,-amp*4*g],[6,amp*2*g]]; o.e = m.e || [[2,-amp*4*g],[5,amp*5*g],[8,-amp*4*g],[11,amp*5*g],[14,-amp*3*g]]; return {r: R(o)}; }
// まばたき（ひょうじ／ひひょうじ）
function blink(al){ return {hold: true, o: [[0,0],[12,100],[14,0],[27,0],[46,100],[52,0],[al ? 57 : 58,100]].concat(al ? [[71.5,0]] : [[67,100],[68,75],[69,50],[70,25],[71,0]])}; }
function flap(d, amp){ var i, o = {i: [], a: [], k: [], h: [], e: []}; for (i = 1; i < 8; i++) o.i.push([i*2.5, (i % 2 ? amp : -amp*0.7)*d]); for (i = 1; i < 7; i++) o.a.push([i*2, (i % 2 ? amp*1.7 : -amp*1.2)*d]); o.k = [[2.5,amp*1.8*d],[5,-amp*1.8*d],[7.5,amp*d]]; o.h = [[1.5,amp*2*d],[4,-amp*d]]; for (i = 1; i < 8; i++) o.e.push([i*2, (i % 2 ? amp*1.8 : -amp)*d]); return {r: R(o)}; }

var C = {};
C.hero = rig("hero", ALLF, CHARPX, OFFX, OFFY, [29.5,54], {cape:[30,31],footL:[24.5,49],footR:[34.5,49],body:[29.5,48],armR:[41.5,33],armL:[18.5,34],head:[29.5,31],hat:[29.5,15.4],brim:[29.5,15.4]}, bodyOf(1, {jmp: 8, pull: 3}), {
  cape: sway(3, 1, {k: [[3,10],[6,-20],[9,-8]], e: [[5,14],[8,-6],[11,14],[14,-6]]}), head: sway(1.8, 1, {k: [[3,-9],[6,9]], h: [[1.5,-17],[4,8]], e: [[2,5],[5,-7],[8,4],[11,-7],[14,4]]}), hat: sway(3.2, 1.1), lids: blink(true),
  armR: {r: R({i: [[5,-7],[10,2],[15,-7]], a: [[2,20],[6,-24],[8.5,14],[11,-24]], k: [[3,-30],[5.5,58],[8,46]], h: [[1.5,-18],[4,10]], e: [[2,14],[5,-24],[8,8],[11,-24],[14,8]]})},
  armL: {r: R({i: [[5,5],[15,-3]], a: [[3,-6],[7,24]], k: [[3,14],[6,-16]], h: [[1.5,22],[4,-6]], e: [[5,34],[8,4],[11,34],[14,4]]}), p: P({a: [[7,-1,-3]], h: [[1.5,2,-2]]})},
  footL: {r: R({a: [[7,24]], k: [[5,20],[8,0]], e: [[5,24],[8,0],[11,24],[14,0]]})}, footR: {r: R({a: [[7,-20]], k: [[5,-34],[8,0]], e: [[5,-24],[8,0],[11,-24],[14,0]]})} }, SHJ, {lids: "head", hat: "head", brim: "head"});
function segm(n){ var f = n*1.6; return {p: P({i: [[2 + f,0,-3.4],[6 + f,0,0],[11 + f,0,-3.4],[15 + f,0,0]], a: [[2 + f,0,-7],[5 + f,0,0.4],[8 + f,0,-4],[10.6 + f*0.6,0,0]], k: [[3,2 + n,0],[5.5,-3 - n*1.5,-3],[8,-1,0]], h: [[1.5,2 + n,-3],[4,0,0]], e: [[3,1,-4],[6,0,0]]}), r: R({i: [[5,5],[15,-5]], a: [[4 + f,-12],[8 + f,10]]})}; }
C.enemy1 = rig("enemy1", ALLF, CHARPX, OFFX, OFFY, [32,54], {seg0:[52,50],seg1:[42.5,53],seg2:[32,53],head:[22,42],antL:[11,20],antR:[26,19],hat:[18,20],brim:[18,20]}, bodyOf(-1, {jmp: 2.5}), { seg0: segm(2), seg1: segm(1), seg2: segm(0),
  head: {r: R({i: [[5,5],[10,-1],[15,4]], a: [[3,14],[6.5,-14],[9,8],[11.5,-6]], k: [[3,20],[5.5,-20],[8,-8]], h: [[1.5,24],[4,-8]], e: [[3,18],[6,-10],[10,20]]}), p: P({i: [[5,0,-1.8],[10,0,0.4],[15,0,-1.8]], a: [[3,1,1],[6.5,-1,-5],[9.5,0,0]], k: [[3,3,-2],[5.5,-3.5,1]], h: [[1.5,2.5,-1]]})},
  antL: sway(9, 0.8), antR: sway(-9, 0.8), hat: sway(3.4, 1), lids: blink(false) }, SHD, {antL: "head", antR: "head", hat: "head", brim: "head", face: "head", lids: "head"});
C.enemy2 = rig("enemy2", ALLF, CHARPX, OFFX, OFFY, [30,54], {legs:[30,52],body:[30,53],eyes:[30,30],nose:[30,27.4],belt:[30,38],bell:[30,37],front:[30,53],ten0:[53.2,24],ten1:[57,22.5],antL:[17,14.6],antR:[43,14.6]}, bodyOf(-1, {jmp: 8}), {
  legs: {s: S({a: [[3,108,86],[7,78,132],[10.5,110,88]], k: [[2.5,108,86],[5,84,122]]})}, body: {s: S({i: [[5,103,97],[10,98,102],[15,103,97]], a: [[3,104,95],[7,97,104]]})}, eyes: {p: P({i: [[5,0,1.4],[10,0,-0.6],[15,0,1.4]], a: [[3,0,2.4],[7,0,-2],[10.5,0,2]], k: [[3,1,2],[5.5,-2,-1]], h: [[1.5,2.4,1]]})},
  nose: {s: S({i: [[5,116,116],[10,100,100],[15,116,116]], a: [[4,135,135],[7,100,100],[10,135,135]], k: [[5,130,130]], h: [[2,128,74]]})}, bell: sway(14, 1), antL: sway(3, 1.2), antR: sway(-3, 1.2), belt: {s: S({i: [[5,102,102],[15,102,102]]})}, front: {s: S({i: [[5,104,98],[15,104,98]]})},
  ten0: {r: R({i: [[4,14],[8,-14],[12,14],[16,-14]], a: [[4,-60],[8,60]], k: [[5,-50]], h: [[1.5,40]]}), p: P({i: [[5,0,-1.6],[15,0,1]], a: [[7,-1,-5]], k: [[5,-6,3]]})}, ten1: {r: R({i: [[4,-14],[8,14],[12,-14],[16,14]], a: [[4,60],[8,-60]], k: [[5,-50]], h: [[1.5,40]]}), p: P({i: [[5,0,1],[15,0,-1.6]], a: [[7,-2,-4]], k: [[5,-7,3]]})}, lids: blink(false) }, SHD, {antL: "eyes", antR: "eyes", nose: "eyes", lids: "eyes", bell: "belt"});
function mini(d, f){ return {p: P({i: [[3 + f,0,-5],[6 + f,0,0],[12 + f,0,-5],[15 + f,0,0]], a: [[3 + f,0,-10],[6 + f,0,0],[9 + f*0.6,0,-7],[12 + f*0.4,0,0]], k: [[3,1,-7],[5.5,-4,-2],[8,-1,0]], h: [[1.5,3,-4],[4,0,0]], e: [[2,d,-7],[5,d*2,0]]}), r: R({i: [[3 + f,9*d],[12 + f,-9*d]], a: [[3 + f,-20*d],[9,20*d]], k: [[3,16],[5.5,-34]], h: [[1.5,28]]})}; }
C.enemy3 = rig("enemy3", ALLF, CHARPX, OFFX, OFFY, [30,55], {miniL:[10.5,50],miniR:[50,51],main:[30,54],cap:[30,31],star:[30,12],orn0:[14.6,20.2],orn1:[45.6,20.2],orn2:[21.4,26],orn3:[38.8,26]}, bodyOf(-1, {jmp: 2}), { miniL: mini(1, 0), miniR: mini(-1, 2),
  main: {s: S({i: [[5,104,96],[10,98,103],[15,104,96]], a: [[3,110,84],[7,92,112],[10,108,90]]}), r: R({k: [[3,9],[5.5,-13]]})}, cap: {r: R({i: [[5,2.6],[15,-2.6]], a: [[3,-6],[7,7],[11,-5]], k: [[3,7],[6,-10]], h: [[1.5,14],[4,-7]], e: [[3,10],[6,-10],[10,8]]}), p: P({a: [[3,0,1],[7,0,-4.5],[10,0,0.6]], k: [[5.5,0,-1.5]], h: [[1.5,1,-4],[4,0,0]]})},
  star: {r: R({i: [[5,14],[15,-14]], a: [[7,72],[13.8,144]], k: [[5,-72]], h: [[2,40]]}), s: S({i: [[5,112,112],[10,96,96],[15,112,112]], a: [[5,140,140],[9,96,96]], k: [[5,130,130]]})}, orn0: sway(11, 1), orn1: sway(-11, 1), orn2: sway(-9, 1), orn3: sway(9, 1), lids: blink(false) }, SHD, {cap: "main", lids: "main", star: "cap", orn0: "cap", orn1: "cap", orn2: "cap", orn3: "cap"});
C.enemy4 = rig("enemy4", ALLF, CHARPX, OFFX, OFFY, [30,54], {wingL:[11,29],wingR:[49,29],book:[30,50],ribbon:[39,49],maru:[52.5,40],ten:[5.2,41],mouth:[31,29.4],bow:[31,8.4]}, bodyOf(-1, {hov: 2.6, jmp: 5}), { wingL: flap(1, 16), wingR: flap(-1, 16), book: {r: R({i: [[5,1.5],[15,-1.5]], a: [[3,6],[6,-6],[9,6],[12,-4]], k: [[3,9],[5.5,-9]]})}, bow: {s: S({i: [[5,106,94],[15,106,94]], a: [[4,84,118],[8,116,86]], h: [[2,120,80]]}), r: R({a: [[4,8],[8,-8]]})},
  mouth: {s: S({i: [[5,100,92],[15,100,92]], a: [[1.5,102,22],[4,104,118],[6,102,22],[8.5,104,118],[10.5,102,22]], k: [[2.5,106,126],[5.5,102,16],[8,104,112]], h: [[1.5,84,60],[5,96,80]], e: [[3,90,50],[9,96,70]]})}, ribbon: sway(8, 0.8), lids: blink(false),
  maru: {p: P({i: [[7,0,-3],[14,1,1]], a: [[4,1,-7],[8,-1,2]], k: [[3,3,-4],[5.5,-10,-5]], h: [[1.5,3,-4]]}), r: R({i: [[5,10],[15,-10]], a: [[4,-24],[8,24]]})}, ten: {p: P({i: [[5,0,2],[12,-1,-3]], a: [[4,-1,2],[8,1,-7]], k: [[3,2,-3],[5.5,-3,2]], h: [[1.5,3,-5]]}), r: R({i: [[5,-10],[15,10]], a: [[4,24],[8,-24]]})} }, SHD, {pages: "book", mouth: "book", bow: "book", lids: "book"});
function tap(n){ return {p: P({i: [[2 + n*2.4,0,0],[3.4 + n*2.4,0,1.1],[4.9 + n*2.4,0,0]], a: [[1 + n,0,0],[2 + n,0,1.4],[3.4 + n,0,-0.6],[5 + n,0,1.2],[6.4 + n,0,0]]})}; }
function kingParts(big){ var o = { cape: {s: S({i: [[5,103,99],[10,99,101],[15,103,99]], a: [[4,94,102],[8,109,98]], k: [[3,94,101],[6,111,98]], h: [[2,108,96]]})}, robe: {s: S({i: [[5,102,98],[15,102,98]]})}, armL: sway(4, 1, {k: [[3,12],[6,-18]]}), armR: sway(-4, 1, {k: [[3,-16],[6,18]]}),
  head: {r: R({i: [[5,2],[15,-2]], a: [[2,8],[4,-3],[6,8],[8,-3],[10,8],[12,0]], k: [[3,10],[5.5,-11]], h: [[1.5,18],[4,-7]], e: [[3,14],[6,-10],[10,14]]}), p: P({i: [[5,0,0.8],[10,0,-0.8],[15,0,0.8]], a: [[2,0,-1.8],[4,0,0.5],[6,0,-1.8],[8,0,0.5],[10,0,-1.8],[12,0,0]], h: [[1.5,2,1]]})}, beard: {s: S({i: [[5,101,104],[15,101,104]], a: [[2,102,112],[4,100,96],[6,102,112],[8,100,96],[10,102,112]], k: [[5.5,100,112]]}), r: R({i: [[5,-2],[15,2]], k: [[3,-8],[6,10]], h: [[1.5,-12]]})},
  mouth: {s: S({i: [[5,100,90],[15,100,90]], a: [[2,118,150],[4,100,60],[6,118,150],[8,100,60],[10,118,150],[12,100,80]], k: [[3,90,60],[5.5,124,160]], h: [[1.5,70,120]], e: [[3,80,140]]})}, hornL: sway(big ? 2 : 6, 1), hornR: sway(big ? -2 : -6, 1), lids: blink(false),
  staff: {r: R({i: [[5,3],[15,-2]], a: [[3,8],[5,0],[8,8],[10,0]], k: [[3,-6],[5.5,-50],[8,-38]], h: [[1.5,-14],[4,-4]], e: [[3,-14],[6,4],[9,-12],[13,-22],[17,-30]]}), p: P({i: [[5,0,-1],[15,0,0.4]], a: [[3,0,-5],[5,0,1],[8,0,-5],[10,0,1]], k: [[3,-4,-5],[5.5,-5,-2]], h: [[1.5,-4,-2]], e: [[3,-4,-3],[9,-3,0]]})} }, i; for (i = 0; i < 6; i++) o["key" + i] = tap(i); if (big) o.crown = {p: P({i: [[10,0,-0.8]], a: [[2,0,-2.4],[4,0,0],[6,0,-2.4],[8,0,0],[10,0,-2.4],[12,0,0]], h: [[1.5,1,-5],[5,0,0]], e: [[3,2,-6],[7,1,0]]}), r: R({h: [[1.5,14]], e: [[3,20],[7,8]]})}; else o.hat = sway(3, 1); return o; }
function kingAnch(){ var o = {cape:[29,30],robe:[29,53],head:[29,30],beard:[29,22],mouth:[29,25],staff:[51.5,34],hornL:[17,11],hornR:[41,11],hat:[29,11],brim:[29,11],crown:[29,9],armL:[13.5,29],armR:[44.5,29]}, i; for (i = 0; i < 6; i++) o["key" + i] = [21.6 + (i % 3)*7.6, i < 3 ? 38 : 46.6]; return o; }
C.enemy5 = rig("enemy5", ALLF, CHARPX, OFFX, OFFY, [29,55], kingAnch(), bodyOf(-1, {jmp: 1.5, pull: 1}), kingParts(false), SHD, {beard: "head", mouth: "head", face: "head", lids: "head", hornL: "head", hornR: "head", hat: "head", brim: "head"});
C.enemy6 = rig("enemy6", ALLF, CHARPX, OFFX, OFFY, [29,55], kingAnch(), bodyOf(-1, {jmp: 1.5, pull: 1, hov: 1}), kingParts(true), SHD, {beard: "head", mouth: "head", face: "head", lids: "head", hornL: "head", hornR: "head", crown: "head"});

// ---------- 効果（12コマ） ----------
function fly(x, y, f0, r){ return {p: [[f0,0,0],[f0 + 6,x,y]], s: [[f0,20,20],[f0 + 2,120,120],[f0 + 7,60,60]], o: [[f0 - 1 < 0 ? 0 : f0 - 1, 0],[f0,100],[f0 + 4,100],[f0 + 7,0]], r: [[f0,0],[f0 + 7,r || 90]]}; }
function ctr(a){ var o = {}, i; for (i = 0; i < a.length; i++) o[a[i]] = [30,30]; return o; }
function puff(x, y, f0){ return {p: [[f0,0,0],[f0 + 7,x,y]], s: [[f0,50,50],[f0 + 3,160,160],[f0 + 8,90,90]], o: [[0,f0 ? 0 : 60],[f0 + 0.01,100],[f0 + 5,100],[f0 + 8,0]], r: [[f0,0],[f0 + 8,x]]}; }
var Z = {r: [[0,0]]}, X = {};
X.fx_slash = rig("fx_slash", 12, PX, 0, 0, [30,30], ctr(["arc1","arc2","s0","s1","s2","s3","s4","s5"]), Z, { arc1: {o: [[0,0],[0.8,100],[4,100],[6.5,0]], s: [[0,50,50],[2.8,104,104],[6.5,114,114]], r: [[0,-60],[3.4,8],[6.5,16]]}, arc2: {o: [[0,0],[2.4,0],[3.2,100],[7,100],[9.6,0]], s: [[2.2,50,50],[5.4,104,104],[9.6,114,114]], r: [[2.2,-60],[5.6,8],[9.6,16]]}, s0: fly(-19,-14,1.6), s1: fly(19,-16,2,60), s2: fly(21,12,2.6), s3: fly(-17,17,3,-60), s4: fly(2,-23,3.2), s5: fly(-3,22,2.4,60) });
X.fx_hit = rig("fx_hit", 12, PX, 0, 0, [30,30], ctr(["burst","claw0","claw1","claw2"]), Z, { burst: {o: [[0,0],[0.8,100],[6,100],[10,0]], s: [[0,20,20],[2.6,120,120],[4.6,98,98],[10,112,112]], r: [[0,-24],[10,16]]}, claw0: {o: [[0,0],[1,0],[1.6,100],[7,100],[9.4,0]], p: [[1,6,-34],[3,0,0]]}, claw1: {o: [[0,0],[1.6,0],[2.2,100],[7,100],[10,0]], p: [[1.6,6,-34],[3.6,0,0]]}, claw2: {o: [[0,0],[2.2,0],[2.8,100],[7,100],[10.6,0]], p: [[2.2,6,-34],[4.2,0,0]]} });
X.fx_poof = rig("fx_poof", 12, PX, 0, 0, [30,30], ctr(["c0","c1","c2","c3","c4","c5","s0","s1","s2","s3"]), Z, { c0: puff(-18,4,0), c1: puff(18,4,0), c2: puff(-11,-15,0.6), c3: puff(11,-15,0.6), c4: puff(-8,16,1.2), c5: puff(9,16,1.2), s0: fly(0,-23,2.6,60), s1: fly(21,9,3.2), s2: fly(-21,9,3.2,60), s3: fly(3,23,3.6) });
for (var xk in X){ var xc = X[xk], gl = xc.layers.addSolid([1,1,1], "光", PX, PX, 1, xc.duration); gl.adjustmentLayer = true; gl.moveToBeginning(); try { var ge = gl.property("ADBE Effect Parade").addProperty("ADBE Glo2"); ge.property(2).setValue(82); ge.property(3).setValue(12); ge.property(4).setValue(0.28); } catch(e){ LOGS.push("glow " + e); } }

// ---------- 画面の 中の 道すじ（1280×720 の 画面で 何ピクセル 動くか。1コマずつ 数字に して ゲームに わたす） ----------
var way = proj.items.addComp("道すじ", 1280, 720, 1, 2, FPS), WAYS = {}, OUTS = [];
// list = [[コマ, x, y, 大きさ%, 回転, すけ具合%], …]
function path(name, n, list){ var L = way.layers.addNull(2), a = [], b = [], c = [], d = [], i, f, s = [], p, z; L.name = name; tr(L, "ADBE Anchor Point").setValue([0,0,0]);
  for (i = 0; i < list.length; i++){ f = list[i]; a.push([f[0], [f[1], f[2], 0]]); b.push([f[0], [f[3], f[3], 100]]); c.push([f[0], f[4]]); d.push([f[0], f[5]]); }
  keys(tr(L, "ADBE Position"), a); keys(tr(L, "ADBE Scale"), b); keys(tr(L, "ADBE Rotate Z"), c); keys(tr(L, "ADBE Opacity"), d);
  for (i = 0; i < n; i++){ p = tr(L, "ADBE Position").valueAtTime(t(i), false); z = tr(L, "ADBE Scale").valueAtTime(t(i), false); s.push("[" + [Math.round(p[0]*10)/10, Math.round(p[1]*10)/10, Math.round(z[0])/100, Math.round(tr(L, "ADBE Rotate Z").valueAtTime(t(i), false)*10)/10, Math.round(tr(L, "ADBE Opacity").valueAtTime(t(i), false))/100].join(",") + "]"); }
  WAYS[name] = L; OUTS.push('"' + name + '":[' + s.join(",") + "]"); }
path("heroAtk", 14, [[0,0,0,100,0,100],[3,-34,0,100,0,100],[5.6,560,-46,112,0,100],[8,586,0,112,0,100],[9.6,560,0,108,0,100],[13,0,0,100,0,100]]);
path("enemyAtk", 14, [[0,0,0,100,0,100],[3,34,0,100,0,100],[5.6,-560,-46,112,0,100],[8,-586,0,112,0,100],[9.6,-560,0,108,0,100],[13,0,0,100,0,100]]);
path("enemyIn", 16, [[0,330,-120,80,-20,0],[2,240,-150,90,-14,100],[7,0,0,108,6,100],[10,0,-34,100,-3,100],[13,0,0,102,0,100],[15,0,0,100,0,100]]);
path("heroIn", 16, [[0,-330,0,90,0,100],[8,20,0,104,6,100],[11,-8,-14,100,-3,100],[15,0,0,100,0,100]]);
path("knock", 10, [[0,0,0,100,0,100],[1.5,46,-10,96,6,100],[4,-14,0,102,-3,100],[6.5,6,0,100,1,100],[9,0,0,100,0,100]]);
path("shake", 9, [[0,0,0,100,0,100],[1,-13,7,100,0,100],[2.5,12,-8,100,0,100],[4,-8,5,100,0,100],[5.5,6,-3,100,0,100],[8,0,0,100,0,100]]);
path("dmg", 15, [[0,0,30,30,-14,0],[2.5,0,-26,150,6,100],[4.5,0,-8,100,0,100],[10,0,-44,100,0,100],[14,0,-84,90,0,0]]);

// ---------- 動き見本（1280×720・16秒） ----------
var demo = proj.items.addComp("動き見本", 1280, 720, 1, 16, 30), bgf = proj.importFile(new ImportOptions(new File(DIR + "/背景/bg1.jpg"))), bl = demo.layers.add(bgf); tr(bl, "ADBE Scale").setValue([1280/bgf.width*100, 1280/bgf.width*100, 100]);
// comp の seg の 区間を at 秒から n 回。wy=いっしょに 動く 道すじ
function clip(c, seg, at, x, y, sc, n, wy){ var i, j, L, a = SEG[seg] || [0,12], len = t(a[1] - a[0]), v, z; for (i = 0; i < (n || 1); i++){ L = demo.layers.add(c); L.startTime = at + i*len - t(a[0]); L.inPoint = at + i*len; L.outPoint = at + (i + 1)*len; tr(L, "ADBE Position").setValue([x, y, 0]); tr(L, "ADBE Scale").setValue([sc, sc, 100]);
    if (wy) for (j = 0; j <= Math.round(len*FPS); j++){ v = tr(WAYS[wy], "ADBE Position").valueAtTime(t(j), false); z = tr(WAYS[wy], "ADBE Scale").valueAtTime(t(j), false); tr(L, "ADBE Position").setValueAtTime(at + t(j), [x + v[0], y + v[1], 0]); tr(L, "ADBE Scale").setValueAtTime(at + t(j), [sc*z[0]/100, sc*z[1]/100, 100]); } } return at + (n || 1)*len; }
function label(s, x, y, size, t0, t1){ var q = demo.layers.addText(s), pr = q.property("ADBE Text Properties").property("ADBE Text Document"), d = pr.value; d.resetCharStyle(); d.font = "UDMarugo_LargePr6N-B"; d.fontSize = size; d.fillColor = [1,1,1]; d.applyFill = true; d.applyStroke = true; d.strokeColor = [0.08,0.1,0.2]; d.strokeWidth = 9; d.strokeOverFill = false; d.justification = ParagraphJustification.CENTER_JUSTIFY; pr.setValue(d); tr(q, "ADBE Position").setValue([x, y, 0]); q.inPoint = t0; q.outPoint = t1; }
var lin = [["hero",150,260],["enemy1",470,260],["enemy2",800,260],["enemy3",1120,260],["enemy4",250,540],["enemy5",640,540],["enemy6",1030,540]], w, q, tm; for (w = 0; w < 7; w++){ tm = 0; for (q = 0; q < 5; q++) tm = clip(C[lin[w][0]], ORD[q], tm, lin[w][1], lin[w][2], 92); }
var nm = {i: "待つ", a: "アピール", k: "こうげき", h: "ダメージ", e: "よろこぶ ／ たおれる"}; for (q = 0; q < 5; q++) label(nm[ORD[q]], 640, 70, 44, t(SEG[ORD[q]][0]), t(SEG[ORD[q]][1]));
var foe = ["enemy1","enemy2","enemy4","enemy6"], hx = 180, ex = 1100, gy = 380, b0 = 4.8, st; for (w = 0; w < 4; w++){ st = b0 + w*2.8; clip(C.hero, "i", st, hx, gy, 118, 1); clip(C[foe[w]], "i", st, ex, gy, 118, 1);
  clip(C.hero, "k", st + 20/15, hx, gy, 118, 1, "heroAtk"); clip(C[foe[w]], "i", st + 20/15, ex, gy, 118, 1); clip(X.fx_slash, "fx", st + 26/15, ex - 30, gy, 118, 1); clip(C.hero, "e", st + 32/15, hx, gy, 118, 1); clip(C[foe[w]], "h", st + 32/15, ex, gy, 118, 1); }

// ---------- 保存と 書き出し ----------
way.comment = "{" + OUTS.join(",") + "}"; demo.comment = "LOG: " + (LOGS.length ? LOGS.join(" / ") : "問題なし");
proj.save(new File(DIR + "/動き/道すじ.aepx")); proj.save(new File(DIR + "/動き/クリスマス_動き.aep"));
var rq = proj.renderQueue, it, om, k2; function queue(c, tpl, file){ it = rq.items.add(c); om = it.outputModule(1); om.applyTemplate(tpl); om.file = new File(file); }
if (typeof NORENDER == "undefined"){ for (k2 in C) queue(C[k2], "TIFF シーケンス (アルファ付き)", DIR + "/動き/コマ/" + k2 + "_[###].tif"); for (k2 in X) queue(X[k2], "TIFF シーケンス (アルファ付き)", DIR + "/動き/コマ/" + k2 + "_[###].tif");
  queue(demo, "H.264 - レンダリング設定を一致 - 5 Mbps", DIR + "/動き/クリスマス_動き見本.mp4"); rq.render(); }
demo.comment += " 書き出し おわり"; proj.save(new File(DIR + "/動き/クリスマス_動き.aep")); app.endSuppressDialogs(false);

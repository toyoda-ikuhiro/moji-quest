// ============================================================
// 「もじうちクエスト クリスマス版」の 登場人物を Illustrator で描くスクリプト
//   図版作成_Illustrator.jsx の 部品（Canvas など）を 読みこんで、衣装だけ 描きかえる。元の 図版/ は 変えない
//   → 図版_クリスマス/*.ai ・ svg ・ png（hero, enemy1〜5、enemy6＝さいごの たたかいの 大魔王）
// ============================================================
#target illustrator
var baseF = File(File($.fileName).parent.fsName + "/図版作成_Illustrator.jsx"); baseF.encoding = "UTF-8"; baseF.open("r"); var baseS = baseF.read(); baseF.close();
eval(baseS.substring(0, baseS.indexOf("var only = ")).replace("#target illustrator", ""));
OUT = ROOT + "/図版_クリスマス"; PNG = OUT + "/png"; SVG = OUT + "/svg";
if (!Folder(OUT).exists) Folder(OUT).create(); if (!Folder(PNG).exists) Folder(PNG).create(); if (!Folder(SVG).exists) Folder(SVG).create();
var xRed = "#d8322f", xRedD = "#a3201f", xGreen = "#2f9457", xGreenD = "#1d6640", xSnow = "#ffffff", xFur = "#f6f8ff";

// ---- クリスマスの 部品 ----
function quad(a, b, q, n){ var r = [], i, t; for (i = 0; i <= n; i++){ t = i/n; r.push([(1-t)*(1-t)*a[0] + 2*(1-t)*t*b[0] + t*t*q[0], (1-t)*(1-t)*a[1] + 2*(1-t)*t*b[1] + t*t*q[1]]); } return r; }
function hat(c, x, y, s, dir, col){   // サンタぼうし（x,y=ふちの まんなか、s=はばの 半分、dir=たおれる 向き）
  var up = quad([x - dir*0.92*s, y], [x - dir*0.5*s, y - 1.6*s], [x + dir*1.28*s, y - 0.72*s], 16);
  var dn = quad([x + dir*1.28*s, y - 0.72*s], [x + dir*0.78*s, y - 0.86*s], [x + dir*0.92*s, y], 10);
  c.poly(up.concat(dn), col || xRed, cDark, 0.55);
  c.rect(x - 1.08*s, y - 0.17*s, 2.16*s, 0.36*s, xFur, 0.17*s, cDark, 0.5);
  c.circ(x + dir*1.28*s, y - 0.66*s, 0.25*s, xFur, cDark, 0.5);
}
function cane(c, pts, w, dash){   // しましまの あめ
  c.line(pts, cDark, w + 1.1); c.line(pts, xSnow, w);
  var p = c.line(pts, xRed, w, {dash: [mm(dash || 2), mm(dash || 2)]}); p.strokeCap = StrokeCap.BUTTENDCAP; return p;
}
function ball(c, x, y, r, col){ c.rect(x - r*0.3, y - r*1.35, r*0.6, r*0.5, K.gold, 0, cDark, 0.35); c.circ(x, y, r, col, cDark, 0.45); c.ell(x - r*0.35, y - r*0.4, r*0.2, r*0.32, K.white, null, 0, {op: 75}); }
function holly(c, x, y, s){ c.ell(x - 2.1*s, y, 2.3*s, 1.2*s, xGreen, cDark, 0.4).rotate(-18); c.ell(x + 2.1*s, y, 2.3*s, 1.2*s, xGreen, cDark, 0.4).rotate(18); c.circ(x - 0.8*s, y + 0.5*s, 0.85*s, xRed, cDark, 0.3); c.circ(x + 0.8*s, y + 0.5*s, 0.85*s, xRed, cDark, 0.3); }
function antler(c, x, y, dir, s, col){
  var a = [[x, y], [x + dir*1.6*s, y - 5*s], [x + dir*4.2*s, y - 10*s]], b = [[x + dir*1.3*s, y - 4.2*s], [x + dir*5.6*s, y - 5.6*s]], d = [[x + dir*2.2*s, y - 6.4*s], [x - dir*0.8*s, y - 9.8*s]], i, L3 = [a, b, d];
  for (i = 0; i < 3; i++) c.line(L3[i], cDark, 2.9*s); for (i = 0; i < 3; i++) c.line(L3[i], col || "#b07a45", 1.8*s);
}
function bow(c, x, y, s, col){
  c.poly([[x, y],[x - 8*s, y - 4.6*s],[x - 9*s, y + 3*s]], col, cDark, 0.5); c.poly([[x, y],[x + 8*s, y - 4.6*s],[x + 9*s, y + 3*s]], col, cDark, 0.5); c.circ(x, y, 2.4*s, col, cDark, 0.5);
}

// ---- ゆうしゃ：サンタの 服、あめの 剣、ツリーの たて ----
function xHero(){
  var c = new Canvas(60, 60); shadow(c, 29, 55, 15);
  c.poly([[19,30],[41,30],[46,50],[14,50]], xGreen, cDark, 0.5);
  c.rect(21, 48, 7, 6.5, "#2a2f45", 1.5, cDark, 0.5); c.rect(31, 48, 7, 6.5, "#2a2f45", 1.5, cDark, 0.5);
  c.rect(20, 31, 19, 18.5, xRed, 4, cDark, 0.5); c.rect(27.7, 32, 3.6, 16.5, xFur, 0); c.rect(19.2, 46.6, 20.6, 3.6, xFur, 1.8, cDark, 0.45);
  c.rect(20, 41, 19, 3.2, cDark, 0); c.rect(27.2, 40.2, 4.8, 4.8, K.gold, 0.8, cDark, 0.4); c.rect(28.6, 41.6, 2, 2, cDark, 0);
  cane(c, [[43.8,28.5],[46.2,13]].concat(quad([46.3,11.5],[47,4.2],[51.6,5.4],8)).concat(quad([51.6,5.4],[55.4,6.6],[54.2,11.4],6)), 3, 2);
  c.rect(39.4, 27.4, 10.5, 2.6, K.gold, 1, cDark, 0.45).rotate(-8);
  c.circ(43.6, 33.2, 3.6, xGreen, cDark, 0.5); c.rect(40.4, 35.4, 6.4, 2.4, xFur, 1.2, cDark, 0.4);
  c.poly([[5,29],[19,29],[19,39],[12,46.5],[5,39]], K.gold, cDark, 0.55); c.poly([[7,31],[17,31],[17,38.3],[12,43.8],[7,38.3]], K.cream);
  c.rect(11.2, 39.6, 1.6, 2.4, cBrown, 0); c.poly([[12,32.4],[14.4,36],[9.6,36]], xGreen); c.poly([[12,34.6],[15.4,40],[8.6,40]], xGreen); c.star(12, 32.6, 1.4, K.gold); c.circ(11, 38.4, 0.6, xRed); c.circ(13.2, 37.2, 0.6, xRed);
  c.circ(29.5, 20, 12, cSkin, cDark, 0.55);
  hat(c, 29.5, 15.4, 11.8, -1);
  c.circ(24.4, 24.2, 1.5, cDark); c.circ(34.6, 24.2, 1.5, cDark); c.circ(24, 23.7, 0.5, K.white); c.circ(34.2, 23.7, 0.5, K.white);
  c.ell(21.4, 27.2, 2, 1.2, cPink, null, 0, {op: 70}); c.ell(37.6, 27.2, 2, 1.2, cPink, null, 0, {op: 70}); c.arc(29.5, 26.2, 3, 20, 160, cDark, 0.55, 2.4);
  c.save("hero");
}
// ---- モジムシ：サンタぼうし、からだは ツリーの かざり玉、しょっかくは 電球 ----
function xEnemy1(){
  var c = new Canvas(60, 60); shadow(c, 32, 54.5, 24);
  var g1 = "#8fd06a", g2 = "#63b04a", i, seg = [[52, 43, 7], [42.5, 45, 8.2], [32, 44.5, 9]], ch = ["う", "い", "あ"], col = [K.blue, "#e0a021", xRed];
  for (i = 0; i < 3; i++){ c.ell(seg[i][0] - 2, seg[i][1] + seg[i][2] - 0.4, 2.4, 1.6, g2, cDark, 0.45); c.ell(seg[i][0] + 3, seg[i][1] + seg[i][2] - 0.4, 2.4, 1.6, g2, cDark, 0.45);
    ball(c, seg[i][0], seg[i][1], seg[i][2], col[i]); c.textM(ch[i], seg[i][0], seg[i][1], seg[i][2]*2.6, FT.bodyB, K.white, "C"); }
  c.line([[11,20],[6,9]], cDark, 0.7); c.line([[26,19],[32,6]], cDark, 0.7); c.circ(6, 8, 2.8, K.gold, cDark, 0.45); c.circ(32.6, 5, 2.8, xRed, cDark, 0.45); c.circ(5.2, 7.2, 0.8, K.white); c.circ(31.8, 4.2, 0.8, K.white);
  c.circ(18, 31, 13.5, g1, cDark, 0.6);
  hat(c, 18, 20, 10, 1);
  face(c, 17, 30, 3.8, 6, true, cDark); c.arc(17, 37, 4, 15, 165, cDark, 0.7, 2.6);
  c.ell(8.6, 35, 2.2, 1.3, cPink, null, 0, {op: 70}); c.ell(26.4, 35, 2.2, 1.3, cPink, null, 0, {op: 70});
  c.save("enemy1");
}
// ---- テンテンガエル：トナカイの つのと 赤い はな、すず ----
function xEnemy2(){
  var c = new Canvas(60, 60); shadow(c, 30, 55, 23);
  var f1 = "#5fb873", f2 = "#3d8f56";
  antler(c, 17, 14.6, -1, 1.15); antler(c, 43, 14.6, 1, 1.15);
  c.ell(11, 48, 9, 5, f2, cDark, 0.55); c.ell(49, 48, 9, 5, f2, cDark, 0.55);
  c.ell(30, 38, 21, 15.5, f1, cDark, 0.6); c.ell(30, 45, 12.5, 7.8, K.cream, cDark, 0.45);
  c.circ(19, 21, 8, f1, cDark, 0.6); c.circ(41, 21, 8, f1, cDark, 0.6);
  c.eye(19, 21, 5, [0.8, 0.6]); c.eye(41, 21, 5, [-0.8, 0.6]);
  c.line([[12.5,14.5],[21,17]], cDark, 0.9); c.line([[47.5,14.5],[39,17]], cDark, 0.9);
  c.arc(30, 29.6, 10, 12, 168, cDark, 0.75, 4.4); c.circ(30, 27.4, 3.7, xRed, cDark, 0.5); c.ell(28.8, 26, 1, 0.7, K.white, null, 0, {op: 85});
  c.textM("が", 30, 46.2, 18, FT.bodyB, f2, "C");
  c.line(quad([11.5,36.5],[30,41.5],[48.5,36.5],14), cDark, 3.4); c.line(quad([11.5,36.5],[30,41.5],[48.5,36.5],14), xRed, 2.4);
  c.circ(30, 39, 2.4, K.gold, cDark, 0.45); c.line([[28.4,39.4],[31.6,39.4]], cDark, 0.4); c.circ(17.6, 38, 1.5, K.gold, cDark, 0.4); c.circ(42.4, 38, 1.5, K.gold, cDark, 0.4);
  c.ell(15, 53, 6, 2.6, f2, cDark, 0.5); c.ell(45, 53, 6, 2.6, f2, cDark, 0.5);
  cane(c, [[52.2,21],[54.2,27]], 2, 1.4); cane(c, [[56.2,19.6],[58,25.4]], 2, 1.4);   // てんてん
  c.save("enemy2");
}
// ---- チビキノコ：大きい かさは 雪の つもった クリスマスツリー、小さい かさは サンタぼうし色 ----
function snowTop(c, x, y, r, ry, a0, a1, deep){   // かさの 上の 雪
  var pts = [], i, n = 18, a; for (i = 0; i <= n; i++){ a = (a0 + (a1 - a0)*i/n)*Math.PI/180; pts.push([x + r*Math.cos(a), y + ry*Math.sin(a)]); }
  for (i = n; i >= 0; i--){ a = (a0 + (a1 - a0)*i/n)*Math.PI/180; var k = (i == 0 || i == n) ? 1 : 1 - deep*(0.75 + 0.45*Math.sin(i*1.9)); pts.push([x + r*k*Math.cos(a), y + ry*k*Math.sin(a)]); }
  c.poly(pts, xSnow, cDark, 0.45);
}
function xShroom(c, x, y, s, cap, mark){
  c.rect(x - 5.5*s, y - 1, 11*s, 13*s, K.cream, 3*s, cDark, 0.55); c.fan(x, y, 12*s, 180, 360, cap, cDark, 0.6, 11*s);
  c.textM(mark, x, y - 5*s, 20*s, FT.bodyB, K.white, "C"); c.rect(x - 13*s, y - 1.7*s, 26*s, 3.6*s, xFur, 1.8*s, cDark, 0.45); c.circ(x, y - 11.6*s, 2.9*s, xFur, cDark, 0.45);
}
function xEnemy3(){
  var c = new Canvas(60, 60); shadow(c, 30, 55.5, 24);
  xShroom(c, 10.5, 42, 0.62, xRed, "っ"); xShroom(c, 50, 43, 0.58, K.blue, "ょ");
  c.circ(8.4, 46.6, 0.9, cDark); c.circ(12.6, 46.6, 0.9, cDark); c.circ(48, 47.4, 0.9, cDark); c.circ(52, 47.4, 0.9, cDark);
  c.rect(19.5, 30, 21, 24.5, K.cream, 6, cDark, 0.6);
  c.fan(30, 31, 22, 180, 360, xGreen, cDark, 0.65, 21);
  c.line(quad([9.6,25.6],[30,34.5],[50.4,25.6],16), K.gold, 1.1);
  snowTop(c, 30, 31, 22, 21, 222, 318, 0.2);
  ball(c, 14.6, 23.2, 2.3, xRed); ball(c, 45.6, 23.2, 2.3, K.blue); ball(c, 21.4, 28.3, 1.7, K.gold); ball(c, 38.8, 28.3, 1.7, xRed);
  c.textM("ゃ", 29.6, 21.8, 27, FT.bodyB, K.white, "C"); c.star(30, 7.6, 6, K.gold, cDark, 0.5);
  face(c, 30, 38.5, 3.4, 5.2, true, cDark); c.arc(30, 44.6, 3.4, 15, 165, cDark, 0.7, 2.2);
  c.ell(22.6, 42.6, 1.9, 1.1, cPink, null, 0, {op: 70}); c.ell(37.4, 42.6, 1.9, 1.1, cPink, null, 0, {op: 70});
  c.save("enemy3");
}
// ---- ブンブック：リボンを かけた プレゼント。つばさは ひいらぎの 色 ----
function xEnemy4(){
  var c = new Canvas(60, 60); shadow(c, 30, 55.5, 20);
  c.poly([[8,24],[2,16],[5,29],[1,33],[8,35]], xGreen, cDark, 0.5); c.poly([[52,24],[58,16],[55,29],[59,33],[52,35]], xGreen, cDark, 0.5);
  c.rect(11, 12, 40, 41, K.cream, 2, cDark, 0.55); c.line([[13,50.4],[49,50.4]], K.line, 0.35); c.line([[13,48.6],[49,48.6]], K.line, 0.35);
  c.rect(8, 9, 40, 41, xRed, 3, cDark, 0.6); c.rect(8, 9, 6, 41, xRedD, 3); c.rect(11, 9, 3, 41, xRedD, 0);
  var i, dots = [[17.5,16],[44.5,27],[17,27],[44.8,40],[16.8,41.4],[44,15.6]]; for (i = 0; i < dots.length; i++) c.circ(dots[i][0], dots[i][1], 1, K.white, null, 0, {op: 80});
  c.rect(28.4, 9, 5.2, 41, K.gold, 0, cDark, 0.35); c.rect(8, 43.4, 40, 4, K.gold, 0, cDark, 0.35); c.rect(8, 9, 40, 41, null, 3, cDark, 0.6);
  bow(c, 31, 8.4, 1.05, K.gold);
  face(c, 31, 22, 4.2, 6.6, true, K.white);
  c.rect(19, 29.4, 24, 12, cDark, 3); c.poly([[20.5,29.9],[23.5,34.5],[26.5,29.9]], K.white); c.poly([[27.5,29.9],[30.5,34.5],[33.5,29.9]], K.white); c.poly([[34.5,29.9],[37.5,34.5],[40.5,29.9]], K.white);
  c.poly([[24,41.1],[27,36.9],[30,41.1]], K.white); c.poly([[31,41.1],[34,36.9],[37,41.1]], K.white);
  c.poly([[36,50],[42,50],[42,58],[39,55.4],[36,58]], xGreen, cDark, 0.5);
  ball(c, 52.5, 46, 5.4, K.blue); c.textM("。", 52.6, 45.6, 17, FT.bodyB, K.white, "C");
  ball(c, 5.2, 46.6, 4.4, "#e0a021"); c.textM("、", 5.4, 46, 14, FT.bodyB, K.white, "C");
  c.save("enemy4");
}
// ---- 魔王キーボー：ひげの サンタ魔王 ／ 大魔王キーボー：ツリーの ローブと トナカイの つの ----
function xKing(name, big){
  var c = new Canvas(60, 60); shadow(c, 29, 56, 22);
  var sk = big ? "#7fd0c4" : "#8f9bd9", rb = big ? xGreen : xRed, rd = big ? xGreenD : xRedD, i;
  c.poly([[10,28],[48,28],[56,55],[2,55]], rd, cDark, 0.6); c.poly([[17,28],[41,28],[44,55],[14,55]], rb, cDark, 0.5);
  c.poly([[10,28],[17,28],[13,40],[5,37]], big ? xRed : rb, cDark, 0.5); c.poly([[48,28],[41,28],[45,40],[53,37]], big ? xRed : rb, cDark, 0.5);
  if (big){ var gl = [[4.6,47],[9,50.4],[49.4,50.4],[53,47]], gc = [xRed, K.gold, K.blue, xRed]; c.line([[6.6,41],[11,46.6]], K.gold, 0.8); c.line([[51.4,41],[47,46.6]], K.gold, 0.8); for (i = 0; i < 4; i++) c.circ(gl[i][0] + (i < 2 ? 2 : -2), gl[i][1], 1.4, gc[i], cDark, 0.35); }
  c.rect(1.6, 52.2, 54.8, 4, xFur, 2, cDark, 0.5);
  keycap(c, 18.4, 34.6, 6.4, "A", K.cream, 12); keycap(c, 26, 34.6, 6.4, "S", K.cream, 12); keycap(c, 33.6, 34.6, 6.4, "D", K.cream, 12);
  keycap(c, 18.4, 43.2, 6.4, "J", K.gold, 12); keycap(c, 26, 43.2, 6.4, "K", K.gold, 12); keycap(c, 33.6, 43.2, 6.4, "L", K.gold, 12);
  if (big){ antler(c, 18.6, 12, -1, 1.05, K.gold); antler(c, 39.4, 12, 1, 1.05, K.gold); } else { c.poly([[14,12],[9,1],[20,8]], K.cream, cDark, 0.5); c.poly([[44,12],[49,1],[38,8]], K.cream, cDark, 0.5); }
  c.circ(29, 19, 12.5, sk, cDark, 0.6);
  // ひげ
  c.poly(quad([16.6,21],[15.4,31],[21.5,31.4],8).concat(quad([21.5,31.4],[25,35],[29,33.6],6)).concat(quad([29,33.6],[33,35],[36.5,31.4],6)).concat(quad([36.5,31.4],[42.6,31],[41.4,21],8)).concat(quad([41.4,21],[36,24.4],[29,23.6],8)).concat(quad([29,23.6],[22,24.4],[16.6,21],8)), xFur, cDark, 0.5);
  if (big){ c.poly([[18,9],[20,1.5],[24.5,6.5],[29,0.5],[33.5,6.5],[38,1.5],[40,9]], K.gold, cDark, 0.5); c.star(29, 6.2, 2.6, xRed, cDark, 0.3); }
  else { hat(c, 29, 11, 9.8, -1); holly(c, 33.6, 11, 1.1); }
  face(c, 29, 18, 3.5, 5.6, true, cDark);
  c.fan(29, 25, 4.6, 0, 180, cDark, null, 0, 3.8); c.poly([[25.6,25],[26.7,27.2],[27.8,25]], K.white); c.poly([[30.2,25],[31.3,27.2],[32.4,25]], K.white);
  cane(c, [[53.4,18],[53.4,53.4]], 2.2, 2); keycap(c, 47.4, 5, 12, "Aa", big ? K.gold : K.cream, 15);
  c.rect(46.6, 3.6, 13, 2.8, xSnow, 1.4, cDark, 0.4);
  c.circ(51.8, 34, 3.4, sk, cDark, 0.5);
  c.save(name);
}
xHero(); xEnemy1(); xEnemy2(); xEnemy3(); xEnemy4(); xKing("enemy5", false); xKing("enemy6", true);
"OK " + made.length + "点 " + made.join(",") + (missing.length ? " ／ 足りないフォント: " + missing.join(",") : "");

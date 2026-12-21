// ============================================================
// クリスマス版の 登場人物を、After Effects で 動かせるように 部品ごとの レイヤーに 分けて Illustrator で 描くスクリプト
//   クリスマス衣装_Illustrator.jsx の 部品（ぼうし・あめ・かざり玉など）を 読みこんで 使う
//   → 図版_クリスマス/動き部品/*.ai（7体＋効果 3つ）。このあと 動き作成_AfterEffects.jsx を 動かす
// ============================================================
#target illustrator
var hereDir = File($.fileName).parent.fsName;
function readTxt(p){ var f = File(p), s; f.encoding = "UTF-8"; f.open("r"); s = f.read(); f.close(); return s; }
var srcBase = readTxt(hereDir + "/図版作成_Illustrator.jsx"); srcBase = srcBase.substring(0, srcBase.indexOf("var only = ")).replace("#target illustrator", "");
if (srcBase.indexOf("  var L = d.layers[0];") < 0) throw new Error("Canvas の 形が 変わって いる");
srcBase = srcBase.replace("  var L = d.layers[0];", "  var L = d.layers[0]; L.name = 'shadow'; this.part = function(n){ L = d.layers.add(); L.name = n; };");
eval(srcBase);
var srcX = readTxt(hereDir + "/クリスマス衣装_Illustrator.jsx"); eval(srcX.substring(srcX.indexOf("var xRed = "), srcX.indexOf("// ---- ゆうしゃ：")));
eval(srcX.substring(srcX.indexOf("function snowTop"), srcX.indexOf("function xEnemy3")));
OUT = ROOT + "/図版_クリスマス/動き部品"; PNG = OUT + "/png"; SVG = OUT + "/svg";
if (!Folder(OUT).exists) Folder(OUT).create(); if (!Folder(PNG).exists) Folder(PNG).create(); if (!Folder(SVG).exists) Folder(SVG).create();

// ぼうしを「ゆれる ところ（hat）」と「ふち（brim）」に 分ける
function hat2(c, x, y, s, dir){
  c.part("hat"); var up = quad([x - dir*0.92*s, y], [x - dir*0.5*s, y - 1.6*s], [x + dir*1.28*s, y - 0.72*s], 16), dn = quad([x + dir*1.28*s, y - 0.72*s], [x + dir*0.78*s, y - 0.86*s], [x + dir*0.92*s, y], 10);
  c.poly(up.concat(dn), xRed, cDark, 0.55); c.circ(x + dir*1.28*s, y - 0.66*s, 0.25*s, xFur, cDark, 0.5);
  c.part("brim"); c.rect(x - 1.08*s, y - 0.17*s, 2.16*s, 0.36*s, xFur, 0.17*s, cDark, 0.5);
}
// まばたき：目の 上に 出す まぶた
function lids(c, x, y, r, gap, skin){ c.part("lids"); var i, u; for (i = -1; i <= 1; i += 2){ u = x + i*gap; c.circ(u, y, r*1.02, skin, cDark, 0.4); c.arc(u, y + r*0.1, r*0.72, 15, 165, cDark, 0.8, r*0.45); } }

function mHero(){
  var c = new Canvas(60, 60); shadow(c, 29, 55, 15);
  c.part("cape"); c.poly([[19,30],[41,30],[46,50],[14,50]], xGreen, cDark, 0.5);
  c.part("footL"); c.rect(21, 48, 7, 6.5, "#2a2f45", 1.5, cDark, 0.5); c.part("footR"); c.rect(31, 48, 7, 6.5, "#2a2f45", 1.5, cDark, 0.5);
  c.part("body"); c.rect(20, 31, 19, 18.5, xRed, 4, cDark, 0.5); c.rect(27.7, 32, 3.6, 16.5, xFur, 0); c.rect(19.2, 46.6, 20.6, 3.6, xFur, 1.8, cDark, 0.45);
  c.rect(20, 41, 19, 3.2, cDark, 0); c.rect(27.2, 40.2, 4.8, 4.8, K.gold, 0.8, cDark, 0.4); c.rect(28.6, 41.6, 2, 2, cDark, 0);
  c.part("armR"); cane(c, [[43.8,28.5],[46.2,13]].concat(quad([46.3,11.5],[47,4.2],[51.6,5.4],8)).concat(quad([51.6,5.4],[55.4,6.6],[54.2,11.4],6)), 3, 2);
  c.rect(39.4, 27.4, 10.5, 2.6, K.gold, 1, cDark, 0.45).rotate(-8); c.circ(43.6, 33.2, 3.6, xGreen, cDark, 0.5); c.rect(40.4, 35.4, 6.4, 2.4, xFur, 1.2, cDark, 0.4);
  c.part("armL"); c.poly([[5,29],[19,29],[19,39],[12,46.5],[5,39]], K.gold, cDark, 0.55); c.poly([[7,31],[17,31],[17,38.3],[12,43.8],[7,38.3]], K.cream);
  c.rect(11.2, 39.6, 1.6, 2.4, cBrown, 0); c.poly([[12,32.4],[14.4,36],[9.6,36]], xGreen); c.poly([[12,34.6],[15.4,40],[8.6,40]], xGreen); c.star(12, 32.6, 1.4, K.gold); c.circ(11, 38.4, 0.6, xRed); c.circ(13.2, 37.2, 0.6, xRed);
  c.part("head"); c.circ(29.5, 20, 12, cSkin, cDark, 0.55);
  c.circ(24.4, 24.2, 1.5, cDark); c.circ(34.6, 24.2, 1.5, cDark); c.circ(24, 23.7, 0.5, K.white); c.circ(34.2, 23.7, 0.5, K.white);
  c.ell(21.4, 27.2, 2, 1.2, cPink, null, 0, {op: 70}); c.ell(37.6, 27.2, 2, 1.2, cPink, null, 0, {op: 70}); c.arc(29.5, 26.2, 3, 20, 160, cDark, 0.55, 2.4);
  c.part("lids"); c.circ(24.4, 24.1, 1.9, cSkin); c.circ(34.6, 24.1, 1.9, cSkin); c.arc(24.4, 23.6, 1.9, 15, 165, cDark, 0.6, 1.2); c.arc(34.6, 23.6, 1.9, 15, 165, cDark, 0.6, 1.2);
  hat2(c, 29.5, 15.4, 11.8, -1); c.save("hero");
}
function mEnemy1(){
  var c = new Canvas(60, 60); shadow(c, 32, 54.5, 24);
  var g1 = "#8fd06a", g2 = "#63b04a", i, seg = [[52, 43, 7], [42.5, 45, 8.2], [32, 44.5, 9]], ch = ["う", "い", "あ"], col = [K.blue, "#e0a021", xRed];
  for (i = 0; i < 3; i++){ c.part("seg" + i); c.ell(seg[i][0] - 2, seg[i][1] + seg[i][2] - 0.4, 2.4, 1.6, g2, cDark, 0.45); c.ell(seg[i][0] + 3, seg[i][1] + seg[i][2] - 0.4, 2.4, 1.6, g2, cDark, 0.45);
    ball(c, seg[i][0], seg[i][1], seg[i][2], col[i]); c.textM(ch[i], seg[i][0], seg[i][1], seg[i][2]*2.6, FT.bodyB, K.white, "C"); }
  c.part("antL"); c.line([[11,20],[6,9]], cDark, 0.7); c.circ(6, 8, 2.8, K.gold, cDark, 0.45); c.circ(5.2, 7.2, 0.8, K.white);
  c.part("antR"); c.line([[26,19],[32,6]], cDark, 0.7); c.circ(32.6, 5, 2.8, xRed, cDark, 0.45); c.circ(31.8, 4.2, 0.8, K.white);
  c.part("head"); c.circ(18, 31, 13.5, g1, cDark, 0.6);
  hat2(c, 18, 20, 10, 1);
  c.part("face"); face(c, 17, 30, 3.8, 6, true, cDark); c.arc(17, 37, 4, 15, 165, cDark, 0.7, 2.6);
  c.ell(8.6, 35, 2.2, 1.3, cPink, null, 0, {op: 70}); c.ell(26.4, 35, 2.2, 1.3, cPink, null, 0, {op: 70});
  lids(c, 17, 30, 3.8, 6, g1); c.save("enemy1");
}
function mEnemy2(){
  var c = new Canvas(60, 60); shadow(c, 30, 55, 23); var f1 = "#5fb873", f2 = "#3d8f56";
  c.part("antL"); antler(c, 17, 14.6, -1, 1.15); c.part("antR"); antler(c, 43, 14.6, 1, 1.15);
  c.part("legs"); c.ell(11, 48, 9, 5, f2, cDark, 0.55); c.ell(49, 48, 9, 5, f2, cDark, 0.55);
  c.part("body"); c.ell(30, 38, 21, 15.5, f1, cDark, 0.6); c.ell(30, 45, 12.5, 7.8, K.cream, cDark, 0.45); c.textM("が", 30, 46.2, 18, FT.bodyB, f2, "C");
  c.part("eyes"); c.circ(19, 21, 8, f1, cDark, 0.6); c.circ(41, 21, 8, f1, cDark, 0.6); c.eye(19, 21, 5, [0.8, 0.6]); c.eye(41, 21, 5, [-0.8, 0.6]);
  c.line([[12.5,14.5],[21,17]], cDark, 0.9); c.line([[47.5,14.5],[39,17]], cDark, 0.9); c.arc(30, 29.6, 10, 12, 168, cDark, 0.75, 4.4);
  lids(c, 30, 21, 5, 11, f1);
  c.part("nose"); c.circ(30, 27.4, 3.7, xRed, cDark, 0.5); c.ell(28.8, 26, 1, 0.7, K.white, null, 0, {op: 85});
  c.part("belt"); c.line(quad([11.5,36.5],[30,41.5],[48.5,36.5],14), cDark, 3.4); c.line(quad([11.5,36.5],[30,41.5],[48.5,36.5],14), xRed, 2.4); c.circ(17.6, 38, 1.5, K.gold, cDark, 0.4); c.circ(42.4, 38, 1.5, K.gold, cDark, 0.4);
  c.part("bell"); c.circ(30, 39, 2.4, K.gold, cDark, 0.45); c.line([[28.4,39.4],[31.6,39.4]], cDark, 0.4);
  c.part("front"); c.ell(15, 53, 6, 2.6, f2, cDark, 0.5); c.ell(45, 53, 6, 2.6, f2, cDark, 0.5);
  c.part("ten0"); cane(c, [[52.2,21],[54.2,27]], 2, 1.4); c.part("ten1"); cane(c, [[56.2,19.6],[58,25.4]], 2, 1.4); c.save("enemy2");
}
function mEnemy3(){
  var c = new Canvas(60, 60); shadow(c, 30, 55.5, 24);
  c.part("miniL"); xShroom(c, 10.5, 42, 0.62, xRed, "っ"); c.circ(8.4, 46.6, 0.9, cDark); c.circ(12.6, 46.6, 0.9, cDark);
  c.part("miniR"); xShroom(c, 50, 43, 0.58, K.blue, "ょ"); c.circ(48, 47.4, 0.9, cDark); c.circ(52, 47.4, 0.9, cDark);
  c.part("main"); c.rect(19.5, 30, 21, 24.5, K.cream, 6, cDark, 0.6); face(c, 30, 38.5, 3.4, 5.2, true, cDark); c.arc(30, 44.6, 3.4, 15, 165, cDark, 0.7, 2.2);
  c.ell(22.6, 42.6, 1.9, 1.1, cPink, null, 0, {op: 70}); c.ell(37.4, 42.6, 1.9, 1.1, cPink, null, 0, {op: 70});
  lids(c, 30, 38.5, 3.4, 5.2, K.cream);
  c.part("star"); c.star(30, 7.6, 6, K.gold, cDark, 0.5);
  c.part("cap"); c.fan(30, 31, 22, 180, 360, xGreen, cDark, 0.65, 21); c.line(quad([9.6,25.6],[30,34.5],[50.4,25.6],16), K.gold, 1.1); snowTop(c, 30, 31, 22, 21, 222, 318, 0.2); c.textM("ゃ", 29.6, 21.8, 27, FT.bodyB, K.white, "C");
  var orn = [[14.6,23.2,2.3,xRed],[45.6,23.2,2.3,K.blue],[21.4,28.3,1.7,K.gold],[38.8,28.3,1.7,xRed]], i; for (i = 0; i < 4; i++){ c.part("orn" + i); ball(c, orn[i][0], orn[i][1], orn[i][2], orn[i][3]); }
  c.save("enemy3");
}
function mEnemy4(){
  var c = new Canvas(60, 60), i; shadow(c, 30, 55.5, 20);
  c.part("wingL"); c.poly([[11,24],[2,16],[5,29],[1,33],[11,35]], xGreen, cDark, 0.5); c.part("wingR"); c.poly([[49,24],[58,16],[55,29],[59,33],[49,35]], xGreen, cDark, 0.5);
  c.part("ribbon"); c.poly([[36,48],[42,48],[42,58],[39,55.4],[36,58]], xGreen, cDark, 0.5);
  c.part("pages"); c.rect(11, 12, 40, 41, K.cream, 2, cDark, 0.55); c.line([[13,50.4],[49,50.4]], K.line, 0.35); c.line([[13,48.6],[49,48.6]], K.line, 0.35);
  c.part("book"); c.rect(8, 9, 40, 41, xRed, 3, cDark, 0.6); c.rect(8, 9, 6, 41, xRedD, 3); c.rect(11, 9, 3, 41, xRedD, 0);
  var dots = [[17.5,16],[44.5,27],[17,27],[44.8,40],[16.8,41.4],[44,15.6]]; for (i = 0; i < dots.length; i++) c.circ(dots[i][0], dots[i][1], 1, K.white, null, 0, {op: 80});
  c.rect(28.4, 9, 5.2, 41, K.gold, 0, cDark, 0.35); c.rect(8, 43.4, 40, 4, K.gold, 0, cDark, 0.35); c.rect(8, 9, 40, 41, null, 3, cDark, 0.6); face(c, 31, 22, 4.2, 6.6, true, K.white);
  lids(c, 31, 22, 4.2, 6.6, xRed); c.part("bow"); bow(c, 31, 8.4, 1.05, K.gold);
  c.part("mouth"); c.rect(19, 29.4, 24, 12, cDark, 3); c.poly([[20.5,29.9],[23.5,34.5],[26.5,29.9]], K.white); c.poly([[27.5,29.9],[30.5,34.5],[33.5,29.9]], K.white); c.poly([[34.5,29.9],[37.5,34.5],[40.5,29.9]], K.white);
  c.poly([[24,41.1],[27,36.9],[30,41.1]], K.white); c.poly([[31,41.1],[34,36.9],[37,41.1]], K.white);
  c.part("maru"); ball(c, 52.5, 46, 5.4, K.blue); c.textM("。", 52.6, 45.6, 17, FT.bodyB, K.white, "C");
  c.part("ten"); ball(c, 5.2, 46.6, 4.4, "#e0a021"); c.textM("、", 5.4, 46, 14, FT.bodyB, K.white, "C"); c.save("enemy4");
}
function mKing(name, big){
  var c = new Canvas(60, 60); shadow(c, 29, 56, 22);
  var sk = big ? "#7fd0c4" : "#8f9bd9", rb = big ? xGreen : xRed, rd = big ? xGreenD : xRedD, i;
  c.part("cape"); c.poly([[10,28],[48,28],[56,55],[2,55]], rd, cDark, 0.6);
  if (big){ var gl = [[4.6,47],[9,50.4],[49.4,50.4],[53,47]], gc = [xRed, K.gold, K.blue, xRed]; c.line([[6.6,41],[11,46.6]], K.gold, 0.8); c.line([[51.4,41],[47,46.6]], K.gold, 0.8); for (i = 0; i < 4; i++) c.circ(gl[i][0] + (i < 2 ? 2 : -2), gl[i][1], 1.4, gc[i], cDark, 0.35); }
  c.rect(1.6, 52.2, 54.8, 4, xFur, 2, cDark, 0.5);
  c.part("robe"); c.poly([[17,28],[41,28],[44,53],[14,53]], rb, cDark, 0.5); c.rect(12, 52.45, 34, 3.5, xFur, 0);
  var kt = ["A","S","D","J","K","L"]; for (i = 0; i < 6; i++){ c.part("key" + i); keycap(c, 18.4 + (i % 3)*7.6, i < 3 ? 34.6 : 43.2, 6.4, kt[i], i < 3 ? K.cream : K.gold, 12); }
  c.part("armL"); c.poly([[10,28],[17,28],[13,40],[5,37]], big ? xRed : rb, cDark, 0.5); c.part("armR"); c.poly([[48,28],[41,28],[45,40],[53,37]], big ? xRed : rb, cDark, 0.5);
  c.part("hornL"); if (big) antler(c, 18.6, 12, -1, 1.05, K.gold); else c.poly([[14,12],[9,1],[20,8]], K.cream, cDark, 0.5);
  c.part("hornR"); if (big) antler(c, 39.4, 12, 1, 1.05, K.gold); else c.poly([[44,12],[49,1],[38,8]], K.cream, cDark, 0.5);
  c.part("head"); c.circ(29, 19, 12.5, sk, cDark, 0.6);
  c.part("beard"); c.poly(quad([16.6,21],[15.4,31],[21.5,31.4],8).concat(quad([21.5,31.4],[25,35],[29,33.6],6)).concat(quad([29,33.6],[33,35],[36.5,31.4],6)).concat(quad([36.5,31.4],[42.6,31],[41.4,21],8)).concat(quad([41.4,21],[36,24.4],[29,23.6],8)).concat(quad([29,23.6],[22,24.4],[16.6,21],8)), xFur, cDark, 0.5);
  if (big){ c.part("crown"); c.poly([[18,9],[20,1.5],[24.5,6.5],[29,0.5],[33.5,6.5],[38,1.5],[40,9]], K.gold, cDark, 0.5); c.star(29, 6.2, 2.6, xRed, cDark, 0.3); }
  else { hat2(c, 29, 11, 9.8, -1); holly(c, 33.6, 11, 1.1); }
  c.part("face"); face(c, 29, 18, 3.5, 5.6, true, cDark); lids(c, 29, 18, 3.5, 5.6, sk);
  c.part("mouth"); c.fan(29, 25, 4.6, 0, 180, cDark, null, 0, 3.8); c.poly([[25.6,25],[26.7,27.2],[27.8,25]], K.white); c.poly([[30.2,25],[31.3,27.2],[32.4,25]], K.white);
  c.part("staff"); cane(c, [[53.4,18],[53.4,53.4]], 2.2, 2); keycap(c, 47.4, 5, 12, "Aa", big ? K.gold : K.cream, 15); c.rect(46.6, 3.6, 13, 2.8, xSnow, 1.4, cDark, 0.4); c.circ(51.8, 34, 3.4, sk, cDark, 0.5);
  c.save(name);
}
// ---- 効果：あめ色の 剣の あと・まものの こうげき・雪けむり ----
function burst(c, cx, cy, r, fill, st, n){ var pts = [], i; for (i = 0; i < n*2; i++){ var a = i*Math.PI/n, q = (i % 2) ? r*0.58 : r; pts.push([cx + q*Math.cos(a), cy + q*Math.sin(a)]); } c.poly(pts, fill, st || cDark, 0.6); }
function moon(c, cx, cy, r, a0, a1, w, fill){ var p = [], i, n = 18, a; for (i = 0; i <= n; i++){ a = (a0 + (a1-a0)*i/n)*Math.PI/180; p.push([cx + r*Math.cos(a), cy + r*Math.sin(a)]); } for (i = n; i >= 0; i--){ a = (a0 + (a1-a0)*i/n)*Math.PI/180; var q = r - w*Math.sin(i/n*Math.PI); p.push([cx + q*Math.cos(a), cy + q*Math.sin(a)]); } c.poly(p, fill); }
function flake(c, r){ var i, a, j, k, u, v; for (k = 0; k < 2; k++) for (i = 0; i < 6; i++){ a = i*Math.PI/3; u = Math.cos(a); v = Math.sin(a); c.line([[30,30],[30 + r*u, 30 + r*v]], k ? K.white : K.blue, k ? 0.9 : 2.1);
  for (j = -1; j <= 1; j += 2) c.line([[30 + r*0.55*u, 30 + r*0.55*v],[30 + r*0.9*Math.cos(a + j*0.42), 30 + r*0.9*Math.sin(a + j*0.42)]], k ? K.white : K.blue, k ? 0.9 : 2.1); } }
function mSlash(){ var c = new Canvas(60, 60), i; c.part("arc1"); moon(c, 24, 36, 28, -80, 20, 9, "#ffffff"); moon(c, 24, 36, 26.4, -70, 10, 4.5, "#ff5a4f"); c.part("arc2"); moon(c, 36, 24, 26, 100, 200, 8, "#ffffff"); moon(c, 36, 24, 24.6, 110, 190, 4, "#45c97a");
  for (i = 0; i < 6; i++){ c.part("s" + i); if (i % 2) flake(c, 5); else c.star(30, 30, 4.6, K.gold, cDark, 0.4); } c.save("fx_slash"); }
function mHit(){ var c = new Canvas(60, 60), i; c.part("burst"); burst(c, 30, 30, 22, "#ff7a3c", cDark, 11); burst(c, 30, 30, 14, "#ffe14d", "#ff7a3c", 11); for (i = 0; i < 3; i++){ c.part("claw" + i); c.poly([[18 + i*10,8],[21.5 + i*10,9],[14 + i*10,50],[12.6 + i*10,52]], K.white, cDark, 0.5); } c.save("fx_hit"); }
function mPoof(){ var c = new Canvas(60, 60), i; for (i = 0; i < 6; i++){ c.part("c" + i); c.circ(26.5, 31, 5.4, K.white, cDark, 0.5); c.circ(33.5, 31, 5, K.white, cDark, 0.5); c.circ(30, 27.4, 6, K.white, cDark, 0.5); c.circ(30, 31.2, 5.4, K.white); } for (i = 0; i < 4; i++){ c.part("s" + i); if (i % 2) c.star(30, 30, 4.8, K.gold, cDark, 0.5); else flake(c, 5.4); } c.save("fx_poof"); }
mHero(); mEnemy1(); mEnemy2(); mEnemy3(); mEnemy4(); mKing("enemy5", false); mKing("enemy6", true); mSlash(); mHit(); mPoof();
"OK " + made.length + "点 " + made.join(",") + (missing.length ? " ／ 足りないフォント: " + missing.join(",") : "");

// ============================================================
// 「もじうちクエスト」のイラスト・図解を Illustrator で描くスクリプト
//   図版/*.ai（元データ）・図版/svg/*.svg（HTML のゲーム用）・図版/png/*.png（XD・確認用）
//   キャラクター：hero, enemy1〜5 ／ 手：hand_l, hand_r ／ アイコン：icon_* ／ 図解：zu_home, zu1〜5 ／ ロゴ：logo
//   文字は Adobe Fonts（デザイン設定.json）で組み、アウトライン化して置きます。
// ============================================================
#target illustrator
var ROOT = File($.fileName).parent.fsName;
function readJSON(p){ var f = File(p); f.encoding = "UTF-8"; f.open("r"); var s = f.read(); f.close(); return eval("(" + s + ")"); }
var TK = readJSON(ROOT + "/デザイン設定.json");
var OUT = ROOT + "/図版", PNG = OUT + "/png", SVG = OUT + "/svg";
if (!Folder(OUT).exists) Folder(OUT).create(); if (!Folder(PNG).exists) Folder(PNG).create(); if (!Folder(SVG).exists) Folder(SVG).create();
app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS;
function mm(v){ return v * 72 / 25.4; }
function rgb(h){ var c = new RGBColor(); c.red = parseInt(h.substr(1,2),16); c.green = parseInt(h.substr(3,2),16); c.blue = parseInt(h.substr(5,2),16); return c; }
var K = {}; for (var k in TK.color) K[k] = TK.color[k].hex;
var cSkin = "#ffd9b3", cPink = "#ff9aa8", cSilver = "#d5dbe6", cSteel = "#8fa0bd", cGoldD = "#d6951a", cBrown = "#8a5a33", cDark = "#141a33", cLeaf = "#5fb04a", cBun = "#e0a050";
var FT = {}, missing = [];
for (var k in TK.font){ try { FT[k] = app.textFonts.getByName(TK.font[k].ps); } catch(e){ FT[k] = null; missing.push(TK.font[k].ps); } }
var made = [];
function eachPath(it, fn){
  if (it.typename == "PathItem") fn(it);
  else if (it.typename == "CompoundPathItem"){ for (var i = 0; i < it.pathItems.length; i++) fn(it.pathItems[i]); }
  else if (it.typename == "GroupItem"){ for (var j = 0; j < it.pageItems.length; j++) eachPath(it.pageItems[j], fn); }
}

// mm 単位・左上原点（y は下向き）で描くキャンバス
function Canvas(wmm, hmm){
  var W = mm(wmm), H = mm(hmm);
  var d = app.documents.add(DocumentColorSpace.RGB, W, H);
  d.rulerOrigin = [0,0]; d.artboards[0].artboardRect = [0, H, W, 0];
  var L = d.layers[0];
  function X(x){ return mm(x); } function Y(y){ return H - mm(y); }
  function paint(p, fill, stroke, sw, o){
    o = o || {};
    if (fill){ p.filled = true; p.fillColor = rgb(fill); } else p.filled = false;
    if (stroke){ p.stroked = true; p.strokeColor = rgb(stroke); p.strokeWidth = mm(sw || 0.5); p.strokeCap = StrokeCap.ROUNDENDCAP; p.strokeJoin = StrokeJoin.ROUNDENDJOIN; } else p.stroked = false;
    if (o.dash) p.strokeDashes = o.dash;
    if (o.op != null) p.opacity = o.op;
    return p;
  }
  this.doc = d; this.w = wmm; this.h = hmm;
  // SVG の大きさをアートボードにそろえるための、見えない四角
  var bg = L.pathItems.rectangle(H, 0, W, H); bg.filled = true; bg.fillColor = rgb("#ffffff"); bg.stroked = false; bg.opacity = 0;
  this.rect = function(x,y,w,h,fill,r,stroke,sw,o){ var p = r ? L.pathItems.roundedRectangle(Y(y), X(x), mm(w), mm(h), mm(r), mm(r)) : L.pathItems.rectangle(Y(y), X(x), mm(w), mm(h)); return paint(p, fill, stroke, sw, o); };
  this.circ = function(cx,cy,r,fill,stroke,sw,o){ return paint(L.pathItems.ellipse(Y(cy-r), X(cx-r), mm(2*r), mm(2*r)), fill, stroke, sw, o); };
  this.ell = function(cx,cy,rx,ry,fill,stroke,sw,o){ return paint(L.pathItems.ellipse(Y(cy-ry), X(cx-rx), mm(2*rx), mm(2*ry)), fill, stroke, sw, o); };
  this.poly = function(pts, fill, stroke, sw, open, o){
    var p = L.pathItems.add(), a = [];
    for (var i = 0; i < pts.length; i++) a.push([X(pts[i][0]), Y(pts[i][1])]);
    p.setEntirePath(a); p.closed = !open; return paint(p, fill, stroke, sw, o);
  };
  this.line = function(pts, stroke, sw, o){ return this.poly(pts, null, stroke, sw, true, o); };
  // 弧（0度=右・時計回り）
  this.arc = function(cx, cy, r, a0, a1, stroke, sw, ry){
    var pts = [], n = 14; ry = ry || r;
    for (var i = 0; i <= n; i++){ var a = (a0 + (a1-a0)*i/n) * Math.PI/180; pts.push([cx + r*Math.cos(a), cy + ry*Math.sin(a)]); }
    return this.line(pts, stroke, sw);
  };
  this.fan = function(cx, cy, r, a0, a1, fill, stroke, sw, ry){
    var pts = [], n = 20; ry = ry || r;
    for (var i = 0; i <= n; i++){ var a = (a0 + (a1-a0)*i/n) * Math.PI/180; pts.push([cx + r*Math.cos(a), cy + ry*Math.sin(a)]); }
    return this.poly(pts, fill, stroke, sw);
  };
  this.star = function(cx, cy, r, fill, stroke, sw){
    var pts = []; for (var i = 0; i < 10; i++){ var a = (-90 + i*36) * Math.PI/180, q = (i % 2 == 0) ? r : r*0.46; pts.push([cx + q*Math.cos(a), cy + q*Math.sin(a)]); }
    return this.poly(pts, fill, stroke, sw);
  };
  this.heart = function(cx, cy, s, fill, stroke, sw){
    var pts = []; for (var i = 0; i < 40; i++){ var t = i/40*Math.PI*2; pts.push([cx + s*16*Math.pow(Math.sin(t),3)/16, cy - s*(13*Math.cos(t) - 5*Math.cos(2*t) - 2*Math.cos(3*t) - Math.cos(4*t))/16]); }
    return this.poly(pts, fill, stroke, sw);
  };
  // 文字：align "L"/"C"/"R"、y は文字の上端。アウトライン化して置く。edge を指定すると ふちどり つき
  this.text = function(s, x, y, size, f, color, align, lead, edge, edgeW){
    var t = L.textFrames.add(); t.contents = s.replace(/\n/g, "\r");
    var a = t.textRange.characterAttributes; if (f) a.textFont = f; a.size = size; a.fillColor = rgb(color);
    a.autoLeading = false; a.leading = lead || size * 1.35;
    var j = Justification.LEFT; if (align == "C") j = Justification.CENTER; if (align == "R") j = Justification.RIGHT;
    t.textRange.paragraphAttributes.justification = j;
    // 数字用の書体（Montserrat）には 日本語が ないので、「円」などは UD丸ゴ B にする
    if ((f == FT.numX || f == FT.num) && FT.bodyB){ for (var ci = 0; ci < s.length; ci++){ if (s.charCodeAt(ci) > 255){ var ca = t.textRange.characters[ci].characterAttributes; ca.textFont = FT.bodyB; ca.size = size * 0.82; } } }
    var o = t.createOutline(), b = o.geometricBounds, w = b[2] - b[0];
    var left = X(x); if (align == "C") left = X(x) - w/2; if (align == "R") left = X(x) - w;
    o.position = [left, Y(y)];
    if (edge){
      var back = o.duplicate(); back.move(o, ElementPlacement.PLACEAFTER);
      eachPath(back, function(p){ p.filled = true; p.fillColor = rgb(edge); p.stroked = true; p.strokeColor = rgb(edge); p.strokeWidth = mm(edgeW || 1); p.strokeJoin = StrokeJoin.ROUNDENDJOIN; });
    }
    return o;
  };
  // 文字の 上下の まんなかを cy に そろえて 置く
  this.textM = function(s, x, cy, size, f, color, align){ var o = this.text(s, x, cy, size, f, color, align), b = o.geometricBounds; o.position = [b[0], Y(cy) + (b[1] - b[3])/2]; return o; };
  this.eye = function(x, y, r, look, lid){   // 白目＋黒目＋光。look=黒目のずれ [dx,dy]、lid=まぶた（怒り目）
    look = look || [0,0];
    this.circ(x, y, r, K.white, cDark, 0.35);
    this.circ(x + look[0], y + look[1], r*0.52, cDark);
    this.circ(x + look[0] - r*0.18, y + look[1] - r*0.2, r*0.18, K.white);
    if (lid) this.poly([[x - r*1.25*lid, y - r*1.25], [x + r*1.25*lid, y - r*0.35], [x + r*1.25*lid, y - r*1.3]], lid > 0 ? arguments[5] : arguments[5]);
  };
  this.save = function(name, scale){
    var so = new IllustratorSaveOptions(); so.pdfCompatible = true; so.embedICCProfile = false; so.compatibility = Compatibility.ILLUSTRATOR24;
    d.saveAs(File(OUT + "/" + name + ".ai"), so);
    var o = new ExportOptionsPNG24(); o.artBoardClipping = true; o.horizontalScale = scale || 400; o.verticalScale = scale || 400; o.transparency = true;
    d.exportFile(File(PNG + "/" + name + ".png"), ExportType.PNG24, o);
    var sv = new ExportOptionsSVG(); sv.embedRasterImages = true; sv.fontType = SVGFontType.OUTLINEFONT; sv.coordinatePrecision = 2;
    sv.cssProperties = SVGCSSPropertyLocation.PRESENTATIONATTRIBUTES; sv.documentEncoding = SVGDocumentEncoding.UTF8;
    d.exportFile(File(SVG + "/" + name + ".svg"), ExportType.SVG, sv);
    d.close(SaveOptions.DONOTSAVECHANGES); made.push(name);
  };
}
function shadow(c, cx, y, rx){ c.ell(cx, y, rx, rx*0.16, cDark, null, 0, {op: 22}); }

// ============ 1. キャラクター（60mm 角） ============
function drawHero(){
  var c = new Canvas(60, 60); shadow(c, 29, 55, 15);
  c.poly([[19,30],[41,30],[46,50],[14,50]], K.red, cDark, 0.5);                       // マント
  c.rect(21, 48, 7, 6.5, cBrown, 1.5, cDark, 0.5); c.rect(31, 48, 7, 6.5, cBrown, 1.5, cDark, 0.5);   // くつ
  c.rect(20, 31, 19, 18.5, K.blue, 4, cDark, 0.5);                                      // 服
  c.rect(20, 42, 19, 3, K.gold, 0, cDark, 0.4); c.rect(27.5, 41.4, 4.2, 4.2, K.cream, 0.8, cDark, 0.4);
  // 剣（右手）
  c.poly([[47,5],[50.2,9],[46.6,29],[42.6,28.2]], cSilver, cDark, 0.5); c.line([[47.6,8],[44.8,27.5]], K.white, 0.5);
  c.rect(39.6, 27.4, 10.5, 2.6, K.gold, 1, cDark, 0.45).rotate(-10); c.rect(43, 29.6, 2.8, 5.5, cBrown, 0.8, cDark, 0.45).rotate(-10);
  c.circ(43.6, 33.2, 3.6, cSkin, cDark, 0.5);
  // 盾（左手）
  c.poly([[5,29],[19,29],[19,39],[12,46.5],[5,39]], K.navy, cDark, 0.55); c.poly([[7,31],[17,31],[17,38.3],[12,43.8],[7,38.3]], K.blue);
  c.star(12, 36.2, 3.6, K.gold);
  // 顔とかぶと
  c.circ(29.5, 20, 12, cSkin, cDark, 0.55);
  c.fan(29.5, 19.5, 12.6, 180, 360, cSteel, cDark, 0.55, 12.6); c.rect(16.4, 17.6, 26.2, 3.4, K.gold, 1.2, cDark, 0.45);
  c.poly([[27,7.6],[29.5,1.6],[32,7.6]], K.red, cDark, 0.45);
  c.circ(24.4, 24.6, 1.5, cDark); c.circ(34.6, 24.6, 1.5, cDark); c.circ(24, 24.1, 0.5, K.white); c.circ(34.2, 24.1, 0.5, K.white);
  c.ell(21.4, 27.6, 2, 1.2, cPink, null, 0, {op: 70}); c.ell(37.6, 27.6, 2, 1.2, cPink, null, 0, {op: 70});
  c.arc(29.5, 26.6, 3, 20, 160, cDark, 0.55, 2.4);
  c.save("hero");
}

// ============ 敵キャラクター ============
function face(c, x, y, r, gap, angry, col){
  c.eye(x - gap, y, r, [r*0.15, r*0.1]); c.eye(x + gap, y, r, [-r*0.15, r*0.1]);
  if (angry){ c.line([[x - gap - r*1.2, y - r*1.7],[x - gap + r*1.0, y - r*1.05]], col || cDark, 0.9); c.line([[x + gap + r*1.2, y - r*1.7],[x + gap - r*1.0, y - r*1.05]], col || cDark, 0.9); }
}
function drawEnemy1(){   // モジムシ（体に 文字が ある いもむし）
  var c = new Canvas(60, 60); shadow(c, 32, 54.5, 24);
  var g1 = "#8fd06a", g2 = "#63b04a", i, seg = [[52, 43, 7], [42.5, 45, 8.2], [32, 44.5, 9]], ch = ["う", "い", "あ"];
  for (i = 0; i < 3; i++){ c.ell(seg[i][0] - 2, seg[i][1] + seg[i][2] - 0.4, 2.4, 1.6, g2, cDark, 0.45); c.ell(seg[i][0] + 3, seg[i][1] + seg[i][2] - 0.4, 2.4, 1.6, g2, cDark, 0.45);
    c.circ(seg[i][0], seg[i][1], seg[i][2], (i % 2) ? g1 : g2, cDark, 0.55); c.textM(ch[i], seg[i][0], seg[i][1], seg[i][2]*2.6, FT.bodyB, K.white, "C"); }
  c.line([[13,19],[9,8]], cDark, 0.7); c.line([[22,18],[25,7]], cDark, 0.7); c.circ(9, 7, 2.6, K.gold, cDark, 0.45); c.circ(25, 6, 2.6, K.gold, cDark, 0.45);
  c.circ(18, 31, 13.5, g1, cDark, 0.6); c.ell(12, 24, 3, 4.4, K.white, null, 0, {op: 45});
  face(c, 17, 29.5, 3.8, 6, true, cDark); c.arc(17, 36.5, 4, 15, 165, cDark, 0.7, 2.6);
  c.ell(8.6, 34.5, 2.2, 1.3, cPink, null, 0, {op: 70}); c.ell(26.4, 34.5, 2.2, 1.3, cPink, null, 0, {op: 70});
  c.save("enemy1");
}
function drawEnemy2(){   // テンテンガエル（てんてんを しょった かえる）
  var c = new Canvas(60, 60); shadow(c, 30, 55, 23);
  var f1 = "#5fb873", f2 = "#3d8f56";
  c.ell(11, 48, 9, 5, f2, cDark, 0.55); c.ell(49, 48, 9, 5, f2, cDark, 0.55);
  c.ell(30, 38, 21, 15.5, f1, cDark, 0.6); c.ell(30, 43, 13, 9, K.cream, cDark, 0.45);
  c.circ(19, 21, 8, f1, cDark, 0.6); c.circ(41, 21, 8, f1, cDark, 0.6);
  c.eye(19, 21, 5, [0.8, 0.6]); c.eye(41, 21, 5, [-0.8, 0.6]);
  c.line([[12.5,14.5],[21,17]], cDark, 0.9); c.line([[47.5,14.5],[39,17]], cDark, 0.9);
  c.arc(30, 30, 11, 12, 168, cDark, 0.75, 4.5);
  c.textM("が", 30, 43.5, 20, FT.bodyB, f2, "C");
  c.ell(15, 53, 6, 2.6, f2, cDark, 0.5); c.ell(45, 53, 6, 2.6, f2, cDark, 0.5);
  c.rect(49, 3, 3.2, 9, K.gold, 1.6, cDark, 0.5).rotate(28); c.rect(54.2, 5, 3.2, 9, K.gold, 1.6, cDark, 0.5).rotate(28);
  c.save("enemy2");
}
function shroom(c, x, y, s, cap, mark){   // きのこ 1本（x=まんなか、y=かさの 下、s=大きさ）
  c.rect(x - 5.5*s, y - 1, 11*s, 13*s, K.cream, 3*s, cDark, 0.55);
  c.fan(x, y, 12*s, 180, 360, cap, cDark, 0.6, 11*s);
  c.circ(x - 6*s, y - 4.6*s, 1.9*s, K.white, null, 0, {op: 85}); c.circ(x + 6.4*s, y - 3.6*s, 1.5*s, K.white, null, 0, {op: 85});
  if (mark) c.textM(mark, x, y - 5*s, 20*s, FT.bodyB, K.white, "C");
}
function drawEnemy3(){   // チビキノコ（小さい 文字の きのこ）
  var c = new Canvas(60, 60); shadow(c, 30, 55.5, 24);
  shroom(c, 10.5, 42, 0.62, K.purple, "っ"); shroom(c, 50, 43, 0.58, K.blue, "ょ");
  c.circ(8.4, 46.6, 0.9, cDark); c.circ(12.6, 46.6, 0.9, cDark); c.circ(48, 47.4, 0.9, cDark); c.circ(52, 47.4, 0.9, cDark);
  c.rect(19.5, 30, 21, 24.5, K.cream, 6, cDark, 0.6);
  c.fan(30, 31, 22, 180, 360, K.red, cDark, 0.65, 21);
  c.circ(18, 22, 3.4, K.white, null, 0, {op: 88}); c.circ(41, 19, 2.6, K.white, null, 0, {op: 88}); c.circ(44.5, 26.5, 1.8, K.white, null, 0, {op: 88});
  c.textM("ゃ", 29.5, 20.5, 30, FT.bodyB, K.white, "C");
  face(c, 30, 38.5, 3.4, 5.2, true, cDark); c.arc(30, 44.6, 3.4, 15, 165, cDark, 0.7, 2.2);
  c.ell(22.6, 42.6, 1.9, 1.1, cPink, null, 0, {op: 70}); c.ell(37.4, 42.6, 1.9, 1.1, cPink, null, 0, {op: 70});
  c.save("enemy3");
}
function drawEnemy4(){   // ブンブック（文が つまった 本の まもの）
  var c = new Canvas(60, 60); shadow(c, 30, 55.5, 20);
  var bk = "#7b4fb3", bd = "#553480";
  c.poly([[8,22],[2,14],[5,27],[1,31],[8,33]], bd, cDark, 0.5); c.poly([[52,22],[58,14],[55,27],[59,31],[52,33]], bd, cDark, 0.5);
  c.rect(11, 9, 40, 44, K.cream, 2, cDark, 0.55); c.line([[13,50.4],[49,50.4]], K.line, 0.35); c.line([[13,48.6],[49,48.6]], K.line, 0.35);
  c.rect(8, 6, 40, 44, bk, 3, cDark, 0.6); c.rect(8, 6, 6, 44, bd, 3); c.rect(11, 6, 3, 44, bd, 0); c.rect(8, 6, 40, 44, null, 3, cDark, 0.6);
  c.rect(17, 9.5, 28, 2.4, K.gold, 1.2); c.rect(17, 44.5, 28, 2.4, K.gold, 1.2);
  face(c, 31, 20.5, 4.2, 6.6, true, K.white);
  c.rect(19, 28.5, 24, 12, cDark, 3); c.poly([[20.5,29],[23.5,33.6],[26.5,29]], K.white); c.poly([[27.5,29],[30.5,33.6],[33.5,29]], K.white); c.poly([[34.5,29],[37.5,33.6],[40.5,29]], K.white);
  c.poly([[24,40.2],[27,36],[30,40.2]], K.white); c.poly([[31,40.2],[34,36],[37,40.2]], K.white);
  c.poly([[36,50],[42,50],[42,58],[39,55.4],[36,58]], K.red, cDark, 0.5);
  c.circ(52.5, 44, 5.6, K.gold, cDark, 0.5); c.textM("。", 52.6, 43.6, 17, FT.bodyB, K.ink, "C");
  c.circ(4.6, 44.6, 4.4, K.gold, cDark, 0.5); c.textM("、", 4.8, 44, 14, FT.bodyB, K.ink, "C");
  c.save("enemy4");
}
function keycap(c, x, y, s, label, fill, size){ c.rect(x, y + s*0.12, s, s, cDark, s*0.2); c.rect(x, y, s, s, fill || K.cream, s*0.2, cDark, 0.45); if (label) c.textM(label, x + s/2, y + s/2, size || s*2, FT.numX, K.ink, "C"); }
function drawEnemy5(){   // 魔王キーボー（キーボードの 魔王）
  var c = new Canvas(60, 60); shadow(c, 29, 56, 22);
  var sk = "#8f9bd9";
  c.poly([[10,28],[48,28],[56,55],[2,55]], "#2a2f5c", cDark, 0.6);
  c.poly([[17,28],[41,28],[44,55],[14,55]], K.navy, cDark, 0.5);
  c.poly([[10,28],[17,28],[13,40],[5,37]], K.red, cDark, 0.5); c.poly([[48,28],[41,28],[45,40],[53,37]], K.red, cDark, 0.5);
  keycap(c, 18.4, 32.5, 6.4, "A", K.cream, 12); keycap(c, 26, 32.5, 6.4, "S", K.cream, 12); keycap(c, 33.6, 32.5, 6.4, "D", K.cream, 12);
  keycap(c, 18.4, 41, 6.4, "J", K.gold, 12); keycap(c, 26, 41, 6.4, "K", K.gold, 12); keycap(c, 33.6, 41, 6.4, "L", K.gold, 12);
  c.poly([[14,12],[9,1],[20,8]], K.cream, cDark, 0.5); c.poly([[44,12],[49,1],[38,8]], K.cream, cDark, 0.5);
  c.circ(29, 19, 12.5, sk, cDark, 0.6);
  c.poly([[18,9],[20,1.5],[24.5,6.5],[29,0.5],[33.5,6.5],[38,1.5],[40,9]], K.gold, cDark, 0.5); c.circ(29, 6.4, 1.5, K.red, cDark, 0.3);
  face(c, 29, 18.5, 3.6, 5.6, true, cDark);
  c.fan(29, 24.5, 5, 0, 180, cDark, null, 0, 4); c.poly([[25.4,24.6],[26.6,27],[27.8,24.6]], K.white); c.poly([[30.2,24.6],[31.4,27],[32.6,24.6]], K.white);
  c.rect(52.4, 18, 2, 36, cBrown, 1, cDark, 0.45); keycap(c, 47.4, 5, 12, "Aa", K.sheet, 15);
  c.circ(51.5, 34, 3.4, sk, cDark, 0.5);
  c.save("enemy5");
}

// ============ 2. 手（60mm 角。指先の 色は キーボードの 色と 同じ） ============
// 指の 位置 [まんなかx, 上y]：小ゆび・くすりゆび・中ゆび・人さしゆび（左手。右手は 左右を ひっくり返す）
var FING = [[9, 20], [19.5, 11], [30, 7], [40.5, 12]];
function drawHand(right){
  var c = new Canvas(60, 60), cols = [K.f1, K.f2, K.f3, right ? K.f5 : K.f4], i;
  function fx(x){ return right ? 60 - x : x; }
  function rr(x, y, w, h, fill, r, st, sw){ return c.rect(right ? 60 - x - w : x, y, w, h, fill, r, st, sw); }
  rr(46, 30, 9.5, 19, cSkin, 4.7, cDark, 0.55).rotate(right ? 24 : -24);                 // おやゆび
  for (i = 0; i < 4; i++){ rr(FING[i][0] - 4.4, FING[i][1], 8.8, 44 - FING[i][1], cSkin, 4.4, cDark, 0.55); }
  rr(4.6, 33, 40.4, 23, cSkin, 8, cDark, 0.55); rr(5.4, 33.5, 38.8, 8, cSkin, 0);
  for (i = 0; i < 4; i++){ rr(FING[i][0] - 4.4, FING[i][1], 8.8, 10.5, cols[i], 4.4, cDark, 0.55); c.ell(fx(FING[i][0] - 1.6), FING[i][1] + 3.4, 1.1, 2, K.white, null, 0, {op: 55}); }
  c.textM(right ? "右手" : "左手", fx(24.8), 47, 17, FT.bodyB, cBrown, "C");
  c.save(right ? "hand_r" : "hand_l");
}

// ============ 3. アイコン（20mm 角） ============
var ICON = {
  heart: function(c){ c.heart(10, 9.6, 8.2, K.red, cDark, 0.6); c.ell(6.6, 7, 1.6, 2.2, K.white, null, 0, {op: 60}).rotate(30); },
  heart_off: function(c){ c.heart(10, 9.6, 8.2, "#d9dbe6", K.gray, 0.6); },
  star: function(c){ c.star(10, 10.6, 9, K.gold, cGoldD, 0.6); },
  star_off: function(c){ c.star(10, 10.6, 9, "#e3e5ee", K.gray, 0.6); },
  sword: function(c){ c.poly([[15.6,2],[18,4.4],[8.6,13.8],[6.2,11.4]], cSilver, cDark, 0.5); c.poly([[3.6,11],[9,16.4],[7.6,17.8],[2.2,12.4]], K.gold, cDark, 0.45); c.poly([[5.4,13.4],[6.6,14.6],[3.4,17.8],[2.2,16.6]], cBrown, cDark, 0.45); },
  hint: function(c){ c.circ(10, 8.2, 6, K.gold, cDark, 0.55); c.rect(7.4, 13.2, 5.2, 3.6, cSilver, 0.8, cDark, 0.5); c.line([[8.4,10.6],[10,7.6],[11.6,10.6]], cDark, 0.45);
    c.line([[10,0.4],[10,1.4]], K.gold, 0.6); c.line([[2.2,8],[3.2,8]], K.gold, 0.6); c.line([[16.8,8],[17.8,8]], K.gold, 0.6); c.line([[4.2,2.6],[5,3.4]], K.gold, 0.6); c.line([[15.8,2.6],[15,3.4]], K.gold, 0.6); },
  sound: function(c){ c.poly([[3,7.5],[7,7.5],[11.5,3.5],[11.5,16.5],[7,12.5],[3,12.5]], K.navy, cDark, 0.5); c.arc(11.5, 10, 3, -50, 50, K.navy, 0.8); c.arc(11.5, 10, 5.6, -50, 50, K.navy, 0.8); },
  lock: function(c){ c.arc(10, 8.6, 4, 180, 360, K.gray, 1.4); c.rect(4.5, 8.6, 11, 9, K.gray, 1.5, cDark, 0.5); c.circ(10, 12.4, 1.3, cDark); c.rect(9.5, 12.6, 1, 2.6, cDark, 0); },
  key: function(c){ keycap(c, 2.5, 1.5, 15, "A", K.cream, 30); },
  gear: function(c){ var i; for (i = 0; i < 8; i++){ var a = i*Math.PI/4; c.circ(10 + 7.2*Math.cos(a), 10 + 7.2*Math.sin(a), 2.2, K.navy); } c.circ(10, 10, 6.6, K.navy); c.circ(10, 10, 2.8, K.white); }
};

// ============ 4. 図解（160×90mm） ============
function zuBase(title, no){
  var c = new Canvas(160, 90);
  c.rect(1, 1, 158, 88, K.cream, 5, K.line, 0.6);
  c.rect(1, 1, 158, 15, K.navy, 5); c.rect(1, 9, 158, 7, K.navy, 0);
  c.circ(11, 8.5, 5, K.gold); c.textM(String(no), 11, 8.5, no.length > 1 ? 11 : 17, FT.numX, K.navy, "C");
  c.textM(title, 20, 8.5, 17, FT.bodyB, K.white, "L");
  return c;
}
function arrow(c, x0, y, x1, color){ c.line([[x0,y],[x1 - 2,y]], color, 1.3); c.poly([[x1 - 4, y - 2.6],[x1, y],[x1 - 4, y + 2.6]], color); }
function chip(c, x, y, w, h, color, s, size, f){ c.rect(x, y, w, h, color, 2.5); c.textM(s, x + w/2, y + h/2, size, f || FT.bodyB, K.white, "C"); }
// かな と ローマ字の カード
function kcard(c, x, y, w, h, kana, roma, col, ks, rs){ c.rect(x, y, w, h, K.white, 2.5, col || K.line, 0.6); c.textM(kana, x + w/2, y + h*0.34, ks || 15, FT.bodyB, K.ink, "C"); c.textM(roma, x + w/2, y + h*0.76, rs || 12, FT.numX, col || K.navy, "C"); }
function fcol(ch){ var m = { f1: "qaz1p0;/-", f2: "wsx2ol9.", f3: "edc3ik8,", f4: "rfvtgb45", f5: "yhnujm67" }; for (var k in m) if (m[k].indexOf(ch) >= 0) return K[k]; return K.cell; }
function kbd(c, x, y, s, gap, rows, offs, home){
  for (var r = 0; r < rows.length; r++) for (var i = 0; i < rows[r].length; i++){ var ch = rows[r].charAt(i), kx = x + offs[r] + i*(s + gap), ky = y + r*(s + gap), hm = home && "asdfjkl;".indexOf(ch) >= 0;
    c.rect(kx, ky + s*0.1, s, s, cDark, s*0.18); c.rect(kx, ky, s, s, fcol(ch), s*0.18, cDark, hm ? 0.8 : 0.4);
    c.textM(ch.toUpperCase(), kx + s/2, ky + s*0.46, s*1.55, FT.numX, K.ink, "C");
    if (home && (ch == "f" || ch == "j")) c.rect(kx + s*0.3, ky + s*0.8, s*0.4, s*0.09, cDark, s*0.04); }
}
function drawZuHome(){
  var c = zuBase("指を おく 場所「ホームポジション」", "!");
  kbd(c, 16, 21, 10.4, 1.7, ["qwertyuiop", "asdfghjkl;", "zxcvbnm,./"], [0, 3.4, 9.4], true);
  c.rect(17.8, 31.9, 50.4, 13.6, null, 3, K.red, 0.9, {dash: [3, 2.4]}); c.rect(90.4, 31.9, 50.4, 13.6, null, 3, K.red, 0.9, {dash: [3, 2.4]});
  c.textM("左手", 9.5, 38.5, 10, FT.bodyB, K.red, "C"); c.textM("右手", 149.5, 38.5, 10, FT.bodyB, K.red, "C");
  var lg = [[K.f1, "小ゆび"], [K.f2, "くすりゆび"], [K.f3, "中ゆび"], [K.f4, "左の 人さしゆび"], [K.f5, "右の 人さしゆび"]], x = 9, i, w = [22, 28, 22, 36, 36];
  for (i = 0; i < 5; i++){ c.rect(x, 62, 6, 6, lg[i][0], 1.4, cDark, 0.4); c.textM(lg[i][1], x + 7.6, 65, 8.6, FT.bodyB, K.ink, "L"); x += w[i] + 1.6; }
  c.rect(8, 72, 144, 13, K.white, 3, K.line, 0.5);
  c.textM("人さしゆびを Fと Jに おく。打ったら もとの 場所に もどす。", 80, 78.5, 10.5, FT.bodyB, K.navy, "C");
  c.save("zu_home", 300);
}
function drawZu1(){
  var c = zuBase("ローマ字は「子音 ＋ 母音」", 1);
  c.rect(8, 20, 68, 30, K.white, 3, K.line, 0.5);
  c.textM("か", 20, 35, 34, FT.bodyB, K.ink, "C"); c.textM("=", 34, 35, 22, FT.numX, K.gray, "C");
  keycap(c, 40, 28.5, 12, "K", K.f3, 24); c.textM("+", 57.5, 35, 20, FT.numX, K.gray, "C"); keycap(c, 61.5, 28.5, 12, "A", K.f1, 24);
  var v = ["あ a", "い i", "う u", "え e", "お o"], i;
  c.textM("母音（ぼいん）", 116, 23.5, 9.5, FT.bodyB, K.red, "C");
  for (i = 0; i < 5; i++) kcard(c, 82 + i*14, 28, 12.6, 22, v[i].charAt(0), v[i].charAt(2), K.red, 15, 15);
  c.textM("子音（しいん）＝ 行の はじめの 文字", 80, 56.5, 9.5, FT.bodyB, K.blue, "C");
  var k = ["か k", "さ s", "た t", "な n", "は h", "ま m", "や y", "ら r", "わ w"];
  for (i = 0; i < 9; i++) kcard(c, 8.5 + i*16, 61, 14.6, 16, k[i].charAt(0) + "行", k[i].charAt(2), K.blue, 9.5, 14);
  c.textM("し = shi / si、ち = chi / ti、つ = tsu / tu、ふ = fu / hu は どちらでも よい", 80, 82.6, 7.6, FT.bodyB, K.navy, "C");
  c.save("zu1", 300);
}
function drawZu2(){
  var c = zuBase("にごる音と「ん」", 2);
  var a = [["か", "が", "k", "g"], ["さ", "ざ", "s", "z"], ["た", "だ", "t", "d"], ["は", "ば", "h", "b"], ["は", "ぱ", "h", "p"]], i;
  c.textM("てんてん・まるが つくと、子音が かわる", 52, 22.5, 9.5, FT.bodyB, K.navy, "C");
  for (i = 0; i < 5; i++){ var y = 27.5 + i*11.6;
    c.rect(8, y, 88, 10, K.white, 2.5, K.line, 0.5);
    c.textM(a[i][0], 16, y + 5, 14, FT.bodyB, K.gray, "C"); c.textM(a[i][2] + "a", 27, y + 5, 13, FT.numX, K.gray, "C"); arrow(c, 36, y + 5, 46, K.navy);
    c.textM(a[i][1], 55, y + 5, 16, FT.bodyB, K.ink, "C"); c.textM(a[i][3] + "a", 68, y + 5, 15, FT.numX, K.red, "C");
    c.textM(a[i][1] + "行は " + a[i][3], 91, y + 5, 7.4, FT.bodyB, K.navy, "R"); }
  c.rect(102, 20, 50, 65.5, K.white, 3, K.red, 0.8);
  c.textM("ん", 115, 31.5, 26, FT.bodyB, K.ink, "C"); c.textM("=", 126, 31.5, 16, FT.numX, K.gray, "C"); c.textM("nn", 138, 31.5, 24, FT.numX, K.red, "C");
  c.textM("N を 2回 打つ", 127, 42.5, 9, FT.bodyB, K.red, "C");
  c.line([[106,48],[148,48]], K.line, 0.4);
  c.textM("ほん", 106, 54.5, 11, FT.bodyB, K.ink, "L"); c.textM("honn", 148, 54.5, 13, FT.numX, K.sheet, "R");
  c.textM("でんわ", 106, 64.5, 11, FT.bodyB, K.ink, "L"); c.textM("dennwa", 148, 64.5, 13, FT.numX, K.sheet, "R");
  c.textM("りんご", 106, 74.5, 11, FT.bodyB, K.ink, "L"); c.textM("rinngo", 148, 74.5, 13, FT.numX, K.sheet, "R");
  c.save("zu2", 300);
}
function drawZu3(){
  var c = zuBase("小さい「っ」「ゃ・ゅ・ょ」と「ー」", 3);
  function panel(x, w, col, ttl){ c.rect(x, 20, w, 65.5, K.white, 3, col, 0.8); chip(c, x + 3, 23, w - 6, 9, col, ttl, 8.4); }
  panel(8, 46, K.red, "「っ」は 子音を 2回");
  c.textM("きって", 31, 41, 19, FT.bodyB, K.ink, "C");
  c.textM("ki", 20.5, 54, 19, FT.numX, K.gray, "C"); c.rect(25.2, 48, 12.4, 12, "#ffe9a6", 2, K.red, 0.6); c.textM("tt", 31.4, 54, 19, FT.numX, K.red, "C"); c.textM("e", 41.2, 54, 19, FT.numX, K.gray, "C");
  c.textM("がっこう", 12, 67.5, 9.5, FT.bodyB, K.ink, "L"); c.textM("gakkou", 50, 67.5, 11, FT.numX, K.sheet, "R");
  c.textM("ざっし", 12, 77.5, 9.5, FT.bodyB, K.ink, "L"); c.textM("zasshi", 50, 77.5, 11, FT.numX, K.sheet, "R");
  panel(57, 46, K.blue, "ゃ・ゅ・ょ は y を 入れる");
  var p = [["きゃ", "kya"], ["しゃ", "sha"], ["ちゃ", "cha"], ["じゃ", "ja"]], i;
  for (i = 0; i < 4; i++) kcard(c, 60 + (i % 2)*20.4, 35 + Math.floor(i/2)*17.5, 19.6, 16, p[i][0], p[i][1], K.blue, 12, 12);
  c.textM("しゃ = sya、ちゃ = tya、", 80, 73.6, 7.4, FT.bodyB, K.navy, "C"); c.textM("じゃ = zya でも よい", 80, 80.2, 7.4, FT.bodyB, K.navy, "C");
  panel(106, 46, K.sheet, "「ー」は − の キー");
  c.textM("ケーキ", 129, 41, 19, FT.bodyB, K.ink, "C");
  c.textM("ke", 117, 54, 19, FT.numX, K.gray, "C"); c.rect(123.4, 48, 9, 12, "#ffe9a6", 2, K.red, 0.6); c.textM("-", 127.9, 54, 22, FT.numX, K.red, "C"); c.textM("ki", 138.4, 54, 19, FT.numX, K.gray, "C");
  keycap(c, 112, 67, 12, "-", K.f1, 24); c.textM("数字の 0 の", 139, 70, 7.6, FT.bodyB, K.navy, "C"); c.textM("右どなり", 139, 77, 7.6, FT.bodyB, K.navy, "C");
  c.save("zu3", 300);
}
function drawZu4(){
  var c = zuBase("文は「、」「。」まで 打つ", 4);
  c.rect(8, 20, 144, 31, K.white, 3, K.line, 0.5);
  c.textM("はい、わかりました。", 80, 29.5, 21, FT.bodyB, K.ink, "C");
  c.textM("hai", 34, 42.5, 15, FT.numX, K.gray, "C"); c.rect(41.6, 37, 7.6, 11, "#ffe9a6", 2, K.red, 0.6); c.textM(",", 45.4, 41.4, 19, FT.numX, K.red, "C");
  c.textM("wakarimashita", 88, 42.5, 15, FT.numX, K.gray, "C"); c.rect(125.6, 37, 7.6, 11, "#ffe9a6", 2, K.red, 0.6); c.textM(".", 129.4, 41, 19, FT.numX, K.red, "C");
  c.rect(8, 55, 70, 30.5, K.white, 3, K.red, 0.8);
  keycap(c, 13, 60, 12, ",", K.f3, 26); c.textM("=", 31, 66, 15, FT.numX, K.gray, "C"); c.textM("、", 39, 64.6, 22, FT.bodyB, K.ink, "C");
  keycap(c, 47, 60, 12, ".", K.f2, 26); c.textM("=", 65, 66, 15, FT.numX, K.gray, "C"); c.textM("。", 72, 64.6, 22, FT.bodyB, K.ink, "C");
  c.textM("M の 右に ならんで いる", 43, 79.6, 8.4, FT.bodyB, K.navy, "C");
  c.rect(82, 55, 70, 30.5, K.white, 3, K.blue, 0.8);
  c.textM("書いて ある 文字を 打つ", 117, 60.6, 8.6, FT.bodyB, K.blue, "C");
  var p = [["は", "ha"], ["を", "wo"], ["へ", "he"]], i;
  for (i = 0; i < 3; i++) kcard(c, 86 + i*21.4, 65.5, 19.6, 17, p[i][0], p[i][1], K.blue, 12.5, 12.5);
  c.save("zu4", 300);
}
function drawZu5(){
  var c = zuBase("長い 文を 打つ コツ", 5);
  var s = [["1", "文を 読む", "目で さいごまで\n読んでから 打つ", K.blue], ["2", "まとまりで 打つ", "ことばごとに\n区切って 打つ", K.green], ["3", "たしかめる", "お手本と 同じか\n見くらべる", K.red]], i;
  for (i = 0; i < 3; i++){ var x = 8 + i*49.4;
    c.rect(x, 20, 45.2, 38, K.white, 3, s[i][3], 0.8); c.circ(x + 7.5, 27.5, 4.6, s[i][3]); c.textM(s[i][0], x + 7.5, 27.5, 14, FT.numX, K.white, "C");
    c.textM(s[i][1], x + 14.5, 27.5, 10.2, FT.bodyB, K.ink, "L"); c.text(s[i][2], x + 22.6, 36, 10.4, FT.body, K.ink, "C", 16.5);
    if (i < 2) c.poly([[x + 46, 36],[x + 49, 39],[x + 46, 42]], K.navy); }
  c.rect(8, 62, 144, 23.5, K.white, 3, K.line, 0.5);
  c.textM("漢字に かえる とき", 12, 68, 9, FT.bodyB, K.navy, "L");
  c.textM("きょう", 22, 78, 12, FT.bodyB, K.ink, "C"); arrow(c, 33, 78, 41, K.navy);
  c.rect(43, 72.5, 30, 10.5, K.cell, 2.4, cDark, 0.45); c.textM("スペース", 58, 77.8, 9.4, FT.bodyB, K.ink, "C"); c.textM("へんかん", 58, 68.6, 7.4, FT.bodyB, K.red, "C"); arrow(c, 76, 78, 84, K.navy);
  c.textM("今日", 94, 78, 14, FT.bodyB, K.red, "C"); arrow(c, 103, 78, 111, K.navy);
  c.rect(113, 72.5, 22, 10.5, K.cell, 2.4, cDark, 0.45); c.textM("Enter", 124, 77.8, 12, FT.numX, K.ink, "C"); c.textM("けってい", 124, 68.6, 7.4, FT.bodyB, K.red, "C");
  c.textM("完成", 144, 78, 10, FT.bodyB, K.green, "C");
  c.save("zu5", 300);
}

// ============ 5. ロゴ（150×46mm） ============
function drawLogo(){
  var c = new Canvas(150, 46);
  c.text("もじうちクエスト", 75, 3.5, 54, FT.title, K.gold, "C", 60, cDark, 2.6);
  c.rect(15, 32, 120, 11, K.red, 5.5, cDark, 0.6); c.textM("キーボードで 文を 打って まものを たおせ！", 75, 37.5, 13.4, FT.bodyB, K.white, "C");
  c.star(7, 37.5, 4.6, K.gold, cDark, 0.5); c.star(143, 37.5, 4.6, K.gold, cDark, 0.5);
  c.save("logo", 400);
}

var only = (typeof ONLY != "undefined") ? ONLY : null;
function want(n){ return !only || only == n; }
if (want("hero")) drawHero(); if (want("enemy1")) drawEnemy1(); if (want("enemy2")) drawEnemy2(); if (want("enemy3")) drawEnemy3(); if (want("enemy4")) drawEnemy4(); if (want("enemy5")) drawEnemy5();
if (want("hand_l")) drawHand(false); if (want("hand_r")) drawHand(true);
for (var jk in ICON){ if (!want("icon_" + jk)) continue; var cj = new Canvas(20, 20); ICON[jk](cj); cj.save("icon_" + jk); }
if (want("zu_home")) drawZuHome(); if (want("zu1")) drawZu1(); if (want("zu2")) drawZu2(); if (want("zu3")) drawZu3(); if (want("zu4")) drawZu4(); if (want("zu5")) drawZu5();
if (want("logo")) drawLogo();
"OK " + made.length + "点 " + made.join(",") + (missing.length ? " ／ 足りないフォント: " + missing.join(",") : "");

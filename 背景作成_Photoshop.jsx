// ============================================================
// 「もじうちクエスト」の背景を Photoshop で描くスクリプト
//   背景/bg_title.jpg（タイトル）・bg_map.jpg（ぼうけんの地図）・bg1〜bg5.jpg（たたかいの場面）
//   1 枚目（bg1）だけ レイヤーつきの PSD も 残します。
// ============================================================
#target photoshop
var ROOT = "~/Desktop/code/文章入力RPGドリル";
var OUT = Folder(ROOT + "/背景"); if (!OUT.exists) OUT.create();
var W = 1600, H = 900;
app.preferences.rulerUnits = Units.PIXELS; app.displayDialogs = DialogModes.NO;
var seed = 23; function rnd(){ seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
function col(hex){ var c = new SolidColor(); c.rgb.hexValue = hex.replace("#", ""); return c; }
function mix(h1, h2, t){ var c = new SolidColor(), a = h1.replace("#",""), b = h2.replace("#",""), v = [];
  for (var k = 0; k < 3; k++){ var x = parseInt(a.substr(k*2,2),16), y = parseInt(b.substr(k*2,2),16); v[k] = Math.round(x + (y - x)*t); }
  c.rgb.red = v[0]; c.rgb.green = v[1]; c.rgb.blue = v[2]; return c; }
function layer(doc, name){ var L = doc.artLayers.add(); L.name = name; return L; }
function sel(doc, pts, add){ doc.selection.select(pts, add ? SelectionType.EXTEND : SelectionType.REPLACE, 0, true); }
function box(x, y, w, h){ return [[x,y],[x+w,y],[x+w,y+h],[x,y+h]]; }
function oval(x, y, rx, ry, jit){ var n = 28, p = [], a0 = rnd()*6.28; for (var i = 0; i < n; i++){ var a = a0 + i/n*6.2832, k = 1 + (rnd()-0.5)*2*(jit||0); p.push([x + Math.cos(a)*rx*k, y + Math.sin(a)*ry*k]); } return p; }
function fillPts(doc, name, pts, hex, blur, op){ var L = layer(doc, name); sel(doc, pts); doc.selection.fill(col(hex)); doc.selection.deselect(); if (blur) L.applyGaussianBlur(blur); if (op) L.opacity = op; return L; }
// たてのグラデーション（stops = [[位置0〜1, 色], ...]）
function grad(doc, name, y0, y1, stops){
  var L = layer(doc, name), n = 48;
  for (var i = 0; i < n; i++){
    var t = i/(n-1), k = 0; while (k < stops.length - 2 && t > stops[k+1][0]) k++;
    var u = (t - stops[k][0]) / (stops[k+1][0] - stops[k][0]); u = Math.max(0, Math.min(1, u));
    var ya = y0 + (y1 - y0)*i/n, yb = y0 + (y1 - y0)*(i+1)/n + 1;
    sel(doc, box(0, ya, W, yb - ya)); doc.selection.fill(mix(stops[k][1], stops[k+1][1], u));
  }
  doc.selection.deselect(); L.applyGaussianBlur(6); return L;
}
// なだらかな山・丘（上の線が波）
function hill(doc, name, base, amp, waves, phase, hex, blur){
  var pts = [[0,H]]; for (var x = 0; x <= W; x += 20){ pts.push([x, base - amp*Math.sin(x/W*Math.PI*2*waves + phase) - amp*0.3*Math.sin(x/W*Math.PI*2*waves*2.7 + phase*2)]); } pts.push([W,H]);
  return fillPts(doc, name, pts, hex, blur || 0);
}
function grain(L, n){ L.applyAddNoise(n, NoiseDistribution.GAUSSIAN, true); }
function vignette(doc, op){ var V = layer(doc, "周辺の暗さ"); doc.selection.selectAll(); doc.selection.fill(col("000000")); sel(doc, oval(W/2, H/2, W*0.60, H*0.62, 0)); doc.selection.clear(); doc.selection.deselect(); V.applyGaussianBlur(120); V.opacity = op || 35; }
function finish(doc, name, keepPsd){
  if (keepPsd){ var po = new PhotoshopSaveOptions(); po.layers = true; doc.saveAs(File(OUT + "/" + name + ".psd"), po, true); }
  doc.flatten(); var jo = new JPEGSaveOptions(); jo.quality = 9; doc.saveAs(File(OUT + "/" + name + ".jpg"), jo, true); doc.close(SaveOptions.DONOTSAVECHANGES); made.push(name);
}
function newDoc(name, s){ seed = s; return app.documents.add(W, H, 144, name, NewDocumentMode.RGB, DocumentFill.WHITE); }
function clouds(doc, n, y0, y1, hex, op){ var L = layer(doc, "雲");
  for (var i = 0; i < n; i++){ var cx = rnd()*W, cy = y0 + rnd()*(y1 - y0), s = 60 + rnd()*70; for (var j = 0; j < 4; j++) sel(doc, oval(cx + (j - 1.5)*s*0.8, cy + (j % 2)*s*0.18, s*(0.7 + rnd()*0.4), s*0.42, 0.05), (i + j) > 0); }
  doc.selection.fill(col(hex)); doc.selection.deselect(); L.applyGaussianBlur(5); L.opacity = op || 90; return L; }
function stars(doc, n, ymax){ var L = layer(doc, "星"); for (var i = 0; i < n; i++){ var r = 1.2 + rnd()*2.4; sel(doc, oval(rnd()*W, rnd()*ymax, r, r, 0), i > 0); } doc.selection.fill(col("fff6c8")); doc.selection.deselect(); L.applyGaussianBlur(0.6); return L; }
function tree(doc, x, y, s, leaf, trunk){
  sel(doc, box(x - s*0.09, y - s*0.5, s*0.18, s*0.55)); doc.selection.fill(col(trunk));
  sel(doc, oval(x, y - s*0.75, s*0.42, s*0.42, 0.06)); sel(doc, oval(x - s*0.28, y - s*0.55, s*0.3, s*0.28, 0.06), true); sel(doc, oval(x + s*0.28, y - s*0.55, s*0.3, s*0.28, 0.06), true); doc.selection.fill(col(leaf));
  sel(doc, oval(x - s*0.1, y - s*0.85, s*0.2, s*0.16, 0.05)); doc.selection.fill(mix(leaf, "#ffffff", 0.22)); doc.selection.deselect();
}
function castle(doc, x, y, s, hex, win){
  var p = [box(x - s*0.5, y - s*0.5, s, s*0.5), box(x - s*0.62, y - s*0.8, s*0.26, s*0.8), box(x + s*0.36, y - s*0.8, s*0.26, s*0.8), box(x - s*0.14, y - s*1.05, s*0.28, s*1.05),
    [[x - s*0.66, y - s*0.8],[x - s*0.49, y - s*1.08],[x - s*0.32, y - s*0.8]], [[x + s*0.32, y - s*0.8],[x + s*0.49, y - s*1.08],[x + s*0.66, y - s*0.8]], [[x - s*0.18, y - s*1.05],[x, y - s*1.4],[x + s*0.18, y - s*1.05]]];
  for (var i = 0; i < p.length; i++) sel(doc, p[i], i > 0); doc.selection.fill(col(hex));
  if (win){ var q = [box(x - s*0.53, y - s*0.62, s*0.07, s*0.12), box(x + s*0.45, y - s*0.62, s*0.07, s*0.12), box(x - s*0.04, y - s*0.86, s*0.08, s*0.14), box(x - s*0.08, y - s*0.24, s*0.16, s*0.24)];
    for (var j = 0; j < q.length; j++) sel(doc, q[j], j > 0); doc.selection.fill(col(win)); }
  doc.selection.deselect();
}
var made = [], d, L;

// ---------- タイトル：夜あけ前の空と 魔王の城 ----------
d = newDoc("bg_title", 11);
grad(d, "空", 0, H, [[0,"#0c1f3f"],[0.45,"#1c5a74"],[0.72,"#49a58c"],[1,"#f5d98a"]]);
stars(d, 90, H*0.5);
fillPts(d, "月のひかり", oval(1280, 190, 150, 150, 0), "fff3c4", 60, 45); fillPts(d, "月", oval(1280, 190, 70, 70, 0), "fff6d8", 1.2);
clouds(d, 4, 250, 420, "3f7f93", 55);
hill(d, "遠くの山", 640, 60, 1.5, 1, "#1f4d5e", 2);
L = layer(d, "魔王の城"); castle(d, 1250, 610, 230, "#12263f", "#ffd35c"); L.applyGaussianBlur(0.8);
hill(d, "丘", 760, 50, 1, 4, "#163a4a", 1.5); L = hill(d, "手前の草原", 850, 36, 1.2, 2, "#0f2536", 1.5); grain(L, 3);
vignette(d, 40); finish(d, "bg_title");

// ---------- 地図：羊皮紙 ----------
d = newDoc("bg_map", 23);
L = layer(d, "羊皮紙"); d.selection.selectAll(); d.selection.fill(col("f1e2ba")); d.selection.deselect(); grain(L, 6); L.applyGaussianBlur(1.2);
L = layer(d, "しみ"); for (var i = 0; i < 16; i++) sel(d, oval(rnd()*W, rnd()*H, 60 + rnd()*160, 40 + rnd()*110, 0.2), i > 0); d.selection.fill(col("d9bf85")); d.selection.deselect(); L.applyGaussianBlur(50); L.opacity = 55;
fillPts(d, "海", [[0,0],[420,0],[330,90],[250,130],[120,150],[0,260]], "9fc7d6", 10, 80);
L = layer(d, "川"); var rv = [], rv2 = []; for (var x = 0; x <= W; x += 40){ var yy = 520 + 120*Math.sin(x/W*6.28*1.1 + 1) ; rv.push([x, yy - 16]); rv2.unshift([x, yy + 16]); } sel(d, rv.concat(rv2)); d.selection.fill(col("a9cfdc")); d.selection.deselect(); L.applyGaussianBlur(3); L.opacity = 80;
L = layer(d, "草原"); for (var i = 0; i < 9; i++) sel(d, oval(120 + rnd()*500, 560 + rnd()*280, 90 + rnd()*90, 50 + rnd()*40, 0.15), i > 0); d.selection.fill(col("b9cf86")); d.selection.deselect(); L.applyGaussianBlur(14); L.opacity = 80;
L = layer(d, "森"); for (var i = 0; i < 26; i++){ tree(d, 430 + rnd()*330, 250 + rnd()*200, 60 + rnd()*30, "#7fae5e", "#8a6a44"); } L.opacity = 80;
L = layer(d, "山"); for (var i = 0; i < 7; i++){ var mx = 690 + i*66 + rnd()*30, my = 730 + rnd()*110, ms = 90 + rnd()*60; sel(d, [[mx - ms, my],[mx, my - ms*1.2],[mx + ms, my]]); d.selection.fill(mix("#b08a5a", "#8a6a44", rnd())); sel(d, [[mx - ms*0.25, my - ms*0.9],[mx, my - ms*1.2],[mx + ms*0.25, my - ms*0.9],[mx + ms*0.08, my - ms*0.8],[mx - ms*0.1, my - ms*0.85]]); d.selection.fill(col("fbf6ea")); } d.selection.deselect(); L.opacity = 75;
L = layer(d, "やみの地"); sel(d, oval(1410, 520, 210, 210, 0.12)); d.selection.fill(col("8f78b4")); d.selection.deselect(); L.applyGaussianBlur(40); L.opacity = 60;
L = layer(d, "クリスタル"); var mc = ["6fc6e0","e8b93c","e58bb0","8ccf8a"]; for (var i = 0; i < 9; i++){ var x = 1010 + i*40 + rnd()*16, y = 300 + (i % 3)*62 + rnd()*20, k = 0.8 + rnd()*0.5; if (i % 3 == 1) y -= 110; sel(d, [[x - 14*k, y],[x - 17*k, y - 30*k],[x, y - 62*k],[x + 17*k, y - 30*k],[x + 14*k, y]]); d.selection.fill(col(mc[i % 4])); sel(d, [[x - 3*k, y],[x - 4*k, y - 32*k],[x, y - 62*k],[x + 17*k, y - 30*k],[x + 14*k, y]]); d.selection.fill(mix(mc[i % 4], "#6a5a7a", 0.3)); } d.selection.deselect(); L.opacity = 85;
L = layer(d, "ふち"); d.selection.selectAll(); d.selection.fill(col("7a5a2c")); sel(d, box(26, 26, W - 52, H - 52)); d.selection.clear(); d.selection.deselect(); L.applyGaussianBlur(26); L.opacity = 70;
finish(d, "bg_map");

// ---------- 1 ごうけいの草原 ----------
d = newDoc("bg1", 31);
grad(d, "空", 0, 600, [[0,"#5fb4ee"],[0.6,"#a9dcf7"],[1,"#e8f7ff"]]);
fillPts(d, "太陽のひかり", oval(1330, 150, 170, 170, 0), "fff6c0", 70, 70); fillPts(d, "太陽", oval(1330, 150, 62, 62, 0), "fffbe0", 2);
clouds(d, 5, 80, 300, "ffffff", 92);
hill(d, "遠くの山", 520, 70, 1.2, 0.5, "#8cc5d8", 3); hill(d, "丘（奥）", 580, 45, 1.6, 2.2, "#86c96a", 2);
L = layer(d, "木"); tree(d, 170, 585, 170, "#4c9c4a", "#7a5632"); tree(d, 1450, 575, 150, "#58a84e", "#7a5632"); tree(d, 1150, 560, 90, "#63b257", "#7a5632");
L = hill(d, "草原", 610, 22, 0.8, 1, "#6cba4f", 1.5); grain(L, 3);
grad(d, "草原のかげ", 640, H, [[0,"#6cba4f"],[1,"#3f8f3c"]]).opacity = 85;
L = layer(d, "花"); for (var i = 0; i < 60; i++){ var fx = rnd()*W, fy = 660 + rnd()*230, fr = 3 + (fy - 640)/60; sel(d, oval(fx, fy, fr, fr*0.8, 0), i > 0); } d.selection.fill(col("fff3a0")); d.selection.deselect();
L = layer(d, "マス目の はたけ"); var ff = true; for (var r = 0; r < 4; r++) for (var q = 0; q < 5; q++){ if ((r + q) % 2) continue; var y0 = 640 + r*62, y1 = y0 + 62, k0 = 1 + r*0.22, k1 = 1 + (r + 1)*0.22, x0 = (q - 2.5)*95, x1 = x0 + 95; sel(d, [[1180 + x0*k0, y0],[1180 + x1*k0, y0],[1180 + x1*k1, y1],[1180 + x0*k1, y1]], !ff); ff = false; } d.selection.fill(col("a8dd7e")); d.selection.deselect(); L.opacity = 55; L.applyGaussianBlur(1.5);
L = layer(d, "道"); sel(d, [[700,620],[900,620],[1150,H],[450,H]]); d.selection.fill(col("e3cf96")); d.selection.deselect(); L.applyGaussianBlur(6); L.opacity = 75;
vignette(d, 22); finish(d, "bg1", true);

// ---------- 2 へいきんの森 ----------
d = newDoc("bg2", 47);
grad(d, "森の奥", 0, 700, [[0,"#1f5a44"],[0.6,"#4f9a62"],[1,"#b7e08c"]]);
fillPts(d, "こもれび", [[620,0],[980,0],[1280,690],[320,690]], "f4ffc0", 70, 45);
L = layer(d, "奥の木"); for (var i = 0; i < 12; i++){ var tx = i*140 + rnd()*60; sel(d, box(tx, 0, 26 + rnd()*26, 620), i > 0); } d.selection.fill(col("2f6a4a")); d.selection.deselect(); L.applyGaussianBlur(4); L.opacity = 70;
L = layer(d, "葉のかたまり"); for (var i = 0; i < 26; i++) sel(d, oval(rnd()*W, rnd()*210, 110 + rnd()*90, 70 + rnd()*50, 0.12), i > 0); d.selection.fill(col("1d5238")); d.selection.deselect(); L.applyGaussianBlur(3);
L = layer(d, "手前の木"); var tp = [60, 330, 1290, 1530]; for (var i = 0; i < tp.length; i++){ var tw = 90 + rnd()*40; sel(d, [[tp[i] - tw*0.5, 0],[tp[i] + tw*0.5, 0],[tp[i] + tw*0.72, 640],[tp[i] - tw*0.72, 640]], i > 0); } d.selection.fill(col("4a3524")); d.selection.deselect(); grain(L, 6); L.applyMotionBlur(90, 30);
L = layer(d, "ランタン（同じ高さ＝平均）"); for (var i = 0; i < 7; i++){ var nx = 150 + i*215, ny = 270; sel(d, box(nx - 1, 120, 3, ny - 120)); d.selection.fill(col("d9c8a0")); sel(d, box(nx - 18, ny, 36, 46)); d.selection.fill(col("ffe28a")); sel(d, box(nx - 22, ny - 7, 44, 8)); sel(d, box(nx - 22, ny + 45, 44, 8), true); d.selection.fill(col("5a4030")); } d.selection.deselect();
L = layer(d, "ランタンの あかり"); for (var i = 0; i < 7; i++) sel(d, oval(150 + i*215, 293, 62, 62, 0), i > 0); d.selection.fill(col("ffe9a0")); d.selection.deselect(); L.applyGaussianBlur(26); L.opacity = 45;
L = hill(d, "地面", 620, 14, 1.4, 0.4, "#3c7a3e", 1.5); grain(L, 4);
grad(d, "地面のかげ", 650, H, [[0,"#3c7a3e"],[1,"#1f4a2c"]]).opacity = 85;
L = layer(d, "草むら"); for (var i = 0; i < 14; i++) sel(d, oval(rnd()*W, 820 + rnd()*80, 130, 60, 0.2), i > 0); d.selection.fill(col("19402a")); d.selection.deselect(); L.applyGaussianBlur(5);
vignette(d, 38); finish(d, "bg2");

// ---------- 3 でこぼこ山 ----------
d = newDoc("bg3", 59);
grad(d, "空", 0, 700, [[0,"#f08a5a"],[0.5,"#f9bd7a"],[1,"#ffe9bf"]]);
fillPts(d, "夕日の ひかり", oval(800, 420, 300, 260, 0), "fff3c4", 90, 70); clouds(d, 5, 70, 260, "ffe0c0", 80);
function peak(cx, w, h, hex, snow, blur){ var L = layer(d, "山"), y = 640, p = [[cx - w, y]], n = 7;
  for (var i = 1; i < n; i++) p.push([cx - w + w*i/n, y - h*i/n + (i % 2 ? 1 : -1)*h*0.045]); p.push([cx, y - h]); for (var i = n - 1; i > 0; i--) p.push([cx + w - w*i/n, y - h*i/n + (i % 2 ? -1 : 1)*h*0.045]); p.push([cx + w, y]);
  sel(d, p); d.selection.fill(col(hex)); if (snow){ sel(d, [[cx - w*0.24, y - h*0.76],[cx, y - h],[cx + w*0.24, y - h*0.76],[cx + w*0.1, y - h*0.7],[cx, y - h*0.8],[cx - w*0.12, y - h*0.69]]); d.selection.fill(col(snow)); } d.selection.deselect(); if (blur) L.applyGaussianBlur(blur); grain(L, 3); }
peak(180, 300, 250, "c98a6a", null, 3); peak(1430, 330, 290, "c98a6a", null, 3); peak(470, 280, 470, "a8694f", "fff6ea", 1.2); peak(800, 230, 300, "b87a5a", null, 1.2); peak(1130, 290, 540, "96583f", "fff6ea", 1.2); peak(1400, 170, 170, "b87a5a", null, 1);
L = layer(d, "はた（いちばん高い山）"); sel(d, box(1128, 52, 5, 54)); d.selection.fill(col("4a3524")); sel(d, [[1133,52],[1185,66],[1133,82]]); d.selection.fill(col("e4572e")); d.selection.deselect();
L = hill(d, "岩の地面", 630, 16, 2.4, 0.7, "#b98a62", 1.5); grain(L, 6); grad(d, "地面のかげ", 660, H, [[0,"#b98a62"],[1,"#6b4632"]]).opacity = 85;
L = layer(d, "石ころ"); for (var i = 0; i < 26; i++){ var gy = 690 + rnd()*200, gr = 8 + (gy - 680)/9; sel(d, oval(rnd()*W, gy, gr, gr*0.6, 0.15), i > 0); } d.selection.fill(col("7d5640")); d.selection.deselect(); L.applyGaussianBlur(1); L.opacity = 75;
vignette(d, 28); finish(d, "bg3");

// ---------- 4 かぞえの洞くつ ----------
d = newDoc("bg4", 71);
grad(d, "岩かべ", 0, H, [[0,"#1c2544"],[0.55,"#33517a"],[1,"#1a2340"]]);
L = layer(d, "岩のもよう"); for (var i = 0; i < 40; i++) sel(d, oval(rnd()*W, rnd()*600, 50 + rnd()*120, 30 + rnd()*70, 0.25), i > 0); d.selection.fill(col("28406a")); d.selection.deselect(); L.applyGaussianBlur(9); L.opacity = 70; grain(L, 5);
L = layer(d, "つらら"); for (var i = 0; i < 16; i++){ var sx = i*105 + rnd()*40, sw = 40 + rnd()*50, sh = 90 + rnd()*150; sel(d, [[sx, 0],[sx + sw, 0],[sx + sw*0.5, sh]], i > 0); } d.selection.fill(col("121a33")); d.selection.deselect(); L.applyGaussianBlur(1.5);
// かべの たな：セルの ように ならんだ くぼみに、クリスタルが あったり なかったり する
L = layer(d, "たな"); for (var r = 0; r < 3; r++) for (var q = 0; q < 8; q++) sel(d, box(250 + q*140, 230 + r*118, 122, 100), (r + q) > 0); d.selection.fill(col("16203d")); d.selection.deselect(); L.applyGaussianBlur(1.2); L.opacity = 80;
var cc = ["7fe3ff", "ffd35c", "ff9fc8", "a5f0a0"];
L = layer(d, "クリスタルの ひかり"); var lit = [], fs = true; for (var r = 0; r < 3; r++) for (var q = 0; q < 8; q++){ if (rnd() < 0.3) continue; lit.push([311 + q*140, 320 + r*118, cc[(r*3 + q) % 4]]); sel(d, oval(311 + q*140, 290 + r*118, 46, 42, 0), !fs); fs = false; } d.selection.fill(col("9fe8ff")); d.selection.deselect(); L.applyGaussianBlur(18); L.opacity = 45;
L = layer(d, "クリスタル"); for (var i = 0; i < lit.length; i++){ var x = lit[i][0], y = lit[i][1]; sel(d, [[x - 17, y],[x - 20, y - 34],[x, y - 66],[x + 20, y - 34],[x + 17, y]]); d.selection.fill(col(lit[i][2])); sel(d, [[x - 4, y],[x - 5, y - 36],[x, y - 66],[x + 20, y - 34],[x + 17, y]]); d.selection.fill(mix(lit[i][2], "#1c2544", 0.28)); } d.selection.deselect();
L = hill(d, "地面", 628, 10, 2, 1.2, "#3a4d78", 1.5); grain(L, 6); grad(d, "地面のかげ", 660, H, [[0,"#3a4d78"],[1,"#141c36"]]).opacity = 85;
L = layer(d, "地面の クリスタル"); var gx = [70, 130, 1480, 1550]; for (var i = 0; i < 4; i++){ var x = gx[i], y = 690, k = 1.5 + (i % 2)*0.6; sel(d, [[x - 20*k, y],[x - 22*k, y - 40*k],[x, y - 90*k],[x + 22*k, y - 40*k],[x + 20*k, y]]); d.selection.fill(col(cc[i])); sel(d, [[x - 4*k, y],[x - 5*k, y - 42*k],[x, y - 90*k],[x + 22*k, y - 40*k],[x + 20*k, y]]); d.selection.fill(mix(cc[i], "#1c2544", 0.28)); } d.selection.deselect();
vignette(d, 42); finish(d, "bg4");

// ---------- 5 魔王の城 ----------
d = newDoc("bg5", 83);
grad(d, "広間", 0, H, [[0,"#0d2430"],[0.6,"#1d5a5a"],[1,"#0c1f2c"]]);
fillPts(d, "玉座の ひかり", oval(W/2, 380, 420, 330, 0), "7dffd0", 120, 55);
L = layer(d, "ステンドグラス"); var gp = []; for (var a = 180; a <= 360; a += 10) gp.push([W/2 + 150*Math.cos(a*Math.PI/180), 250 + 150*Math.sin(a*Math.PI/180)]); gp.push([W/2 + 150, 520]); gp.push([W/2 - 150, 520]); sel(d, gp); d.selection.fill(col("ffcf5a")); 
for (var i = 0; i < 5; i++){ sel(d, box(W/2 - 150 + i*60, 100, 60, 420)); d.selection.select(gp, SelectionType.INTERSECT, 0, true); d.selection.fill(col(["e4572e","f2b632","3d7dd8","f2b632","e4572e"][i])); }
sel(d, box(W/2 - 150, 300, 300, 8)); for (var i = 1; i < 5; i++) sel(d, box(W/2 - 154 + i*60, 100, 8, 420), true); d.selection.fill(col("1a1038")); d.selection.deselect(); L.applyGaussianBlur(1.5); L.opacity = 85;
L = layer(d, "はしら"); var ps = [150, 430, 1170, 1450]; for (var i = 0; i < ps.length; i++){ sel(d, box(ps[i] - 45, 0, 90, 640), i > 0); sel(d, box(ps[i] - 62, 600, 124, 44), true); sel(d, box(ps[i] - 62, 0, 124, 40), true); } d.selection.fill(col("123a42")); d.selection.deselect(); grain(L, 4);
L = layer(d, "はしらの ひかり"); for (var i = 0; i < ps.length; i++) sel(d, box(ps[i] - 45 + (ps[i] < W/2 ? 60 : 0), 40, 30, 560), i > 0); d.selection.fill(col("4fb39a")); d.selection.deselect(); L.applyGaussianBlur(10); L.opacity = 55;
L = layer(d, "ほのお"); var fl = [290, 1310]; for (var i = 0; i < 2; i++){ sel(d, box(fl[i] - 6, 330, 12, 310)); d.selection.fill(col("14092c")); sel(d, oval(fl[i], 300, 22, 36, 0.15)); d.selection.fill(col("7dffa0")); } d.selection.deselect(); L.applyGaussianBlur(2);
fillPts(d, "ほのおの あかり（左）", oval(290, 300, 150, 150, 0), "7dffa0", 70, 35); fillPts(d, "ほのおの あかり（右）", oval(1310, 300, 150, 150, 0), "7dffa0", 70, 35);
L = layer(d, "ゆか"); sel(d, box(0, 640, W, H - 640)); d.selection.fill(col("14323c")); d.selection.deselect(); grain(L, 4);
L = layer(d, "じゅうたん"); sel(d, [[W/2 - 190, 640],[W/2 + 190, 640],[W/2 + 520, H],[W/2 - 520, H]]); d.selection.fill(col("9c2433")); sel(d, [[W/2 - 190, 640],[W/2 - 170, 640],[W/2 - 470, H],[W/2 - 520, H]]); sel(d, [[W/2 + 190, 640],[W/2 + 170, 640],[W/2 + 470, H],[W/2 + 520, H]], true); d.selection.fill(col("f2b632")); d.selection.deselect(); L.applyGaussianBlur(1.2);
vignette(d, 50); finish(d, "bg5");
"OK " + made.join(",");

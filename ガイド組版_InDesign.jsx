// ============================================================
// 「もじうちクエスト」先生用ガイドと紙のドリル（A4・16ページ）を InDesign で組む
//   先に 図版作成_Illustrator.jsx・背景作成_Photoshop.jsx・build/xd_preview.js（または XD の書き出し）・build/test_game.js・build/make_drill.js を実行しておく。
//   → もじうちクエスト_ガイドと紙のドリル.indd。続けて InCopy原稿書き出し → 表記統一_InCopy → 反映と書き出し。
//   ExtendScript なので let / const / アロー関数 / 入れ子の三項演算子は使わない。
// ============================================================
#target indesign
var ROOT = File($.fileName).parent.fsName;
var NAME = "もじうちクエスト_ガイドと紙のドリル";
var log = [];
app.scriptPreferences.userInteractionLevel = UserInteractionLevels.NEVER_INTERACT;
app.scriptPreferences.measurementUnit = MeasurementUnits.MILLIMETERS;
function readJSON(p){ var f = File(ROOT + "/" + p); f.encoding = "UTF-8"; f.open("r"); var s = f.read(); f.close(); return eval("(" + s + ")"); }
var TK = readJSON("デザイン設定.json"), GD = readJSON("ゲームデータ.json"), DR = readJSON("build/drill.json");

for (var q = app.documents.length - 1; q >= 0; q--){ try { if (app.documents.item(q).name.indexOf(NAME) == 0) app.documents.item(q).close(SaveOptions.NO); } catch(e){} }
var PW = 210, PH = 297, M = 15, CW = PW - 2*M, NPAGE = 16;
var doc = app.documents.add(true);
with (doc.documentPreferences){ pageWidth = PW + "mm"; pageHeight = PH + "mm"; facingPages = false; pagesPerDocument = NPAGE; pageBinding = PageBindingOptions.LEFT_TO_RIGHT; documentBleedUniformSize = true; documentBleedTopOffset = "3mm"; }
doc.viewPreferences.horizontalMeasurementUnits = MeasurementUnits.MILLIMETERS;
doc.viewPreferences.verticalMeasurementUnits = MeasurementUnits.MILLIMETERS;
doc.viewPreferences.rulerOrigin = RulerOrigin.PAGE_ORIGIN;
with (doc.marginPreferences){ top = M; bottom = M; left = M; right = M; }
doc.metadataPreferences.documentTitle = "もじうちクエスト 先生用ガイドと紙のドリル";
try { app.pdfPlacePreferences.pdfCrop = PDFCrop.CROP_MEDIA; } catch(e){}

// ---- 色・書体（デザイン設定.json。書体は Adobe Fonts） ----
function col(name, hex){ var c = doc.colors.add({name:name}); c.model = ColorModel.PROCESS; c.space = ColorSpace.RGB; c.colorValue = [parseInt(hex.substr(1,2),16), parseInt(hex.substr(3,2),16), parseInt(hex.substr(5,2),16)]; return c; }
var K = {}; for (var k in TK.color) K[k] = col(TK.color[k].name, TK.color[k].hex);
var NONE = doc.swatches.itemByName("None");
function FN(key){ var t = TK.font[key], f = app.fonts.item(t.family + "\t" + t.style); if (!f.isValid){ log.push("フォントなし:" + t.family + " " + t.style); return app.fonts.item("小塚ゴシック Pr6N\tR"); } return f; }
var fT = FN("title"), fM = FN("body"), fB = FN("bodyB"), fN = FN("numX");
function setp(o, props){ for (var k in props){ try { o[k] = props[k]; } catch(e){ log.push("属性不可 " + k + ": " + e.message); } } return o; }
var base = setp(doc.paragraphStyles.add({name:"基本"}), { appliedFont:fM, pointSize:"11pt", leading:"18.5pt", fillColor:K.ink, kinsokuSet:KinsokuSet.HARD_KINSOKU, justification:Justification.LEFT_ALIGN, hyphenation:false });
function PS(n, props){ props.basedOn = base; return setp(doc.paragraphStyles.add({name:n}), props); }
var csNum = setp(doc.characterStyles.add({name:"数字"}), { appliedFont:fN });
var csRed = setp(doc.characterStyles.add({name:"強調"}), { appliedFont:fB, fillColor:K.red });
var S = {
  body:  PS("本文", { spaceAfter:1.5 }),
  h1:    PS("章題", { appliedFont:fB, pointSize:"22pt", leading:"28pt", fillColor:K.white }),
  h1s:   PS("章の札", { appliedFont:fB, pointSize:"10pt", leading:"12pt", fillColor:K.gold }),
  h2:    PS("見出し", { appliedFont:fB, pointSize:"14pt", leading:"20pt", fillColor:K.navy, spaceBefore:1.5, spaceAfter:1 }),
  li:    PS("箇条", { leftIndent:5, firstLineIndent:-5, spaceAfter:1.2 }),
  cap:   PS("キャプション", { pointSize:"9.5pt", leading:"14pt", fillColor:K.navy, appliedFont:fB }),
  note:  PS("注記", { pointSize:"9pt", leading:"14pt", fillColor:K.gray }),
  q:     PS("もんだい", { appliedFont:fB, pointSize:"13pt", leading:"19pt" }),
  qs:    PS("しき", { pointSize:"10pt", leading:"14pt", fillColor:K.gray }),
  badge: PS("番号", { appliedFont:fN, pointSize:"15pt", leading:"15pt", fillColor:K.white, justification:Justification.CENTER_ALIGN }),
  yen:   PS("円", { appliedFont:fB, pointSize:"14pt", leading:"16pt", justification:Justification.RIGHT_ALIGN }),
  stg:   PS("ステージ名", { appliedFont:fB, pointSize:"24pt", leading:"30pt", fillColor:K.white }),
  stgS:  PS("ステージ補足", { appliedFont:fB, pointSize:"10pt", leading:"15pt", fillColor:K.white }),
  rule:  PS("きまり", { appliedFont:fB, pointSize:"13pt", leading:"19pt", fillColor:K.navy }),
  ansH:  PS("こたえ見出し", { appliedFont:fB, pointSize:"12pt", leading:"17pt", fillColor:K.red, spaceBefore:2.5, spaceAfter:0.8, keepWithNext:1 }),
  ans:   PS("こたえ", { pointSize:"10pt", leading:"15.5pt", leftIndent:26, firstLineIndent:-26 }),
  toc:   PS("もくじ", { appliedFont:fB, pointSize:"12pt", leading:"24pt" }),
  cvS:   PS("表紙副題", { appliedFont:fB, pointSize:"20pt", leading:"28pt", fillColor:K.white, justification:Justification.CENTER_ALIGN }),
  cvT:   PS("表紙文", { appliedFont:fM, pointSize:"11pt", leading:"18pt", fillColor:K.white, justification:Justification.CENTER_ALIGN }),
  foot:  PS("柱", { pointSize:"8.5pt", leading:"10pt", fillColor:K.gray }),
  nomb:  PS("ノンブル", { appliedFont:fN, pointSize:"11pt", leading:"11pt", fillColor:K.navy, justification:Justification.RIGHT_ALIGN }),
  th:    PS("表見出し", { appliedFont:fB, pointSize:"10pt", leading:"14pt", fillColor:K.white, justification:Justification.CENTER_ALIGN }),
  td:    PS("表", { pointSize:"10pt", leading:"14pt" }),
  cN:    PS("セル番号", { appliedFont:fN, pointSize:"8pt", leading:"9pt", fillColor:K.gray, justification:Justification.CENTER_ALIGN }),
  cH:    PS("セル見出し", { appliedFont:fB, pointSize:"9pt", leading:"10pt", fillColor:K.white, justification:Justification.CENTER_ALIGN }),
  cA:    PS("セル文字", { appliedFont:fB, pointSize:"10pt", leading:"11pt" }),
  cV:    PS("セル数", { appliedFont:fN, pointSize:"11pt", leading:"11pt", justification:Justification.RIGHT_ALIGN }),
  fx:    PS("式", { appliedFont:fN, pointSize:"11pt", leading:"13pt", fillColor:K.sheet }),
  ask:   PS("問い", { appliedFont:fB, pointSize:"10.5pt", leading:"15pt" }),
  word:  PS("ことば", { appliedFont:fB, pointSize:"24pt", leading:"28pt", justification:Justification.CENTER_ALIGN }),
  yomi:  PS("よみ", { pointSize:"11pt", leading:"14pt", fillColor:K.navy, justification:Justification.CENTER_ALIGN }),
  sent:  PS("文", { appliedFont:fB, pointSize:"15pt", leading:"19pt" }),
  yomiL: PS("よみ左", { pointSize:"10.5pt", leading:"14pt", fillColor:K.navy }),
  kana:  PS("かな", { appliedFont:fB, pointSize:"13pt", leading:"14pt", justification:Justification.CENTER_ALIGN }),
  roma:  PS("ローマ字", { appliedFont:fN, pointSize:"9.5pt", leading:"11pt", fillColor:K.sheet, justification:Justification.CENTER_ALIGN }),
  lab:   PS("わくの名", { appliedFont:fB, pointSize:"8.5pt", leading:"10pt", fillColor:K.gray })
};
var NUMS = ["もんだい", "きまり", "本文", "箇条", "キャプション", "こたえ"];
for (var i = 0; i < NUMS.length; i++){ try { doc.paragraphStyles.itemByName(NUMS[i]).nestedGrepStyles.add({ appliedCharacterStyle:csNum, grepExpression:"[A-Za-z0-9][A-Za-z0-9,.]*" }); } catch(e){ log.push("GREP不可 " + NUMS[i]); } }

// ---- 部品 ----
function gb(x, y, w, h){ return [y, x, y + h, x + w]; }
function box(pg, x, y, w, h, fill, r, stroke, sw){
  var o = pg.rectangles.add({ geometricBounds:gb(x, y, w, h), fillColor:fill || NONE, strokeColor:stroke || NONE, strokeWeight:stroke ? (sw || 0.5) + "pt" : 0 });
  if (r){ var cs = ["topLeft", "topRight", "bottomLeft", "bottomRight"]; for (var i = 0; i < 4; i++){ o[cs[i] + "CornerOption"] = CornerOptions.ROUNDED_CORNER; o[cs[i] + "CornerRadius"] = r; } }
  return o;
}
function circ(pg, cx, cy, r, fill){ return pg.ovals.add({ geometricBounds:gb(cx - r, cy - r, 2*r, 2*r), fillColor:fill, strokeColor:NONE }); }
// 文字わく。paras = 文字列（1スタイル）か [[スタイル, 文字], ...]
function tf(pg, x, y, w, h, paras, style, o){
  o = o || {};
  var t = pg.textFrames.add({ geometricBounds:gb(x, y, w, h) });
  if (typeof paras == "string") paras = [[style, paras]];
  var s = []; for (var i = 0; i < paras.length; i++) s.push(paras[i][1]);
  t.contents = s.join("\r");
  for (var j = 0; j < paras.length; j++){ try { t.parentStory.paragraphs[j].appliedParagraphStyle = paras[j][0]; } catch(e){} }
  if (o.vc) t.textFramePreferences.verticalJustification = VerticalJustification.CENTER_ALIGN;
  if (o.inset) t.textFramePreferences.insetSpacing = o.inset;
  if (o.cols){ t.textFramePreferences.textColumnCount = o.cols; t.textFramePreferences.textColumnGutter = 6; }
  if (t.overflows && !o.quiet) log.push("あふれ p" + pg.name + ": " + s[0].substr(0, 12));
  return t;
}
function pic(pg, file, x, y, w, h, o){
  o = o || {};
  var f = File(ROOT + "/" + file); if (!f.exists){ log.push("画像なし " + file); return null; }
  var r = pg.rectangles.add({ geometricBounds:gb(x, y, w, h), fillColor:NONE, strokeColor:o.stroke || NONE, strokeWeight:o.stroke ? "0.75pt" : 0 });
  r.place(f); r.fit(o.fill ? FitOptions.FILL_PROPORTIONALLY : FitOptions.PROPORTIONALLY); r.fit(FitOptions.CENTER_CONTENT);
  return r;
}
var DEST = {}, HN = 0;
function dest(pg){ var k = pg.name; if (!DEST[k]) DEST[k] = doc.hyperlinkPageDestinations.add(pg, { name:"p" + k }); return DEST[k]; }
function linkItem(item, pg){ try { var s = doc.hyperlinkPageItemSources.add(item); var h = doc.hyperlinks.add(s, dest(pg), { name:"リンク" + (++HN) }); h.visible = false; } catch(e){ log.push("リンク不可: " + e.message); } }
function bm(name, pg){ try { var b = doc.bookmarks.add(dest(pg)); b.name = name; } catch(e){ log.push("しおり不可: " + e.message); } }
function pill(pg, x, y, w, h, label, fill, to){ var b = box(pg, x, y, w, h, fill, h/2, K.ink, 1); var t = tf(pg, x, y, w, h, label, S.th, { vc:true }); if (to){ linkItem(b, to); linkItem(t, to); } return b; }

// ---- 親ページ（柱とノンブル） ----
var mA = doc.masterSpreads[0]; mA.namePrefix = "A"; mA.baseName = "本文";
var mp = mA.pages[0];
mp.graphicLines.add({ geometricBounds:[PH - 12, M, PH - 12, PW - M], strokeColor:K.line, strokeWeight:"0.75pt" });
tf(mp, M, PH - 10.5, 120, 5, "もじうちクエスト　先生用ガイドと 紙のドリル", S.foot);
var nb = mp.textFrames.add({ geometricBounds:gb(PW - M - 20, PH - 11, 20, 5) }); nb.contents = SpecialCharacters.AUTO_PAGE_NUMBER; nb.parentStory.paragraphs[0].appliedParagraphStyle = S.nomb;
var P = doc.pages; P[0].appliedMaster = NothingEnum.NOTHING;
var ANS = P[14], DRILL0 = 9;   // 紙のドリルは 1ステージ 1ページ（10〜14ページ）

function header(pg, tag, title){ box(pg, -3, -3, PW + 6, 34, K.navy); circ(pg, PW - 22, 14, 26, K.blue).transparencySettings.blendingSettings.opacity = 35; tf(pg, M, 9, 120, 5, tag, S.h1s); tf(pg, M, 15, CW - 30, 11, title, S.h1); }

// ================= p1 表紙 =================
var pg = P[0];
pic(pg, "背景/bg_title.jpg", -3, -3, PW + 6, PH + 6, { fill:true });
pic(pg, "図版/logo.ai", 12, 26, 186, 57);
tf(pg, 20, 92, 170, 12, "先生用ガイドと 紙のドリル", S.cvS);
pic(pg, "図版/enemy5.ai", 128, 124, 72, 72); pic(pg, "図版/enemy4.ai", 86, 112, 44, 44); pic(pg, "図版/enemy3.ai", 66, 156, 54, 54); pic(pg, "図版/enemy2.ai", 16, 122, 50, 50); pic(pg, "図版/enemy1.ai", 112, 200, 50, 50); pic(pg, "図版/hero.ai", 22, 184, 76, 76);
box(pg, 20, 262, 170, 22, K.ink, 4).transparencySettings.blendingSettings.opacity = 80;
tf(pg, 22, 263, 166, 20, [[S.cvT, "キーボードで 文を 正しく 打つと、まものを たおせる RPGふうの タイピングドリルです。"], [S.cvT, "画面で あそぶ「もじうちクエスト.html」と、紙のドリルが あります。"]], null, { vc:true });

// ================= p2 このドリルについて・もくじ =================
pg = P[1]; header(pg, "はじめに", "このドリルについて");
tf(pg, M, 38, CW, 76, [[S.h2, "ねらい"],
  [S.body, "ひらがなの 読みを ローマ字で 打つ 練習を、ゲームを たのしみながら 重ねます。どの ステージも、事務の しごとで つかう 20文字前後の 文です。にごる音や 小さい 文字の ない 文から 始めて、にごる音、小さい「っ」「ゃ・ゅ・ょ」の ある 文、電話や 受付の 文、メールや 書類の 文へと 進みます。指の 置き場所（ホームポジション）と、どの 指で 打つかを、画面の 色と 手の 絵で 確かめながら 打てます。"],
  [S.h2, "つかうもの"],
  [S.li, "・キーボードの ある パソコンで「もじうちクエスト.html」を ダブルクリックして ひらきます。"],
  [S.li, "・日本語入力は オフ（半角英数）の ままで 動きます。紙で とりくむ ときは 10〜14ページを 印刷して下さい。"]]);
box(pg, M, 116, CW, 98, K.cream, 4, K.line, 1);
tf(pg, M + 6, 118, 80, 9, "もくじ", S.h2);
var TOC = [["あそびかた", 2], ["画面の 見かた", 3], ["ホームポジションと ローマ字の きまり（図解）", 4], ["にごる音・小さい 文字（図解）", 5], ["文の 打ちかた・間違えやすい ところ（図解）", 6],
  ["漢字に 変換して 打つ 練習", 7], ["ローマ字の 表", 8], ["紙のドリル　ステージ 1〜5", 9], ["こたえ／学習の きろく・このドリルの つくり", 14]];
for (var i = 0; i < TOC.length; i++){ var ty = 129 + i * 9.3; var tb = box(pg, M + 6, ty, CW - 12, 7.9, K.white, 2, K.line, 0.5); var tt = tf(pg, M + 10, ty, CW - 40, 7.9, TOC[i][0], S.toc, { vc:true });
  tf(pg, PW - M - 26, ty, 16, 7.9, String(TOC[i][1] + 1), S.nomb, { vc:true }); linkItem(tb, P[TOC[i][1]]); linkItem(tt, P[TOC[i][1]]); }
tf(pg, M, 217, CW, 60, [[S.h2, "5つの ステージ"],
  [S.li, "1　はじまりの草原（モジムシ）……にごる音や 小さい 文字の ない 文"], [S.li, "2　にごりの森（テンテンガエル）……にごる音・ぱ行・「ん」の ある 文"], [S.li, "3　ちび文字の山（チビキノコ）……小さい「っ」「ゃ・ゅ・ょ」と のばす音"],
  [S.li, "4　文の洞くつ（ブンブック）……電話や 受付で つかう 文"], [S.li, "5　魔王の城（魔王キーボー）……メールや 書類で つかう 文"]]);

// ================= p3 あそびかた =================
pg = P[2]; header(pg, "あそびかた", "ゲームの ながれ");
var FLOW = [["01 タイトル", "1　「ぼうけんに 出る」を おす。入力の しかたや もんだいの 数は「せってい」で 選びます。"],
  ["02 ぼうけんの地図", "2　地図で 行き先を えらぶ。前の まものを たおすと、つぎの ステージが ひらきます。"],
  ["03 まものが 出た", "3　ステージの きまりを 読んで「たたかう！」を おす。Enterキーでも 始まります。"],
  ["04 たたかい（ローマ字で 打つ）", "4　出てきた 文を キーボードで 打つ。1つの 文を 打ちおわると、ゆうしゃが こうげきします。"]];
for (var i = 0; i < 4; i++){ var fx = M + (i % 2) * 92, fy = 42 + Math.floor(i / 2) * 84; pic(pg, "画面/" + FLOW[i][0] + ".png", fx, fy, 88, 49.5, { stroke:K.ink }); tf(pg, fx, fy + 52, 88, 26, FLOW[i][1], S.body); }
box(pg, M, 212, CW, 62, K.cream, 4, K.line, 1); pic(pg, "図版/hero.ai", M + 4, 222, 40, 40);
tf(pg, M + 48, 214, CW - 54, 58, [[S.h2, "かちまけの きまり"], [S.li, "・文を 1つ 打ちおわると、まものの HPが 1つ へります。HPが 0に なれば かちです。"], [S.li, "・1つの 文で 5回 打ち間違えると、まものが こうげきして ハートが 1つ へります。"], [S.li, "・5つの ステージを クリアすると「さいごの たたかい」。3分で 500文字を 打ち、正しさ 97%いじょうで 勝ちです。"], [S.li, "・ほしの 数は 正確さで 決まります。95%から 3つ、85%から 2つです。"]]);

// ================= p4 画面の見かた =================
pg = P[3]; header(pg, "画面の 見かた", "たたかいの 画面");
var sw = 160, sx = (PW - sw) / 2, sy = 40, sh = sw * 720 / 1280;
pic(pg, "画面/04 たたかい（ローマ字で 打つ）.png", sx, sy, sw, sh, { stroke:K.ink });
var CALL = [[500, 119, "ゆうしゃの ハート。なくなると まけ。"], [1000, 122, "まものの HP。文を 打つと へる。"], [500, 188, "ミスの 数と 正しさ（%）。"], [1000, 210, "1つの 文で ミス 5回だと こうげきされる。"], [172, 326, "打つ 文（お手本）。"], [280, 372, "読みかた（ひらがな）。"],
  [130, 415, "ローマ字。黄色が つぎに 打つ 文字。"], [456, 548, "光る キーが つぎに 打つ キー。"], [90, 520, "赤い 丸の 指で 打つ。"], [1027, 37, "ヒント。図解を 見られる。"], [1183, 37, "文を 声で 聞ける。"], [160, 22, "地図へ もどる。"]];
var legend = [];
for (var i = 0; i < CALL.length; i++){ var cx = sx + CALL[i][0] / 1280 * sw, cy = sy + CALL[i][1] / 720 * sh; circ(pg, cx, cy, 3.6, K.red).strokeColor = K.white; var cb = tf(pg, cx - 4, cy - 2.7, 8, 5.4, String(i + 1), S.badge, { vc:true, quiet:true }); cb.parentStory.paragraphs[0].pointSize = (i > 8) ? "10pt" : "12pt"; cb.parentStory.paragraphs[0].leading = "12pt"; legend.push([S.li, (i + 1) + "　" + CALL[i][2]]); }
tf(pg, M, sy + sh + 3, CW, 47.5, legend, null, { cols:2 });
var by = sy + sh + 52;
pic(pg, "画面/05 せいかい（こうげき）.png", M, by, 57, 32, { stroke:K.ink }); pic(pg, "画面/06 ミス（まものの こうげき）.png", M + 61.5, by, 57, 32, { stroke:K.ink }); pic(pg, "画面/08 ヒント（図解）.png", M + 123, by, 57, 32, { stroke:K.ink });
tf(pg, M, by + 33.5, 57, 6, "打ちおわり：ゆうしゃが こうげき", S.cap); tf(pg, M + 61.5, by + 33.5, 57, 6, "ミス：間違えた キーが 赤く なる", S.cap); tf(pg, M + 123, by + 33.5, 57, 6, "ヒント：ステージごとの 図解", S.cap);
tf(pg, M, by + 41, CW, 50, [[S.h2, "先生へ"], [S.li, "・「せってい」で、ローマ字の ガイド（つぎの 文字・キー・指）を 消せます。なれて きたら ガイドなしで ちょうせん します。"], [S.li, "・「きろく」で、ステージごとの ほし・回数・正しさ・速さを 見られます。きろくは その パソコンの ブラウザーに のこります。"], [S.li, "・「先生用：ぜんぶの ステージを ひらく」で、好きな ステージから 始められます。"]]);

// ================= p5〜7 図解 =================
function zuPage(pg, tag, title, items){
  header(pg, tag, title); var y = 42;
  for (var i = 0; i < items.length; i++){ var it = items[i];
    if (it.zu){ var zw = it.w || (CW - 20); pic(pg, "図版/" + it.zu + ".ai", M + (CW - zw)/2, y, zw, zw * 90 / 160); y += zw * 90 / 160 + 3; }
    var h = it.h || 28; tf(pg, M, y, CW, h, it.text); y += h + 3; }
}
zuPage(P[4], "図解 1", "ホームポジションと ローマ字の きまり", [
  { zu:"zu_home", h:24, text:[[S.body, "左手の 人さしゆびを F、右手の 人さしゆびを Jに 置きます。Fと Jの キーには 小さな 出っぱりが あるので、見なくても 指で 分かります。キーの 色は、その キーを 打つ 指の 色です。打ったら、指を もとの 場所に もどします。"]] },
  { zu:"zu1", h:24, text:[[S.body, "ローマ字は「子音 ＋ 母音」で 1つの 文字に なります。か ＝ k ＋ a、さ ＝ s ＋ a の ように、行の はじめの 文字（子音）に a・i・u・e・o を つけます。あ行は 母音だけで 打ちます。"]] }]);
zuPage(P[5], "図解 2・3", "にごる音と 小さい 文字", [
  { zu:"zu2", h:24, text:[[S.body, "にごる音は、子音が かわります。か行 k → が行 g、さ行 s → ざ行 z、た行 t → だ行 d、は行 h → ば行 b・ぱ行 p。「ん」は nを 2回 打つと 確実です。つぎが 子音の ときは 1回でも 入ります。"]] },
  { zu:"zu3", h:24, text:[[S.body, "小さい「っ」は、つぎの 子音を 2回 打ちます（きって ＝ kitte）。「きゃ」は kya の ように、間に y を 入れます。のばす音「ー」は、数字の 0の 右どなりの −（マイナス）の キーです。"]] }]);
zuPage(P[6], "図解 4・5", "文の 打ちかた", [
  { zu:"zu4", w:128, h:15, text:[[S.body, "「、」は , の キー、「。」は . の キーです。「は」「を」「へ」は、読みかたでは なく 書いて ある 文字の とおりに ha・wo・he と 打ちます。"]] },
  { zu:"zu5", w:128, h:15, text:[[S.body, "長い 文は、ことばの まとまりで 区切って 打ちます。速さより 正確さを 大切に します。"]] },
  { h:50, text:[[S.h2, "間違えやすい ところ"],
    [S.li, "・「し」は shi でも si でも 入る。「ち」は chi・ti、「つ」は tsu・tu、「ふ」は fu・hu、「じ」は ji・zi。"],
    [S.li, "・「おう」「こう」は ou・kou と、ひらがなの とおりに 打つ。o だけでは 入らない。"],
    [S.li, "・「ほんを」「かんい」の ように、「ん」の つぎが 母音や な行の ときは、nを かならず 2回 打つ。"],
    [S.li, "・手もとでは なく 画面を 見る。まよったら、光って いる キーと 赤い 丸の 指を 見る。"]] }]);

// ================= p8 漢字に へんかんして 打つ =================
pg = P[7]; header(pg, "入力の しかた 2", "漢字に 変換して 打つ 練習");
pic(pg, "画面/07 漢字に へんかんして 打つ.png", M, 42, 112, 63, { stroke:K.ink });
tf(pg, M + 116, 42, CW - 116, 63, [[S.h2, "切りかえかた"], [S.body, "タイトルの「せってい」で、入力の しかたを「漢字に 変換して 打つ」に します。ステージや 文は ローマ字の ときと 同じです。"], [S.body, "日本語入力を オンに して、わくの 中に 文を 入れます。"]]);
tf(pg, M, 107, CW, 61, [[S.h2, "すすめかた"],
  [S.li, "1　お手本の 文を 読む。下に 読みかたが 出ています。"],
  [S.li, "2　ローマ字で 読みを 打ち、スペースキーで 漢字に 変換する。"],
  [S.li, "3　お手本と 同じ 漢字に なったら、Enterキーで 決める。ちがう 漢字が 出たら、もういちど スペースキーを おして 選ぶ。"],
  [S.li, "4　文の おわりまで 入れたら、Enterキーか「こたえる！」を おす。"],
  [S.li, "5　お手本と 同じなら こうげき。ちがう ときは、ちがって いる 文字が 赤く なり、ハートが 1つ へります。直して もういちど 答えます。"]]);
pic(pg, "プレビュー/ゲーム_14_へんかんモード.png", M + 18, 169, 64, 36, { stroke:K.ink }); pic(pg, "プレビュー/ゲーム_15_へんかん_ちがい.png", M + 98, 169, 64, 36, { stroke:K.ink });
tf(pg, M + 18, 206, 74, 6, "入れる 前：わくに 文を 入れる", S.cap); tf(pg, M + 98, 206, 74, 6, "ちがう とき：ちがう 文字が 赤く なる", S.cap);
box(pg, M, 213, CW, 63, K.cream, 4, K.line, 1); pic(pg, "図版/enemy4.ai", M + 5, 226, 38, 38);
tf(pg, M + 48, 214.5, CW - 54, 60, [[S.h2, "先生へ"],
  [S.li, "・ローマ字で 打つ 練習で ステージ 3まで 進めるように なってから、変換の 練習に 入ると スムーズです。"],
  [S.li, "・文の 途中に ある 空白は、あっても なくても 正解に なります。"],
  [S.li, "・ほしの 数は、ちがう 文を 答えた 回数で 決まります。0回で 3つ、2回までは 2つです。"],
  [S.li, "・変換の 候補の 順番は パソコンに よって ちがいます。1回で 出ない ときは、文節を 短く 区切って 変換します。"]]);

// ================= p9 ローマ字の 表 =================
pg = P[8]; header(pg, "しりょう", "ローマ字の 表");
function rtable(x, y, rows, cw, rh, shadeFrom){
  var nc = rows[0].length, fr = pg.textFrames.add({ geometricBounds:gb(x, y, cw * nc + 1, rh * rows.length + 1) });
  var b = fr.insertionPoints[0].tables.add({ bodyRowCount:rows.length, columnCount:nc });
  for (var r = 0; r < rows.length; r++){ b.rows[r].autoGrow = false; b.rows[r].height = rh;
    for (var c = 0; c < nc; c++){ var ce = b.rows[r].cells[c]; b.columns[c].width = cw; ce.topInset = 0.3; ce.bottomInset = 0.3; ce.leftInset = 0.3; ce.rightInset = 0.3; ce.verticalJustification = VerticalJustification.CENTER_ALIGN;
      var v = rows[r][c]; ce.fillColor = K.white; if (r >= shadeFrom) ce.fillColor = K.sel; if (v[0] == ""){ ce.fillColor = K.cell; ce.insertionPoints[0].appliedParagraphStyle = S.kana; }
      else { ce.contents = v[0] + "\r" + v[1]; ce.paragraphs[0].appliedParagraphStyle = S.kana; ce.paragraphs[1].appliedParagraphStyle = S.roma; }
      var ed = ["topEdge", "bottomEdge", "leftEdge", "rightEdge"]; for (var i = 0; i < 4; i++){ ce[ed[i] + "StrokeWeight"] = "0.5pt"; ce[ed[i] + "StrokeColor"] = K.gray; } } }
  if (fr.overflows) log.push("表あふれ p" + pg.name); return fr;
}
tf(pg, M, 37, 106, 6, "ひらがな（水色は にごる音と ぱ行）", S.cap); tf(pg, M + 112, 37, 68, 6, "小さい「ゃ・ゅ・ょ」", S.cap);
rtable(M, 43, DR.roma.main, 21.2, 12.6, 10); rtable(M + 112, 43, DR.roma.you, 22.6, 12.6, 7);
box(pg, M + 112, 186, 68, 46, K.cream, 3, K.line, 1);
tf(pg, M + 115, 188, 62, 42, [[S.cap, "「・」の 右は べつの 打ちかた"], [S.note, "どちらで 打っても 正解に なります。じぶんが おぼえやすい ほうを 1つ 決めて、いつも 同じ 打ちかたに すると、速く なります。"]]);
tf(pg, M, 236, CW, 38, [[S.h2, "とくべつな 文字"], [S.li, "・小さい「っ」……つぎの 子音を 2回（がっこう ＝ gakkou）　・のばす音「ー」……−（マイナス）の キー"], [S.li, "・「、」……,（カンマ）の キー　・「。」…….（ピリオド）の キー　・「ん」……nn"]]);

// ================= p10〜14 紙のドリル =================
var SC = [K.green, K.purple, K.red, K.gold, K.blue], ST = DR.stages;
for (var s = 0; s < ST.length; s++){
  var St = ST[s]; pg = P[DRILL0 + s];
  box(pg, -3, -3, PW + 6, 47, K.navy); box(pg, -3, 41, PW + 6, 3, SC[s]);
  circ(pg, M + 10, 17, 10, K.red).strokeColor = K.white; var sb = pg.textFrames.add({ geometricBounds:gb(M, 10, 20, 14) }); sb.contents = String(St.id); setp(sb.parentStory.paragraphs[0], { appliedParagraphStyle:S.badge, pointSize:"26pt", leading:"26pt" }); sb.textFramePreferences.verticalJustification = VerticalJustification.CENTER_ALIGN;
  tf(pg, M + 24, 5, 110, 6, "紙のドリル　ステージ " + St.id + "　ローマ字で 書こう", S.h1s); tf(pg, M + 24, 10, 115, 12, St.name, S.stg);
  tf(pg, M + 24, 23, 124, 17, [[S.stgS, "まもの：" + St.enemy], [S.stgS, St.theme]]);
  circ(pg, PW - M - 19, 20, 19, K.white); pic(pg, "図版/" + St.img + ".ai", PW - M - 36, 3, 34, 34);
  box(pg, M, 47, CW, 15, K.cream, 3, K.line, 1); box(pg, M + 3, 50.5, 18, 8, K.red, 4); tf(pg, M + 3, 50.5, 18, 8, "きまり", S.th, { vc:true }); var rt = tf(pg, M + 25, 47, CW - 27, 15, St.rule, S.rule, { vc:true }); rt.parentStory.paragraphs[0].pointSize = "11pt"; rt.parentStory.paragraphs[0].leading = "15pt";
  var top = 65, i, Q, x, y, h;
  if (St.kind == "word"){ var cw = (CW - 8) / 3, ch = (PH - 31 - top) / 4;
    for (i = 0; i < St.list.length; i++){ Q = St.list[i]; x = M + (i % 3) * (cw + 4); y = top + Math.floor(i / 3) * ch; h = ch - 3;
      box(pg, x, y, cw, h, K.white, 3, K.line, 1); circ(pg, x + 6, y + 6, 4, K.navy); tf(pg, x + 1, y + 3, 10, 6, String(i + 1), S.badge, { vc:true }).parentStory.paragraphs[0].pointSize = "12pt";
      tf(pg, x + 2, y + 7, cw - 4, 12, Q.t, S.word, { vc:true }); tf(pg, x + 2, y + 20, cw - 4, 6, Q.k, S.yomi, { vc:true });
      tf(pg, x + 4, y + h - 19.5, 30, 4, "ローマ字", S.lab); box(pg, x + 4, y + h - 15, cw - 8, 11.5, K.cream, 2, K.ink, 1); } }
  else { var ch2 = (PH - 31 - top) / St.list.length;
    for (i = 0; i < St.list.length; i++){ Q = St.list[i]; y = top + i * ch2; h = ch2 - 3;
      box(pg, M, y, CW, h, K.white, 3, K.line, 1); circ(pg, M + 7, y + 7, 4, K.navy); tf(pg, M + 2, y + 4, 10, 6, String(i + 1), S.badge, { vc:true }).parentStory.paragraphs[0].pointSize = "12pt";
      tf(pg, M + 14, y + 1.5, CW - 18, 8, Q.t, S.sent, { vc:true }); tf(pg, M + 14, y + 8.8, CW - 18, 5.5, Q.k, S.yomiL, { vc:true });
      tf(pg, M + 5, y + h - 14.9, 30, 4, "ローマ字", S.lab); box(pg, M + 5, y + h - 11.2, CW - 10, 8.6, K.cream, 2, K.ink, 1); } }
  pill(pg, PW - M - 62, PH - 28.5, 62, 9, "こたえは 15ページ ▶", K.red, ANS);
  tf(pg, M, PH - 27.5, 100, 8, "名前（　　　　　　　　　　　）　月　　日", S.note);
}

// ================= p15 こたえ =================
pg = ANS; header(pg, "こたえ", "紙のドリルの こたえ");
try { S.ans.tabStops.add({ position:7, alignment:TabStopAlignment.LEFT_ALIGN }); } catch(e){ log.push("タブ不可 " + e.message); }
setp(S.ans, { pointSize:"9.5pt", leading:"13.6pt", leftIndent:7, firstLineIndent:-7 });
try { S.ans.nestedGrepStyles.add({ appliedCharacterStyle:csRed, grepExpression:"(?<=\\t)[a-z][-a-z,. ]*" }); } catch(e){}
try { csRed.appliedFont = fN; } catch(e){}
var ap = [];
for (var s = 0; s < 5; s++){ ap.push([S.ansH, "ステージ " + ST[s].id + "　" + ST[s].name]); for (var i = 0; i < ST[s].list.length; i++) ap.push([S.ans, (i + 1) + "\t" + ST[s].list[i].r]); }
setp(S.ans, { leading:"12.4pt" }); setp(S.ansH, { leading:"15pt", spaceBefore:2 });
tf(pg, M, 38, CW, 178, ap);
box(pg, M, 218, CW, 48, K.cream, 4, K.line, 1);
tf(pg, M + 6, 219, CW - 12, 46, [[S.h2, "まるつけの しかた"],
  [S.li, "・si・ti・tu・hu・zi、sya・tya・zya などの べつの 打ちかたで 書いて いても 正解です。"],
  [S.li, "・「ん」は、つぎが 子音の ときは n 1つでも 正解です（denwa など）。つぎが 母音・な行・や行の ときは nn と 書きます。"],
  [S.li, "・こたえの 空白は、読みやすく する ための ものです。書いて なくても 正解です。"]]);
for (var s = 0; s < ST.length; s++) pill(pg, M + s * 36.4, PH - 27, 34, 8.5, "ステージ " + ST[s].id + " へ", K.navy, P[DRILL0 + s]);

// ================= p16 きろく・奥付 =================
pg = P[15]; header(pg, "きろく", "学習の きろく");
var tfr = pg.textFrames.add({ geometricBounds:gb(M, 42, CW, 100) });
var tb = tfr.insertionPoints[0].tables.add({ bodyRowCount:6, columnCount:5 });
var heads = ["ステージ", "やった日", "ほし", "正しさ・速さ", "メモ"], wd = [56, 24, 28, 34, 38];
for (var c = 0; c < 5; c++){ tb.columns[c].width = wd[c]; var ce = tb.rows[0].cells[c]; ce.contents = heads[c]; ce.fillColor = K.navy; ce.paragraphs[0].appliedParagraphStyle = S.th; }
for (var r = 1; r <= 5; r++){ tb.rows[r].height = 15; tb.rows[r].cells[0].contents = ST[r-1].id + "　" + ST[r-1].name; tb.rows[r].cells[2].contents = "☆ ☆ ☆"; tb.rows[r].cells[3].contents = "　　%　　　打";
  for (var c = 0; c < 5; c++){ tb.rows[r].cells[c].insertionPoints[0].appliedParagraphStyle = S.td; tb.rows[r].cells[c].verticalJustification = VerticalJustification.CENTER_ALIGN; } }
tb.rows[0].height = 9; for (var c = 0; c < 5; c++) tb.rows[0].cells[c].verticalJustification = VerticalJustification.CENTER_ALIGN;
box(pg, M, 150, CW, 122, K.cream, 4, K.line, 1);
tf(pg, M + 6, 154, CW - 12, 114, [[S.h2, "このドリルの つくり"],
  [S.li, "・Illustrator：ゆうしゃ・まもの 5体・左右の 手・アイコン・図解 6枚・ロゴ"], [S.li, "・Photoshop：タイトル・地図・ステージ 5つの 背景"],
  [S.li, "・XD：画面の 構成（9画面）と、色・文字・部品の 見本"], [S.li, "・InDesign：この ガイドと 紙のドリルの 組版、リンクつき PDF"], [S.li, "・InCopy：文章の 校正（ことばの 表記を 画面と そろえる）"],
  [S.li, "・Adobe Fonts：FOT-UD丸ゴ_ラージ Pr6N（本文）、DNP 秀英明朝 Pr6（ロゴ）、Montserrat（ローマ字・数字）"],
  [S.h2, "ご注意"],
  [S.body, "キーボードの 図は、日本語の キーボードの 文字と 数字の 段だけを かんたんに 表した ものです。記号の 場所は キーボードに よって ちがう ことが あります。「速さ」は、文を 打って いた 時間から 出した、1分間あたりの 打った キーの 数です。"],
  [S.note, "もじうちクエスト　2026年12月　第4版"]]);

// しおり
bm("表紙", P[0]); bm("このドリルについて", P[1]); bm("あそびかた", P[2]); bm("画面の 見かた", P[3]); bm("ホームポジションと ローマ字の きまり", P[4]); bm("にごる音と 小さい 文字", P[5]); bm("文の 打ちかた", P[6]); bm("漢字に へんかんして 打つ", P[7]); bm("ローマ字の 表", P[8]);
for (var s = 0; s < ST.length; s++) bm("紙のドリル ステージ " + ST[s].id, P[DRILL0 + s]);
bm("こたえ", ANS); bm("学習の きろく", P[15]);

var over = []; for (var i = 0; i < doc.textFrames.length; i++){ if (doc.textFrames[i].overflows) over.push((doc.textFrames[i].parentPage ? doc.textFrames[i].parentPage.name : "?") + ":" + doc.textFrames[i].contents.substr(0, 10)); }
doc.save(File(ROOT + "/" + NAME + ".indd"));
"OK " + doc.pages.length + "ページ リンク=" + HN + (over.length ? " あふれ=" + over.join(" / ") : " あふれなし") + (log.length ? "\n" + log.join("\n") : "");

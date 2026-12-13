// InCopy で InCopy原稿/*.icml を1つずつ開き、表記をそろえて保存する（校正）
// ・ゲームの画面と同じ ことば（へんかん・正しさ・まちがい・こたえ・えらぶ）に そろえる
// ・「出来る」「下さい」「全て」を ひらがなに、全角の数字・％を 半角に、2つ続いた空白を 1つにする
// ・ことばの間の空白（分かち書き）は 読みやすさのために わざと入れているので 残す
// 結果は InCopy原稿/校正レポート.txt に書く。実行後に「反映と書き出し_InDesign.jsx」を実行する。
#target incopy
var ROOT = File($.fileName).parent.fsName;
var DIR = Folder(ROOT + "/InCopy原稿");
app.scriptPreferences.userInteractionLevel = UserInteractionLevels.NEVER_INTERACT;
try { if (!app.userName || app.userName.indexOf("不明") >= 0 || app.userName == "") app.userName = "もじうちクエスト 校正"; } catch(e){}
try { app.userName = "もじうちクエスト 校正"; } catch(e){}

var RULES = [   // [名前, GREP, 置きかえ（null は全角→半角）]
  ["変換→へんかん（画面の表記）", "変換", "へんかん"],
  ["正確さ→正しさ（画面の表記）", "正確さ", "正しさ"],
  ["間違→まちが（画面の表記）", "間違", "まちが"],
  ["答え→こたえ（画面の表記）", "答え", "こたえ"],
  ["選ぶ→えらぶ（画面の表記）", "選(?=[ばびぶべんぼ])", "えら"],
  ["出来る→できる", "出来(?=[るないますた])", "でき"],
  ["下さい→ください", "下さい", "ください"],
  ["全て→すべて", "全て", "すべて"],
  ["2つ続いた空白→1つ", "\\x20{2,}", " "],
  ["～→〜", "～", "〜"],
  ["全角数字→半角", "[０-９]", null],
  ["全角英字→半角", "[Ａ-Ｚａ-ｚ]", null]
];
function zen2han(s){ return s.replace(/[０-９Ａ-Ｚａ-ｚ]/g, function(c){ return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); }); }

var files = DIR.getFiles("*.icml"); files.sort();
var rep = [], total = {}, chars = 0, changedFiles = 0, err = [];
for (var r=0;r<RULES.length;r++) total[RULES[r][0]] = 0;
for (var i=0;i<files.length;i++){
  var doc;
  try { doc = app.open(files[i], false); } catch(e){ err.push("開けない " + files[i].name + ": " + e.message); continue; }
  try {
    var st = doc.stories[0];
    try { if (st.lockState == LockStateValues.CHECKED_IN_STORY) st.checkOut(); } catch(e){ err.push("チェックアウト不可 " + decodeURI(files[i].name) + ": " + e.message); }
    var hits = [];
    for (var r=0;r<RULES.length;r++){
      app.findGrepPreferences = NothingEnum.NOTHING; app.changeGrepPreferences = NothingEnum.NOTHING;
      app.findGrepPreferences.findWhat = RULES[r][1];
      var found = st.findGrep();
      if (!found.length) continue;
      if (RULES[r][2] === null){ for (var k=found.length-1;k>=0;k--) found[k].contents = zen2han(found[k].contents); }
      else { app.changeGrepPreferences.changeTo = RULES[r][2]; st.changeGrep(); }
      total[RULES[r][0]] += found.length; hits.push(RULES[r][0] + " " + found.length);
    }
    app.findGrepPreferences = NothingEnum.NOTHING; app.changeGrepPreferences = NothingEnum.NOTHING;
    var len = st.characters.length; chars += len;
    try { if (st.lockState == LockStateValues.CHECKED_OUT_STORY) st.checkIn(); } catch(e){}
    doc.save();
    if (hits.length) changedFiles++;
    rep.push(decodeURI(files[i].name) + "\t" + len + "字\t" + (hits.length ? hits.join("、") : "直しなし"));
  } catch(e){ err.push("処理エラー " + decodeURI(files[i].name) + ": " + e.message + " (line " + e.line + ")"); }
  try { doc.close(SaveOptions.NO); } catch(e){}
}
var sum = []; for (var k in total) sum.push(k + "：" + total[k] + " か所");
var out = File(DIR.fsName + "/校正レポート.txt"); out.encoding = "UTF-8"; out.lineFeed = "Unix"; out.open("w");
out.writeln("もじうちクエスト ガイドと紙のドリル　InCopy 校正レポート（" + new Date().toLocaleString() + "）");
out.writeln("原稿 " + files.length + " 本・合計 " + chars + " 字・直した原稿 " + changedFiles + " 本");
out.writeln(""); out.writeln("【ルール別】"); out.writeln(sum.join("\n"));
out.writeln(""); out.writeln("【原稿別】"); out.writeln(rep.join("\n"));
if (err.length){ out.writeln(""); out.writeln("【エラー】"); out.writeln(err.join("\n")); }
out.close();
"OK 原稿=" + files.length + " 直した=" + changedFiles + " 字数=" + chars + "\n" + sum.join("\n") + (err.length ? "\nERR:\n" + err.slice(0,5).join("\n") : "");

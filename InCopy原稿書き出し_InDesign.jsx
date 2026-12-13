// ガイドと紙のドリルの文章を InCopy 原稿（InCopy原稿/*.icml）として書き出し、.indd にリンクする
// 組版スクリプトのあとに実行する。InCopy で .icml（または .indd）を開くと、レイアウトのまま文章を直せる。
#target indesign
var ROOT = File($.fileName).parent.fsName;
var NAME = "もじうちクエスト_ガイドと紙のドリル.indd";
app.scriptPreferences.userInteractionLevel = UserInteractionLevels.NEVER_INTERACT;
var d; try { d = app.documents.itemByName(NAME); d.name; } catch(e){ d = app.open(File(ROOT + "/" + NAME)); }
var dir = Folder(ROOT + "/InCopy原稿"); if (!dir.exists) dir.create();
var old = dir.getFiles("*.icml"); for (var i=0;i<old.length;i++) old[i].remove();
var n = 0, skip = 0, log = [];
for (var s = 0; s < d.stories.length; s++){
  var st = d.stories[s];
  if (st.textContainers.length == 0){ skip++; continue; }
  var pg = st.textContainers[0].parentPage;
  if (!pg || pg.parent.constructor.name == "MasterSpread"){ skip++; continue; }
  var plain = st.contents.replace(/[\s\r\n]/g, "");
  if (plain.length < 6){ skip++; continue; }          // 丸数字などの短い文字は書き出さない
  try { if (st.itemLink && st.itemLink.isValid){ n++; continue; } } catch(e){}
  var head = st.contents.replace(/[\r\n\t﻿]/g, " ").replace(/[\/\\:*?"<>|*]/g, "").replace(/^\s+/, "").substr(0, 14);
  var f = File(dir.fsName + "/p" + ("0" + pg.name).slice(-2) + "_" + ("00" + (s + 1)).slice(-3) + "_" + head + ".icml");
  try { st.exportFile(ExportFormat.INCOPY_MARKUP, f); n++; } catch(e){ log.push("書き出し失敗 " + head + ": " + e.message); }
}
d.save();
"OK 書き出し=" + n + " 対象外=" + skip + (log.length ? "\n" + log.join("\n") : "");

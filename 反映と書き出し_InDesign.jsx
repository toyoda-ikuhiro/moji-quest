// InCopy で直した原稿（InCopy原稿/*.icml）を .indd に反映し、PDF を書き出す
//   _印刷用.pdf（紙のドリルを 印刷する）／_電子版.pdf（もくじ・こたえへの リンクと しおり つき）／プレビュー/ガイド_p01.jpg〜
#target indesign
var ROOT = File($.fileName).parent.fsName;
var NAME = "もじうちクエスト_ガイドと紙のドリル";
app.scriptPreferences.userInteractionLevel = UserInteractionLevels.NEVER_INTERACT;
var d; try { d = app.documents.itemByName(NAME + ".indd"); d.name; } catch(e){ d = app.open(File(ROOT + "/" + NAME + ".indd")); }
var upd = 0, miss = [], over = [];
for (var i = 0; i < d.links.length; i++){
  var L = d.links[i];
  if (L.status == LinkStatus.LINK_OUT_OF_DATE){ try { L.update(); upd++; } catch(e){ miss.push(L.name + ": " + e.message); } }
  else if (L.status == LinkStatus.LINK_MISSING) miss.push("リンク切れ " + L.name);
}
for (var s = 0; s < d.stories.length; s++){ try { var tc = d.stories[s].textContainers; if (tc.length && tc[tc.length-1].overflows) over.push("p" + tc[0].parentPage.name + " " + d.stories[s].contents.substr(0, 12)); } catch(e){} }
d.save();
var pre = null, names = ["[高品質印刷]", "[High Quality Print]"];
for (var i = 0; i < names.length; i++){ try { pre = app.pdfExportPresets.itemByName(names[i]); pre.name; break; } catch(e){ pre = null; } }
with (app.pdfExportPreferences){ pageRange = PageRange.ALL_PAGES; exportReaderSpreads = false; includeBookmarks = true; viewPDF = false; }
var pdf = File(ROOT + "/" + NAME + "_印刷用.pdf");
if (pre) d.exportFile(ExportFormat.PDF_TYPE, pdf, false, pre); else d.exportFile(ExportFormat.PDF_TYPE, pdf, false);
var ebook = File(ROOT + "/" + NAME + "_電子版.pdf");
with (app.interactivePDFExportPreferences){
  pageRange = PageRange.ALL_PAGES; exportReaderSpreads = false; includeStructure = true;
  try { pdfMagnification = PdfMagnificationOptions.FIT_PAGE; } catch(e){}
  try { pdfDisplayTitle = PdfDisplayTitleOptions.DISPLAY_DOCUMENT_TITLE; } catch(e){}
  try { includeBookmarks = true; } catch(e){}
  try { exportResolution = 144; } catch(e){}
  try { pdfJPEGQuality = PDFJPEGQualityOptions.HIGH; } catch(e){}
  viewPDF = false;
}
d.exportFile(ExportFormat.INTERACTIVE_PDF, ebook, false);
var PV = Folder(ROOT + "/プレビュー"); if (!PV.exists) PV.create();
with (app.jpegExportPreferences){ jpegExportRange = ExportRangeOrAllPages.EXPORT_RANGE; exportResolution = 90; exportingSpread = false; jpegQuality = JPEGOptionsQuality.HIGH; }
for (var p = 0; p < d.pages.length; p++){ app.jpegExportPreferences.pageString = d.pages[p].name; d.exportFile(ExportFormat.JPG, File(PV + "/ガイド_p" + (p < 9 ? "0" : "") + (p + 1) + ".jpg"), false); }
d.save();
"OK リンク更新=" + upd + " 印刷用=" + (pdf.exists ? Math.round(pdf.length/1024) + "KB" : "なし") + " 電子版=" + (ebook.exists ? Math.round(ebook.length/1024) + "KB" : "なし") + (miss.length ? "\n問題: " + miss.join(" / ") : "") + (over.length ? "\nあふれ: " + over.join(" / ") : " あふれなし");

// ローマ字入力の判定（「し」= shi / si のように、どちらの 打ちかたでも 正解にする）
(function (root) {
  "use strict";
  var T = { "あ":"a","い":"i","う":"u wu","え":"e","お":"o","か":"ka ca","き":"ki","く":"ku cu qu","け":"ke","こ":"ko co","さ":"sa","し":"shi si ci","す":"su","せ":"se ce","そ":"so",
    "た":"ta","ち":"chi ti","つ":"tsu tu","て":"te","と":"to","な":"na","に":"ni","ぬ":"nu","ね":"ne","の":"no","は":"ha","ひ":"hi","ふ":"fu hu","へ":"he","ほ":"ho",
    "ま":"ma","み":"mi","む":"mu","め":"me","も":"mo","や":"ya","ゆ":"yu","よ":"yo","ら":"ra","り":"ri","る":"ru","れ":"re","ろ":"ro","わ":"wa","を":"wo",
    "が":"ga","ぎ":"gi","ぐ":"gu","げ":"ge","ご":"go","ざ":"za","じ":"ji zi","ず":"zu","ぜ":"ze","ぞ":"zo","だ":"da","ぢ":"di","づ":"du","で":"de","ど":"do",
    "ば":"ba","び":"bi","ぶ":"bu","べ":"be","ぼ":"bo","ぱ":"pa","ぴ":"pi","ぷ":"pu","ぺ":"pe","ぽ":"po",
    "きゃ":"kya","きゅ":"kyu","きょ":"kyo","しゃ":"sha sya","しゅ":"shu syu","しょ":"sho syo","ちゃ":"cha tya cya","ちゅ":"chu tyu cyu","ちょ":"cho tyo cyo","にゃ":"nya","にゅ":"nyu","にょ":"nyo",
    "ひゃ":"hya","ひゅ":"hyu","ひょ":"hyo","みゃ":"mya","みゅ":"myu","みょ":"myo","りゃ":"rya","りゅ":"ryu","りょ":"ryo","ぎゃ":"gya","ぎゅ":"gyu","ぎょ":"gyo",
    "じゃ":"ja zya jya","じゅ":"ju zyu jyu","じょ":"jo zyo jyo","びゃ":"bya","びゅ":"byu","びょ":"byo","ぴゃ":"pya","ぴゅ":"pyu","ぴょ":"pyo",
    "ふぁ":"fa","ふぃ":"fi","ふぇ":"fe","ふぉ":"fo","てぃ":"thi","でぃ":"dhi","うぃ":"wi","うぇ":"we","しぇ":"she sye","じぇ":"je zye","ちぇ":"che tye",
    "ぁ":"xa la","ぃ":"xi li","ぅ":"xu lu","ぇ":"xe le","ぉ":"xo lo","ゃ":"xya lya","ゅ":"xyu lyu","ょ":"xyo lyo","っ":"xtu ltu xtsu ltsu","ー":"-","、":",","。":".","ん":"nn xn" };
  function kata2hira(s) { return s.replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); }); }
  function opts(k) { return T[k] ? T[k].split(" ") : null; }
  // かな → かたまり（1つの かたまり = つづけて 打つ ローマ字）。空白は 打たない
  function parse(kana) {
    var s = kata2hira(kana), out = [], i = 0;
    while (i < s.length) {
      var c = s[i];
      if (c === " " || c === "　") { out.push({ k: c, space: true }); i++; continue; }
      var two = s.substr(i, 2), o;
      if (c === "っ" && i + 1 < s.length) {   // 小さい「っ」は つぎの 子音を 2回
        var n2 = s.substr(i + 1, 2), nk = T[n2] && n2.length === 2 ? n2 : s[i + 1], no = opts(nk);
        if (no && /^[bcdfghjklmpqrstvwxyz]/.test(no[0]) && nk !== "ん") {
          o = no.map(function (x) { return x[0] + x; }); no.forEach(function (x) { o.push("xtu" + x); o.push("ltu" + x); });
          out.push({ k: c + nk, opts: o }); i += 1 + nk.length; continue; }
      }
      if (two.length === 2 && T[two]) {
        o = opts(two).slice(); var a = opts(two[0]), b = opts(two[1]); a.forEach(function (x) { b.forEach(function (y) { o.push(x + y); }); });
        out.push({ k: two, opts: o }); i += 2; continue; }
      if (!T[c]) throw new Error("ローマ字に できない 文字：" + c + "（" + kana + "）");
      out.push({ k: c, opts: opts(c).slice(), n: c === "ん" }); i++;
    }
    // 「ん」は、つぎが 母音・や行・な行で なければ n 1回でも よい（文の さいごは nn）
    for (var j = 0; j < out.length; j++) { if (!out[j].n) continue; var nx = null; for (var m = j + 1; m < out.length; m++) if (!out[m].space) { nx = out[m]; break; }
      if (nx && nx.opts.every(function (x) { return "aiueoyn".indexOf(x[0]) < 0; })) out[j].opts.unshift("n"); }
    return out;
  }
  function hepburn(kana) { return parse(kana).map(function (c) { return c.space ? " " : c.opts[0]; }).join(""); }
  function Typer(kana) { this.ch = parse(kana); this.i = 0; this.buf = ""; this.done = []; this.absorb = false; this.keys = 0; this.miss = 0; this._skip(); }
  Typer.prototype._skip = function () { while (this.i < this.ch.length && this.ch[this.i].space) { this.done.push(""); this.i++; } this.c = this.i < this.ch.length ? this.ch[this.i].opts.slice() : []; };
  Typer.prototype.finished = function () { return this.i >= this.ch.length; };
  // 1文字 打つ。返り値：{ ok, chunk（かたまりが 完成）, end（文が 完成） }
  Typer.prototype.key = function (k) {
    if (this.finished()) return { ok: false, end: true };
    if (this.absorb && k === "n") { this.absorb = false; this.keys++; for (var p = this.i - 1; p >= 0; p--) if (!this.ch[p].space) { this.done[p] = "nn"; break; } return { ok: true }; }
    var b = this.buf + k, c = this.c.filter(function (o) { return o.indexOf(b) === 0; });
    if (!c.length) { this.miss++; return { ok: false }; }
    this.absorb = false; this.keys++; this.buf = b; this.c = c;
    if (c.indexOf(b) >= 0) { this.absorb = this.ch[this.i].n && b === "n"; this.done.push(b); this.i++; this.buf = ""; this._skip(); return { ok: true, chunk: true, end: this.finished() }; }
    return { ok: true };
  };
  // 画面用：かたまりごとの { k, typed, rest, state } と、つぎに 打つ 文字
  Typer.prototype.view = function () {
    var me = this, list = this.ch.map(function (c, j) { if (c.space) return { k: c.k, space: true };
      if (j < me.i) return { k: c.k, typed: me.done[j], rest: "", state: "done" };
      if (j === me.i) return { k: c.k, typed: me.buf, rest: me.c[0].slice(me.buf.length), state: "now" };
      return { k: c.k, typed: "", rest: c.opts[0], state: "yet" }; });
    var now = list[this.i]; return { list: list, next: now ? now.rest[0] : "" };
  };
  Typer.prototype.total = function () { return this.ch.reduce(function (s, c) { return s + (c.space ? 0 : c.opts[0].length); }, 0); };
  var api = { parse: parse, hepburn: hepburn, Typer: Typer, kata2hira: kata2hira };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Romaji = api;
})(this);

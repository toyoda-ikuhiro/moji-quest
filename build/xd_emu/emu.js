// Adobe XD プラグイン API のごく一部をブラウザでまねる（画面のプレビュー画像を作るため・プラグインの動作確認のため）
(function () {
  const FONT_FILES = window.__FONT_FILES;  // { "FOT-UDKakugo_Large Pr6N|R": "file:///...otf", ... }
  const fontCss = {}; let fi = 0;
  const missing = new Set();
  function cssFamily(fam, sty) { const k = fam + "|" + sty; if (fontCss[k]) return fontCss[k]; missing.add(k); return "sans-serif"; }
  const stage = document.getElementById("stage");
  const meas = document.getElementById("meas");
  const LOG = window.__xdlog = [];
  class Color { constructor(v, a) { this.value = v; this.a = a == null ? 1 : a; } css() { const h = this.value.replace("#", ""); const r = parseInt(h.substr(0, 2), 16), g = parseInt(h.substr(2, 2), 16), b = parseInt(h.substr(4, 2), 16); return `rgba(${r},${g},${b},${this.a})`; } }
  class ImageFill { constructor(entry) { this.url = entry.url; this.entry = entry; } }
  class Shadow { constructor(x, y, b, c, v) { this.x = x; this.y = y; this.blur = b; this.color = c; this.visible = v; } }
  class Node {
    constructor() { this.tx = 0; this.ty = 0; this.parent = null; this.children = []; this._name = ""; this.el = document.createElement("div"); this.el.className = "n"; }
    get name() { return this._name; } set name(v) { this._name = v; this.el.dataset.name = v; }
    get localBounds() { return { x: 0, y: 0, width: this.bw(), height: this.bh() }; }
    get boundsInParent() { const l = this.localBounds; return { x: this.tx + l.x, y: this.ty + l.y, width: l.width, height: l.height }; }
    bw() { return 0; } bh() { return 0; }
    placeInParentCoordinates(reg, pt) { this.tx = pt.x - reg.x; this.ty = pt.y - reg.y; this.sync(); }
    moveInParentCoordinates(dx, dy) { this.tx += dx; this.ty += dy; this.sync(); }
    addChild(n) { n.parent = this; this.children.push(n); const host = this.host ? this.host() : this.el; host.appendChild(n.el); n.render(); n.sync(); }
    removeFromParent() { if (!this.parent) return; const i = this.parent.children.indexOf(this); if (i >= 0) this.parent.children.splice(i, 1); this.el.remove(); this.parent = null; }
    sync() { this.el.style.left = this.tx + "px"; this.el.style.top = this.ty + "px"; }
    render() {}
  }
  class Shape extends Node {
    constructor() { super(); this.fillEnabled = true; this.strokeEnabled = false; this.strokeWidth = 1; this.radii = null; this.shadow = null; this.fill = null; this.stroke = null; }
    setAllCornerRadii(r) { this.radii = { topLeft: r, topRight: r, bottomRight: r, bottomLeft: r }; }
    set cornerRadii(v) { this.radii = v; } get cornerRadii() { return this.radii; }
    render() {
      const s = this.el.style; s.width = this.bw() + "px"; s.height = this.bh() + "px";
      if (this.fillEnabled && this.fill) { if (this.fill instanceof ImageFill) { s.backgroundImage = `url("${this.fill.url}")`; s.backgroundSize = "cover"; s.backgroundPosition = "center"; } else s.background = this.fill.css(); }
      const sh = []; if (this.shadow && this.shadow.visible) sh.push(`${this.shadow.x}px ${this.shadow.y}px ${this.shadow.blur}px ${this.shadow.color.css()}`);
      if (this.strokeEnabled && this.stroke) sh.push(`inset 0 0 0 ${this.strokeWidth}px ${this.stroke.css()}`);
      s.boxShadow = sh.join(",");
      if (this.radii) s.borderRadius = `${this.radii.topLeft}px ${this.radii.topRight}px ${this.radii.bottomRight}px ${this.radii.bottomLeft}px`;
      if (this.isEllipse) s.borderRadius = "50%";
    }
  }
  class Rectangle extends Shape { constructor() { super(); this.width = 0; this.height = 0; this.el.dataset.kind = "rect"; } bw() { return this.width; } bh() { return this.height; } }
  class Ellipse extends Shape { constructor() { super(); this.radiusX = 0; this.radiusY = 0; this.isEllipse = true; this.el.dataset.kind = "ellipse"; } bw() { return this.radiusX * 2; } bh() { return this.radiusY * 2; } }
  class Line extends Shape { constructor() { super(); this.p = [0, 0, 0, 0]; this.el.dataset.kind = "line"; } setStartEnd(a, b, c, d) { this.p = [a, b, c, d]; } bw() { return Math.abs(this.p[2] - this.p[0]) || this.strokeWidth; } bh() { return Math.abs(this.p[3] - this.p[1]) || this.strokeWidth; }
    render() { const s = this.el.style; s.width = this.bw() + "px"; s.height = this.bh() + "px"; s.background = this.stroke ? this.stroke.css() : "#000"; } }
  class Text extends Node {
    constructor() { super(); this._text = ""; this.sr = [{}]; this.lineSpacing = 0; this.box = null; this.align = "left"; this.el.dataset.kind = "text"; }
    get text() { return this._text; } set text(v) { this._text = v; }
    set styleRanges(v) { this.sr = v; } get styleRanges() { return this.sr; }
    set layoutBox(v) { this.box = v; } set areaBox(v) { this.box = v; }
    set textAlign(v) { this.align = v; }
    applyStyle(el) {
      const r = this.sr[0] || {}; const s = el.style;
      s.fontFamily = `"${cssFamily(r.fontFamily, r.fontStyle)}"`; s.fontSize = (r.fontSize || 16) + "px"; s.color = r.fill ? r.fill.css() : "#000";
      s.lineHeight = (this.lineSpacing || Math.round((r.fontSize || 16) * 1.5)) + "px"; s.letterSpacing = ((r.charSpacing || 0) / 1000) + "em";
      s.whiteSpace = this.box ? "pre-wrap" : "pre"; s.textAlign = this.align; s.wordBreak = "normal"; s.lineBreak = "strict";
      if (this.box) s.width = this.box.width + "px"; else s.width = "auto";
      el.textContent = this._text;
    }
    measure() { const m = document.createElement("div"); m.style.position = "absolute"; this.applyStyle(m); meas.appendChild(m); const r = { w: this.box ? this.box.width : m.getBoundingClientRect().width, h: m.getBoundingClientRect().height }; m.remove(); return r; }
    bw() { return this.measure().w; } bh() { return this.measure().h; }
    render() { this.applyStyle(this.el); }
    get fontSize() { return (this.sr[0] || {}).fontSize; }
  }
  Text.AUTO_HEIGHT = "autoHeight"; Text.FIXED_HEIGHT = "fixed"; Text.POINT = "point"; Text.ALIGN_LEFT = "left"; Text.ALIGN_CENTER = "center"; Text.ALIGN_RIGHT = "right";
  class Group extends Node { constructor(items) { super(); this.items = items; this.el.dataset.kind = "group"; } }
  class Artboard extends Node {
    constructor() { super(); this.width = 0; this.height = 0; this.fill = null; this.el.className = "ab"; }
    bw() { return this.width; } bh() { return this.height; }
    render() { const s = this.el.style; s.width = this.width + "px"; s.height = this.height + "px"; s.background = this.fill ? this.fill.css() : "#fff"; }
  }
  const root = { children: [], addChild(n) { n.parent = root; root.children.push(n); stage.appendChild(n.el); n.render(); n.sync(); } };
  const selection = { _items: [], get items() { return this._items; }, set items(v) { this._items = v || []; } };
  const commands = { group() { const g = new Group(selection.items.slice()); selection.items = [g]; } };
  const GraphicNode = { INNER_STROKE: "inner", OUTER_STROKE: "outer", CENTER_STROKE: "center" };
  // ファイル（プラグインフォルダ・データフォルダ）
  function mkFolder(name, path, tree) {
    return { name, isFolder: true, isFile: false, nativePath: path,
      async getEntry(n) { const t = tree[n]; if (!t) throw new Error("no entry " + n); return t.isFile ? t : mkFolder(n, path + "/" + n, t.children); },
      async getEntries() { return Object.keys(tree).map(k => tree[k].isFile ? tree[k] : mkFolder(k, path + "/" + k, tree[k].children)); },
      async createFolder(n) { tree[n] = { children: {} }; return mkFolder(n, path + "/" + n, tree[n].children); },
      async createFile(n) { const f = { name: n, isFile: true, isFolder: false, nativePath: path + "/" + n, async write(s) { LOG.push("write " + n + ":\n" + s); } }; tree[n] = f; return f; } };
  }
  const pluginTree = window.__PLUGIN_TREE;  // { assets: { children: { icon: { children: { "a.png": {isFile,url,name} } } } } }
  const dataTree = {};
  const fsmod = { storage: { localFileSystem: { async getPluginFolder() { return mkFolder("plugin", "/plugin", pluginTree); }, async getDataFolder() { return mkFolder("data", "/data", dataTree); } } } };
  const application = { RenditionType: { PNG: "png" }, async createRenditions(rs) { window.__renditions = rs.map(r => ({ name: r.node.name, file: r.outputFile.name })); return rs; } };
  const assets = { colors: { get() { return []; }, add(a) { window.__assetColors = a.length; return a.length; } }, characterStyles: { get() { return []; }, add(a) { window.__assetStyles = a.length; return a.length; } } };
  const scenegraph = { Artboard, Rectangle, Ellipse, Text, Color, Line, ImageFill, Shadow, GraphicNode, Group, root, selection };
  window.__xd = { modules: { scenegraph, commands, application, uxp: fsmod, assets }, missingFonts: missing, root };
  window.__defineFont = function (key, url) { const fam = "xdf" + (fi++); fontCss[key] = fam; const ff = new FontFace(fam, `url("${url}")`); document.fonts.add(ff); return ff.load(); };
  window.__runPlugin = async function (src, tokensSrc, cmd) {
    const tk = { exports: {} }; new Function("module", "exports", tokensSrc)(tk, tk.exports);
    const req = n => { if (n === "./tokens.js") return tk.exports; if (window.__xd.modules[n]) return window.__xd.modules[n]; throw new Error("require " + n); };
    const md = { exports: {} }; const logs = [];
    const con = { log: (...a) => logs.push(a.join(" ")) };
    new Function("module", "exports", "require", "console", src)(md, md.exports, req, con);
    await md.exports.commands[cmd]();
    return logs.join("\n");
  };
})();


/* ---------- キャラクターの 動き（コマも 道すじも After Effects で 作った もの。ここでは 順に 見せるだけ） ---------- */
const WAY = /*__WAY__*/{}, SF = 15, SEG = { idle: [0, 20], act: [20, 34], atk: [34, 46], hurt: [46, 54], end: [54, 72], fx: [0, 12] };
const CALM = matchMedia("(prefers-reduced-motion: reduce)").matches;
function sprFrame(el, f) { if (el._f === f) return; el._f = f; const c = el._c; el.style.backgroundPosition = `${(f % c) / (c - 1) * 100}% ${Math.floor(f / c) / (el._r - 1) * 100}%`; }
function setSpr(el, k) { if (el._k !== k) { const fx = k.startsWith("fx_"); el._k = k; el._c = fx ? 6 : 9; el._r = fx ? 2 : 8; el._f = -1; el.style.backgroundImage = `url(${A["m_" + k]})`; el.style.backgroundSize = `${el._c * 100}% ${el._r * 100}%`; } return el; }
// a=動きの 名前、way=道すじの 名前
function play(el, a, way) { el._a = a; el._t = performance.now(); el.style.visibility = a === "fx" ? "visible" : ""; if (a === "idle") el._next = 3500 + Math.random() * 5000; if (way !== undefined) walk(el, way); if (CALM) sprFrame(el, a === "end" && el._k !== "hero" ? SEG.end[1] - 1 : SEG[a][0]); }
function walk(el, way) { el._w = CALM || !way ? null : way; el._wt = performance.now(); if (!el._w) { el.style.transform = ""; el.style.opacity = el.id === "dmg" ? 0 : ""; } else WALK.add(el); }
const WALK = new Set();
function tickSpr(now) { requestAnimationFrame(tickSpr); if (CALM) return;
  document.querySelectorAll(".screen.on .spr, .modal.on .spr").forEach(el => { if (!el._a) return; const s = SEG[el._a], n = s[1] - s[0], d = Math.max(0, now - el._t), f = Math.floor(d / 1000 * SF);
    if (el._a === "idle") { if (d > el._next && f % n === 0) return play(el, "act"); return sprFrame(el, s[0] + f % n); }
    if (f < n) return sprFrame(el, s[0] + f);
    if (el._a === "fx") { el.style.visibility = "hidden"; el._a = null; } else if (el._a === "end" && !el._again) sprFrame(el, s[1] - 1); else play(el, el._a === "end" ? "end" : "idle"); });
  WALK.forEach(el => { const w = WAY[el._w]; if (!w) return WALK.delete(el); const x = Math.max(0, now - el._wt) / 1000 * SF, i = Math.floor(x); if (i >= w.length - 1) { WALK.delete(el); return walk(el, null); }
    const p = w[i], q = w[i + 1], v = p.map((a, j) => a + (q[j] - a) * (x - i)); el.style.transform = `translate(${v[0]}px,${v[1]}px) rotate(${v[3]}deg) scale(${v[2]})`; el.style.opacity = v[4]; }); }
requestAnimationFrame(tickSpr);
function fxAt(id, k) { const el = setSpr($(id), k); if (!CALM) play(el, "fx"); }
// たたかいの 場面
function enter(k) { const L = setSpr($("sprL"), "hero"), R = setSpr($("sprR"), k); L._again = false; play(L, "idle", "heroIn"); play(R, "act", "enemyIn"); }
function heroAttack() { const me = B; play($("sprL"), "atk", "heroAtk"); setTimeout(() => SE.hit(), 130);
  setTimeout(() => { if (B !== me) return; fxAt("fxR", "fx_slash"); play($("sprR"), "hurt", "knock"); walk($("dmg"), "dmg"); }, 350); }
function enemyAttack() { const me = B; play($("sprR"), "atk", "enemyAtk");
  setTimeout(() => { if (B !== me) return; fxAt("fxL", "fx_hit"); play($("sprL"), "hurt"); walk($("battle"), "shake"); anim($("flash"), "go"); }, 350); }
function enemyFall() { const me = B; setTimeout(() => { if (B !== me) return; play($("sprR"), "end"); play($("sprL"), "end"); setTimeout(() => { if (B === me) fxAt("fxR", "fx_poof"); }, 760); }, me.boss ? 500 : 0); }
{ const title0 = drawTitle, modal1 = modal;
  drawTitle = () => { title0(); const c = [["hero", -36, 390], ["enemy1", 208, 310], ["enemy2", 408, 310], ["enemy3", 604, 310], ["enemy4", 790, 310], ["enemy5", 926, 390]], bottom = 256;
    $("cast").innerHTML = c.map(v => `<div class="spr" data-k="${v[0]}" style="left:${v[1]}px;top:${bottom - v[2] * .87}px;width:${v[2]}px;height:${v[2]}px"></div>`).join(""); wake($("cast")); };
  modal = (id, on) => { if (id === "result" && on !== false) { const hero = $("rWho").getAttribute("src") === A.hero, w = setSpr($("sprW"), hero ? "hero" : B.s.img); w._again = hero; play(w, hero ? "end" : "act", null); } modal1(id, on); }; }
function wake(box) { box.querySelectorAll(".spr").forEach(el => { setSpr(el, el.dataset.k); play(el, "idle"); el._t -= Math.random() * 1300; }); }
{ const map0 = drawMap; drawMap = () => { map0(); document.querySelectorAll("#nodes .node:not(.lock)").forEach(n => { const im = n.querySelector("img.en"), i = +n.dataset.i, s = i < D.stages.length ? D.stages[i] : D.final, d = document.createElement("div"); d.className = "spr"; d.dataset.k = s.img; im.replaceWith(d); }); wake($("nodes")); }; }


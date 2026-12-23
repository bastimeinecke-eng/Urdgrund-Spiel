// S-39: Regeln zu Karis neuen Karten. Nur in der Geschichte (einfach()), ohne Bildschirm, liegt als Schicht über kampf-logik.js.
// Stoß und Schild: Angriff direkt nach Block oder Block direkt nach Angriff bekommt +2 (bei mehreren Treffern einmal).
// Getroffen (Trotz): Im letzten Gegnerzug LP verloren, oder der Block wurde ganz zerschlagen.
// Glühend (Glut): ab Hitze 3 machen alle Angriffe +1. Gemischt wird höchstens einmal pro Zug, damit nichts endlos läuft.
const WECHSEL = 2;
const wechselBereit = c => !!(C && !C.over && einfach() && kann('wechsel') && C.zuletzt && ((c.type === 'Angriff' && C.zuletzt === 'B') || (c.type === 'Block' && C.zuletzt === 'A')));
(() => {
  const P = k => (C && C.powers[k]) || 0;
  const gb = gainBlock;
  // ---------- Schaden und Vorschau ----------
  const dc = dmgCalc; dmgCalc = function (b, t, a) {
    if (einfach() && a && kann('hitze') && (C.vorHitze === undefined ? C.heat : C.vorHitze) >= hotAt()) b += 1 + P('k_kern');
    return dc(b, t, a);
  };
  const vs = vorschauSchaden; vorschauSchaden = function (c, t) {
    if (!einfach() || c.type !== 'Angriff') return vs(c, t);
    const n = Math.max(1, c.treffer ? c.treffer(c, t) : c.hits || 1), alt = C.firstAtkBonus || 0, bonus = alt + (wechselBereit(c) ? WECHSEL : 0);
    try { C.firstAtkBonus = 0; const v0 = vs(c, t); if (!bonus) return v0; C.firstAtkBonus = bonus; return v0 + Math.round((vs(c, t) - v0) / n); } finally { C.firstAtkBonus = alt; }
  };
  const pb = previewBlock; previewBlock = function (c) { const r = pb(c); if (!einfach()) return r;
    if (c.type === 'Block' && wechselBereit(c)) r.block += WECHSEL; if (KARI39[c.id]) { r.stone += zeigStein(c); r.block += zeigBlock(c); } return r; };
  // ---------- Karte spielen ----------
  const cp = canPlay; canPlay = function (i) { return !(C && C.ruhig && C.hand[i] && cardDef(C.hand[i]).type === 'Angriff') && cp(i); };
  const pc = playCard; playCard = function (i, z) {
    if (!einfach()) return pc(i, z); if (!canPlay(i)) return false;
    const c = cardDef(C.hand[i]), art = c.type === 'Angriff' ? 'A' : c.type === 'Block' ? 'B' : '';
    if (wechselBereit(c)) { if (art === 'A') C.firstAtkBonus = (C.firstAtkBonus || 0) + WECHSEL; else gb(WECHSEL);
      if (hasRelic('nornenwaage') && !C.waage) { C.waage = true; gb(1); } C.stats.wechsel = (C.stats.wechsel || 0) + 1; KAMPF_HOOKS.fx({ type: 'wechsel', art }); }
    const vorher = C.angr || 0, r = pc(i, z); if (C.over) return r;
    if (art) C.zuletzt = art; if (art === 'A') C.angr = vorher + 1;
    return r;
  };
  const he = hitEnemy; hitEnemy = function (e, d, n, p) { const vor = e.hp, r = he(e, d, n, p);
    if (einfach() && !C.over && vor > 0 && e.hp <= 0) { const g = C.discard.findIndex(x => x.id === 'b_grab'); if (g >= 0 && C.hand.length < HAND_MAX) { C.hand.push(C.discard.splice(g, 1)[0]); clog('Der Grabstein liegt wieder auf deiner Hand.'); } }
    return r; };
  const dw = drawCards; drawCards = function (n) { if (!einfach()) return dw(n);
    for (let k = 0; k < n; k++) { if (!C.draw.length) { if (C.gemischt || !C.discard.length) return; C.gemischt = true; } dw(1); } };
  // ---------- Zugbeginn, Zugende, Treffer ----------
  const st = startTurn; startTurn = function (f) {
    if (!einfach()) return st(f);
    if (f) { C.wund = false; C.lpweg = false; } else { C.wund = !!C.traf; if (C.wund && P('k_dick')) { C.mut += P('k_dick'); clog(`Dickkopf: Stärke +${P('k_dick')}.`); } C.mut += P('k_schule'); }
    C.traf = false; C.zuletzt = ''; C.angr = 0; C.gemischt = false; C.ruhig = false; C.heute = false; C.waage = false;
    const r = st(f); if (C.over) return r;
    if (!f) { if (C.tuer) { if (!C.lpweg) drawCards(2); C.tuer = false; } if (P('k_hieb')) C.firstAtkBonus = Math.max(C.firstAtkBonus || 0, P('k_hieb')); KAMPF_HOOKS.changed(); }
    return r;
  };
  const et = endTurn; endTurn = function () { if (einfach() && C && !C.over && !C.pending) { C.lpweg = false; C.esche = C.hand.some(x => x.id === 'eschenwall') ? 1 : 0; } return et(); };
  const dp = damagePlayer; damagePlayer = function (d, s, p, v) {
    if (!einfach()) return dp(d, s, p, v);
    const h = G.hp, bl = C.block + C.stoneBlock; dp(d, s, p, v); const weg = h - G.hp;
    if (weg > 0) { C.lpweg = true; C.traf = true; } if (d > 0 && bl > 0 && C.block + C.stoneBlock <= 0) C.traf = true;
    if (C.heute && G.hp < 1) { G.hp = 1; clog('Nicht heute.'); }
    if (d > 0 && v && P('k_narben')) gb(P('k_narben'));
  };
  // Der vorausschauende Bot der Tests weiß, was Hitze wert ist
  if (typeof kbWert === 'function') { const kw = kbWert; kbWert = function () { let v = kw(); if (einfach() && C && !C.over && G.hp > 0) v += Math.min(4, C.heat) * 3 + (C.heat >= hotAt() ? 6 : 0); return v; }; }
})();
// Was auf der Karte als Zahl steht, wenn die Wirkung in vor/nach steckt
function zeigStein(c) { return ({ b_nein: c.n, b_grab: c.n, b_fels: c.n, b_sfaust: c.n, b_locker: c.n, b_ymir: c.n && C ? c.n + Math.min(STEIN_VOLL, C.stoneBlock + c.n) : c.n * 2 })[c.id] || 0; }
function zeigBlock(c) { return ({ k_stoss: c.b, k_aufb: C && G.hp <= maxHpEff() / 2 ? c.n : 0 })[c.id] || 0; }

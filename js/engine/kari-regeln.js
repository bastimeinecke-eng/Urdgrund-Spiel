// S-39: Regeln zu Karis neuen Karten. Nur in der Geschichte (einfach()), ohne Bildschirm, liegt als Schicht über kampf-logik.js.
// Stoß und Schild: Angriff direkt nach Block oder Block direkt nach Angriff bekommt +2 (bei mehreren Treffern einmal).
// Hitze zählt einzeln, „glühend“ gibt es für Kari nicht mehr. Gemischt wird höchstens einmal pro Zug, damit nichts endlos läuft.
const kariAn = () => einfach() && !G.volk;   // Bror, Runa und Ylva haben eigene Regeln (voelker-regeln.js)
const WECHSEL = 2;
// ---------- Umbau 1.4 (Entwickler, 25.12.2026) ----------
// Akt I gehört der Glut, Akt II dem Zorn. In Akt II tragen alle Gegner Reif: Glut verpufft, außer im Finale (cfg.glut).
// Überhitzen gibt es für Kari nicht mehr. Zu viel Zorn: Raserei, ein Zug doppelter Schaden ohne Block, danach ist der Zorn fort.
const START_HITZE = 1, RASEREI_AB = 6;
const glutTot = () => kariAn() && !!G.v14 && !!G.flags.akt2 && !(C && C.cfg && C.cfg.glut);
const wechselBereit = c => !!(C && !C.over && kariAn() && kann('wechsel') && C.zuletzt && ((c.type === 'Angriff' && C.zuletzt === 'B') || (c.type === 'Block' && C.zuletzt === 'A')));
// Trotz: Jeder Verlust von LP im Kampf ist eine Wunde, durch Gegner oder eigene Karten. Dickkopf macht daraus Zorn, Alte Narben Block.
function wunde() { C.wunden = (C.wunden || 0) + 1; const d = C.powers.k_dick || 0, n = C.powers.k_narben || 0; if (d) { C.mut += d; KAMPF_HOOKS.fx({ type: 'pstatus', k: 'mut', v: d }); } if (n) C.block += n; }
// Währungen (Entwickler, 24.12.2026): Hitze (Glut) und LP (Trotz). C.gezahlt merkt sich die LP für „Wird schon wieder“, C.zahlte für das Relikt „Wer zahlt, bekommt“.
const ENERGIE_RELIKTE = ['fimbulherz', 'verdandis_band', 'lokis_fessel', 'zahltag'], hatEnergieRelikt = () => ENERGIE_RELIKTE.some(hasRelic);
function kannZahlen(c) { const z = c.zahlt; return !z || ((!z.h || C.heat >= z.h) && (!z.lp || G.hp > z.lp)); }
function zahlHitze(n) { if (n <= 0) return; C.hitzeBezahlt = (C.hitzeBezahlt || 0) + n; if (C.hitzeBezahlt >= 2) C.zahlte = true; addHeat(-n); const b = C.powers.k_brand; if (b && !C.over) { livingEnemies().forEach(e => hitEnemy(e, b, true)); checkWin(); } }
function zahlLP(n) { G.hp -= n; C.stats.dmgTaken += n; C.gezahlt = (C.gezahlt || 0) + n; C.zahlte = true; KAMPF_HOOKS.fx({ type: 'selfdmg', v: n }); wunde(); }
(() => {
  const P = k => (C && C.powers[k]) || 0;
  const gb = gainBlock;
  // ---------- Schaden und Vorschau ----------
  const dc = dmgCalc; dmgCalc = function (b, t, a) { return Math.floor(dc(b, t, a) * (a && C.raserei ? 1.5 : 1)); };
  const vs = vorschauSchaden; vorschauSchaden = function (c, t) {
    if (!kariAn() || c.type !== 'Angriff') return vs(c, t);
    const n = Math.max(1, c.treffer ? c.treffer(c, t) : c.hits || 1), alt = C.firstAtkBonus || 0, bonus = alt + (wechselBereit(c) ? WECHSEL : 0);
    try { C.firstAtkBonus = 0; const v0 = vs(c, t); if (!bonus) return v0; C.firstAtkBonus = bonus; return v0 + Math.round((vs(c, t) - v0) / n); } finally { C.firstAtkBonus = alt; }
  };
  const pb = previewBlock; previewBlock = function (c) { const r = pb(c); if (!kariAn()) return r;
    if (c.type === 'Block') r.block += (wechselBereit(c) ? WECHSEL : 0) + blockSagas(); if (KARI39[c.id]) { r.stone += zeigStein(c); r.block += zeigBlock(c); } return r; };
  const blockSagas = () => (P('k_hammer') && C.heat > 0 ? 6 * P('k_hammer') : 0) + (P('k_fell') ? Math.max(0, C.mut) : 0);
  // ---------- Karte spielen ----------
  const cp = canPlay; canPlay = function (i) { return !(C && C.raserei && C.hand[i] && cardDef(C.hand[i]).type === 'Block') && !(C && C.hand[i] && !kannZahlen(cardDef(C.hand[i]))) && !(C && C.ruhig && C.hand[i] && cardDef(C.hand[i]).type === 'Angriff') && cp(i); };
  const pc = playCard; playCard = function (i, z) {
    if (!kariAn()) return pc(i, z); if (!canPlay(i)) return false;
    if (C.raserei && cardDef(C.hand[i]).type === 'Angriff' && !cardDef(C.hand[i]).aoe) { const L = livingEnemies(); if (L.length > 1) z = C.target = L[Math.floor(rnd() * L.length)].i; }   // Kontrollverlust: Er trifft, wen er trifft
    const c = cardDef(C.hand[i]), art = c.type === 'Angriff' ? 'A' : c.type === 'Block' ? 'B' : '';
    if (wechselBereit(c)) { if (art === 'A') C.firstAtkBonus = (C.firstAtkBonus || 0) + WECHSEL; else gb(WECHSEL);
      if (hasRelic('nornenwaage') && !C.waage) { C.waage = true; gb(1); } C.stats.wechsel = (C.stats.wechsel || 0) + 1; KAMPF_HOOKS.fx({ type: 'wechsel', art }); }
    // Sagas, die auf jede Karte wirken: Hammer und Amboss (Glut), Dickes Fell (Trotz)
    const hammer = art === 'B' && P('k_hammer') && C.heat > 0; if (art === 'B') { const n = blockSagas(); if (n) gb(n); }
    const vorher = C.angr || 0, r = pc(i, z); if (C.over) return r;
    if (hammer && C.heat > 0) zahlHitze(1);   // erst nach der Karte, sonst zählt die Hitze für sie nicht mehr mit
    if (art === 'A' && P('k_hammer') && !vorher) addHeat(1);
    if (art) C.zuletzt = art; if (art === 'A') C.angr = vorher + 1;
    return r;
  };
  const dw = drawCards; drawCards = function (n) { if (!kariAn()) return dw(n);
    for (let k = 0; k < n; k++) { if (!C.draw.length) { if (C.gemischt || !C.discard.length) return; C.gemischt = true; } dw(1); } };
  // ---------- Zugbeginn, Zugende, Treffer ----------
  const st = startTurn; startTurn = function (f) {
    if (!kariAn()) return st(f);
    if (f) { C.wunden = 0; C.lpweg = false; } else { C.mut += P('k_schule'); }
    C.zuletzt = ''; C.angr = 0; C.gemischt = false; C.ruhig = false; C.heute = false; C.waage = false;
    const bezahlt = C.zahlte; C.zahlte = false; C.hitzeBezahlt = 0; if (f) C.gezahlt = 0;
    const r = st(f); if (C.over) return r;
    if (f && kann('hitze') && !glutTot()) C.heat = Math.max(C.heat, START_HITZE);
    if (!f && P('k_nachglut')) addHeat(P('k_nachglut'));
    if (!f && C.mut >= RASEREI_AB) { C.raserei = true; clog('Raserei: Kari verliert sich. Anderthalbfacher Schaden, kein Block, und er trifft, wen er trifft.'); KAMPF_HOOKS.fx({ type: 'raserei' }); }
    if (!f && P('k_atemzug') && !hatEnergieRelikt()) C.energy += 1;   // dauerhaft höchstens 4 Energie
    if (!f && bezahlt && hasRelic('zahltag')) { C.energy += 1; clog('Wer zahlt, bekommt: +1 Energie.'); }
    if (!f) { if (C.tuer) { if (!C.lpweg) drawCards(2); C.tuer = false; } if (P('k_hieb')) C.firstAtkBonus = Math.max(C.firstAtkBonus || 0, P('k_hieb')); KAMPF_HOOKS.changed(); }
    return r;
  };
  const et = endTurn; endTurn = function () { if (kariAn() && C && !C.over && !C.pending) { C.lpweg = false; C.esche = C.hand.some(x => x.id === 'eschenwall') ? 1 : 0; if (P('k_druck') && C.heat >= 4) { livingEnemies().forEach(e => hitEnemy(e, P('k_druck'), true)); checkWin(); if (C.over) return; } if (C.raserei) { C.raserei = false; C.mut = 0; clog('Kari kommt zu sich. Sein Zorn ist fort.'); } } return et(); };
  const dp = damagePlayer; damagePlayer = function (d, s, p, v) {
    if (!kariAn()) return dp(d, s, p, v);
    const h = G.hp; dp(d, s, p, v); const weg = h - G.hp;
    if (weg > 0) { C.lpweg = true; wunde(); }
    if (C.heute && G.hp < 1) { G.hp = 1; clog('Nicht heute.'); }
  };
  // Der vorausschauende Bot der Tests weiß, was Hitze wert ist
  if (typeof kbWert === 'function') { const kw = kbWert; kbWert = function () { let v = kw(); if (kariAn() && C && !C.over && G.hp > 0) v += Math.min(8, C.heat) * 2.6 - (C.mut >= RASEREI_AB ? 6 : 0); return v; }; }
})();
// Was auf der Karte als Zahl steht, wenn die Wirkung in vor/nach steckt
function zeigStein(c) { return ({ b_nein: c.n, b_grab: c.n, b_fels: c.n, b_sfaust: c.n, b_locker: c.n, b_ymir: c.n && C ? c.n + Math.min(STEIN_VOLL, C.stoneBlock + c.n) : c.n * 2 })[c.id] || 0; }
function zeigBlock(c) { return ({ k_stoss: c.b, k_aufb: C && G.hp <= maxHpEff() / 2 ? c.n : 0 })[c.id] || 0; }

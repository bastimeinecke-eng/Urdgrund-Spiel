// S-39: Regeln zu Karis neuen Karten. Nur in der Geschichte (einfach()), ohne Bildschirm, liegt als Schicht über kampf-logik.js.
// Stoß und Schild: Angriff direkt nach Block oder Block direkt nach Angriff bekommt +2 (bei mehreren Treffern einmal).
// Hitze zählt einzeln, „glühend“ gibt es für Kari nicht mehr. Gemischt wird höchstens einmal pro Zug, damit nichts endlos läuft.
const kariAn = () => einfach() && !G.volk;   // Bror, Runa und Ylva haben eigene Regeln (voelker-regeln.js)
const WECHSEL = 2;
// ---------- Umbau 1.4 (Entwickler, 25.12.2026) ----------
// Akt I gehört der Glut, Akt II dem Zorn. In Akt II tragen alle Gegner Reif: Glut verpufft, außer im Finale (cfg.glut).
// Überhitzen gibt es für Kari nicht mehr. Raserei ist eine Wahl (S-62, 26.12.2026): Ab 4 Zorn darf er loslassen. Ein Zug doppelter Schaden, der Block fällt weg, danach ist der Zorn fort.
const START_HITZE = 1, RASEREI_AB = 4;
const glutTot = () => kariAn() && !!G.v14 && !!G.flags.akt2 && !(C && C.cfg && C.cfg.glut);
const wechselBereit = c => !!(C && !C.over && kariAn() && kann('wechsel') && C.zuletzt && ((c.type === 'Angriff' && C.zuletzt === 'B') || (c.type === 'Block' && C.zuletzt === 'A')));
// Trotz: Jeder Verlust von LP im Kampf ist eine Wunde, durch Gegner oder eigene Karten. Dickkopf macht daraus Zorn, Alte Narben Block.
function wunde() { C.wunden = (C.wunden || 0) + 1; if (C.wundTurn14 !== C.turn) { C.wundTurn14 = C.turn; C.wundZug = 0; } C.wundZug++;   // je Zug begrenzt, sonst gewinnt ein einziger Riesenzug (sts-veteran, 27.12.2026)
  const d = C.powers.k_dick || 0, n = C.powers.k_narben || 0; if (d) { C.mut += d; KAMPF_HOOKS.fx({ type: 'pstatus', k: 'mut', v: d }); } if (n && C.wundZug <= 3) C.block += n;
  const w = C.powers.k_fieber || 0; if (w && C.wundZug <= 4 && !C.over) { livingEnemies().forEach(e => hitEnemy(e, w, true)); if (!C.amEnde) checkWin(); } }
const wundenZug = () => C && C.wundTurn14 === C.turn ? C.wundZug || 0 : 0;   // Wunden in diesem Zug, für „Rote Fäuste“
// Währungen (Entwickler, 24.12.2026): Hitze (Glut) und LP (Trotz). C.gezahlt merkt sich die LP für „Wird schon wieder“, C.zahlte für das Relikt „Wer zahlt, bekommt“.
const ENERGIE_RELIKTE = ['fimbulherz', 'verdandis_band', 'lokis_fessel', 'zahltag'], hatEnergieRelikt = () => ENERGIE_RELIKTE.some(hasRelic);
function kannZahlen(c) { const z = c.zahlt; return !z || ((!z.h || C.heat >= z.h) && (!z.lp || G.hp > z.lp)); }
function zahlHitze(n) { if (n <= 0) return; C.hitzeBezahlt = (C.hitzeBezahlt || 0) + n; if (C.hitzeBezahlt >= 2) C.zahlte = true; addHeat(-n); if (C.durchzug) { C.durchzug = false; addHeat(n); clog(`Durchzug: ${n} Hitze kommt zurück.`); } const b = C.powers.k_brand; if (b && !C.over) { livingEnemies().forEach(e => hitEnemy(e, b, true)); checkWin(); } }
function kanne() { if (hasRelic('gydas_kanne') && C.kanneZug !== C.turn) { C.kanneZug = C.turn; gainBlock(4); clog('Gydas Kanne: 4 Block.'); } }   // Challenge 26.12.2026: wirkte mit den Zahl-Karten gar nicht. Einmal je Zug, sonst trägt sie mit „Bin noch da“ allein den Kampf
function zahlLP(n) { G.hp -= n; C.stats.dmgTaken += n; C.gezahlt = (C.gezahlt || 0) + n; C.zahlte = true; KAMPF_HOOKS.fx({ type: 'selfdmg', v: n }); wunde(); kanne(); }
const wetteZurueck = n => { const h = Math.min(n, maxHpEff() - G.hp); if (h <= 0) return; G.hp += h; C.gezahlt = Math.max(0, (C.gezahlt || 0) - h); KAMPF_HOOKS.fx({ type: 'heal', v: h }); clog(`Gewettet und gewonnen: ${h} LP zurück.`); };   // „Wetten, dass“
const kannRasen = () => !!(C && !C.over && !C.pending && kariAn() && !C.raserei && C.mut >= RASEREI_AB);
function rasen() {
  if (!kannRasen()) return false;
  C.raserei = true; C.block = 0;   // der Block fällt mit, sonst deckt man sich erst und lässt dann umsonst los
  C.stats.raserei = (C.stats.raserei || 0) + 1; clog('Kari lässt los: doppelter Schaden, kein Block. Am Ende des Zugs ist sein Zorn fort.');
  KAMPF_HOOKS.fx({ type: 'raserei' }); KAMPF_HOOKS.changed(); return true;
}
(() => {
  const P = k => (C && C.powers[k]) || 0;
  const gb = gainBlock;
  // ---------- Schaden und Vorschau ----------
  const dc = dmgCalc; dmgCalc = function (b, t, a) { const d = Math.floor(dc(b, t, a) * (a && C.raserei ? 2 : 1)); return a && t && t.trait === 'reifpanzer' ? Math.min(REIFPANZER, d) : d; };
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
    const c = cardDef(C.hand[i]), art = c.type === 'Angriff' ? 'A' : c.type === 'Block' ? 'B' : '';
    const rundWert = art === 'A' && C.rund ? previewDamage(c, z === undefined ? getTarget() : C.enemies[z]) : 0;   // vor allem anderen: genau die Zahl, die auf der Karte steht
    if (wechselBereit(c)) { if (art === 'A') C.firstAtkBonus = (C.firstAtkBonus || 0) + WECHSEL; else gb(WECHSEL);
      if (hasRelic('nornenwaage') && !C.waage) { C.waage = true; gb(1); } C.stats.wechsel = (C.stats.wechsel || 0) + 1; KAMPF_HOOKS.fx({ type: 'wechsel', art }); }
    // Sagas, die auf jede Karte wirken: Hammer und Amboss (Glut), Dickes Fell (Trotz)
    const hammer = art === 'B' && P('k_hammer') && C.heat > 0; if (art === 'B') { const n = blockSagas(); if (n) gb(n); }
    const vorher = C.angr || 0, rund = art === 'A' && C.rund, rz = rund && (z === undefined ? getTarget() : C.enemies[z]), halb = rund && !c.aoe && rz ? Math.floor(rundWert / 2) : 0, andere = halb ? livingEnemies().filter(e => e !== rz) : [];   // vorher merken: Wer erst durch diesen Schlag ankommt, wird nicht getroffen
    if (rund) C.rund = false; const r = pc(i, z); if (C.over) return r;
    if (halb > 0) { andere.filter(e => e.hp > 0 && C.enemies.includes(e)).forEach(e => hitEnemy(e, e.trait === 'reifpanzer' ? Math.min(REIFPANZER, halb) : halb, true)); checkWin(); if (C.over) return r; }
    if (hammer && C.heat > 0) zahlHitze(1);   // erst nach der Karte, sonst zählt die Hitze für sie nicht mehr mit
    if (art === 'A' && P('k_hammer') && !vorher) addHeat(1);
    C.kzug = (C.kzug || 0) + 1; if (P('k_flug') && C.kzug % 3 === 0) { addHeat(P('k_flug')); drawCards(P('k_flug')); KAMPF_HOOKS.changed(); }
    if (art) C.zuletzt = art; if (art === 'A') C.angr = vorher + 1;
    return r;
  };
  const dw = drawCards; drawCards = function (n) { if (!kariAn()) return dw(n);
    for (let k = 0; k < n; k++) { if (!C.draw.length) { if (C.gemischt || !C.discard.length) return; C.gemischt = true; } dw(1); } };
  // ---------- Zugbeginn, Zugende, Treffer ----------
  const st = startTurn; startTurn = function (f) {
    if (!kariAn()) return st(f);
    if (f) { C.wunden = 0; C.lpweg = false; } else { C.mut += P('k_schule'); }
    const glueht = !f && P('k_gluehend') ? Math.min(P('k_gluehend'), Math.floor(C.block / 3)) : 0, haelt = C.wette && !C.lpweg && G.hp >= (C.hpEnde || 0) ? C.wette : 0; C.wette = 0; C.rund = f ? false : C.rund;
    C.kzug = 0; C.zuletzt = ''; C.angr = 0; C.gemischt = false; C.ruhig = false; C.heute = false; C.waage = false;
    const bezahlt = C.zahlte; C.zahlte = false; C.hitzeBezahlt = 0; if (f) C.gezahlt = 0;
    const r = st(f); if (C.over) return r;
    if (f && kann('hitze') && !glutTot()) C.heat = Math.max(C.heat, START_HITZE);
    if (!f && C.decke) { const n = Math.min(C.decke, C.heat); C.decke = 0; if (n) { addHeat(n); clog(`Unter der Asche hat es weitergebrannt: Hitze +${n}.`); } }
    if (glueht) addHeat(glueht);
    if (haelt) wetteZurueck(haelt);
    if (!f && P('k_nachglut')) addHeat(P('k_nachglut'));
    if (!f && P('k_atemzug') && !hatEnergieRelikt()) C.energy += 1;   // dauerhaft höchstens 4 Energie
    if (!f && bezahlt && hasRelic('zahltag')) { C.energy += 1; clog('Wer zahlt, bekommt: +1 Energie.'); }
    if (!f) { if (C.tuer) { if (!C.lpweg) drawCards(2); C.tuer = false; } if (P('k_hieb')) C.firstAtkBonus = Math.max(C.firstAtkBonus || 0, P('k_hieb')); KAMPF_HOOKS.changed(); }
    C.hpZug = G.hp;   // für „Das kriegst du wieder“
    return r;
  };
  const et = endTurn; endTurn = function () { if (kariAn() && C && !C.over && !C.pending) { C.lpweg = false; C.esche = C.hand.some(x => x.id === 'eschenwall') ? 1 : 0; if (P('k_druck') && C.heat >= 4) { livingEnemies().forEach(e => hitEnemy(e, P('k_druck'), true)); checkWin(); if (C.over) return; } if (C.raserei) { C.raserei = false; C.mut = 0; clog('Kari kommt zu sich. Sein Zorn ist fort.'); } C.hpEnde = G.hp; } return et(); };
  const dp = damagePlayer; damagePlayer = function (d, s, p, v) {
    if (!kariAn()) return dp(d, s, p, v);
    const h = G.hp; dp(d, s, p, v); const weg = h - G.hp;
    if (weg > 0) { C.lpweg = true; wunde(); }
    if (C.heute && G.hp < 1) { G.hp = 1; clog('Nicht heute.'); }
  };
  // Der vorausschauende Bot der Tests weiß, was Hitze wert ist
  if (typeof kbWert === 'function') { const kw = kbWert; kbWert = function () { let v = kw(); if (kariAn() && C && !C.over && G.hp > 0) { v += Math.min(8, C.heat) * 2.6; v += Math.min(8, C.mut) * 6 - C.mut * 14; }   // Zorn ist Mittel, nicht Ziel: Vorher hortete der Bot bis 44 und ließ nie los (26.12.2026)
    return v; }; }
})();
// Was auf der Karte als Zahl steht, wenn die Wirkung in vor/nach steckt
function zeigStein(c) { return ({ b_nein: c.n, b_grab: c.n, b_fels: c.n, b_sfaust: c.n, b_locker: c.n, b_ymir: c.n && C ? c.n + Math.min(STEIN_VOLL, C.stoneBlock + c.n) : c.n * 2 })[c.id] || 0; }
function zeigBlock(c) { return ({ k_aufb: C && G.hp <= maxHpEff() / 2 ? c.n : 0 })[c.id] || 0; }

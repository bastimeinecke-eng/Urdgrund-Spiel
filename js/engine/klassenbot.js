// Vorausschauender Bot: probiert Kartenfolgen eines Zuges aus und simuliert den Gegnerzug. Kennt keine Klasse, bewertet nur das Ergebnis.
// Nur für Tests (tests/klassen.js). Er sieht keine künftigen Karten: Beim Vorausrechnen wird neu gemischt.
function kbKopie() { return JSON.stringify({ C, G }); }
function kbLade(s) { const o = JSON.parse(s); C = o.C; G = o.G; }
function kbWert() {
  if (C.lost || G.hp <= 0) return -1e6;
  const hp = G.hp, wartet = (C.wellen || []).reduce((a, w) => a + w.reduce((b, e) => b + e.hp + 6, 0), 0), geg = wartet + livingEnemies().reduce((a, e) => a + e.hp + e.block * .5 + 6 - Math.min(e.hp, e.frost * (e.frost + 1) / 2) * .75 - (e.vuln ? 4 : 0), 0);
  if (C.won) return 5000 + hp * 12;   // „wartet“: Die nächste Welle zählt schon mit, sonst lässt der Bot den letzten Gegner einer Welle leben
  let v = hp * 5 - geg * 2.2 + (C.block + C.stoneBlock) * .8 + C.mut * 14 + C.ruhe * 12;
  if (C.faden) v += C.faden.reduce((a, f) => a + (f.a === 'skuld' ? f.w * 1.3 : 11) + (C.fadenkraft || 0) * 5, 0) + (C.plaetze - 3) * 12;
  if (C.klasse === 'bror') v += C.geduld * 7 + (C.haltung === 'berg' ? 10 : C.haltung === 'lawine' ? 6 : 0) + (C.versteinert ? -20 : 0);
  C.enemies.forEach(e => { if (e.hp <= 0) return; if (e.brech && !e.skip && e.aimed) v -= 14; if (e.nebel) v -= 10; if (e.karte) v -= 8; if (e.spiegel) v -= Math.max(0, C.mut) * 6; });   // S-64
  if (G.volk === 'ylva') { const n = [C.hand, C.draw, C.discard].reduce((a, L) => a + L.filter(x => CARDS[x.id].rarity !== 'token').length, 0); v -= Math.max(0, 9 - n) * 14; }   // Wer sein Deck verheizt, steht später mit einer Karte da: Der Bot opferte sich gegen Hrimnir leer (28.12.2026)
  if (C.cfg && C.cfg.halten) v -= (C.haltenFail || 0) * 60;   // Der Kreis: Reißen ist schlimmer als ein paar LP
  if (C.speer) v += 14 + C.speer.zuege * 6;
  v += Object.values(C.powers).length * 26 + Object.values(C.res).reduce((a, x) => a + Math.min(3, x), 0) * 3 - (C.klasse === 'ylva' ? 0 : 0);
  return v;
}
function kbZuege() {
  const z = [];
  if (C.pending) {
    if (C.pending.type === 'vorschau') { const w = vorschauCards(); z.push(['v', w.map((x, i) => CARDS[x.id].type === 'Ballast' || CARDS[x.id].rarity === 'basis' ? i : -1).filter(i => i >= 0)]); return z; }
    const L = wahlListe(C.pending), p = C.pending;
    if (p.max > 1 && p.was === 'verbrennen') { z.push(['w', L.map((x, i) => ['basis', 'token'].includes(CARDS[x.id].rarity) ? i : -1).filter(i => i >= 0).slice(0, p.max)]); z.push(['w', []]); return z; }
    if (p.max > 1) { z.push(['w', L.map((_, i) => i).slice(0, p.max)]); return z; }
    const seen = {}; L.forEach((x, i) => { if (!seen[x.id]) { seen[x.id] = 1; z.push(['w', [i]]); } }); if (!p.min) z.push(['w', []]); return z;
  }
  const seen = {}, leb = livingEnemies();
  C.hand.forEach((x, i) => { const k = x.id + x.up + !!x.frei; if (seen[k] || !canPlay(i)) return; seen[k] = 1;
    const c = cardDef(x); const ziele = (c.type === 'Angriff' || c.frost || c.cut || c.nach) && !c.aoe && leb.length > 1 ? leb.map(e => e.i) : [getTarget() ? getTarget().i : 0];
    ziele.forEach(t => z.push(['s', i, t])); });
  if (canTat()) z.push(['t']); if (typeof kannRasen === 'function' && kannRasen()) z.push(['r']);
  activeCompanions().forEach(k => { if (canDuo(k)) z.push(['d', k]); });
  return z;
}
function kbTu(z) { if (z[0] === 's') playCard(z[1], z[2]); else if (z[0] === 'w') { if (!resolveWahl(z[1])) resolveWahl(wahlListe(C.pending).map((_, i) => i).slice(0, C.pending.min)); } else if (z[0] === 'v') resolveVorschau(z[1]); else if (z[0] === 't') heldTat(); else if (z[0] === 'd') triggerDuo(z[1]); else if (z[0] === 'r') rasen(); }
// Bester Zug per Strahlsuche; gibt die Folge der Aktionen zurück
function kbZug(breite, tiefe) {
  const start = kbKopie(), rng = globalThis.RNG, seed = Math.floor(rnd() * 1e9), haken = Object.assign({}, KAMPF_HOOKS);
  KAMPF_HOOKS.fx = KAMPF_HOOKS.changed = () => {};   // Beim Vorausrechnen keine Effekte zeigen
  const misch = s => { let a = s; globalThis.RNG = () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x80000000; }; };
  const ende = s => { kbLade(s); misch(seed); if (C.pending) return -1e7; C.draw = shuffleArr(C.draw); if (!C.over) endTurn(); return kbWert(); };
  const jetzt = () => C.over ? kbWert() : kbWert() + C.energy * 3 + C.hand.length * 1.5 - netIncoming() * 4;
  let best = { w: ende(start), f: [] }, front = [{ s: start, f: [] }]; const gesehen = new Set();
  for (let d = 0; d < tiefe && front.length; d++) {
    const n = [];
    for (const k of front) { kbLade(k.s); const zz = kbZuege(); for (const z of zz) { kbLade(k.s); misch(seed + d); C.draw = shuffleArr(C.draw); kbTu(z); C.log = []; const s = kbKopie(); const key = JSON.stringify([C.hand.map(x => x.id).sort(), C.energy, C.block, C.stoneBlock, C.enemies.map(e => [e.hp, e.frost, e.vuln]), C.heat, C.haltung, C.faden, !!C.pending]); if (gesehen.has(key)) continue; gesehen.add(key); n.push({ s, f: k.f.concat([z]), g: jetzt(), over: C.over }); } }
    n.sort((a, b) => b.g - a.g); front = n.slice(0, breite);
    for (const k of front) { const w = k.over ? k.g : ende(k.s); if (w > best.w) best = { w, f: k.f }; }
    front = front.filter(k => !k.over);
  }
  kbLade(start); globalThis.RNG = rng; Object.assign(KAMPF_HOOKS, haken); return best.f;
}
// spielt einen Zug: führt die Folge aus; nach Kartenziehen wird neu geplant
function kbSpielZug(breite, tiefe) {
  let sicher = 0;
  while (!C.over && sicher++ < 40) { const f = kbZug(breite, tiefe); if (!f.length) break; const h = C.draw.length; kbTu(f[0]); while (C.pending && !C.over) { const z = kbZug(breite, 3); if (z.length) kbTu(z[0]); else kbTu(kbZuege()[0]); } }
  if (!C.over) endTurn();
}

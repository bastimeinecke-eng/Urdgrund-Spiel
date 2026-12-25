// Die Karawane als Frostpunk-Lager (S-57, Entwickler 25.12.2026; Konzept: docs/design/lager_basis.md). Nur Regeln, ohne Bildschirm.
// Eine Regel: Jede Gruppe an ihrem Feuer hilft im Kampf. Wer fort ist, kommt nicht wieder. Es gibt nichts zum Umstellen.
// Aktiv nur, wenn G.tross gesetzt ist. Dann ruhen die alten Schlitten (S-35, G.kar). Die Stellen in der Geschichte folgen später.
// G.tross.da { id: Stufe } · G.tross.weg [{ id, wo }] in der Reihenfolge des Verlusts · G.tross.last [{ id, name, text, kraft }] Bürden
const TROSS = {   // [Wert] Spieldesigner: alles Startwerte, noch nicht gemessen
  ruest:   { name: 'Rüstkammer', text: s => `Kampfbeginn: ${2 * s} Block`, block: 2 },
  werk:    { name: 'Werkstatt', text: s => `Erster Zug: ${s} ${s > 1 ? 'Karten' : 'Karte'} mehr`, karten: 1 },
  krank:   { name: 'Krankenlager', text: s => `Nach jedem Sieg: ${2 * s} LP`, heilt: 2 },
  kinder:  { name: 'Kinder', text: () => 'Helfen dir im Kampf nicht' },
  spaeher: { name: 'Späher', text: s => `Kampfbeginn: ein Gegner verliert ${3 * s} LP`, schaden: 3 },
  boote:   { name: 'Boote', text: s => `Zweiter Zug: ${4 * s} Block`, block2: 4 },
  kessel:  { name: 'Wärmeschlitten', text: s => `Erster Zug: ${s} Energie mehr`, kraft: 1 }
};
const TROSS_START = ['ruest', 'werk', 'krank', 'kinder'];
function trossNeu(ids) { G.tross = { da: {}, weg: [], last: [] }; (ids || TROSS_START).forEach(id => { G.tross.da[id] = 1; }); return G.tross; }
const trossAn = () => !!(G && G.tross);
const trossDa = id => trossAn() ? G.tross.da[id] || 0 : 0;   // 0 = nicht da, sonst die Stufe
const trossText = (id, stufe) => TROSS[id].text(stufe || trossDa(id) || 1);
const trossSumme = k => trossAn() ? Object.keys(G.tross.da).reduce((n, id) => n + (TROSS[id][k] || 0) * G.tross.da[id], 0) : 0;
function trossDazu(id, wo) {
  if (!trossAn() || !TROSS[id] || trossDa(id)) return false;
  G.tross.da[id] = 1; G.tross.weg = G.tross.weg.filter(w => w.id !== id);
  addChronik(`Tag ${G.day}${wo ? ' · ' + wo : ''}: ${TROSS[id].name}, neu in der Karawane.`);   // [Story] sachliche Zeile
  return true;
}
function trossWeg(id, wo) {
  if (!trossDa(id)) return false;
  delete G.tross.da[id]; G.tross.weg.push({ id, wo: wo || '' }); G.tross.last = G.tross.last.filter(l => l.id !== id);   // mit der Gruppe geht auch ihre Bürde
  addChronik(`Tag ${G.day}${wo ? ' · ' + wo : ''}: ${TROSS[id].name}, zurückgelassen.`);   // [Story] sachliche Zeile
  return true;
}
function trossStaerker(id) { if (!trossDa(id) || trossDa(id) > 1) return false; G.tross.da[id] = 2; return true; }
// Bürde: Wer Schwache mitnimmt, zahlt im Kampf. last = { id, name, text, kraft: -1 }
function trossLast(last) { if (!trossAn()) return; G.tross.last = G.tross.last.filter(l => l.id !== last.id).concat(last); }
function trossLastWeg(id) { if (trossAn()) G.tross.last = G.tross.last.filter(l => l.id !== id); }

// ---------- Wirkung im Kampf ----------
// Nach dem Zurücksetzen des Blocks am Zugbeginn. Gibt zurück, wie viele Karten mehr gezogen werden.
function trossZug() {
  if (!trossAn() || !C || C.lern || isSchrein() || isSenken()) return 0;
  if (C.turn === 2) { const b = trossSumme('block2'); if (b) { C.block += b; clog(`Boote: ${b} Block.`); } return 0; }
  if (C.turn !== 1) return 0;
  const b = trossSumme('block'), k = trossSumme('kraft') + G.tross.last.reduce((n, l) => n + (l.kraft || 0), 0), s = trossSumme('schaden');
  C.block += b; C.energy = Math.max(1, C.energy + k);
  if (s) { const z = livingEnemies().sort((x, y) => y.hp - x.hp)[0]; if (z) { z.hp = Math.max(1, z.hp - s); clog(`Späher: ${z.name} verliert ${s} LP.`); } }   // tötet nie, sonst endet ein Kampf vor dem ersten Zug
  return trossSumme('karten');
}
function trossSieg() { const h = trossSumme('heilt'), v = G.hp; if (h) G.hp = Math.min(maxHpEff(), G.hp + h); return G.hp - v; }

// S-64 (Entwickler, 26.12.2026, gewählt aus Vergleichen mit Slay the Spire): Akt II stellt Fragen statt nur mehr Leben. Nur neue Läufe, nur Kari, ohne Bildschirm.
// Ringwächter spiegelt Zorn (sparen oder loslassen?) · Jäger zielt lange (entladen!) · Nebelgänger (Ketten!) · Hundemeister (wen zuerst?) · Endgegner nehmen Karten.
const S64 = { brech: .4, schuss: 1.3, nebel: 3, reif: 3, hund: [8, 3], raubMin: 6 };   // [Wert] brech: Anteil der LP, der einen Schuss verreißt · hund: LP und Biss
const akt2Frage = cfg => einfach() && !G.volk && !G.figur && typeof v14 === 'function' && v14() && !!G.flags.akt2 && !cfg.stand && !cfg.reif && !cfg.isTraining && cfg.scripted !== 'schrein';
const SATZ64 = {
  einherjar: 'Er ist immer so zornig wie du. Lässt du los, verliert auch er seinen Zorn.',
  hrimnirs_jaeger: 'Er zielt zwei Runden, dann kommt ein schwerer Schuss. Triffst du ihn in einem Zug hart genug, verreißt er ihn.',
  nebelgaenger: 'Im Nebel nimmt er nur halben Schaden. Triff ihn dreimal in einem Zug, dann steht er für immer im Freien.',
  hundemeister: 'Er pfeift immer neue Hunde herbei. Fällt er, laufen die gerufenen Hunde davon.',
  haupt: 'Er nimmt deine beste Karte und gibt sie einem Helfer. Besiegst du den, bekommst du sie zurück und spielst sie umsonst.',
  garde: 'Er friert deine beste Karte ein. Besiegst du ihn, bekommst du sie zurück und spielst sie umsonst.'
};
const zielSchuss = e => e.pattern.some(p => p.ziel64);
// Die beste Karte im Stapel und in der Ablage: selten vor teuer
const raubKarte = () => { const w = c => { const d = cardDef(c); return ({ rare: 6, uncommon: 3 }[d.rarity] || 0) + (d.cost || 0) + (c.up ? .5 : 0); };
  return [C.draw, C.discard].flatMap(S => echte(S).map(i => ({ S, i, w: w(S[i]) }))).sort((a, b) => b.w - a.w)[0]; };
AKTION.raub = (e, it) => { e.block += it.v; if (C.draw.length + C.discard.length < S64.raubMin || it.selbst && e.karte) return;
  const h = it.selbst ? e.karte ? null : e : livingEnemies().find(x => x !== e && !x.karte), k = h && raubKarte(); if (!k) return clog(`${e.name} findet keinen, der eine Karte halten kann.`);
  h.karte = k.S.splice(k.i, 1)[0]; h.karte.frei = true; clog(`${e.name} nimmt „${cardDef(h.karte).name}“. ${h === e ? 'Sie friert an seinem Schild fest.' : h.name + ' hält sie.'}`); };
{ const alt = AKTION.pfiff; AKTION.pfiff = function (e) { if (!e.meister) return alt(e);
  const tot = C.enemies.find(x => x !== e && x.hp <= 0), i = tot ? tot.i : C.enemies.length; if (!tot && C.enemies.length >= 3) return clog(`${e.name} pfeift. Keiner kommt mehr.`);
  const h = JSON.parse(JSON.stringify(e)), lp = S64.hund[0];
  Object.assign(h, { key: 'kesselhund', bild: 'kesselhund', sprite: 'wolf', name: 'Gerufener Hund', i, hp: lp, maxHp: lp, block: 0, vuln: 0, weak: 0, frost: 0, mut: 0, weg: false, aimed: false, acts: 0, phase: 1, phase2: null, pIdx: 0, ruf: e.i, skip: true, waechst: false, pattern: [{ t: 'atk', v: S64.hund[1], n: 'Biss' }] });
  ['trait', 'traitText', 'aktSatz', 'karte', 'beute', 'hunger', 'meister', 'schwach', 'offen'].forEach(k => delete h[k]); C.enemies[i] = h; if (C.totGezeigt) delete C.totGezeigt[i]; clog(`${e.name} pfeift. Ein Hund kommt aus dem Schnee.`); }; }
function fragen64(e, n, boss) { const p = e.pattern, k = e.key, mal = (x, f) => Object.assign({}, x, { v: Math.max(1, Math.round(x.v * f)) }), satz = s => { e.aktSatz = s; delete e.trait; delete e.traitText; };
  if (k === 'einherjar') { satz(SATZ64.einherjar); e.spiegel = true; e.waechst = false;   // S-70: Er spiegelt nur, sonst stimmt der Satz nicht
    e.pattern = [p[0], p[1], { t: 'blk', v: p[3].blk || 6, n: 'Schildgruß der Götter' }]; }
  if (k === 'hrimnirs_jaeger') { satz(SATZ64.hrimnirs_jaeger); e.brech = Math.max(4, Math.ceil(e.maxHp * S64.brech)); e.pattern = [{ t: 'aim', v: 0, n: 'Fährte lesen', ziel64: 2 }, { t: 'aim', v: 0, n: 'Anlegen', ziel64: 1 }, Object.assign(mal(p[1], S64.schuss), { n: 'Der schwere Schuss', ziel64: 0 }), p[2]]; e.pIdx = n ? 3 : 0; }
  if (k === 'nebelgaenger') { satz(SATZ64.nebelgaenger); e.nebel = S64.nebel; e.pattern = [p[0], { t: 'blk', v: Math.round(p[2].v * .8), n: 'Im Nebel verschwinden' }, p[2]]; if (n) e.pIdx = 2; }
  if (k === 'hundemeister') { satz(SATZ64.hundemeister); e.meister = true; e.pattern = [p[0], { t: 'pfiff', v: 0, n: 'Hund herbeipfeifen' }, p[2]]; e.pIdx = 1; }   // er beginnt mit dem Pfiff, sonst griff in den ersten zwei Zügen niemand an
 
  if (boss && k === 'pluenderer_hauptmann') { e.aktSatz = SATZ64.haupt; e.pattern = [{ t: 'raub', v: p[1].v, n: 'Deine beste Karte nehmen' }, p[0], p[2]]; if (e.phase2) { const q = e.phase2.pattern; e.phase2 = Object.assign({}, e.phase2, { pattern: [q[0], q[1], { t: 'raub', v: q[2].blk, n: 'Deine beste Karte nehmen' }] }); } }
  if (boss && k === 'reifgarde') { e.aktSatz = SATZ64.garde; e.pattern = [p[0], { t: 'raub', selbst: true, v: p[1].v, n: 'Eine Karte einfrieren' }, p[2]]; if (n) e.pIdx = 1; } }
{
  const cs = combatStart; combatStart = function (cfg) { const r = cs(cfg); if (typeof inBrising === 'function') [C.enemies].concat(C.wellen || []).forEach(w => w.forEach(e => { if (e.traitText) e.traitText = inBrising(e.traitText); })); if (cfg && akt2Frage(cfg)) [C.enemies].concat(C.wellen || []).forEach(w => { const z = {}; w.forEach(e => { fragen64(e, z[e.key] || 0, !!cfg.isBoss); z[e.key] = (z[e.key] || 0) + 1; }); }); return r; };
  const av = attackValue; attackValue = function (e, it, h) { if (!e.spiegel) return av(e, it, h); return av(Object.assign({}, e, { mut: e.mut + (h || C.raserei ? 0 : Math.max(0, C.mut)) }), it, h); };
  const dc = dmgCalc; dmgCalc = function (b, t, a) { const d = dc(b, t, a); return a && t && t.nebel ? Math.ceil(d / 2) : d; };
  const he = hitEnemy; hitEnemy = function (e, d, a, b) { const leb = e.hp > 0, r = he(e, d, a, b);
    if (leb && d > 0 && !C.amEnde && !C.over) {
      if (e.nebel && e.hp > 0) { e.nebel--; if (!e.nebel) { clog(`Der Nebel reißt. ${e.name} steht im Freien.`); KAMPF_HOOKS.fx({ type: 'frei64', i: e.i }); } }
      if (e.trait === 'reifpanzer' && e.key === 'reifgarde' && e.hp > 0) { e.reif3 = (e.reif3 === undefined ? S64.reif : e.reif3) - 1; if (!e.reif3) { delete e.trait; delete e.traitText; clog(`Der Reif bricht. ${e.name} steht ohne Panzer da.`); KAMPF_HOOKS.fx({ type: 'frei64', i: e.i }); } }   // S-71: drei Treffer in einem Zug, dann ist der Panzer weg
      if (e.brech && e.hp > 0 && !e.skip && e.zt >= e.brech && currentIntent(e).ziel64 !== undefined) { e.aimed = false; e.pIdx = 3; e.skip = true; clog(`${e.name} verreißt den Schuss.`); } }
    if (leb && e.hp <= 0 && e.meister) C.enemies.forEach(x => { if (x !== e && x.hp > 0 && x.ruf === e.i) { x.hp = 0; x.weg = true; clog(`${x.name} läuft davon.`); } });
    return r; };
  const st = startTurn; startTurn = function (f) { C.enemies.forEach(e => { if (e.nebel) e.nebel = S64.nebel; if (e.trait === 'reifpanzer') e.reif3 = S64.reif; }); return st(f); };
}
// Ansage über dem Gegner: kurz, und immer mit der Zahl, auf die es ankommt
const ansage64 = (it, e) => it.t === 'raub' ? it.selbst ? 'Friert eine Karte ein' : 'Nimmt deine beste Karte' : e && it.t === 'aim' && it.ziel64 ? `Schießt in ${it.ziel64} · triff für ${Math.max(0, e.brech - (e.zt || 0))}` : '';

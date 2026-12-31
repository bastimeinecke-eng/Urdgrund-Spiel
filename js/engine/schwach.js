// Schwachstelle: Jede Elite hat einen Punkt, an dem die Karten dieses Akts wirken (S-77, Entwickler, 27.12.2026: „gleich auf Akt 2/3/4 anwenden“). Ohne Bildschirm, Anzeige ganz unten.
// Vorbild: „Break“ aus Octopath Traveler. Sichtbarer Zähler, bei 0 setzt der Gegner einmal aus und steht offen. Weich, nicht hart: Man kann auch ohne gewinnen, es dauert nur länger und tut mehr weh.
// Grund für „weich“: Bei der ersten Elite hat Kari im Schnitt nur 1,4 Glut-Karten im Deck, ab Etappe 3 über acht (gemessen 27.12.2026).
// Akt I Glut (Karte 1, zahlt sie Hitze 2) · Akt II Blut und Zorn (LP verloren 1, Loslassen 1: Mit 3 brach der eine Knopf alles selbst auf) · Akt III und IV Pfeile und Frost (ein Punkt je Gegner nur für eine Sorte war falsch: Planlose Decks brachen ihn öfter auf als gebaute).
const SCHWACH = { glut: [2, 4, 5, 6, 7], blut: 4, offen: 1.5, mehr: 2, zahlt: 2, los: 1, jeZug34: 4, a34: { schnitter: ['beide', 7], pass: ['beide', 6], kurbel: ['beide', 6, 'beide', 8, 'beide', 10] } };   // [Wert]
const SCHWACH_ART = { glut: ['Glut', 'Jede Glut-Karte senkt seinen Zähler um 1. Zahlt sie Hitze, um 2'], blut: ['Zorn', 'Verlierst du LP oder lässt du los, sinkt sein Zähler um 1'],
  pfeil: ['Pfeile', 'Jeder Pfeil auf ihn senkt seinen Zähler um 1'], frost: ['Frost', 'Jede Frost-Karte auf ihn senkt seinen Zähler um 1'], beide: ['Pfeile/Frost', 'Jeder Pfeil und jede Frost-Karte auf ihn senkt seinen Zähler um 1, höchstens 4 je Zug'] };
const eigeneRegel = e => !!(e.nebel || e.spiegel || e.brech || e.meister || e.key === 'reifgarde');   // Akt II (S-64): Wer schon eine Frage stellt, bekommt keine zweite
const setzeSchwach = (e, art, n) => { if (e) e.schwach = { art, n, max: n }; };
const etappe14 = cfg => cfg.etappe !== undefined ? cfg.etappe : G.route ? G.route.i : G.station || 0;
const offen = e => !!(e && e.offen && C && C.turn <= e.offen);
// Eine neue Reihe kommt erst an und setzt dabei aus: Der Zähler zählt erst danach, sonst verpufft der Bruch
function riss(e, n) { if (e && e.hp > 0 && e.schwach && !offen(e) && !(e.skip && e.ankunft) && n > 0) {
  if (C.cfg && C.cfg.a34) { const s = e.schwach; if (s.zug !== C.turn) { s.zug = C.turn; s.weg = 0; } n = Math.min(n, SCHWACH.jeZug34 - s.weg); s.weg += n; }   // Akt III/IV: höchstens 4 je Zug, sonst leert ein Pfeil-Deck den Zähler im ersten Zug (sts-veteran)
  e.schwach.n = Math.max(0, e.schwach.n - n); } }
// Erst nach der ganzen Karte, sonst stimmt die Vorschau nicht. `dauer` 1: gilt noch den nächsten Zug lang
function bricht(dauer) { if (!C || C.over) return; C.enemies.forEach(e => { const s = e.schwach; if (!s || s.n > 0 || e.hp <= 0) return;
  e.skip = true; e.aimed = false; e.offen = C.turn + dauer; s.max += SCHWACH.mehr; s.n = s.max; C.stats.bruch = (C.stats.bruch || 0) + 1;
  clog(`${e.name} bricht auf: Er setzt aus und nimmt mehr Schaden.`); KAMPF_HOOKS.fx({ type: 'frei64', i: e.i }); KAMPF_HOOKS.fx({ type: 'stand', text: `${e.name} bricht auf!` }); KAMPF_HOOKS.changed(); }); }
{
  const reihe34 = (L, w) => { const s = SCHWACH.a34[C.cfg.a34]; if (!s) return; const k = Math.min(w * 2, s.length - 2), e = L.slice().sort((a, b) => b.maxHp - a.maxHp)[0]; setzeSchwach(e, s[k], s[k + 1]); };
  const cs = combatStart; combatStart = function (cfg) { const r = cs(cfg); if (!cfg || !C || !einfach()) return r;
    if (cfg.a34) { reihe34(C.enemies, 0); (C.wellen || []).forEach((L, i) => reihe34(L, i + 1)); return r; }
    if (!cfg.isElite || !kariAn() || !v14() || cfg.scripted || cfg.isTraining) return r;
    const flieht = e => e.pattern.some(p => p.t === 'flieh'), chef = C.enemies.slice().sort((a, b) => flieht(a) - flieht(b) || b.maxHp - a.maxHp)[0];   // der Größte: Kleine fallen, bevor man sie aufbricht
    if (!G.flags.akt2) setzeSchwach(chef, 'glut', SCHWACH.glut[Math.min(4, etappe14(cfg))]);
    else { C.enemies.forEach(e => { e.pattern = e.pattern.map(p => p.t === 'blk' && !p.dmg && !e.nebel ? { t: 'atk', v: Math.max(2, Math.round(p.v * .6)), blk: Math.ceil(p.v / 2), n: p.n } : p); });   // Wer sich schützt, schlägt trotzdem zu (sts-veteran: „treffen zu selten“)
      if (cfg.title === ROUTE_FIGHTS.a2_rudel.title) { delete chef.trait; delete chef.traitText; chef.pattern = chef.pattern.map(p => p.hits > 2 ? Object.assign({}, p, { hits: 2 }) : p.t === 'buff' ? { t: 'atk', v: 2, blk: 4, n: p.n } : p).map(p => p.fr ? Object.assign({}, p, { fr: 0 }) : p); }   // Wut und Rudel zusammen, mal drei Bisse: 27 Schaden aus dem Nichts, ein Viertel aller Läufe endete hier
      if (!eigeneRegel(chef)) setzeSchwach(chef, 'blut', SCHWACH.blut); }
    KAMPF_HOOKS.changed(); return r; };
  const pc = playCard; playCard = function (i, z) { const c = C && C.hand[i], L = C ? C.enemies.filter(e => e.schwach) : []; if (!c || !L.length) return pc(i, z);
    const def = cardDef(c), glut = typeof buildVon === 'function' && buildVon(c.id) === 'hitze', ziel = z === undefined ? C.target : z, frost = L.map(e => e.frost), pfeil = c.id.startsWith('vy_b') && CARDS[c.id].rarity === 'token', eis = typeof sorteVon === 'function' && sorteVon(c.id) === 'Frost' && def.type !== 'Kraft', r = pc(i, z);   // auch bessere Pfeile (vy_b3, vy_b5) und Frost am Höchstwert zählen
     if (r === false || !C) return r;
    L.forEach((e, k) => { const a = e.schwach.art;
      if (a === 'glut' && glut) riss(e, def.zahlt && def.zahlt.h ? SCHWACH.zahlt : 1);
      if ((a === 'pfeil' || a === 'beide') && pfeil && e.i === ziel) riss(e, 1);
      if ((a === 'frost' || a === 'beide') && (e.frost > frost[k] || eis && (def.aoe || e.i === ziel))) riss(e, 1); });
    bricht(1); return r; };
  const w = wunde; wunde = function () { C.enemies.forEach(e => { if (e.schwach && e.schwach.art === 'blut') riss(e, 1); }); return w(); };
  const ra = rasen; rasen = function () { const r = ra(); if (r) { C.enemies.forEach(e => { if (e.schwach && e.schwach.art === 'blut') riss(e, SCHWACH.los); }); bricht(1); } return r; };
  const st = startTurn; startTurn = function (f) { const r = st(f); if (C && !C.over) bricht(0); return r; };
  const dc = dmgCalc; dmgCalc = function (b, t, a) { const d = dc(b, t, a); return a && offen(t) ? Math.ceil(d * SCHWACH.offen) : d; };
  if (typeof kbWert === 'function') { const kw = kbWert; kbWert = function () { let v = kw(); if (C && !C.over) C.enemies.forEach(e => { if (e.hp > 0 && e.schwach) v += (offen(e) ? 14 : (e.schwach.max - e.schwach.n) * 14 / e.schwach.max); }); return v; }; }
}
// ---------- Anzeige: Schild über dem Gegner, Regel beim Antippen ----------
const schwachTag = e => !e.schwach || e.hp <= 0 || typeof zweiZu === 'function' && zweiZu(e) ? '' : offen(e) ? '<span class="beute schwach-offen">Offen · ×1,5</span>' : `<span class="beute schwach-tag">${e.z2 ? '' : 'Schwach: '}${SCHWACH_ART[e.schwach.art][0]} · ${e.schwach.n}</span>`;
const schwachSatz = e => e.schwach ? `Schwachstelle: ${SCHWACH_ART[e.schwach.art][1]}. Bei 0 setzt er aus und deine Karten machen anderthalbfachen Schaden` : '';
// Beim ersten Mal je Art eine Blase am Zähler (js/engine/kampf-ui.js), danach reicht der Zähler
function schwachHinweis() { const e = C && !G.tutOff && !AUTO && C.enemies.find(x => x.hp > 0 && x.schwach && !offen(x)); if (!e || (G.tut || {})['schwach_' + e.schwach.art]) return false;
  coach('schwach_' + e.schwach.art, [{ sel: '.schwach-tag', t: 'Seine Schwachstelle', x: `${SCHWACH_ART[e.schwach.art][1]}. Bei <b>0</b> bricht er auf: Er setzt einmal aus, und deine Karten machen bis zum Ende deines nächsten Zuges <b>anderthalbfachen Schaden</b> an ihm.` }]); return true; }

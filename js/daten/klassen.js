// Klassen neben Kari: Ylva (Bolzen, Frost, Verbrennen), Runa (Webstuhl), Bror (Haltungen).
// Entwürfe: docs/design/ylva_deck.md, nornen_deck.md, jotunn_deck.md. NOCH NICHT im Spiel (index.html lädt die Datei nicht), nur für tests/spielen.js und tests/klassen.js.
// Kartenfelder zusätzlich: vor(c,t) vor Block und Schaden · wert(c,t) Schaden · treffer(c,t) Anzahl · blockF(c) Block · nach(c,t) danach · kosten(c) · ohneMult Schaden zählt nicht mit Lawine
const KLASSE = () => C && C.klasse;
// ---------- Auswahl (Handkarte, Ablage, verbrannt) ----------
// C.pending = { type:'wahl', was, zone, min, max, ... }; aufgelöst mit resolveWahl([indizes])
function wahl(was, zone, min, max, p) {
  const n = wahlListe({ zone, n: p && p.n }).length; if (!n) { if (WAHL_LEER[was]) WAHL_LEER[was](p || {}); return; }
  C.pending = Object.assign({ type: 'wahl', was, zone, min: Math.min(min, n), max: Math.min(max, n) }, p || {});
}
function wahlListe(p) { return p.zone === 'exhaust' ? C.exhaust.filter(x => !cardDef(x).exhaust) : p.zone === 'oben' ? C.draw.slice(-p.n).reverse() : C.hand; }
function verbrenne(inst) {
  ladeOdd(); C.exhaust.push(inst); C.verbrannt = (C.verbrannt || 0) + 1; C.verbranntZug = true;
  const c = cardDef(inst); if (c.wennVerbrannt) { C.energy += 1; drawCards(1); }
  if (power('kesselglut')) { const a = livingEnemies(); if (a.length) hitEnemy(a[Math.floor(rnd() * a.length)], power('kesselglut'), true); }
  if (power('mantel')) gainBlock(power('mantel'));
  clog(`${c.name} verbrannt.`);
}
// Ylva: Verbrennen macht heiß (+1 je Karte, die verbrennen lässt), Frost geben kühlt (−1)
const heiss = () => { if (C.klasse === 'ylva') { addHeat(1); ladeOdd(); } };
const ladeOdd = () => { if (G.companions.includes('odr') && !C.duoDone.odr && C.res.odr < RES_MAX) C.res.odr++; };
const nimm = (arr, idx) => idx.slice().sort((a, b) => b - a).map(i => arr.splice(i, 1)[0]).reverse();
const WAHL = {
  verbrennen(p, idx) { const k = nimm(C.hand, idx); k.forEach(verbrenne); if (k.length) heiss(); if (k.length && p.dann) DANN[p.dann](p, k.length); },
  ablegen(p, idx) { nimm(C.hand, idx).forEach(x => C.discard.push(x)); },
  holen(p, idx) { const L = wahlListe(p); idx.map(i => L[i]).forEach(x => { C.exhaust.splice(C.exhaust.indexOf(x), 1); x.frei = true; if (C.hand.length < HAND_MAX) C.hand.push(x); }); },
  retten(p, idx) { const b = nimm(C.hand, idx); const rest = C.hand.splice(0); rest.forEach(verbrenne); if (rest.length) addHeat(Math.ceil(rest.length / 2)); b.forEach(x => { x.frei = true; x.doppelt = true; C.hand.push(x); }); },
  nehmen(p, idx) { const top = C.draw.splice(-Math.min(p.n, C.draw.length)).reverse(); const k = nimm(top, idx); C.hand.push(...k); C.draw.push(...top.reverse()); }
};
const WAHL_LEER = {};
const DANN = {
  ziehen: p => drawCards(p.v), block: p => gainBlock(p.v), energie: p => { C.energy += p.v; },
  schaden: p => { const t = getTarget(); if (t) hitEnemy(t, dmgCalc(p.v, t, true)); }, ziehenJe: (p, n) => drawCards(n)
};
function resolveWahl(idx) {
  const p = C.pending; if (!p || p.type !== 'wahl') return false;
  const n = wahlListe(p).length; idx = [...new Set(idx)].filter(i => i >= 0 && i < n); if (idx.length < p.min || idx.length > p.max) return false;
  C.pending = null; WAHL[p.was](p, idx); checkWin();
  if (C.nochmal && !C.pending) { const x = C.nochmal, c = cardDef(x), st = c.exhaust ? C.exhaust : C.discard, k = st.indexOf(x); C.nochmal = null; if (k >= 0 && !C.over && c.type !== 'Kraft') { st.splice(k, 1); x.frei = true; C.hand.push(x); playCard(C.hand.length - 1); } }
  return true;
}
const neu = (id, n) => { let weg = 0; for (let k = 0; k < n; k++) if (C.hand.length < HAND_MAX) C.hand.push({ id, up: false }); else weg++; if (weg) clog(`Hand voll (${HAND_MAX}): ${weg} ${CARDS[id].name} verloren.`); };

// ---------- Runa: Webstuhl ----------
const FADEN = { urd: { name: 'Urd', zug: 4, schnitt: 9 }, verdandi: { name: 'Verdandi', zug: 4, schnitt: 11 }, skuld: { name: 'Skuld', zug: 8, schnitt: 0 } };
const SKULD_REISST = 24, SKULD_RISS = 10;   // Wächst Skuld über 24, reißt der Faden und trifft Runa selbst
const skuldMax = () => SKULD_REISST + 2 * (C.fadenkraft || 0);   // Fadenstärke hält auch den Faden länger
const fk = () => (C.fadenkraft || 0) + (C.fadenTemp || 0);
function webe(a) { if (C.faden.length >= C.plaetze) schneide(1, false); if (C.plaetze > 0) C.faden.push({ a, w: 6 }); }
function fadenWirkt(f) {
  if (f.a === 'urd') C.block += FADEN.urd.zug + fk();
  else if (f.a === 'verdandi') { const t = getTarget(); if (t) hitEnemy(t, dmgCalc(FADEN.verdandi.zug + fk(), t, false)); }
  else if (!C.steht) f.w += FADEN.skuld.zug + fk();
}
function entlade(f, selbst) {   // Wird Skuld nur verdrängt, trifft sie halb. Erst eine Schnittkarte holt alles heraus
  if (f.a === 'urd') C.block += FADEN.urd.schnitt + fk();
  else { const t = getTarget(); if (t) hitEnemy(t, dmgCalc(f.a === 'skuld' ? (selbst ? f.w : Math.ceil(f.w / 2)) : FADEN.verdandi.schnitt + fk(), t, false)); }
}
function schneide(mal, selbst) {
  const f = C.faden.shift(); if (!f) return false;
  for (let k = 0; k < mal; k++) entlade(f, selbst);
  ladeOdd(); C.schnitte = (C.schnitte || 0) + 1; clog(`${FADEN[f.a].name}-Faden geschnitten.`);
  if (power('lineal')) C.block += power('lineal');
  if (selbst && power('schere') && !C.schereZug) { C.schereZug = true; C.energy += 1; }
  return true;
}
const haengt = a => C.faden.some(f => f.a === a);

// ---------- Bror: Haltungen ----------
function geh(h) {
  if (C.haltung === h) return;
  if (C.haltung === 'ymir') return;                       // Ymir endet erst am Zugende
  if (C.gewechselt && h) { clog('Nur ein Haltungswechsel pro Zug.'); return; }   // „Verlass deine Haltung“ geht immer
  ladeOdd();
  if (C.haltung === 'berg') C.energy += 1;
  C.haltung = h; C.bergZuege = 0; C.gewechselt = true;
  if (h === 'berg') C.inBerg = true;
  if (h === 'lawine' && C.block > 1) { C.block = Math.ceil(C.block / 2); clog('Die Hälfte deines Blocks rutscht ab.'); }
  if (power('hinundher')) gainBlock(power('hinundher'));
  if (h === 'lawine' && power('geroell')) livingEnemies().forEach(e => hitEnemy(e, power('geroell'), true));
  clog(h ? `Haltung: ${h}.` : 'Ohne Haltung.');
}
const haltungMult = () => C.haltung === 'lawine' ? 2 : C.haltung === 'ymir' ? 3 : 1;
const haltungLeid = () => C.haltung === 'lawine' ? (power('hang') ? 1.5 : 2) : 1;
const YMIR_AB = 9;

// Gegenschlag: Jeder Treffer gegen Bror verletzt den Angreifer, auch wenn er durchkommt
const gegenschlag = () => ((C.gegen || 0) + power('dornen')) * (power('hangsturz') && C.haltung === 'lawine' ? 2 : 1) * (C.versteinertGegen ? 2 : 1);
// Kari „Eigene Wärme“: Jeder Verlust im eigenen Zug (Karten, Überhitzung) zählt als Wunde
const wundZug = () => C.wundTurn === C.turn;
function wunde() { C.wunden = (C.wunden || 0) + 1; C.wundTurn = C.turn; if (power('narben')) C.mut += power('narben'); if (hasRelic('gydas_kanne')) gainBlock(5); }
function zahle(n) { G.hp -= n; C.stats.dmgTaken += n; clog(`Kari gibt von seiner Wärme: −${n} LP.`); KAMPF_HOOKS.fx({ type: 'selfdmg', v: n }); if (G.hp <= 0) { G.hp = 0; combatDefeat(); return; } wunde(); }
const arten = () => new Set(C.faden.map(f => f.a)).size;   // Runa: wie viele verschiedene Fäden hängen

// ---------- Zugbeginn und Zugende der Klassen (aufgerufen aus kampf-logik.js) ----------
const KLASSEN_HOOKS = {
  kampf(k) {
    C.klasse = k; C.faden = []; C.plaetze = 3; C.haltung = null; C.geduld = 0; C.bergZuege = 0; C.echo = false; C.kiesel = false;
    if (k === 'runa') C.faden.push({ a: 'verdandi', w: 6 });
  },
  zugbeginn() {
    if (C.zornEnde) { C.zornEnde = false; if (C.haltung === 'lawine') C.haltung = null; }   // Brors Zorn: erst nach dem Gegenschlag vorbei
    C.gegen = 0; C.verbranntZug = false; C.schereZug = false; C.haelt = false; C.steht = false; C.gewechselt = false; C.inBerg = false; C.bolzenZug = 0; C.angriffeZug = 0; C.letzterBolzen = false; C.fadenTemp = 0;
    if (power('koecher')) neu('bolzen', power('koecher'));
    if (power('webstuhl')) C.faden.slice(0, power('webstuhl')).forEach(fadenWirkt);
    if (power('muster') && ['urd', 'verdandi', 'skuld'].every(haengt)) { drawCards(power('muster')); C.energy += 1; }
    if (C.versteinert) { C.petrified = true; C.versteinert = false; C.versteinertGegen = true; C.ymirZieht = true; clog('Versteinert: keine Angriffe in diesem Zug, 2 Karten mehr, dein Gegenschlag zählt doppelt.'); } else C.versteinertGegen = false;
    if (C.klasse === 'bror' && !C.petrified && C.geduld >= YMIR_AB) { C.geduld -= YMIR_AB; if (C.haltung === 'berg') C.energy += 1; C.haltung = 'ymir'; C.bergZuege = 0; C.energy += 2; C.gewechselt = true; C.ymirZieht = true; clog('★ Ymir erwacht!'); }
    checkWin();
  },
  zugende() {
    C.hand.forEach(x => { const c = cardDef(x); if (c.waechst) x.plus = (x.plus || 0) + c.waechst; });
    if (power('lauer') && !C.angriffeZug) C.zielen = (C.zielen || 0) + power('lauer');
    if (power('teppich')) C.block += power('teppich') * arten();
    if (C.klasse === 'runa') {
      C.faden.slice().forEach(f => { if (livingEnemies().length) fadenWirkt(f); });
      C.faden = C.faden.filter(f => { if (f.a !== 'skuld' || C.haelt || f.w <= skuldMax()) return true; G.hp -= SKULD_RISS; C.stats.dmgTaken += SKULD_RISS; clog(`Ein Skuld-Faden reißt: −${SKULD_RISS} LP.`); return false; });
      if (G.hp <= 0) { G.hp = 0; combatDefeat(); return; }
    }
    if (C.musterRiss) { C.musterRiss = false; C.plaetze = Math.max(1, C.plaetze - 1); while (C.faden.length > C.plaetze) schneide(1, false); }
    if (C.klasse === 'bror') {
      if (C.haltung === 'ymir') { C.haltung = null; if (power('ymirblut')) { C.haltung = 'berg'; C.geduld += C.mods.ymirblut || 0; } }
      else if (C.haltung === 'berg') { C.geduld += 1 + power('namen'); C.bergZuege++;
        if (C.bergZuege >= 3 && !power('knienicht')) { C.bergZuege = 0; { C.haltung = null; C.versteinert = true; const n = Math.min(15, C.block); C.block -= n; if (n) C.stoneBlock += n + (hasRelic('basaltring') ? 1 : 0); clog(`Bror versteinert: ${n} Block wird fest.`); } } }
    }
    checkWin();
  }
};

// Karten, die Bror mit Kari teilt: „Starre“ heißt bei ihm „Geh in Berg“
function brorKarte(c) {
  if (c.id === 'kieselhagel') c.dmg = c.isUp ? 6 : 5;
  if (c.id === 'geduld') c.stone = c.isUp ? 14 : 10;
  if (c.id === 'ahnengeduld') c.amount = c.isUp ? 5 : 4;
  const w = { basaltwache: [6, 9], steinhaut: [15, 20], grabstein: [8, 11], bror_schulter: [6, 9] }[c.id]; if (w) c.stone = w[c.isUp ? 1 : 0];
  if (c.id === 'steinruf') { c.text = () => `Geh in Berg. Ziehe ${c.isUp ? 2 : 1}.`; return; }
  const t = c.text; c.text = x => t(x).replace(/, Starre \+\d/, '. Geh in Berg').replace(/Starre \+\d\./, 'Geh in Berg.') + (c.special === 'beben' || c.special === 'steinfaust' ? ' (Lawine zählt nicht, Ymir ×1,5.)' : '');
}
const Y = 'niflheim', N = 'nornen', J = 'jotunn', AN = 'Angriff', BL = 'Block', FE = 'Fertigkeit', SA = 'Kraft';
const k_ = (name, faction, rarity, cost, type, o) => Object.assign({ name, faction, rarity, cost, type }, o);
Object.assign(CARDS, {
  // ================= Ylva =================
  y_schuss: k_('Armbrustschuss', Y, 'basis', 1, AN, { dmg: 8, up: { dmg: 11 }, text: c => `${c.dmg} Schaden.` }),
  y_ducken: k_('Ducken', Y, 'basis', 1, BL, { block: 8, up: { block: 11 }, text: c => `${c.block} Block.` }),
  y_zwei: k_('Zwei Bolzen', Y, 'basis', 0, FE, { n: 2, up: { n: 3 }, nach: c => neu('bolzen', c.n), text: c => `${c.n} Bolzen auf die Hand.` }),
  y_glut: k_('In die Glut', Y, 'basis', 1, BL, { block: 7, up: { block: 10 }, nach: () => wahl('verbrennen', 'hand', 0, 1, { dann: 'energie', v: 1 }), text: c => `${c.block} Block. Verbrenne 1: +1 Energie.` }),
  bolzen: k_('Bolzen', Y, 'token', 0, AN, { exhaust: true, bolzen: true, dmg: 5, wert: c => c.dmg * (power('schuetzin') && !C.bolzenZug ? 3 : 1) + power('egil') + (hotNow() ? 3 : 0), nach: (c, t) => { C.bolzenZug++; if (C.bolzenZug % 3 === 0) addHeat(1); if (power('spitzen') && C.bolzenZug <= 3 && t && t.hp > 0) applyEnemyStatus(t, 'frost', power('spitzen')); }, text: c => `${c.dmg} Schaden. Glühend: +3. Jeder 3. Bolzen im Zug: Hitze +1. Einmalig.` }),
  y_koecher: k_('Köcher leeren', Y, 'common', 1, FE, { n: 3, heat: 1, up: { n: 4 }, nach: c => neu('bolzen', c.n), text: c => `${c.n} Bolzen auf die Hand. Hitze +1.` }),
  y_laufen: k_('Schuss im Laufen', Y, 'common', 1, AN, { dmg: 9, up: { dmg: 12 }, nach: () => neu('bolzen', 1), text: c => `${c.dmg} Schaden. 1 Bolzen.` }),
  y_deckung: k_('In Deckung', Y, 'common', 1, BL, { block: 10, up: { block: 12 }, nach: () => neu('bolzen', 1), text: c => `${c.block} Block. 1 Bolzen.` }),
  y_doppel: k_('Zwei auf einmal', Y, 'common', 1, AN, { dmg: 6, hits: 2, up: { dmg: 8 }, text: c => `${c.dmg} Schaden, zweimal.` }),
  y_spitze: k_('Kalte Spitze', Y, 'common', 1, AN, { dmg: 7, frost: 3, up: { dmg: 9, frost: 4 }, text: c => `${c.dmg} Schaden, ${c.frost} Frost.` }),
  y_reif: k_('Rauer Reif', Y, 'common', 1, FE, { frost: 4, extra: 3, up: { frost: 5, extra: 4 }, nach: (c, t) => { if (hotNow()) { if (t && t.hp > 0) applyEnemyStatus(t, 'frost', c.extra); addHeat(1); } }, text: c => `${c.frost} Frost. Glühend: ${c.extra} Frost mehr, Hitze +1.` }),
  y_schneeloch: k_('Schneeloch', Y, 'common', 1, BL, { block: 8, frost: 3, up: { block: 10, frost: 4 }, text: c => `${c.block} Block, ${c.frost} Frost.` }),
  y_atem: k_('Atem anhalten', Y, 'common', 0, BL, { block: 5, up: { block: 8 }, nach: (c, t) => { if (t && t.frost > 0) drawCards(1); }, text: c => `${c.block} Block. Hat das Ziel Frost: ziehe 1.` }),
  y_aussen: k_('Nach außen', Y, 'common', 0, FE, { exhaust: true, v: 2, up: { v: 3 }, nach: c => wahl('verbrennen', 'hand', 1, 1, { dann: 'ziehen', v: c.v }), text: c => `Verbrenne 1: ziehe ${c.v}. Einmalig.` }),
  y_kohlensack: k_('Kohlensack', Y, 'common', 1, BL, { block: 9, v: 8, up: { v: 12 }, nach: c => wahl('verbrennen', 'hand', 0, 1, { dann: 'block', v: c.v }), text: c => `${c.block} Block. Verbrenne 1: +${c.v} Block.` }),
  y_restwaerme: k_('Restwärme', Y, 'common', 1, AN, { dmg: 8, hotDmg: 7, v: 10, up: { v: 14 }, nach: c => wahl('verbrennen', 'hand', 0, 1, { dann: 'schaden', v: c.v }), text: c => `${c.dmg} Schaden. Verbrenne 1: +${c.v} Schaden. Glühst du schon vorher: +${c.hotDmg}.` }),
  y_holz: k_('Altes Holz', Y, 'common', 1, BL, { block: 9, wennVerbrannt: true, up: { block: 12 }, text: c => `${c.block} Block. Wird sie verbrannt: +1 Energie, ziehe 1.` }),
  y_rutschen: k_('Rutschen und schießen', Y, 'common', 0, AN, { dmg: 3, up: { dmg: 5 }, nach: () => { if (C.letzterBolzen) drawCards(1); }, text: c => `${c.dmg} Schaden. Spielst du sie nach einem Bolzen: ziehe 1.` }),
  y_spur: k_('Spur lesen', Y, 'common', 1, FE, { z: 3, up: { z: 4 }, nach: c => { drawCards(c.z); wahl('ablegen', 'hand', 1, 1); }, text: c => `Ziehe ${c.z}, lege 1 ab.` }),
  y_waden: k_('Wadenschuss', Y, 'common', 1, AN, { dmg: 7, weak: 2, up: { dmg: 10, weak: 3 }, text: c => `${c.dmg} Schaden, ${c.weak} Schwäche.` }),
  y_splitter: k_('Eissplitter', Y, 'common', 1, AN, { dmg: 5, aoe: true, frost: 3, frostAll: true, up: { dmg: 7, frost: 4 }, text: c => `${c.dmg} Schaden und ${c.frost} Frost an alle Gegner.` }),
  y_frostspitzen: k_('Frostspitzen', Y, 'uncommon', 1, SA, { power: 'spitzen', amount: 2, up: { cost: 0 }, text: () => 'Die ersten 3 Bolzen in jedem Zug geben je 2 Frost.' }),
  y_egil: k_('Egils Schule', Y, 'uncommon', 1, SA, { power: 'egil', amount: 2, up: { amount: 3 }, text: c => `Bolzen machen +${c.amount} Schaden.` }),
  y_voll: k_('Voller Köcher', Y, 'uncommon', 1, SA, { power: 'koecher', amount: 1, up: { cost: 0 }, text: () => 'Zu Beginn deines Zuges: 1 Bolzen.' }),
  y_sechster: k_('Der sechste Schuss', Y, 'uncommon', 1, AN, { je: 3, hits: 2, up: { je: 4 }, wert: c => c.je * Math.min(5, C.angriffeZug || 0), text: c => `${c.je} Schaden für jeden Angriff in diesem Zug davor (höchstens 5), zweimal.` }),
  y_naht: k_('Durch die Naht', Y, 'uncommon', 2, AN, { dmg: 20, frost: 5, durchBlock: true, vor: (c, t) => { if (t) t.block = 0; }, up: { dmg: 26 }, text: c => `${c.dmg} Schaden, ignoriert Block. ${c.frost} Frost.` }),
  y_atemweiss: k_('Weißer Atem', Y, 'uncommon', 1, FE, { exhaust: true, up: { cost: 0 }, nach: (c, t) => { if (t && t.frost) applyEnemyStatus(t, 'frost', Math.min(12, t.frost)); }, text: () => 'Verdopple den Frost des Ziels (höchstens +12). Einmalig.' }),
  y_ansteckend: k_('Ansteckende Kälte', Y, 'uncommon', 1, SA, { power: 'ansteckend', amount: 1, up: { cost: 0 }, nach: () => livingEnemies().forEach(e => applyEnemyStatus(e, 'frost', 3)), text: () => 'Alle Gegner 3 Frost. Stirbt ein Gegner mit Frost, geht sein Frost auf die anderen über.' }),
  y_dampf: k_('Dampfstoß', Y, 'uncommon', 1, AN, { m: 4, max: 60, heat: -2, up: { m: 5, max: 80 }, wert: (c, t) => Math.min(c.max, c.m * (t ? t.frost : 0)), nach: (c, t) => { if (t) t.frost = Math.floor(t.frost / 2); }, text: c => `Schaden = ${c.m} × Frost des Ziels, höchstens ${c.max}. Der Frost halbiert sich. Hitze −2.` }),
  y_stiller: k_('Stiller Winter', Y, 'uncommon', 2, BL, { block: 18, kuehlt: true, up: { block: 23 }, nach: () => livingEnemies().forEach(e => { if (e.frost > 0) applyEnemyStatus(e, 'weak', 2); }), text: c => `${c.block} Block. Alle Gegner mit Frost: 2 Schwäche. Hitze −1.` }),
  y_ringwechsel: k_('Ringwechsel', Y, 'uncommon', 1, BL, { block: 10, up: { block: 13 }, nach: () => wahl('verbrennen', 'hand', 0, 1, { dann: 'ziehen', v: 1 }), text: c => `${c.block} Block. Verbrenne 1: ziehe 1.` }),
  y_umbettung: k_('Umbettung', Y, 'uncommon', 1, FE, { n: 4, up: { cost: 0 }, nach: c => wahl('verbrennen', 'hand', 0, c.n, { dann: 'ziehenJe' }), text: c => `Verbrenne bis zu ${c.n} Karten. Ziehe ebenso viele.` }),
  y_kesselglut: k_('Kesselglut', Y, 'uncommon', 1, SA, { power: 'kesselglut', amount: 5, up: { amount: 7 }, text: c => `Für jede Karte, die du verbrennst: ${c.amount} Schaden an einen zufälligen Gegner.` }),
  y_mantel: k_('Eiserner Mantel', Y, 'uncommon', 1, SA, { power: 'mantel', amount: 4, up: { amount: 6 }, text: c => `Für jede Karte, die du verbrennst: ${c.amount} Block.` }),
  y_sten: k_('Stens Handschlag', Y, 'uncommon', 1, BL, { block: 11, up: { block: 14 }, nach: () => { if (C.verbranntZug) C.energy += 1; }, text: c => `${c.block} Block. Hast du in diesem Zug verbrannt: +1 Energie.` }),
  y_flickwerk: k_('Stens Flickwerk', Y, 'uncommon', 1, FE, { exhaust: true, up: { cost: 0 }, nach: () => C.hand.forEach(x => { if (CARDS[x.id].up) x.up = true; }), text: () => 'Verbessere alle Handkarten für diesen Kampf. Einmalig.' }),
  y_decke: k_('Marens Decke', Y, 'uncommon', 1, BL, { block: 12, heal: 3, exhaust: true, up: { block: 15, heal: 4 }, text: c => `${c.block} Block. Heile ${c.heal} LP. Einmalig.` }),
  y_hagel: k_('Bolzenhagel', Y, 'rare', 2, FE, { exhaust: true, heat: 3, up: { cost: 1 }, nach: () => neu('bolzen', 6), text: () => '6 Bolzen auf die Hand. Hitze +3. Einmalig.' }),
  y_schuetzin: k_('Die beste Schützin', Y, 'rare', 1, SA, { power: 'schuetzin', amount: 1, key: true, up: { cost: 0 }, text: () => 'Der erste Bolzen in jedem Zug macht dreifachen Grundschaden (15).' }),
  y_ewig: k_('Ewiger Winter', Y, 'rare', 2, SA, { power: 'ewig', amount: 1, key: true, f: 3, up: { f: 6 }, nach: c => livingEnemies().forEach(e => applyEnemyStatus(e, 'frost', c.f)), text: c => `Alle Gegner ${c.f} Frost. Der Frost der Gegner nimmt nur noch jeden zweiten Zug ab.` }),
  y_erfrieren: k_('Erfrieren', Y, 'rare', 2, FE, { boss: 25, key: true, up: { boss: 35 }, nach: c => livingEnemies().forEach(e => { if (C.isBoss) hitEnemy(e, Math.min(c.boss, e.frost * 3)); else if (e.frost * 2 >= e.hp) hitEnemy(e, e.hp + e.block); }), text: c => `Jeder Gegner, dessen Frost mindestens die Hälfte seiner LP ist, fällt. In Bosskämpfen stattdessen 3 Schaden je Frost, höchstens ${c.boss}.` }),
  y_sieben: k_('Sieben Kessel', Y, 'rare', 2, AN, { aoe: true, je: 6, key: true, up: { je: 8 }, wert: c => c.je * Math.min(7, C.verbrannt || 0), text: c => `${c.je} Schaden an alle für jede verbrannte Karte (höchstens 7, jetzt ${C && !C.over ? Math.min(7, C.verbrannt || 0) : 0}).` }),
  y_ring3: k_('Der dritte Ring', Y, 'rare', 1, FE, { v: 5, up: { v: 7 }, nach: c => { const h = C.hand.splice(0); h.forEach(verbrenne); addHeat(Math.ceil(h.length / 2)); gainBlock(c.v * h.length); neu('bolzen', h.filter(x => x.id !== 'bolzen').length); }, text: c => `Verbrenne deine Hand. Je Karte ${c.v} Block und 1 Bolzen (nicht für Bolzen), je 2 Karten Hitze +1.` }),
  y_maren: k_('Maren holt sie zurück', Y, 'rare', 1, FE, { exhaust: true, n: 1, up: { n: 2 }, nach: c => wahl('holen', 'exhaust', 1, c.n), text: c => `Nimm ${c.n} verbrannte ${c.n > 1 ? 'Karten' : 'Karte'} auf die Hand. Sie kostet 0. Keine Einmalig-Karten. Einmalig.` }),
  y_retten: k_('Ich darf nur einen retten', Y, 'rare', 0, FE, { exhaust: true, up: { retain: true }, nach: () => wahl('retten', 'hand', 1, 1), text: c => `Behalte 1 Handkarte, verbrenne den Rest. Sie kostet 0 und wirkt zweimal. Je 2 verbrannte: Hitze +1. Einmalig.${c.retain ? ' Behalten.' : ''}` }),

  // ================= Runa =================
  n_stab: k_('Rechenstab', N, 'basis', 1, AN, { dmg: 8, up: { dmg: 11 }, text: c => `${c.dmg} Schaden.` }),
  n_riegel: k_('Riegel', N, 'basis', 1, BL, { block: 8, up: { block: 10 }, text: c => `${c.block} Block.` }),
  n_weben: k_('Verdandi weben', N, 'basis', 1, FE, { up: { cost: 0 }, nach: () => webe('verdandi'), text: () => 'Webe Verdandi.' }),
  n_schnitt: k_('Schnitt', N, 'basis', 1, BL, { block: 8, up: { block: 12 }, nach: () => schneide(1, true), text: c => `Schneide deinen ältesten Faden. ${c.block} Block.` }),
  n_erster: k_('Erster Faden', N, 'common', 1, FE, { up: { cost: 0 }, draw: 1, nach: () => webe('verdandi'), text: () => 'Webe Verdandi. Ziehe 1.' }),
  n_gewesen: k_('Was gewesen ist', N, 'common', 1, BL, { block: 8, up: { block: 11 }, nach: () => webe('urd'), text: c => `${c.block} Block. Webe Urd.` }),
  n_kommen: k_('Was kommen muss', N, 'common', 1, FE, { vorschau: 2, up: { vorschau: 4 }, nach: () => webe('skuld'), text: c => `Webe Skuld. Vorschau ${c.vorschau}.` }),
  n_schere: k_('Kleine Schere', N, 'common', 0, FE, { up: { draw: 1 }, nach: () => schneide(1, true), text: c => `Schneide deinen ältesten Faden.${c.draw ? ' Ziehe 1.' : ''}` }),
  n_nadel: k_('Nadelstich', N, 'common', 0, AN, { dmg: 5, up: { dmg: 8 }, wert: c => c.dmg + (haengt('verdandi') ? 3 : 0), text: c => `${c.dmg} Schaden. Hängt Verdandi: +3.` }),
  n_gegenprobe: k_('Gegenprobe', N, 'common', 1, AN, { dmg: 10, up: { dmg: 14 }, nach: () => { if (['urd', 'verdandi', 'skuld'].some(a => C.faden.filter(f => f.a === a).length > 1)) drawCards(1); }, text: c => `${c.dmg} Schaden. Hängen zwei gleiche Fäden: ziehe 1.` }),
  n_nachrechnen: k_('Nachrechnen', N, 'common', 1, AN, { dmg: 3, up: { dmg: 4 }, treffer: () => C.faden.length + 1, text: c => `${c.dmg} Schaden für jeden Faden, der hängt, und noch einmal ${c.dmg}.` }),
  n_wasser: k_('Wasserträgerin', N, 'common', 1, BL, { block: 9, up: { block: 13 }, blockF: c => c.block + (C.faden.length > 1 ? 0 : 4), text: c => `${c.block} Block. Hängt höchstens ein Faden: +4 Block.` }),
  n_knoten: k_('Knoten', N, 'common', 1, BL, { block: 10, up: { block: 13 }, nach: () => { if (C.faden[0]) fadenWirkt(C.faden[0]); }, text: c => `${c.block} Block. Dein ältester Faden wirkt sofort.` }),
  n_quote: k_('Quote', N, 'common', 1, FE, { z: 3, up: { z: 4 }, nach: c => { drawCards(c.z); wahl('ablegen', 'hand', 1, 1); }, text: c => `Ziehe ${c.z}. Lege 1 ab.` }),
  n_masche: k_('Lockere Masche', N, 'common', 1, BL, { block: 5, up: { block: 6 }, blockF: c => c.block * C.faden.length, text: c => `${c.block} Block für jeden Faden, der hängt.` }),
  n_spule: k_('Fallende Spule', N, 'common', 2, AN, { dmg: 16, up: { dmg: 21 }, nach: () => webe('verdandi'), text: c => `${c.dmg} Schaden. Webe Verdandi.` }),
  n_astro: k_('Runas Astrolabium', N, 'uncommon', 1, SA, { power: 'astro', amount: 1, up: { amount: 2 }, nach: c => { C.fadenkraft = (C.fadenkraft || 0) + c.amount; }, text: c => `Fadenstärke +${c.amount}. Skuld reißt um ${2 * c.amount} später.` }),
  n_doppelt: k_('Doppelter Schnitt', N, 'uncommon', 1, FE, { up: { cost: 0 }, nach: () => schneide(2, true), text: () => 'Schneide deinen ältesten Faden. Er entlädt sich zweimal.' }),
  n_lauf: k_('Fadenlauf', N, 'uncommon', 1, FE, { up: { draw: 1 }, nach: () => { webe('urd'); webe('verdandi'); }, text: c => `Webe Urd, dann Verdandi.${c.draw ? ' Ziehe 1.' : ''}` }),
  n_lineal: k_('Verdandis Lineal', N, 'uncommon', 1, SA, { power: 'lineal', amount: 3, up: { amount: 4 }, text: c => `Immer wenn ein Faden durchgeschnitten wird: ${c.amount} Block.` }),
  n_reissen: k_('Bis zum Reißen', N, 'uncommon', 1, FE, { v: 8, up: { v: 12 }, nach: c => { if (!haengt('skuld')) webe('skuld'); C.faden.forEach(f => { if (f.a === 'skuld') f.w += c.v; }); }, text: c => `Hängt keine Skuld, webe eine. Jede Skuld wächst sofort um ${c.v}.` }),
  n_offen: k_('Offener Webstuhl', N, 'uncommon', 1, FE, { exhaust: true, up: { cost: 0 }, nach: () => { C.plaetze = Math.min(5, C.plaetze + 1); webe('urd'); }, text: () => 'Ein Platz mehr am Webstuhl (höchstens 5). Webe Urd. Einmalig.' }),
  n_abrechnung: k_('Abrechnung', N, 'uncommon', 2, AN, { je: 7, up: { je: 9 }, wert: c => c.je * Math.min(5, C.schnitte || 0), nach: () => { C.schnitte = 0; }, text: c => `${c.je} Schaden für jeden Faden, der seit der letzten Abrechnung geschnitten wurde (höchstens 5, jetzt ${C && !C.over ? Math.min(5, C.schnitte || 0) : 0}).` }),
  n_quelle: k_('Kalte Quelle', N, 'uncommon', 1, FE, { heat: -2, draw: 1, up: { cost: 0 }, nach: () => webe('urd'), text: () => 'Webe Urd. Ziehe 1. Hitze −2.' }),
  n_schleuse: k_('Schleuse auf', N, 'uncommon', 2, AN, { je: 5, aoe: true, up: { je: 7 }, vor: c => { let n = 0; while (schneide(1, true)) n++; C._schleuse = n; }, wert: c => c.je * (C._schleuse === undefined ? C.faden.length : C._schleuse), nach: () => { delete C._schleuse; }, text: c => `Schneide alle Fäden. ${c.je} Schaden an alle je Faden.` }),
  n_meinung: k_('Zweite Meinung', N, 'uncommon', 1, FE, { n: 4, up: { n: 6 }, nach: c => wahl('nehmen', 'oben', 1, 1, { n: c.n }), text: c => `Sieh dir die obersten ${c.n} Karten an. Nimm 1 davon auf die Hand.` }),
  n_gleichung: k_('Gleichung', N, 'uncommon', 1, BL, { block: 8, up: { block: 11 }, nach: () => { if (C.enemies.some(e => intentDamage(e) > 0)) webe('urd'); else webe('verdandi'); }, text: c => `${c.block} Block. Will ein Gegner angreifen: webe Urd, sonst Verdandi.` }),
  n_muster: k_('Muster lesen', N, 'uncommon', 1, SA, { bau: 'Muster', power: 'muster', amount: 1, up: { cost: 0 }, text: () => 'Hängen Urd, Verdandi und Skuld: Zu Beginn deines Zuges ziehe 1 und +1 Energie (die Energie nur einmal).' }),
  n_blick: k_('Skulds letzter Blick', N, 'rare', 3, FE, { key: true, up: { cost: 2 }, nach: () => { for (let i = 0; i < 3; i++) webe('skuld'); }, text: () => 'Webe 3 Skuld.' }),
  n_webstuhl: k_('Der ganze Webstuhl', N, 'rare', 2, SA, { power: 'webstuhl', amount: 2, key: true, up: { amount: 3 }, text: c => `Zu Beginn deines Zuges wirken deine ${c.amount} ältesten Fäden ein zweites Mal.` }),
  n_skuldschere: k_('Die Schere der Skuld', N, 'rare', 1, SA, { power: 'schere', amount: 1, key: true, up: { plus: true }, nach: c => { if (c.plus) webe('verdandi'); }, text: c => `Schneidet eine Karte einen Faden (nicht durch Weben): +1 Energie, einmal pro Zug.${c.plus ? ' Webe Verdandi.' : ''}` }),
  n_dreitausend: k_('Dreitausend', N, 'rare', 2, FE, { exhaust: true, key: true, up: { plus: true }, nach: c => { while (schneide(2, true)); if (c.plus) webe('verdandi'); }, text: c => `Schneide alle Fäden. Jeder entlädt sich zweimal.${c.plus ? ' Webe Verdandi.' : ''} Einmalig.` }),
  n_riss: k_('Das Muster zerreißt', N, 'rare', 1, FE, { v: 7, up: { v: 10 }, nach: c => { C.fadenTemp = (C.fadenTemp || 0) + c.v; C.musterRiss = true; }, text: c => `Fadenstärke +${c.v} in diesem Zug. Danach ist ein Platz am Webstuhl weg.` }),
  n_mathe: k_('Schicksal ist Mathematik', N, 'rare', 1, FE, { exhaust: true, up: { exhaust: false }, nach: () => C.faden.slice().forEach(f => { if (C.faden.length < C.plaetze) C.faden.push({ a: f.a, w: f.w }); }), text: c => `Kopiere jeden Faden, der hängt, solange Platz ist.${c.exhaust ? ' Einmalig.' : ''}` }),

  // ================= Bror =================
  j_faust: k_('Faust', J, 'basis', 1, AN, { dmg: 8, up: { dmg: 11 }, text: c => `${c.dmg} Schaden.` }),
  j_ruecken: k_('Rücken', J, 'basis', 1, BL, { block: 8, up: { block: 10 }, text: c => `${c.block} Block.` }),
  j_sitz: k_('Hinsetzen', J, 'basis', 1, BL, { block: 8, up: { block: 11 }, nach: () => geh('berg'), text: c => `Geh in Berg. ${c.block} Block.` }),
  j_auf: k_('Aufstehen', J, 'basis', 1, FE, { draw: 1, up: { cost: 0 }, nach: () => geh('lawine'), text: () => 'Geh in Lawine. Ziehe 1.' }),
  j_los: k_('Losbrechen', J, 'common', 1, AN, { dmg: 11, geht: 'lawine', up: { dmg: 15 }, vor: () => geh('lawine'), text: c => `Geh in Lawine, dann ${c.dmg} Schaden.` }),
  j_grollen: k_('Grollen', J, 'common', 1, FE, { draw: 2, up: { draw: 3 }, nach: () => geh('lawine'), text: c => `Geh in Lawine. Ziehe ${c.draw}.` }),
  j_hinsetzen: k_('Wieder hinsetzen', J, 'common', 1, BL, { block: 9, up: { block: 13 }, nach: () => geh('berg'), text: c => `${c.block} Block. Geh in Berg.` }),
  j_wurf: k_('Kleiner Stein, großer Wurf', J, 'common', 1, AN, { dmg: 11, up: { dmg: 15 }, nach: () => { if (C.haltung === 'berg') gainBlock(5); }, text: c => `${c.dmg} Schaden. In Berg: +5 Block.` }),
  j_breit: k_('Breiter Rücken', J, 'common', 1, BL, { block: 11, l: 18, up: { block: 13, l: 23 }, blockF: c => C.haltung === 'lawine' ? c.l : c.block, text: c => `${c.block} Block. In Lawine: ${c.l} statt ${c.block}.` }),
  j_ungeduld: k_('Ungeduld', J, 'common', 0, AN, { dmg: 6, up: { dmg: 9 }, nach: () => { if (C.haltung === 'lawine') drawCards(1); }, text: c => `${c.dmg} Schaden. In Lawine: ziehe 1.` }),
  j_still: k_('Stillhalten', J, 'common', 1, BL, { block: 9, g: 2, up: { block: 13 }, nach: c => { C.geduld += c.g; }, text: c => `${c.block} Block. Geduld +${c.g}.` }),
  j_moos: k_('Moos ansetzen', J, 'common', 1, FE, { draw: 2, up: { draw: 3 }, nach: () => { if (C.haltung === 'berg') C.geduld += 1; }, text: c => `Ziehe ${c.draw}. In Berg: Geduld +1.` }),
  j_maden: k_('Maden zertreten', J, 'common', 1, AN, { dmg: 9, aoe: true, up: { dmg: 13 }, text: c => `${c.dmg} Schaden an alle Gegner.` }),
  j_atmen: k_('Tief atmen', J, 'common', 1, FE, { draw: 2, up: { block: 5 }, nach: () => { geh(null); C.gewechselt = false; }, text: c => `${c.block ? c.block + ' Block. ' : ''}Ziehe ${c.draw}. Verlass deine Haltung. Du darfst danach noch einmal wechseln.` }),
  j_umfallen: k_('Umfallen', J, 'common', 2, AN, { dmg: 19, up: { dmg: 25 }, nach: () => geh('berg'), text: c => `${c.dmg} Schaden. Geh in Berg.` }),
  j_zorn: k_('Brors Zorn', J, 'uncommon', 1, FE, { exhaust: true, up: { cost: 0 }, nach: () => { if (C.haltung !== 'lawine') { geh('lawine'); C.zornEnde = true; } }, text: () => 'Geh in Lawine. Nach dem nächsten Gegnerzug endet sie. Einmalig.' }),
  j_kleine: k_('Vor die Kleinen stellen', J, 'uncommon', 2, BL, { up: { cost: 1 }, nach: () => { C.block += Math.min(20, C.block); }, text: () => 'Verdopple deinen Block (höchstens +20).' }),
  j_zurueck: k_('Der Berg wirft zurück', J, 'uncommon', 1, SA, { power: 'zurueck', amount: 6, up: { amount: 9 }, text: c => `Wer dich angreift und nur Block trifft, erleidet ${c.amount} Schaden.` }),
  j_hin: k_('Hin und her', J, 'uncommon', 1, SA, { power: 'hinundher', amount: 9, up: { amount: 13 }, text: c => `Immer wenn du die Haltung wechselst: ${c.amount} Block.` }),
  j_geroell: k_('Geröll im Nacken', J, 'uncommon', 1, SA, { power: 'geroell', amount: 12, up: { amount: 17 }, text: c => `Immer wenn du in Lawine gehst: ${c.amount} Schaden an alle.` }),
  j_schlaf: k_('Schwerer Schlaf', J, 'uncommon', 1, FE, { g: 3, block: 5, up: { g: 4, block: 8 }, nach: c => { geh('berg'); C.geduld += c.g; }, text: c => `${c.block} Block. Geh in Berg. Geduld +${c.g}.` }),
  j_tritt: k_('Doppelter Tritt', J, 'uncommon', 1, AN, { dmg: 6, up: { dmg: 8 }, treffer: () => C.inBerg ? 3 : 2, text: c => `${c.dmg} Schaden, zweimal. Bist du in diesem Zug in Berg gegangen: dreimal.` }),
  j_weg: k_('Der Weg des Wassers', J, 'uncommon', 1, FE, { draw: 1, up: { cost: 0 }, nach: () => { C.gewechselt = false; geh(C.haltung === 'berg' ? 'lawine' : 'berg'); }, text: () => 'Wechsle von Berg in Lawine, sonst in Berg, auch wenn du schon gewechselt hast. Ziehe 1.' }),
  j_namen: k_('Alte Namen', J, 'uncommon', 1, SA, { power: 'namen', amount: 1, up: { cost: 0 }, text: () => 'Am Zugende in Berg: Geduld +1 mehr.' }),
  j_hundert: k_('Hundert Winter', J, 'uncommon', 2, AN, { dmg: 14, je: 4, up: { je: 5 }, wert: c => c.dmg + c.je * C.geduld, nach: () => { C.geduld = Math.floor(C.geduld / 2); }, text: c => `${c.dmg} Schaden, +${c.je} je Geduld. Danach halbiert sich deine Geduld.` }),
  j_kruste: k_('Frostkruste', J, 'uncommon', 1, BL, { block: 10, retain: true, waechst: 3, up: { waechst: 5 }, text: c => `${c.block} Block. Behalten. Jeden Zug auf der Hand: +${c.waechst} Block.` }),
  j_knie: k_('Ich knie nicht mehr', J, 'rare', 1, SA, { power: 'knienicht', amount: 1, key: true, up: { cost: 0 }, nach: () => { C.geduld += 1; }, text: () => 'Du versteinerst nicht mehr, egal wie lange du in Berg bleibst. Geduld +1.' }),
  j_hang: k_('Der Hang gibt nach', J, 'rare', 2, SA, { power: 'hang', amount: 1, key: true, up: { cost: 1 }, text: () => 'In Lawine erleidest du nur noch das Anderthalbfache.' }),
  j_ymir: k_('Ymir atmet ein', J, 'rare', 2, FE, { exhaust: true, key: true, g: 5, up: { g: 6 }, nach: c => { C.geduld += c.g; }, text: c => `Geduld +${c.g}. Einmalig.` }),
  j_tal: k_('Das ganze Tal', J, 'rare', 3, AN, { dmg: 15, aoe: true, up: { dmg: 20 }, kosten: () => C && C.haltung === 'lawine' ? 2 : 3, text: c => `${c.dmg} Schaden an alle Gegner. In Lawine kostet sie 1 weniger.` }),
  j_blut: k_('Blut von Ymirs Blut', J, 'rare', 1, SA, { power: 'ymirblut', amount: 1, up: { g: 2 }, nach: c => { C.mods.ymirblut = (C.mods.ymirblut || 0) + (c.g || 0); }, text: c => `Nach Ymirs Erwachen gehst du in Berg.${c.g ? ' Geduld +2.' : ''}` }),
  // ================= Vierter Build je Klasse (22.12.2026) =================
  // Kari: Eigene Wärme. Er zahlt mit LP und wird dadurch stärker.
  k_herzfeuer: k_('Herzfeuer', 'funke', 'common', 1, AN, { dmg: 15, v: 2, up: { dmg: 20 }, vor: c => zahle(c.v), text: c => `Verliere ${c.v} LP. ${c.dmg} Schaden.` }),
  k_geben: k_('Wärme geben', 'funke', 'common', 0, FE, { v: 2, draw: 2, up: { draw: 3 }, vor: c => zahle(c.v), text: c => `Verliere ${c.v} LP. Ziehe ${c.draw}.` }),
  k_aufbaeumen: k_('Aufbäumen', 'vanen', 'common', 1, BL, { bau: 'Wärme', block: 9, up: { block: 12 }, blockF: c => kartenBlock(c) + (G.hp <= maxHpEff() / 2 ? 7 : 0), text: c => `${c.block} Block. Unter halben LP: +7 Block.` }),
  k_narben: k_('Alte Narben', 'vanen', 'uncommon', 1, SA, { power: 'narben', amount: 1, up: { cost: 0 }, text: () => 'Immer wenn dich eine Karte oder die Hitze LP kostet: Zorn +1.' }),
  k_letzteglut: k_('Letzte Glut', 'funke', 'uncommon', 1, AN, { dmg: 8, je: 5, up: { je: 7 }, wert: c => c.dmg + c.je * Math.min(5, C.wunden || 0), text: c => `${c.dmg} Schaden, +${c.je} je Mal, das dich Karten oder Hitze in diesem Kampf LP gekostet haben (höchstens 5).` }),
  k_blutwarm: k_('Blutwarm', 'funke', 'uncommon', 1, BL, { block: 16, v: 3, up: { block: 21 }, vor: c => zahle(c.v), text: c => `Verliere ${c.v} LP. ${c.block} Block.` }),
  k_zurueck: k_('Wärme zurückholen', 'funke', 'rare', 2, AN, { bau: 'Wärme', dmg: 18, max: 10, exhaust: true, key: true, up: { dmg: 24, max: 14 }, vor: (c, t) => { C._w = t ? t.hp : 0; }, nach: (c, t) => { if (t) heal(Math.min(c.max, Math.floor((C._w - t.hp) / 2))); delete C._w; }, text: c => `${c.dmg} Schaden. Heile die Hälfte davon, höchstens ${c.max}. Einmalig.` }),
  // Ylva: Zielen. Ein großer Schuss statt vieler Bolzen.
  y_zielen: k_('Zielen', Y, 'common', 0, FE, { v: 8, up: { v: 12 }, nach: c => { C.zielen = (C.zielen || 0) + c.v; }, text: c => `Dein nächster Angriff, der kein Bolzen ist: +${c.v} Schaden.` }),
  y_ruhig: k_('Ruhige Hand', Y, 'common', 1, BL, { block: 9, v: 5, up: { block: 12, v: 7 }, nach: c => { C.zielen = (C.zielen || 0) + c.v; }, text: c => `${c.block} Block. Zielen +${c.v}.` }),
  y_weit: k_('Weiter Schuss', Y, 'common', 2, AN, { dmg: 19, retain: true, up: { dmg: 26 }, text: c => `${c.dmg} Schaden. Behalten.` }),
  y_lauer: k_('Auf der Lauer', Y, 'uncommon', 1, SA, { power: 'lauer', amount: 12, up: { amount: 16 }, text: c => `Endet dein Zug ohne Angriff: Zielen +${c.amount}.` }),
  y_wind: k_('Wind lesen', Y, 'uncommon', 1, FE, { draw: 2, up: { cost: 0 }, nach: () => { C.zielen = (C.zielen || 0) + 6; }, text: c => `Ziehe ${c.draw}. Zielen +6.` }),
  y_einpfeil: k_('Ein Schuss genügt', Y, 'rare', 2, AN, { dmg: 16, zielMal: 2, key: true, up: { zielMal: 3 }, text: c => `${c.dmg} Schaden. Zielen zählt ${c.zielMal === 3 ? 'dreifach' : 'doppelt'}.` }),
  // Runa: Muster. Drei verschiedene Fäden zugleich halten.
  n_dreiklang: k_('Dreiklang', N, 'common', 1, AN, { bau: 'Muster', dmg: 9, v: 9, up: { dmg: 11, v: 12 }, wert: c => c.dmg + (arten() === 3 ? c.v : 0), text: c => `${c.dmg} Schaden. Hängen Urd, Verdandi und Skuld: +${c.v}.` }),
  n_ordnung: k_('Alles an seinem Platz', N, 'common', 1, BL, { block: 5, je: 3, up: { block: 6, je: 4 }, blockF: c => c.block + c.je * arten(), text: c => `${c.block} Block, +${c.je} für jede Art Faden, die hängt.` }),
  n_fehlt: k_('Was noch fehlt', N, 'uncommon', 1, FE, { up: { cost: 0 }, draw: 1, nach: () => { const a = ['urd', 'verdandi', 'skuld'].find(x => !haengt(x)); if (a) webe(a); }, text: () => 'Webe den ersten Faden, der fehlt: Urd, dann Verdandi, dann Skuld. Ziehe 1.' }),
  n_teppich: k_('Der Wandteppich', N, 'uncommon', 1, SA, { power: 'teppich', amount: 2, up: { amount: 3 }, text: c => `Am Zugende: ${c.amount} Block für jede Art Faden, die hängt.` }),
  n_schwestern: k_('Die drei Schwestern', N, 'rare', 2, FE, { bau: 'Muster', exhaust: true, key: true, up: { cost: 1 }, nach: () => ['urd', 'verdandi', 'skuld'].forEach(webe), text: () => 'Webe Urd, Verdandi und Skuld. Einmalig.' }),
  // Bror: Gegenschlag. Wer ihn schlägt, verletzt sich selbst.
  j_rauhaut: k_('Raue Haut', J, 'common', 1, BL, { block: 8, g: 5, up: { block: 10, g: 8 }, nach: c => { C.gegen = (C.gegen || 0) + c.g; }, text: c => `${c.block} Block. Gegenschlag ${c.g} bis zu deinem nächsten Zug.` }),
  j_dagegen: k_('Dagegenhalten', J, 'common', 1, AN, { dmg: 9, g: 4, up: { dmg: 12, g: 6 }, nach: c => { C.gegen = (C.gegen || 0) + c.g; }, text: c => `${c.dmg} Schaden. Gegenschlag ${c.g} bis zu deinem nächsten Zug.` }),
  j_kanten: k_('Kanten aus Basalt', J, 'uncommon', 1, SA, { power: 'dornen', amount: 5, up: { amount: 7 }, text: c => `Gegenschlag ${c.amount}: Wer dich trifft, erleidet je Treffer ${c.amount} Schaden.` }),
  j_komm: k_('Komm nur', J, 'uncommon', 1, FE, { g: 9, draw: 1, up: { g: 13 }, nach: c => { C.gegen = (C.gegen || 0) + c.g; }, text: c => `Gegenschlag ${c.g} bis zu deinem nächsten Zug. Ziehe 1.` }),
  j_hangsturz: k_('Der Hang schlägt zurück', J, 'rare', 1, SA, { power: 'hangsturz', amount: 1, key: true, up: { cost: 0 }, text: () => 'In Lawine wirkt dein Gegenschlag doppelt.' }),
  // Mehr Karten für die vierten Builds: Jeder Build soll bis zum ersten Boss in mindestens 70 % der Läufe zusammenkommen
  k_ausbrennen: k_('Bis auf die Glut', 'funke', 'common', 1, AN, { bau: 'Wärme', dmg: 8, v: 8, up: { dmg: 11 }, wert: c => c.dmg + (wundZug() ? c.v : 0), text: c => `${c.dmg} Schaden. Hat dich in diesem Zug etwas LP gekostet: +${c.v}.` }),
  k_zaehne: k_('Zähne zusammenbeißen', 'vanen', 'common', 1, BL, { bau: 'Wärme', block: 8, up: { block: 11 }, nach: () => { if (wundZug()) drawCards(1); }, text: c => `${c.block} Block. Hat dich in diesem Zug etwas LP gekostet: ziehe 1.` }),
  k_mantel: k_('Den Mantel teilen', 'vanen', 'common', 1, BL, { bau: 'Wärme', block: 13, v: 2, up: { block: 17 }, vor: c => zahle(c.v), text: c => `Verliere ${c.v} LP. ${c.block} Block.` }),
  k_opfer: k_('Alles für einen Atemzug', 'funke', 'uncommon', 0, FE, { bau: 'Wärme', v: 4, energy: 2, exhaust: true, up: { draw: 2 }, vor: c => zahle(c.v), text: c => `Verliere ${c.v} LP. +${c.energy} Energie.${c.draw ? ` Ziehe ${c.draw}.` : ''} Einmalig.` }),
  k_fieber: k_('Fieber', 'funke', 'uncommon', 1, SA, { bau: 'Wärme', power: 'fieber', amount: 1, up: { cost: 0 }, nach: () => {}, text: () => 'Zu Beginn deines Zuges: Verliere 1 LP. Dafür ziehst du 1 Karte mehr.' }),
  k_warm: k_('Alles, was noch warm ist', 'funke', 'rare', 2, AN, { bau: 'Wärme', key: true, dmg: 14, max: 20, up: { max: 28 }, wert: c => c.dmg + Math.min(c.max, maxHpEff() - G.hp), text: c => `${c.dmg} Schaden, +1 für jedes LP, das dir fehlt (höchstens ${c.max}).` }),
  y_kniend: k_('Kniender Schuss', Y, 'common', 1, AN, { dmg: 9, v: 4, up: { dmg: 12, v: 6 }, nach: c => { C.zielen = (C.zielen || 0) + c.v; }, text: c => `${c.dmg} Schaden. Danach Zielen +${c.v}.` }),
  y_stelle: k_('Die schwache Stelle', Y, 'common', 0, FE, { vuln: 1, v: 3, up: { vuln: 2, v: 5 }, nach: c => { C.zielen = (C.zielen || 0) + c.v; }, text: c => `Verwundbar ${c.vuln}. Zielen +${c.v}.` }),
  y_jaegerin: k_('Geduldige Jägerin', Y, 'uncommon', 1, SA, { power: 'jaegerin', amount: 2, up: { cost: 0 }, text: c => `Immer wenn ein Schuss dein Zielen verbraucht: ziehe ${c.amount}.` }),
  y_atemzug: k_('Ein Atemzug Stille', Y, 'uncommon', 1, FE, { je: 3, up: { je: 4 }, nach: c => { C.zielen = (C.zielen || 0) + c.je * C.hand.length; }, text: c => `Zielen +${c.je} für jede andere Karte auf deiner Hand.` }),
  y_durchalle: k_('Durch zwei Herzen', Y, 'rare', 2, AN, { dmg: 15, aoe: true, key: true, up: { dmg: 21 }, text: c => `${c.dmg} Schaden an alle Gegner. Zielen zählt gegen jeden.` }),
  n_dreimal: k_('Dreimal gezählt', N, 'common', 1, AN, { bau: 'Muster', dmg: 5, up: { dmg: 7 }, treffer: () => arten(), text: c => `${c.dmg} Schaden für jede Art Faden, die hängt.` }),
  n_gleichgewicht: k_('Gleichgewicht', N, 'common', 1, BL, { bau: 'Muster', block: 8, up: { block: 11 }, nach: () => { if (arten() === 3) drawCards(1); }, text: c => `${c.block} Block. Hängen Urd, Verdandi und Skuld: ziehe 1.` }),
  n_neuauf: k_('Neu aufziehen', N, 'uncommon', 0, FE, { bau: 'Muster', max: 12, up: { max: 18 }, nach: c => { let n = 0; C.faden.forEach(f => { if (f.a === 'skuld' && f.w > 6) { n += f.w - 6; f.w = 6; } }); gainBlock(Math.min(c.max, n)); }, text: c => `Skuld fällt auf 6 zurück. Du bekommst so viel Block, wie sie verliert (höchstens ${c.max}).` }),
  n_zuschnitt: k_('Zuschneiden', N, 'common', 1, AN, { dmg: 7, up: { dmg: 10 }, nach: () => schneide(1, true), text: c => `${c.dmg} Schaden. Schneide deinen ältesten Faden.` }),
  n_stueck: k_('Stück für Stück', N, 'uncommon', 1, BL, { block: 7, up: { block: 10 }, nach: () => { schneide(1, true); webe('verdandi'); }, text: c => `${c.block} Block. Schneide deinen ältesten Faden, dann webe Verdandi.` }),
  n_vorahnung: k_('Vorahnung', N, 'common', 1, BL, { block: 9, v: 4, up: { block: 12 }, nach: c => { C.haelt = true; C.faden.forEach(f => { if (f.a === 'skuld') f.w += c.v; }); }, text: c => `${c.block} Block. Jede Skuld wächst sofort um ${c.v}. In diesem Zug reißt keine Skuld.` }),
  n_frist: k_('Die Frist läuft', N, 'uncommon', 1, AN, { dmg: 8, up: { dmg: 13 }, nach: () => { C.steht = true; }, wert: c => c.dmg + C.faden.reduce((a, f) => a + (f.a === 'skuld' ? Math.floor(f.w / 2) : 0), 0), text: c => `${c.dmg} Schaden, dazu die Hälfte jeder Skuld, die hängt. Sie bleibt hängen und wächst in diesem Zug nicht.` }),
  n_urteil: k_('Das Urteil der drei', N, 'rare', 2, AN, { bau: 'Muster', key: true, dmg: 16, up: { dmg: 21 }, treffer: () => arten() === 3 ? 2 : 1, text: c => `${c.dmg} Schaden. Hängen Urd, Verdandi und Skuld: zweimal.` }),
  j_reiz: k_('Ist das alles?', J, 'common', 0, AN, { dmg: 4, g: 3, up: { dmg: 6, g: 5 }, nach: c => { C.gegen = (C.gegen || 0) + c.g; }, text: c => `${c.dmg} Schaden. Gegenschlag ${c.g} bis zu deinem nächsten Zug.` }),
  j_fels: k_('Steh wie ein Fels', J, 'common', 2, BL, { block: 17, g: 6, up: { block: 22, g: 8 }, nach: c => { C.gegen = (C.gegen || 0) + c.g; }, text: c => `${c.block} Block. Gegenschlag ${c.g} bis zu deinem nächsten Zug.` }),
  j_vergelten: k_('Vergeltung', J, 'uncommon', 1, AN, { je: 2, dmg: 6, up: { je: 3 }, wert: c => c.dmg + Math.min(24, c.je * gegenschlag()), text: c => `${c.dmg} Schaden, +${c.je} je Gegenschlag (höchstens +24).` }),
  j_moosdorn: k_('Dornen im Moos', J, 'uncommon', 1, BL, { block: 9, g: 2, up: { block: 11, g: 3 }, nach: c => { C.powers.dornen = (C.powers.dornen || 0) + c.g; }, text: c => `${c.block} Block. Gegenschlag +${c.g} für den ganzen Kampf.` }),
  j_groll: k_('Der Berg vergisst nicht', J, 'rare', 1, SA, { power: 'groll', amount: 2, key: true, up: { amount: 3 }, text: c => `Immer wenn dich ein Treffer LP kostet: Gegenschlag +${c.amount} für den ganzen Kampf.` })
});
// Relikte der Klassen (nur im Testlauf). kl: welche Klasse sie finden kann
Object.assign(RELICS, {
  gydas_kanne: { name: 'Gydas Kanne', tier: 'uncommon', kl: 'kari', text: 'Einmal je Zug, wenn dich eine Karte LP kostet: 4 Block.' },
  gleipnir: { name: 'Gleipnir', tier: 'boss', text: '+1 Energie in jedem Zug. An der Rast kannst du keine Karten mehr verbessern.', turn: () => { C.energy += 1; } },
  drei_wurzeln: { name: 'Faser der drei Wurzeln', tier: 'boss', text: 'In jedem Zug ziehst du 1 Karte mehr.', turn: () => drawCards(1) },
  gjallarhorn: { name: 'Splitter vom Gjallarhorn', tier: 'boss', text: 'Kämpfe gegen Elites und Bosse beginnen mit 20 Block und Zorn 2.', start: () => { if (C.isElite || C.isBoss) C.mut += 2; }, turn: first => { if (first && (C.isElite || C.isBoss)) C.block += 20; } },
  egils_koecher: { name: 'Egils Köcher', tier: 'uncommon', kl: 'ylva', text: 'Jeder Kampf beginnt mit 2 Bolzen auf der Hand.', turn: first => { if (first) neu('bolzen', 2); } },
  vierter_pfosten: { name: 'Der vierte Pfosten', tier: 'boss', kl: 'runa', text: 'Dein Webstuhl hat in jedem Kampf einen Platz mehr.', start: () => { C.plaetze += 1; } },
  moospolster: { name: 'Moospolster', tier: 'uncommon', kl: 'bror', text: 'Jeder Kampf beginnt mit Geduld 2.', start: () => { C.geduld += 2; } }
});
const mal = (id, n) => Array(n).fill(id);
const KLASSEN = {
  kari: { name: 'Kari', vorbild: 'Ironclad', hp: 58, start: START_DECK.slice(), comps: ['astrid', 'bror'], pool: () => Object.keys(CARDS).filter(i => { const c = CARDS[i]; return !c.geschichte && ['common', 'uncommon', 'rare'].includes(c.rarity) && !i.match(/^[ynj]_/) && ['vanen', 'funke', 'jotunn', 'nornen'].includes(c.faction) && (!c.comp || ['astrid', 'bror'].includes(c.comp)); }) },
  ylva: { name: 'Ylva', vorbild: 'Silent', hp: 58, start: [...mal('y_schuss', 4), ...mal('y_ducken', 4), 'y_zwei', 'y_glut'], comps: ['astrid', 'odr'], pool: () => Object.keys(CARDS).filter(i => !CARDS[i].geschichte && i.startsWith('y_') && CARDS[i].rarity !== 'basis') },
  runa: { name: 'Runa', vorbild: 'Defect', hp: 62, start: [...mal('n_stab', 3), 'n_schere', ...mal('n_riegel', 3), 'n_kommen', 'n_weben', 'n_schnitt'], comps: ['astrid', 'odr'], pool: () => Object.keys(CARDS).filter(i => !CARDS[i].geschichte && i.startsWith('n_') && CARDS[i].rarity !== 'basis').concat(['uhrwerk', 'eulenblick', 'fadenschnitt', 'zahnrad', 'webtakt', 'schicksalsfaden', 'scherenschnitt', 'odr_zahnwerk', 'odr_eulensturz', 'odr_feinmechanik'].filter(i => CARDS[i])) },
  bror: { name: 'Bror', vorbild: 'Watcher', hp: 68, start: [...mal('j_faust', 4), ...mal('j_ruecken', 4), 'j_sitz', 'j_auf'], comps: ['astrid', 'odr'], pool: () => Object.keys(CARDS).filter(i => !CARDS[i].geschichte && i.startsWith('j_') && CARDS[i].rarity !== 'basis').concat(['basaltwache', 'steinhaut', 'basaltbeben', 'geduld', 'felswurf', 'steinfaust', 'kieselhagel', 'riesenschritt', 'grabstein', 'steinruf', 'ahnengeduld', 'ymirs_knochen', 'bror_schulter', 'bror_brotkanten']) }
};

// Zu welchem Build gehört eine Karte? Aus dem Kartentext gelesen; für Belohnungen, bei denen mindestens eine Karte zum Deck passt
const MARKEN = { kari: { Speer: /Speer|Herausrei/, Hitze: /Hitze|Glühend/, Stein: /festen Block|fester Block|Starre/, Wärme: /Verliere|LP gekostet|LP kostet/ },
  ylva: { Bolzen: /Bolzen/, Frost: /Frost/, Verbrennen: /[Vv]erbr[ae]nn/, Zielen: /Zielen|kein Bolzen/ },
  runa: { Schneiden: /[Ss]chneide|geschnitten/, Skuld: /Skuld/, Halten: /Fadenstärke|jeden? Faden|Platz mehr|wirkt/, Muster: /Art|drei|fehlt/ },
  bror: { Wechsel: /Lawine|Haltung/, Wand: /festen Block|fester Block/, Geduld: /Geduld|Ymir/, Gegenschlag: /Gegenschlag/ } };
function markenVon(id, klasse) { const c = cardDef({ id }), t = c.name + ' ' + c.text(c); return Object.keys(MARKEN[klasse]).filter(m => c.bau ? c.bau === m : MARKEN[klasse][m].test(t)); }
function deckMarke(deck, klasse) { const z = {}; deck.forEach(x => { if (CARDS[x.id].rarity !== 'basis') markenVon(x.id, klasse).forEach(m => { z[m] = (z[m] || 0) + 1; }); }); const b = Object.entries(z).sort((x, y) => y[1] - x[1])[0]; return b && b[1] >= 2 ? b[0] : null; }

// ---------- Belohnungen für alle Klassen (Spiel und Tests) ----------
// Relikte, die einer Klasse nichts bringen, werden ihr nicht angeboten
const NUTZLOS = { ylva: ['nebelstein', 'frostsplitter', 'basaltring', 'nornenwaage', 'surts_glut', 'brors_kiesel', 'schildbuckel'], runa: ['frostsplitter', 'basaltring', 'idunns_kern', 'nornenwaage', 'surts_glut', 'flintstein', 'brors_kiesel', 'kesselring'],
  bror: ['frostsplitter', 'nornenwaage', 'surts_glut', 'flintstein', 'brors_kiesel', 'kesselring'], kari: [] };
const reliktPasst = (id, k) => { const r = RELICS[id]; return (!r.kl || r.kl === k) && !(NUTZLOS[k] || []).includes(id); };
// Karten der anderen Klassen (Kari findet in der Geschichte nur seine eigenen und die alten Nornen- und Jotunn-Karten)
const karteFremd = (id, k) => CARDS[id].rarity === 'token' || CARDS[id].geschichte || (k === 'kari' ? /^[ynj]_/.test(id) : k === 'ylva' ? !/^y_/.test(id) : false);
// nicht, was in der letzten Belohnung lag, und nichts, was schon zweimal im Deck ist
function wahlErlaubt(c, deck, zuletzt) { const f = c.filter(i => !(zuletzt || []).includes(i) && deck.filter(x => x.id === i).length < 2); return f.length ? f : c; }
// Die dritte Karte ist nie vom selben Typ wie die ersten beiden
function wahlGemischt(c, picks) { if (picks.length < 2 || CARDS[picks[0]].type !== CARDS[picks[1]].type) return c; const f = c.filter(i => CARDS[i].type !== CARDS[picks[0]].type); return f.length ? f : c; }
// Die erste Karte passt zu dem Build, von dem man schon zwei Karten hat
function wahlPassend(c, klasse, deck) { const m = deckMarke(deck, klasse), f = m ? c.filter(i => markenVon(i, klasse).includes(m)) : []; return f.length ? f : c; }
const NARBE = 3;   // Max-LP nach jeder Elite und jedem Boss

// ---------- Begriffe der Klassen (Handbuch, Karten-Tooltips, Terminal) ----------
const KLASSEN_BEGRIFFE = {
  webstuhl: 'Webstuhl: Jeder Faden wirkt am Ende deines Zuges. Ist alles voll, schneidet ein neuer Faden den ältesten (links) durch.',
  urd: 'Urd: Am Zugende 4 Block. Durchgeschnitten sofort 9 Block.',
  verdandi: 'Verdandi: Am Zugende 4 Schaden an dein Ziel. Durchgeschnitten sofort 11 Schaden.',
  skuld: 'Skuld: Beginnt mit 6 und wächst am Zugende um 8. Eine Schnittkarte macht ihren ganzen Wert zu Schaden. Drängt nur ein neuer Faden sie hinaus, ist es die Hälfte. Wächst sie über 24, reißt sie: Du verlierst 10 LP.',
  fadenstaerke: 'Fadenstärke: Jeder Faden wirkt um so viel stärker. Skuld wächst je Punkt um 1 schneller, ihre Grenze steigt um 2.',
  haltung: 'Haltungen: In Berg bleibt dein Block liegen, in Lawine zählt aller Schaden doppelt. Ein Wechsel pro Zug.',
  berg: 'Berg: Dein Block verfällt nicht. Verlassen gibt 1 Energie. Nach 3 Zügen am Stück versteinerst du: Bis zu 15 Block werden fest, der Rest verfällt. Dann folgt ein Zug ohne Angriff, aber mit 2 Karten mehr. Dein teuerster Angriff bleibt dabei auf der Hand.',
  lawine: 'Lawine: Deine Angriffe machen doppelten Schaden, aber du erleidest auch das Doppelte. Beim Eintritt rutscht dein halber Block ab.',
  ymir: 'Ymir: Einen Zug lang dreifacher Schaden, dazu 2 Energie und 2 Karten mehr.',
  geduld: 'Geduld: +1 an jedem Zugende in Berg. Bei 9 erwacht Ymir in deinem nächsten Zug. Bist du dann versteinert, wartet er einen Zug.',
  zielen: 'Zielen: Dein nächster Angriff, der kein Bolzen ist, macht so viel mehr Schaden. Bleibt stehen, bis du schießt.',
  gegenschlag: 'Gegenschlag: Jeder Treffer gegen dich kostet den Angreifer so viel LP.'
};
Object.assign(KEYWORDS, {
  Bolzen: 'Bolzen: Angriff für 0 Energie, 5 Schaden, Einmalig. Glühend +3. Jeder 3. Bolzen im Zug macht Hitze +1.',
  Verbrenne: 'Verbrennen: Die Karte ist für den Rest des Kampfes weg. Macht Hitze +1.',
  Zielen: KLASSEN_BEGRIFFE.zielen, Gegenschlag: KLASSEN_BEGRIFFE.gegenschlag, Urd: KLASSEN_BEGRIFFE.urd, Verdandi: KLASSEN_BEGRIFFE.verdandi, Skuld: KLASSEN_BEGRIFFE.skuld,
  Fadenstärke: KLASSEN_BEGRIFFE.fadenstaerke, Berg: KLASSEN_BEGRIFFE.berg, Lawine: KLASSEN_BEGRIFFE.lawine, Geduld: KLASSEN_BEGRIFFE.geduld,
  Versteinert: 'Versteinert: Ein Zug ohne Angriffe. Kari bekommt 6 festen Block. Bror zieht 2 Karten mehr, sein Gegenschlag zählt doppelt, und sein teuerster Angriff bleibt auf der Hand.',
  Ymir: KLASSEN_BEGRIFFE.ymir, Wunden: 'Wunden: Wie oft dich Karten oder Hitze in diesem Kampf LP gekostet haben.'
});

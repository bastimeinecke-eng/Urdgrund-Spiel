// Kampfregeln 2.0 – reine Logik ohne Bildschirm, damit sie auch in Simulationen läuft.
// Neu in 2.0: Statuseffekte (Verwundbar, Schwäche, Frost, Mut, Ruhe, Faden), Kräfte, Flüchtig/Bewahren,
// Relikt- und Trank-Hooks, Gegner-Absichten mit Statuseffekten, Boss-Phasen, Elite-Eigenschaften.
// Braucht: G (Spielzustand), CARDS, ENEMIES, COMPANIONS, RELICS, POTIONS, cardDef().
// Ereignisse für die Anzeige laufen über KAMPF_HOOKS (in der Simulation leer).

let C = null;
const KAMPF_HOOKS = { log() {}, fx() {}, changed() {} };

const HEAT_MAX = 6, OVERHEAT_AT = 5, HITZE_PLUS = 1, PETRIFY_AT = 4, HAND_MAX = 10;
// Duos (Kartensystem 3.0): seltener, dafür ein echter Höhepunkt. Resonanz bis RES_MAX, dann ist das Duo bereit.
// Jeder Gefährte hat einen großen Moment pro Kampf: Nach seinem Duo bleibt seine Medaille leer (C.duoDone).
const RES_MAX = 5;

function rnd() { return (typeof RNG === 'function') ? RNG() : Math.random(); }
function shuffleArr(a) {
  const arr = a.slice();
  for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
  return arr;
}
function isStory() { return G.mode === 'story'; }
// Max-LP gelten für immer oder gar nicht (Entwickler, 23.12.2026: „bis zur Rast ist zu kompliziert“). In der Geschichte kostet Zehren darum einfach LP, der Winterlauf behält die alte Auszehrung.
function maxHpEff() { return Math.max(klein(20), G.maxHp - (einfach() ? 0 : G.auszehrung || 0)); }
function zehrt(lp, alt) { if (einfach()) G.hp = Math.max(1, Math.min(maxHpEff(), G.hp - lp)); else { G.auszehrung = Math.max(0, Math.min(30, (G.auszehrung || 0) + alt)); G.hp = Math.min(G.hp, maxHpEff()); } }
const zehrText = (lp, alt) => einfach() ? `Kari −${lp} LP` : `Kari −${alt} Max-LP bis zur Rast`;
function clog(msg) { if (C) { C.log.unshift(msg); if (C.log.length > 30) C.log.pop(); } KAMPF_HOOKS.log(msg); }
function hasRelic(id) { return G.relics && G.relics.includes(id); }
function power(id) { return (C && C.powers[id]) || 0; }
// Einfaches Urdgrund (Entwickler, 23.12.2026, docs/design/vereinfachen.md): gilt für die Geschichte, der Winterlauf ruht und behält seine alten Regeln.
const einfach = () => !!G && !G.winter;
function relicHook(ev, a, b) {
  const stand = () => C ? [G.hp, C.block, C.stoneBlock, C.heat, C.energy, C.mut, C.ruhe, C.hand && C.hand.length, C.frost].join() + (C.enemies || []).map(e => [e.hp, e.vuln, e.frost, e.skip].join()).join('|') : '';
  (G.relics || []).forEach(id => { const r = (typeof RELICS !== 'undefined') && RELICS[id]; if (!r || !r[ev]) return;
    const vor = stand(); r[ev](a, b); if (C && stand() !== vor) KAMPF_HOOKS.fx({ type: 'relikt', id }); });
}

// ---------- Kampfbeginn ----------
function combatStart(cfg) {
  const ws = (G.winter && G.winter.stufe) || 0;
  const story = isStory() ? STORY_BALANCE.hp * (cfg.isElite || cfg.isBoss ? STORY_BALANCE.pruefung : 1) : 1;
  // Aufschlag für Elites und Bosse außerhalb der Erzählung. Akt-II-Bosse erkennt man an der Akt-II-Karawane.
  const akt2 = cfg.akt2 || cfg.enemies.some(k => AKT2_GEGNER.includes(k));
  const pr = typeof staerke14 === 'function' && staerke14(cfg) || (einfach() ? (cfg.isBoss ? KLEIN_PRUEFUNG[akt2 ? 'boss2' : 'boss1'] : cfg.isElite ? KLEIN_PRUEFUNG[akt2 || (G.station || 0) >= 5 ? 'elite2' : 'elite'] : (s => ({ hp: KLEIN_WEG.hp[s], dmg: KLEIN_WEG.dmg[s] }))(akt2 || (G.station || 0) >= 5 ? 0 : G.station || 0)) : isStory() ? { hp: 1, dmg: 1 } : cfg.isBoss ? PRUEFUNG[(G.winter ? 'winter' : 'boss') + (akt2 ? 2 : 1)] : cfg.isElite ? PRUEFUNG.elite : { hp: 1, dmg: 1 });
  const hpMult = (einfach() ? 1 : BALANCE.hp) * story * (G.hard ? (cfg.isBoss ? PRUEFUNG.hartBoss.hp : PRUEFUNG.hart.hp) : 1) * pr.hp * (ws >= 1 && cfg.isElite ? 1.15 : 1) * (ws >= 1 && cfg.isBoss ? 1.1 : 1);
  const dmgMult = (isStory() ? STORY_BALANCE.dmg : 1) * (G.hard ? (cfg.isBoss ? PRUEFUNG.hartBoss.dmg : PRUEFUNG.hart.dmg) : 1) * pr.dmg * (cfg.dmgBonus || 1) * (einfach() ? 1 : BALANCE.dmg) * (ws >= 2 ? 1.1 : 1);
  const extra = cfg.hpBonus || 1;
  const bau = (key, i) => {
      const t = einfach() ? kleinerGegner(key) : ENEMIES[key];
      const each = cfg.hpEach ? (cfg.hpEach[i] || 1) : 1;
      const hp = Math.max(klein(12), Math.round(t.hp * hpMult * extra * each));
      // Heilung steht in % der LP und wird nicht mit dem Schadensfaktor hochgerechnet (die LP sind schon skaliert)
      const scale = p => Object.assign({}, p, { v: (p.t === 'blk' || p.t === 'aim' || p.t === 'buff' || p.t === 'heal' || p.t === 'curse') ? p.v : Math.max(einfach() ? 1 : 4, Math.round(p.v * dmgMult)) });
      return { key, i, name: cfg.namen && cfg.namen[i] || t.name, sprite: t.sprite, bild: t.bild || key, trait: t.trait, traitText: t.traitText || ((cfg.waechst || []).includes(i) ? 'Jede Runde Zorn +1.' : undefined), waechst: t.waechst || (cfg.waechst || []).includes(i), hunger: t.hunger, herkunft: t.herkunft, hp, maxHp: hp, block: t.startBlock || 0,
        haltAt: t.haltAt || 0, haltText: t.haltText || '',
        vuln: 0, weak: 0, frost: 0, mut: t.startMut || 0, aimed: false, skip: false, acts: 0, stolen: false, phase: 1, enraged: false,
        pIdx: cfg.startOffset ? (cfg.startOffset[i] || 0) : 0,
        phase2: t.phase2 ? { at: t.phase2.at, text: t.phase2.text, mut: t.phase2.mut || 0, heal: t.phase2.heal || 0, pattern: t.phase2.pattern.map(scale) } : null,
        pattern: t.pattern.map(scale) };
    };
  C = {
    cfg, title: cfg.title, hpStart: G.hp, isTraining: !!cfg.isTraining, isElite: !!cfg.isElite, isBoss: !!cfg.isBoss,
    turn: 0, energy: 0, maxEnergy: 3, block: 0, stoneBlock: 0, stone: 0, petrified: false, petrifyNext: false,
    speer: null, heat: 0, oath: 0, speerFree: false, played: 0, drawMalus: 0, sliceNext: 0, readNext: 0,
    mut: 0, ruhe: 0, weak: 0, vuln: 0, frost: 0, powers: {}, mods: {}, skillsThisTurn: 0, attacksPlayed: 0, cardsTotal: 0,
    talisman: false, maxHit: 0, keyFlash: null,
    firstAtkBonus: hasRelic('torvalds_speer') ? klein(6) : 0,
    draw: shuffleArr(G.deck.map(c => ({ id: c.id, up: c.up, rune: c.rune, mensch: c.mensch }))), hand: [], discard: [], exhaust: [],
    enemies: cfg.enemies.map(bau), wellen: (cfg.wellen || []).map(w => w.map(bau)),   // Wellen: Fällt der letzte Gegner, kommt die nächste Gruppe (Umbau 1.4)
    target: 0, res: { astrid: 0, bror: 0, odr: 0, runa: 0, freja: 0 }, duoDone: {}, log: [], over: false, won: false, lost: false, pending: null,
    stats: { dmgTaken: 0, gerissen: 0, overheats: 0, cardsPlayed: 0, turns: 0, duos: 0, leer: 0 }
  };
  // Sonderregeln der Ausbau-Kämpfe (Story 1.0): Schlitten/Abschnitte, Halten, Alarm, Überleben
  if (cfg.sleds) { C.sleds = cfg.sleds.hp.map(klein); C.sledNames = cfg.sleds.names || C.sleds.map((_, k) => `Schlitten ${k + 1}`); }
  C.alarm = cfg.alarmStart || 0; C.haltenFail = 0;
  G.kampf = { verlust: 0, halten: 0, alarm: C.alarm };
  if (einfach() && hasRelic('brors_kiesel')) C.stoneBlock += 2;
  if (einfach() && hasRelic('schildbuckel')) { const k = C.draw.findIndex(c => c.id === 'gef_astrid'); if (k >= 0) C.hand.push(C.draw.splice(k, 1)[0]); }
  if (hasRelic('baerenzahn')) C.stoneBlock += (einfach() ? 2 : 4) + (hasRelic('basaltring') ? 1 : 0);
  if (hasRelic('schildbuckel') && G.companions.includes('astrid')) C.res.astrid = 1;
  C.petrifyAt = hasRelic('brors_kiesel') ? 5 : PETRIFY_AT; C.nextAoe = false;
  // Held an der Seite: gewählt (G.held) oder der erste, der da ist
  const da = Object.keys(COMPANIONS).filter(k => G.companions.includes(k));
  C.held = einfach() || isSchrein() || isSenken() || !da.length ? null : da.includes(G.held) ? G.held : da[0];
  if (G.klasse && G.klasse !== 'kari') KLASSEN_HOOKS.kampf(G.klasse);   // Ylva, Runa, Bror (js/daten/klassen.js)
  if (cfg.enemies.filter(k => k === 'hrimnirs_jaeger').length > 1) C.enemies[1].pIdx = 2;   // Zwei Jäger zielen nicht im selben Zug
  // Schwerterfeld: Der letzte Zug gegen Viggo. Er steht wie beim Abbruch des Duells (knapp unter einem Viertel) und heißt jetzt bei seinem Namen.
  if (isSenken()) C.enemies.forEach(e => { e.hp = Math.max(1, Math.round(e.maxHp * 0.22)); e.haltAt = 0; e.phase = 2; e.phase2 = null; e.pattern = [{ t: 'blk', v: 0, n: 'Lässt die Klinge sinken' }]; e.pIdx = 0;
    const t = ENEMIES[e.key]; if (t && t.nameNach) e.name = t.nameNach; });
  relicHook('start');
  clog(`Gefecht: ${cfg.title}`);
  startTurn(true);
}

function activeCompanions() { if (einfach() || C && (C.lern || isSchrein() || isSenken())) return []; return Object.keys(COMPANIONS).filter(k => G.companions.includes(k)); }   // im Lernkampf ohne Gefährten (eine Sache pro Moment)

// ---------- Gewinne mit Kraft- und Relikt-Wirkung ----------
function gainBlock(n) { if (n <= 0) return; C.block += n + C.ruhe; }
function gainStone(n, count) {
  if (n <= 0) return;
  C.stoneBlock += n + C.ruhe + (hasRelic('basaltring') ? 1 : 0);
  if (einfach()) { C.stoneBlock = Math.min(STEIN_VOLL, C.stoneBlock); count = 0; }   // keine Starre, dafür eine klare Grenze
  if (count && C.klasse === 'bror') geh('berg'); else if (count) C.stone += count;
  if (power('lawine')) { const alive = livingEnemies(); if (alive.length) {
    const e = C.mods.lawine_ziel ? alive.slice().sort((a, b) => a.hp - b.hp)[0] : alive[Math.floor(rnd() * alive.length)];
    hitEnemy(e, klein(5) * power('lawine'), true); } }
}
// ---------- Torvalds Speer ----------
// C.speer = null (in Karis Hand) oder { i: Gegner, zuege: Züge, die er schon steckt }
const STEIN_VOLL = 12;   // Geschichte: so viel festen Block trägt Kari höchstens
const SIEGEL = 45;       // Ringwächter der Gruft: so viel LP verliert er höchstens pro Runde
const STEIN_LAST = 30;   // Fester Block darüber bröckelt: jede Runde die Hälfte vom Überschuss
const YMIR_MAX = 15;     // Ymirs Knochen verdoppelt, gibt aber höchstens so viel dazu
const TAT_ASTRID = 9;   // Astrid nimmt höchstens so viel von einem Treffer weg
const SPEER_BONUS = 5, SPEER_JE_ZUG = 5, SPEER_BLOCK_MALUS = 5, SPEER_REISS_BLOCK = 8;   // in der Geschichte über klein() ein Drittel, der Malus entfällt
const blockMalus = () => einfach() ? 0 : SPEER_BLOCK_MALUS;
function speerSteckt() { return !!(C && C.speer); }
function speerZurueck(gerissen) {
  if (!C.speer) return;
  C.speer = null;
  if (!gerissen) { drawCards(1); clog('Der Speer liegt wieder in Karis Hand: ziehe 1.'); return; }   // Gegner gefallen
  gainBlock(klein(SPEER_REISS_BLOCK));
  C.stats.gerissen = (C.stats.gerissen || 0) + 1;
  if (power('speerbruder')) { C.mut += power('speerbruder'); clog(`Speerbruder: Zorn +${power('speerbruder')}.`); }
  if (C.mods.speerbruder_block) gainBlock(C.mods.speerbruder_block);
  if (hasRelic('nornenwaage')) gainBlock(klein(5));
}
function reissBonus(c) { return C.speer ? c.reiss + (c.jeZug || klein(SPEER_JE_ZUG)) * C.speer.zuege : 0; }
// Block einer Karte: weniger, solange der Speer steckt
function kartenBlock(c) { return Math.max(0, (c.block || 0) - (C.speer && c.block ? blockMalus() : 0)) + (C.speer && c.steckBlock ? c.steckBlock : 0); }
// Für die Anzeige: Steckt der Speer, zeigt die Karte den Block, der wirklich kommt
function zeigKarte(c) { return C && !C.over && C.speer && c.block && blockMalus() ? Object.assign({}, c, { block: Math.max(0, c.block - SPEER_BLOCK_MALUS), gebremst: true }) : c; }
function addHeat(h) {
  const before = C.heat;
  if (h > 0 && typeof glutTot === 'function' && glutTot()) { if (C.cfg && C.cfg.reif) { clog('Die Glut verpufft am Reif.'); KAMPF_HOOKS.fx({ type: 'verpufft' }); } return; }
  if (h > 0 && C.cfg && C.cfg.gedaempft) h *= 2;   // Gedämpft: am Aquädukt zählt jede Hitze doppelt
  C.heat = Math.max(0, Math.min(heatMax(), C.heat + h)); if (h > 0) brisingSchmilzt();
  if (C.heat < before && power('saatfeuer')) gainBlock(klein(6) * power('saatfeuer'));
  if (C.heat < before && power('runas_tafel') && (C.tafel || 0) < 2) { C.tafel = (C.tafel || 0) + 1; drawCards(power('runas_tafel')); }
  if (C.cfg && C.cfg.gedaempft && C.heat > 3 && h > 0) {
    C.rohre = (C.rohre || 0) + 1; G.flags.a2_rohre = (G.flags.a2_rohre || 0) + 1; clog('Ein Rohr platzt. Irgendwo am anderen Ende wird es kalt.'); KAMPF_HOOKS.fx({ type: 'rohr' });
  }
}
function heal(n) { G.hp = Math.min(maxHpEff(), G.hp + n); }
function applyEnemyStatus(e, k, n) {
  if (!e || e.hp <= 0 || n <= 0) return;
  e[k] += n;
  if (k === 'vuln' && hasRelic('frostsplitter')) e.frost += klein(2);
  KAMPF_HOOKS.fx({ type: 'status', i: e.i, k, v: n });
}
function hotAt() { return C && C.klasse === 'ylva' ? 3 : (hasRelic('surts_glut') ? 3 : 4) - (einfach() ? 1 : 0); }
// Geschichte: eine Stufe mehr Luft, verbrennen erst ab 6 (Entwickler, 24.12.2026)
const ohneUeberhitzen = () => typeof kariAn === 'function' && kariAn() && !(C && C.klasse === 'ylva');   // Umbau 1.4
const heatMax = () => ohneUeberhitzen() ? 99 : HEAT_MAX + (einfach() ? HITZE_PLUS : 0);
function overheatAt() { return ohneUeberhitzen() ? 999 : OVERHEAT_AT + (einfach() ? HITZE_PLUS : 0) + (hasRelic('runas_rechenstab') ? 1 : 0) - (G.flags && G.flags.a2_hitzegrenze ? 1 : 0); }
// Akt II · Finale am Wurzelschrein: ein Kampf, den man nicht gewinnen kann (siehe akt2.js)
function isSchrein() { return C && C.cfg && C.cfg.scripted === 'schrein'; }
function isSenken() { return C && C.cfg && C.cfg.scripted === 'senken'; }
function schreinFloor() { if (isSchrein() && G.hp < 1) { G.hp = 1; if (C.cfg.stand) C.gefallen = true; } }   // stand: Karis letzter Stand (stand14.js), er fällt, und der Pfeil kommt

// ---------- Zugbeginn ----------
function startTurn(first) {
  C.enemies.forEach(e => { e.runde = 0; });
  if (!first) C.enemies.forEach(e => { if (e.hp <= 0) return; const n = (e.waechst ? 1 : 0) + (e.hunger && C.stats.dmgTaken > (C.schadenVor || 0) ? 1 : 0);   // Gegner, die mit der Zeit gefährlicher werden (S-45)
    if (n) { e.mut += n; clog(`${e.name}: Zorn +${n}.`); KAMPF_HOOKS.fx({ type: 'status', i: e.i, k: 'mut', v: n }); } });
  if (!first) (C.stats.jeZug = C.stats.jeZug || []).push(C.stats.dmgTaken - (C.schadenVor || 0));   // fürs Logbuch: Schaden je Zug
  C.schadenVor = C.stats.dmgTaken;
  if (!einfach() && C.stoneBlock > STEIN_LAST) { const n = Math.floor((C.stoneBlock - STEIN_LAST) / 2); if (n) { C.stoneBlock -= n; clog(`Fester Block über ${STEIN_LAST} bröckelt: −${n}.`); } }
  C.amEnde = false; C.turn++; C.stats.turns++;
  let extraDraw = 0;
  C.energy = C.maxEnergy - (C.kalt ? 1 : 0) + (first && hasRelic('andvaranaut') ? 1 : 0); C.oath = 0; C.speerFree = false; C.kalt = false; C.played = 0; C.skillsThisTurn = 0; C.stabWeg = false; C.speerKarten = 0; C.tafel = 0;
  if (C.haltung === 'berg') { /* Berg: Block bleibt liegen */ }
  else if (!power('eiserne_ruhe')) C.block = 0; else C.block = Math.floor(C.block / 2);
  if (first && typeof schlittenHilft === 'function' && !C.isTraining && schlittenHilft('kinder')) C.block += 2;   // S-35: Kari kämpft für die Kinder. Erst nach dem Zurücksetzen, sonst ist es weg
  if (typeof trossZug === 'function') extraDraw += trossZug();   // S-57: Die Karawane hilft (tross.js)
  if (C.speer) {
    C.speer.zuege++;
    const w = C.enemies[C.speer.i];
    if (power('offene_wunde') && w && w.hp > 0) { clog(`Offene Wunde: ${power('offene_wunde')} Schaden.`); hitEnemy(w, power('offene_wunde')); checkWin(); if (C.over) return KAMPF_HOOKS.changed(); }
  }
  if (!first && C.stoneBlock > 0 && C.enemies.some(e => e.hp > 0 && e.trait === 'frass')) { const n = Math.ceil(C.stoneBlock / 4); C.stoneBlock -= n; clog(`Frostfraß: ${n} fester Block zerfällt.`); }
  relicHook('turn', first);
  if (power('fieber')) { zahle(power('fieber')); if (C.over) return; }
  if (power('ahnen')) gainStone(power('ahnen'), 0);
  if (power('saatlied')) heal(power('saatlied'));
  if (power('sturmgesang')) gainBlock(klein(2) * power('sturmgesang') * Math.max(1, G.companions.length));
  if (power('glutkern')) { addHeat(power('glutkern')); if (C.heat >= hotAt()) { C.mut += power('glutkern'); extraDraw += C.mods.glutkern_zug || 0; clog(`Glutkern: Zorn +${power('glutkern')}.`); } }
  C.petrified = C.petrifyNext; C.petrifyNext = false;
  if (C.petrified) {
    if (power('berg_ohne_zeit')) { C.petrified = false; gainStone(15, 0); C.mut += 2; clog('Berg ohne Zeit: Der Stein trägt dich. 15 festen Block, Zorn +2.'); }
    else { gainStone(6, 0); clog('Versteinert: In diesem Zug keine Angriffe, aber 6 festen Block.'); }
  }
  if (C.klasse) { KLASSEN_HOOKS.zugbeginn(); if (C.over) return KAMPF_HOOKS.changed(); }
  C.tatGetan = false; C.mitDemSchlag = false;
  C.missedRound = false;
  let n = 5 + extraDraw + power('fieber') - C.drawMalus; C.drawMalus = 0;
  if (C.cfg && C.cfg.handShrink && !first) n = Math.max(2, n - (C.turn - 1));
  if (first) {
    if (hasRelic('odrs_eule')) n += 1;
    if (hasRelic('verdandis_band')) n -= 2;
    if (!einfach() && G.morale >= 70) n += 1;
    if (!einfach() && G.morale < 30) n -= 1;
  }
  if (isSchrein() && schreinTurn()) { KAMPF_HOOKS.changed(); return; }
  if (isSenken()) { C.discard = C.discard.concat(C.hand); C.hand = [{ id: 'speer_senken', up: false }]; clog('Auf der Hand liegt nur noch eine Karte.'); KAMPF_HOOKS.changed(); return; }
  drawCards(n + (C.ymirZieht ? 2 : 0)); C.ymirZieht = false;
  if (C.haltung === 'ymir' && C.hand.length < HAND_MAX && !C.hand.some(x => cardDef(x).type === 'Angriff')) {   // Ymir erwacht nie mit leeren Händen
    const a = [C.draw, C.discard].flatMap(st => st.map(x => ({ st, x, k: cardDef(x) }))).filter(o => o.k.type === 'Angriff').sort((p, q) => (q.k.cost || 0) - (p.k.cost || 0))[0];
    if (a) { a.st.splice(a.st.indexOf(a.x), 1); C.hand.push(a.x); clog(`Ymir greift nach „${a.k.name}“.`); }
  }
  if (C.cfg && C.cfg.funke && C.turn === 2 && !G.flags.funke_erwacht) { funkeErwacht(); C.funkeNeu = true; }
  if (C.sliceNext > 0 && C.hand.length) {
    for (let k = 0; k < C.sliceNext && C.hand.length; k++) {
      const j = Math.floor(rnd() * C.hand.length); const card = C.hand.splice(j, 1)[0];
      C.discard.push(card); clog(`Faden-Klinge schneidet „${CARDS[card.id].name}“ ab.`);
    }
    C.sliceNext = 0;
  }
  // Galdr (Viggo): Er liest deine Hand und legt die teuerste spielbare Karte unter deinen Stapel (sie kommt als Letzte wieder).
  if (C.readNext > 0) {
    for (let k = 0; k < C.readNext; k++) {
      const kosten = C.hand.map(x => { const d = cardDef(x); return d.unplayable || d.cost === null ? -1 : d.cost; });
      const max = Math.max(-1, ...kosten); if (max < 0) break;
      const top = kosten.map((v, j) => v === max ? j : -1).filter(j => j >= 0), j = top[Math.floor(rnd() * top.length)];
      const card = C.hand.splice(j, 1)[0]; C.draw.unshift(card);
      clog(`Galdr: Er liest „${cardDef(card).name}“ aus deiner Hand und legt sie unter deinen Stapel.`); KAMPF_HOOKS.fx({ type: 'pstatus', k: 'faden', v: 1 });
    }
    C.readNext = 0;
  }
  KAMPF_HOOKS.changed();
}

function drawCards(n) {
  for (let k = 0; k < n; k++) {
    if (C.hand.length >= HAND_MAX) break;
    if (!C.draw.length) { if (!C.discard.length) break; C.draw = shuffleArr(C.discard); C.discard = []; }
    const card = C.draw.pop(); C.hand.push(card);
  }
}

// ---------- Hilfen ----------
function livingEnemies() { return C.enemies.filter(e => e.hp > 0); }
function currentIntent(e) { return e.pattern[e.pIdx % e.pattern.length]; }
// Boss-Wut: ab Zug 6 legen Bossgegner jeden Zug 2 Schaden nach (bei Mehrfachangriffen nur auf den ersten Treffer)
function rage() { return C && C.isBoss && C.turn >= 6 ? (C.turn - 5) * klein(2) : 0; }
function attackValue(e, it, h) {
  let v = (it.v + (h ? 0 : rage()) + e.mut) * (e.aimed ? 2 : 1);
  if (einfach()) { if (e.weak > 0) v -= 1; if (e.halb) v *= 0.5; if (brisingGlueht(e)) v += 1; if (C.vuln > 0) v += 1; }   // feste Zahlen statt Prozente
  else { if (e.weak > 0) v *= 0.75; if (e.halb) v *= 0.5; if (brisingGlueht(e)) v *= BRISING_GLUT; if (C.vuln > 0) v *= 1.25; }
  if (C.haltung) v *= haltungLeid();
  return Math.max(0, Math.round(v));
}
const ATTACK_INTENTS = ['atk', 'purge', 'net', 'ember', 'slice', 'pierce'];
function intentDamage(e) {
  if (e.hp <= 0 || e.skip || e.frost >= e.hp) return 0;
  const it = currentIntent(e);
  if (ATTACK_INTENTS.includes(it.t)) { let s = 0; for (let h = 0; h < (it.hits || 1); h++) s += attackValue(e, it, h); return s; }
  return 0;
}
function incomingDamage() { return C.enemies.reduce((s, e) => s + intentDamage(e), 0) + C.frost; }
// Schaden, gegen den normaler Block nicht hilft (Riesenhammer, Frost)
function pierceDamage() { return C.enemies.reduce((s, e) => s + (e.hp > 0 && !e.skip && currentIntent(e).t === 'pierce' ? intentDamage(e) : 0), 0) + C.frost; }
// Was nach Block und fester Block übrig bleibt. Riesenhammer und Frost gehen durch jeden Block.
function netIncoming() {
  let durch = pierceDamage(), normal = incomingDamage() - durch;
  if (C.mitDemSchlag) {   // Astrid halbiert den stärksten Treffer: Die Anzeige rechnet das schon ein
    const e = C.enemies.filter(x => x.hp > 0 && !x.skip && intentDamage(x) > 0).sort((a, b) => attackValue(b, currentIntent(b), 0) - attackValue(a, currentIntent(a), 0))[0], it = e && currentIntent(e);
    if (it) { const weg = Math.min(TAT_ASTRID, Math.ceil(attackValue(e, it, 0) / 2)); if (it.t === 'pierce') durch = Math.max(0, durch - weg); else normal = Math.max(0, normal - weg); }
  }
  const faeden = C.klasse === 'runa' ? C.faden.filter(f => f.a === 'urd').length * (FADEN.urd.zug + fk()) : 0;   // Urd wirkt vor dem Gegnerzug
  const rest = Math.max(0, normal - (purgeComing() ? 0 : C.block + faeden));
  return Math.max(0, rest - C.stoneBlock) + durch;
}
function purgeComing() { return C.enemies.some(e => e.hp > 0 && !e.skip && currentIntent(e).t === 'purge'); }
function getTarget() {
  if (C.enemies[C.target] && C.enemies[C.target].hp > 0) return C.enemies[C.target];
  const e = C.enemies.find(x => x.hp > 0); if (e) C.target = e.i; return e;
}
function cardCost(c) {
  if (c.cost === null) return null;
  if (c.frei) return 0;
  if (c.kosten) return c.kosten(c);
  if (c.xCost) return C ? C.energy : 0;
  let k = c.cost;
  if (C && C.speerFree && c.speer) return 0;
  if (C && c.speer && power('torvalds_schule') && !C.speerKarten) k = Math.max(0, k - power('torvalds_schule'));
  if (C && c.type === 'Fertigkeit' && !C.stabWeg && C.turn % 2 === 1 && hasRelic('runenstab')) k = Math.max(0, k - 1);
  return k;
}
function canPlay(idx) {
  const inst = C.hand[idx]; if (!inst || C.over || C.pending) return false;
  const c = cardDef(inst);
  if (c.unplayable) return false;
  if (C.petrified && c.type === 'Angriff') return false;
  return cardCost(c) <= C.energy;
}
function dmgCalc(base, target, isAttackCard) {
  let d = base;
  if (isAttackCard) { d += C.oath + C.mut; if (target && C.speer && C.speer.i === target.i) d += klein(SPEER_BONUS); if (C.firstAtkBonus) d += C.firstAtkBonus; }
  if (isAttackCard && C.haltung) d *= C.ohneMult ? (C.haltung === 'ymir' ? 1.5 : 1) : haltungMult();
  if (isAttackCard && C.weak > 0) d = einfach() ? d - 1 : d * 0.75;
  if (target && (target.vuln > 0 || brisingGlueht(target))) d = einfach() ? d + 1 : d * 1.25;
  if (isAttackCard && target && target.trait === 'schuppen') d = Math.max(Math.min(1, d), d - klein(3));
  if (isAttackCard && target && target.trait === 'reifpanzer') d = Math.min(REIFPANZER, d);   // Gegenstück zu Schuppen: viele kleine Schläge statt eines großen
  return Math.max(0, Math.round(d));
}
const REIFPANZER = 6;   // [Wert]
// Vorschau für die Anzeige (ohne Zustand zu ändern)
function hotNow() { return C.heat >= hotAt(); }
// Im Sturm („heatHunt“) gilt schon eine eigene Hitze-Regel, dort glüht nichts zusätzlich.
function brisingGlueht(e) { return !!(C && !(einfach() && (G.station || 0) < 5 && !G.flags.akt2) && BRISING_GEGNER.includes(e.key) && e.hp > 0 && (C.vorHitze === undefined ? C.heat : C.vorHitze) >= hotAt() && !(C.cfg && C.cfg.heatHunt)); }
// Hitze im Augenblick des Treffers, wie in playCard (T-26): erst heizt oder kühlt die Karte, dann trifft sie.
function hitzeBeimTreffer(c) {
  if (c.special === 'entfesseln' || c.special === 'weltenbrand') return 0;
  const h = c.heat || 0; return Math.max(0, Math.min(heatMax(), C.heat + (h > 0 && C.cfg && C.cfg.gedaempft ? 2 * h : h)));
}
function mitTrefferHitze(c, fn) { C.vorHitze = hitzeBeimTreffer(c); try { return fn(); } finally { delete C.vorHitze; } }
function brisingSchmilzt() { C.enemies.forEach(e => { if (e.block > 0 && brisingGlueht(e)) { clog(`${e.name} glüht: Sein Block (${e.block}) schmilzt.`); e.block = 0; } }); }
function baseDamage(c, t) {
  if (c.wert) return c.wert(c, t);
  if (c.special === 'schnitt_bonus') return c.dmg + (t && (t.skip || t.halb) ? c.bonus : 0);
  if (c.reiss) return c.dmg + (C.speer && (!t || t.i === C.speer.i) ? reissBonus(c) : 0);
  if (c.felsDmg) return c.dmg + ((C.fels === undefined ? C.stoneBlock >= klein(10) : C.fels) ? c.felsDmg : 0);
  if (c.special === 'entfesseln') return c.mult * C.heat;
  if (c.special === 'beben') return C.block + C.stoneBlock;
  if (c.special === 'schildstoss') return C.block + (C.imSpiel ? 0 : kartenBlock(c) + C.ruhe);   // Vorschau rechnet den eigenen Block mit
  if (c.special === 'weltenbrand') return c.dmg + c.heatMult * C.heat;
  if (c.special === 'steinfaust') return (c.dmg || 0) + Math.floor(C.stoneBlock * c.mult);
  if (c.special === 'lavafaust') return (c.dmg || 0) + c.mult * C.heat;
  if (c.dmg) return c.dmg;
  return null;
}
function zielBonus(c) { return c.type === 'Angriff' && !c.bolzen && C.zielen ? C.zielen * (c.zielMal || 1) : 0; }
function previewDamage(c, target) {
  const alt = C.haltung; if (c.geht && !C.gewechselt && alt !== 'ymir') C.haltung = c.geht;   // „Geh in Lawine, dann Schaden“: die Haltung zählt schon
  try { return mitTrefferHitze(c, () => vorschauSchaden(c, target)); } finally { C.haltung = alt; }
}
function vorschauSchaden(c, target) {
  const hits = c.treffer ? c.treffer(c, target) : c.hits || 1;
  if (c.special === 'regen') { const n = hotNow() ? 4 : 3; return n * dmgCalc(c.hit, target, true) - (n - 1) * (C.firstAtkBonus || 0); }
  if (c.reiss && C.speer && target && target.i !== C.speer.i) return 0;   // Reißen trifft immer den, in dem der Speer steckt
  let base = baseDamage(c, target); if (base === null) return 0;
  if (c.hotDmg && hotNow()) base += c.hotDmg;
  if (c.hotMult && hotNow()) base *= c.hotMult;
  if (c.type === 'Angriff' && c.cost >= 2 && hasRelic('hammerstiel')) base += Math.ceil(klein(6) / hits);
  C.ohneMult = c.special === 'beben' || c.special === 'steinfaust';
  const z = zielBonus(c), v = dmgCalc(base, target, c.type === 'Angriff') * hits + (z ? dmgCalc(base + z, target, true) - dmgCalc(base, target, true) : 0); C.ohneMult = false;
  return v;
}
// Block, den der Gegner beim Treffer noch hat: Glüht Brising durch diese Karte erst auf, ist er schon geschmolzen (T-26)
function vorschauBlock(c, e) { return c.durchBlock || (c.heat > 0 && mitTrefferHitze(c, () => brisingGlueht(e))) ? 0 : e.block; }
function previewBlock(c) {
  const r = C.ruhe;
  if (c.blockF) { const b = c.blockF(c); return { block: b ? b + r : 0, stone: 0 }; }
  if (c.special === 'herzofen') return { block: c.mult * C.heat + r, stone: 0 };
  if (c.special === 'glutbasalt') return { block: 0, stone: c.base + c.mult * C.heat + r };
  if (c.special === 'geduld') return C.played === 0 ? { block: 0, stone: c.stone + r } : { block: c.block + r, stone: 0 };
  if (c.special === 'ymir') return { block: 0, stone: (c.base || 0) + Math.min(YMIR_MAX, C.stoneBlock + (c.base || 0)) };
  return { block: (c.block ? kartenBlock(c) + r : 0) + (c.hotBlock && hotNow() ? c.hotBlock : 0), stone: c.stone ? c.stone + (C.speer && c.steckStone ? c.steckStone : 0) + (c.felsStone && C.stoneBlock >= klein(10) ? c.felsStone : 0) + r : 0 };
}
function hitEnemy(e, d, noRelic, durch) {
  if (C.halt) return;   // Der Kampf hat angehalten (Viggo): kein Schlag trifft mehr
  let rem = d;
  if (e.block > 0 && !durch) { const a = Math.min(e.block, rem); e.block -= a; rem -= a; }
  if (e.trait === 'siegel') { const frei = Math.max(0, klein(SIEGEL) - (e.runde || 0)); if (rem > frei) { clog(`Siegel: ${rem - frei} Schaden verpufft.`); rem = frei; } e.runde = (e.runde || 0) + rem; }
  e.hp = Math.max(0, e.hp - rem);
  if (d > C.maxHit) C.maxHit = d;
  // Abbruch (Viggo auf dem Schwerterfeld): Fällt er unter die Schwelle, hält der Kampf an. Er stirbt nicht, der Kampf zählt als gewonnen.
  if (e.haltAt && e.hp <= e.maxHp * e.haltAt && !C.over) {
    e.hp = Math.max(1, e.hp); C.over = true; C.won = true; C.halt = true;
    KAMPF_HOOKS.fx({ type: 'hit', i: e.i, v: d }); clog(`★ ${e.haltText || 'Der Kampf hält an.'}`); KAMPF_HOOKS.fx({ type: 'phase', i: e.i, text: e.haltText || 'Der Kampf hält an.' });
    if (G.stats && C.maxHit > (G.stats.maxHit || 0)) G.stats.maxHit = C.maxHit;
    return KAMPF_HOOKS.changed();
  }
  KAMPF_HOOKS.fx({ type: 'hit', i: e.i, v: d });
  if (e.hp > 0) checkPhase(e);
  if (e.hp <= 0) { clog(`${e.name} ${/^Die .*n$/.test(e.name) ? "fallen" : "fällt"}.`); if (C.speer && C.speer.i === e.i) speerZurueck(false); if (e.frost > 0 && power('ansteckend')) livingEnemies().forEach(x => applyEnemyStatus(x, 'frost', e.frost)); if (!noRelic) relicHook('kill', e); }
}
function checkPhase(e) {
  if (C.amEnde) { e.phaseWarte = true; return; }   // Frost und Fäden am Zugende: Die angezeigte Absicht gilt noch, die neue Phase kommt danach
  if (e.phase2 && e.phase === 1 && e.hp <= e.maxHp * e.phase2.at) {
    e.phase = 2; e.pattern = e.phase2.pattern; e.pIdx = 0; e.mut += e.phase2.mut; e.weak = 0; e.vuln = 0; clog(`${e.name} schüttelt Schwäche und Verwundbar ab.`);
    if (e.phase2.heal) { const h = Math.round(e.maxHp * e.phase2.heal / 100); e.hp = Math.min(e.maxHp, e.hp + h); clog(`${e.name} heilt ${h}.`); }
    clog(`★ ${e.name}: ${e.phase2.text}`); KAMPF_HOOKS.fx({ type: 'phase', i: e.i, text: e.phase2.text });
  }
  if (e.trait === 'wut' && !e.enraged && e.hp <= e.maxHp / 2) {
    const w = einfach() ? 2 : 3; e.enraged = true; e.mut += w; clog(`${e.name} rast: Zorn +${w}.`); KAMPF_HOOKS.fx({ type: 'status', i: e.i, k: 'mut', v: w });
  }
}

// ---------- Karte spielen ----------
function playCard(idx, targetIdx) {
  if (!canPlay(idx)) return false;
  if (typeof targetIdx === 'number' && C.enemies[targetIdx] && C.enemies[targetIdx].hp > 0) C.target = targetIdx;
  const inst = C.hand.splice(idx, 1)[0];
  const c = cardDef(inst);
  KAMPF_HOOKS.fx({ type: 'play', inst, key: !!c.key });
  const spent = cardCost(c);
  C.energy -= spent;
  const firstCard = C.played === 0;
  C.played++; C.stats.cardsPlayed++; C.cardsTotal++;
  if (C.played >= 6) C.enemies.forEach(e => { if (e.hp > 0 && e.trait === 'druck') { e.mut += 1; clog(`${e.name}: Überdruck, Zorn +1.`); KAMPF_HOOKS.fx({ type: 'status', i: e.i, k: 'mut', v: 1 }); } });
  if (C.cfg && C.cfg.alarm && C.played === 4) { C.alarm++; G.kampf.alarm = C.alarm; clog(`Zu laut: Alarm ${C.alarm}.`); }
  if (c.speer && c.cost > 0) C.speerKarten = (C.speerKarten || 0) + 1;
  if (c.type === 'Fertigkeit') { C.skillsThisTurn++; if (c.cost > 0) C.stabWeg = true; }
  if (typeof G.stats === 'object' && G.stats) { G.stats.played = G.stats.played || {}; G.stats.played[c.id] = (G.stats.played[c.id] || 0) + 1; }
  const hot = hotNow(); C.fels = C.stoneBlock >= klein(10);   // zählt vor dem eigenen Block der Karte, wie in der Vorschau
  const aoe = c.aoe || (c.type === 'Angriff' && C.nextAoe);
  if (c.type === 'Angriff' && C.nextAoe) C.nextAoe = false;

  // Finale am Wurzelschrein
  if (c.special === 'dazwischen') {
    C.discard = C.discard.concat(C.hand.filter(x => x.id !== 'dazwischenwerfen')); C.hand = [];
    G.hp = 1; C.block = 999; C.dazwischen = true;
    clog('Kari wirft sich vor Pelles Schlitten. Der Pfeil trifft ihn statt den Jungen.'); KAMPF_HOOKS.fx({ type: 'selfdmg', v: 0 });
    KAMPF_HOOKS.changed(); return true;
  }
  if (c.special === 'speer_senken') {
    C.hand = []; C.over = true; C.won = true; C.gesenkt = true;
    clog('Kari legt den Speer in den Schnee.'); KAMPF_HOOKS.changed(); return true;
  }
  if (c.special === 'funkengabe') {
    C.hand = []; C.over = true; C.won = true; C.funkengabe = true;
    clog('Kari legt die Hand auf Ylvas Brust.'); KAMPF_HOOKS.changed(); return true;
  }
  // Kräfte
  if (c.type === 'Kraft') {
    C.powers[c.power] = (C.powers[c.power] || 0) + (c.amount || 1);
    if (c.power === 'ahnen') gainStone(c.amount, 0);
    if (c.brBlock) C.mods.speerbruder_block = (C.mods.speerbruder_block || 0) + c.brBlock;
    if (c.kernDraw) C.mods.glutkern_zug = (C.mods.glutkern_zug || 0) + c.kernDraw;
    if (c.lawineZiel) C.mods.lawine_ziel = 1;
    KAMPF_HOOKS.fx({ type: 'power', name: c.kurz || c.name });
    if (hasRelic('idunns_kern')) heal(klein(3));
  }

  if (c.vor) c.vor(c, getTarget());
  C.ohneMult = c.special === 'beben' || c.special === 'steinfaust';
  if (c.special === 'glutbasalt') { gainStone(c.base + c.mult * C.heat, 1); }
  if (c.special === 'webtakt') C.nextAoe = true;
  if (c.special === 'wuerfel') { if (Math.floor(rnd() * 6) % 2 === 0) { C.energy += 2; clog('Lokis Würfel: gerade – +2 Energie.'); } else { drawCards(3); clog('Lokis Würfel: ungerade – 3 Karten.'); } }
  if (c.special === 'ymir') { if (c.base) gainStone(c.base, 0); C.stoneBlock = Math.min(einfach() ? STEIN_VOLL : 999, C.stoneBlock + Math.min(YMIR_MAX, C.stoneBlock)); clog('Ymirs Knochen: fester Block verdoppelt.'); }
  if (c.special === 'abkuehlen') { const h = C.heat; addHeat(-h); gainBlock(h * c.mult); }
  if (c.special === 'steinbruch') { const s = C.stone; C.stone = 0; drawCards(s); C.energy += Math.min(1, Math.floor(s / 2)); }

  if (c.heat && c.special !== 'lavafaust') addHeat(c.heat);

  // Block
  if (c.special === 'herzofen') gainBlock(c.mult * C.heat);
  else if (c.special === 'geduld') {
    if (firstCard) gainStone(c.stone, 1); else gainBlock(c.block);
  } else {
    if (c.blockF) gainBlock(c.blockF(c)); else if (c.block) gainBlock(kartenBlock(c) + (inst.plus || 0));
    if (c.stone) gainStone(c.stone + (C.speer && c.steckStone ? c.steckStone : 0) + (c.felsStone && C.stoneBlock >= klein(10) ? c.felsStone : 0), c.stoneGain === undefined ? 1 : c.stoneGain);
  }
  if (c.hotBlock && hot) gainBlock(c.hotBlock);
  if (c.hotEnergy && hot) C.energy += c.hotEnergy;
  if (c.heal) heal(c.heal);
  if (c.oath) C.oath += c.oath;
  const steckte = speerSteckt();
  if (c.mut) C.mut += c.mut;
  if (steckte && c.steckMut) C.mut += c.steckMut;
  if (c.special === 'bohren') { if (C.speer) C.speer.zuege += c.n; drawCards(1); }
  if (c.ruhe) C.ruhe += c.ruhe;
  if (c.special === 'kein_zurueck') C.speerFree = true;

  // Schaden
  if (c.reiss && C.speer && C.enemies[C.speer.i].hp > 0) C.target = C.speer.i;
  const target = getTarget();
  C.imSpiel = true; let base = baseDamage(c, target); C.imSpiel = false;
  if (c.special === 'entfesseln') addHeat(-C.heat);
  if (c.special === 'lavafaust') addHeat(c.heat);   // erst rechnen, dann abkühlen, wie in der Vorschau
  if (c.special === 'weltenbrand') { const h = C.heat; if (h > 0) addHeat(-h); }
  if (base !== null && c.hotDmg && hot) base += c.hotDmg;
  if (base !== null && c.hotMult && hot) base *= c.hotMult;
  if (base !== null && c.type === 'Angriff' && c.cost >= 2 && hasRelic('hammerstiel')) base += Math.ceil(klein(6) / Math.max(1, c.treffer ? c.treffer(c, target) : c.hits || 1));
  if (c.special === 'regen') {
    const n = hot ? 4 : 3;
    for (let k = 0; k < n; k++) { const t = getTarget(); if (!t) break; if (aoe) livingEnemies().forEach(e => hitEnemy(e, dmgCalc(c.hit, e, true))); else hitEnemy(t, dmgCalc(c.hit, t, true)); C.firstAtkBonus = 0; }
  }
  if (base !== null) {
    const hits = c.treffer ? c.treffer(c, target) : c.hits || 1;
    for (let k = 0; k < hits; k++) {
      const zl = k === 0 ? zielBonus(c) : 0;   // Ylva: „Zielen“ gilt für den ersten Treffer
      if (aoe) livingEnemies().forEach(e => hitEnemy(e, dmgCalc(base + zl, e, c.type === 'Angriff'), false, c.durchBlock));
      else { const t = getTarget(); if (t && (!c.nurZiel || t === target)) hitEnemy(t, dmgCalc(base + zl, t, c.type === 'Angriff'), false, c.durchBlock); }
      if (c.type === 'Angriff') C.firstAtkBonus = 0;
    }
    if (zielBonus(c)) { C.zielen = 0; if (power('jaegerin')) drawCards(power('jaegerin')); }
    if (c.reiss && steckte) { if (!C.speer) C.speer = { i: target.i, zuege: 0 }; speerZurueck(true); }   // auch wenn der Gegner daran stirbt
    if (c.special === 'beben') { C.stoneBlock = Math.floor(C.stoneBlock / 2); }
  }
  if (c.wurf && target && target.hp > 0 && !(C.speer && C.speer.i === target.i)) { C.speer = { i: target.i, zuege: 0 }; clog(`Der Speer steckt in ${target.name}.`); KAMPF_HOOKS.fx({ type: 'speer', i: target.i }); }
  if (c.type === 'Angriff') {
    C.attacksPlayed++;
    if (hasRelic('gungnir_splitter') && C.attacksPlayed % 5 === 0) { C.energy += 1; clog('Gungnirs Splitter: +1 Energie.'); }
  }
  const tgts = aoe ? livingEnemies() : (target && target.hp > 0 ? [target] : []);
  if (c.vuln) tgts.forEach(e => applyEnemyStatus(e, 'vuln', c.vuln));
  if (c.weak) (c.weakAll ? livingEnemies() : tgts).forEach(e => applyEnemyStatus(e, 'weak', c.weak));
  if (c.kuehlt && C.heat > 0) addHeat(-1);

  if (c.giftDoppel) tgts.forEach(e => { if (e.frost > 0) applyEnemyStatus(e, 'frost', e.frost); });   // Schlangengift+: erst verdoppeln
  if (c.frost) (c.frostAll ? livingEnemies() : tgts).forEach(e => applyEnemyStatus(e, 'frost', c.frost));
  if (c.selfFrost && !hot) { C.frost += c.selfFrost; KAMPF_HOOKS.fx({ type: 'pstatus', k: 'frost', v: c.selfFrost }); }   // die Schuppe brennt, außer Kari glüht
  if (c.cut && target && target.hp > 0) { setzeAus(target); if (c.selbstMalus) C.drawMalus += c.selbstMalus; }
  if (c.energy) C.energy += c.energy;
  if (steckte && c.steckEnergy) C.energy += c.steckEnergy;
  C.ohneMult = false; delete C.fels;
  if (C.klasse && c.type === 'Angriff') C.angriffeZug = (C.angriffeZug || 0) + 1;
  if (c.nach) c.nach(c, target);
  if (C.klasse) C.letzterBolzen = !!c.bolzen;
  if (c.special === 'steinruf') { if (C.klasse === 'bror') { geh('berg'); drawCards(c.isUp ? 2 : 1); } else { C.stone += 1; if (C.stone >= 2) drawCards(c.n || 2); } }

  if (c.special === 'riegel' && C.enemies.some(e => intentDamage(e) > 0)) drawCards(1);
  if (c.special === 'wechselbalg') {
    const n = C.hand.length; C.discard.push(...C.hand); C.hand = []; drawCards(n + c.extra);
  }
  if (c.draw && !c.vorschau) drawCards(c.draw);
  if (steckte && c.steckDraw) drawCards(c.steckDraw);
  if (c.hotDraw && hot) drawCards(c.hotDraw);
  if (c.seidr) {
    const pos = Math.floor(rnd() * (C.draw.length + 1)); C.draw.splice(pos, 0, { id: 'seidr_schuld', up: false });
  }
  if (c.vorschau && !C.draw.length) { clog('Der Stapel ist leer: keine Vorschau.'); if (c.draw) drawCards(c.draw); if (c.special === 'eidesfaden' && steckte) drawCards(1); }
  else if (c.vorschau) C.pending = { type: 'vorschau', n: c.vorschau, draw: (c.draw || 0) + (c.special === 'eidesfaden' && C.speer ? 1 : 0) };

  delete inst.frei;
  if (c.type === 'Kraft') { /* Kräfte verschwinden aus dem Deck für diesen Kampf */ }
  else (c.exhaust ? C.exhaust : C.discard).push(inst);
  if (c.exhaust && power('feinmechanik')) drawCards(power('feinmechanik'));

  if (inst.doppelt) {   // Ylva „Ich darf nur einen retten“: die Karte wirkt ein zweites Mal
    delete inst.doppelt;
    if (C.pending) C.nochmal = inst;   // erst die Auswahl, dann die zweite Wirkung (resolveWahl)
    else if (!C.over && c.type !== 'Kraft') { const st = c.exhaust ? C.exhaust : C.discard, k = st.indexOf(inst); if (k >= 0) { st.splice(k, 1); inst.frei = true; C.hand.push(inst); checkWin(); if (!C.over) playCard(C.hand.length - 1); } }
  }
  // Resonanz
  activeCompanions().forEach(k => { if (!C.duoDone[k] && COMPANIONS[k].charges(c) && C.res[k] < RES_MAX) { C.res[k]++; KAMPF_HOOKS.fx({ type: 'laden', k }); } });
  relicHook('play', c);

  clog(`${c.name}${c.isUp ? '+' : ''} gespielt.`);
  checkWin();
  KAMPF_HOOKS.changed();
  return true;
}

// Vorschau auflösen: keep = Liste der Indizes (0 = oberste Karte), die oben bleiben; Rest auf die Ablage
function vorschauCards() { if (!C.pending) return []; return C.draw.slice(-C.pending.n).reverse(); }
function resolveVorschau(discardIdx) {
  if (!C.pending) return;
  const n = Math.min(C.pending.n, C.draw.length);
  const top = C.draw.splice(C.draw.length - n, n).reverse(); // top[0] = oberste
  const keep = [];
  let weg = 0;
  top.forEach((card, i) => { if (discardIdx.includes(i)) { C.discard.push(card); weg++; } else keep.push(card); });
  for (let i = keep.length - 1; i >= 0; i--) C.draw.push(keep[i]);
  const nach = C.pending.draw || 0;
  C.pending = null;
  if (weg && power('schicksalsfaden')) {
    for (let k = 0; k < weg; k++) { const t = getTarget(); if (!t) break; hitEnemy(t, power('schicksalsfaden'), true); }
    clog(`Schicksalsfaden: ${weg} × ${power('schicksalsfaden')} Schaden.`);
  }
  if (nach) drawCards(nach);
  checkWin();
  KAMPF_HOOKS.changed();
}

// ---------- Tat des Helden an Karis Seite: einmal pro Zug, 1 Energie ----------
function canTat() { return !!(C && !C.over && !C.pending && C.held && !C.lern && !C.tatGetan && C.energy >= 1); }
function heldTat() {
  if (!canTat()) return false;
  const k = C.held, t = getTarget();
  C.energy -= 1; C.tatGetan = true; C.stats.taten = (C.stats.taten || 0) + 1;
  if (k === 'astrid') C.mitDemSchlag = true;
  else if (k === 'bror') gainStone(9, 1);
  else if (k === 'odr') { C.energy += 1; C.pending = { type: 'vorschau', n: 2, draw: 1 }; }
  else if (k === 'runa') { addHeat(-2); gainBlock(12); }
  else if (k === 'freja' && t) { hitEnemy(t, dmgCalc(8, t, false)); applyEnemyStatus(t, 'weak', 1); }
  clog(`${COMPANIONS[k].name}: ${HELDEN_TATEN[k].name}.`);
  KAMPF_HOOKS.fx({ type: 'tat', k });
  checkWin(); KAMPF_HOOKS.changed();
  return true;
}

// Aussetzen: Der Hauptgegner eines Bosskampfs lässt sich nur einmal ganz stoppen, danach schlägt er nur noch halb zu
function setzeAus(e) {
  if (!e || e.hp <= 0) return;
  if (C.isBoss && e.i === 0 && e.hatAusgesetzt && !e.skip) { e.halb = true; clog(`${e.name} kennt den Trick: nur noch halber Schaden.`); return; }
  e.skip = true; e.hatAusgesetzt = true; clog(`${e.name} setzt aus.`);
}

// ---------- Duo-Kombo ----------
function canDuo(k) { return C && !isSchrein() && !isSenken() && !C.over && !C.pending && G.companions.includes(k) && !C.duoDone[k] && C.res[k] >= RES_MAX; }
function triggerDuo(k) {
  if (!canDuo(k)) return false;
  C.res[k] = 0; C.duoDone[k] = true; C.stats.duos++;
  const t = getTarget();
  // Werte stehen auch in COMPANIONS[k].duoText (js/daten/gefaehrten.js, akt2_daten.js)
  if (k === 'astrid') {
    // Steckt der Speer, treiben Astrid und Kari ihn gemeinsam tiefer.
    const d = C.speer ? 15 : 10; gainBlock(12);
    livingEnemies().forEach(e => hitEnemy(e, dmgCalc(d, e, false)));
    clog('★ Astrid: Schildwall von Grünfjord!');
  } else if (k === 'bror') {
    gainStone(15, 2);
    if (t) hitEnemy(t, dmgCalc(Math.min(60, C.block + C.stoneBlock), t, false));
    clog('★ Bror: Erdstoß der Erstgeborenen!');
  } else if (k === 'odr') {
    drawCards(2);
    if (t && t.hp > 0) setzeAus(t);
    clog('★ Odd: Uhrwerk-Faden!');
  } else if (k === 'runa') {
    const h = C.heat; addHeat(-h); gainBlock(6 * h);
    livingEnemies().forEach(e => hitEnemy(e, dmgCalc(6 * h, e, false)));
    clog(`★ Runa: Gegenrechnung! Hitze ${h} → 0.`);
  } else if (k === 'freja') {
    livingEnemies().forEach(e => { hitEnemy(e, dmgCalc(16, e, false)); applyEnemyStatus(e, 'weak', 2); });
    gainBlock(16); clog('★ Freya: Ruder der Sippen!');
  }
  KAMPF_HOOKS.fx({ type: 'duo', k });
  checkWin();
  KAMPF_HOOKS.changed();
  return true;
}

// ---------- Tränke ----------
function canPotion(i) { const p = G.potions && G.potions[i]; return !!(C && !C.over && !C.pending && p && POTIONS[p]); }
function usePotion(i) {
  if (!canPotion(i)) return false;
  const id = G.potions.splice(i, 1)[0], P = POTIONS[id], t = getTarget();
  P.use(t);
  clog(`Trank: ${P.name}.`); KAMPF_HOOKS.fx({ type: 'potion', name: P.name });
  checkWin(); KAMPF_HOOKS.changed();
  return true;
}

// ---------- Zugende & Gegnerzug ----------
function damagePlayer(d, src, pierce, von) {
  if (C.mitDemSchlag && d > 0 && d >= (C.schlagMax || 0)) { C.mitDemSchlag = false; d -= Math.min(TAT_ASTRID, Math.ceil(d / 2)); KAMPF_HOOKS.fx({ type: 'schlag' }); clog(`Astrid nimmt den Schlag mit: nur noch ${d}.`); }
  let rem = d;
  if (!pierce || C.block >= 999) { const a = Math.min(C.block, rem); C.block -= a; rem -= a; }
  if (!pierce || C.block >= 999) { const s = Math.min(C.stoneBlock, rem); C.stoneBlock -= s; rem -= s; }
  if (rem > 0 && C.sleds && C.sleds.some(h => h > 0)) {
    let j = C.sleds.length - 1; while (j >= 0 && C.sleds[j] <= 0) j--;
    if (C.cfg.sleds.order === 'mitte') { const lebend = C.sleds.map((h, k) => h > 0 ? k : -1).filter(k => k >= 0); j = lebend[Math.floor(rnd() * lebend.length)]; }
    C.sleds[j] -= rem; clog(`${src}. Getroffen: ${C.sledNames[j]} (${Math.max(0, C.sleds[j])} übrig).`);
    if (C.sleds[j] <= 0) { clog(`${C.sledNames[j]} ist verloren.`); G.kampf.verlust++; if (C.cfg.sleds.pflicht) return combatDefeat(); }
    KAMPF_HOOKS.fx({ type: 'raub' }); return;
  }
  if (rem > 0 && isSchrein() && !C.cfg.stand) {
    // Im Finale trifft jeder nicht geblockte Schlag die Schlitten, nicht Kari
    const tote = Math.max(1, Math.round(rem / (einfach() ? 1.3 : 4))); loseSurvivors(tote, 'Hrimnirs Männer fallen über die Schlitten am Schrein her');
    C.schreinTote = (C.schreinTote || 0) + tote; clog(`${src}: ${tote} Menschen an den Schlitten sterben.`); KAMPF_HOOKS.fx({ type: 'raub' }); return;
  }
  if (rem > 0) { G.hp -= rem; C.stats.dmgTaken += rem; KAMPF_HOOKS.fx({ type: 'selfdmg', v: rem }); } else KAMPF_HOOKS.fx({ type: 'geblockt' });
  if (rem > 0 && von && von.trait === 'fadenbeisser') { if (C.klasse === 'runa' && C.faden.length) { const f = C.faden.shift(); clog(`${von.name} beißt ${FADEN[f.a].name} durch.`); } else if (C.klasse !== 'runa') C.drawMalus += 1; }
  if (rem > 0 && von && von.trait === 'blutspur') { von.mut += 1; clog(`${von.name}: Zorn +1.`); }
  if (rem > 0 && power('groll')) C.powers.dornen = (C.powers.dornen || 0) + power('groll');
  if (rem <= 0 && power('zurueck') && von && von.hp > 0) hitEnemy(von, power('zurueck'), true);
  if (C.klasse === 'bror' && von && von.hp > 0 && gegenschlag()) hitEnemy(von, gegenschlag(), true);
  clog(rem > 0 ? `${src}: ${rem} Schaden.` : `${src}: geblockt.`);
  if (rem > 0 && hasRelic('hrimnirs_talisman') && !C.talisman && G.hp > 0 && G.hp <= maxHpEff() / 2) { C.talisman = true; C.mut += klein(2); clog(`Kinder-Talisman: Zorn +${klein(2)}.`); }
}

function endTurn() {
  if (!C || C.over || C.pending) return;
  C.amEnde = true;
  // Leerer Zug: Energie übrig, aber keine Karte spielbar (Messwert für Frust, siehe tests/spass.js)
  if (C.energy >= 1 && !C.hand.some((_, i) => canPlay(i))) C.stats.leer++;
  const sc = C.cfg || {};
  if (sc.niederhalten) {   // Nachhut (Akt III): Block, den heute niemand mehr angreift, drückt das Ziel in den Schnee
    const e = getTarget(), rest = C.block + C.stoneBlock - incomingDamage();
    if (e && e.hp > 0 && rest >= e.hp) { e.hp = 0; e.nieder = true; G.kampf.nieder = (G.kampf.nieder || 0) + 1; clog(`${e.name} legt die Armbrust in den Schnee.`); KAMPF_HOOKS.fx({ type: 'status', i: e.i, k: 'nieder', v: 1 }); checkWin(); if (C.over) return; }
  }
  if (sc.halten && C.turn <= sc.halten.rounds && C.block + (einfach() ? C.stoneBlock : 0) < sc.halten.block) { C.haltenFail++; G.kampf.halten++; clog(typeof def34 === 'function' && def34() ? 'Der Kreis reißt an einer Stelle.' : 'Der Schildwall wankt: ein Name wird aus dem Buch gestrichen.'); }
  if (sc.alarm && C.heat > 6) { C.alarm++; G.kampf.alarm = C.alarm; clog(`Zu heiß: Alarm ${C.alarm}.`); }
  if (sc.heatGoal && C.heat > 6) { const d = klein(2) * (C.heat - 6); G.hp = Math.max(1, G.hp - d); C.stats.dmgTaken += d; clog(`Das Feuer frisst an Kari: −${d} LP.`); }
  if (sc.heatGoal && C.heat >= sc.heatGoal) { C.goalRounds = (C.goalRounds || 0) + 1; clog(`Die Hitze hält (${C.goalRounds}/1). Das Eis knackt.`); if (C.goalRounds >= 1) { C.over = true; C.won = true; clog('Das Eis reißt in einem Stern aus Licht.'); return KAMPF_HOOKS.changed(); } }
  if (sc.sectionDecay && C.sleds) C.sleds = C.sleds.map(h => h > 0 ? h - sc.sectionDecay : h);
  // Ballast und Flüchtiges auf der Hand
  const keep = [];
  // Bror: Im versteinerten Zug bleibt sein teuerster Angriff auf der Hand
  const bleibt = C.klasse === 'bror' && C.petrified ? C.hand.filter(x => cardDef(x).type === 'Angriff').sort((a, b) => (cardDef(b).cost || 0) - (cardDef(a).cost || 0))[0] : null;
  C.hand.forEach(inst => {
    const c = cardDef(inst);
    if (c.endInHand) { G.hp -= c.endInHand; C.stats.dmgTaken += c.endInHand; clog(`${c.name}: −${c.endInHand} LP.`); if (typeof kariAn === 'function' && kariAn()) wunde(); }
    if (c.ethereal && !livingEnemies().length) keep.push(inst);   // kein Ziel da (freies Wasser): Pfeile bleiben
    else if (c.ethereal) { C.exhaust.push(inst); clog(`${c.name} verfliegt.`); }
    else if (c.retain || inst === bleibt) keep.push(inst);
    else C.discard.push(inst);
  });
  C.hand = keep;
  relicHook('end');
  if (power('schildmauer') && !C.speer) gainBlock(klein(6) * power('schildmauer'));
  if (C.klasse) { KLASSEN_HOOKS.zugende(); if (C.over) return KAMPF_HOOKS.changed(); }
  // Hitze
  if (C.heat >= overheatAt()) {
    C.stats.overheats++;
    if (power('brennendes_herz')) {
      livingEnemies().forEach(e => hitEnemy(e, klein(15) * power('brennendes_herz')));
      C.heat = 2; clog('Brennendes Herz: Die Überhitzung fährt in die Gegner!'); KAMPF_HOOKS.fx({ type: 'overheat', good: true });
      checkWin(); if (C.over) return KAMPF_HOOKS.changed();
    } else if (hasRelic('kesselring')) {
      G.hp -= klein(6); C.heat = 3; clog(`Überhitzung: −${klein(6)} LP (Kesselring).`); KAMPF_HOOKS.fx({ type: 'overheat' });
    } else {
      C.ueberhitzt = (C.ueberhitzt || 0) + 1; const v = einfach() ? 1 + C.ueberhitzt : (C.klasse === 'ylva' ? 4 : 2) + 3 * C.ueberhitzt;   // 5, dann 8, dann 11 …
      if (!einfach()) G.auszehrung = Math.min(30, (G.auszehrung || 0) + 2);
      G.hp = Math.min(G.hp - v, maxHpEff()); C.stats.dmgTaken += v; { const vorher = C.heat; C.heat = einfach() ? 3 : overheatAt() - 1; if (C.heat < vorher && power('saatfeuer')) gainBlock(klein(6) * power('saatfeuer')); } if (G.klasse && !einfach()) wunde(); else if (typeof kariAn === 'function' && kariAn()) wunde(); if (C.heute && G.hp < 1) G.hp = 1; if (G.hp <= 0) C.verbrannt = true; if (C.klasse === 'ylva') C.kalt = true;   // Ylva: im nächsten Zug 1 Energie weniger
      clog(`Überhitzung! −${v} LP${einfach() ? '' : ' und −2 Max-LP bis zur nächsten Rast'}.`); KAMPF_HOOKS.fx({ type: 'overheat' });
    }
  }
  // Stein
  if (C.stone >= (C.petrifyAt || PETRIFY_AT)) { C.petrifyNext = true; C.stone = 0; clog(power('berg_ohne_zeit') ? 'Starre voll – der Berg trägt dich.' : 'Starre voll: Im nächsten Zug bist du versteinert.'); }
  // Frost auf dir
  if (C.frost > 0) { G.hp -= C.frost; C.stats.dmgTaken += C.frost; clog(`Frost: −${C.frost} LP.`); KAMPF_HOOKS.fx({ type: 'selfdmg', v: C.frost }); C.frost--; }
  if (C.weak > 0) C.weak--;
  const vulnVorher = C.vuln;   // Verwundbar gilt noch für diesen Gegnerzug und zählt erst danach herunter
  schreinFloor();
  if (C.heute && G.hp < 1) G.hp = 1;   // „Nicht heute“ schützt auch vor Frost, Ballast und Überhitzung
  if (G.hp <= 0) { G.hp = 0; return combatDefeat(); }

  // Gegner handeln
  for (const e of C.enemies) {
    if (C.over) break;
    if (e.hp <= 0) continue;
    if (e.frost > 0) { hitEnemy(e, e.frost, false, true); clog(`${e.name}: Frost ${e.frost}.`); if (!power('ewig') || C.turn % 2 === 0) e.frost--; if (C.over) break; if (e.hp <= 0) continue; }
    e.block = 0;
    if (C.mitDemSchlag) C.schlagMax = Math.max(0, ...C.enemies.filter(x => x.i >= e.i && intentDamage(x) > 0).map(x => attackValue(x, currentIntent(x), 0)));   // Astrid wartet auf den stärksten Treffer
    const it = currentIntent(e);
    if (e.skip) { e.skip = false; clog(`${e.name} setzt aus.`); }
    else {
      if (typeof AKTION !== 'undefined' && AKTION[it.t]) AKTION[it.t](e, it);   // S-49: Aktionen, die weder Angriff noch Block sind (gegner-aktionen.js)
      else if (it.t === 'blk') e.block += it.v;
      else if (it.t === 'aim') { e.aimed = true; clog(`${e.name} zielt.`); }
      else if (it.t === 'buff') { e.mut += it.v; if (it.blk) e.block += it.blk; clog(`${e.name}: Zorn +${it.v}.`); KAMPF_HOOKS.fx({ type: 'status', i: e.i, k: 'mut', v: it.v }); }
      else if (it.t === 'heal') { const h = Math.round(e.maxHp * it.v / 100); e.hp = Math.min(e.maxHp, e.hp + h); clog(`${e.name} heilt ${h}.`); }
      else if (it.t === 'curse') { C.discard.push({ id: it.card || 'zweifel', up: false }); clog(`${e.name} legt dir „${CARDS[it.card || 'zweifel'].name}“ in die Ablage.`); }
      else if (it.t !== 'debuff') {
        if (it.t === 'purge') { C.block = 0; clog(`${e.name}: Dein Block verfällt.`); }
        const hits = it.hits || 1;
        if (C.cfg && C.cfg.firstMiss && !C.missedRound) { C.missedRound = true; clog(`${e.name} verliert den Funken im Sturm und schlägt ins Leere.`); }
        else for (let h = 0; h < hits && e.hp > 0; h++) { damagePlayer(attackValue(e, it, h) + (C.cfg && C.cfg.heatHunt ? klein(2) * Math.max(0, C.heat - 5) : 0), e.name, it.t === 'pierce', e); if (G.hp <= 0) break; }
        if (e.hp <= 0) continue;   // am eigenen Schlag gestorben: keine weitere Wirkung
        e.aimed = false;
        if (it.t === 'net') C.drawMalus += 1;
        if (it.t === 'ember') addHeat(1);
        if (it.t === 'slice') C.sliceNext += 1;
      }
      if (it.blk && it.t !== 'buff') e.block += it.blk;
      if (it.w) { C.weak += it.w; KAMPF_HOOKS.fx({ type: 'pstatus', k: 'weak', v: it.w }); }
      if (it.vu) { C.vuln += it.vu; KAMPF_HOOKS.fx({ type: 'pstatus', k: 'vuln', v: it.vu }); }
      if (it.fr) { C.frost += it.fr; KAMPF_HOOKS.fx({ type: 'pstatus', k: 'frost', v: it.fr }); }
      if (it.fa) { C.drawMalus += it.fa; KAMPF_HOOKS.fx({ type: 'pstatus', k: 'faden', v: it.fa }); }
      if (it.rd) C.readNext += it.rd;
    }
    e.halb = false; if (e.ankunft) e.ankunft = false; else e.pIdx++; e.acts++;   // eine neue Reihe setzt nur aus, ihr erster Schlag fällt nicht weg
    if (e.phaseWarte && e.hp > 0) { e.phaseWarte = false; C.amEnde = false; checkPhase(e); C.amEnde = true; }
    if (e.vuln > 0) e.vuln--;
    if (e.weak > 0) e.weak--;
    if (e.trait === 'raub' && e.acts === 3 && e.hp > 0 && !e.stolen && !C.isTraining) {
      e.stolen = true; G.supplies = Math.max(0, (G.supplies || 0) - 2);
      clog(`${e.name} raubt 2 Tage Vorräte!`); KAMPF_HOOKS.fx({ type: 'raub' });
    }
    if (G.hp <= 0) break;
  }
  if (vulnVorher > 0 && C.vuln > 0) C.vuln--;
  schreinFloor();
  if (C.heute && G.hp < 1) G.hp = 1;   // „Nicht heute“ schützt auch vor Frost, Ballast und Überhitzung
  if (G.hp <= 0) { G.hp = 0; return combatDefeat(); }
  checkWin(); if (C.over) return KAMPF_HOOKS.changed();
  if (C.cfg && C.cfg.survive && C.turn >= C.cfg.survive - (C.cfg.alarm && C.alarm >= 3 ? 1 : 0)) { C.over = true; C.won = true; clog(C.cfg.surviveText || 'Ihr habt durchgehalten.'); return KAMPF_HOOKS.changed(); }
  brisingSchmilzt();
  startTurn(false);
}

function checkWin() {
  if (C && !C.over && C.wellen && C.wellen.length && C.enemies.every(e => e.hp <= 0)) {
    C.enemies = C.wellen.shift(); C.target = 0; if (C.cfg && (C.cfg.isBoss || C.cfg.a34) && !C.cfg.stand) { const k34 = typeof def34 === 'function' && def34(); if (!(k34 && k34.bereit && C.wellen.length >= k34.bereit)) C.enemies.forEach(e => { e.skip = e.ankunft = true; }); }   // Die neue Reihe kommt erst an, sonst schlägt sie ohne Antwort zu
    clog('Es kommen noch mehr.'); KAMPF_HOOKS.fx({ type: 'welle' }); return KAMPF_HOOKS.changed();
  }
  if (C && !C.over && C.enemies.every(e => e.hp <= 0)) {
    C.over = true; C.won = true;
    if (G.stats && C.maxHit > (G.stats.maxHit || 0)) G.stats.maxHit = C.maxHit;
    KAMPF_HOOKS.changed();
  }
}
function combatDefeat() { C.over = true; C.lost = true; clog('Niederlage.'); KAMPF_HOOKS.changed(); }

// ---------- Das Finale am Wurzelschrein (Akt II) ----------
// Zug 1: normale Hand, ungeblockte Schläge treffen die Schlitten. Zug 2: Die Wärmeblase schrumpft (−5 Max-LP je Zug).
// Zug 3: Die ganze Hand wird „Dazwischenwerfen“. Zug 4: nur noch „Funkengabe“. Mit Lokis Pfad fällt Zug 2 weg.
function schreinTurn() {
  const stand = !!C.cfg.stand, loki = stand || G.flags.a2_loki_pfad === true, t = C.turn;
  const phase = stand ? (!C.gefallen ? 1 : C.dazwischen ? 4 : 3) : loki ? (t >= 3 ? 4 : t >= 2 ? 3 : 1) : Math.min(4, t);
  if (C.schreinPhase !== phase && !(stand && phase > 1)) KAMPF_HOOKS.fx({ type: 'phase', text: ['', 'Die Nebelwand rückt einen Schritt vor. Hrimnirs Männer greifen die Schlitten an.', 'Kari legt seine Wärme unter das Eis. Acht Kohleschlitten der Garde sinken.', (loki ? 'Das Eis bricht, acht Kohleschlitten sinken. ' : '') + 'Ein Pfeil fliegt auf Pelles Schlitten.', 'Stille.'][phase] });
  C.schreinPhase = phase;
  if (phase >= 2 && !stand) { G.maxHp = Math.max(klein(20), G.maxHp - klein(5)); G.hp = Math.max(1, Math.min(G.hp, maxHpEff())); clog('Der Nebel drückt die Wärmeblase zusammen: −5 Max-LP.'); }
  if (phase === 3 && !C.dazwischen) {
    C.discard = C.discard.concat(C.hand); C.hand = Array.from({ length: 5 }, () => ({ id: 'dazwischenwerfen', up: false }));
    C.enemies.forEach(e => { e.pattern = [{ t: 'atk', v: 30, n: 'Ein Pfeil auf Pelle' }]; e.pIdx = 0; });
    clog('Ein Pfeil fliegt auf Pelle zu.'); return true;
  }
  if (phase >= 4 || (phase === 3 && C.dazwischen)) {
    C.discard = C.discard.concat(C.hand); C.hand = [{ id: 'funkengabe', up: false }]; C.energy = 0;
    C.enemies.forEach(e => { e.pattern = [{ t: 'blk', v: 0, n: 'Stille' }]; e.pIdx = 0; });
    clog('Stille. Nur noch eine Karte.'); return true;
  }
  return false;
}

// Kampfregeln 2.0 – reine Logik ohne Bildschirm, damit sie auch in Simulationen läuft.
// Neu in 2.0: Statuseffekte (Verwundbar, Schwäche, Frost, Mut, Ruhe, Faden), Kräfte, Flüchtig/Bewahren,
// Relikt- und Trank-Hooks, Gegner-Absichten mit Statuseffekten, Boss-Phasen, Elite-Eigenschaften.
// Braucht: G (Spielzustand), CARDS, ENEMIES, COMPANIONS, RELICS, POTIONS, cardDef().
// Ereignisse für die Anzeige laufen über KAMPF_HOOKS (in der Simulation leer).

let C = null;
const KAMPF_HOOKS = { log() {}, fx() {}, changed() {} };

const HEAT_MAX = 6, OVERHEAT_AT = 5, PETRIFY_AT = 4, HAND_MAX = 10;
// Duos (Kartensystem 3.0): seltener, dafür ein echter Höhepunkt. Resonanz bis RES_MAX, dann ist das Duo bereit.
// Jeder Gefährte hat einen großen Moment pro Kampf: Nach seinem Duo bleibt seine Medaille leer (C.duoDone).
const RES_MAX = 3;

function rnd() { return (typeof RNG === 'function') ? RNG() : Math.random(); }
function shuffleArr(a) {
  const arr = a.slice();
  for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
  return arr;
}
function isStory() { return G.mode === 'story'; }
function maxHpEff() { return Math.max(20, G.maxHp - (G.auszehrung || 0)); }
function clog(msg) { if (C) { C.log.unshift(msg); if (C.log.length > 30) C.log.pop(); } KAMPF_HOOKS.log(msg); }
function hasRelic(id) { return G.relics && G.relics.includes(id); }
function power(id) { return (C && C.powers[id]) || 0; }
function relicHook(ev, a, b) {
  (G.relics || []).forEach(id => { const r = (typeof RELICS !== 'undefined') && RELICS[id]; if (r && r[ev]) r[ev](a, b); });
}

// ---------- Kampfbeginn ----------
function combatStart(cfg) {
  const ws = (G.winter && G.winter.stufe) || 0;
  const story = isStory() ? STORY_BALANCE.hp * (cfg.isElite || cfg.isBoss ? STORY_BALANCE.pruefung : 1) : 1;
  // Aufschlag für Elites und Bosse außerhalb der Erzählung. Akt-II-Bosse erkennt man an der Akt-II-Karawane.
  const akt2 = cfg.akt2 || cfg.enemies.some(k => AKT2_GEGNER.includes(k));
  const pr = isStory() ? { hp: 1, dmg: 1 } : cfg.isBoss ? (akt2 ? PRUEFUNG.boss2 : PRUEFUNG.boss1) : cfg.isElite ? PRUEFUNG.elite : { hp: 1, dmg: 1 };
  const hpMult = BALANCE.hp * story * (G.hard ? (cfg.isBoss ? PRUEFUNG.hartBoss.hp : PRUEFUNG.hart.hp) : 1) * pr.hp * (ws >= 1 && cfg.isElite ? 1.15 : 1) * (ws >= 1 && cfg.isBoss ? 1.1 : 1);
  const dmgMult = (isStory() ? STORY_BALANCE.dmg : 1) * (G.hard ? (cfg.isBoss ? PRUEFUNG.hartBoss.dmg : PRUEFUNG.hart.dmg) : 1) * pr.dmg * BALANCE.dmg * (ws >= 2 ? 1.1 : 1);
  const extra = cfg.hpBonus || 1;
  C = {
    cfg, title: cfg.title, hpStart: G.hp, isTraining: !!cfg.isTraining, isElite: !!cfg.isElite, isBoss: !!cfg.isBoss,
    turn: 0, energy: 0, maxEnergy: 3, block: 0, stoneBlock: 0, stone: 0, petrified: false, petrifyNext: false,
    speer: null, heat: 0, oath: 0, speerFree: false, played: 0, drawMalus: 0, sliceNext: 0,
    mut: 0, ruhe: 0, weak: 0, vuln: 0, frost: 0, powers: {}, mods: {}, skillsThisTurn: 0, attacksPlayed: 0, cardsTotal: 0,
    talisman: false, maxHit: 0, keyFlash: null,
    firstAtkBonus: hasRelic('torvalds_speer') ? 6 : 0,
    draw: shuffleArr(G.deck.map(c => ({ id: c.id, up: c.up, rune: c.rune, mensch: c.mensch }))), hand: [], discard: [], exhaust: [],
    enemies: cfg.enemies.map((key, i) => {
      const t = ENEMIES[key];
      const each = cfg.hpEach ? (cfg.hpEach[i] || 1) : 1;
      const hp = Math.max(12, Math.round(t.hp * hpMult * extra * each));
      // Heilung steht in % der LP und wird nicht mit dem Schadensfaktor hochgerechnet (die LP sind schon skaliert)
      const scale = p => Object.assign({}, p, { v: (p.t === 'blk' || p.t === 'aim' || p.t === 'buff' || p.t === 'heal' || p.t === 'curse') ? p.v : Math.max(4, Math.round(p.v * dmgMult)) });
      return { key, i, name: t.name, sprite: t.sprite, trait: t.trait, traitText: t.traitText, herkunft: t.herkunft, hp, maxHp: hp, block: t.startBlock || 0,
        vuln: 0, weak: 0, frost: 0, mut: t.startMut || 0, aimed: false, skip: false, acts: 0, stolen: false, phase: 1, enraged: false,
        pIdx: cfg.startOffset ? (cfg.startOffset[i] || 0) : 0,
        phase2: t.phase2 ? { at: t.phase2.at, text: t.phase2.text, mut: t.phase2.mut || 0, pattern: t.phase2.pattern.map(scale) } : null,
        pattern: t.pattern.map(scale) };
    }),
    target: 0, res: { astrid: 0, bror: 0, odr: 0, runa: 0, freja: 0 }, duoDone: {}, log: [], over: false, won: false, lost: false, pending: null,
    stats: { dmgTaken: 0, gerissen: 0, overheats: 0, cardsPlayed: 0, turns: 0, duos: 0, leer: 0 }
  };
  // Sonderregeln der Ausbau-Kämpfe (Story 1.0): Schlitten/Abschnitte, Halten, Alarm, Überleben
  if (cfg.sleds) { C.sleds = cfg.sleds.hp.slice(); C.sledNames = cfg.sleds.names || C.sleds.map((_, k) => `Schlitten ${k + 1}`); }
  C.alarm = cfg.alarmStart || 0; C.haltenFail = 0;
  G.kampf = { verlust: 0, halten: 0, alarm: C.alarm };
  if (hasRelic('baerenzahn')) C.stoneBlock += 6;
  if (hasRelic('schildbuckel') && G.companions.includes('astrid')) C.res.astrid = 1;
  C.petrifyAt = hasRelic('brors_kiesel') ? 5 : PETRIFY_AT; C.nextAoe = false;
  // Held an der Seite: gewählt (G.held) oder der erste, der da ist
  const da = Object.keys(COMPANIONS).filter(k => G.companions.includes(k));
  C.held = isSchrein() || !da.length ? null : da.includes(G.held) ? G.held : da[0];
  relicHook('start');
  clog(`Gefecht: ${cfg.title}`);
  startTurn(true);
}

function activeCompanions() { if (C && (C.lern || isSchrein())) return []; return Object.keys(COMPANIONS).filter(k => G.companions.includes(k)); }   // im Lernkampf ohne Gefährten (eine Sache pro Moment)

// ---------- Gewinne mit Kraft- und Relikt-Wirkung ----------
function gainBlock(n) { if (n <= 0) return; C.block += n + C.ruhe; }
function gainStone(n, count) {
  if (n <= 0) return;
  C.stoneBlock += n + C.ruhe + (hasRelic('basaltring') ? 2 : 0);
  if (count) C.stone += count;
  if (power('lawine')) { const alive = livingEnemies(); if (alive.length) {
    const e = C.mods.lawine_ziel ? alive.slice().sort((a, b) => a.hp - b.hp)[0] : alive[Math.floor(rnd() * alive.length)];
    hitEnemy(e, 5 * power('lawine'), true); } }
}
// ---------- Torvalds Speer ----------
// C.speer = null (in Karis Hand) oder { i: Gegner, zuege: Züge, die er schon steckt }
const SPEER_BONUS = 5, SPEER_JE_ZUG = 5, SPEER_BLOCK_MALUS = 2, SPEER_REISS_BLOCK = 8;
function speerSteckt() { return !!(C && C.speer); }
function speerZurueck(gerissen) {
  if (!C.speer) return;
  C.speer = null;
  if (!gerissen) { drawCards(1); clog('Der Speer liegt wieder in Karis Hand: ziehe 1.'); return; }   // Gegner gefallen
  gainBlock(SPEER_REISS_BLOCK);
  C.stats.gerissen = (C.stats.gerissen || 0) + 1;
  if (power('speerbruder')) { C.mut += power('speerbruder'); clog(`Speerbruder: Stärke +${power('speerbruder')}.`); }
  if (C.mods.speerbruder_block) gainBlock(C.mods.speerbruder_block);
  if (hasRelic('nornenwaage')) gainBlock(5);
}
function reissBonus(c) { return C.speer ? c.reiss + (c.jeZug || SPEER_JE_ZUG) * C.speer.zuege : 0; }
// Block einer Karte: weniger, solange der Speer steckt
function kartenBlock(c) { return Math.max(0, (c.block || 0) - (C.speer && c.block ? SPEER_BLOCK_MALUS : 0)) + (C.speer && c.steckBlock ? c.steckBlock : 0); }
function addHeat(h) {
  const before = C.heat;
  if (h > 0 && C.cfg && C.cfg.gedaempft) h *= 2;   // Gedämpft: am Aquädukt zählt jede Hitze doppelt
  C.heat = Math.max(0, Math.min(HEAT_MAX, C.heat + h));
  if (C.heat < before && power('saatfeuer')) gainBlock(4 * power('saatfeuer'));
  if (C.heat < before && power('runas_tafel') && (C.tafel || 0) < 2) { C.tafel = (C.tafel || 0) + 1; drawCards(power('runas_tafel')); }
  if (C.cfg && C.cfg.gedaempft && C.heat > 3 && h > 0) {
    C.rohre = (C.rohre || 0) + 1; G.flags.a2_rohre = (G.flags.a2_rohre || 0) + 1; clog('Ein Rohr platzt. Irgendwo am anderen Ende wird es kalt.'); KAMPF_HOOKS.fx({ type: 'rohr' });
  }
}
function heal(n) { G.hp = Math.min(maxHpEff(), G.hp + n); }
function applyEnemyStatus(e, k, n) {
  if (!e || e.hp <= 0 || n <= 0) return;
  e[k] += n;
  if (k === 'vuln' && hasRelic('frostsplitter')) e.frost += 2;
  KAMPF_HOOKS.fx({ type: 'status', i: e.i, k, v: n });
}
function hotAt() { return hasRelic('surts_glut') ? 3 : 4; }
function overheatAt() { return OVERHEAT_AT + (hasRelic('runas_rechenstab') ? 1 : 0) - (G.flags && G.flags.a2_hitzegrenze ? 1 : 0); }
// Akt II · Finale am Wurzelschrein: ein Kampf, den man nicht gewinnen kann (siehe akt2.js)
function isSchrein() { return C && C.cfg && C.cfg.scripted === 'schrein'; }
function schreinFloor() { if (isSchrein() && G.hp < 1) G.hp = 1; }

// ---------- Zugbeginn ----------
function startTurn(first) {
  C.turn++; C.stats.turns++;
  let extraDraw = 0;
  C.energy = C.maxEnergy + (first && hasRelic('andvaranaut') ? 1 : 0); C.oath = 0; C.speerFree = false; C.played = 0; C.skillsThisTurn = 0; C.tafel = 0;
  if (!power('eiserne_ruhe')) C.block = 0; else C.block = Math.floor(C.block / 2);
  if (C.speer) {
    C.speer.zuege++;
    const w = C.enemies[C.speer.i];
    if (power('offene_wunde') && w && w.hp > 0) { clog(`Offene Wunde: ${power('offene_wunde')} Schaden.`); hitEnemy(w, power('offene_wunde')); checkWin(); if (C.over) return KAMPF_HOOKS.changed(); }
  }
  relicHook('turn', first);
  if (power('ahnen')) gainStone(power('ahnen'), 0);
  if (power('saatlied')) heal(power('saatlied'));
  if (power('sturmgesang')) gainBlock(2 * power('sturmgesang') * Math.max(1, G.companions.length));
  if (power('glutkern')) { addHeat(power('glutkern')); if (C.heat >= hotAt()) { C.mut += power('glutkern'); extraDraw += C.mods.glutkern_zug || 0; clog(`Glutkern: Stärke +${power('glutkern')}.`); } }
  C.petrified = C.petrifyNext; C.petrifyNext = false;
  if (C.petrified) {
    if (power('berg_ohne_zeit')) { C.petrified = false; gainStone(15, 0); C.mut += 2; clog('Berg ohne Zeit: Der Stein trägt dich. 15 festen Block, Stärke +2.'); }
    else { gainStone(10, 0); clog('Versteinert: In diesem Zug keine Angriffe, aber 10 festen Block.'); }
  }
  C.tatGetan = false; C.mitDemSchlag = false;
  C.missedRound = false;
  let n = 5 + extraDraw - C.drawMalus; C.drawMalus = 0;
  if (C.cfg && C.cfg.handShrink && !first) n = Math.max(2, n - (C.turn - 1));
  if (first) {
    if (hasRelic('odrs_eule')) n += 1;
    if (hasRelic('verdandis_band')) n -= 2;
    if (G.morale >= 70) n += 1;
    if (G.morale < 30) n -= 1;
  }
  if (isSchrein() && schreinTurn()) { KAMPF_HOOKS.changed(); return; }
  drawCards(n);
  if (C.sliceNext > 0 && C.hand.length) {
    for (let k = 0; k < C.sliceNext && C.hand.length; k++) {
      const j = Math.floor(rnd() * C.hand.length); const card = C.hand.splice(j, 1)[0];
      C.discard.push(card); clog(`Faden-Klinge schneidet „${CARDS[card.id].name}“ ab.`);
    }
    C.sliceNext = 0;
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
// Boss-Wut: ab Zug 6 legen Bossgegner jeden Zug 3 Schaden nach (bei Mehrfachangriffen nur auf den ersten Treffer)
function rage() { return C && C.isBoss && C.turn >= 6 ? (C.turn - 5) * 3 : 0; }
function attackValue(e, it, h) {
  let v = (it.v + (h ? 0 : rage()) + e.mut) * (e.aimed ? 2 : 1);
  if (e.weak > 0) v *= 0.75;
  if (C.vuln > 0) v *= 1.25;
  return Math.max(0, Math.round(v));
}
const ATTACK_INTENTS = ['atk', 'purge', 'net', 'ember', 'slice', 'pierce'];
function intentDamage(e) {
  if (e.hp <= 0 || e.skip) return 0;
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
  if (C.mitDemSchlag) {   // Astrid halbiert den ersten Treffer: Die Anzeige rechnet das schon ein
    const e = C.enemies.find(x => x.hp > 0 && !x.skip && intentDamage(x) > 0), it = e && currentIntent(e);
    if (it) { const weg = Math.ceil(attackValue(e, it, 0) / 2); if (it.t === 'pierce') durch = Math.max(0, durch - weg); else normal = Math.max(0, normal - weg); }
  }
  const rest = Math.max(0, normal - (purgeComing() ? 0 : C.block));
  return Math.max(0, rest - C.stoneBlock) + durch;
}
function purgeComing() { return C.enemies.some(e => e.hp > 0 && !e.skip && currentIntent(e).t === 'purge'); }
function getTarget() {
  if (C.enemies[C.target] && C.enemies[C.target].hp > 0) return C.enemies[C.target];
  const e = C.enemies.find(x => x.hp > 0); if (e) C.target = e.i; return e;
}
function cardCost(c) {
  if (c.cost === null) return null;
  if (c.xCost) return C ? C.energy : 0;
  let k = c.cost;
  if (C && C.speerFree && c.speer) return 0;
  if (C && c.speer && power('torvalds_schule')) k = Math.max(0, k - power('torvalds_schule'));
  if (C && c.type === 'Fertigkeit' && C.skillsThisTurn === 0 && hasRelic('runenstab')) k = 0;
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
  if (isAttackCard) { d += C.oath + C.mut; if (target && C.speer && C.speer.i === target.i) d += SPEER_BONUS; if (C.firstAtkBonus) d += C.firstAtkBonus; }
  if (isAttackCard && C.weak > 0) d *= 0.75;
  if (target && target.vuln > 0) d *= 1.25;
  return Math.max(0, Math.round(d));
}
// Vorschau für die Anzeige (ohne Zustand zu ändern)
function hotNow() { return C.heat >= hotAt(); }
function baseDamage(c, t) {
  if (c.special === 'schnitt_bonus') return c.dmg + (t && t.skip ? c.bonus : 0);
  if (c.reiss) return c.dmg + (C.speer && (!t || t.i === C.speer.i) ? reissBonus(c) : 0);
  if (c.felsDmg) return c.dmg + (C.stoneBlock >= 10 ? c.felsDmg : 0);
  if (c.special === 'entfesseln') return c.mult * C.heat;
  if (c.special === 'beben') return C.block + C.stoneBlock;
  if (c.special === 'schildstoss') return C.block;
  if (c.special === 'weltenbrand') return c.dmg + c.heatMult * C.heat;
  if (c.special === 'steinfaust') return (c.dmg || 0) + Math.floor(C.stoneBlock * c.mult);
  if (c.special === 'lavafaust') return (c.dmg || 0) + c.mult * C.heat;
  if (c.dmg) return c.dmg;
  return null;
}
function previewDamage(c, target) {
  const hits = c.hits || 1;
  if (c.special === 'regen') { const n = hotNow() ? 4 : 3; return n * dmgCalc(c.hit, target, true) - (n - 1) * (C.firstAtkBonus || 0); }
  if (c.reiss && C.speer && target && target.i !== C.speer.i) return 0;   // Reißen trifft immer den, in dem der Speer steckt
  let base = baseDamage(c, target); if (base === null) return 0;
  if (c.hotDmg && hotNow()) base += c.hotDmg;
  if (c.hotMult && hotNow()) base *= c.hotMult;
  if (c.type === 'Angriff' && cardCost(c) >= 2 && hasRelic('hammerstiel')) base += 8;
  return dmgCalc(base, target, c.type === 'Angriff') * hits;
}
function previewBlock(c) {
  const r = C.ruhe;
  if (c.special === 'herzofen') return { block: c.mult * C.heat + r, stone: 0 };
  if (c.special === 'glutbasalt') return { block: 0, stone: c.base + c.mult * C.heat + r };
  if (c.special === 'geduld') return C.played === 0 ? { block: 0, stone: c.stone + r } : { block: c.block + r, stone: 0 };
  if (c.special === 'ymir') return { block: 0, stone: C.stoneBlock + 2 * (c.base || 0) };
  return { block: (c.block ? kartenBlock(c) + r : 0) + (c.hotBlock && hotNow() ? c.hotBlock : 0), stone: c.stone ? c.stone + (C.speer && c.steckStone ? c.steckStone : 0) + (c.felsStone && C.stoneBlock >= 10 ? c.felsStone : 0) + r : 0 };
}
function hitEnemy(e, d, noRelic) {
  let rem = d;
  if (e.block > 0) { const a = Math.min(e.block, rem); e.block -= a; rem -= a; }
  e.hp = Math.max(0, e.hp - rem);
  if (d > C.maxHit) C.maxHit = d;
  KAMPF_HOOKS.fx({ type: 'hit', i: e.i, v: d });
  if (e.hp > 0) checkPhase(e);
  if (e.hp <= 0) { clog(`${e.name} fällt.`); if (C.speer && C.speer.i === e.i) speerZurueck(false); if (!noRelic) relicHook('kill', e); }
}
function checkPhase(e) {
  if (e.phase2 && e.phase === 1 && e.hp <= e.maxHp * e.phase2.at) {
    e.phase = 2; e.pattern = e.phase2.pattern; e.pIdx = 0; e.mut += e.phase2.mut; e.weak = 0; e.vuln = 0;
    clog(`★ ${e.name}: ${e.phase2.text}`); KAMPF_HOOKS.fx({ type: 'phase', i: e.i, text: e.phase2.text });
  }
  if (e.trait === 'wut' && !e.enraged && e.hp <= e.maxHp / 2) {
    e.enraged = true; e.mut += 3; clog(`${e.name} rast: Stärke +3.`); KAMPF_HOOKS.fx({ type: 'status', i: e.i, k: 'mut', v: 3 });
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
  if (C.cfg && C.cfg.alarm && C.played === 4) { C.alarm++; G.kampf.alarm = C.alarm; clog(`Zu laut: Alarm ${C.alarm}.`); }
  if (c.type === 'Fertigkeit') C.skillsThisTurn++;
  if (typeof G.stats === 'object' && G.stats) { G.stats.played = G.stats.played || {}; G.stats.played[c.id] = (G.stats.played[c.id] || 0) + 1; }
  const hot = hotNow();
  const aoe = c.aoe || (c.type === 'Angriff' && C.nextAoe);
  if (c.type === 'Angriff' && C.nextAoe) C.nextAoe = false;

  // Finale am Wurzelschrein
  if (c.special === 'dazwischen') {
    C.discard = C.discard.concat(C.hand.filter(x => x.id !== 'dazwischenwerfen')); C.hand = [];
    G.hp = 1; C.block = 999; C.dazwischen = true;
    clog('Kari wirft sich vor Pelles Schlitten. Der Bolzen trifft ihn statt den Jungen.'); KAMPF_HOOKS.fx({ type: 'selfdmg', v: 0 });
    KAMPF_HOOKS.changed(); return true;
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
    if (hasRelic('idunns_kern')) heal(4);
  }

  if (c.special === 'glutbasalt') { gainStone(c.base + c.mult * C.heat, 1); }
  if (c.special === 'webtakt') C.nextAoe = true;
  if (c.special === 'eidesfaden' && C.speer) drawCards(1);
  if (c.special === 'wuerfel') { if (Math.floor(rnd() * 6) % 2 === 0) { C.energy += 2; clog('Lokis Würfel: gerade – +2 Energie.'); } else { drawCards(3); clog('Lokis Würfel: ungerade – 3 Karten.'); } }
  if (c.special === 'ymir') { if (c.base) gainStone(c.base, 0); C.stoneBlock *= 2; clog('Ymirs Knochen: fester Block verdoppelt.'); }
  if (c.special === 'abkuehlen') { const h = C.heat; addHeat(-h); gainBlock(h * c.mult); }
  if (c.special === 'steinbruch') { const s = C.stone; C.stone = 0; drawCards(s); C.energy += Math.floor(s / 2); }

  if (c.heat) addHeat(c.heat);

  // Block
  if (c.special === 'herzofen') gainBlock(c.mult * C.heat);
  else if (c.special === 'geduld') {
    if (firstCard) gainStone(c.stone, 1); else gainBlock(c.block);
  } else {
    if (c.block) gainBlock(kartenBlock(c));
    if (c.stone) gainStone(c.stone + (C.speer && c.steckStone ? c.steckStone : 0) + (c.felsStone && C.stoneBlock >= 10 ? c.felsStone : 0), c.stoneGain === undefined ? 1 : c.stoneGain);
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
  let base = baseDamage(c, target);
  if (c.special === 'entfesseln') addHeat(-C.heat);
  if (c.special === 'weltenbrand') { const h = C.heat; if (h > 0) addHeat(-h); }
  if (base !== null && c.hotDmg && hot) base += c.hotDmg;
  if (base !== null && c.hotMult && hot) base *= c.hotMult;
  if (base !== null && c.type === 'Angriff' && spent >= 2 && hasRelic('hammerstiel')) base += 8;
  if (c.special === 'regen') {
    const n = hot ? 4 : 3;
    for (let k = 0; k < n; k++) { const t = getTarget(); if (!t) break; if (aoe) livingEnemies().forEach(e => hitEnemy(e, dmgCalc(c.hit, e, true))); else hitEnemy(t, dmgCalc(c.hit, t, true)); C.firstAtkBonus = 0; }
  }
  if (base !== null) {
    const hits = c.hits || 1;
    for (let k = 0; k < hits; k++) {
      if (aoe) livingEnemies().forEach(e => hitEnemy(e, dmgCalc(base, e, c.type === 'Angriff')));
      else { const t = getTarget(); if (t) hitEnemy(t, dmgCalc(base, t, c.type === 'Angriff')); }
      if (c.type === 'Angriff') C.firstAtkBonus = 0;
    }
    if (c.reiss && steckte) speerZurueck(true);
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
  if (c.giftDoppel) tgts.forEach(e => { if (e.frost > 0) applyEnemyStatus(e, 'frost', e.frost); });   // Schlangengift+: erst verdoppeln
  if (c.frost) (c.frostAll ? livingEnemies() : tgts).forEach(e => applyEnemyStatus(e, 'frost', c.frost));
  if (c.selfFrost && !hot) { C.frost += c.selfFrost; KAMPF_HOOKS.fx({ type: 'pstatus', k: 'frost', v: c.selfFrost }); }   // die Schuppe brennt, außer Kari glüht
  if (c.cut && target && target.hp > 0) { target.skip = true; clog(`${target.name} setzt aus.`); }
  if (c.energy) C.energy += c.energy;
  if (steckte && c.steckEnergy) C.energy += c.steckEnergy;
  if (c.special === 'steinruf') { C.stone += 1; if (C.stone >= 2) drawCards(c.n || 2); }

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
  if (c.vorschau) C.pending = { type: 'vorschau', n: c.vorschau, draw: c.draw || 0 };

  if (c.type === 'Kraft') { /* Kräfte verschwinden aus dem Deck für diesen Kampf */ }
  else (c.exhaust ? C.exhaust : C.discard).push(inst);
  if (c.exhaust && power('feinmechanik')) drawCards(power('feinmechanik'));

  // Resonanz
  activeCompanions().forEach(k => { if (!C.duoDone[k] && COMPANIONS[k].charges(c) && C.res[k] < RES_MAX) C.res[k]++; });
  relicHook('play', c);

  clog(`${c.kurz || c.name}${c.isUp ? '+' : ''} gespielt.`);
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

// ---------- Duo-Kombo ----------
function canDuo(k) { return C && !isSchrein() && !C.over && !C.pending && G.companions.includes(k) && !C.duoDone[k] && C.res[k] >= RES_MAX; }
function triggerDuo(k) {
  if (!canDuo(k)) return false;
  C.res[k] = 0; C.duoDone[k] = true; C.stats.duos++;
  const t = getTarget();
  // Werte stehen auch in COMPANIONS[k].duoText (js/daten/gefaehrten.js, akt2_daten.js)
  if (k === 'astrid') {
    // Steckt der Speer, treiben Astrid und Kari ihn gemeinsam tiefer.
    const d = C.speer ? 35 : 20; gainBlock(30);
    livingEnemies().forEach(e => hitEnemy(e, dmgCalc(d, e, false)));
    clog('★ Astrid: Schildwall von Skjoldvik!');
  } else if (k === 'bror') {
    gainStone(15, 2);
    if (t) hitEnemy(t, dmgCalc(C.block + C.stoneBlock, t, false));
    clog('★ Bror: Erdstoß der Erstgeborenen!');
  } else if (k === 'odr') {
    C.energy += 2; drawCards(3);
    livingEnemies().forEach(e => { e.skip = true; });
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
function damagePlayer(d, src, pierce) {
  if (C.mitDemSchlag && d > 0) { C.mitDemSchlag = false; d = Math.floor(d / 2); clog(`Astrid nimmt den Schlag mit: nur noch ${d}.`); }
  let rem = d;
  if (!pierce || C.block >= 999) { const a = Math.min(C.block, rem); C.block -= a; rem -= a; }
  if (!pierce || C.block >= 999) { const s = Math.min(C.stoneBlock, rem); C.stoneBlock -= s; rem -= s; }
  if (rem > 0 && C.sleds && C.sleds.some(h => h > 0)) {
    let j = C.sleds.length - 1; while (j >= 0 && C.sleds[j] <= 0) j--;
    if (C.cfg.sleds.order === 'mitte') { const lebend = C.sleds.map((h, k) => h > 0 ? k : -1).filter(k => k >= 0); j = lebend[Math.floor(rnd() * lebend.length)]; }
    C.sleds[j] -= rem; clog(`${src} trifft ${C.sledNames[j]} (${Math.max(0, C.sleds[j])} übrig).`);
    if (C.sleds[j] <= 0) { clog(`${C.sledNames[j]} ist verloren.`); G.kampf.verlust++; }
    KAMPF_HOOKS.fx({ type: 'raub' }); return;
  }
  if (rem > 0 && isSchrein()) {
    // Im Finale trifft jeder nicht geblockte Schlag die Schlitten, nicht Kari
    const tote = Math.max(1, Math.round(rem / 4)); loseSurvivors(tote, 'Hrimnirs Männer fallen über die Schlitten am Schrein her');
    C.schreinTote = (C.schreinTote || 0) + tote; clog(`${src}: ${tote} Menschen an den Schlitten sterben.`); KAMPF_HOOKS.fx({ type: 'raub' }); return;
  }
  if (rem > 0) { G.hp -= rem; C.stats.dmgTaken += rem; KAMPF_HOOKS.fx({ type: 'selfdmg', v: rem }); } else KAMPF_HOOKS.fx({ type: 'geblockt' });
  clog(rem > 0 ? `${src}: ${rem} Schaden.` : `${src}: geblockt.`);
  if (rem > 0 && hasRelic('hrimnirs_talisman') && !C.talisman && G.hp > 0 && G.hp <= maxHpEff() / 2) { C.talisman = true; C.mut += 2; clog('Kinder-Talisman: Stärke +2.'); }
}

function endTurn() {
  if (!C || C.over || C.pending) return;
  // Leerer Zug: Energie übrig, aber keine Karte spielbar (Messwert für Frust, siehe tests/spass.js)
  if (C.energy >= 1 && !C.hand.some((_, i) => canPlay(i))) C.stats.leer++;
  const sc = C.cfg || {};
  if (sc.halten && C.turn <= sc.halten.rounds && C.block < sc.halten.block) { C.haltenFail++; G.kampf.halten++; clog('Der Schildwall wankt: ein Name wird aus dem Buch gestrichen.'); }
  if (sc.alarm && C.heat > 6) { C.alarm++; G.kampf.alarm = C.alarm; clog(`Zu heiß: Alarm ${C.alarm}.`); }
  if (sc.heatGoal && C.heat > 6) { const d = 2 * (C.heat - 6); G.hp = Math.max(1, G.hp - d); C.stats.dmgTaken += d; clog(`Das Feuer frisst an Kari: −${d} LP.`); }
  if (sc.heatGoal && C.heat >= sc.heatGoal) { C.goalRounds = (C.goalRounds || 0) + 1; clog(`Die Hitze hält (${C.goalRounds}/1). Das Eis knackt.`); if (C.goalRounds >= 1) { C.over = true; C.won = true; clog('Das Eis reißt in einem Stern aus Licht.'); return KAMPF_HOOKS.changed(); } }
  if (sc.sectionDecay && C.sleds) C.sleds = C.sleds.map(h => h > 0 ? h - sc.sectionDecay : h);
  // Ballast und Flüchtiges auf der Hand
  const keep = [];
  C.hand.forEach(inst => {
    const c = cardDef(inst);
    if (c.endInHand) { G.hp -= c.endInHand; C.stats.dmgTaken += c.endInHand; clog(`${c.name}: −${c.endInHand} LP.`); }
    if (c.ethereal) { C.exhaust.push(inst); clog(`${c.name} verfliegt.`); }
    else if (c.retain) keep.push(inst);
    else C.discard.push(inst);
  });
  C.hand = keep;
  relicHook('end');
  if (power('schildmauer') && !C.speer) gainBlock(6 * power('schildmauer'));
  // Hitze
  if (C.heat >= overheatAt()) {
    C.stats.overheats++;
    if (power('brennendes_herz')) {
      livingEnemies().forEach(e => hitEnemy(e, 15 * power('brennendes_herz')));
      C.heat = 2; clog('Brennendes Herz: Die Überhitzung fährt in die Gegner!'); KAMPF_HOOKS.fx({ type: 'overheat', good: true });
      checkWin(); if (C.over) return KAMPF_HOOKS.changed();
    } else if (hasRelic('kesselring')) {
      G.hp -= 6; C.heat = 3; clog('Überhitzung: −6 LP (Kesselring).'); KAMPF_HOOKS.fx({ type: 'overheat' });
    } else {
      G.auszehrung = Math.min(30, (G.auszehrung || 0) + 2);
      G.hp = Math.min(G.hp, maxHpEff()); C.heat = 3;
      clog('Überhitzung! −2 Max-LP bis zur nächsten Rast.'); KAMPF_HOOKS.fx({ type: 'overheat' });
    }
  }
  // Stein
  if (C.stone >= (C.petrifyAt || PETRIFY_AT)) { C.petrifyNext = true; C.stone = 0; clog(power('berg_ohne_zeit') ? 'Starre voll – der Berg trägt dich.' : 'Starre voll: Im nächsten Zug bist du versteinert.'); }
  // Frost auf dir
  if (C.frost > 0) { G.hp -= C.frost; C.stats.dmgTaken += C.frost; clog(`Frost: −${C.frost} LP.`); KAMPF_HOOKS.fx({ type: 'selfdmg', v: C.frost }); C.frost--; }
  if (C.weak > 0) C.weak--;
  if (C.vuln > 0) C.vuln--;
  schreinFloor();
  if (G.hp <= 0) { G.hp = 0; return combatDefeat(); }

  // Gegner handeln
  for (const e of C.enemies) {
    if (e.hp <= 0) continue;
    if (e.frost > 0) { hitEnemy(e, e.frost, false); clog(`${e.name}: Frost ${e.frost}.`); e.frost--; if (e.hp <= 0) continue; }
    e.block = 0;
    const it = currentIntent(e);
    if (e.skip) { e.skip = false; clog(`${e.name} setzt aus.`); }
    else {
      if (it.t === 'blk') e.block += it.v;
      else if (it.t === 'aim') { e.aimed = true; clog(`${e.name} zielt.`); }
      else if (it.t === 'buff') { e.mut += it.v; if (it.blk) e.block += it.blk; clog(`${e.name}: Stärke +${it.v}.`); KAMPF_HOOKS.fx({ type: 'status', i: e.i, k: 'mut', v: it.v }); }
      else if (it.t === 'heal') { const h = Math.round(e.maxHp * it.v / 100); e.hp = Math.min(e.maxHp, e.hp + h); clog(`${e.name} heilt ${h}.`); }
      else if (it.t === 'curse') { C.discard.push({ id: it.card || 'zweifel', up: false }); clog(`${e.name} legt dir „${CARDS[it.card || 'zweifel'].name}“ in die Ablage.`); }
      else if (it.t !== 'debuff') {
        if (it.t === 'purge') { C.block = 0; clog(`${e.name}: Dein Block verfällt.`); }
        const hits = it.hits || 1;
        if (C.cfg && C.cfg.firstMiss && !C.missedRound) { C.missedRound = true; clog(`${e.name} verliert den Funken im Sturm und schlägt ins Leere.`); }
        else for (let h = 0; h < hits; h++) { damagePlayer(attackValue(e, it, h) + (C.cfg && C.cfg.heatHunt ? 2 * Math.max(0, C.heat - 5) : 0), e.name, it.t === 'pierce'); if (G.hp <= 0) break; }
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
    }
    e.pIdx++; e.acts++;
    if (e.vuln > 0) e.vuln--;
    if (e.weak > 0) e.weak--;
    if (e.trait === 'raub' && e.acts === 3 && e.hp > 0 && !e.stolen && !C.isTraining) {
      e.stolen = true; G.supplies = Math.max(0, (G.supplies || 0) - 2);
      clog(`${e.name} raubt 2 Tage Vorräte!`); KAMPF_HOOKS.fx({ type: 'raub' });
    }
    if (G.hp <= 0) break;
  }
  schreinFloor();
  if (G.hp <= 0) { G.hp = 0; return combatDefeat(); }
  checkWin(); if (C.over) return KAMPF_HOOKS.changed();
  if (C.cfg && C.cfg.survive && C.turn >= C.cfg.survive - (C.cfg.alarm && C.alarm >= 3 ? 1 : 0)) { C.over = true; C.won = true; clog(C.cfg.surviveText || 'Ihr habt durchgehalten.'); return KAMPF_HOOKS.changed(); }
  startTurn(false);
}

function checkWin() {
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
  const loki = G.flags.a2_loki_pfad === true, t = C.turn;
  const phase = loki ? (t >= 3 ? 4 : t >= 2 ? 3 : 1) : Math.min(4, t);
  if (C.schreinPhase !== phase) KAMPF_HOOKS.fx({ type: 'phase', text: ['', 'Die Nebelwand rückt einen Schritt vor. Hrimnirs Männer greifen die Schlitten an.', 'Der Nebel erreicht den Schrein. Die Wärmeblase schrumpft.', 'Ein Bolzen fliegt auf Pelles Schlitten.', 'Stille.'][phase] });
  C.schreinPhase = phase;
  if (phase >= 2) { G.maxHp = Math.max(20, G.maxHp - 5); G.hp = Math.max(1, Math.min(G.hp, maxHpEff())); clog('Der Nebel drückt die Wärmeblase zusammen: −5 Max-LP.'); }
  if (phase === 3 && !C.dazwischen) {
    C.discard = C.discard.concat(C.hand); C.hand = Array.from({ length: 5 }, () => ({ id: 'dazwischenwerfen', up: false }));
    C.enemies.forEach(e => { e.pattern = [{ t: 'atk', v: 30, n: 'Ein Bolzen auf Pelles Schlitten' }]; e.pIdx = 0; });
    clog('Ein Bolzen fliegt auf den Schlitten, in dem Pelle sitzt.'); return true;
  }
  if (phase >= 4 || (phase === 3 && C.dazwischen)) {
    C.discard = C.discard.concat(C.hand); C.hand = [{ id: 'funkengabe', up: false }]; C.energy = 0;
    C.enemies.forEach(e => { e.pattern = [{ t: 'blk', v: 0, n: 'Stille' }]; e.pIdx = 0; });
    clog('Stille. Nur noch eine Karte.'); return true;
  }
  return false;
}

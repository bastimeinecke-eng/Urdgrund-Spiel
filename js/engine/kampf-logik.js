// Kampfregeln 1.0 – reine Logik ohne Bildschirm, damit sie auch in Simulationen läuft.
// Braucht: G (Spielzustand), CARDS, ENEMIES, COMPANIONS, RELICS, cardDef().
// Ereignisse für die Anzeige laufen über KAMPF_HOOKS (in der Simulation leer).

let C = null;
const KAMPF_HOOKS = { log() {}, fx() {}, changed() {} };

const HEAT_MAX = 6, OVERHEAT_AT = 5, PETRIFY_AT = 4, HAND_MAX = 10;

function rnd() { return (typeof RNG === 'function') ? RNG() : Math.random(); }
function shuffleArr(a) {
  const arr = a.slice();
  for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
  return arr;
}
function isStory() { return G.mode === 'story'; }
function maxHpEff() { return Math.max(20, G.maxHp - (G.auszehrung || 0)); }
function clog(msg) { if (C) { C.log.unshift(msg); if (C.log.length > 30) C.log.pop(); } KAMPF_HOOKS.log(msg); }

// ---------- Kampfbeginn ----------
function combatStart(cfg) {
  const hpMult = BALANCE.hp * (G.hard ? 1.15 : 1), dmgMult = (isStory() ? 0.85 : 1) * (G.hard ? 1.1 : 1) * BALANCE.dmg;
  const extra = cfg.hpBonus || 1;
  C = {
    cfg, title: cfg.title, isTraining: !!cfg.isTraining, isElite: !!cfg.isElite, isBoss: !!cfg.isBoss,
    turn: 0, energy: 0, maxEnergy: 3, block: 0, stoneBlock: 0, stone: 0, petrified: false, petrifyNext: false,
    debt: 0, heat: 0, oath: 0, schwurFree: false, played: 0, drawMalus: 0, sliceNext: 0,
    firstAtkBonus: G.relics.includes('torvalds_speer') ? 6 : 0,
    draw: shuffleArr(G.deck.map(c => ({ id: c.id, up: c.up }))), hand: [], discard: [], exhaust: [],
    enemies: cfg.enemies.map((key, i) => {
      const t = ENEMIES[key];
      const each = cfg.hpEach ? (cfg.hpEach[i] || 1) : 1;
      const hp = Math.max(12, Math.round(t.hp * hpMult * extra * each));
      return { key, i, name: t.name, sprite: t.sprite, trait: t.trait, traitText: t.traitText, hp, maxHp: hp, block: 0,
        vuln: 0, aimed: false, skip: false, acts: 0, stolen: false, pIdx: cfg.startOffset ? (cfg.startOffset[i] || 0) : 0,
        pattern: t.pattern.map(p => Object.assign({}, p, { v: (p.t === 'blk' || p.t === 'aim') ? p.v : Math.max(4, Math.round(p.v * dmgMult)) })) };
    }),
    target: 0, res: { astrid: 0, bror: 0, odr: 0 }, log: [], over: false, won: false, lost: false, pending: null,
    stats: { dmgTaken: 0, debtPaid: 0, overheats: 0, cardsPlayed: 0, turns: 0 }
  };
  if (G.relics.includes('baerenzahn')) C.stoneBlock += 6;
  if (G.relics.includes('schildbuckel') && G.companions.includes('astrid')) C.res.astrid = 1;
  C.petrifyAt = G.relics.includes('brors_kiesel') ? 5 : PETRIFY_AT; C.powerStone = 0; C.nextAoe = false;
  clog(`Gefecht: ${cfg.title}`);
  startTurn(true);
}

function activeCompanions() { return Object.keys(COMPANIONS).filter(k => G.companions.includes(k)); }

// ---------- Zugbeginn ----------
function startTurn(first) {
  C.turn++; C.stats.turns++;
  if (!first && C.debt > 0) {
    const d = C.debt; C.debt = 0; G.hp -= d; C.stats.debtPaid += d;
    clog(`Schuld wird fällig: −${d} LP.`); KAMPF_HOOKS.fx({ type: 'selfdmg', v: d });
    if (G.hp <= 0) { G.hp = 0; return combatDefeat(); }
  }
  C.energy = C.maxEnergy + (first && G.relics.includes('andvaranaut') ? 1 : 0); C.block = 0; C.oath = 0; C.schwurFree = false; C.played = 0;
  if (C.powerStone) C.stoneBlock += C.powerStone;
  C.petrified = C.petrifyNext; C.petrifyNext = false;
  if (C.petrified) clog('Versteinert: In diesem Zug keine Angriffe.');
  let n = 5 - C.drawMalus; C.drawMalus = 0;
  if (first) {
    if (G.relics.includes('odrs_eule')) n += 1;
    if (G.morale >= 70) n += 1;
    if (G.morale < 30) n -= 1;
  }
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
// Boss-Wut: ab Zug 5 legen Bossgegner jeden Zug 3 Schaden nach
function rage() { return C && C.isBoss && C.turn >= 5 ? (C.turn - 4) * 3 : 0; }
function attackValue(e, it) { return (it.v + rage()) * (e.aimed ? 2 : 1); }
function intentDamage(e) {
  if (e.hp <= 0 || e.skip) return 0;
  const it = currentIntent(e);
  if (['atk', 'purge', 'net', 'ember', 'slice'].includes(it.t)) return attackValue(e, it);
  return 0;
}
function incomingDamage() { return C.enemies.reduce((s, e) => s + intentDamage(e), 0); }
function purgeComing() { return C.enemies.some(e => e.hp > 0 && !e.skip && currentIntent(e).t === 'purge'); }
function getTarget() {
  if (C.enemies[C.target] && C.enemies[C.target].hp > 0) return C.enemies[C.target];
  const e = C.enemies.find(x => x.hp > 0); if (e) C.target = e.i; return e;
}
function cardCost(c) { if (c.cost === null) return null; if (C.schwurFree && c.schwur) return 0; return c.cost; }
function canPlay(idx) {
  const inst = C.hand[idx]; if (!inst || C.over || C.pending) return false;
  const c = cardDef(inst);
  if (c.unplayable) return false;
  if (C.petrified && c.type === 'Angriff') return false;
  return cardCost(c) <= C.energy;
}
function dmgCalc(base, target, isAttackCard) {
  let d = base + (isAttackCard ? C.oath : 0);
  if (isAttackCard && C.firstAtkBonus) d += C.firstAtkBonus;
  if (target && target.vuln > 0) d = Math.round(d * 1.25);
  return Math.max(0, d);
}
// Vorschau für die Anzeige (ohne Zustand zu ändern)
function hotNow() { return C.heat >= 4; }
function previewDamage(c, target) {
  let base = 0;
  if (c.special === 'regen') { const n = hotNow() ? 4 : 3; return n * dmgCalc(c.hit, target, true) - (n - 1) * (C.firstAtkBonus || 0); }
  if (c.special === 'blutpreis') base = c.mult * C.debt;
  else if (c.special === 'entfesseln') base = c.mult * C.heat;
  else if (c.special === 'beben') base = C.block + C.stoneBlock;
  else if (c.dmg) base = c.dmg; else return 0;
  if (c.hotDmg && hotNow()) base += c.hotDmg;
  if (c.hotMult && hotNow()) base *= c.hotMult;
  return dmgCalc(base, target, c.type === 'Angriff');
}
function previewBlock(c) {
  if (c.special === 'herzofen') return { block: c.mult * C.heat, stone: 0 };
  if (c.special === 'glutbasalt') return { block: 0, stone: c.base + c.mult * C.heat };
  if (c.special === 'schuldglut') return { block: c.mult * C.debt, stone: 0 };
  if (c.special === 'geduld') return C.played === 0 ? { block: 0, stone: c.stone } : { block: c.block, stone: 0 };
  return { block: c.block || 0, stone: c.stone || 0 };
}
function hitEnemy(e, d) {
  let rem = d;
  if (e.block > 0) { const a = Math.min(e.block, rem); e.block -= a; rem -= a; }
  e.hp = Math.max(0, e.hp - rem);
  KAMPF_HOOKS.fx({ type: 'hit', i: e.i, v: d });
  if (e.hp <= 0) clog(`${e.name} fällt.`);
}
function addHeat(h) {
  C.heat = Math.max(0, Math.min(HEAT_MAX, C.heat + h));
}

// ---------- Karte spielen ----------
function playCard(idx, targetIdx) {
  if (!canPlay(idx)) return false;
  if (typeof targetIdx === 'number' && C.enemies[targetIdx] && C.enemies[targetIdx].hp > 0) C.target = targetIdx;
  const inst = C.hand.splice(idx, 1)[0];
  const c = cardDef(inst);
  KAMPF_HOOKS.fx({ type: 'play', inst });
  C.energy -= cardCost(c);
  const firstCard = C.played === 0;
  C.played++; C.stats.cardsPlayed++;
  const hot = hotNow();
  const aoe = c.aoe || (c.type === 'Angriff' && C.nextAoe);
  if (c.type === 'Angriff' && C.nextAoe) C.nextAoe = false;

  if (c.special === 'glutbasalt') { C.stoneBlock += c.base + c.mult * C.heat; C.stone += 1; }
  if (c.special === 'schuldglut') { C.block += c.mult * C.debt; }
  if (c.special === 'webtakt') C.nextAoe = true;
  if (c.special === 'ahnengeduld') { C.powerStone += c.amount; C.stoneBlock += c.amount; }
  if (c.special === 'eidesfaden' && C.debt > 0) drawCards(1);
  if (c.special === 'wuerfel') { if (Math.floor(rnd() * 6) % 2 === 0) { C.energy += 2; clog('Lokis Würfel: gerade – +2 Energie.'); } else { drawCards(2); clog('Lokis Würfel: ungerade – 2 Karten.'); } }

  if (c.heat) addHeat(c.heat);

  // Block
  if (c.special === 'herzofen') { const b = c.mult * C.heat; C.block += b; }
  else if (c.special === 'geduld') {
    if (firstCard) { C.stoneBlock += c.stone; C.stone += 1; } else C.block += c.block;
  } else {
    if (c.block) C.block += c.block;
    if (c.stone) { C.stoneBlock += c.stone; C.stone += (c.stoneGain || 1); }
  }
  if (c.heal) { G.hp = Math.min(maxHpEff(), G.hp + c.heal); }
  if (c.oath) C.oath += c.oath;
  if (c.special === 'kein_zurueck') C.schwurFree = true;

  // Schaden
  const target = getTarget();
  let base = null;
  if (c.special === 'blutpreis') { base = c.mult * C.debt; C.debt = 0; }
  else if (c.special === 'entfesseln') { base = c.mult * C.heat; C.heat = 0; }
  else if (c.special === 'beben') { base = C.block + C.stoneBlock; }
  else if (c.dmg) base = c.dmg;
  if (base !== null && c.hotDmg && hot) base += c.hotDmg;
  if (base !== null && c.hotMult && hot) base *= c.hotMult;
  if (c.special === 'regen') {
    const n = hot ? 4 : 3;
    for (let k = 0; k < n; k++) { const t = getTarget(); if (!t) break; if (aoe) livingEnemies().forEach(e => hitEnemy(e, dmgCalc(c.hit, e, true))); else hitEnemy(t, dmgCalc(c.hit, t, true)); C.firstAtkBonus = 0; }
  }
  if (base !== null) {
    if (aoe) livingEnemies().forEach(e => hitEnemy(e, dmgCalc(base, e, true)));
    else if (target) hitEnemy(target, dmgCalc(base, target, true));
    if (c.type === 'Angriff') C.firstAtkBonus = 0;
    if (c.special === 'beben') { C.stoneBlock = Math.floor(C.stoneBlock / 2); }
  }
  if (c.vuln && target && target.hp > 0) target.vuln += c.vuln;
  if (c.debt) C.debt += c.debt;
  if (c.cut && target && target.hp > 0) { target.skip = true; clog(`Faden-Schnitt: ${target.name} setzt aus.`); }
  if (c.energy) C.energy += c.energy;

  if (c.special === 'riegel' && C.enemies.some(e => intentDamage(e) > 0)) drawCards(1);
  if (c.special === 'wechselbalg') {
    const n = C.hand.length; C.discard.push(...C.hand); C.hand = []; drawCards(n + c.extra);
  }
  if (c.draw) drawCards(c.draw);
  if (c.seidr) {
    const pos = Math.floor(rnd() * (C.draw.length + 1)); C.draw.splice(pos, 0, { id: 'seidr_schuld', up: false });
  }
  if (c.vorschau) C.pending = { type: 'vorschau', n: c.vorschau };

  (c.exhaust ? C.exhaust : C.discard).push(inst);

  // Resonanz
  activeCompanions().forEach(k => { if (COMPANIONS[k].charges(c) && C.res[k] < 3) C.res[k]++; });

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
  top.forEach((card, i) => { if (discardIdx.includes(i)) C.discard.push(card); else keep.push(card); });
  for (let i = keep.length - 1; i >= 0; i--) C.draw.push(keep[i]);
  C.pending = null;
  KAMPF_HOOKS.changed();
}

// ---------- Duo-Kombo ----------
function canDuo(k) { return C && !C.over && !C.pending && G.companions.includes(k) && C.res[k] >= 3; }
function triggerDuo(k) {
  if (!canDuo(k)) return false;
  C.res[k] = 0;
  const t = getTarget();
  if (k === 'astrid') {
    C.block += 16; C.debt = Math.max(0, C.debt - 3);
    livingEnemies().forEach(e => hitEnemy(e, dmgCalc(10, e, false)));
    clog('★ Astrid: Schildwall von Skjoldvik!');
  } else if (k === 'bror') {
    C.stone += 2;
    if (t) hitEnemy(t, dmgCalc(C.block + C.stoneBlock, t, false));
    clog('★ Bror: Erdstoß der Erstgeborenen!');
  } else if (k === 'odr') {
    C.energy += 1; drawCards(2);
    if (t) { t.skip = true; }
    clog('★ Odr: Uhrwerk-Faden!');
  }
  KAMPF_HOOKS.fx({ type: 'duo', k });
  checkWin();
  KAMPF_HOOKS.changed();
  return true;
}

// ---------- Zugende & Gegnerzug ----------
function damagePlayer(d, src) {
  let rem = d;
  const a = Math.min(C.block, rem); C.block -= a; rem -= a;
  const s = Math.min(C.stoneBlock, rem); C.stoneBlock -= s; rem -= s;
  if (rem > 0) { G.hp -= rem; C.stats.dmgTaken += rem; KAMPF_HOOKS.fx({ type: 'selfdmg', v: rem }); }
  clog(rem > 0 ? `${src}: ${rem} Schaden.` : `${src}: geblockt.`);
}

function endTurn() {
  if (!C || C.over || C.pending) return;
  // Ballast auf der Hand
  C.hand.forEach(inst => { const c = CARDS[inst.id]; if (c.endInHand) { G.hp -= c.endInHand; C.stats.dmgTaken += c.endInHand; clog(`${c.name}: −${c.endInHand} LP.`); } });
  C.discard.push(...C.hand); C.hand = [];
  // Hitze
  if (C.heat >= OVERHEAT_AT) {
    G.auszehrung = Math.min(30, (G.auszehrung || 0) + 2); C.stats.overheats++;
    G.hp = Math.min(G.hp, maxHpEff()); C.heat = 3;
    clog('Überhitzung! −2 Max-LP bis zur nächsten Rast.'); KAMPF_HOOKS.fx({ type: 'overheat' });
  }
  // Stein
  if (C.stone >= (C.petrifyAt || PETRIFY_AT)) { C.petrifyNext = true; C.stone = 0; clog('Der Stein wird zu schwer: Im nächsten Zug bist du versteinert.'); }
  if (G.hp <= 0) { G.hp = 0; return combatDefeat(); }

  // Gegner handeln
  for (const e of C.enemies) {
    if (e.hp <= 0) continue;
    e.block = 0;
    const it = currentIntent(e);
    if (e.skip) { e.skip = false; clog(`${e.name} setzt aus.`); }
    else {
      if (it.t === 'blk') e.block += it.v;
      else if (it.t === 'aim') { e.aimed = true; clog(`${e.name} zielt.`); }
      else {
        if (it.t === 'purge') { C.block = 0; clog(`${e.name}: Dein Block verfällt.`); }
        damagePlayer(attackValue(e, it), e.name);
        if (it.t !== 'aim') e.aimed = false;
        if (it.t === 'net') C.drawMalus += 1;
        if (it.t === 'ember') addHeat(1);
        if (it.t === 'slice') C.sliceNext += 1;
      }
    }
    e.pIdx++; e.acts++;
    if (e.vuln > 0) e.vuln--;
    if (e.trait === 'raub' && e.acts === 3 && e.hp > 0 && !e.stolen && !C.isTraining) {
      e.stolen = true; G.supplies = Math.max(0, (G.supplies || 0) - 2);
      clog(`${e.name} raubt 2 Tage Vorräte!`); KAMPF_HOOKS.fx({ type: 'raub' });
    }
    if (G.hp <= 0) break;
  }
  if (G.hp <= 0) { G.hp = 0; return combatDefeat(); }
  startTurn(false);
}

function checkWin() {
  if (C && !C.over && C.enemies.every(e => e.hp <= 0)) { C.over = true; C.won = true; KAMPF_HOOKS.changed(); }
}
function combatDefeat() { C.over = true; C.lost = true; clog('Niederlage.'); KAMPF_HOOKS.changed(); }

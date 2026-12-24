// Auto-Kampf-KI 1.0: bewertet jede spielbare Karte und wählt die beste. Auch für die Simulationen.
// Stile: 'klug' (Standard), 'gierig' (nur Schaden), 'zufall' (spielt irgendwas).

function aiPickTarget() {
  const alive = livingEnemies(); if (!alive.length) return;
  // Wer mit einem Angriff zu töten ist, sonst der gefährlichste
  const killable = alive.filter(e => e.hp + e.block <= klein(14));
  if (!killable.length && C.speer && C.enemies[C.speer.i].hp > 0) { C.target = C.speer.i; return; }   // sonst dem Speer nach
  const pick = (killable.length ? killable : alive).sort((a, b) => intentDamage(b) - intentDamage(a) || a.hp - b.hp)[0];
  C.target = pick.i;
}

function aiScore(c, style) {
  const t = getTarget();
  const cost = cardCost(c);
  const unblocked = netIncoming();
  const blockable = Math.max(0, incomingDamage() - pierceDamage() - C.block - C.stoneBlock);
  const dmg = previewDamage(c, t);
  const totalDmg = c.aoe ? livingEnemies().reduce((s, e) => s + Math.min(e.hp + e.block, previewDamage(c, e)), 0)
                         : Math.min(t ? t.hp + t.block : 0, dmg);
  if (style === 'zufall') return rnd() * 10;
  if (style === 'gierig') return totalDmg + (c.draw || 0) * 3 + (c.energy || 0) * 8 + (c.oath ? 10 : 0) - (c.type === 'Ballast' ? 5 : 0);

  let s = 0; const gr = einfach() ? 3 : 1;   // Punkte je Schaden und Block: in der Geschichte sind die Zahlen ein Drittel
  const danger = G.hp <= unblocked + klein(8) ? 2.2 : 1.6;
  s += totalDmg * 0.85 * gr;
  if (t && !c.aoe && dmg >= t.hp + t.block && dmg > 0) s += 25 + intentDamage(t) * 1.5 * gr; // Kill
  const pb = previewBlock(c);
  const purge = purgeComing();
  const blockUseful = purge ? 0 : Math.min(blockable, pb.block);
  const stoneUseful = Math.min(Math.max(0, unblocked - (purge ? 0 : pb.block)), pb.stone);
  s += (blockUseful * danger + (pb.block - blockUseful) * 0.1) * gr;
  s += (stoneUseful * danger + Math.max(0, Math.min(pb.stone - stoneUseful, einfach() ? STEIN_VOLL - C.stoneBlock : 99)) * 0.45) * gr;
  if (!einfach() && c.wache && C.stone + (c.stoneGain || 1) >= (C.petrifyAt || PETRIFY_AT)) s -= 6;
  if (c.heal) s += Math.min(c.heal, maxHpEff() - G.hp) * 1.1 * gr;
  if (c.oath) s += C.energy - cost >= 1 ? gr * c.oath * Math.min(2, C.hand.filter(x => CARDS[x.id].type === 'Angriff').length) : -5;
  if (c.heat) {
    const h = C.heat + c.heat;
    const canVent = C.hand.some(x => x.id === 'entfesseln' || x.id === 'daempfen');
    if (c.heat > 0 && h >= overheatAt() && !canVent) s += power('brennendes_herz') ? 8 : -9;
    if (c.heat < 0) s += C.heat >= hotAt() ? 8 : -2;
  }
  if (c.special === 'entfesseln' && C.heat < 3) s -= 12;
  if (c.special === 'beben' && C.block + C.stoneBlock < klein(15)) s -= 10;
  if (c.draw) s += c.draw * 4;
  if (c.energy) s += c.energy * 10;
  if (c.vorschau) s += 3 + (power('schicksalsfaden') ? c.vorschau * power('schicksalsfaden') * 0.7 : 0);
  if (c.special === 'webtakt') s += C.hand.filter(x => CARDS[x.id].type === 'Angriff').length > 1 && livingEnemies().length > 1 ? 10 : -4;
  if (c.special === 'ahnengeduld') s += C.turn <= 2 ? 22 : 6;
  if (c.special === 'wuerfel') s += 8;
  if (c.special === 'eidesfaden' && C.speer) s += 4;
  if (c.cut && t) s += intentDamage(t) * 1.4 * gr;
  if (c.seidr) s -= 5;
  if (c.special === 'wechselbalg') s += C.hand.filter(x => CARDS[x.id].type === 'Ballast').length * 5 - 2;
  if (c.special === 'kein_zurueck') s += C.hand.filter(x => CARDS[x.id].speer).length * 6 - 6;
  if (c.vuln && t) s += c.vuln * 3;
  if (c.id === 'zweifel') s += C.energy >= 2 ? 1 : -3;
  if (c.type === 'Kraft') s += (C.turn <= 2 ? 26 : 12) + (livingEnemies().reduce((a, e) => a + e.hp, 0) > klein(60) ? 6 : -4);
  if (c.mut) s += c.mut * 6;
  if (c.ruhe) s += c.ruhe * 5;
  if (c.weak && incomingDamage() > 0) s += c.weak * (c.weakAll || c.aoe ? livingEnemies().length : 1) * 4;
  if (c.frost) s += c.frost * (c.frostAll ? livingEnemies().length : 1) * 1.4;
  // Speer: werfen, dann nicht sofort herausreißen, wenn noch Wichtigeres da ist und der Gegner ein, zwei Züge übersteht
  if (c.wurf && t) s += C.speer ? -2 : (t.hp + t.block > klein(25) ? 7 : -3);
  if (c.reiss) { const e = C.speer && C.enemies[C.speer.i]; if (!e) s -= 3; else if (dmg < e.hp + e.block && C.speer.zuege < 2) s -= 10; }
  if (C.speer) { if (c.steckDraw) s += c.steckDraw * 4; if (c.steckEnergy) s += c.steckEnergy * 10; if (c.steckMut) s += c.steckMut * 6; if (c.special === 'bohren') s += 9; }
  else if (c.special === 'bohren') s -= 2;
  if (c.special === 'abkuehlen') s += C.heat >= 4 ? C.heat * 3 : -6;
  if (c.special === 'steinbruch') s += C.stone * 3 - 3;
  if (c.special === 'ymir') s += C.stoneBlock * 0.7 - 6;
  if (c.special === 'steinruf') s += C.stone >= 1 ? 8 : 2;
  if (c.special === 'weltenbrand') s += C.heat >= 3 ? 8 : -10;
  if (cost === 0) s += 2;
  // Wert pro Energie: eine 2-Kosten-Karte muss zwei 1-Kosten-Karten schlagen
  if (cost > 1) s = s / cost * 1.15;
  return s;
}

function aiResolvePending() {
  if (!C.pending) return;
  const cards = vorschauCards();
  const drop = [];
  // Mit dem Schicksalsfaden lohnt jede abgelegte Karte: dann bleibt nur die oberste liegen.
  const faden = power('schicksalsfaden') > 0;
  cards.forEach((card, i) => { const c = CARDS[card.id]; if (c.type === 'Ballast' || (C.heat >= 4 && c.heat > 0) || (faden && i > 0)) drop.push(i); });
  resolveVorschau(drop);
}

// Duos gibt es nur einmal pro Kampf und Gefährte: Der Bot wartet auf einen guten Moment, wie ein Mensch.
function aiDuoJetzt(k) {
  const alive = livingEnemies(), t = getTarget();
  const offen = Math.max(0, incomingDamage() - pierceDamage() - C.block - C.stoneBlock);
  const dringend = G.hp <= netIncoming() + 10 || C.turn >= 7;
  const fast = alive.reduce((s, e) => s + e.hp + e.block, 0) <= 20 * alive.length;
  if (k === 'astrid') return (C.speer && offen >= 8) || offen >= 20 || fast || dringend;
  if (k === 'bror') return (t && C.block + C.stoneBlock + 15 >= t.hp + t.block) || C.block + C.stoneBlock >= 20 || dringend;
  if (k === 'odr') return incomingDamage() >= 18 || dringend;
  if (k === 'runa') return C.heat >= 4 || (C.heat >= 3 && dringend);
  if (k === 'freja') return offen >= 12 || fast || dringend;
  return true;
}

// Heldentat: Der Bot nutzt sie, wenn sie gerade hilft (1 Energie ist etwa eine mittlere Karte wert)
function aiTatJetzt() {
  if (!canTat()) return false;
  const offen = Math.max(0, netIncoming()), karten = C.hand.filter((_, i) => canPlay(i)).length;
  const groesster = Math.max(0, ...livingEnemies().map(e => intentDamage(e)));
  const rest = karten === 0;   // Energie übrig, keine Karte spielbar
  if (C.held === 'astrid') return offen > 0 && (groesster >= 18 || rest);
  if (C.held === 'bror') return C.stone + 1 < (C.petrifyAt || PETRIFY_AT) && (offen >= 5 || rest);
  if (C.held === 'odr') return true;
  if (C.held === 'runa') return C.heat >= overheatAt() || (rest && offen > 0) || (offen >= 9 && C.heat < 3);
  if (C.held === 'freja') return rest || offen >= 8 && C.energy >= 2;
  return false;
}

// Ein Schritt: true, wenn noch etwas passiert ist
function aiStep(style) {
  style = style || 'klug';
  if (!C || C.over) return false;
  if (C.pending) { aiResolvePending(); return true; }
  if (style !== 'zufall' && G.potions && G.potions.length) {
    const low = G.hp < maxHpEff() * 0.35 && incomingDamage() > C.block + C.stoneBlock;
    let i = low ? G.potions.findIndex(p => ['heilkraut', 'apfel', 'bernstein'].includes(p)) : -1;
    if (i < 0 && (C.isBoss || C.isElite) && C.turn === 1) i = G.potions.findIndex(p => ['thurisaz', 'frostsalz', 'eisenhut', 'met', 'kohle', 'eulenfeder'].includes(p));
    if (i >= 0) { aiPickTarget(); usePotion(i); return true; }
  }
  for (const k of ['astrid', 'bror', 'odr', 'runa', 'freja']) {
    if (canDuo(k) && (style === 'zufall' || aiDuoJetzt(k))) { aiPickTarget(); triggerDuo(k); return true; }
  }
  aiPickTarget();
  if (style !== 'zufall' ? aiTatJetzt() : canTat() && rnd() < .3) { heldTat(); return true; }
  let best = -1, bestS = -Infinity;
  C.hand.forEach((inst, i) => {
    if (!canPlay(i)) return;
    const s = aiScore(cardDef(inst), style);
    if (s > bestS) { bestS = s; best = i; }
  });
  const threshold = style === 'zufall' ? -Infinity : 0;
  if (best >= 0 && bestS > threshold) { playCard(best, C.target); return true; }
  endTurn();
  return true;
}

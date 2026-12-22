// Winterlauf: Etappen, Gegner, Lohn. Ohne Bildschirm, damit tests/spielen.js denselben Lauf spielt wie das Spiel.
const WINTER_FLOORS = 22, AKT2_AB = 12;   // Etappe 12 ist der Boss von Akt I, danach folgt Akt II
function pickOf(a) { return a[Math.floor(rnd() * a.length)]; }
const WINTER_LOHN = { normal: 5, elite: 10, boss: 14 };   // Vorräte nach dem Sieg, damit kauft man beim Händler

// Bauplan der Etappen: Händler und Rast kommen sicher vor, dazwischen wählt man zwischen Risiko und Ruhe
function winterTypen(f) {
  const zwei = f >= AKT2_AB, g = zwei ? f - AKT2_AB : f;
  if (f === AKT2_AB - 1 || f === WINTER_FLOORS - 1) return ['boss'];
  if (g === 0) return ['kampf', 'kampf'];
  if (zwei) return { 1: ['kampf', '?', 'elite'], 2: ['haendler', 'kampf'], 3: ['kampf', 'elite'], 4: ['rast', 'kampf'], 5: ['elite', 'kampf', '?'], 6: ['haendler', 'kampf'], 7: ['kampf', 'elite', '?'], 8: ['rast', 'haendler'] }[g];
  return { 1: ['kampf', '?'], 2: ['kampf', '?'], 3: ['haendler', 'kampf'], 4: ['kampf', 'elite', '?'], 5: ['rast', 'kampf'], 6: ['kampf', 'elite'], 7: ['haendler', 'rast', 'kampf'], 8: ['elite', 'kampf'], 9: ['kampf', '?', 'haendler'], 10: ['rast'] }[g];
}
function winterGenerate() {
  const floors = [], gehabt = [], elites = []; let kaempfe = [];
  const bosse = [pickOf(WINTER_FIGHTS.boss), pickOf(WINTER_FIGHTS.a2boss)];
  const art = f => ['Egil', 'Läuterin', 'Ringwächter', 'Leitwolf'].find(n => f.t.includes(n) || (n === 'Leitwolf' && f.t.includes('Meute'))) || f.t;
  const elite = (l, boss) => { let f = null; for (const streng of [2, 1, 0]) { const frei = l.filter(x => (streng < 1 || art(x) !== art(boss)) && (streng < 2 || !elites.includes(art(x)))); if (frei.length) { f = pickOf(frei); break; } } elites.push(art(f)); return f; };   // Elites und Ereignisse kommen nicht doppelt, Kämpfe nicht kurz hintereinander
  const kampf = l => { let f, n = 0; do f = pickOf(l); while (kaempfe.includes(f.t) && n++ < 40); kaempfe.push(f.t); if (kaempfe.length > 9) kaempfe.shift(); return f; };
  for (let f = 0; f < WINTER_FLOORS; f++) {
    const zwei = f >= AKT2_AB;
    floors.push(winterTypen(f).map(t => {
      const node = { t };
      if (t === 'kampf') node.fight = kampf(zwei ? WINTER_FIGHTS.a2 : f < 4 ? WINTER_FIGHTS.leicht : WINTER_FIGHTS.mittel);
      if (t === 'elite') node.fight = elite(zwei ? WINTER_FIGHTS.a2elite : WINTER_FIGHTS.elite, bosse[zwei ? 1 : 0]);
      if (t === 'boss') node.fight = bosse[zwei ? 1 : 0];
      if (t === '?') { let n = 0; do node.ev = pickOf(Object.keys(WINTER_EVENTS)); while (gehabt.includes(node.ev) && n++ < 30); gehabt.push(node.ev); }
      return node;
    }));
  }
  return floors;
}
// Akt I: leicht, mittel, elite, boss. Akt II: a2, a2elite, a2boss (stärker, Werte aus tests/spielen.js)
const A2 = { hp: 1.15, dmg: 1.12 };
const WINTER_FIGHTS = {
  leicht: [{ t: 'Plünderer im Schnee', e: ['pluenderer'] }, { t: 'Zwei Frostwölfe', e: ['frostwolf', 'frostwolf'] }, { t: 'Ein Schütze auf dem Grat', e: ['schuetze'] }, { t: 'Zwei Kesselhunde', e: ['kesselhund', 'kesselhund'] },
    { t: 'Aschewanderer', e: ['aschenwanderer', 'kesselhund'] }, { t: 'Fackelträger mit Hund', e: ['fackel', 'kesselhund'] }],
  mittel: [{ t: 'Schütze und Hunde', e: ['schuetze', 'hundemeister'] }, { t: 'Läuterer und Sonde', e: ['laeuterer', 'sonde'], hp: .92 }, { t: 'Plünderer und Fackelträger', e: ['pluenderer', 'fackel'] },
    { t: 'Ertrunkener Schmiedeautomat', e: ['schmiedeautomat'], hp: 1.1 }, { t: 'Plünderer mit Hund', e: ['pluenderer', 'kesselhund'], hp: .9 }, { t: 'Wolfsrudel', e: ['frostwolf', 'frostwolf', 'frostwolf'], each: [.75, .75, .75], dmg: .85 }],
  elite: [{ t: 'Egil, Waffenmeister', e: ['ketill'] }, { t: 'Der Leitwolf', e: ['leitwolf'] }, { t: 'Die Frost-Läuterin', e: ['laeuterin'] }, { t: 'Der Frost-Bär', e: ['baer'] }, { t: 'Schmiedeautomat mit Sonde', e: ['schmiedeautomat', 'sonde'] }],
  boss: [{ t: 'Der Schildwächter vom Spiegel-See', e: ['schildwaechter', 'klingenautomat'], text: 'zwei Phasen, dazu ein Klingen-Automat' }, { t: 'Die Eis-Läuterin', e: ['boss_laeuterin', 'sonde'], each: [1, .7], text: 'sie löscht Block und zerfrisst festen Block' },
    { t: 'Egil und seine Hunde', e: ['boss_egil', 'kesselhund', 'kesselhund'], each: [1, .8, .8], text: 'wer zu viele Karten auf einmal spielt, macht ihn stärker' }],
  a2: [{ t: 'Nebelgänger und Jäger', e: ['nebelgaenger', 'hrimnirs_jaeger'] }, { t: 'Drei Kampfhunde', e: ['kampfhund', 'kampfhund', 'kampfhund'] }, { t: 'Schleusenwächter', e: ['schleusenwaechter', 'sonde'] },
    { t: 'Brising-Wächter mit Hund', e: ['messingwaechter', 'kampfhund'] }, { t: 'Hrimnirs Jäger', e: ['hrimnirs_jaeger', 'hrimnirs_jaeger'] }],
  a2elite: [{ t: 'Der Ringwächter', e: ['einherjar'], hp: 1.25, dmg: 1.25 }, { t: 'Frost-Läuterin und Sonde', e: ['laeuterin', 'sonde'] }, { t: 'Leitwolf und Kampfhunde', e: ['leitwolf', 'kampfhund', 'kampfhund'] }, { t: 'Jäger mit Sonde', e: ['hrimnirs_jaeger', 'hrimnirs_jaeger', 'sonde'], hp: 1.3, dmg: 1 }],
  a2boss: [{ t: 'Der Plünderer-Hauptmann', e: ['pluenderer_hauptmann', 'messing_brille', 'messing_brille'], each: [1, .55, .55], hp: 1.3, dmg: 1.2, text: 'sein Hammer geht durch jeden Block, zwei Brillen decken ihn' },
    { t: 'Der Ringwächter der Gruft', e: ['boss_ringwaechter'], hp: 1.3, dmg: 1.2, text: 'sein Siegel lässt pro Zug nur begrenzten Schaden durch' },
    { t: 'Die große Meute', e: ['boss_leitwolf', 'kampfhund', 'kampfhund'], each: [1, 1.3, 1.3], hp: 1.25, dmg: 1.15, text: 'jeder Biss, der trifft, macht sie stärker' }]
};
// Kampf-Einstellungen eines Winterlauf-Knotens (Spiel: winterFight, Test: spielen.js)
function winterCfg(node, floor) {
  const f = node.fight, zwei = floor >= AKT2_AB, el = node.t === 'elite' ? { hp: 1.12, dmg: 1.12 } : { hp: 1, dmg: 1 };   // Elites sind im Winterlauf zäher als in der Geschichte
  return { title: f.t, enemies: f.e, hpBonus: (f.hp || (zwei ? A2.hp : 1)) * el.hp, dmgBonus: (f.dmg || (zwei ? A2.dmg : 1)) * el.dmg, akt2: zwei, hpEach: f.each, isElite: node.t === 'elite', isBoss: node.t === 'boss' };
}

// ---------- Ereignisse ----------
// Jede gute Sache hat einen Preis. tun() wirkt sofort; gibt es 'up', 'weg' oder 'doppel' zurück, wählt man danach eine Karte. [Story] Autoren prüfen: alle Texte.
const wPool = () => typeof rewardPool === 'function' ? rewardPool() : KLASSEN[G.klasse].pool();
function wRelikt(tiers) { const f = Object.keys(RELICS).filter(r => !RELICS[r].story && tiers.includes(RELICS[r].tier) && reliktPasst(r, G.klasse || 'kari') && !G.relics.includes(r)); if (!f.length) return 'Nichts gefunden.'; const r = pickOf(f);
  if (typeof gainRelic === 'function') gainRelic(r); else { G.relics.push(r); if (RELICS[r].pickup) RELICS[r].pickup(); } return `Relikt: ${RELICS[r].name}. ${RELICS[r].text}`; }
function wTrank(id) { const p = id || pickOf(Object.keys(POTIONS).filter(x => !POTIONS[x].story)); if (G.potions.length >= POTION_SLOTS) { G.supplies += 3; return 'Kein Platz für den Trank: +3 Vorräte.'; } G.potions.push(p); return `Trank: ${POTIONS[p].name}. ${POTIONS[p].text}`; }
function wKarte(rar, up) { const p = wPool().filter(i => CARDS[i].rarity === rar); const id = pickOf(p); if (typeof gainCard === 'function') gainCard(id, !!up); else G.deck.push({ id, up: !!up }); return `Karte: ${CARDS[id].name}${up ? '+' : ''}`; }
function wFluch(id) { if (typeof addBallast === 'function') addBallast(id, 'Winterlauf'); else G.deck.push({ id, up: false }); return `Fluch: ${CARDS[id].name}`; }
const wMax = n => { G.maxHp += n; G.hp = n > 0 ? G.hp + n : Math.min(G.hp, maxHpEff()); };
const WINTER_EVENTS = {
  schlitten: { title: 'Ein verlassener Schlitten', html: '<p>Kufenspuren enden an einem umgestürzten Schlitten. Die Hunde sind fort. Vielleicht.</p>',
    c: [{ text: 'Durchsuchen', meta: '+6 Vorräte und ein Trank · 50 %: die Hunde beißen, −9 LP', ok: () => G.hp > 9, tun: () => { G.supplies += 6; const t = wTrank(); if (rnd() < .5) { G.hp -= 9; return `Die Hunde waren nicht fort. −9 LP. ${t}`; } return `+6 Vorräte. ${t}`; } }, { text: 'Liegen lassen' }] },
  runenstein: { title: 'Ein Runenstein im Eis', html: '<p>Die Runen sind warm unter der Hand. Wer sie liest, versteht etwas, aber der Stein nimmt dafür etwas Blut.</p>',
    c: [{ text: 'Eine Rune lesen', meta: '−6 LP, verbessere eine Karte', ok: () => G.hp > 6, tun: () => { G.hp -= 6; return 'up'; } }, { text: 'Alle Runen lesen', meta: '−4 Max-LP, verbessere zwei zufällige Karten', tun: () => { wMax(-4); const l = G.deck.filter(x => !x.up && CARDS[x.id].up), n = []; for (let k = 0; k < 2 && l.length; k++) { const x = l.splice(Math.floor(rnd() * l.length), 1)[0]; x.up = true; n.push(CARDS[x.id].name); } return `Verbessert: ${n.join(', ')}`; } }, { text: 'Weiterziehen' }] },
  wanderin: { title: 'Eine Wanderin aus Niflheim', html: '<p>Eine Frau mit Ruß im Gesicht und einem Kind auf dem Rücken. Sie bittet um Essen und bietet einen Talisman dafür.</p>',
    c: [{ text: '7 Vorräte geben', meta: 'ein zufälliges Relikt', ok: () => G.supplies >= 7, tun: () => { G.supplies -= 7; return wRelikt(['common', 'uncommon']); } }, { text: 'Den Talisman nehmen', meta: 'ein zufälliges Relikt · Fluch „Zweifel“', tun: () => { const r = wRelikt(['common', 'uncommon']); return `${r} ${wFluch('zweifel')}`; } }, { text: 'Ablehnen' }] },
  quelle: { title: 'Eine warme Quelle', html: '<p>Dampf zwischen den Steinen. Für eine Stunde ist der Winter weit weg.</p>',
    c: [{ text: 'Baden', meta: 'heile ein Viertel deiner LP', tun: () => { G.hp = Math.min(maxHpEff(), G.hp + Math.round(maxHpEff() * .25)); return 'Die Wärme bleibt eine Weile.'; } }, { text: 'Wasser abfüllen', meta: 'Trank: Jons Heilkraut', tun: () => wTrank('heilkraut') }] },
  loki: { title: 'Ein Fremder auf einem Pfahl', html: `<p>Er hat ein grünes und ein graues Auge und wirft Knochenwürfel in den Schnee.</p>${typeof Q === 'function' ? Q('Der Fremde', 'Gerade gewinnt, ungerade lernt. Beides ist billiger als Hoffnung.') : ''}`,
    c: [{ text: 'Würfeln', meta: '50 %: seltene Karte · 50 %: ein Fluch', tun: () => rnd() < .5 ? `Gerade! ${wKarte('rare')}` : `Ungerade. ${wFluch('hintere_wagen')}` }, { text: 'Die Würfel kaufen', meta: '9 Vorräte: seltene Karte, sicher', ok: () => G.supplies >= 9, tun: () => { G.supplies -= 9; return `„Langweilig“, sagt er. ${wKarte('rare')}`; } }, { text: 'Vorbeigehen' }] },
  schmiede: { title: 'Eine kalte Zwergenschmiede', html: '<p>Ein Amboss, größer als ein Ochse. Wer hier etwas wegschmiedet, verbrennt sich daran.</p>',
    c: [{ text: 'Eine Karte einschmelzen', meta: '−8 LP, entferne eine Karte', ok: () => G.hp > 8 && G.deck.length > 5, tun: () => { G.hp -= 8; return 'weg'; } }, { text: 'Weiter' }] },
  schwarzeis: { title: 'Schwarzes Eis', html: '<p>Unter deinen Füßen geht jemand mit. Er trägt dein Gesicht und deine Waffe, und er hält Schritt.</p>',
    c: [{ text: 'Ihm die Hand reichen', meta: '−5 Max-LP, verdopple eine Karte', tun: () => { wMax(-5); return 'doppel'; } }, { text: 'Schneller gehen', meta: '−3 LP', ok: () => G.hp > 3, tun: () => { G.hp -= 3; return 'Er bleibt zurück. Diesmal.'; } }] },
  grab: { title: 'Ein Grab ohne Namen', html: '<p>Steine, frisch geschichtet, eine Klinge darin. Wer sie hier ließ, wollte, dass sie bleibt.</p>',
    c: [{ text: 'Die Klinge nehmen', meta: 'verbesserte ungewöhnliche Karte · Fluch „Zweifel“', tun: () => `${wKarte('uncommon', true)}. ${wFluch('zweifel')}` }, { text: 'Brot dalassen', meta: '5 Vorräte: +5 Max-LP', ok: () => G.supplies >= 5, tun: () => { G.supplies -= 5; wMax(5); return 'Du gehst leichter weiter, als du gekommen bist. +5 Max-LP'; } }, { text: 'Weitergehen' }] },
  waage: { title: 'Eine Waage ohne Händler', html: '<p>Zwei Schalen aus Horn. Auf der einen liegt etwas Glänzendes. Die andere ist leer und voller Kratzer.</p>',
    c: [{ text: 'Mit Blut aufwiegen', meta: '−14 LP: ein seltenes Relikt', ok: () => G.hp > 14, tun: () => { G.hp -= 14; return wRelikt(['rare']); } }, { text: 'Mit Brot aufwiegen', meta: '12 Vorräte: ein seltenes Relikt', ok: () => G.supplies >= 12, tun: () => { G.supplies -= 12; return wRelikt(['rare']); } }, { text: 'Die Schalen leer lassen' }] },
  feuer: { title: 'Ein Feuer, an dem niemand sitzt', html: '<p>Der Topf ist noch heiß. Drei Schalen stehen da, sauber ausgeleckt.</p>',
    c: [{ text: 'Essen und schlafen', meta: 'heile die Hälfte deiner LP · jemand nimmt dafür alle Vorräte', tun: () => { G.hp = Math.min(maxHpEff(), G.hp + Math.round(maxHpEff() * .5)); G.supplies = 0; return 'Du wachst warm auf. Der Sack ist leer.'; } }, { text: 'Wach bleiben', meta: '+4 Vorräte', tun: () => { G.supplies += 4; return 'Niemand kommt. +4 Vorräte'; } }] }
};

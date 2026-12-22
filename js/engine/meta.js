// Meta-Fortschritt 2.0: Kartenchronik, Freischaltungen und Winterläufe (zufällige Läufe in derselben Welt).
// Gespeichert getrennt vom Spielstand, damit beide Modi nebeneinander leben.

const META_KEY = 'urdgrund_meta_v2', WINTER_KEY = 'urdgrund_winter_v2';
let META = null;
function metaLoad() {
  if (META) return META;
  try { META = JSON.parse(localStorage.getItem(META_KEY) || 'null'); } catch (e) { META = null; }
  META = Object.assign({ runs: 0, wins: 0, maxStufe: 0, unlocked: [], seen: {}, best: 0 }, META || {});
  META.unlocked = META.unlocked.map(id => ALTE_KARTEN[id] || id);
  return META;
}
function metaSave() { try { localStorage.setItem(META_KEY, JSON.stringify(META)); } catch (e) {} }
function fundort() {
  if (!G) return 'unbekannt';
  if (G.winter) return `Winterlauf, Etappe ${G.winter.floor + 1}`;
  const n = typeof MAP_NODES !== 'undefined' && MAP_NODES.find(x => x.actOrder === G.station);
  return `Saga, Tag ${G.day}${n ? ' · ' + n.name : ''}`;
}
function metaSee(id, where) { const m = metaLoad(); if (!m.seen[id]) { m.seen[id] = where || fundort(); metaSave(); } }

// Freischaltungen: im Winterlauf zuerst gesperrt, nach jedem Lauf werden neue frei
const UNLOCK_ORDER = ['glutkern', 'lawine', 'offene_wunde', 'r:hammerstiel', 'letzter_stoss', 'weltenbrand', 'berg_ohne_zeit', 'r:surts_glut',
  'torvalds_schule', 'brennendes_herz', 'ymirs_knochen', 'r:gungnir_splitter', 'r:idunns_kern', 'r:helvegs_obolus', 'r:mimirs_auge'];
function metaLocked(id) { return UNLOCK_ORDER.includes(id) && !metaLoad().unlocked.includes(id); }
function metaUnlockNext(n) {
  const m = metaLoad(), out = [];
  for (const id of UNLOCK_ORDER) { if (out.length >= n) break; if (!m.unlocked.includes(id)) { m.unlocked.push(id); out.push(id); } }
  metaSave(); return out;
}
function unlockName(id) { return id.startsWith('r:') ? 'Relikt: ' + RELICS[id.slice(2)].name : 'Karte: ' + CARDS[id].name; }

// ---------- Kartenchronik ----------
function openCardChronik() {
  const m = metaLoad();
  const ids = Object.keys(CARDS).filter(id => CARDS[id].rarity !== 'ballast');
  const seen = ids.filter(id => m.seen[id]).length;
  const groups = ['vanen', 'funke', 'jotunn', 'nornen', 'loki', 'kueste', 'zwerge', 'reise'];
  window._cz = id => { if (m.seen[id]) zoomCard(id, 0, 0); else toast(`Noch nicht gefunden · ${RARITY_LABEL[CARDS[id].rarity] || ''}`); };
  overlay('ov-chronik', `Kartenchronik · ${seen} von ${ids.length} gefunden`, groups.map(f => {
    const list = ids.filter(id => CARDS[id].faction === f); if (!list.length) return '';
    return `<div class="chronik-head"><span class="t" style="color:var(--gold)">${FACTION_LABEL[f]}</span><span class="note">${list.filter(id => m.seen[id]).length}/${list.length}</span></div>
      <div class="chronik-grid">${list.map(id => `<button class="pick" onclick="window._cz('${id}')" title="${m.seen[id] ? 'Gefunden: ' + m.seen[id] : 'Noch nicht gefunden'}">${m.seen[id] ? cardHTML({ id, up: false }, 'sm') : cardHTML({ id, up: false }, 'sm').replace('class="card ', 'class="card unseen ')}</button>`).join('')}</div>`;
  }).join('') + `<p class="note">Fundorte stehen im Hinweis jeder Karte. Freigeschaltet für Winterläufe: ${m.unlocked.length} von ${UNLOCK_ORDER.length}.</p>`, []);
}

// ---------- Winterläufe ----------
const WINTERSTUFEN = [
  { n: 1, text: 'Elite-Gegner und Boss haben mehr Lebenskraft.', aktiv: true },
  { n: 2, text: 'Alle Gegner treffen 10 % härter.', aktiv: true },
  { n: 3, text: 'Du beginnst mit „Zweifel“ im Deck. Rasten heilen weniger.', aktiv: true },
  { n: 4, text: 'Händler verlangen mehr.', aktiv: true },
  { n: 5, text: 'Weniger Tränke nach Kämpfen.', aktiv: false },
  { n: 6, text: 'Du beginnst mit weniger LP.', aktiv: false },
  { n: 7, text: 'Mehr Elite-Gegner auf dem Weg.', aktiv: false },
  { n: 8, text: 'Der Boss kämpft von Anfang an in Phase 2.', aktiv: false },
  { n: 9, text: 'Ein Fluch begleitet dich von Beginn an.', aktiv: false },
  { n: 10, text: 'Zwei Bosse am Ende.', aktiv: false }
];
const WINTER_FIGHTS = {
  leicht: [{ t: 'Plünderer im Schnee', e: ['pluenderer', 'fackel'] }, { t: 'Zwei Frostwölfe', e: ['frostwolf', 'frostwolf'] }, { t: 'Ein Schütze auf dem Grat', e: ['schuetze'], hp: 1.15 },
    { t: 'Aschewanderer', e: ['aschenwanderer', 'frostwolf'] }],
  mittel: [{ t: 'Kesselhunde', e: ['schuetze', 'hundemeister'] }, { t: 'Läuterer und Sonde', e: ['laeuterer', 'sonde'] }, { t: 'Ruß-Trupp', e: ['pluenderer', 'schuetze', 'fackel'], each: [0.8, 0.8, 0.8] },
    { t: 'Ertrunkene Wächter', e: ['schleusenwaechter', 'schmiedeautomat'] }, { t: 'Aschewanderer-Rotte', e: ['aschenwanderer', 'aschenwanderer', 'frostwolf'], each: [0.85, 0.85, 0.85] }],
  elite: [{ t: 'Egil, Waffenmeister', e: ['ketill'] }, { t: 'Das Rudel', e: ['leitwolf', 'frostwolf'] }, { t: 'Die Frost-Läuterin', e: ['laeuterin'] }, { t: 'Der Frost-Bär', e: ['baer'] }],
  boss: [{ t: 'Der Schildwächter vom Spiegel-See', e: ['schildwaechter', 'klingenautomat'] }]
};
const WINTER_TYPES = { kampf: { icon: '⚔', label: 'Kampf' }, elite: { icon: '☠', label: 'Elite' }, '?': { icon: '?', label: 'Unbekannt' }, haendler: { icon: '⚖', label: 'Händler' }, rast: { icon: '♨', label: 'Rast' }, boss: { icon: '♛', label: 'Boss' } };
const WINTER_FLOORS = 12;

function pickOf(a) { return a[Math.floor(rnd() * a.length)]; }
function winterGenerate() {
  const floors = [];
  for (let f = 0; f < WINTER_FLOORS; f++) {
    let types;
    if (f === 0) types = ['kampf', 'kampf'];
    else if (f === WINTER_FLOORS - 1) types = ['boss'];
    else if (f === WINTER_FLOORS - 2) types = ['rast', 'haendler'];
    else if (f === 5) types = ['rast', pickOf(['kampf', '?', 'haendler'])];
    else {
      const w = f < 3 ? [['kampf', 50], ['?', 35], ['haendler', 15]] : [['kampf', 40], ['elite', 18], ['?', 24], ['haendler', 8], ['rast', 10]];
      const n = rnd() < 0.5 ? 2 : 3; types = [];
      while (types.length < n) { let r = rnd() * 100, t = w[0][0]; for (const [k, p] of w) { if (r < p) { t = k; break; } r -= p; } if (!types.includes(t) || types.length > 1) types.push(t); }
    }
    floors.push(types.map(t => {
      const node = { t };
      if (t === 'kampf') node.fight = pickOf(f < 4 ? WINTER_FIGHTS.leicht : WINTER_FIGHTS.mittel);
      if (t === 'elite') node.fight = pickOf(WINTER_FIGHTS.elite);
      if (t === 'boss') node.fight = WINTER_FIGHTS.boss[0];
      if (t === '?') node.ev = pickOf(Object.keys(WINTER_EVENTS));
      return node;
    }));
  }
  return floors;
}
function openWinterMenu() {
  const m = metaLoad(), maxS = Math.min(WINTERSTUFEN.filter(s => s.aktiv).length, m.maxStufe + 1);
  window._ws = n => { closeOverlay('ov-winter'); startWinter(n); };
  overlay('ov-winter', 'Winterlauf', `<p>Ein Lauf durch denselben Winter, aber jedes Mal anders: zufällige Wege, Kämpfe und Funde. Kein Spielstand der Saga wird berührt.</p>
    <p class="note">Läufe: ${m.runs} · Siege: ${m.wins} · freigeschaltet: ${m.unlocked.length} von ${UNLOCK_ORDER.length}</p>
    <div class="relic-list">${[0].concat(WINTERSTUFEN.map(s => s.n)).map(n => {
      const s = WINTERSTUFEN.find(x => x.n === n), ok = n <= maxS && (!s || s.aktiv);
      return `<button class="relic-pick" ${ok ? '' : 'disabled'} onclick="window._ws(${n})"><b>${n ? 'Winterstufe ' + n : 'Ohne Stufe'}</b><span>${n ? s.text : 'Der Winter, wie er ist.'}</span><em>${!s || s.aktiv ? (ok ? 'spielbar' : 'erst nach einem Sieg auf Stufe ' + (n - 1)) : 'kommt in Runde 2'}</em></button>`; }).join('')}</div>`,
    [{ text: 'Kartenchronik', action: () => openCardChronik() }]);
}
function startWinter(stufe) {
  G = newGame('taktik');
  G.winter = { stufe, floor: 0, floors: winterGenerate(), picked: [], startDay: Date.now() };
  G.scene = 'winter_start'; G.tutOff = true; G.supplies = 6; G.caravanActive = false; G.factions = ['vanen', 'funke']; G.companions = [];
  if (stufe >= 3) addBallast('zweifel', 'Winterstufe 3'); // [Story] Autoren prüfen: Fundort in der Chronik
  metaLoad(); META.runs++; metaSave();
  go('winter_start');
}
function winterNext() {
  G.winter.floor++; G.note = {}; saveGame();
  if (G.winter.floor >= WINTER_FLOORS) return go('winter_ende');
  go('winter_karte');
}
function winterFight(node) {
  const f = node.fight, kind = node.t === 'boss' ? 'boss' : node.t === 'elite' ? 'elite' : 'normal';
  startFight({ title: f.t, enemies: f.e, hpBonus: f.hp, hpEach: f.each, isElite: kind === 'elite', isBoss: kind === 'boss', rewards: kind,
    onWin: () => { G.supplies += kind === 'elite' ? 4 : kind === 'boss' ? 0 : 2; if (kind === 'boss') { G.winter.won = true; return go('winter_ende'); } winterNext(); } });
}

const WINTER_EVENTS = {
  schlitten: { title: 'Ein verlassener Schlitten', html: '<p>Kufenspuren enden an einem umgestürzten Schlitten. Die Hunde sind fort, die Ladung nicht.</p>',
    choices: () => [{ text: 'Durchsuchen', meta: '+2 Vorräte, vielleicht ein Trank', red: true, action: () => { G.supplies += 2; const p = randomPotion(); const ok = gainPotion(p); toast(ok ? `Gefunden: ${POTIONS[p].name}` : '+2 Vorräte'); winterNext(); } },
      { text: 'Liegen lassen', action: () => winterNext() }] },
  runenstein: { title: 'Ein Runenstein im Eis', html: '<p>Die Runen sind warm unter der Hand. Wer sie liest, versteht etwas, aber der Stein nimmt dafür etwas Blut.</p>',
    choices: () => [{ text: 'Die Hand auflegen', meta: '−6 LP, verbessere eine Karte', red: true, disabled: G.hp <= 6, action: () => { G.hp -= 6; pickCard('Welche Karte verbessert der Stein?', c => !c.up && CARDS[c.id].up, i => { G.deck[i].up = true; kartenEreignis(G.deck[i].id, 'up', 'Runenstein'); winterNext(); }); } }, // [Story] Autoren prüfen: Fundort in der Chronik
      { text: 'Weiterziehen', action: () => winterNext() }] },
  wanderin: { title: 'Eine Wanderin aus Niflheim', html: '<p>Eine Frau mit Ruß im Gesicht und einem Kind auf dem Rücken. Sie bittet um Essen und bietet einen Talisman dafür.</p>',
    choices: () => [{ text: '2 Vorräte geben', meta: 'ein zufälliges Relikt', red: true, disabled: G.supplies < 2, action: () => { G.supplies -= 2; const r = randomRelic(['common', 'uncommon']); if (r) { gainRelic(r); toast(`Relikt: ${RELICS[r].name}`); } winterNext(); } },
      { text: 'Ablehnen', action: () => winterNext() }] },
  quelle: { title: 'Eine warme Quelle', html: '<p>Dampf zwischen den Steinen. Für eine Stunde ist der Winter weit weg.</p>',
    choices: () => [{ text: 'Baden', meta: `heile ${Math.round(maxHpEff() * 0.25)} LP`, red: true, action: () => { G.hp = Math.min(maxHpEff(), G.hp + Math.round(maxHpEff() * 0.25)); winterNext(); } },
      { text: 'Wasser abfüllen', meta: 'Trank: Heilkraut', action: () => { gainPotion('heilkraut'); winterNext(); } }] },
  loki: { title: 'Ein Fremder auf einem Pfahl', html: `<p>Er hat ein grünes und ein graues Auge und wirft Knochenwürfel in den Schnee.</p>${typeof Q === 'function' ? Q('Der Fremde', 'Gerade gewinnt, ungerade lernt. Beides ist billiger als Hoffnung.') : ''}`,
    choices: () => [{ text: 'Würfeln', meta: 'seltene Karte oder ein Fluch', red: true, action: () => { if (rnd() < 0.5) { const pool = rewardPool().filter(id => CARDS[id].rarity === 'rare'); const id = pool.length ? pickOf(pool) : 'kein_zurueck'; gainCard(id, false); toast(`Gerade! ${CARDS[id].name}`); } else { addBallast('hintere_wagen', 'Lokis Würfel'); toast('Ungerade. Ein Fluch: Die hinteren Schlitten.'); } winterNext(); } }, // [Story] Autoren prüfen: Fundort in der Chronik
      { text: 'Vorbeigehen', action: () => winterNext() }] },
  schmiede: { title: 'Eine kalte Zwergenschmiede', html: '<p>Ein Amboss, größer als ein Ochse. Wer hier etwas wegschmiedet, verbrennt sich daran.</p>',
    choices: () => [{ text: 'Eine Karte einschmelzen', meta: '−8 LP, entferne eine Karte', red: true, disabled: G.hp <= 8, action: () => { G.hp -= 8; pickCard('Welche Karte schmilzt du ein?', () => true, i => { const c = G.deck.splice(i, 1)[0]; kartenEreignis(c.id, 'weg', 'Zwergenschmiede'); winterNext(); }); } }, // [Story] Autoren prüfen: Fundort in der Chronik
      { text: 'Weiter', action: () => winterNext() }] }
};

Object.assign(SCENES, {
  winter_start: () => ({ bg: 'marsch', portrait: 'astrid', kicker: `WINTERLAUF${G.winter.stufe ? ' · STUFE ' + G.winter.stufe : ''}`, title: 'Wer geht mit dir?',
    html: `<p>Ein Winter, ein Weg, zwölf Etappen bis zum Schildwächter am Spiegel-See. Astrid geht immer mit. Wer kommt dazu? Mit dem Gefährten kommen seine Karten und sein Volk.</p>`,
    choices: [
      { text: 'Bror, der junge Riese', meta: 'Stein und Starre · Jotunn-Karten · Brors Kiesel', red: true, action: () => winterBegin('bror') },
      { text: 'Odd, der Räder-Schmied', meta: 'Weben und Ziehen · Nornen-Karten · Odds Eule', action: () => winterBegin('odr') },
      { text: 'Niemand. Nur Astrid und ich.', meta: 'Nur ihr zwei · dafür ein zusätzliches Relikt', action: () => winterBegin(null) }
    ] }),
  winter_karte: () => {
    const W = G.winter, opts = W.floors[W.floor];
    const strip = W.floors.map((fl, i) => `<span class="${i < W.floor ? 'done' : i === W.floor ? 'now' : ''} ${fl[0].t === 'boss' ? 'boss' : ''}">${i < W.floor ? (WINTER_TYPES[W.picked[i]] || {}).icon || '·' : i === W.floor ? '◆' : fl[0].t === 'boss' ? '♛' : i + 1}</span>`).join('');
    return { bg: ['kluft', 'kluft', 'vindheimr', 'vindheimr', 'marsch', 'marsch', 'nebelkamm', 'nebelkamm', 'marsch', 'nida', 'spiegelsee', 'spiegelsee'][W.floor] || 'marsch', portrait: G.companions[0] || 'kaelen', kicker: `WINTERLAUF · ETAPPE ${W.floor + 1} VON ${WINTER_FLOORS}${W.stufe ? ' · STUFE ' + W.stufe : ''}`, title: 'Der Weg durch den Winter',
      html: `<div class="winter-strip">${strip}</div><p>LP ${G.hp}/${maxHpEff()} · Vorräte ${G.supplies} · Deck ${G.deck.length} · Relikte ${G.relics.length} · Tränke ${G.potions.length}/${POTION_SLOTS}</p>
        <p class="note boss-note">♛ Am Ende wartet: <strong>${WINTER_FIGHTS.boss[0].t}</strong> – zwei Phasen, dazu ein Klingen-Automat.</p><p>Wohin führst du die kleine Schar?</p>`,
      choices: opts.map((n, i) => ({ text: `${WINTER_TYPES[n.t].icon} ${WINTER_TYPES[n.t].label}`, red: i === 0, meta: n.t === 'elite' ? 'harter Kampf · garantiert ein Relikt' : n.t === 'kampf' ? 'Kartenbelohnung, 2 Vorräte' : n.t === 'haendler' ? 'Karten, Relikt, Trank, Karte abgeben' : n.t === 'rast' ? 'heilen oder verbessern' : n.t === 'boss' ? 'Schlusskampf' : 'ein Ereignis',
        action: () => winterEnter(n) })).concat([{ text: 'Deck ansehen', action: () => openDeck() }]) };
  },
  winter_ereignis: () => { const ev = WINTER_EVENTS[G.winter.ev]; return { bg: 'marsch', portrait: G.companions[0] || 'kaelen', kicker: '? · UNBEKANNT', title: ev.title, html: ev.html, choices: ev.choices() }; },
  winter_haendler: () => ({ bg: 'hrafnvik', portrait: 'soren', kicker: '⚖ HÄNDLER', title: 'Ein Tauschplatz im Schnee', html: '<p>Zwei Schlitten, ein Feuer, eine Waage. Hier wird nicht gefeilscht, hier wird gewogen.</p>',
    choices: [{ text: 'Handeln', red: true, action: () => openShop('winter' + G.winter.floor, 'Händler im Schnee', 'Zwei Schlitten, ein Feuer, eine Waage.', () => renderScene()) }, { text: 'Weiterziehen', action: () => winterNext() }] }),
  winter_ende: () => {
    const W = G.winter, won = !!W.won, m = metaLoad();
    if (!W.closed) {
      W.closed = true;
      if (won) { m.wins++; m.maxStufe = Math.max(m.maxStufe, W.stufe); }
      m.best = Math.max(m.best || 0, W.floor + (won ? 1 : 0));
      W.unlocks = metaUnlockNext(won ? 4 : 3); metaSave(); saveGame();
    }
    return { bg: won ? 'spiegelsee' : 'marsch', portrait: G.companions[0] || 'kaelen', kicker: won ? 'WINTERLAUF GEWONNEN' : 'WINTERLAUF VERLOREN', title: won ? 'Der Schildwächter fällt' : 'Der Winter war stärker',
      html: `<p>${won ? 'Hinter dem Brising liegt nur Schnee. Aber es ist euer Schnee.' : `Etappe ${W.floor + 1} von ${WINTER_FLOORS}. Der Nebel nimmt den Weg, nicht den Namen.`}</p>${statsHTML()}
        ${W.unlocks && W.unlocks.length ? `<p class="t" style="color:var(--gold);margin:.6em 0 .2em">Neu freigeschaltet</p><p>${W.unlocks.map(id => `<span class="effect">${unlockName(id)}</span>`).join(' ')}</p>` : '<p class="note">Alles ist freigeschaltet.</p>'}`,
      choices: [{ text: 'Neuer Winterlauf', red: true, action: () => { try { localStorage.removeItem(WINTER_KEY); } catch (e) {} openWinterMenu(); } },
        { text: 'Kartenchronik', action: () => openCardChronik() }, { text: 'Zum Titel', action: () => { try { localStorage.removeItem(WINTER_KEY); } catch (e) {} showTitle(); } }] };
  }
});
function winterBegin(k) {
  G.companions = ['astrid'].concat(k ? [k] : []);
  G.factions = ['vanen', 'funke'].concat(k === 'bror' ? ['jotunn'] : k === 'odr' ? ['nornen'] : []);
  G.relics.push('schildbuckel'); if (k === 'odr') G.relics.push('odrs_eule'); if (k === 'bror') G.relics.push('brors_kiesel');
  if (!k) { const r = randomRelic(['uncommon', 'rare']); if (r) gainRelic(r); }
  if (rnd() < 0.5) G.factions.push(pickOf(['loki', 'zwerge']));
  gainRelic('torvalds_speer');
  go('winter_karte');
}
function winterEnter(n) {
  G.winter.picked[G.winter.floor] = n.t;
  if (n.t === 'kampf' || n.t === 'elite' || n.t === 'boss') return winterFight(n);
  if (n.t === '?') { G.winter.ev = n.ev; return go('winter_ereignis'); }
  if (n.t === 'haendler') return go('winter_haendler');
  if (n.t === 'rast') return openRest({ heal: Math.round(maxHpEff() * 0.3), upgrade: true, onDone: () => winterNext() });
}

// Laufstatistik am Ende von Akt I
if (SCENES.akt1_ende) {
  const _akt1Ende = SCENES.akt1_ende;
  SCENES.akt1_ende = () => { const sc = _akt1Ende(); sc.html = (sc.html || '') + `<div class="panel" style="margin-top:.8em;padding:.6em"><p class="t" style="color:var(--gold);margin:0 0 .3em">Dein Lauf durch Akt I</p>${statsHTML()}</div>`; return sc; };
}

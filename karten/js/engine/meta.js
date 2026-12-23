// Meta-Fortschritt 2.0: Kartenchronik, Freischaltungen und Winterläufe (zufällige Läufe in derselben Welt).
// Gespeichert getrennt vom Spielstand, damit beide Modi nebeneinander leben.

const META_KEY = 'urdgrund_meta_v2', WINTER_KEY = 'urdgrund_winter_v2';
let META = null;
function metaLoad() {
  if (META) return META;
  try { META = JSON.parse(localStorage.getItem(META_KEY) || 'null'); } catch (e) { META = null; }
  META = Object.assign({ runs: 0, wins: 0, maxStufe: 0, unlocked: [], seen: {}, best: 0 }, META || {});
  META.unlocked = META.unlocked.map(id => ALTE_KARTEN[id] || id);
  Object.keys(META.seen).forEach(id => { if (ALTE_KARTEN[id]) META.seen[ALTE_KARTEN[id]] = META.seen[ALTE_KARTEN[id]] || META.seen[id]; });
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
  const ids = Object.keys(CARDS).filter(id => !CARDS[id].geschichte && !['ballast', 'token'].includes(CARDS[id].rarity));
  const seen = ids.filter(id => m.seen[id]).length;
  const groups = ['vanen', 'funke', 'jotunn', 'nornen', 'niflheim', 'loki', 'kueste', 'zwerge', 'reise'];
  window._cz = id => { if (m.seen[id]) zoomCard(id, 0, 0); else toast(`Noch nicht gefunden · ${RARITY_LABEL[CARDS[id].rarity] || ''}`); };
  overlay('ov-chronik', `Kartenchronik · ${seen} von ${ids.length} gefunden`, groups.map(f => {
    const list = ids.filter(id => CARDS[id].faction === f); if (!list.length) return '';
    return `<div class="chronik-head"><span class="t" style="color:var(--gold)">${FACTION_LABEL[f]}</span><span class="note">${list.filter(id => m.seen[id]).length}/${list.length}</span></div>
      <div class="chronik-grid">${list.map(id => `<button class="pick" onclick="window._cz('${id}')" title="${m.seen[id] ? 'Gefunden: ' + m.seen[id] : 'Noch nicht gefunden'}">${m.seen[id] ? cardHTML({ id, up: false }, 'sm') : cardHTML({ id, up: false }, 'sm').replace('class="uk ', 'class="uk unseen ')}</button>`).join('')}</div>`;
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
const WINTER_TYPES = { kampf: { icon: '⚔', label: 'Kampf' }, elite: { icon: '☠', label: 'Elite' }, '?': { icon: '?', label: 'Unbekannt' }, haendler: { icon: '⚖', label: 'Händler' }, rast: { icon: '♨', label: 'Rast' }, boss: { icon: '♛', label: 'Boss' } };
function openWinterMenu() {
  const m = metaLoad(), maxS = Math.min(WINTERSTUFEN.filter(s => s.aktiv).length, m.maxStufe + 1);
  window._ws = n => { closeOverlay('ov-winter'); startWinter(n); };
  overlay('ov-winter', 'Winterlauf', `<p>Ein Lauf durch denselben Winter, aber jedes Mal anders: zufällige Wege, Kämpfe und Funde. Kein Spielstand der Saga wird berührt.</p>
    ${winterVeraltet() ? '<p class="note">Dein alter Winterlauf passt nicht zur neuen Version. Ein neuer Lauf ersetzt ihn.</p>' : ''}
    <p class="note">Läufe: ${m.runs} · Siege: ${m.wins} · freigeschaltet: ${m.unlocked.length} von ${UNLOCK_ORDER.length}</p>
    <div class="relic-list">${[0].concat(WINTERSTUFEN.map(s => s.n)).map(n => {
      const s = WINTERSTUFEN.find(x => x.n === n), ok = n <= maxS && (!s || s.aktiv);
      return `<button class="relic-pick" ${ok ? '' : 'disabled'} onclick="window._ws(${n})"><b>${n ? 'Winterstufe ' + n : 'Ohne Stufe'}</b><span>${n ? s.text : 'Der Winter, wie er ist.'}</span><em>${!s || s.aktiv ? (ok ? 'spielbar' : 'erst nach einem Sieg auf Stufe ' + (n - 1)) : 'kommt in Runde 2'}</em></button>`; }).join('')}</div>`,
    [{ text: 'Kartenchronik', action: () => openCardChronik() }]);
}
function startWinter(stufe) {
  G = newGame('taktik');
  G.winter = { stufe, floor: 0, floors: winterGenerate(), picked: [], startDay: Date.now() };
  G.scene = 'winter_start'; G.tutOff = true; G.supplies = 0; G.removeCost = 5; G.caravanActive = false; G.factions = ['vanen', 'funke']; G.companions = [];
  G.hp = G.maxHp = START_LP; G.deck = START_DECK.map(id => ({ id, up: false })); delete G.kann; delete G.klein;   // der Winterlauf behält die alten Zahlen
  go('winter_start');
}
function winterNext() {
  G.winter.floor++; G.note = {}; saveGame();
  if (G.winter.floor >= WINTER_FLOORS) return go('winter_ende');
  go('winter_karte');
}
function winterFight(node) {
  const kind = node.t === 'boss' ? 'boss' : node.t === 'elite' ? 'elite' : 'normal', zwei = G.winter.floor >= AKT2_AB;
  startFight({ ...winterCfg(node, G.winter.floor), rewards: kind === 'boss' && zwei ? 'none' : kind,
    onWin: () => { G.supplies += WINTER_LOHN[kind];
      if (kind === 'boss' && zwei) { G.winter.won = true; return go('winter_ende'); }
      if (kind === 'boss') { G.auszehrung = 0; G.hp = maxHpEff(); toast('Hinter dem See: Akt II. Ihr rastet, bis die Wunden zu sind.'); }
      winterNext(); } });
}

// Ereignis zeigen: Daten in js/daten/winterlauf.js
function winterWahl(x) {
  if (!x.tun) return winterNext();
  const r = x.tun(); saveGame();
  if (r === 'up') return pickCard('Welche Karte verbesserst du?', c => !c.up && CARDS[c.id].up, i => { G.deck[i].up = true; kartenEreignis(G.deck[i].id, 'up', 'Winterlauf'); winterNext(); }, true);
  if (r === 'weg') return pickCard('Welche Karte schmilzt du ein?', () => true, i => { const c = G.deck.splice(i, 1)[0]; kartenEreignis(c.id, 'weg', 'Zwergenschmiede'); winterNext(); }, true);
  if (r === 'doppel') return pickCard('Welche Karte verdoppelst du?', c => CARDS[c.id].type !== 'Ballast', i => { const c = G.deck[i]; gainCard(c.id, c.up); winterNext(); }, true);
  openInfo(WINTER_EVENTS[G.winter.ev].title, `<p>${r}</p>`, 'Weiter', () => winterNext());
}

Object.assign(SCENES, {
  winter_start: () => { setTimeout(winterKlassenWahl, 30); return { bg: 'marsch', portrait: 'astrid', kicker: `WINTERLAUF${G.winter.stufe ? ' · STUFE ' + G.winter.stufe : ''}`, title: 'Wer geht durch den Winter?',
    html: '<p>Zwei Akte, zwei Wächter, ein Weg.</p>', choices: [{ text: 'Charakter wählen', red: true, action: () => winterKlassenWahl() }] }; },
  winter_gefaehrte: () => ({ bg: 'marsch', portrait: 'kaelen', kicker: 'WINTERLAUF · KARI', title: 'Wer geht mit dir?',
    html: '<p>Mit dem Gefährten kommen seine Karten und sein Volk.</p>',
    choices: [
      { text: 'Bror, der junge Riese', meta: 'Stein und Starre · Jotunn-Karten', red: true, action: () => winterBegin('bror') },
      { text: 'Odd, der Räder-Schmied', meta: 'Weben und Ziehen · Nornen-Karten', action: () => winterBegin('odr') }
    ] }),
  winter_relikt: () => { const W = G.winter; if (!W.startRelikte) { W.startRelikte = []; let n = 0; while (W.startRelikte.length < 3 && n++ < 60) { const r = randomRelic(['common', 'common', 'uncommon']); if (r && !W.startRelikte.includes(r)) W.startRelikte.push(r); } saveGame(); }
    return { bg: 'marsch', portrait: WINTER_KLASSEN[G.klasse].bild, kicker: `WINTERLAUF · ${KLASSEN[G.klasse].name.toUpperCase()}`, title: 'Eines nimmst du mit',
      html: '<p>Drei Dinge liegen auf dem Schlitten. Für eines ist Platz.</p>',
      choices: W.startRelikte.map((r, i) => ({ text: RELICS[r].name, meta: RELICS[r].text, red: i === 0, action: () => { gainRelic(r); go('winter_karte'); } })) }; },
  winter_karte: () => {
    const W = G.winter, opts = W.floors[W.floor];
    const zwei = W.floor >= AKT2_AB, ab = zwei ? AKT2_AB : 0, teil = W.floors.slice(ab, zwei ? WINTER_FLOORS : AKT2_AB);
    const strip = teil.map((fl, j) => [fl, j + ab]).map(([fl, i]) => `<span class="${i < W.floor ? 'done' : i === W.floor ? 'now' : ''} ${fl[0].t === 'boss' ? 'boss' : ''}">${i < W.floor ? (WINTER_TYPES[W.picked[i]] || {}).icon || '·' : i === W.floor ? '◆' : fl[0].t === 'boss' ? '♛' : i - ab + 1}</span>`).join('');
    return { bg: ['kluft', 'kluft', 'vindheimr', 'vindheimr', 'marsch', 'marsch', 'nebelkamm', 'nebelkamm', 'marsch', 'nida', 'spiegelsee', 'spiegelsee'][W.floor] || 'marsch', portrait: WINTER_KLASSEN[G.klasse || 'kari'].bild, kicker: `WINTERLAUF · AKT ${zwei ? 'II' : 'I'} · ETAPPE ${W.floor - ab + 1} VON ${teil.length}${W.stufe ? ' · STUFE ' + W.stufe : ''}`, title: 'Der Weg durch den Winter',
      html: `<div class="winter-strip">${strip}</div><p>LP ${G.hp}/${maxHpEff()} · Vorräte ${G.supplies} · Deck ${G.deck.length} · Relikte ${G.relics.length} · Tränke ${G.potions.length}/${POTION_SLOTS}</p>
        <p class="note boss-note">♛ Am Ende wartet: <strong>${teil[teil.length - 1][0].fight.t}</strong> – ${teil[teil.length - 1][0].fight.text || ''}.</p><p>Wohin führst du die kleine Schar?</p>`,
      choices: opts.map((n, i) => ({ text: `${WINTER_TYPES[n.t].icon} ${WINTER_TYPES[n.t].label}`, red: i === 0, meta: n.t === 'elite' ? `${n.fight.t} · Relikt, +${NARBE} Max-LP, ${WINTER_LOHN.elite} Vorräte` : n.t === 'kampf' ? `${n.fight.t} · Karte, ${WINTER_LOHN.normal} Vorräte` : n.t === 'haendler' ? 'Karten, Relikte, Essen, Karte abgeben' : n.t === 'rast' ? 'heilen oder verbessern' : n.t === 'boss' ? 'Schlusskampf' : 'ein Ereignis',
        action: () => winterEnter(n) })).concat([{ text: 'Deck ansehen', action: () => openDeck() }]) };
  },
  winter_ereignis: () => { const ev = WINTER_EVENTS[G.winter.ev]; return { bg: 'marsch', portrait: WINTER_KLASSEN[G.klasse || 'kari'].bild, kicker: '? · UNBEKANNT', title: ev.title, html: ev.html, choices: ev.c.map((x, i) => ({ text: x.text, meta: x.meta, red: i === 0, disabled: !!(x.ok && !x.ok()), action: () => winterWahl(x) })) }; },
  winter_haendler: () => ({ bg: 'hrafnvik', portrait: 'soren', kicker: '⚖ HÄNDLER', title: 'Ein Tauschplatz im Schnee', html: '<p>Zwei Schlitten, ein Feuer, eine Waage. Hier wird nicht gefeilscht, hier wird gewogen.</p>',
    choices: [{ text: 'Handeln', red: true, action: () => openShop('winter' + G.winter.floor, 'Händler im Schnee', 'Zwei Schlitten, ein Feuer, eine Waage.', () => winterNext()) }, { text: 'Weiterziehen', action: () => winterNext() }] }),
  winter_ende: () => {
    const W = G.winter, won = !!W.won, m = metaLoad();
    if (!W.closed) {
      W.closed = true;
      if (won) { m.wins++; m.maxStufe = Math.max(m.maxStufe, W.stufe); }
      m.best = Math.max(m.best || 0, W.floor + (won ? 1 : 0));
      W.unlocks = metaUnlockNext(won ? 4 : 3); metaSave(); saveGame();
    }
    return { bg: won ? 'spiegelsee' : 'marsch', portrait: WINTER_KLASSEN[G.klasse || 'kari'].bild, kicker: won ? 'WINTERLAUF GEWONNEN' : 'WINTERLAUF VERLOREN', title: won ? 'Der letzte Wächter fällt' : 'Der Winter war stärker',
      html: `<p>${won ? 'Dahinter liegt nur noch mehr Schnee. Aber es ist euer Schnee.' : `Akt ${W.floor >= AKT2_AB ? 'II' : 'I'}, Etappe ${W.floor % AKT2_AB + 1}. Der Nebel nimmt den Weg, nicht den Namen.`}</p>${statsHTML()}
        ${W.unlocks && W.unlocks.length ? `<p class="t" style="color:var(--gold);margin:.6em 0 .2em">Neu freigeschaltet</p><p>${W.unlocks.map(id => `<span class="effect">${unlockName(id)}</span>`).join(' ')}</p>` : '<p class="note">Alles ist freigeschaltet.</p>'}`,
      choices: [{ text: 'Neuer Winterlauf', red: true, action: () => { try { localStorage.removeItem(WINTER_KEY); } catch (e) {} openWinterMenu(); } },
        { text: 'Kartenchronik', action: () => openCardChronik() }, { text: 'Zum Titel', action: () => { try { localStorage.removeItem(WINTER_KEY); } catch (e) {} showTitle(); } }] };
  }
});
// Kurzvorstellung in der Charakterwahl
const WINTER_KLASSEN = {
  kari: { bild: 'kaelen', kurz: 'Speer & Hitze', text: 'Speer stecken lassen, Hitze reiten, für andere bluten.' },
  ylva: { bild: 'ylva', kurz: 'Bolzen & Frost', text: 'Viele kleine Bolzen oder ein großer Schuss. Verbrennt Karten, wird heiß.' },
  runa: { bild: 'runa', kurz: 'Fäden & Schere', text: 'Hängt Fäden auf und schneidet sie im rechten Moment. Skuld wächst, bis sie reißt.' },
  bror: { bild: 'bror', kurz: 'Berg & Lawine', text: 'Sitzt wie ein Berg oder bricht los wie eine Lawine. Geduld weckt Ymir.' }
};
function winterKlassenWahl() {
  if (!G || !G.winter || G.scene !== 'winter_start') return;
  overlay('ov-klasse', 'Wer geht durch den Winter?', `<div class="heldwahl klassenwahl">${Object.keys(KLASSEN).map(k => { const x = WINTER_KLASSEN[k];
    return `<button class="pick held-karte" onclick="winterKlasse('${k}')"><img src="assets/portraits/${x.bild}.jpg" alt=""><b>${KLASSEN[k].name}</b><i>${KLASSEN[k].hp} LP</i><span class="tat">${x.kurz}</span><span>${x.text}</span></button>`; }).join('')}</div>`,
    [{ text: 'Zurück zum Titel', action: () => { closeOverlay('ov-klasse'); try { localStorage.removeItem(WINTER_KEY); } catch (e) {} showTitle(); } }], true);
}
function winterKlasse(k) {
  closeOverlay('ov-klasse');
  const K = KLASSEN[k]; metaLoad(); META.runs++; metaSave(); G.klasse = k; G.hp = G.maxHp = K.hp; G.deck = K.start.map(id => ({ id, up: false }));
  if (G.winter.stufe >= 3) addBallast('zweifel', 'Winterstufe 3');
  if (k === 'kari') return go('winter_gefaehrte');
  G.companions = K.comps.slice(); G.factions = []; G.relics.push('schildbuckel');
  go('winter_relikt');
}
function winterBegin(k) {
  G.companions = ['astrid', k];
  G.factions = ['vanen', 'funke', k === 'bror' ? 'jotunn' : 'nornen'];
  G.relics.push('schildbuckel'); gainRelic('torvalds_speer');
  go('winter_relikt');
}
function winterEnter(n) {
  G.winter.picked[G.winter.floor] = n.t;
  if (n.t === 'kampf' || n.t === 'elite' || n.t === 'boss') return winterFight(n);
  if (n.t === '?') { G.winter.ev = n.ev; return go('winter_ereignis'); }
  if (n.t === 'haendler') return go('winter_haendler');
  if (n.t === 'rast') return openRest({ heal: Math.round(maxHpEff() * (G.relics.includes('fimbulherz') ? .15 : G.winter.stufe >= 3 ? .22 : .3)), upgrade: true, onDone: () => winterNext() });
}

// Laufstatistik am Ende von Akt I
if (SCENES.akt1_ende) {
  const _akt1Ende = SCENES.akt1_ende;
  SCENES.akt1_ende = () => { const sc = _akt1Ende(); sc.html = (sc.html || '') + `<div class="panel" style="margin-top:.8em;padding:.6em"><p class="t" style="color:var(--gold);margin:0 0 .3em">Dein Lauf durch Akt I</p>${statsHTML()}</div>`; return sc; };
}

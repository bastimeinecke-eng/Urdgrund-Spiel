// Einfaches Urdgrund (S-28, Entwickler 23.12.2026): „Klasse statt Masse, Komplexität jeden Akt leicht steigern.“ Plan: docs/design/vereinfachen.md
// Gilt für die Geschichte (einfach() in kampf-logik.js). Der Winterlauf behält die alten Karten und Zahlen.
// Alles liegt als zweite Schicht über CARDS und ENEMIES: gleiche IDs, damit Bilder, Texte und Spielstände bleiben.

const KLEIN_LP = 20;
// Zahl für die Geschichte: ein Drittel, mindestens 1. Im Winterlauf unverändert.
const klein = n => einfach() ? (n === 0 ? 0 : Math.sign(n) * Math.max(1, Math.round(Math.abs(n) / 3))) : n;

const KLEIN_START = ['speerhieb', 'speerhieb', 'speerhieb', 'speerhieb', 'speerhieb', 'schildwall', 'schildwall', 'schildwall', 'schildwall', 'schildwall'];   // der Funke kommt erst im ersten echten Kampf dazu (funkeErwacht)

// ---------- Welche Karten es gibt: je Akt ein kleiner Satz ----------
const POOL_AKT1 = {
  basis: ['doppelstoss', 'fjordklinge', 'eschenwall', 'schildmutter', 'sippentreue'],
  speer: ['speerwurf', 'nachsetzen', 'blosse_haende', 'bohren', 'durchbohren', 'letzter_stoss'],
  hitze: ['funkenmesser', 'glutstoss', 'funkenschild', 'daempfen', 'herzofen', 'entfesseln', 'weltenbrand'],
  stein: ['basaltwache', 'felswurf', 'steinfaust', 'steinhaut', 'basaltbeben'],
  saga: ['offene_wunde', 'glutkern', 'ahnengeduld', 'gluehender_speer', 'glutbasalt', 'steinspitze', 'uhrwerk']
};
// Akt II legt leicht drauf: Frost, Schwäche, Verwundbar, Vorschau und die Karten der Küste
const POOL_AKT2 = { alle: ['frostbasalt', 'aschewind', 'riesenschritt', 'schmiedeglut', 'speerbruder', 'saatfeuer', 'lawine', 'eulenblick', 'webtakt', 'fadenschnitt'],
  kueste: ['netzwurf', 'robbenspeer', 'kieloben', 'brandung', 'sturmflut'] };
// Akt III: die großen Regelbrecher
const POOL_AKT3 = ['kein_zurueck', 'torvalds_schule', 'brennendes_herz', 'ymirs_knochen', 'eiserne_ruhe', 'schicksalsfaden', 'scherenschnitt'];
function einfachPool() {
  const p = POOL_AKT1.basis.concat(...['speer', 'hitze', 'stein', 'saga'].filter(kann).map(k => POOL_AKT1[k]));
  if (G.flags.akt2 || (G.station || 0) >= 5) p.push(...POOL_AKT2.alle, ...((G.station || 0) >= 9 || G.companions.includes('freja') ? POOL_AKT2.kueste : []));
  if (String(G.scene || '').startsWith('a3') || G.flags.akt3) p.push(...POOL_AKT3);
  // Seltene, starke Karten erst, wenn die Ideen sitzen (ab den Sagas)
  return p.filter(id => CARDS[id] && (CARDS[id].rarity !== 'rare' || kann('saga')));
}

// ---------- Lernweg: je Etappe eine Idee. Vorher taucht sie nirgends auf ----------
// Etappe 1 hat nichts Neues: erst Angriff, Block und Funke sicher beherrschen (Entwickler, 23.12.2026: „bin am Anfang, aber hab jetzt schon ein komplexes Deck“)
// Freigeschaltet wird in der Szene, zu der die Idee gehört: Speer = Torvalds Speer (marsch1), Stein = Bror (kluft_arrival), Hitze und Sagas bis zu den Texten aus E-34 beim Aufbruch.
const LERNWEG = {
  1: { k: 'speer', wer: 'astrid', titel: 'Speer · Torvalds Erbe', kurz: 'Speer', name: 'Speer-Karten', karten: ['torvalds_wurf', 'herausreissen'],
    text: ['<b>1. Wirf.</b> Der Speer bleibt im Gegner stecken.', '<b>2. Schlag nach.</b> Solange er steckt, machen alle deine Angriffe auf diesen Gegner <b>2 Schaden mehr</b>.', '<b>3. Reiß ihn heraus.</b> Je länger er steckte, desto härter der Treffer.'] },
  3: { k: 'hitze', wer: 'halfdan', titel: 'Hitze · Der Keim in dir', kurz: 'Hitze', name: 'Hitze-Karten', karten: ['glutstoss', 'waermeblase'],
    text: ['Funke-Karten machen dich heiß. Ab <b>Hitze 3</b> glühst du, und viele von ihnen werden stärker.', 'Endet dein Zug bei <b>5 oder mehr</b>, verbrennst du dich. Die Wärmeblase kühlt dich ab.'],
    frei: '<b>Jon:</b> „Du musst es nicht benutzen, Junge. Es reicht, wenn du weißt, dass es da ist.“' },
  2: { k: 'stein', wer: 'bror', titel: 'Stein · Brors Geduld', kurz: 'Stein', name: 'Stein-Karten', karten: ['basaltwache', 'felswurf'],
    text: ['Normaler Block ist im nächsten Zug weg. <b>Fester Block</b> bleibt liegen, bis ihn jemand wegschlägt. Mehr als <b>12</b> kannst du nicht tragen.'],
    frei: '<b>Bror:</b> „Du musst nicht alles können. Ich kann nur stehen bleiben, und damit bin ich sechzig geworden. Bleib bei dem, was zu dir passt.“' },
  4: { k: 'saga', wer: 'astrid', titel: 'Sagas · Was man sich am Feuer erzählt', kurz: 'Sagas', name: 'Sagas', karten: [],
    text: ['Eine <b>Saga</b> spielst du einmal, und sie wirkt bis zum Ende des Kampfes.', 'Ab jetzt findest du auch Karten, die Speer, Hitze und Stein <b>verbinden</b>.'] }
};
const kann = k => !einfach() || !G.kann || !!G.kann[k];
// Neue Karten ersetzen einfache derselben Sorte: Das Deck wird besser statt dicker
function ersetze(ids) { ids.forEach(id => { const alt = CARDS[id].type === 'Block' ? 'schildwall' : 'speerhieb', k = G.deck.findIndex(c => c.id === alt && !c.up); if (k >= 0) G.deck.splice(k, 1); if (typeof gainCard === 'function') gainCard(id, false, { still: true }); else G.deck.push({ id, up: false }); }); }
// Neuer Build. danach = was nach dem Fenster kommt (z. B. der kleine Übungskampf).
// Ab dem zweiten Build wählt man: die neuen Karten nehmen oder beim bisherigen bleiben und dort eine Karte verbessern (Entwickler, 23.12.2026: „Es macht keinen Sinn, alles zu machen“).
// G.lernOffen hält fest, dass das Fenster noch wartet: Nach Neuladen oder Szenenwechsel erscheint es wieder (renderScene), die Karten gehen nie verloren.
function lernen(i) {
  const L = LERNWEG[i]; if (!einfach() || !L || !G.kann || G.kann[L.k] || G.lernOffen) return false;
  G.lernOffen = i; if (typeof overlay === 'function') { saveGame(); lernZeigen(); } else lernFertig(true);
  return true;
}
function lernFertig(nehmen) {
  const i = G.lernOffen, L = LERNWEG[i]; delete G.lernOffen; G.kann[L.k] = true;
  if (nehmen) { ersetze(L.karten); if (L.k !== 'saga') { G.fokus = L.k; G.uebung = L.k; } }
}
// ---------- Vorführung: Auf Wunsch zeigt ein Gefährte die neue Idee auf der Kampfbühne, man klickt sich durch. Kein echter Kampf, nichts zu gewinnen oder zu verlieren (Entwickler, 23.12.2026) ----------
// Je Schritt: sagt = Text vorher · hand = was auf der Hand liegt · tu = was beim Weiterklicken passiert. [Story] Arbeitstexte, die endgültigen kommen mit E-43
const VORFUEHRUNG = {
  speer: [
    { hand: ['torvalds_wurf'], sagt: () => 'Schau zu. Erst wird geworfen.', tu: () => playCard(0, 0) },
    { hand: ['speerhieb'], sagt: () => 'Er steckt. Sieh auf deinen Speerhieb: Aus 3 Schaden sind <b>5</b> geworden.', tu: () => playCard(0, 0) },
    { hand: [], sagt: () => 'Solange der Speer steckt, tut jeder Schlag 2 mehr weh. Und wenn du ihn stecken lässt, wird es noch besser.', knopf: 'Zwei Züge warten', tu: () => { C.speer.zuege += 2; C.turn += 2; } },
    { hand: ['herausreissen'], sagt: () => 'Zwei Züge steckt er jetzt. Nun reiß ihn heraus.', tu: () => { const v = C.enemies[0].hp; playCard(0, 0); C.demoZahl = v - C.enemies[0].hp; } },
    { hand: [], sagt: () => `<b>${C.demoZahl} Schaden</b> auf einmal, und dazu ${C.block} Block. Je länger du wartest, desto mehr.`, knopf: 'Verstanden' }],
  stein: [
    { hand: ['schildwall', 'basaltwache'], sagt: () => 'Zwei Arten, dich zu schützen. Erst dein Schildwall.', tu: () => playCard(0, 0) },
    { hand: ['basaltwache'], sagt: () => `${C.block} Block. Jetzt mein Stein.`, tu: () => playCard(0, 0) },
    { hand: [], sagt: () => `Dazu ${C.stoneBlock} fester Block. Und jetzt warten wir einen Zug.`, knopf: 'Nächster Zug', tu: () => { C.block = 0; C.turn++; } },
    { hand: [], sagt: () => `Dein Schildwall ist weg. Mein Stein liegt noch da: <b>${C.stoneBlock}</b>. Er bleibt, bis ihn jemand wegschlägt.`, knopf: 'Verstanden' }],
  hitze: [
    { hand: ['glutstoss'], sagt: () => 'Ein Glutstoß. Noch bist du kalt.', tu: () => { const v = C.enemies[0].hp; playCard(0, 0); C.demoZahl = v - C.enemies[0].hp; C.heat = Math.max(C.heat, 3); } },
    { hand: ['glutstoss'], sagt: () => `${C.demoZahl} Schaden. Jetzt brennen drei Flammen, du <b>glühst</b>. Derselbe Stoß noch einmal.`, tu: () => { const v = C.enemies[0].hp; playCard(0, 0); C.demoZahl = v - C.enemies[0].hp; C.heat = Math.max(C.heat, 5); } },
    { hand: ['waermeblase'], sagt: () => `<b>${C.demoZahl} Schaden.</b> Aber jetzt sind es fünf Flammen. Endet dein Zug so, verbrennst du dich. Kühl dich ab.`, tu: () => { playCard(0, 0); } },
    { hand: [], sagt: () => `Wieder ${C.heat}. Heiß genug, um stark zu sein, und kühl genug, um zu leben.`, knopf: 'Verstanden' }]
};
const LEHRER = { astrid: 'Astrid', bror: 'Bror', halfdan: 'Jon' };
function vorfuehren(k, wer, fertig) {
  const alles = JSON.stringify(G), S = VORFUEHRUNG[k], name = LEHRER[wer] || ''; let n = 0, laeuft = false;
  G.relics = []; FIGHT = {}; delete G.uebung;
  combatStart({ title: 'Vorführung', enemies: ['frostwolf'], isTraining: true, hpBonus: 6 }); C.draw = []; C.discard = []; C.block = 0; C.stoneBlock = 0; C.res = {};
  const ende = () => { stopAuto(); C = null; FIGHT = null; G = JSON.parse(alles); stage().classList.remove('vorfuehrung'); const d = document.getElementById('demo'); if (d) d.remove(); fertig(); };
  const zeig = () => {
    const x = S[n]; C.hand = x.hand.map(id => ({ id, up: false })); C.energy = 9; SEL = null; renderCombat(); stage().classList.add('vorfuehrung');
    const d = document.createElement('div'); d.id = 'demo';
    d.innerHTML = `<div class="demo-text"><em class="pin-gesicht"><img src="assets/portraits/${wer}.jpg" alt=""></em><p><b>${name}</b>„${x.sagt()}“</p></div><div class="demo-fuss"><button class="btn demo-aus">Überspringen</button><button class="btn red demo-weiter">${x.knopf || 'Weiter'} ›</button></div>`;
    d.querySelector('.demo-aus').onclick = e => { e.stopPropagation(); if (!laeuft) ende(); };
    d.onclick = () => { if (laeuft) return; if (n >= S.length - 1) return ende(); laeuft = true; x.tu(); C.over = false; renderCombat(); stage().classList.add('vorfuehrung'); n++; setTimeout(() => { laeuft = false; if (C) zeig(); }, fxAn() ? 1100 : 60); };
    stage().appendChild(d);
  };
  zeig();
}
function lernZeigen() {
  const i = G.lernOffen, L = LERNWEG[i]; if (!L || document.getElementById('ov-lern') || document.getElementById('demo')) return;
  const danach = () => saveGame();
  const alt = G.fokus && L.k !== 'saga' ? Object.values(LERNWEG).find(x => x.k === G.fokus) : null, wer = L.wer === 'odr' && !G.companions.includes('odr') ? 'astrid' : L.wer;
  const nimm = () => { closeOverlay('ov-lern'); lernFertig(true); danach(); };
  const knoepfe = alt ? [{ text: `${alt.kurz} stärken: eine Karte schleifen`, cls: 'weg', action: () => { closeOverlay('ov-lern'); lernFertig(false); schleifstein(danach); } }, { text: `${L.kurz} beginnen: zwei neue Karten`, cls: 'weg', action: nimm }]
    : [{ text: 'Verstanden', red: true, action: nimm }];
  // Üben ist ein Angebot, kein Zwang (Entwickler, 23.12.2026). Danach steht dasselbe Fenster wieder da.
  if (VORFUEHRUNG[L.k]) knoepfe.unshift({ text: `${G.flags['demo_' + L.k] ? 'Noch einmal mit' : 'Mit'} ${LEHRER[L.wer]} üben`, cls: 'ueben', action: () => { closeOverlay('ov-lern'); vorfuehren(L.k, L.wer, () => { G.flags['demo_' + L.k] = true; saveGame(); renderScene(); }); } });
  overlay('ov-lern', L.titel, `<div class="lern"><img class="lern-wer" src="assets/portraits/${wer}.jpg" alt="">${L.karten.length ? `<div class="lern-karten">${L.karten.map(id => cardHTML({ id, up: false }, 'lg')).join('')}</div>` : ''}<div class="lern-text">${L.text.map(x => `<p>${x}</p>`).join('')}
    ${alt ? `<p class="lern-frei">${L.frei || '<b>Du musst nicht alles können.</b>'}</p>` : `<p class="lern-frei"><b>Freigeschaltet:</b> ${L.name} gibt es ab jetzt nach Kämpfen und beim Händler.</p>`}</div></div>`, knoepfe, true);
}
// Der Funke bricht zum ersten Mal im Kampf hervor: Zug 2 am Südtor. Er liegt gratis auf der Hand und bleibt danach zweimal im Deck.
function funkeErwacht() {
  G.flags.funke_erwacht = true; ersetze(['urdfunke']); ersetze(['urdfunke']);
  const st = [C.draw, C.discard, C.hand], weg = id => { for (const s of st) { const k = s.findIndex(c => c.id === id); if (k >= 0) return s.splice(k, 1)[0]; } };
  weg('speerhieb'); weg('speerhieb'); C.discard.push({ id: 'urdfunke', up: false }); C.hand.push({ id: 'urdfunke', up: false, frei: true });
  KAMPF_HOOKS.fx({ type: 'funke' });
}
// Im ersten Kampf nach einem neuen Build liegen seine Karten auf der Hand, und eine Zeile oben führt durch den ersten Einsatz.
function uebungSetup() {
  const L = Object.values(LERNWEG).find(x => x.k === G.uebung); delete G.uebung; if (!L) return;
  L.karten.forEach(id => { if (C.hand.some(c => c.id === id)) return; const k = C.draw.findIndex(c => c.id === id); if (k < 0) return; const raus = C.hand.findIndex(c => ['speerhieb', 'schildwall'].includes(c.id)); if (raus >= 0) C.draw.unshift(C.hand.splice(raus, 1)[0]); C.hand.push(C.draw.splice(C.draw.findIndex(c => c.id === id), 1)[0]); });
  C.uebung = L.k;
}
function uebungZeile() {
  if (C.funkeNeu && C.hand.some(c => c.id === 'urdfunke' && c.frei)) return ['Torvald', '„Auf den, der sich versteckt!“ Der Funke kostet in diesem Zug nichts und geht durch jeden Block.'];
  const hat = id => C.hand.some(c => c.id === id);
  if (C.uebung === 'speer') return C.speer ? ['Astrid', C.speer.zuege < 2 ? '„Er steckt! Jeder Schlag tut jetzt 2 mehr weh. Lass ihn noch einen Zug drin.“' : hat('herausreissen') ? '„Jetzt. Reiß ihn heraus!“' : '„Noch nicht ziehen. Er wird mit jedem Zug schlimmer.“'] : hat('torvalds_wurf') && !C.stats.gerissen ? ['Astrid', '„Erst werfen. Dann schlag nach, solange er steckt.“'] : null;
  if (C.uebung === 'stein' && C.turn <= 3) return C.stoneBlock ? ['Fester Block', `${C.stoneBlock} liegen und verfallen nicht. Bau in ruhigen Zügen weiter.`] : ['Stein', 'Spiel die Basalt-Wache. Ihr Block bleibt auch im nächsten Zug liegen.'];
  if (C.uebung === 'hitze' && C.turn <= 4) return C.heat >= 5 ? ['Zu heiß', 'Kühl dich ab, sonst verbrennst du dich am Zugende.'] : C.heat >= 3 ? ['Du glühst', 'Jetzt trifft Glutstoß mehr als doppelt so hart.'] : ['Hitze', 'Spiel Funke-Karten, bis drei Flammen brennen.'];
  return null;
}

// ---------- Karten mit eigenen, kleinen Werten. Felder überschreiben CARDS, null löscht ----------
const EK = {
  speerhieb: { dmg: 3, up: { dmg: 5 } },
  schildwall: { block: 3, up: { block: 5 } },
  urdfunke: { cost: 2, durchBlock: true, dmg: 7, vuln: null, heat: 2, hotDmg: 4, up: { dmg: 10 }, text: c => `${c.dmg} Schaden, ignoriert Block.${c.heat ? ` Glühend: +${c.hotDmg}. Hitze +${c.heat}.` : ''}` },
  waermeblase: { block: 4, heal: 1, heat: -1, up: { block: 5, heal: 2 } },
  torvalds_wurf: { dmg: 3, up: { dmg: 5 }, text: c => `${c.dmg} Schaden. Der Speer bleibt stecken.` },
  herausreissen: { dmg: 2, reiss: 3, up: { dmg: 3, reiss: 5 }, text: c => `${c.dmg} Schaden. Steckt der Speer: +${c.reiss}${reissJetzt(c)}, 3 Block.` },
  // Gefährten
  gef_astrid: { block: 5, up: { block: 7 } }, gef_bror: { dmg: 5, stone: 5, up: { dmg: 7, stone: 7 } }, gef_runa: { block: 4, up: { block: 6 } }, gef_freja: { dmg: 4, up: { dmg: 6 } },
  // Grundlagen
  doppelstoss: { dmg: 2, hits: 2, up: { dmg: 3 } },
  fjordklinge: { dmg: 3, up: { dmg: 4 } },
  eschenwall: { block: 4, up: { block: 6 } },
  schildmutter: { block: 8, up: { block: 11 } },
  sippentreue: { mut: null, steckMut: null, exhaust: null, draw: 2, up: { draw: 3 }, text: c => `Ziehe ${c.draw}.` },
  // Speer
  speerwurf: { dmg: 6, vuln: null, up: { dmg: 8 }, text: c => `${c.dmg} Schaden. Werfen.` },
  nachsetzen: { dmg: 5, up: { dmg: 7 } },
  blosse_haende: { block: 4, steckBlock: 4, up: { block: 6, steckBlock: 6 } },
  durchbohren: { dmg: 7, up: { dmg: 10 } },
  letzter_stoss: { dmg: 4, reiss: 5, jeZug: 3, up: { dmg: 6, jeZug: 4 } },
  offene_wunde: { amount: 4, up: { amount: 5 } },
  // Hitze
  funkenmesser: { dmg: 3, up: { dmg: 4 } },
  glutstoss: { dmg: 4, hotDmg: 5, hotDraw: null, up: { dmg: 6 }, text: c => `${c.dmg} Schaden. Glühend: +${c.hotDmg}. Hitze +${c.heat}.` },
  funkenschild: { block: 4, hotBlock: 4, up: { block: 5, hotBlock: 6 } },
  daempfen: { block: 2, up: { block: 4 } },
  herzofen: { mult: 3, up: { cost: 0 } },
  entfesseln: { mult: 5, up: { mult: 6 } },
  weltenbrand: { dmg: 5, heatMult: 2, up: { dmg: 8 } },
  // Stein (ohne Starre)
  basaltwache: { stone: 4, up: { stone: 6 }, text: c => `${c.stone} festen Block.` },
  felswurf: { dmg: 3, stone: 2, felsDmg: null, up: { dmg: 4, stone: 3 }, text: c => `${c.dmg} Schaden. ${c.stone} festen Block.` },
  steinfaust: { dmg: 5, up: { dmg: 7 } },
  steinhaut: { stone: 9, up: { stone: 12 }, text: c => `${c.stone} festen Block.` },
  basaltbeben: { cost: 1, up: { retain: true }, text: c => `Schaden = dein Block + fester Block. Danach halbiert sich dein fester Block.${c.retain ? ' Behalten.' : ''}` },
  ahnengeduld: { amount: 3, up: { amount: 4 } },
  // Verbinden
  gluehender_speer: { dmg: 3, hotDmg: 3, up: { dmg: 4, hotDmg: 4 } },
  glutbasalt: { base: 2, mult: 1, up: { base: 4 }, text: c => `Fester Block = ${c.base} + Hitze. Hitze −1.` },
  steinspitze: { stone: 2, steckStone: 2, up: { stone: 3, steckStone: 3 }, text: c => `${c.stone} festen Block. Steckt der Speer: +${c.steckStone}.` },
  // Aus der Geschichte
  saatlied: { type: 'Fertigkeit', power: null, exhaust: true, heal: 3, up: { heal: 5 }, text: c => `Heile ${c.heal} LP. Einmalig.` },
  grauhuf: { draw: 2, block: 1 },
  schlupfloch: { seidr: null, text: c => `${c.dmg} Schaden, ${c.block} Block.` },   // Der Preis kommt in der Geschichte (Loki fordert ihn am Nebel-Kamm), nicht als Fluch im Deck
  // Akt II und III: Texte mit festen Zahlen
  saatfeuer: { text: () => 'Immer wenn deine Hitze sinkt: 2 Block.' },
  lawine: { text: c => `Jetzt ${c.stone} festen Block. Immer wenn du festen Block erhältst: 2 Schaden an ${c.lawineZiel ? 'den schwächsten' : 'zufälligen'} Gegner.` },
  brennendes_herz: { text: c => `Hitze +${c.heat}. Überhitzung kostet dich nichts: 5 Schaden an alle, Hitze fällt auf 2.` },
  ymirs_knochen: { text: c => `${c.base} festen Block, dann verdopple deinen festen Block. Einmalig.` },
  speerbruder: { text: c => `Immer wenn du den Speer herausreißt: Stärke +1${c.brBlock ? ` und ${c.brBlock} Block` : ''}.`, amount: 1 },
  grabstein: { text: c => `${c.stone} festen Block. Behalten.` },
  glutriss: { text: c => `${c.dmg} Schaden. Herausreißen: +${c.reiss}${reissJetzt(c)}, 3 Block. Glühend: +${c.hotDmg}. Hitze +${c.heat}.` },
  sturmtoechter_gesang: { text: () => 'Zu Beginn jedes Zuges: 1 Block für jeden Gefährten an deiner Seite.' },
  frostfinger: { endInHand: 1, text: () => 'Nicht spielbar. Am Zugende auf der Hand: 1 Schaden.' },
  hintere_wagen: { endInHand: 1, text: () => 'Nicht spielbar. Am Zugende auf der Hand: 1 Schaden.' }
};
const KLEIN_FELDER = ['dmg', 'block', 'stone', 'hotDmg', 'hotBlock', 'reiss', 'jeZug', 'steckBlock', 'steckStone', 'felsDmg', 'felsStone', 'base', 'hit', 'bonus', 'oath', 'heal', 'mult', 'heatMult', 'brBlock', 'endInHand'];
const KLEIN_MACHT = ['offene_wunde', 'ahnen', 'schicksalsfaden'];   // Sagas, deren amount Schaden oder Block ist
const EK_FERTIG = {};
// Fertige kleine Fassung einer Karte. Ohne Eintrag in EK rechnet sie jede Zahl auf ein Drittel um.
function kleineKarte(id) {
  if (EK_FERTIG[id]) return EK_FERTIG[id];
  const b = CARDS[id], eigen = EK[id] || {}, dritt = (o, voll) => { const r = Object.assign({}, o); KLEIN_FELDER.forEach(f => { if (typeof r[f] === 'number' && r[f] > 0 && !(f === 'mult' && r.mult < 1)) r[f] = Math.max(1, Math.round(r[f] / 3)); });
    if (typeof r.amount === 'number' && KLEIN_MACHT.includes(b.power)) r.amount = Math.max(1, Math.round(r.amount / 3)); if (typeof r.frost === 'number') r.frost = Math.max(1, Math.round(r.frost * .55)); return r; };
  const r = dritt(b); if (b.up) { r.up = dritt(b.up);
    // Eine Verbesserung, die beim Runden verschwindet, gibt trotzdem 1 mehr
    Object.keys(r.up).forEach(f => { if (KLEIN_FELDER.concat('frost', 'amount').includes(f) && typeof b.up[f] === 'number' && b.up[f] > (b[f] || 0) && r.up[f] <= (r[f] || 0)) r.up[f] = (r[f] || 0) + 1; }); }
  Object.assign(r, eigen); Object.keys(r).forEach(k => { if (r[k] === null && k !== 'cost') delete r[k]; });
  if (!eigen.text && b.text) { const alt = b.text; r.text = c => alt(c).replace(/,? Starre \+\d(?=[.,])/g, '').replace(/ \.(?= |$)/g, '').trim(); }   // Starre gibt es in der Geschichte nicht mehr
  return EK_FERTIG[id] = r;
}
const HITZE_FELDER = ['heat', 'hotDmg', 'hotBlock', 'hotDraw', 'hotEnergy', 'hotMult'];

// ---------- Gegner ----------
// In Akt I hat jeder Gegner höchstens eine Besonderheit, keine Statuseffekte. Ab Akt II kommen sie dazu.
const EG_MUSTER = {
  fackel: [{ t: 'blk', v: 5, n: 'Schlacken-Deckung' }, { t: 'atk', v: 4, n: 'Kessel-Brand' }],
  torvald: [{ t: 'atk', v: 3, n: 'Speer-Stoß' }, { t: 'blk', v: 2, n: 'Parieren' }, { t: 'atk', v: 4, n: 'Feger' }]
};
const EG_LP = { torvald: 13, pluenderer: 17, fackel: 13 };
// Aufschlag für Elites und Bosse, gemessen mit tests/akt1_balance.js
// Mit jeder Station werden normale Gegner etwas härter, weil das Deck besser wird
const KLEIN_WEG = { hp: [1, 1, 1.1, 1.2, 1.25], dmg: [1, 1.05, 1.15, 1.25, 1.3] };
const KLEIN_PRUEFUNG = { elite: { hp: 1.25, dmg: 1.3 }, boss1: { hp: 1.8, dmg: 1.55 }, elite2: { hp: 1, dmg: .8 }, boss2: { hp: .95, dmg: .8 } };
const EG_FERTIG = {};
function kleinerGegner(key) {
  const akt1 = (G.station || 0) < 5 && !G.flags.akt2, k = key + (akt1 ? '1' : '2') + (kann('hitze') ? 'h' : '');
  if (EG_FERTIG[k]) return EG_FERTIG[k];
  const t = ENEMIES[key], ganz = ['aim', 'heal', 'curse'];
  const zug = p => { const r = Object.assign({}, p);
    if (!ganz.includes(p.t)) r.v = p.v ? Math.max(1, Math.round(p.v * (['blk', 'buff'].includes(p.t) ? 1 : BALANCE.dmg) / 3)) : 0;
    if (p.blk) r.blk = Math.max(1, Math.round(p.blk / 3)); if (p.fr) r.fr = 1;
    if (akt1) ['w', 'vu', 'fr', 'fa', 'rd'].forEach(f => delete r[f]);
    if (r.t === 'ember' && !kann('hitze')) { r.t = 'atk'; r.n = r.n.replace(/ \(.*\)/, ''); }
    return r; };
  const r = Object.assign({}, t, { hp: EG_LP[key] || Math.round(t.hp * BALANCE.hp / 3), startBlock: t.startBlock ? Math.round(t.startBlock / 3) : 0, pattern: akt1 && EG_MUSTER[key] || t.pattern.map(zug) });
  if (t.phase2) r.phase2 = Object.assign({}, t.phase2, { mut: t.phase2.mut ? 1 : 0, pattern: t.phase2.pattern.map(zug) });
  if (akt1 && t.trait !== 'wut') { delete r.trait; delete r.traitText; }
  if (r.traitText) r.traitText = kleinerText(r.traitText);
  return EG_FERTIG[k] = r;
}
const kleinerText = s => s.replace('Stärke +3', 'Stärke +2').replace('3 weniger Schaden', '1 weniger Schaden').replace('höchstens 45 LP', 'höchstens 15 LP');

// ---------- Relikte: 12 in Akt I, je ein Satz ----------
const AKT1_RELIKTE = ['torvalds_speer', 'schildbuckel', 'odrs_eule', 'robbenfett', 'treibholz', 'eschenzweig', 'flintstein', 'baerenzahn', 'wolfspelz', 'nornenwaage', 'kupferplatte', 'mimirs_auge'];
const RELIKT_IDEE = { flintstein: 'hitze', baerenzahn: 'stein', nornenwaage: 'speer', eschenzweig: 'saga' };
const ER_TEXT = {
  torvalds_speer: 'Dein erster Angriff in jedem Kampf macht +2 Schaden.', schildbuckel: 'Astrids Karte ist zu Beginn jedes Kampfes auf deiner Hand.', odrs_eule: 'Im ersten Zug jedes Kampfes ziehst du 1 Karte mehr.',
  robbenfett: 'Nach jedem Sieg heilst du 2 LP.', treibholz: 'Jeder Kampf beginnt mit 3 Block.', eschenzweig: 'Alle deine Angriffe machen +1 Schaden.', flintstein: 'Jeder Kampf beginnt mit Hitze 2.',
  baerenzahn: 'Jeder Kampf beginnt mit 2 festem Block.', wolfspelz: 'Tötest du einen Gegner: 2 Block und ziehe 1.', nornenwaage: 'Immer wenn du den Speer herausreißt: 2 Block.', kupferplatte: 'Hast du am Zugende keinen Block: 2 Block.',
  hundepfeife: 'Einmal pro Kampf setzt das erste Tier unter den Gegnern aus.',
  mimirs_auge: 'Im ersten Zug jedes Kampfes ziehst du 2 Karten mehr.', gerstenkorn: 'Zu Beginn jedes Kampfes heilst du 1 LP.', trockenfisch: 'Beim Finden: +2 Max-LP.',
  kesselring: 'Überhitzung kostet dich immer nur 2 LP.', hrimnirs_talisman: 'Fällst du im Kampf unter die Hälfte deiner LP: Stärke +1 (einmal pro Kampf).', frostsplitter: 'Gibst du einem Gegner Verwundbar, erhält er auch 1 Frost.',
  brors_kiesel: 'Jeder Kampf beginnt mit 2 festem Block.', idunns_kern: 'Jedes Mal, wenn du eine Saga spielst: heile 1 LP.', surts_glut: 'Du bist schon ab Hitze 2 glühend.',
  hammerstiel: 'Angriffe, auf denen Kosten 2 oder mehr steht, machen +2 Schaden.', ymirs_zahn: 'Jeder Kampf beginnt mit 5 festem Block und Stärke 1.'
};
const reliktText = id => einfach() && ER_TEXT[id] || RELICS[id].text;

// ---------- Karawane: eine Währung. Ein Tag kostet einen Vorrat, also steht überall nur noch der Vorrat (Entwickler, 23.12.2026) ----------
const vorrat = n => `${n} ${Math.abs(n) === 1 ? 'Vorrat' : 'Vorräte'}`;
// Eigene Zeichen für die drei Zahlen der Geschichte (Entwickler, 23.12.2026): Brot = Vorräte, Köpfe = Menschen, Herz = LP
const ZEICHEN = {
  vorrat: ['Vorräte', '<path d="M2 14.5C2 9 6.5 5.5 12 5.5s10 3.5 10 9c0 2.6-1.4 4-3.6 4H5.6C3.4 18.5 2 17.1 2 14.5z"/><path class="loch" d="M7.2 9.2l1.8 4.4M11.2 8l1.8 4.6M15.2 8.8l1.6 4"/>'],
  mensch: ['Menschen', '<circle cx="6.4" cy="8.6" r="2.7"/><path d="M1.4 19.8c0-4.2 2-7 5-7s5 2.8 5 7z"/><circle cx="17.6" cy="8.6" r="2.7"/><path d="M12.6 19.8c0-4.2 2-7 5-7s5 2.8 5 7z"/><circle class="rand" cx="12" cy="6.6" r="3.4"/><path class="rand" d="M5.8 21.5c0-5.4 2.5-9.4 6.2-9.4s6.2 4 6.2 9.4z"/>'],
  lp: ['LP', '<path d="M12 21.2C5.4 16.4 2 12.8 2 8.6 2 5.4 4.4 3.2 7.2 3.2c2 0 3.8 1.1 4.8 2.9 1-1.8 2.8-2.9 4.8-2.9 2.8 0 5.2 2.2 5.2 5.4 0 4.2-3.4 7.8-10 12.6z"/>']
};
const zeichen = k => `<svg class="zeichen z-${k}" viewBox="0 0 24 24" role="img" aria-label="${ZEICHEN[k][0]}">${ZEICHEN[k][1]}</svg>`;
// „−4 Vorräte“ → „−4 [Brot]“. Nur für HTML, nicht für Knöpfe mit reinem Text.
function mitZeichen(t) {
  if (!einfach()) return t;
  return String(t).replace(/([+−]?\d+) (?:Vorräte|Vorrat)(?![a-zäöüß])/g, `<span class="wert">$1${zeichen('vorrat')}</span>`).replace(/([+−]?\d+) (?:Menschen|Mensch)(?![a-zäöüß])/g, `<span class="wert">$1${zeichen('mensch')}</span>`)
    .replace(/([+−]?\d+) Max-LP/g, `<span class="wert">max. $1${zeichen('lp')}</span>`).replace(/([+−]\d+) LP/g, `<span class="wert">$1${zeichen('lp')}</span>`);
}
// Macht aus alten Marken („+3 Tage Vorräte“, „+1 Tag Marsch“, „Moral +3“, „Kranke −3“) die einfache Fassung. '' = weglassen
function einfacheMarke(t) {
  if (!einfach()) return t;
  if (/Moral/.test(t)) return /[−-]\s*\d/.test(t) ? 'Das nehmen dir manche übel' : 'Das tut den Leuten gut';
  if (/^\+?[^,]*Kranke/.test(t) && /\d/.test(t)) return /[−-]\s*\d/.test(t) ? 'Weniger Leute husten' : 'Einige werden krank';
  return t.replace(/\+\s*(\d+) Tage? Marsch/, (_, n) => '−' + vorrat(+n)).replace(/(\d+) Tage? Vorräte/, (_, n) => vorrat(+n)).replace(/Vorräte ([+−])\s*(\d+)/, (_, v, n) => v + vorrat(+n))
    .replace(/^\+(\d+) Tage?$/, (_, n) => '−' + vorrat(+n)).replace(/^\d+ Tage? hier$/, '').replace('Auszehrung endet', '');
}

// ---------- Begriffe ----------
const EW = {
  Einmalig: 'Einmalig: Nach dem Spielen ist die Karte für diesen Kampf weg.',
  Werfen: 'Werfen: Der Speer bleibt im Gegner stecken. Deine Angriffe auf ihn machen +2 Schaden.',
  Herausreißen: 'Herausreißen: Zieht den Speer heraus. +2 Schaden je Zug, den er steckte, und 3 Block.',
  Hitze: 'Hitze: Ab 3 glühst du. Endet dein Zug bei 5 oder mehr, verbrennst du dich: −2 LP.',
  Glühend: 'Glühend: Ab Hitze 3 wirkt dieser Teil der Karte.',
  'Fester Block': 'Fester Block: Verfällt nicht. Du trägst höchstens 12.',
  Verwundbar: 'Verwundbar: Jeder Angriff auf das Ziel macht +1 Schaden. Sinkt jede Runde um 1.',
  Schwäche: 'Schwäche: Jeder Angriff macht 1 Schaden weniger. Sinkt jede Runde um 1.'
};
const EE = {
  brising: 'Brising glüht mit: Glühst du, hat dieser Gegner keinen Block und nimmt +1 Schaden, schlägt aber mit +1 zu.', schwaeche: EW.Schwäche, verwundbar: EW.Verwundbar,
  speer: 'Der Speer steckt: Deine Angriffe auf diesen Gegner machen +2 Schaden. Herausreißen: +2 je Zug, den er steckte, und 3 Block.', hitze: EW.Hitze, steinblock: EW['Fester Block']
};
const begriff = k => einfach() && EW[k] || KEYWORDS[k];
const erklaerung = k => einfach() && EE[k] || EXPLAIN[k];

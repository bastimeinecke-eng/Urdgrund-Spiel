// Einfaches Urdgrund (S-28, Entwickler 23.12.2026): „Klasse statt Masse, Komplexität jeden Akt leicht steigern.“ Plan: docs/design/vereinfachen.md
// Gilt für die Geschichte (einfach() in kampf-logik.js). Der Winterlauf behält die alten Karten und Zahlen.
// Alles liegt als zweite Schicht über CARDS und ENEMIES: gleiche IDs, damit Bilder, Texte und Spielstände bleiben.

const KLEIN_LP = 20;
// Zahl für die Geschichte: ein Drittel, mindestens 1. Im Winterlauf unverändert.
const klein = n => einfach() ? (n === 0 ? 0 : Math.sign(n) * Math.max(1, Math.round(Math.abs(n) / 3))) : n;

const KLEIN_START = ['speerhieb', 'speerhieb', 'speerhieb', 'speerhieb', 'speerhieb', 'schildwall', 'schildwall', 'schildwall', 'schildwall', 'schildwall'];   // der Funke kommt erst im ersten echten Kampf dazu (funkeErwacht)

// ---------- Welche Karten es gibt (S-39): Standard, Karis zwei Builds, Brors Leihkarten. Liste und Wirkung in karten_kari.js ----------
const k39 = (g, f) => Object.keys(KARI39).filter(id => !(id === 'k_atemzug' && hatEnergieRelikt()) && KARI39[id].g === g && !/[1z]/.test(KARI39[id].m) && (aktJetzt() > 1 || !KARI39[id].m.includes('2')) && (G.hard || !KARI39[id].m.includes('h')) && (f ? KARI39[id].m.includes('s') : !KARI39[id].m.includes('s')));
const FACHWORT = ['eschenwall', 'k_brot'];   // Behalten und Einmalig kommen erst, wenn der erste Build da ist
// Stufe einer Karte: In der Geschichte gelten Karis eigene Karten, nicht die alten gleichen Namens aus dem Winterlauf
const stufe = id => ((einfach() && EK_FERTIG[id]) || CARDS[id] || {}).rarity;
function einfachPool() {
  const p = k39('').filter(id => hatBuild() || !FACHWORT.includes(id));
  ['trotz', 'hitze', 'stein'].filter(kann).forEach(k => p.push(...k39(k)));
  if (G.flags.akt2) ['', 'trotz', 'hitze'].filter(k => !k || kann(k)).forEach(k => p.push(...k39(k, true)));   // seltene gibt es sonst nur beim Boss
  return p;
}
// Boss: eine seltene aus dem Standard und je eine aus Trotz und Glut
// Umbau 1.4: am Ende von Akt I zwei seltene Glut-Karten oder eine von Bror, ab Akt II Zorn
function seltenePool() { return (kann('trotz') ? ['', 'trotz', 'trotz'] : kann('stein') && G.companions.includes('bror') ? ['hitze', 'hitze', 'stein'] : ['hitze', 'hitze', '']).map((k, i, alle) => { if (!i) alle.da = []; const L = k39(k, true).filter(id => !alle.da.includes(id) && !G.deck.concat(G.schlitten || []).some(c => c.id === id)), M0 = k39(k, true).filter(id => !alle.da.includes(id)), M = L.length ? L : M0.length ? M0 : k39(k, true), x = M[Math.floor(rnd() * M.length)]; alle.da.push(x); return x; }); }

// ---------- Lernweg: je Etappe eine Idee. Vorher taucht sie nirgends auf ----------
// (Bis 24.12.2026) Etappe 1 hat nichts Neues: erst Angriff, Block und Funke sicher beherrschen (Entwickler, 23.12.2026: „bin am Anfang, aber hab jetzt schon ein komplexes Deck“)
// Freigeschaltet wird in der Szene, zu der die Idee gehört: Speer = Torvalds Speer (marsch1), Stein = Bror (kluft_arrival), Hitze und Sagas bis zu den Texten aus E-34 beim Aufbruch.
const LERNWEG = {
  // Stoß und Schild kommt seit 24.12.2026 erst nach der Kluft: Zwischen zwei neuen Ideen soll immer ein Kampf liegen (Neuling-Test)
  1: { k: 'wechsel', wer: 'astrid', titel: 'Stoß und Schild · Karis Art zu kämpfen', kurz: 'Stoß und Schild', name: 'Diese beiden Karten', karten: ['k_stoss', 'fjordklinge'],
    text: ['Wechsle zwischen Angriff und Block. <b>Die Karte nach dem Wechsel bekommt +2.</b>', 'Erst Schild, dann Stoß: 2 Schaden mehr. Erst Stoß, dann Schild: 2 Block mehr. Karten, die gerade mehr bekommen, leuchten.'] },
  2: { k: 'stein', wer: 'bror', titel: 'Bror kämpft mit dir', kurz: 'Bror', name: 'Brors Karten', karten: ['b_fels', 'b_grab'],
    text: ['Bror ist dein Partner und leiht dir seine Karten.', 'Normaler Block ist im nächsten Zug weg. <b>Fester Block</b> bleibt liegen, bis ihn jemand wegschlägt. Mehr als <b>12</b> kannst du nicht tragen.'] },
  // Reihenfolge seit 24.12.2026: Glut direkt nach dem Südtor (dort bricht der Funke aus), Trotz vor der zweiten Etappe. Wer früh weiß, was es gibt, kann bauen (gemessen: tests/s39/waehrung.js)
  // karten = Beispiele im Fenster. Geschenkt wird bei Glut und Trotz nichts: Jede Karte wählst du nach einem Kampf selbst.
  3: { k: 'trotz', wer: 'astrid', titel: 'Zorn · Aufstehen, noch mal', kurz: 'Zorn', name: 'Zorn-Karten', karten: ['k_zhieb', 'k_blut', 'k_anlauf'],
    text: ['Zorn-Karten <b>zahlst du mit deinem Leben</b>. Dafür schlagen sie härter zu und halten mehr aus.', '<b>1 Zorn = 1 Schaden mehr</b> bei jedem Angriff, bis der Kampf vorbei ist.'] },
  4: { k: 'hitze', wer: 'halfdan', titel: 'Glut · Der Keim in dir', kurz: 'Glut', name: 'Glut-Karten', karten: ['funkenmesser', 'glutstoss', 'k_stich'],
    text: ['<b>Hitze ist knapp.</b> Manche Karten erzeugen sie, die starken musst du damit bezahlen.', '<b>Behalten</b> macht deine Glut-Karten stärker. <b>Ausgeben</b> knallt. Beides zugleich geht nicht.'] }
};
const BUILDS39 = ['trotz', 'hitze'], hatBuild = () => BUILDS39.some(kann);   // Karis Builds. Stein kommt von Bror und ist kein eigener Build
const kann = k => !einfach() || !G.kann || !!G.kann[k];
// Neue Karten ersetzen einfache derselben Sorte: Das Deck wird besser statt dicker
function ersetze(ids) { ids.forEach(id => { const alt = CARDS[id].type === 'Block' ? 'schildwall' : 'speerhieb', k = G.deck.findIndex(c => c.id === alt && !c.up), voll = k < 0 && typeof deckAnzahl === 'function' && deckAnzahl() >= deckPlatz() ? schwaechste(meinBuild()) : null; if (k >= 0) G.deck.splice(k, 1); else if (voll && !(typeof stage === 'function' && stage())) aufSchlitten(voll.i); if (typeof gainCard === 'function') gainCard(id, false, { still: true }); else G.deck.push({ id, up: false }); }); }
// Neuer Build. danach = was nach dem Fenster kommt (z. B. der kleine Übungskampf).
// Ab dem zweiten Build wählt man: die neuen Karten nehmen oder beim bisherigen bleiben und dort eine Karte verbessern (Entwickler, 23.12.2026: „Es macht keinen Sinn, alles zu machen“).
// G.lernOffen hält fest, dass das Fenster noch wartet: Nach Neuladen oder Szenenwechsel erscheint es wieder (renderScene), die Karten gehen nie verloren.
function lernen(i) {
  const L = LERNWEG[i]; if (!einfach() || !L || !G.kann || G.kann[L.k] || G.lernOffen) return false;
  G.lernOffen = i; if (typeof overlay === 'function') { saveGame(); lernZeigen(); } else lernFertig(true);
  return true;
}
function lernFertig(nehmen) {
  const i = G.lernOffen, L = LERNWEG[i]; delete G.lernOffen; G.kann[L.k] = true; if (BUILDS39.includes(L.k)) G.kann.saga = true;
  if (!nehmen) return;
  if (BUILDS39.includes(L.k)) return;   // Glut und Trotz: Nichts wird geschenkt, die Karten wählst du selbst (Entwickler, 24.12.2026). Vorher hatte jedes Deck den fertigen Kern, auch ohne Plan
  ersetze(L.karten); G.uebung = L.k;
}
// ---------- Vorführung: Auf Wunsch zeigt ein Gefährte die neue Idee auf der Kampfbühne, man klickt sich durch. Kein echter Kampf, nichts zu gewinnen oder zu verlieren (Entwickler, 23.12.2026) ----------
// Je Schritt: sagt = Text vorher · hand = was auf der Hand liegt · tu = was beim Weiterklicken passiert. [Story] Arbeitstexte, die endgültigen kommen mit E-43
const VORFUEHRUNG = {
  wechsel: [
    { hand: ['speerhieb'], sagt: () => 'Schau zu. Erst ein einfacher Stoß.', tu: () => { C.zuletzt = ''; playCard(0, 0); C.block = 0; } },
    { hand: ['schildwall'], sagt: () => '3 Schaden. Und jetzt, direkt danach, der Schild. Sieh auf die Zahl: Aus 3 Block werden <b>5</b>.', tu: () => playCard(0, 0) },
    { hand: ['speerhieb'], sagt: () => `${C.block} Block. Und wieder Stoß, direkt aus dem Schild heraus.`, tu: () => { const v = C.enemies[0].hp; playCard(0, 0); C.demoZahl = v - C.enemies[0].hp; } },
    { hand: ['speerhieb'], sagt: () => `<b>${C.demoZahl} Schaden</b> statt 3. Noch ein Stoß hinterher bringt nichts extra. Erst wieder Schild.`, knopf: 'Verstanden' }],
  stein: [
    { hand: ['schildwall', 'b_grab'], sagt: () => 'Zwei Arten, dich zu schützen. Erst dein Schildwall.', tu: () => playCard(0, 0) },
    { hand: ['b_grab'], sagt: () => `${C.block} Block. Jetzt mein Stein.`, tu: () => playCard(0, 0) },
    { hand: [], sagt: () => `Dazu ${C.stoneBlock} fester Block. Und jetzt warten wir einen Zug.`, knopf: 'Nächster Zug', tu: () => { C.block = 0; C.turn++; } },
    { hand: [], sagt: () => `Dein Schildwall ist weg. Mein Stein liegt noch da: <b>${C.stoneBlock}</b>. Er bleibt, bis ihn jemand wegschlägt.`, knopf: 'Verstanden' }],
  hitze: [
    { hand: ['funkenmesser'], sagt: () => 'Ein Funkenmesser. Es wärmt dich.', tu: () => { C.zuletzt = ''; C.heat = 1; playCard(0, 0); } },
    { hand: ['glutstoss'], sagt: () => `${C.heat} Hitze. Solange du sie behältst, schlagen deine Glut-Karten härter.`, tu: () => { C.zuletzt = ''; const v = C.enemies[0].hp; playCard(0, 0); C.demoZahl = v - C.enemies[0].hp; } },
    { hand: ['k_stich'], sagt: () => `<b>${C.demoZahl} Schaden</b>, und die Hitze ist noch da. Oder du gibst sie aus.`, tu: () => { C.zuletzt = ''; const v = C.enemies[0].hp; playCard(0, 0); C.demoZahl = v - C.enemies[0].hp; } },
    { hand: [], sagt: () => `<b>${C.demoZahl} Schaden</b> für keine Energie. Aber jetzt bist du kalt. Überleg dir, wann es sich lohnt.`, knopf: 'Verstanden' }],
  trotz: [
    { hand: ['k_blut'], sagt: () => 'Das hier kostet keine Energie. Es kostet dich.', tu: () => { C.wunden = 0; C.zuletzt = ''; G.hp = Math.max(G.hp, 12); playCard(0, 0); } },
    { hand: ['k_anlauf'], sagt: () => `2 LP weg, dafür <b>Zorn ${C.mut}</b>. Und jetzt mit Anlauf.`, tu: () => { C.zuletzt = ''; const v = C.enemies[0].hp; playCard(0, 0); C.demoZahl = v - C.enemies[0].hp; } },
    { hand: ['k_zaehne'], sagt: () => `<b>${C.demoZahl} Schaden</b> mit einer einzigen Karte. Block kannst du genauso kaufen.`, tu: () => { C.zuletzt = ''; playCard(0, 0); } },
    { hand: ['k_zhieb'], sagt: () => `${C.block} Block. Dein Zorn ist noch da und schlägt wieder mit.`, tu: () => { C.zuletzt = ''; const v = C.enemies[0].hp; playCard(0, 0); C.demoZahl = v - C.enemies[0].hp; } },
    { hand: [], sagt: () => `<b>${C.demoZahl} Schaden.</b> Zahl nur, wenn du mehr zurückbekommst. Und behalt ein paar LP für morgen.`, knopf: 'Verstanden' }]
};
const LEHRER = { astrid: 'Astrid', bror: 'Bror', halfdan: 'Jon' };
function vorfuehren(k, wer, fertig) {
  const alles = JSON.stringify(G), S = VORFUEHRUNG[k], name = LEHRER[wer] || ''; let n = 0, laeuft = false;
  G.relics = []; FIGHT = {}; delete G.uebung; G.kann[k] = true;   // gilt nur für die Vorführung, G kommt danach unverändert zurück
  combatStart({ title: 'Vorführung', enemies: ['frostwolf'], isTraining: true, hpBonus: 6 }); C.draw = []; C.discard = []; C.block = 0; C.stoneBlock = 0; C.res = {};
  const ende = () => { stopAuto(); C = null; FIGHT = null; G = JSON.parse(alles); stage().classList.remove('vorfuehrung'); const d = document.getElementById('demo'); if (d) d.remove(); fertig(); };
  const zeig = () => {
    const x = S[n]; if (k !== 'wechsel') C.zuletzt = '';   // sonst zeigt die Karte schon das +2 vom Wechsel
    C.hand = x.hand.map(id => ({ id, up: false })); C.energy = 9; SEL = null; renderCombat(); stage().classList.add('vorfuehrung');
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
  const wer = L.wer;
  const nimm = () => { closeOverlay('ov-lern'); lernFertig(true); danach(); };
  const knoepfe = [{ text: 'Verstanden', red: true, action: nimm }];
  // Üben ist ein Angebot, kein Zwang (Entwickler, 23.12.2026). Danach steht dasselbe Fenster wieder da.
  if (VORFUEHRUNG[L.k]) knoepfe.unshift({ text: `${G.flags['demo_' + L.k] ? 'Noch einmal mit' : 'Mit'} ${LEHRER[L.wer]} üben`, cls: 'ueben', action: () => { closeOverlay('ov-lern'); vorfuehren(L.k, L.wer, () => { G.flags['demo_' + L.k] = true; saveGame(); renderScene(); }); } });
  overlay('ov-lern', L.titel, `<div class="lern"><img class="lern-wer" src="assets/portraits/${wer}.jpg" alt="">${L.karten.length ? `<div class="lern-karten${L.karten.length > 2 ? ' drei' : ''}">${L.karten.map(id => cardHTML({ id, up: false }, 'lg')).join('')}</div>` : ''}<div class="lern-text">${L.text.map(x => `<p>${mitZeichen(x)}</p>`).join('')}
    <p class="lern-frei">${!BUILDS39.includes(L.k) ? 'Beide Karten sind jetzt in deinem Deck. Dafür liegen zwei einfache im Gepäck.' : `<b>Freigeschaltet:</b> ${L.name} kannst du ab jetzt nach Kämpfen wählen. Zwei oder drei, die zusammenpassen, sind besser als eine starke.`}</p></div></div>`, knoepfe, true);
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
  if (C.uebung === 'wechsel' && C.turn <= 3) return !C.zuletzt ? ['Astrid', '„Erst der Schild, dann der Stoß. Die zweite Karte bekommt +2.“'] : C.zuletzt === 'B' ? ['Astrid', '„Jetzt stoßen! Der Angriff macht 2 mehr.“'] : ['Astrid', '„Jetzt den Schild hoch! Er hält 2 mehr.“'];
  if (C.uebung === 'stein' && C.turn <= 3) return C.stoneBlock ? ['Fester Block', `${C.stoneBlock} liegen und verfallen nicht. Bau in ruhigen Zügen weiter.`] : ['Bror', 'Spiel den Grabstein. Sein Block bleibt auch im nächsten Zug liegen.'];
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
  get grauhuf() { return typeof v14 === 'function' && v14() ? { draw: 1, block: 2, up: { draw: 2 } } : { draw: 2, block: 1 }; },
  schlupfloch: { seidr: null, text: c => `${c.dmg} Schaden, ${c.block} Block.` },   // Der Preis kommt in der Geschichte (Loki fordert ihn am Nebel-Kamm), nicht als Fluch im Deck
  // Akt II und III: Texte mit festen Zahlen
  saatfeuer: { text: () => 'Immer wenn deine Hitze sinkt: 2 Block.' },
  lawine: { text: c => `Jetzt ${c.stone} festen Block. Immer wenn du festen Block erhältst: 2 Schaden an ${c.lawineZiel ? 'den schwächsten' : 'zufälligen'} Gegner.` },
  brennendes_herz: { text: c => `Hitze +${c.heat}. Überhitzung kostet dich nichts: 5 Schaden an alle, Hitze fällt auf 2.` },
  ymirs_knochen: { text: c => `${c.base} festen Block, dann verdopple deinen festen Block. Einmalig.` },
  speerbruder: { text: c => `Immer wenn du den Speer herausreißt: Zorn +1${c.brBlock ? ` und ${c.brBlock} Block` : ''}.`, amount: 1 },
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
const EG_LP = { torvald: 13, pluenderer: 17, fackel: 13, see_ofen: 42, see_klinge: 60, see_waage: 42 };
// ---------- Drei Endgegner für Akt I, einer kommt zufällig (S-45, Entwickler, 24.12.2026) ----------
// Jeder wird mit der Zeit gefährlicher: Ofen gut für Zorn, Waage gut für Glut, Klinge dazwischen. Angekündigt ab Vindheimr, damit man an der Rast umpacken kann. Messung: tests/s39/gegner.js
// Namen und Sätze: E-56, freigegeben 24.12.2026
const SEE_BOSS = {   // [Wert] 27.12.2026 milder: Seit S-70 ruft er nur einmal Hilfe, schlägt dafür aber voll zu. Ein planloses Deck starb in Runde 3
  see_ofen: { hp: 1.12, dmg: 1.02, satz: 'Er heizt Verdandis Kuppel. Er pumpt eine Runde lang, dann schlägt er doppelt zu. Triff ihn vorher hart, dann verpufft es.' },
  see_klinge: { hp: 1, dmg: .97, satz: 'Sie schneidet ab, was Verdandi zu viel ist. Sie schneidet Karten aus deinem Stapel, und je mehr du auf der Hand behältst, desto öfter trifft sie.' },
  see_waage: { hp: .98, dmg: .92, satz: 'Er schlägt so hart zu wie dein härtester Treffer in diesem Zug. Und er schreibt dir Rechnungen.' } };
Object.assign(ENEMIES, {
  see_ofen: { name: 'Der Heizer', sprite: 'automat', bild: 'schmiedeautomat', hp: 126, trait: 'heizt', traitText: 'Pumpt er, trifft er danach doppelt. Triff ihn hart genug, dann verpufft es. Jede vierte Runde Zorn +2.', pattern: [] },
  see_klinge: { name: 'Die Fadenschere', sprite: 'automat', bild: 'klingenautomat', hp: 180, trait: 'schaerft', traitText: 'Ein Schnitt mehr für jede Karte, die du auf der Hand behältst (höchstens 7). Jede vierte Runde Zorn +1.', pattern: [] },
  see_waage: { name: 'Der Zähler', sprite: 'waechter', bild: 'schildwaechter', hp: 126, trait: 'waage', hunger: 1, traitText: 'Schlägt so hart zu wie dein härtester Treffer in diesem Zug. Eine Rechnung wirst du für 1 Energie los.', pattern: [] } });
Object.assign(EG_MUSTER, {
  see_ofen: [{ t: 'atk', v: 4, n: 'Hammerarm' }, { t: 'blk', v: 5, n: 'Klappe zu' }, { t: 'atk', v: 5, n: 'Glutzange' }, { t: 'buff', v: 2, blk: 2, n: 'Nachheizen' }],
  see_klinge: [{ t: 'atk', v: 1, hits: 3, n: 'Schnitte' }, { t: 'blk', v: 5, n: 'Dampf-Schleier' }, { t: 'atk', v: 1, hits: 4, n: 'Wirbel' }, { t: 'buff', v: 1, blk: 2, n: 'Schärfen' }],
  see_waage: [{ t: 'atk', v: 4, n: 'Abzählen' }, { t: 'atk', v: 2, hits: 2, n: 'Nachzählen' }, { t: 'blk', v: 6, n: 'Buch zu' }] });
function seeBoss() { const k = Object.keys(SEE_BOSS); if (!SEE_BOSS[G.flags.see_boss]) { G.flags.see_boss = k[Math.floor(rnd() * k.length)]; if (!G.volk && typeof saveGame === 'function' && typeof document !== 'undefined') saveGame(); } return G.flags.see_boss; }
function seeKampf(mehr) { const id = seeBoss(), b = SEE_BOSS[id];
  startFight(Object.assign({ title: 'Ausbruch am Spiegel-See', enemies: [id], isBoss: true, rewards: 'none', hpBonus: b.hp * (v14() ? 1.06 : 1) * (G.hard ? 1.08 : 1) * (G.flags.runa_trust && !G.flags.see14 ? .88 : 1), dmgBonus: b.dmg * (G.hard ? 1.06 : 1) * (v14() ? 1.14 : 1) }, mehr)); }
// Ab Vindheimr weiß man, wer am See wartet
const bossHinweis = () => einfach() && !G.flags.akt2 && (G.station || 0) >= 3 && (G.station || 0) < 5 ? `<p class="boss-hinweis"><b>Endgegner am Spiegel-See: ${ENEMIES[seeBoss()].name}.</b> ${SEE_BOSS[seeBoss()].satz}</p>` : '';
// Aufschlag für Elites und Bosse, gemessen mit tests/akt1_balance.js
// Mit jeder Station werden normale Gegner etwas härter, weil das Deck besser wird
const KLEIN_WEG = { hp: [.9, 1, 1.15, 1.4, 1.55], dmg: [1, 1, 1.05, 1.15, 1.2] };   // S-44: mehr LP als Schaden, gemessen am ganzen Akt am Stück (tests/s39/durchgang.js)
const KLEIN_PRUEFUNG = { elite: { hp: 1, dmg: 1 }, boss1: { hp: 2.1, dmg: 1.72 }, elite2: { hp: 1, dmg: .8 }, boss2: { hp: .95, dmg: .8 } };
const EG_FERTIG = {};
function kleinerGegner(key) {
  const akt1 = !!SEE_BOSS[key] || (G.station || 0) < 5 && !G.flags.akt2, k = key + (akt1 ? '1' : '2') + (kann('hitze') ? 'h' : '');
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
  if (akt1 && !['wut', 'heizt', 'waage', 'schaerft'].includes(t.trait)) { delete r.trait; delete r.traitText; }
  if (akt1 && key === 'baer') { r.waechst = 1; r.traitText = 'Jede Runde Zorn +1. Unter halben LP rast er: noch einmal Zorn +2.'; }
  if (r.traitText) r.traitText = kleinerText(r.traitText);
  return EG_FERTIG[k] = r;
}
const kleinerText = s => s.replace('Zorn +3', 'Zorn +2').replace('3 weniger Schaden', '1 weniger Schaden').replace('höchstens 45 LP', 'höchstens 15 LP');

// ---------- Relikte: 12 in Akt I, je ein Satz ----------
const AKT1_RELIKTE = ['torvalds_speer', 'schildbuckel', 'odrs_eule', 'robbenfett', 'treibholz', 'eschenzweig', 'flintstein', 'baerenzahn', 'wolfspelz', 'nornenwaage', 'kupferplatte', 'mimirs_auge'];
const RELIKT_IDEE = { flintstein: 'hitze', baerenzahn: 'stein', nornenwaage: 'wechsel', eschenzweig: 'saga' };
const ER_TEXT = {
  torvalds_speer: 'Dein erster Angriff in jedem Kampf macht +2 Schaden.', schildbuckel: 'Astrids Karte ist zu Beginn jedes Kampfes auf deiner Hand.', odrs_eule: 'Im ersten Zug jedes Kampfes ziehst du 1 Karte mehr.',
  robbenfett: 'Nach jedem Sieg heilst du 2 LP.', treibholz: 'Jeder Kampf beginnt mit 3 Block.', eschenzweig: 'Alle deine Angriffe machen +1 Schaden.', flintstein: 'Jeder Kampf beginnt mit Hitze 2.',
  baerenzahn: 'Jeder Kampf beginnt mit 2 festem Block.', wolfspelz: 'Tötest du einen Gegner: 2 Block und ziehe 1.', nornenwaage: 'Dein erster Wechsel zwischen Angriff und Block in jedem Zug gibt 1 Block dazu.', kupferplatte: 'Hast du am Zugende keinen Block: 2 Block.',
  hundepfeife: 'Einmal pro Kampf setzt das erste Tier unter den Gegnern aus.',
  mimirs_auge: 'Im ersten Zug jedes Kampfes ziehst du 2 Karten mehr.', gerstenkorn: 'Zu Beginn jedes Kampfes heilst du 1 LP.', trockenfisch: 'Beim Finden: +2 Max-LP.',
  kesselring: 'Überhitzung kostet dich immer nur 2 LP.', hrimnirs_talisman: 'Fällst du im Kampf unter die Hälfte deiner LP: Zorn +1 (einmal pro Kampf).', frostsplitter: 'Gibst du einem Gegner Verwundbar, erhält er auch 1 Frost.',
  brors_kiesel: 'Jeder Kampf beginnt mit 2 festem Block.', idunns_kern: 'Jedes Mal, wenn du eine Saga spielst: heile 1 LP.', surts_glut: 'Du bist schon ab Hitze 2 glühend.',
  hammerstiel: 'Angriffe, auf denen Kosten 2 oder mehr steht, machen +2 Schaden.', ymirs_zahn: 'Jeder Kampf beginnt mit 5 festem Block und Zorn 1.',
  // Boss-Relikte (Entwickler, 24.12.2026): Eins mit +1 Energie und Nachteil ist immer dabei. Nachteil gemessen in tests/s39/akt2_plan.js
  fimbulherz: '+1 Energie in jedem Zug. Dafür beginnen alle Gegner den Kampf mit Zorn +1.'
};
const reliktText = id => einfach() && ER_TEXT[id] || RELICS[id].text;

// ---------- Karawane: eine Währung. Ein Tag kostet einen Vorrat, also steht überall nur noch der Vorrat (Entwickler, 23.12.2026) ----------
const vorrat = n => typeof v14 === 'function' && v14() ? `${n} Brising` : `${n} ${Math.abs(n) === 1 ? 'Vorrat' : 'Vorräte'}`;
// Eigene Zeichen für die drei Zahlen der Geschichte (Entwickler, 23.12.2026): Brot = Vorräte, Köpfe = Menschen, Herz = LP
const ZEICHEN = {
  vorrat: ['Vorräte', '<path d="M2 14.5C2 9 6.5 5.5 12 5.5s10 3.5 10 9c0 2.6-1.4 4-3.6 4H5.6C3.4 18.5 2 17.1 2 14.5z"/><path class="loch" d="M7.2 9.2l1.8 4.4M11.2 8l1.8 4.6M15.2 8.8l1.6 4"/>'],
  mensch: ['Menschen', '<circle cx="6.4" cy="8.6" r="2.7"/><path d="M1.4 19.8c0-4.2 2-7 5-7s5 2.8 5 7z"/><circle cx="17.6" cy="8.6" r="2.7"/><path d="M12.6 19.8c0-4.2 2-7 5-7s5 2.8 5 7z"/><circle class="rand" cx="12" cy="6.6" r="3.4"/><path class="rand" d="M5.8 21.5c0-5.4 2.5-9.4 6.2-9.4s6.2 4 6.2 9.4z"/>'],
  lp: ['LP', '<path d="M12 21.2C5.4 16.4 2 12.8 2 8.6 2 5.4 4.4 3.2 7.2 3.2c2 0 3.8 1.1 4.8 2.9 1-1.8 2.8-2.9 4.8-2.9 2.8 0 5.2 2.2 5.2 5.4 0 4.2-3.4 7.8-10 12.6z"/>']
};
// Brising: ein gelochter Barren, Geld seit dem Umbau 1.4
const BRISING_ZEICHEN = ['Brising', '<path d="M5.500 7h13l3 11h-19z"/><path class="loch" d="M8 11h8M7 14.500h10"/>'];
const zeichen = k => k === 'vorrat' && typeof v14 === 'function' && v14() ? `<svg class="zeichen z-vorrat z-brising" viewBox="0 0 24 24" role="img" aria-label="Brising">${BRISING_ZEICHEN[1]}</svg>` : `<svg class="zeichen z-${k}" viewBox="0 0 24 24" role="img" aria-label="${ZEICHEN[k][0]}">${ZEICHEN[k][1]}</svg>`;
// „−4 Vorräte“ → „−4 [Brot]“. Nur für HTML, nicht für Knöpfe mit reinem Text.
function mitZeichen(t) {
  if (!einfach()) return t;
  return String(t).replace(/([+−]?\d+) (?:Vorräte|Vorrat|Brising)(?![a-zäöüß-])/g, `<span class="wert">$1${zeichen('vorrat')}</span>`).replace(/([+−]?\d+) (?:Menschen|Mensch)(?![a-zäöüß])/g, `<span class="wert">$1${zeichen('mensch')}</span>`)
    .replace(/([+−]?\d+) Max-LP/g, (_, n) => `<span class="wert">${n[0] === '+' ? n : 'max. ' + n}${zeichen('lp')}${n[0] === '+' ? ' für immer' : ''}</span>`).replace(/([+−]\d+) LP/g, `<span class="wert">$1${zeichen('lp')}</span>`);
}
// Macht aus alten Marken („+3 Tage Vorräte“, „+1 Tag Marsch“, „Moral +3“, „Kranke −3“) die einfache Fassung. '' = weglassen
function einfacheMarke(t) {
  if (!einfach()) return t;
  if (typeof v14 === 'function' && v14() && /Moral|Schlitten (friert|taut)/.test(t)) return '';
  if (/Moral/.test(t) && typeof schlittenAn === 'function' && schlittenAn()) return '';   // hat in der Geschichte keine sichtbare Wirkung mehr (S-35)
  if (/Moral/.test(t)) return /[−-]\s*\d/.test(t) ? 'Das nehmen dir manche übel' : 'Das tut den Leuten gut';
  if (/^\+?[^,]*Kranke/.test(t) && /\d/.test(t)) return /[−-]\s*\d/.test(t) ? 'Weniger Leute husten' : 'Einige werden krank';
  return t.replace(/\+\s*(\d+) Tage? Marsch/, (_, n) => '−' + vorrat(+n)).replace(/(\d+) Tage? Vorräte/, (_, n) => vorrat(+n)).replace(/Vorräte ([+−])\s*(\d+)/, (_, v, n) => v + vorrat(+n))
    .replace(/^\+(\d+) Tage?$/, (_, n) => '−' + vorrat(+n)).replace(/^\d+ Tage? hier$/, '').replace(/Auszehrung endet(, )?/, '');
}

// ---------- Begriffe ----------
const EW = {
  Einmalig: 'Einmalig: Nach dem Spielen ist die Karte für diesen Kampf weg.',
  Werfen: 'Werfen: Der Speer bleibt im Gegner stecken. Deine Angriffe auf ihn machen +2 Schaden.',
  Herausreißen: 'Herausreißen: Zieht den Speer heraus. +2 Schaden je Zug, den er steckte, und 3 Block.',
  Hitze: 'Hitze: Damit bezahlst du starke Glut-Karten. Was du nicht ausgibst, bleibt. Manche Karten werden stärker, je mehr du hast.',
  Zahle: 'Zahle: Du gibst Hitze oder LP aus. Hast du nicht genug, kannst du die Karte nicht spielen.',
  Glühend: 'Glühend: Ab Hitze 3 wirkt dieser Teil der Karte.',
  Wunde: 'Wunde: Zählt, wie oft du in diesem Kampf LP verloren hast.',
  Behalten: 'Behalten: Die Karte bleibt am Zugende auf der Hand.',
  Zorn: 'Zorn: Jeder Angriff macht so viel mehr Schaden, den ganzen Kampf lang. Ab 4 darfst du loslassen: diesen Zug doppelter Schaden, aber dein Block fällt weg. Danach ist der Zorn weg.',
  Saga: 'Saga: Einmal spielen, wirkt bis zum Ende des Kampfes.',
  'Fester Block': 'Fester Block: Normaler Block ist im nächsten Zug weg, fester bleibt, bis ihn jemand wegschlägt. Höchstens 12.',
  Verwundbar: 'Verwundbar: Jeder Angriff auf das Ziel macht +1 Schaden. Sinkt jede Runde um 1.',
  Schwäche: 'Schwäche: Jeder Angriff macht 1 Schaden weniger. Sinkt jede Runde um 1.'
};
const EE = {
  brising: 'Brising glüht mit: Ab Hitze 3 hat dieser Gegner keinen Block und nimmt +1 Schaden, schlägt aber mit +1 zu.', schwaeche: EW.Schwäche, verwundbar: EW.Verwundbar,
  speer: 'Der Speer steckt: Deine Angriffe auf diesen Gegner machen +2 Schaden. Herausreißen: +2 je Zug, den er steckte, und 3 Block.', hitze: EW.Hitze, steinblock: EW['Fester Block'], wunde: EW.Wunde, mut: EW.Zorn
};
const begriff = k => einfach() && EW[k] || KEYWORDS[k];
const erklaerung = k => einfach() && EE[k] || EXPLAIN[k];

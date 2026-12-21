// Wege zwischen den Stationen (Version 1.1)
// Zwischen zwei Stationen gibt es zwei Wege mit je zwei Orten. Ungefähr ein Drittel ist Unbekanntes (?).
// Die Wegwahl läuft auf der echten Weltkarte. Danach kommt das Nachtlager der Etappe (Story-Ereignis + Wärmeblase).

const NODE_TYPES = {
  kampf: { icon: '⚔', label: 'Kampf' }, elite: { icon: '☠', label: 'Elite' }, ereignis: { icon: '✦', label: 'Ereignis' },
  '?': { icon: '?', label: 'Unbekannt' }, haendler: { icon: '⚖', label: 'Händler' }, rast: { icon: '♨', label: 'Rast' }
};

const ROUTES = [
  [ { name: 'Fjordufer', days: 5, text: 'Der kurze Weg an den Klippen entlang. Hrimnirs Nachzügler könnten hier suchen.', nodes: [{ t: '?' }, { t: 'kampf', id: 'nachzuegler' }] },
    { name: 'Birkenwald', days: 6, text: 'Ein Tag länger durch Schnee und Birken, aber geschützt vor dem Wind.', nodes: [{ t: 'ereignis', id: 'koehler' }, { t: '?' }] } ],
  [ { name: 'Gletscherrand', days: 8, text: 'Über das blanke Eis. Kufenspuren und Hundegebell.', nodes: [{ t: 'kampf', id: 'kesselhunde' }, { t: '?' }] },
    { name: 'Robbenküste', days: 9, text: 'Ein Bogen über die Küste. Dort jagen die Robbenjäger von Hrafnvik.', nodes: [{ t: 'haendler', id: 'robbenjaeger' }, { t: '?' }] } ],
  [ { name: 'Fjordarm', days: 7, text: 'Unten am Wasser. Fische unter dem Eis und eine große Spur im Schnee.', nodes: [{ t: 'ereignis', id: 'eisfischen' }, { t: 'elite', id: 'baer' }] },
    { name: 'Hochpfad', days: 5, text: 'Zwei Tage schneller über den Grat, mitten in den Wind.', nodes: [{ t: '?' }, { t: 'ereignis', id: 'sturm' }] } ],
  [ { name: 'Mühlenstraße', days: 6, text: 'Die alte Nornen-Straße. Gut zu laufen, aber nicht unbewacht.', nodes: [{ t: 'kampf', id: 'vorhut' }, { t: '?' }] },
    { name: 'Geröllfeld', days: 7, text: 'Ein Tag mehr durch Schutt. Es heißt, dort dampft eine warme Quelle.', nodes: [{ t: 'elite', id: 'hundelager' }, { t: 'rast', id: 'quelle' }] } ],
  [ { name: 'Kraterrand', days: 5, text: 'Am Rand des Kraters entlang. Aus dem Fels steigt warme Luft.', nodes: [{ t: '?', fix: 'kraterspalt' }, { t: 'rast', id: 'quelle' }] },
    { name: 'Eisbecken', days: 4, text: 'Quer über die gefrorenen Becken. Schnell, aber hier handeln Schmuggler.', nodes: [{ t: 'haendler', id: 'schmugglerin' }, { t: '?' }] } ]
];

// ---------- Weltkarten-Ausschnitt ----------
function mapRegion(a, b) {
  // Ausschnitt so wählen, dass Start, Ziel und alle Wegpunkte oberhalb des Textfelds liegen
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  const pts = [a, b];
  for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) pts.push(nodePos(a, b, k, j, d));
  const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
  const bw = Math.max(...xs) - Math.min(...xs), bh = Math.max(...ys) - Math.min(...ys);
  const st = stage(), asp = Math.max(16 / 9, Math.min(2.3, (st.clientWidth || 16) / (st.clientHeight || 9)));
  let W = Math.max(250, bw / 0.7, (bh / 0.46) * asp); W = Math.min(W, 1376, 768 * asp);
  const H = W / asp;
  let x0 = (Math.min(...xs) + Math.max(...xs)) / 2 - W / 2, y0 = Math.min(...ys) - H * 0.15;
  x0 = Math.max(0, Math.min(1376 - W, x0)); y0 = Math.max(0, Math.min(768 - H, y0));
  return { x0, y0, W, H, d };
}
function nodePos(a, b, k, j, d) {
  const t = (j + 1) / 3, dx = b.x - a.x, dy = b.y - a.y, off = Math.max(24, d * 0.28) * (k === 0 ? 1 : -1);
  return { x: a.x + dx * t + (-dy / d) * off * Math.sin(Math.PI * t) * 1.15, y: a.y + dy * t + (dx / d) * off * Math.sin(Math.PI * t) * 1.15 };
}
function mapBgHTML(R, svgInner) {
  return `<div class="maplayer"><img src="${MAP_IMAGE_SRC}" alt="" style="left:${-R.x0 / R.W * 100}%;top:${-R.y0 / R.H * 100}%;width:${1376 / R.W * 100}%;height:${768 / R.H * 100}%">
    <svg viewBox="${R.x0} ${R.y0} ${R.W} ${R.H}" preserveAspectRatio="none">${svgInner}</svg><div class="mapshade"></div></div>`;
}
const pct = (R, p) => ({ x: (p.x - R.x0) / R.W * 100, y: (p.y - R.y0) / R.H * 100 });

function startRoute(i) { G.route = { i, p: null, n: 0, res: {}, extra: 0 }; G.note = {}; G.answer = null; go('weg'); }
function nodeDone() { G.route.n++; G.note = {}; G.answer = null; go('weg'); }
function curNode() { const r = G.route; return ROUTES[r.i][r.p].nodes[r.n]; }

// ---------- Unbekanntes ----------
const UNKNOWN_POOL = ['u_schlitten', 'u_familie', 'u_woelfe', 'u_wuerfel', 'u_schleier', 'u_naegel', 'u_wanderer', 'u_deserteur', 'u_runenstein', 'u_hinterhalt', 'u_quelle', 'u_keimecho', 'u_arbeiterin'];
function resolveUnknown(node) {
  const r = G.route, key = r.i + '_' + r.p + '_' + r.n;
  if (r.res[key]) return r.res[key];
  if (node.fix && !G.flags['seen_' + node.fix]) return (r.res[key] = node.fix);
  G.usedUnknown = G.usedUnknown || [];
  let pool = UNKNOWN_POOL.filter(id => !G.usedUnknown.includes(id) && (!EVENTS[id].when || EVENTS[id].when()));
  if (G.station >= 5) { const a2 = pool.filter(id => id.startsWith('u_a2_')); if (a2.length) pool = a2; }
  if (!pool.length) pool = ['u_schlitten'];
  const id = pool[Math.floor(rnd() * pool.length)];
  G.usedUnknown.push(id);
  return (r.res[key] = id);
}

// ---------- Kämpfe auf dem Weg ----------
const ROUTE_FIGHTS = {
  nachzuegler: { title: 'Hrimnirs Nachzügler', enemies: ['pluenderer', 'schuetze'], portrait: 'astrid', hpBonus: 0.85,
    html: `<p>Hinter einer Klippe glimmt ein Feuer: zwei Männer aus Niflheim, die die Lawine umgangen haben. Sie wärmen sich die Hände an einem Kessel voll Kohle und sehen dich im selben Moment wie du sie.</p>` },
  kesselhunde: { title: 'Kesselhunde am Gletscher', enemies: ['hundemeister', 'frostwolf'], portrait: 'astrid',
    html: `<p>Ein Hundeschlitten ohne Fahrer steht quer auf dem Eis. Dann siehst du ihn: ein Hundemeister, der seine rußschwarzen Tiere auf euch hetzt. Ihre Pfoten sind mit Lumpen umwickelt, damit sie auf dem Eis nicht erfrieren.</p>` },
  vorhut: { title: 'Die Vorhut der Läuterer', enemies: ['laeuterer', 'schuetze'], portrait: 'odr',
    html: () => `<p>Auf der Mühlenstraße steht ein Brising-Läuterer, flankiert von einem Söldner aus Niflheim. ${G.companions.includes('odr') ? 'Odd flucht leise. „Die Nornen vermieten ihre Maschinen jetzt an die, die sie gestern noch verbrennen wollten.“' : 'Nornen-Maschinen und Niflheimer Söldner Seite an Seite – das hättest du nie erwartet.'}</p>` },
  kuppelwacht: { title: 'Die Wacht am Kraterrand', enemies: ['sonde', 'klingenautomat'], portrait: 'kaelen', hpBonus: 0.8,
    html: `<p>Am Kraterrand wacht eine Faden-Sonde, und hinter ihr klickt ein Klingen-Automat in Ruhestellung. Sie sollen Flüchtlinge zählen, nicht aufhalten – bis sie den Keim spüren.</p>` },
  hundelager: { title: 'Das Hundelager', enemies: ['hundemeister', 'frostwolf', 'hundemeister'], elite: true, portrait: 'astrid', jagd: 'Das kalte Lager stürmen (Elite)', hpBonus: 0.85,
    html: `<p>Ein Lager zwischen zwei Felsen. Drei Feuer, alle kalt. Zwei Hundeführer sind geblieben, weil ihre Hunde nicht weiterwollten. Fällt ein Führer, kämpfen seine Hunde noch kurz und laufen dann weg.</p><p class="note">Noch kein Rußkreis. Hrimnirs Späherzeichen lernt ihr erst an seiner Feuerstelle kennen.</p>`,
    onWin: () => { gainRelic('hundepfeife'); G.flags.kessellied_fragment = true; addChronik(`Tag ${G.day} · Hundelager: Ein Hundeführer summt im Sterben zwei Takte vom Kessellied.`); } },
  baer: { title: 'Packeis-Wrack · Frost-Bär', enemies: ['baer'], elite: true, portrait: 'astrid',
    html: `<p>Riesige Prankenabdrücke führen zu einem Packeis-Wrack. Darin: Fässer – und ein <strong>Frost-Bär</strong>, der sie bewacht. Er ist abgemagert. Er wird nicht zurückweichen.</p>` }
};

// ---------- Ereignisse (feste Orte und Unbekanntes) ----------
// Jedes Ereignis liefert { title, portrait, bg, html, choices }. Am Ende ruft eine Wahl nodeDone().
const fightChoice = (cfg, text) => ({ text: text || 'Kämpfen', red: true, action: () => startFight(Object.assign({ onWin: () => nodeDone() }, cfg)) });
const EVENTS = {
  koehler: { run: () => ({ title: 'Die Köhlerhütte', portrait: 'astrid',
    html: `<p>Im Birkenwald steht eine Köhlerhütte, der Meiler noch warm. Die Köhler sind fort, ihr Brot liegt noch auf dem Tisch. Auf dem Boden: Spuren von Kinderstiefeln, nach Norden. Niflheim hat sie geholt, oder sie sind zu Niflheim gelaufen. Bei vierzig Jahren Winter ist das manchmal dasselbe.</p>`,
    choices: [
      { text: 'Die Vorräte mitnehmen', meta: '+4 Tage Vorräte', action: () => { G.supplies += 4; nodeDone(); } },
      { text: 'Eine Nacht am warmen Meiler schlafen', meta: 'Kranke −3 · Auszehrung −3', action: () => { G.sick = Math.max(0, G.sick - 3); G.auszehrung = Math.max(0, G.auszehrung - 3); nodeDone(); } }
    ] }) },
  eisfischen: { run: () => ({ title: 'Eisfischen am Fjordarm', portrait: G.flags.saved_bror ? 'bror' : 'astrid',
    html: `<p>Ein Fjordarm liegt unter dünnem Eis. Darunter ziehen Schwärme, silbern und träge vor Kälte.</p>${G.flags.saved_bror ? Q('Bror', 'Ich halte das Loch offen. Ich bin schwer. Das ist das erste Mal, dass schwer sein gut ist.') : ''}`,
    choices: [
      { text: 'Einen Tag fischen', meta: `+${G.flags.saved_bror ? 8 : 5} Tage Vorräte · +1 Tag Marsch`, action: () => { G.supplies += G.flags.saved_bror ? 8 : 5; G.route.extra += 1; G.flags.fished = 'ja'; nodeDone(); } },
      { text: 'Weiterziehen', action: () => { G.flags.fished = 'nein'; nodeDone(); } }
    ] }) },
  sturm: { run: () => ({ title: 'Sturm auf dem Grat', portrait: 'astrid',
    html: `<p>Auf dem Hochpfad kippt das Wetter innerhalb einer Stunde. Der Wind reißt Planen von den Schlitten, die Kinder weinen nicht mehr, weil ihnen dafür die Kraft fehlt.</p>${Q('Astrid', 'Wir können Zelte schlagen und warten. Oder wir laufen durch, solange wir die Füße noch spüren.')}`,
    choices: [
      { text: 'Zelte schlagen und warten', meta: '−2 Tage Vorräte', action: () => { G.supplies = Math.max(0, G.supplies - 2); nodeDone(); } },
      { text: 'Durchlaufen', meta: `+${half(6)} Kranke`, action: () => { G.sick += half(6); nodeDone(); } },
      { text: 'Die Wärmeblase weit öffnen', meta: `Kari −${half(4)} Max-LP bis zur Rast · niemand erkrankt`, action: () => { G.auszehrung = Math.min(30, G.auszehrung + half(4)); G.hp = Math.min(G.hp, maxHpEff()); nodeDone(); } }
    ] }) },
  kraterspalt: { run: () => { G.flags.seen_kraterspalt = true; return { title: 'Der Spalt im Kraterrand', portrait: 'keim', bg: 'nida',
    html: `<p>Am Kraterrand zieht warme Luft aus einem Riss im Fels, mitten im Eis. Sie riecht nach Eisen und altem Rauch. Der Spalt ist breiter, als er von oben aussieht – dahinter führen Stufen hinab, zu regelmäßig für die Natur. Zu breit für Menschen.</p>
      ${G.companions.includes('odr') ? Q('Odd', 'Zwergenstufen. Das hier ist ein Lüftungsschacht von Nidavellir. Wenn hier noch Luft zieht, dann ist da unten nicht alles ertrunken.') : ''}
      ${G.flags.saved_bror ? Q('Bror', 'Mein Großvater sagte, die Kleinen haben in seinen Knochen gegraben. Ich will sehen, ob es stimmt.') : ''}
      <p>${EFF('Optionaler Abstecher: +2 Tage Marsch')}</p>`,
    choices: [
      { text: 'Hinabsteigen nach Nidavellir', meta: '+2 Tage · Zwergenstadt erkunden', red: true, echo: true, action: () => { G.route.extra += 2; addChronik('Kraterrand: Kari steigt durch einen Lüftungsschacht hinab nach Nidavellir.'); go('nida_hub'); } },
      { text: 'Weiterziehen', meta: 'Die Karawane hat keine Zeit für Ruinen', action: () => nodeDone() }
    ] }; } },

  // ----- Unbekanntes -----
  u_schlitten: { run: () => ({ title: 'Ein verlassener Schlitten', portrait: 'kaelen',
    html: `<p>Im Schnee liegt ein umgestürzter Schlitten mit dem Brandzeichen Niflheims. Die Hunde sind fort, der Fahrer auch. Unter einer Plane: Säcke und eine Kiste mit Runen.</p>`,
    choices: [
      { text: 'Die Säcke nehmen', meta: '+3 Tage Vorräte', action: () => { G.supplies += 3; nodeDone(); } },
      { text: 'Die Kiste öffnen', meta: 'Eine Karte wählen', action: () => openReward(false, () => nodeDone()) }
    ] }) },
  u_familie: { run: () => ({ title: 'Die Familie im Schnee', portrait: 'halfdan',
    html: `<p>Neben dem Weg sitzen vier Gestalten aneinandergelehnt, als würden sie schlafen. Eine Familie von den Küsten-Sippen, seit Tagen erfroren. Die Mutter hält noch einen Beutel mit Trockenfisch umklammert.</p>`,
    choices: [
      { text: 'Sie begraben', meta: 'Moral +5 · der Fisch bleibt bei ihnen', action: () => { changeMorale(5); addChronik(`Tag ${G.day}: Die Karawane begräbt eine erfrorene Familie am Wegrand.`); nodeDone(); } },
      { text: 'Den Beutel nehmen', meta: '+3 Tage Vorräte · Moral −4', action: () => { G.supplies += 3; changeMorale(-4); nodeDone(); } }
    ] }) },
  u_woelfe: { run: () => ({ title: 'Augen im Dunkel', portrait: 'astrid',
    html: `<p>Ein Rudel Frostwölfe folgt der Karawane seit dem Morgen. Am Abend werden sie mutig. Sie suchen die Schwächsten.</p>`,
    choices: [fightChoice({ title: 'Frostwölfe', enemies: ['frostwolf', 'frostwolf'] }, 'Die Wölfe vertreiben')] }) },
  u_wuerfel: { run: () => G.flags.took_loki ? { title: 'Ein Spiel am Wegrand', portrait: 'loki',
    html: `<p>Auf einem Findling sitzt Loki und schüttelt einen Becher. „Du schon wieder. Ein Wurf, kleiner Ofen. Ich schenke dir den Würfel, wenn du mir eine Frage beantwortest: Würdest du den Keim für einen einzigen Menschen hergeben?“</p>`,
    choices: [
      { text: '„Nein.“', meta: 'Karte: Lokis Würfel', action: () => { gainCard('wuerfel', false, { where: 'Spiel am Wegrand' }); G.lastQ = '„Nein.“'; nodeDone(); } }, // [Story] Autoren prüfen: Fundort in der Chronik
      { text: '„Ja.“', meta: 'Karte: Lokis Würfel · Moral +3', action: () => { gainCard('wuerfel', false, { where: 'Spiel am Wegrand' }); changeMorale(3); nodeDone(); } } // [Story] Autoren prüfen: Fundort in der Chronik
    ] } : { title: 'Ein Spiel am Wegrand', portrait: 'loki',
    html: `<p>Ein hagerer Fremder mit ungleichen Augen schüttelt einen Becher. „Zwei Tage Essen gegen fünf. Gerade gewinnst du, ungerade gewinne ich.“</p>`,
    choices: [
      { text: 'Spielen', meta: '2 Vorräte setzen', disabled: G.supplies < 2, action: () => { const win = rnd() < 0.5; G.supplies += win ? 5 : -2; G.answer = null; openInfo2('Der Wurf', `<p>${win ? 'Gerade. Der Fremde lacht und zahlt.' : 'Ungerade. Der Fremde lacht und nimmt.'} ${EFF(win ? '+5 Vorräte' : '−2 Vorräte')}</p>`, 'Weiter', () => nodeDone()); } },
      { text: 'Weitergehen', action: () => nodeDone() }
    ] } },
  u_schleier: { run: () => ({ title: 'Ein Schleier aus Webnebel', portrait: 'keim', bg: 'nebelkamm',
    html: `<p>Eine Zunge des Weißen Webnebels liegt quer über dem Weg, dünn wie Atem. Wer hindurchgeht, hört Stimmen und vergisst kurz, wohin er wollte. Außen herum kostet es einen Tag.</p>`,
    choices: [
      { text: 'Hindurchgehen', meta: 'Ballastkarte „Zweifel“', action: () => { addBallast('zweifel', 'Webnebel-Schleier'); nodeDone(); } }, // [Story] Autoren prüfen: Fundort in der Chronik
      { text: 'Außen herum', meta: '+1 Tag Marsch', action: () => { G.route.extra += 1; nodeDone(); } }
    ] }) },
  u_naegel: { run: () => ({ title: 'Ein Amboss im Schnee', portrait: 'kaelen',
    html: `<p>Halb im Schnee: ein Amboss aus schwarzem Metall, der nicht rostet, und daneben eine Kiste Nägel. Zwergenarbeit, hunderte Jahre alt. Auf der Seite eine Rune, die niemand von euch lesen kann.</p>`,
    choices: [
      { text: 'Am Amboss arbeiten', meta: 'Eine Karte verbessern', action: () => pickCard('Welche Karte schmiedest du um?', c => !c.up && CARDS[c.id].up, i => { G.deck[i].up = true; kartenEreignis(G.deck[i].id, 'up'); addKnowledge('zwergen_amboss'); nodeDone(); }) },
      { text: 'Die Nägel mitnehmen', meta: 'Für die Schlitten: Moral +3', action: () => { changeMorale(3); addKnowledge('zwergen_amboss'); nodeDone(); } }
    ] }) },
  u_wanderer: { run: () => ({ title: 'Ein Wanderhändler', portrait: 'soren',
    html: `<p>Ein Mann mit drei Hunden und einem Schlitten voller Kram. Er hat Wolle, Salz, Brisingteile – und Geschichten, die er umsonst erzählt, damit man bleibt und kauft.</p>`,
    choices: [{ text: 'Handeln', action: () => openShop('wanderer', 'Wanderhändler', 'Er nimmt nur Vorräte. „Silber kann man nicht essen“, sagt er.') }, { text: 'Weiterziehen', red: true, action: () => nodeDone() }] }) },
  u_deserteur: { run: () => ({ title: 'Ein Kind aus Niflheim', portrait: 'ylva',
    html: `<p>In einer Schneehöhle findet Astrid ein Mädchen, vielleicht zehn Jahre alt, mit dem roten Tuch Niflheims um den Hals. Es ist aus einem Schlittentrupp geflohen. „In den Unteren Stollen ist kein Platz mehr“, sagt es. „Wir Kinder schlafen jetzt bei den Kesseln. Wer hustet, muss nach oben.“</p>`,
    choices: [
      { text: 'Sie aufnehmen', meta: '+1 Überlebende · Moral −2 (manche murren)', echo: true, action: () => { G.survivors += 1; changeMorale(-2); G.flags.nifl_kind = true; addKnowledge('niflheim_stollen'); addChronik(`Tag ${G.day}: Ein Kind aus Niflheim schließt sich der Karawane an.`); nodeDone(); } },
      { text: 'Ihr Essen geben und den Weg nach Norden zeigen', meta: '−1 Tag Vorräte', action: () => { G.supplies = Math.max(0, G.supplies - 1); addKnowledge('niflheim_stollen'); nodeDone(); } }
    ] }) },
  u_runenstein: { run: () => ({ title: 'Ein Stein der Asen', portrait: 'torvald',
    html: `<p>Ein Runenstein aus der Zeit vor Ragnarök, golden ausgemalt. Er erzählt von einem Frieden: Die Asen nahmen „Gäste“ aus jedem Volk nach Asgard – Vanen, Zwerge, Riesenkinder –, damit „niemand mehr die Hand gegen die Ordnung erhebe“. Darunter eine Liste von Namen. Einer davon ist Torvalds älterer Bruder.</p>`,
    choices: [
      { text: 'Den Stein umstoßen', meta: 'Moral +4', action: () => { changeMorale(4); addKnowledge('asen_geiseln'); nodeDone(); } },
      { text: 'Die Namen abschreiben', meta: 'Wissen: Die Geiseln der Asen', echo: true, action: () => { addKnowledge('asen_geiseln'); G.flags.namen = true; addChronik(`Tag ${G.day}: Kari schreibt die Namen der Asen-Geiseln ab. Einer ist Torvalds Bruder.`); nodeDone(); } }
    ] }) },
  u_hinterhalt: { run: () => ({ title: 'Hinterhalt', portrait: 'astrid',
    html: `<p>Ein Pfiff, dann Schritte im Schnee. Plünderer ohne Banner, weder Niflheim noch Sippe. Nur Menschen, die Hunger haben und Messer.</p>`,
    choices: [fightChoice({ title: 'Plünderer ohne Banner', enemies: ['pluenderer', 'fackel'], hpBonus: 0.85 })] }) },
  u_quelle: { run: () => ({ title: 'Dampf zwischen den Steinen', portrait: 'keim',
    html: `<p>Aus einer Felsspalte steigt Dampf. Darunter ein Becken mit warmem Wasser, gerade groß genug für zehn Menschen gleichzeitig. Die Alten weinen, als sie die Füße hineinhalten.</p>`,
    choices: [{ text: 'Eine Stunde rasten', meta: '+10 LP · Kranke −3', red: true, action: () => { G.hp = Math.min(maxHpEff(), G.hp + 10); G.sick = Math.max(0, G.sick - 3); nodeDone(); } }] }) },
  u_keimecho: { run: () => ({ title: 'Das Echo des Keims', portrait: 'keim',
    html: `<p>In der Nacht brennt der Keim in deiner Brust so heiß, dass der Schnee um dich schmilzt. Du siehst einen Baum, nicht gewachsen, sondern geschmiedet, mit Wurzeln aus Brising. Dann eine Hand, die eine Schleuse öffnet. Dann Wasser.</p>`,
    choices: [{ text: 'Die Vision festhalten', meta: 'Eine Karte wählen (Elite-Auswahl) · Hitze-Narbe: −2 Max-LP bis zur Rast', action: () => { G.auszehrung = Math.min(30, G.auszehrung + 2); G.hp = Math.min(G.hp, maxHpEff()); openReward(true, () => nodeDone()); } },
      { text: 'Sie loslassen', action: () => nodeDone() }] }) },
  u_arbeiterin: { when: () => G.route.i >= 2, run: () => ({ title: 'Eine Nornen-Arbeiterin', portrait: 'runa',
    html: `<p>Eine Frau in grauer Nornen-Wolle, die Hände vom Pilzanbau verfärbt. Sie war eine von vier in ihrer Kuppel – und die anderen drei wurden ausgewählt. „Eins von vier darf in die Herz-Kuppel“, sagt sie. „Wir haben gelost. Ich habe nicht verloren. Ich bin gegangen, bevor sie es tun konnten.“</p>`,
    choices: [
      { text: 'Sie mitnehmen', meta: '+1 Überlebende · Wissen: Die Quote', echo: true, action: () => { G.survivors += 1; addKnowledge('quote_eins_von_vier'); nodeDone(); } },
      { text: 'Ihr den Weg nach Westen zeigen', meta: 'Wissen: Die Quote', action: () => { addKnowledge('quote_eins_von_vier'); nodeDone(); } }
    ] }) }
};

// Händler auf dem Weg
const ROUTE_SHOPS = {
  robbenjaeger: { title: 'Die Robbenjäger', portrait: 'soren', who: 'Robbenjäger von Hrafnvik',
    html: () => `<p>Drei Boote, kieloben auf dem Eis, darunter ein Lager aus Fell und Tran. Die Robbenjäger von Hrafnvik ${G.flags.soren === 'angeklagt' ? 'wissen, was du mit Soren gemacht hast. Sie verlangen mehr.' : 'kennen die Geschichte von Skjoldvik schon. Sie sind vorsichtig, aber sie handeln.'}</p>`,
    intro: 'Robbenfleisch, Fett, Lederriemen. Und Dinge, die sie aus dem Eis gezogen haben.' },
  schmugglerin: { title: 'Die Schmugglerin am Eisbecken', portrait: 'runa', who: 'Nornen-Schmugglerin',
    html: `<p>In einer Eishöhle sitzt eine Norne ohne Abzeichen zwischen Kisten mit Brisingteilen. Sie verkauft, was die Herz-Kuppel nicht mehr braucht – oder nicht vermisst.</p>${Q('Schmugglerin', 'Verdandi rechnet in Menschen. Ich rechne in Fisch. Wir kommen beide auf dieselbe Zahl.')}`,
    intro: 'Brising, Pilzmehl, Karten aus den Archiven der Nornen.' }
};

// ---------- Szenen ----------
Object.assign(SCENES, {
  weg: () => {
    const r = G.route, legs = ROUTES[r.i], L = LEGS[r.i];
    const A = MAP_NODES.find(n => n.id === L.from), B = MAP_NODES.find(n => n.id === L.to);
    const R = mapRegion(A, B);
    // Etappenkarte (Entwickler, 21.12.2026): eigene, aufgeräumte Karte nur für diese Etappe, wie bei Slay the Spire.
    // Start links, Ziel rechts, jeder Weg eine Reihe von Stationen. Die große Weltkarte liegt nur als dunkler Grund dahinter.
    const n = legs.length, rowY = k => n === 1 ? 40 : 30 + k * (24 / (n - 1)), SA = { x: 8, y: 42 }, SB = { x: 92, y: 42 };
    let svg = '';
    const pins = [];
    legs.forEach((path, k) => {
      const m = path.nodes.length, act = r.p === k, other = r.p !== null && !act;
      const pts = [SA].concat(path.nodes.map((_, j) => ({ x: 24 + (m === 1 ? 26 : j * (52 / (m - 1))), y: rowY(k) })), [SB]);
      svg += `<polyline points="${pts.map(p => p.x + ',' + p.y).join(' ')}" fill="none" stroke="${act ? '#e0632c' : '#d7a65a'}" stroke-width="${act ? 3 : 2}" stroke-dasharray="${act ? '' : '6 6'}" vector-effect="non-scaling-stroke" opacity="${other ? .2 : .85}"/>`;
      pins.push({ x: 50, y: rowY(k) - 7, cls: 'wegname' + (other ? ' faded' : ''), label: `${path.name} · ${path.days + r.extra} Tage`, action: () => { if (r.p === null) { r.p = k; go('weg'); } } });
      path.nodes.forEach((nd, j) => {
        const p = pts[j + 1], T = NODE_TYPES[nd.t];
        const done = act && j < r.n, next = (r.p === null && j === 0) || (act && j === r.n);
        let label = T.label;
        if (nd.t === 'ereignis' && EVENTS[nd.id]) label = 'Ereignis';
        pins.push({ x: p.x, y: p.y, icon: T.icon, cls: 'node t' + (nd.t === '?' ? 'q' : nd.t) + (other ? ' faded' : '') + (next ? ' next' : ''),
          label, done,
          action: () => { if (other || done) return; if (r.p === null) { if (j !== 0) return toast('Wähle zuerst einen Weg.'); r.p = k; return go('weg'); } if (j !== r.n) return toast('Erst der nähere Ort.'); go('knoten'); } });
      });
    });
    [[A, SA], [B, SB]].forEach(([nd, p], k) => pins.push({ x: p.x, y: p.y, icon: k ? '◎' : '●', cls: 'station' + (k ? '' : ' hier'), label: k ? nd.name : 'Ihr seid hier · ' + nd.name, action: () => toast(k ? `Ziel: ${nd.name}` : `Aufbruch: ${nd.name}`) }));
    const etappeBg = `<img class="bg-img" src="${MAP_IMAGE_SRC}" alt="" style="filter:blur(5px) brightness(.32) sepia(.3)"><svg class="etappe-linien" viewBox="0 0 100 100" preserveAspectRatio="none">${svg}</svg>`;
    const ch = [];
    let html;
    if (r.p === null) {
      html = '';   // die Etappenkarte zeigt die Wege schon, kein Erklärsatz nötig
      legs.forEach((path, k) => ch.push({ text: `${path.name} · ${path.days} Tage`, meta: `${path.nodes.map(nd => NODE_TYPES[nd.t].icon + ' ' + NODE_TYPES[nd.t].label).join(' → ')} · ${path.text}`, red: k === 0,
        action: () => { r.p = k; go('weg'); } }));
    } else {
      const path = legs[r.p], days = path.days + r.extra;
      html = `<p><strong>${path.name}</strong> nach ${B.name}: ${days} Tage Marsch, ${G.supplies < days ? `<span class="warn-supply">⚠\uFE0E Vorräte nur für ${G.supplies} Tage</span>` : `Vorräte für ${G.supplies} Tage`}.</p>`;
      if (r.n < path.nodes.length) {
        const nd = path.nodes[r.n];
        ch.push({ text: `Weiter: ${NODE_TYPES[nd.t].icon} ${NODE_TYPES[nd.t].label}`, red: true, action: () => go('knoten') });
        if (r.n === 0) ch.push({ text: 'Doch den anderen Weg nehmen', action: () => { r.p = null; go('weg'); } });
      } else {
        ch.push({ text: 'Nachtlager aufschlagen', meta: supplyMeta(r.i, days - L.days), red: true, action: () => {
          G.leg = { i: r.i, step: 'event', extra: days - L.days }; G.route = null; go(L.scene); } });
      }
    }
    return { bgHTML: etappeBg, mapScene: true, etappe: true, portrait: null, kicker: `WEG · ${A.name.toUpperCase()} → ${B.name.toUpperCase()} · TAG ${G.day}`, title: `Etappe nach ${B.name}`, pins, html, choices: ch };
  },

  knoten: () => {
    const nd = curNode();
    let t = nd.t;
    if (t === '?') {
      const id = resolveUnknown(nd), ev = EVENTS[id].run();
      return Object.assign({ bg: ev.bg || 'marsch', kicker: '? · UNBEKANNT', img: 'ev_' + id }, ev);
    }
    if (t === 'kampf' || t === 'elite') {
      const f = ROUTE_FIGHTS[nd.id];
      const ch = [{ text: t === 'elite' ? (f.jagd || 'Den Bären jagen (Elite)') : 'Kämpfen', meta: t === 'elite' ? 'Harter Kampf · +5 Vorräte · Relikt · seltene Karte' : '', red: true,
        action: () => startFight({ title: f.title, enemies: f.enemies, isElite: t === 'elite', rewards: t === 'elite' ? 'elite' : 'normal', hpBonus: f.hpBonus,
          onWin: () => { if (f.onWin) f.onWin(); if (nd.id !== 'baer') { G.supplies += 2; toast('Beute: +2 Tage Vorräte'); } if (nd.id === 'baer') { G.flags.baer = 'erlegt'; G.supplies += 5; G.relics.push('baerenzahn'); addChronik('Packeis-Wrack: Der Frost-Bär ist erlegt.'); } nodeDone(); } }) }];
      if (t === 'elite') ch.push({ text: 'Der Spur ausweichen', action: () => { if (nd.id === 'baer') G.flags.baer = 'gemieden'; nodeDone(); } });
      return { bg: 'marsch', img: 'ev_' + nd.id, portrait: f.portrait, kicker: `${NODE_TYPES[t].icon} ${NODE_TYPES[t].label.toUpperCase()}`, title: f.title, html: typeof f.html === 'function' ? f.html() : f.html, choices: ch };
    }
    if (t === 'ereignis') return Object.assign({ bg: 'marsch', kicker: '✦ EREIGNIS', img: 'ev_' + nd.id }, EVENTS[nd.id].run());
    if (t === 'haendler') {
      const s = ROUTE_SHOPS[nd.id];
      return { bg: 'marsch', portrait: s.portrait, kicker: '⚖ HÄNDLER', title: s.title, html: typeof s.html === 'function' ? s.html() : s.html,
        choices: [{ text: 'Handeln', action: () => openShop(nd.id, s.who, s.intro) }, { text: 'Weiterziehen', red: true, action: () => nodeDone() }] };
    }
    const RS = (typeof A2_RESTS !== 'undefined' && A2_RESTS[nd.id]) || null;
    if (t === 'rast') return { bg: 'marsch', img: RS ? RS.img : 'ev_quelle', portrait: 'keim', kicker: '♨ RAST', title: RS ? RS.title : 'Die warme Quelle im Geröll',
      html: RS ? RS.html : `<p>Zwischen den Felsblöcken dampft eine Quelle, warm genug für eine ganze Nacht. Zum ersten Mal seit Tagen schläft die Karawane, ohne sich aneinanderzudrängen.</p>`,
      choices: [{ text: 'Rasten', red: true, action: () => openRest({ heal: 18, upgrade: G.companions.includes('odr'), onDone: () => nodeDone() }) }] };
  }
});

// ---------- Tageslicht in den Stationen ----------
// Pro Tag schafft man zwei Orte. Wer mehr sehen will, bleibt einen Tag länger: −1 Tag Vorräte.
function daylightInit(st) { if (!G.daylight || G.daylight.st !== st) G.daylight = { st, left: 2, seen: {} }; }
function daylightPins(st, pins) {
  daylightInit(st);
  const D = G.daylight;
  return pins.map(p => p.free ? p : Object.assign({}, p, { action: () => {
    const k = p.key || p.label;
    if (D.seen[k]) return p.action();
    if (D.left > 0) { D.left--; D.seen[k] = true; return p.action(); }
    if (G.supplies < 1) return toast('Keine Vorräte mehr, um noch einen Tag zu bleiben.');
    openInfo2('Die Sonne sinkt', `<p>Für heute ist es zu spät. Willst du noch einen Tag in ${placeName(st)} bleiben? Dann kannst du zwei weitere Orte besuchen.</p><p>${EFF('−1 Tag Vorräte')} ${EFF('+1 Tag')}</p>`,
      'Einen Tag bleiben', () => { G.supplies -= 1; G.day += 1; D.left = 1; D.seen[k] = true; saveGame(); p.action(); }, 'Nein');
  } }));
}
function daylightLine(st) {
  daylightInit(st);
  const n = G.daylight.left;
  return `<p class="daylight">☀ ${n > 0 ? `Heute noch <strong>${n} ${n === 1 ? 'Ort' : 'Orte'}</strong>` : 'Die Sonne ist untergegangen'} · Ein weiterer Tag kostet 1 Tag Vorräte. Gespräche an einem Ort sind frei.</p>`;
}

// Händler (Hrafnvik, Weg, Unbekanntes, Winterlauf): Vorräte sind die Währung
// 2.0: Karten nach Seltenheit bepreist, Entfernen wird jedes Mal teurer, ein Relikt und ein Trank im Angebot
function openShop(key, who, intro, onClose) {
  key = key || 'hrafnvik'; who = who || 'Tauschhändlerin der Sippen';
  intro = intro || 'Die Händlerin wiegt jede Ware mit der Hand. Bezahlt wird nicht in Silber, sondern in Tagen: Trockenfisch, Gerste, Robbenfett.';
  G.shops = G.shops || {};
  let sh = G.shops[key];
  if (!sh || !sh.picks || typeof sh.picks[0] === 'string') {
    sh = G.shops[key] = { picks: rollRewards('shop'), bought: {}, relic: randomRelic(['common', 'uncommon']), potion: randomPotion() };
  }
  const extra = (key === 'robbenjaeger' && G.flags.soren === 'angeklagt' ? 1 : 0) + (G.winter && G.winter.stufe >= 4 ? 1 : 0);
  const priceOf = id => ({ common: 2, uncommon: 3, rare: 4 }[CARDS[id].rarity] || 2) + extra;
  const can = n => G.supplies >= n;
  const rmCost = G.removeCost || 3;
  window._buy = i => { const p = sh.picks[i]; const cost = priceOf(p.id); if (!can(cost) || sh.bought[i]) return; G.supplies -= cost; sh.bought[i] = true; gainCard(p.id, false, { rune: p.rune, chronik: `${who}: ${CARDS[p.id].name} gegen Vorräte getauscht.` }); saveGame(); openShop(key, who, intro, onClose); };
  window._buyRelic = () => { if (!sh.relic || sh.relicBought || !can(4 + extra)) return; G.supplies -= 4 + extra; sh.relicBought = true; gainRelic(sh.relic); saveGame(); openShop(key, who, intro, onClose); };
  window._buyPotion = () => { if (!sh.potion || sh.potionBought || !can(2) || G.potions.length >= POTION_SLOTS) return; G.supplies -= 2; sh.potionBought = true; gainPotion(sh.potion); saveGame(); openShop(key, who, intro, onClose); };
  const btns = [
    { text: `Karte abgeben (${rmCost} Vorräte)`, disabled: !can(rmCost) || sh.removed, action: () => pickCard('Welche Karte gibst du ab?', () => true, i => { G.supplies -= rmCost; G.removeCost = rmCost + 1; sh.removed = true; const c = G.deck.splice(i, 1)[0]; kartenEreignis(c.id, 'weg', null, `${who}: ${CARDS[c.id].name} abgegeben.`); saveGame(); openShop(key, who, intro, onClose); }) },
    { text: 'Salbe: +12 LP (2 Vorräte)', disabled: !can(2) || sh.salve, action: () => { G.supplies -= 2; sh.salve = true; G.hp = Math.min(maxHpEff(), G.hp + 12); saveGame(); openShop(key, who, intro, onClose); } },
    { text: 'Fertig', red: true, action: () => { closeOverlay('ov-shop'); if (onClose) onClose(); else renderScene(); } }
  ];
  setTimeout(() => coach('handel', TUTORIAL.handel), 50);
  const R = sh.relic && RELICS[sh.relic], P = sh.potion && POTIONS[sh.potion];
  overlay('ov-shop', `${who} · Vorräte: ${G.supplies}`, `<p>${intro || ''} Jeder Tag, den du hier ausgibst, fehlt auf dem Marsch.</p>
    <div class="shopgrid"><div class="cardgrid">${sh.picks.map((p, i) => `<button class="pick ${p.rune ? 'is-rune' : ''}" ${sh.bought[i] || !can(priceOf(p.id)) ? 'disabled' : ''} onclick="window._buy(${i})">${cardHTML({ id: p.id, up: false, rune: p.rune }, 'md')}<div class="note" style="text-align:center">${sh.bought[i] ? 'getauscht' : priceOf(p.id) + ' Vorräte'}</div></button>`).join('')}</div>
    <div class="relic-list">${R ? `<button class="relic-pick" ${sh.relicBought || !can(4 + extra) ? 'disabled' : ''} onclick="window._buyRelic()"><b>Relikt: ${R.name}</b><span>${R.text}</span><em>${sh.relicBought ? 'getauscht' : (4 + extra) + ' Vorräte'}</em></button>` : ''}
    ${P ? `<button class="relic-pick" ${sh.potionBought || !can(2) || G.potions.length >= POTION_SLOTS ? 'disabled' : ''} onclick="window._buyPotion()"><b>Trank: ${P.icon} ${P.name}</b><span>${P.text}</span><em>${sh.potionBought ? 'getauscht' : G.potions.length >= POTION_SLOTS ? 'kein Platz' : '2 Vorräte'}</em></button>` : ''}</div></div>`, btns, true);
}

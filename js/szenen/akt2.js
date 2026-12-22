// Akt II – Der Bruch des Fadens (Tag 33–62). Grundlage: Detaildrehbuch Akt II.
// Ablauf: Titel → Weg → Aquädukt → [Ylva 1] → Weg → Vigrid → Weg → Asen-Wacht (Ort mit Pins) → [Ylva 2] → Weg → Moore
//         → [Verdandi 2] → Basalthöhle (drei Nächte) → Weg → Kliff (Boss, dann Ort mit Pins) → Lager der vier Völker
//         → [Ylva 3] → Wurzelschrein (unmöglicher Kampf, Übergabe, Echo) → Akt-Ende.

const MEHR = (kurz, lang) => `${kurz}<details class="more"><summary>${nachfrage(lang)}</summary>${lang}</details>`;
const SZ = t => `<p class="regie">${t}</p>`;
function a2Step(k) { return (G.a2 && G.a2[k]) || 0; }
// Nächte, die ohne Marsch vergehen (Höhle, Lager): ein Tag und ein Tag Vorräte
const A2_NACHT = { hh: [2, 4, 5], lg: [1, 2, 3] };
function a2Nacht() { G.day += 1; if (G.supplies > 0) G.supplies -= 1; else { changeMorale(-2); G.sick += 1; } }
function a2Next(k, n) { G.a2 = G.a2 || {}; const neu = n === undefined ? a2Step(k) + 1 : n; if ((A2_NACHT[k] || []).includes(neu) && neu > a2Step(k)) a2Nacht();
  G.a2[k] = neu; G.note = {}; G.answer = null; saveGame(); renderScene(); }
function a2Weiter(k, text, meta) { return { text: text || 'Weiter', meta, red: true, action: () => a2Next(k) }; }
function maxHpLoss(n, why) { G.maxHp = Math.max(30, G.maxHp - n); G.hp = Math.min(G.hp, maxHpEff()); if (why) addChronik(`Tag ${G.day}: ${why} (−${n} Max-LP).`); }
function joinComp(k, faction, card, relic) {
  if (!G.companions.includes(k)) G.companions.push(k);
  if (faction && !G.factions.includes(faction)) G.factions.push(faction);
  if (card) gainCard(card, false, { where: 'Gefährte' });
  if (relic) gainRelic(relic);
}
function a2Tote(name, was) { G.a2tote = G.a2tote || []; if (!G.a2tote.some(t => t.name === name)) G.a2tote.push({ name, was }); }
// Lineare Etappe ohne Wegwahl (Sturm, Kliff → Senke → Schrein)
function a2Move(i, then) { const lines = finishLeg(i, 0); G.a2last = lines; if (G.survivors <= 0) return go('verblassen'); go(then); }
// Namen, die im Moor verloren gehen: Ihre Zeile in der Chronik wird ausgekratzt
function vergessen(namen) {
  namen.forEach(n => addChronik(`<span class="vergessen">Tag ${G.day}: ${n}</span>`));
}
function namenZurueck() { G.chronik = G.chronik.map(e => e.replace('class="vergessen"', 'class="zurueck"')); }

const STIMMEN = ['Thora, Garnspinnerin', 'Eirik, der Kesselflicker', 'die alte Gudrun', 'Hakon, sieben Jahre', 'Liv, die Hebamme', 'Orm, Fischer', 'Sigrids Zwillinge'];

Object.assign(STATION_SCENE, { gletschertal: 'a2_aquaedukt', vigridr: 'a2_vigridr', asenwacht: 'a2_asenwacht', moore: 'a2_moor', kliff: 'a2_kliff_ankunft' });
Object.assign(ZS_ROUTE, { 6: 'zs_a2_drill', 7: 'zs_a2_geisel' });

// ==================== Kämpfe, Ereignisse und Händler auf den Wegen ====================
Object.assign(ROUTE_FIGHTS, {
  a2_restwache: { title: 'Verdandis letzte Wache', enemies: ['messingwaechter', 'sonde'], portrait: 'runa',
    html: () => `<p>Am Kraterrand stehen zwei Maschinen, die niemand zurückgerufen hat. Ein Brising-Wächter mit Lampen statt Augen und eine Faden-Sonde, die an drei Fäden über ihm hängt.</p>${G.flags.runa_trust ? Q('Runa', 'Die zählen noch. Sie wissen nicht, dass es nichts mehr zu zählen gibt.') : ''}` },
  a2_jaeger: { title: 'Hrimnirs Jäger', enemies: ['hrimnirs_jaeger', 'hrimnirs_jaeger'], portrait: 'astrid',
    html: `<p>Am Rohrweg liegt Ruß im Schnee. Zwei Jäger aus Niflheim wärmen sich am Brising, die Armbrüste quer über den Knien. Sie haben auf euch gewartet.</p>${Q('Astrid', 'Jäger, keine Plünderer. Die zählen ihre Bolzen.')}` },
  a2_nebelvorhut: { title: 'Was zwischen den Pfählen geht', enemies: ['nebelgaenger', 'hrimnirs_jaeger'], portrait: 'halfdan',
    html: `<p>Zwischen den Pfählen vor der Asen-Wacht klirren Ketten, obwohl kein Wind geht. Eine Gestalt ohne Gesicht steht dort, und ein Jäger aus Niflheim, der sie nicht sieht und trotzdem vor ihr zurückweicht.</p>` },
  a2_moorjaeger: { title: 'Jäger am Bohlenweg', enemies: ['hrimnirs_jaeger', 'kampfhund'], portrait: 'astrid',
    html: `<p>Auf dem Bohlenweg liegt eine Hundeleine. Dann der Hund. Dann der Mann, der sie hält.</p>` },
  a2_brillen: { title: 'Die Brising-Brillen', enemies: ['messing_brille', 'messing_brille'], portrait: 'kaelen',
    html: `<p>Zwei Männer mit Brisingbrillen vor den Augen sitzen auf einem umgekippten Schlitten. Nornen-Plünderer, die für keine Kuppel mehr arbeiten. Ihre Hände sind schneller als ihre Augen.</p>` },
  a2_rudel: { title: 'Wolfsgrund · Der graue Leitwolf', enemies: ['leitwolf', 'frostwolf', 'frostwolf'], elite: true, portrait: 'astrid',
    html: `<p>Im Talgrund stehen sie schon, bevor ihr sie hört. Ein Leitwolf, grau wie Asche, und zwei Wölfe an seinen Flanken. Sie haben gelernt, dass Karawanen langsam sind.</p>` }
});

Object.assign(EVENTS, {
  a2_rinne: { run: () => ({ title: 'Die Schmelzrinne', portrait: 'halfdan',
    html: `<p>Aus dem Krater läuft warmes Wasser in eine Rinne, die bis ins Tal hinunter nicht gefriert. An ihren Rändern wächst Moos. Grünes Moos. Die Kinder knien sich davor wie vor etwas Heiligem.</p>${Q('Jon', 'Es ist nur Moos. Aber ich habe es seit vierzig Jahren nicht gesehen.')}`,
    choices: [
      { text: 'Einen Tag an der Rinne bleiben', meta: 'Kranke −4 · Moral +4 · +1 Tag', action: () => { G.sick = Math.max(0, G.sick - 4); changeMorale(4); G.route.extra += 1; nodeDone(); } },
      { text: 'Wasser schöpfen und weiter', meta: '+2 Tage Vorräte', action: () => { G.supplies += 2; nodeDone(); } }
    ] }) },
  a2_schwerter: { run: () => ({ title: 'Die Schwertreihen', portrait: G.flags.saved_bror ? 'bror' : 'astrid',
    html: `<p>Auf Vigrid stehen Schwerter in Reihen, die Spitzen im Boden, die Griffe nach oben, als hätte jemand ein Heer aufgestellt und dann vergessen. Rost hat sie zusammengebacken. Zwischen ihnen liegt nichts. Keine Knochen. Niemand ist hier gestorben.</p>${G.flags.saved_bror ? Q('Bror', 'Hier haben wir gewartet. Niemand kam.') : ''}`,
    choices: [
      { text: 'Gute Klingen herausbrechen', meta: 'Eine Angriffskarte verbessern', action: () => { const i = G.deck.findIndex(c => !c.up && CARDS[c.id].type === 'Angriff' && CARDS[c.id].up); if (i >= 0) { G.deck[i].up = true; kartenEreignis(G.deck[i].id, 'up', 'Vigrid'); toast(`${CARDS[G.deck[i].id].name} verbessert`); } nodeDone(); } }, // [Story] Autoren prüfen: Fundort in der Chronik
      { text: 'Sie stehen lassen', meta: 'Moral +2', action: () => { changeMorale(2); nodeDone(); } }
    ] }) },
  a2_torf: { run: () => ({ title: 'Die alten Torfstiche', portrait: 'astrid',
    html: `<p>In den alten Torfstichen liegt getrockneter Torf in Stapeln, als hätte jemand nur kurz Pause gemacht. Vierzig Jahre Pause. Er brennt, langsam und rußig, aber er brennt.</p>`,
    choices: [
      { text: 'Torf auf die Schlitten laden', meta: 'Kranke −3 · −1 Tag Vorräte (Platz)', action: () => { G.sick = Math.max(0, G.sick - 3); G.supplies = Math.max(0, G.supplies - 1); nodeDone(); } },
      { text: 'Eine Nacht am Torffeuer', meta: 'Heile 12 LP', action: () => { heal12(); nodeDone(); } }
    ] }) },
  a2_wal: { run: () => ({ title: 'Das Walgerippe', portrait: 'astrid',
    html: `<p>Ein Walgerippe ragt aus dem Eis, die Rippen hoch wie Masten. Zwischen den Knochen liegen Robben, dort ist es windstill. Sie sind fett und haben noch nie einen Menschen gesehen.</p>${Q('Jon', 'Mein Großvater hat den letzten lebenden gesehen. Seitdem keiner mehr.')}${Q('Astrid', 'Ein Gerippe voller Robben reicht für einen Monat. Wenn wir sie tragen können.')}`,
    choices: [
      { text: 'Robben schlagen, Fleisch und Tran schneiden', meta: '+6 Tage Vorräte · +1 Tag', action: () => { G.supplies += 6; G.route.extra += 1; nodeDone(); } },
      { text: 'Nur Tran für die Lampen', meta: '+2 Tage Vorräte · Karte „Tranlampe“', action: () => { G.supplies += 2; gainCard('tranlampe', false, { where: 'Ereignis' }); nodeDone(); } }
    ] }) },
  // Unbekanntes in Akt II
  u_a2_kind: { when: () => G.station >= 5, run: () => ({ title: 'Ein Kind aus Niflheim', portrait: 'halfdan',
    html: `<p>Im Schnee sitzt ein Junge, vielleicht acht, in einem Mantel aus Robbenfell, der ihm bis zu den Knöcheln geht. Er sagt seinen Namen nicht. Er sagt nur: „Kessel drei.“ Dann sagt er es noch einmal, als hätte er Angst, es zu vergessen.</p>`,
    choices: [
      { text: 'Ihn mitnehmen', meta: 'Leute +1 · Moral +3 · −1 Tag Vorräte', action: () => { G.survivors += 1; changeMorale(3); G.supplies = Math.max(0, G.supplies - 1); G.flags.a2_kind = true; addChronik(`Tag ${G.day}: Ein Junge aus Kessel drei geht mit der Karawane.`); nodeDone(); } },
      { text: 'Ihm Essen geben und ihn nach Süden schicken', meta: '−1 Tag Vorräte', action: () => { G.supplies = Math.max(0, G.supplies - 1); nodeDone(); } }
    ] }) },
  u_a2_schlitten: { when: () => G.station >= 5, run: () => ({ title: 'Ein Brising-Schlitten', portrait: 'kaelen',
    html: `<p>Ein Brising-Schlitten der Nornen, umgestürzt, die Kufen in der Luft. Kein Zugtier, kein Fahrer. In der Ladung: Pilzmehl, Lampenöl und eine Kiste mit Siegel.</p>`,
    choices: [
      { text: 'Die Kiste aufbrechen', meta: 'Ein Relikt · die Nornen werden davon hören', action: () => { const r = randomRelic(['common', 'uncommon']); if (r) { gainRelic(r); toast(`Relikt: ${RELICS[r].name}`); } G.flags.a2_siegel = true; nodeDone(); } },
      { text: 'Nur das Mehl nehmen', meta: '+3 Tage Vorräte', action: () => { G.supplies += 3; nodeDone(); } }
    ] }) },
  u_a2_eidstein: { when: () => G.station >= 5, run: () => ({ title: 'Ein Eidstein', portrait: 'astrid',
    html: `<p>Ein Eidstein der Vanen, älter als Skjoldvik. In den Stein sind Hände gemeißelt, eine über der anderen. Astrid legt ihre Hand in eine davon. Sie passt.</p>${Q('Astrid', 'Mein Großvater hat hier geschworen. Ich wusste nicht, dass es diesen Stein wirklich gibt.')}`,
    choices: [
      { text: 'Einen Schwur erneuern', meta: 'Eine Karte entfernen', action: () => openRemove(() => nodeDone()) },
      { text: 'Die Hände abzeichnen', meta: 'Moral +3', action: () => { changeMorale(3); nodeDone(); } }
    ] }) },
  u_a2_rabe: { when: () => G.station >= 5, run: () => ({ title: 'Ein Runen-Rabe', portrait: 'keim',
    html: `<p>Ein Rabe aus Brising und Federn landet auf dem vordersten Schlitten. Er trägt keinen Brief. Er sieht dich nur an, lange, als würde er dich auswendig lernen. Dann fliegt er nach Süden, zu Hrimnirs Feuern.</p>`,
    choices: [
      { text: 'Ihn fliegen lassen', meta: 'Moral +1', action: () => { changeMorale(1); nodeDone(); } },
      { text: 'Ihn vom Himmel holen', meta: 'Eine seltene Karte wählen · Hrimnir verliert ein Auge', action: () => { G.flags.a2_rabe = true; openReward('boss', () => nodeDone(), 'Was der Rabe trug'); } }
    ] }) }
});
UNKNOWN_POOL.push('u_a2_kind', 'u_a2_schlitten', 'u_a2_eidstein', 'u_a2_rabe');
function heal12() { G.hp = Math.min(maxHpEff(), G.hp + 12); }
// Entfernen ohne Händler (Eidstein)
function openRemove(done) {
  window._rm = i => { closeOverlay('ov-rm'); if (i !== null) { const c = G.deck.splice(i, 1)[0]; kartenEreignis(c.id, 'weg'); toast(`${CARDS[c.id].name} entfernt`); } saveGame(); done(); };
  overlay('ov-rm', 'Eine Karte entfernen', `<div class="cardgrid">${G.deck.map((c, i) => `<button class="pick" onclick="window._rm(${i})">${cardHTML(c, 'md')}</button>`).join('')}</div>`,
    [{ text: 'Keine', action: () => window._rm(null) }], true);
}

Object.assign(ROUTE_SHOPS, {
  a2_ueberlaeufer: { title: 'Die Überläuferin', portrait: 'runa', who: 'Nornen-Überläuferin',
    html: `<p>Eine Norne mit einem Bündel auf dem Rücken holt euch in der Rinne ein. Sie hat die Herz-Kuppel verlassen, nachdem Verdandi die Riegel schloss. „Ich tausche“, sagt sie. „Ich habe Dinge, die da drin niemand mehr braucht.“</p>`,
    intro: 'Brising, Pilzmehl, ein paar Karten aus dem Archiv.' },
  a2_torfhaendler: { title: 'Der Torfstecher', portrait: 'halfdan', who: 'Torfstecher der Moore',
    html: `<p>In einer Hütte aus Torfsoden sitzt ein alter Mann, der nie fortgegangen ist. „Das Moor lässt mich in Ruhe“, sagt er. „Ich habe keinen Namen mehr, den es rufen könnte.“</p>`,
    intro: 'Torf, Trockenfleisch, Dinge, die das Moor ausgespuckt hat.' },
  a2_tribut: { title: 'Die Tributkammer', portrait: 'halfdan', who: 'Tributkammer der Asen', html: '', intro: 'Asen-Ringe gegen das, was ihr tragen könnt.' },
  a2_kueste: { title: 'Die Ruderhalle', portrait: 'freja', who: 'Händler der Sippen', html: '', intro: 'Fisch, Tran, Robbenleder. Bezahlt wird in Tagen.' }
});
const A2_RESTS = { a2_bootshaus: { title: 'Das Bootshaus am Eis', img: 'a2_kliff_halle',
  html: `<p>Ein halb eingestürztes Bootshaus am Ufer, das Dach ein umgedrehter Rumpf. Drinnen ist es windstill. Zum ersten Mal seit dem Krater schläft die Karawane unter einem Dach.</p>` } };

// ==================== Szenen ====================
Object.assign(SCENES, {
  // ---------- Titelkarte ----------
  a2_titel: () => ({ bg: 'reise_garten', img: 'reise_garten', portrait: 'kaelen', kicker: 'AKT II', title: 'Der Bruch des Fadens',
    html: `<p class="zs-intro">Tag ${G.day}. Hinter euch schließt Verdandi die Riegel der Herz-Kuppel. Vor euch liegt das Niemandsland und, irgendwo dahinter, der Wurzelschrein, um den Hrimnir einen Kreis gezogen hat.</p>
      <p>Am Kraterrand dürft ihr einen Tag lang ruhen. Der Fels ist warm. Die Kranken schlafen, die Kinder spielen zum ersten Mal seit Tagen. Kari sitzt abseits und legt die Hand auf die Brust. Der Keim schlägt schneller als sonst.</p>
      ${G.flags.runa_trust ? '<p>Im Schnee hinter euch steht eine einzelne Gestalt mit einem Brising-Astrolabium und wartet, bis ihr aufbrecht.</p>' : ''}`,
    choices: [{ text: 'Aufbrechen nach Osten', meta: 'Rast am Kraterrand: Auszehrung endet, +15 LP', red: true, action: () => {
      // Aufenthalt am Spiegel-See (Tag 30–32, Drehbuch b1): schon vor „Ende Akt I“ verbucht, hier nur für alte Spielstände. Die Tage werden nicht mehr zurückgestellt.
      G.flags.akt2 = true; aufenthalt(5); G.station = 5; G.caravanActive = true; restAt(); G.hp = Math.min(maxHpEff(), G.hp + 15);
      addChronik(`Tag ${G.day}: Die Karawane verlässt den Spiegel-See nach Osten. Akt II beginnt.`);
      openReward('boss', () => startRoute(5), 'DER SCHILDWÄCHTER IST GEFALLEN'); } }] }),

  // ---------- Nachtlager der Etappen ----------
  a2_nacht1: () => legScene(5, { title: 'Die Wärme der anderen', portrait: 'halfdan',
    html: `<p>Hinter dem Kraterrand fällt das Land ab in ein Tal aus blauem Eis. Darüber, auf Basaltpfeilern, läuft ein Rohr aus Brising, so dick wie ein Schlitten. Es summt. In der Nacht schmiegen sich die Menschen daran wie an einen Ofen.</p>
      ${Q('Jon', 'Fühlt sich an wie Sommer. Fühlt sich an wie gestohlen.')}`, choices: [] }),
  a2_nacht2: () => legScene(7, { title: 'Jons Leder', portrait: 'halfdan',
    html: `<p>Jon sitzt am Feuer und schreibt Namen auf ein Stück Leder, in dem er sonst seine Kräuter wickelt. Wer gestorben ist, wer krank ist, wer noch lebt. Er schreibt langsam, damit er keinen vergisst.</p>
      ${Q('Jon', 'Die Chronik schreibt, was passiert ist. Ich schreibe, wer dabei war. Das ist nicht dasselbe.')}`,
    choices: [
      { text: 'Ihm die Namen ansagen, die er nicht kennt', meta: 'Moral +2 · wirkt im Moor', echo: true, action: () => { G.flags.a2_leder = true; changeMorale(2); legDone(); } },
      { text: 'Schlafen gehen', action: () => legDone() }
    ] }),
  a2_nacht3: () => legScene(6, { title: 'Ketten im Wind', portrait: 'astrid',
    html: `<p>Vor der Asen-Wacht steht ein Wald aus Pfählen, an denen Ketten hängen. Nachts klirren sie, auch wenn kein Wind geht. Astrid hält Wache und dreht dem Pfahlwald nicht den Rücken zu.</p>
      ${Q('Astrid', 'Die Asen haben nichts gebaut, das nur einem Zweck dient. Diese Ketten haben Menschen gehalten. Und sie haben gesungen, damit die anderen es hören.')}`, choices: [] }),
  a2_nacht4: () => legScene(8, { title: 'Stimmen im Nebel', portrait: 'keim',
    html: `<p>Der Nebel liegt flach über dem Moor wie Laken auf einer Leine. Wer stehen bleibt, versinkt bis zum Knöchel. In der Nacht hören die Wachen Namen aus den Nebelfeldern. Nicht geschrien. Gesagt. Wie man jemanden ruft, der im Nebenzimmer sitzt.</p>`, choices: [] }),
  a2_nacht5: () => legScene(10, { title: 'Fackelpfähle', portrait: 'astrid',
    html: `<p>Am Horizont, über dem Eismeer, brennen Fackeln auf Pfählen. Astrid steht lange da und sieht hinüber. Sie sagt nichts. Erst als du sie fragst, sagt sie: „Ich kenne das Kliff. Ich war einmal dort. Vor vierzehn Jahren.“ Dann sagt sie wieder nichts.</p>`, choices: [] }),

  // ==================== SZENE 1 · DAS AQUÄDUKT ====================
  a2_aquaedukt: () => {
    const s = a2Step('aq'), runaDa = !!G.flags.runa_trust;
    const head = { bg: 'a2_aquaedukt', kicker: `GLETSCHERTAL · AQUÄDUKT · TAG ${G.day}` };
    if (s === 0) { a2Tote('Ivar', 'Schlief am warmen Rohr ein und wachte nicht mehr auf. Inga schimpfte weiter mit ihm.');
      return Object.assign(head, { bg: 'zs_a2_morgen', img: 'zs_a2_morgen', portrait: 'halfdan', title: 'Was andere haben',
        html: `<p>Drei Tage nach dem Ausbruch. Die Karawane schläft im Windschatten eines riesigen Rohrs, das summt wie ein Bienenstock. Wer die Hand auflegt, spürt Wärme.</p>
          <p>Am Morgen wacht Ivar nicht auf. Inga schimpft weiter mit ihm, dass er aufstehen soll, die Schlitten warten, bis Jon sie wegführt. Danach sagt sie nichts mehr.</p>
          ${SZ('Zum ersten Mal ist Wärme etwas, das andere haben.')}`,
        choices: [a2Weiter('aq', 'Weiter')] }); }
    if (s === 1) return Object.assign(head, { portrait: 'keim', title: 'Die Rohre reißen',
      html: `<p>In der Nacht knallt eine Niete. Dann eine zweite. Dampf schießt aus dem Rohr, das Eis darunter zischt. Karis Keim schlägt schneller, je näher er dem Rohr kommt. Er fühlt es, bevor er es versteht: Das Brising antwortet ihm.</p>
        <p>Auf dem Wartungssteg über euch steht eine junge Frau in grauer Nornen-Wolle. Neben ihr zwei Brising-Wächter mit Lampen statt Augen.</p>`,
      choices: [a2Weiter('aq', runaDa ? 'Runa' : 'Die Norne auf dem Steg')] });
    if (s === 2) return Object.assign(head, { portrait: 'runa', title: 'Runa auf dem Steg',
      html: runaDa
        ? `${Q('Runa', 'Hier. Leg die Hand drauf. Spürst du das Zittern? Das bist du. Seit gestern schlägt das Rohr im Takt deines Herzens.')}${Q('Kari', 'Und Verdandi weiß das.')}${Q('Runa', 'Sie hat es mir beigebracht. Sie wird zwei Wächter schicken, die nicht fragen.')}`
        : `${Q('Runa', 'Bleib stehen. Noch drei Schritte, und die Leitung nach Kammer neun reißt.')}${Q('Kari', 'Ich habe sie nicht angefasst.')}${Q('Runa', 'Du musst sie nicht anfassen. Du <em>bist</em> zu warm. Das Brising dehnt sich, wenn du vorbeigehst. Wir haben das berechnet, als ihr am See wart. Verdandi hat es berechnet.')}${Q('Astrid', 'Dann rechnet mit uns. Wir laufen seit dreißig Tagen.')}${Q('Runa', 'Fünfhundert Menschen hängen an diesem Rohr. Wenn es platzt, sterben sie langsam. Dämpf den Funken, Vanen-Junge. Nur bis ihr über dem Pass seid.')}`,
      choices: [
        { text: 'Den Funken dämpfen', meta: 'Kari −6 Max-LP bis zum Ende des Akts · kein Kampf · Relikt „Runas Rechenstab“', echo: true, action: () => {
          G.flags.a2_gedaempft = true; maxHpLoss(6, 'Am Aquädukt dämpft Kari den Funken'); gainRelic('runas_rechenstab'); a2Next('aq', 4); } },
        { text: 'Nicht dämpfen, kämpfen', meta: 'Kampf auf dem Steg · Gedämpft: jede Hitze zählt doppelt, über 3 platzt ein Rohr', red: true, echo: true, action: () => {
          G.flags.a2_gedaempft = false; G.flags.a2_rohre = 0;
          startFight({ title: 'Der Kampf auf dem Steg', enemies: ['messingwaechter', 'messingwaechter'], isElite: true, rewards: 'elite', gedaempft: true,
            onWin: () => a2Next('aq', 3) }); } }
      ] });
    if (s === 3) { const r = G.flags.a2_rohre || 0;
      return Object.assign(head, { portrait: 'runa', title: 'Nach dem Kampf',
        html: `<p>Die Wächter liegen auf dem Steg, die Lampen erloschen. ${r ? `Unter euch zischt es an ${r} Stellen. ${r} Rohre sind geplatzt. Kari sieht es nicht. Runa schon. Sie zählt still mit, mit den Lippen, wie ein Kind beim Rechnen.` : 'Kein Rohr ist geplatzt. Runa sieht dich an, als hätte sie mit etwas anderem gerechnet.'}</p>
          ${r ? EFF(`−${r * 5} Überlebende der Nornen, am anderen Ende des Rohrs`) : ''}`,
        choices: [a2Weiter('aq')] }); }
    if (s === 4) return Object.assign(head, { portrait: 'runa', title: 'Der Blindfleck',
      html: `${SZ('Runa hält einen Brisingstab an Karis Brust. Das Brising läuft schwarz an.')}
        ${Q('Runa', MEHR('Fünf Winter.', 'Der Webstuhl soll den Keim im Brising festhalten. Hundert Winter Wärme. Aber Brising leitet. Es saugt. Nach fünf Wintern wäre dein Funke Schlacke. Ein Stück schwarzes Glas in einer Kuppel voller Toter. Sie hat die Biologie nicht in die Gleichung genommen. Sie hat <em>dich</em> nicht in die Gleichung genommen.'))}
        ${Q('Kari', 'Hast du es ihr gesagt?')}${Q('Runa', 'Zweimal. Beim zweiten Mal hat sie meine Tafel ins Wasser geworfen.')}
        ${G.flags.kuppel === 'verschont' ? Q('Runa', 'Ihr habt die Kuppel am Kraterrand nicht geplündert. Ich weiß das, weil ich nachgezählt habe. Vierzig Decken. Alle noch da.') : G.flags.kuppel === 'gepluendert' ? Q('Runa', 'Die Decken aus Kuppel drei trägt euer Mädchen da hinten. Ich habe sie selbst gewebt.') + SZ('Pause.') + Q('Runa', 'Sie stehen ihr.') : ''}
        ${Q('Runa', 'Ich komme mit. Nicht für dich. Für das Rohr nach Kammer neun. Irgendwer muss sie retten, bevor sie es selbst tut.')}`,
      choices: [{ text: 'Runa aufnehmen', meta: 'Runa wird Gefährtin · Karte „Gegenrechnung“ · Nornen-Karten', red: true, action: () => {
        joinComp('runa', 'nornen', 'gegenrechnung');
        addChronik(`Tag ${G.day} · Aquädukt: ${G.flags.a2_gedaempft ? 'Kari dämpft den Funken.' : `Kampf auf dem Steg. ${G.flags.a2_rohre || 0} Rohre platzen.`} Runa schließt sich der Karawane an.`);
        addKnowledge('runa_blindfleck'); a2Next('aq', 5); } }] });
    // Lager am Aquädukt
    return Object.assign(head, { portrait: 'runa', title: 'Am warmen Rohr',
      html: `<p>Runa hat das Rohr an einer Stelle aufgeschraubt, wo es niemandem schadet. Ein Faden warmer Luft zieht über das Lager. ${G.flags.a2_gedaempft ? 'Kari fühlt sich an wie ein Ofen, dessen Klappe jemand zugedrückt hat.' : ''}</p>`,
      choices: [
        { text: G.flags.rest_aq ? 'Am Rohr gerastet ✓' : 'Am Rohr rasten', done: G.flags.rest_aq, action: () => { if (G.flags.rest_aq) return toast('Ihr habt hier schon gerastet.'); openRest({ heal: 18, upgrade: true, onDone: () => { G.flags.rest_aq = true; renderScene(); } }); } },
        ask('„Wofür wurde das Rohr gebaut?“', 'q_aq_rohr', 0, () => setNote('aq', `${Q('Runa', MEHR('Für die Wurzel. Nicht für uns.', 'Das Rohr ist älter als jede Kuppel. Die ersten Nornen trugen das Wasser aus Urds Brunnen in Eimern zum See und gossen es in den Schacht, jeden Tag, damit die Wurzel nicht fault. So steht es in der Edda, und so haben wir es zweitausend Jahre gemacht. Dann kam der Steinkanal, dann das Brising. Seit vierzig Jahren heizen wir damit Kammer neun. Jeder Becher, den wir abzweigen, fehlt da unten.'))}${Q('Kari', 'Und die Wurzel?')}${Q('Runa', 'Jedes Jahr kommt das Wasser ein wenig kälter an. Ich habe es gemessen. Verdandi auch. Sie sagt es nur niemandem.')}`)),
        ask('„Wer ist Skuld?“', 'q_aq_skuld', 0, () => setNote('aq', `${Q('Runa', MEHR('Die Letzte, die sehen konnte.', 'Sie sitzt unter dem Glas vor dem Webstuhl und schaut hinein, jeden Tag, seit vierzig Jahren. Er webt nur noch Löcher. Sie sieht nichts mehr. Manchmal lacht sie, wenn ein Faden reißt.'))}${Q('Runa', 'Als du durch die Kuppel gegangen bist, hat sie den Kopf gedreht. Zum ersten Mal seit ich lebe.')}`)),
        { text: 'Weiter zur Asen-Wacht', meta: 'Wegwahl auf der Karte', red: true, action: () => departOrWarn(6, () => startRoute(6), 'rest_aq') }
      ] });
  },

  // ==================== SZENE 2 · VIGRID ====================
  a2_vigridr: () => {
    const s = a2Step('vg'), versch = G.flags.ylva === 'verschont';
    const head = { bg: 'a2_vigridr', kicker: `VIGRID · DIE ZERBROCHENE BRÜCKE · TAG ${G.day}` };
    const zaehler = '<p class="armbrust">◎ 20 Armbrüste auf der anderen Seite</p>';
    if (s === 0) return Object.assign(head, { portrait: G.flags.saved_bror ? 'bror' : 'astrid', title: 'Niemandsland',
      html: `<p>Vigrid ist das Feld, auf dem Ragnarök hätte stattfinden sollen. Es ist leer. Verrostete Schwerter stehen in Reihen, als hätte jemand die Schlacht aufgestellt und dann vergessen.</p>
        ${G.flags.saved_bror ? Q('Bror', 'Hier haben wir gewartet. Niemand kam.') + `<p>Bror findet auf dem Feld ein Asen-Schwert, so groß wie er. Er nimmt es nicht.</p>${Q('Bror', 'Das war nicht für uns gemacht. Das war gegen uns gemacht.')}` : ''}`,
      choices: [a2Weiter('vg', 'Zur Brücke')] });
    if (s === 1) return Object.assign(head, { portrait: 'ylva', title: 'Das Banner',
      html: `<p>Der einzige Übergang über den gefrorenen Fluss ist eine Steinbrücke der Asen. In der Mitte ist sie eingestürzt. Eine Lücke von zwölf Schritt, darunter schwarzes Eis.</p>
        <p>Auf der anderen Seite: Hrimnirs Vorhut. Zwanzig Armbrüste. Vorne eine junge Frau mit rotem Tuch am Arm.</p>${zaehler}
        <p>Zum ersten Mal sprechen Kari und Ylva miteinander. Sie rufen, weil zwölf Schritt Abgrund zwischen ihnen liegen.</p>`,
      choices: [a2Weiter('vg', 'Rufen')] });
    if (s === 2) return Object.assign(head, { portrait: 'ylva', title: 'Über die Lücke',
      html: `${Q('Ylva', 'Du bist der Träger.')}
        ${versch ? Q('Kari', 'Und du bist die, die nicht geschossen hat.') : Q('Kari', 'Und du bist die, die unseren letzten Schlitten getroffen hat.') + Q('Ylva', 'Das Pferd. Nicht den Schlitten.') + SZ('Pause.') + Q('Ylva', 'Die Menschen darin sind trotzdem gestorben.')}
        ${Q('Ylva', 'Ich will nichts von dir, Vanen. Ich will nur das, was in dir glüht. Es gibt einen Jungen in Kessel drei, der jeden Tag ein Wort vergisst. Gib mir den Funken, und er behält die übrigen.')}
        ${Q('Kari', 'Und meine Leute?')}${Q('Ylva', 'Deine Leute hatten vierzig Jahre Sommer. Meine hatten vierzig Jahre Waage.')}
        ${Q('Astrid', 'Sie hat recht. Das ist das Schlimmste daran.')}
        ${Q('Kari', 'Wenn ich ihn herausreiße, stirbt er. Und ich mit ihm. Dann hat niemand mehr Wärme. Nicht dein Bruder, nicht meine Leute.')}
        ${Q('Ylva', 'Das sagt Hrimnir nicht.')}${Q('Kari', 'Hrimnir hat es auch nicht versucht.')}${zaehler}`,
      choices: [a2Weiter('vg')] });
    if (s === 3) return Object.assign(head, { portrait: 'ketill', title: 'Ylvas Befehl',
      html: `${Q('Egil', 'Sie stehen wie Schafe auf dem Eis. Ein Befehl.')}
        ${versch ? Q('Ylva', 'Wir ziehen ab.') + Q('Egil', 'Hrimnir wird fragen, warum.') + Q('Ylva', 'Dann sag ihm: Die Brücke war kaputt.') + SZ('Ihre Männer murren. Einer spuckt in den Schnee.')
          : SZ('Ylva hebt die Armbrust. Lange. Dann senkt sie sie.') + Q('Ylva', 'Nicht hier. Nicht über einem Abgrund, in den die Toten fallen und keiner sie findet.') + SZ('Der Rückzug wirkt wie Härte, nicht wie Gnade.')}
        <p>Die Reiter wenden. Ylva als Letzte.</p>`,
      choices: [
        { text: '„Wie heißt er? Dein Bruder.“', meta: 'wirkt in der Basalthöhle', echo: true, action: () => { G.flags.a2_toke_name = true; G.a2.vg = 4; saveGame(); setNote('vg', `<p>Ylva bleibt stehen. Sie dreht sich nicht um.</p>${Q('Ylva', 'Pelle.')}`); } },
        { text: '„Sag Hrimnir, ich komme nicht.“', meta: 'Hrimnir verdoppelt die Jäger · ein Kampf mehr vor den Mooren', echo: true, action: () => { G.flags.a2_trotz = true; G.a2.vg = 4; saveGame(); setNote('vg', `<p>Egil grinst. Ylva sagt nichts.</p>`); } },
        { text: 'Schweigen', action: () => { G.a2.vg = 4; saveGame(); setNote('vg', '<p>Die Reiter verschwinden im Nebel.</p>'); } }
      ] });
    // s 4–8: Das Duell auf dem Eis (Drehbuch b2, Szene 2). Bis zum Abbruch ist er für Kari nur „der Alte“.
    if (s === 4) return Object.assign(head, { portrait: 'ylva', title: 'Der Alte',
      html: `<p>Nur ein alter Mann wendet nicht. Er steigt vom Schlitten, legt den Mantel in den Schnee und geht mit zwei Männern über das Eis unter der Brücke, langsam, als wüsste er genau, wo es trägt.</p>
        ${Q('Ylva', 'Alter! Das ist nicht der Befehl!')}${Q('Der Alte', 'Ich habe dreiundsiebzig Winter keine Befehle gebraucht, Mädchen. Ich brauche Saft.')}`,
      choices: [{ text: 'Ihm auf dem Eis entgegengehen', meta: 'Mini-Boss · Galdr: Er nimmt dir deine teuerste Karte', red: true,
        action: () => startFight({ title: 'Das Duell auf dem Eis', enemies: ['eisgaenger', 'hallvard', 'eisgaenger'], isElite: true, rewards: 'none',
          onWin: () => a2Next('vg', 5) }) }] });
    if (s === 5) return Object.assign(head, { portrait: 'kaelen', title: 'Das Lied',
      html: `<p>Der Kampf hält an. Der Keim glüht so hell, dass der Schnee rot wird. Kari summt eine Melodie, ohne es zu merken.</p>
        ${Q('Der Alte', 'Wo hast du das Lied her?')}${Q('Kari', 'Ich weiß es nicht. Ich hatte es schon immer.')}
        ${Q('Der Alte', MEHR('Sie hat es gesungen. In der Nacht, in der der Baum brannte.', 'In der Mulde, mitten in der Glut.'))}
        ${SZ('Er sieht Kari ins Gesicht, lange.')}${Q('Der Alte', 'Bei allen toten Göttern. Du hast Gydas Gesicht.')}`,
      choices: [a2Weiter('vg', '„Wer bist du?“')] });
    if (s === 6) return Object.assign(head, { portrait: 'kaelen', title: 'Der Name',
      html: `${Q('Hallvard', 'Hallvard, Sohn des Ulf. Torvalds Bruder.')}${SZ('Pause.')}${Q('Hallvard', 'Und dein Vater.')}
        <p>Kari versteht nicht sofort. Dann sieht er auf den Speer. Die Runen glühen noch.</p>
        ${G.flags.a2_einherjar ? Q('Kari', 'Der Tote in der Gruft trug deinen Ring.') + Q('Hallvard', 'Ich habe ihn einem Sterbenden gegeben, damit niemand nach mir sucht.') : ''}
        ${Q('Hallvard', 'Ich wollte tot sein. Es war einfacher, als dein Vater zu sein.')}`,
      choices: [a2Weiter('vg', '„Du warst in Skjoldvik.“')] });
    if (s === 7) return Object.assign(head, { portrait: 'kaelen', title: 'Das Tor',
      html: `${Q('Kari', 'Du warst am Tor. Du hast den Stoßtrupp geführt.')}
        ${Q('Hallvard', 'Ich habe das Tor genommen. Ein alter Mann hat es gehalten. Er hat gut gekämpft, bis er plötzlich aufhörte.')}
        ${Q('Kari', 'Er hat den Speer gesenkt, als er dein Gesicht sah. Das war Torvald.')}
        <p>Hallvard sagt nichts. Er sieht auf seine Hände, als gehörten sie jemand anderem.</p>
        ${Q('Hallvard', MEHR('Ich habe ihn nicht erkannt. Er mich schon.', 'Zwanzig Jahre Saft. Er nimmt zuerst die Gesichter, dann die Namen.'))}`,
      choices: [{ text: 'Der letzte Zug', meta: 'Auf der Hand liegt nur noch eine Karte', red: true,
        action: () => startFight({ title: 'Der letzte Zug', enemies: ['hallvard'], scripted: 'senken', rewards: 'none',
          onWin: () => { G.flags.a2_duell = 'gesenkt'; addKnowledge('hallvard_vater');
            addChronik(`Tag ${G.day} · Vigrid: Auf dem Eis senkt Kari den Speer vor Hallvard, Sohn des Ulf. Torvalds Bruder. Sein Vater.`); a2Next('vg', 8); } }) }] });
    if (s === 8) return Object.assign(head, { bg: 'key_vigridr_duell', portrait: 'kaelen', title: 'Derselbe Speer',
      html: `<p>Hallvard sieht den gesenkten Speer an. Derselbe Speer, dieselbe Geste. Dann dreht er sich um und schlägt den ersten seiner eigenen Männer nieder. Der andere flieht über das Eis. Am anderen Ufer sieht Ylva zu. Sie sagt nichts.</p>
        ${G.knowledge.asen_geiseln ? `<p class="kreuz">◆ ${Q('Kari', 'Ich habe deinen Namen einmal von einem Stein abgeschrieben. Ich dachte, du wärst ein Toter, den niemand mehr kennt.')}${Q('Hallvard', 'Das war ich auch. Zwanzig Jahre lang.')}</p>` : ''}`,
      choices: [{ text: 'Weiter', red: true, action: () => openReward('elite', () => a2Next('vg', 9), 'Das Duell auf dem Eis') }] });
    // s === 9: Die Nacht danach (b2, Autoren-Backlog 22.12.2026): Hallvard am Lagerrand, der halbe Ring, der Keim in seinen Händen, der Zweig, der Brief im Mantel
    if (s === 9) { const zweig = G.flags.a2_zweig;
      if (!G.flags.hrimnir_4_gelesen) { G.flags.hrimnir_4 = true; G.flags.hrimnir_4_gelesen = true; }
      return Object.assign(head, { bg: 'lager', portrait: 'halfdan', kicker: `VIGRID · DIE NACHT DANACH · TAG ${G.day}`, title: 'Die Nacht danach',
        html: zweig ? `<p>Die Spur im Schnee endet im Weiß.</p>${Q('Bror', 'Wer zum Sterben geht, nimmt keine drei Schwerter mit.')}` :
          `${SZ('Hallvard sitzt am Rand des Lagers, nicht am Feuer. Jon bringt ihm Suppe und sagt kein Wort. An Hallvards Hals hängt ein halber Ring. Die andere Hälfte hing über Torvalds Tür.')}
          ${Q('Hallvard', MEHR('Er hat sie nie abgenommen? Dann hat er länger gewartet als ich.', 'Für dich hat nie einer einen Ring gebrochen. Ich wusste, dass es dich gibt. Ich bin trotzdem nicht gekommen. Weil ich wusste, was du in dir trägst. Und was ich dann tun würde.'))}
          <p>Du schläfst ein und hältst es für ein Geständnis. ${MEHR('Es war eine Warnung.', 'In der Nacht kniet Hallvard neben dir und spricht Galdr, die Worte, mit denen die Asen den Saft aus der Wurzel riefen. Der Keim hebt sich aus deiner Brust wie Glut aus Asche. Er wartet auf den Saft. Es kommt keiner. In seinen Händen liegt ein Samen, warm, mit einer Hülle wie Holz. Er legt ihn zurück, ohne Galdr, nur mit den Händen, wie man ein Kind zudeckt.')}</p>
          <p>Am Morgen hast du Reif in den Wimpern. Neben dir liegt ein grüner Zweig mit drei Blättern, Runen in der Rinde, und eine Spur führt aus dem Lager. Astrid sagt: „Er ist gegangen.“ ${MEHR('In seinem Mantel steckt ein Brief.', '<blockquote class="brief">„Ylva. Du warst die Einzige, die mir widersprochen hat. In zwölf Jahren. Ich habe dich dafür gehasst und dich behalten. Komm zurück. Bring den Keim oder bring ihn nicht. Aber komm zurück.“</blockquote>Nie abgeschickt. Du steckst ihn ein.')}</p>
          ${Q('Jon', 'Nein. Er ist hinausgegangen. Das ist bei uns ein Unterschied.')}`,
        choices: zweig ? [{ text: 'Weiter', red: true, action: () => a2Next('vg', 10) }] : [
          { text: 'Den Zweig behalten', meta: 'Kari trägt ihn am Speer · Max-LP −4 (Reif)', echo: true, action: () => { G.flags.a2_zweig = 'zweig'; maxHpLoss(4, 'Vigrid: Reif in Karis Brust, nach Hallvards Galdr'); addChronik(`Tag ${G.day} · Vigrid: Hallvard geht hinaus. Kari behält den grünen Zweig.`); a2Next('vg', 10); } },
          { text: 'Ihn in die Spur legen', meta: 'Moral +4 · Max-LP −4 (Reif)', action: () => { G.flags.a2_zweig = 'spur'; changeMorale(4); maxHpLoss(4, 'Vigrid: Reif in Karis Brust, nach Hallvards Galdr'); addChronik(`Tag ${G.day} · Vigrid: Kari legt den Zweig in Hallvards Spur. Runa hat die Runen vorher abgeschrieben.`); a2Next('vg', 10); } },
          { text: 'Jon bitten, den Namen aufzuschreiben', meta: 'Chronik · Max-LP −4 (Reif)', action: () => { G.flags.a2_zweig = 'name'; G.flags.namen = true; maxHpLoss(4, 'Vigrid: Reif in Karis Brust, nach Hallvards Galdr'); addChronik(`Tag ${G.day} · Vigrid: Hallvard, Sohn des Ulf, ging hinaus.`); a2Next('vg', 10); } }] }); }
    // s === 10: Übergang
    const ch = [{ text: 'Den Umweg um die Brücke', meta: '+2 Tage auf dem nächsten Weg', action: () => { startRoute(8); G.route.extra = 2; renderScene(); } }];
    if (G.flags.saved_bror) ch.unshift({ text: 'Bror trägt die Schlitten über das Eis', meta: 'Moral +5 · kein Umweg', red: true, action: () => { changeMorale(5); G.flags.a2_bror_eis = true; addChronik(`Tag ${G.day} · Vigrid: Bror trägt die Schlitten einzeln über den gefrorenen Fluss.`); startRoute(8); } });
    return Object.assign(head, { portrait: G.flags.saved_bror ? 'bror' : 'astrid', title: 'Über den Fluss',
      html: `<p>Die Lücke bleibt. Ihr müsst über den Fluss.</p>`,
      choices: ch });
  },

  // ==================== SZENE 3 · DIE ALTE ASEN-WACHT ====================
  a2_asenwacht: () => ({
    bg: 'a2_asenwacht', portrait: 'halfdan', kicker: `ALTE ASEN-WACHT · TAG ${G.day}`, title: 'Die Alte Asen-Wacht',
    pins: daylightPins('asenwacht', [
      { x: 22, y: 40, label: 'Die Geisel-Halle', done: G.visited.a2_geisel, action: () => go('a2_geiselhalle') },
      { x: 50, y: 52, label: 'Die Saft-Kammer', done: !!G.flags.a2_harz, action: () => go('a2_saftkammer') },
      { x: 78, y: 30, label: G.flags.rest_aw ? 'Der Wachturm ✓' : 'Der Wachturm', done: G.flags.rest_aw, action: () => go('a2_wachturm') },
      { x: 66, y: 64, label: 'Die Tributkammer · Tausch', free: true, action: () => openShop('a2_tribut', 'Tributkammer der Asen', 'Alte Asen-Ringe liegen in Truhen, vierzig Jahre unberührt. Man kann sie gegen das tauschen, was die anderen Karawanen hier zurückgelassen haben.') }
    ]),
    html: `<p>Eine Festung aus grauem Stein mit goldenen Ringen in den Mauern, halb im Eis. Davor der Wald aus Pfählen mit den Ketten. Drinnen ist es still, als hätte jemand gerade aufgehört zu reden.</p>${daylightLine('asenwacht')}`,
    choices: [{ text: 'Weiter nach Vigrid', meta: 'Wegwahl auf der Karte', red: true, action: () => departOrWarn(7, () => startRoute(7), 'rest_aw') }]
  }),
  a2_geiselhalle: () => { G.visited.a2_geisel = true; addKnowledge('torvald_bruder');
    return { bg: 'a2_geiselhalle', portrait: 'halfdan', kicker: 'ASEN-WACHT · GEISEL-HALLE', title: 'Die Geisel-Halle',
      html: `${SZ('Über dem Eingang steht eine Inschrift in Asen-Runen.')}${Q(G.companions.includes('runa') ? 'Runa' : 'Kari', '„Unsere Gäste werden gebeten, nicht abzureisen.“')}${G.companions.includes('odr') ? Q('Odd', 'Haben sie sich dran gehalten?') : ''}
        ${SZ('Die Wände sind voller Namen, jeder in eine kleine Nische gemeißelt. Darunter: das Volk, das Jahr, der Preis. Vanen. Zwerge. Jotunn. Niflheim. Alle.')}
        ${Q('Jon', 'Sie haben nicht nur Gold genommen. Sie haben Kinder genommen. Als Pfand, damit die Völker zahlen.')}
        ${Q('Kari', 'Hallvard, Sohn des Ulf. Vanen. Pfand für den Saat-Eid.')}${SZ('Er hält inne.')}${Q('Kari', 'Torvald war Sohn des Ulf.')}
        ${Q('Astrid', MEHR('Er hatte einen Bruder. Älter. Er hat nie von ihm gesprochen.', 'Wir dachten, er sei im Wurzelkrieg gefallen. Torvald hat jedes Jahr am Tag der Saat ein Feuer gemacht und niemandem gesagt, für wen.'))}
        ${G.knowledge.asen_geiseln ? `<p class="kreuz">◆ ${Q('Kari', 'Ich habe den Namen schon einmal abgeschrieben. Am Stein im Birkenwald. Ich wusste nicht, wessen Bruder er war.')}</p>` : ''}
        ${Q('Kari', 'Er hat ihn nie gesucht?')}
        ${Q('Jon', 'Die Asen haben ihre Pfänder nicht zurückgegeben. Sie haben sie behalten, bis sie wertlos waren.')}${SZ('Leise.')}${Q('Jon', 'Dein Ziehvater hat sein Leben lang Dinge festgehalten, die man ihm nehmen wollte. Jetzt weißt du, warum.')}`,
      choices: [
        { text: 'Hallvards Namen abschreiben', meta: 'Karte „Hallvards Pfand“', done: G.flags.a2_hallvard, disabled: G.flags.a2_hallvard, action: () => { G.flags.a2_hallvard = true; gainCard('hallvards_pfand', false, { where: 'Geisel-Halle' }); addChronik(`Tag ${G.day} · Asen-Wacht: Kari findet den Namen von Torvalds Bruder in der Geisel-Halle.`); a2Nacht(); G.a2.hh = 2; saveGame(); setNote('gh', '<p>Kari kratzt den Namen mit einem Messer auf die Innenseite seines Gürtels. Er weiß nicht, warum. Er weiß nur, dass er ihn nicht hierlassen will.</p>'); } },
        back(null, 'a2_asenwacht')
      ] };
  },
  a2_saftkammer: () => { addKnowledge('asen_saft');
    const ch = [];
    if (!G.flags.a2_harz) {
      ch.push({ text: 'Das letzte Harz-Fläschchen trinken', meta: '+8 Max-LP · der Keim brennt heißer: du überhitzt schon bei Hitze 4', echo: true, action: () => {
        G.flags.a2_harz = 'getrunken'; G.maxHp += 8; G.hp += 8; G.flags.a2_hitzegrenze = true; addChronik(`Tag ${G.day} · Saft-Kammer: Kari trinkt das letzte Harz der Asen.`);
        setNote('sk', '<p>Das Harz schmeckt nach Rinde und nach etwas, das keinen Namen hat. Der Keim zieht sich zusammen, dann schlägt er, schneller. Kari spürt die Wurzel unter dem Boden. Sie ist sehr weit weg und sehr groß.</p>'); } });
      ch.push({ text: 'Es in die Wurzel zurückgießen', meta: 'Moral +6 · wirkt in Akt IV', echo: true, action: () => {
        G.flags.a2_harz = 'zurueck'; changeMorale(6); addChronik(`Tag ${G.day} · Saft-Kammer: Kari gießt das letzte Harz in die Wurzel zurück.`);
        setNote('sk', G.flags.saved_bror ? '<p>Bror kniet. Er sagt nichts. Er legt nur die flache Hand auf den Fels, dort, wo das Harz versickert.</p>' : '<p>Das Harz versickert im Holz. Nichts geschieht. Oder nichts, das man sehen kann.</p>'); } });
      if (G.companions.includes('runa')) ch.push({ text: 'Es Runa zur Untersuchung geben', meta: 'Karte „Harz-Siegel“: kühlt den Keim', echo: true, action: () => {
        G.flags.a2_harz = 'runa'; gainCard('harz_siegel', false, { where: 'Saft-Kammer' }); addChronik(`Tag ${G.day} · Saft-Kammer: Runa untersucht das Harz der Asen.`);
        setNote('sk', `${Q('Runa', 'Es kühlt ihn. Das Harz kühlt den Keim. Der Baum wusste, was er tut. Die Asen haben es getrunken, damit sie nicht verbrennen.')}`); } });
    }
    ch.push(back(null, 'a2_asenwacht'));
    return { bg: 'a2_saftkammer', portrait: G.companions.includes('odr') ? 'odr' : 'halfdan', kicker: 'ASEN-WACHT · SAFT-KAMMER', title: 'Die Saft-Kammer',
      html: `${SZ('Rinnen aus Bronze laufen in den Fels. Am Ende stoßen sie auf etwas Dunkles, Rissiges: eine Wurzel, dick wie ein Haus.')}
        ${G.companions.includes('odr') ? Q('Odd', MEHR('Das sind Zapfhähne.', 'Wie bei einem Ahorn, nur größer. Sie haben den Baum angestochen und den Saft abgeleitet. Seht ihr die Fläschchen? Goldene Äpfel. Das ewige Leben der Asen war Yggdrasils Blut.')) : '<p>In den Rinnen klebt Harz, golden und hart. Jon reibt daran und riecht an seinen Fingern. „Das ist kein Harz“, sagt er. „Das ist Blut. Baumblut.“</p>'}
        ${G.flags.andvari ? SZ('Andvari, sehr still:') + Q('Andvari', 'Unsere Bohrer. Brokkrs Gewinde. Wir haben sie gebaut, weil sie bezahlt haben. Wir haben nicht gefragt, wofür.') : ''}
        ${G.flags.saved_bror ? Q('Bror', 'Darum ist das Ende nicht gekommen. Der Baum war zu schwach, um zu fallen. Wir haben an seinen Wurzeln gekniet und gewartet, und er war längst ausgeblutet.') : ''}
        ${Q('Kari', 'Dann hat niemand von uns die Welt eingefroren.')}${Q('Astrid', 'Nein. Wir haben sie nur vierzig Jahre lang frieren lassen.')}
        ${!G.flags.a2_harz ? '<p>In einer Nische steht ein letztes Fläschchen. Das Harz darin ist noch flüssig.</p>' : ''}`,
      choices: ch };
  },
  a2_wachturm: () => {
    const ch = [];
    if (!G.flags.rest_aw) ch.push({ text: 'Oben rasten', meta: 'Rast', action: () => openRest({ heal: 18, upgrade: true, onDone: () => { G.flags.rest_aw = true; renderScene(); } }) });
    if (!G.flags.a2_einherjar) ch.push({ text: 'In die Gruft unter dem Turm', meta: 'Elite: Ringwächter · Relikt „Hallvards Ring“', red: true, action: () => startFight({ title: 'Der Ringwächter', enemies: ['einherjar'], isElite: true, rewards: 'elite',
      onWin: () => { G.flags.a2_einherjar = true; gainRelic('hallvards_ring'); addChronik(`Tag ${G.day} · Asen-Wacht: Die Ringwächter unter dem Turm sind gefallen. Unter dem abgeplatzten Gold sitzt dieselbe Stempelmarke wie im Kern des Schildwächters am Spiegel-See. Kari nimmt einen Geiselring.`); go('a2_wachturm'); } }) });
    ch.push(back(null, 'a2_asenwacht'));
    return { bg: 'a2_wachturm', portrait: 'astrid', kicker: 'ASEN-WACHT · WACHTURM', title: 'Der Wachturm',
      html: `<p>Von oben sieht man weit. Im Osten steht die Nebelwand, weiß und gerade wie eine Mauer. Im Süden brennen Feuer, eins hinter dem anderen: Hrimnirs Lager.</p>
        ${G.flags.a2_einherjar ? '<p>Unter dem Turm ist es jetzt still.</p>' : '<p>Unter dem Turm, in der Gruft, bewegt sich etwas, das aus Gold und Eis gemacht ist. Automaten aus Brising und Gold, die seit vierzig Jahren Tote bewachen. Niemand hat sie abgelöst.</p>'}`,
      choices: ch };
  },

  // ==================== SZENE 4 · DIE FENSALIR-MOORE ====================
  a2_moor: () => {
    const s = a2Step('mo');
    const head = { bg: 'a2_moor', kicker: `FENSALIR-MOORE · TAG ${G.day}` };
    if (s === 0 && G.flags.a2_trotz && !G.flags.a2_trotz_kampf) return Object.assign(head, { portrait: 'astrid', title: 'Hrimnirs doppelte Jäger',
      html: `<p>Egil hat Hrimnir ausgerichtet, was Kari gerufen hat. Am Rand des Moors warten jetzt doppelt so viele Jäger.</p>`,
      choices: [{ text: 'Kämpfen', red: true, action: () => startFight({ title: 'Doppelte Jäger', enemies: ['hrimnirs_jaeger', 'hrimnirs_jaeger', 'kampfhund'], rewards: 'normal', onWin: () => { G.flags.a2_trotz_kampf = true; go('a2_moor'); } }) }] });
    if (s === 0) return Object.assign(head, { portrait: 'halfdan', title: 'Die Weberin',
      html: `<p>Der Nebel liegt flach. Wer stehen bleibt, versinkt bis zum Knöchel. Wer weitergeht, hört Namen aus den Nebelfeldern.</p>
        <p>Eine alte Weberin aus Skjoldvik, seit dem Nebel-Kamm krank, bleibt zurück. Sie hört jemanden rufen: ihren Mann, tot seit zwanzig Jahren. Sie lächelt. Dann geht sie vom Weg ab, in den Nebel.</p>
        <p>Kari geht ihr nach. Im Nebel steht Loki auf einem Bulten, trocken, als wäre er nie nass geworden.</p>`,
      choices: [a2Weiter('mo', 'Loki')] });
    if (s === 1) return Object.assign(head, { portrait: 'loki', title: 'Der zweite Pakt',
      html: `${Q('Loki', 'Sie hört ihren Mann. Er ruft sie nicht. Der Nebel ruft sie in seiner Stimme. Das ist ein Unterschied, aber kein großer.')}
        ${Q('Kari', 'Bring sie zurück.')}
        ${Q('Loki', MEHR('Ich bringe nie jemanden zurück. Ich bringe Menschen <em>hindurch</em>.', 'Es gibt einen Pfad durch dieses Moor, den nur ich kenne, weil ich ihn gelegt habe, als die Asen mich jagten. Fünf Tage kürzer. Kein Nebel. Niemand verliert sich.'))}
        ${Q('Kari', 'Und der Preis?')}${Q('Loki', 'Ein Jahr. Aus deinem Leben.')}${SZ('Er lächelt.')}${Q('Loki', 'Du wirst es nicht vermissen. Du hast nicht vor, alt zu werden.')}
        ${G.flags.took_loki ? Q('Loki', 'Du stehst schon einmal in meinem Buch. Ich schreibe gern zweimal auf dieselbe Seite. Es spart Pergament.') : ''}
        ${G.flags.ylva_loki ? Q('Loki', 'Weißt du, du bist nicht der Einzige, der in diesem Winter Abkürzungen nimmt.') + SZ('Er sagt nicht, wen er meint.') : ''}`,
      choices: [
        { text: 'Annehmen', meta: 'Niemand geht verloren · +4 Tage Vorräte gespart · am Schrein hast du einen Zug weniger', echo: true, action: () => {
          G.flags.a2_loki_pfad = true; G.flags.a2_sigrun = 'loki'; G.supplies += 4; addChronik(`Tag ${G.day} · Moore: Kari nimmt Lokis Pfad. Ein Jahr aus seinem Leben.`); a2Next('mo', 4); } },
        { text: 'Ablehnen und die Weberin selbst suchen', meta: 'Kampf gegen Nebelgänger · die Weberin wird gerettet · 3 andere verschwinden', red: true, echo: true, action: () =>
          startFight({ title: 'Die Nebelgänger', enemies: ['nebelgaenger', 'nebelgaenger'], rewards: 'normal', onWin: () => {
            G.flags.a2_sigrun = 'gerettet'; loseSurvivors(3, 'Drei Menschen gehen im Nebel der Moore verloren'); vergessen(STIMMEN.slice(0, 3)); a2Next('mo', 2); } }) },
        { text: 'Ablehnen und weiterziehen', meta: 'Die Weberin und 6 andere verschwinden · Moral −8', echo: true, action: () => {
          G.flags.a2_sigrun = 'verloren'; loseSurvivors(7, 'Die Weberin und sechs andere gehen im Nebel der Moore verloren'); changeMorale(-8);
          a2Tote('Sigrun', 'Weberin aus Skjoldvik. Sie ging ihrem Mann nach, in den Nebel der Moore.'); vergessen(['Sigrun, die Weberin'].concat(STIMMEN.slice(0, 6))); a2Next('mo', 2); } }
      ] });
    if (s === 2) return Object.assign(head, { portrait: 'keim', title: 'Das Verschwinden',
      html: `${SZ('Die Chronik öffnet sich von selbst. Zeilen verblassen. Ein Name ist ausgekratzt, dann noch einer.')}
        <div class="chronik mini">${G.chronik.slice(0, 7).map(e => `<p>${e}</p>`).join('')}</div>
        ${G.flags.a2_sigrun === 'gerettet' ? '<p>Die Weberin sitzt auf dem Schlitten, in Decken. Sie sagt immer wieder: „Er hat so deutlich gerufen.“</p>' + Q('Nils', 'Sie heißt Sigrun. Ich hab sie mal gefragt.')
          : G.flags.a2_sigrun === 'verloren' ? Q('Nils', 'Sie hieß Sigrun. Ich hab sie mal gefragt.') : ''}`,
      choices: [a2Weiter('mo')] });
    if (s === 3) return Object.assign(head, { portrait: 'halfdan', title: 'Jons Leder',
      html: `${Q('Jon', MEHR('Ich habe sie aufgeschrieben. Alle, die im Moor geblieben sind.', 'Auf das Leder, in dem ich die Kräuter wickle. Das Moor kann die Chronik fressen. Mein Leder nicht.'))}
        ${G.flags.a2_leder ? '<p>Es sind die Namen, die du ihm in der Nacht am Rohr angesagt hast. Keiner fehlt.</p>' : '<p>Bei zwei Namen zögert er. Er weiß nicht mehr genau, wie sie geschrieben werden.</p>'}`,
      choices: [
        { text: 'Jons Liste in die Chronik zurückschreiben', meta: 'Moral +3 · die Namen kehren zurück · Karte „Jons Leder“', red: true, echo: true, action: () => {
          G.flags.a2_namen_halfdan = true; namenZurueck(); changeMorale(3); gainCard('halfdans_leder', false, { where: 'Moore' }); a2Next('mo', 4); } },
        { text: 'Es lassen', meta: G.flags.a2_leder ? '' : 'Ballast „Namenlos“', action: () => { if (!G.flags.a2_leder) addBallast('namenlos', 'Fensalir-Moore'); a2Next('mo', 4); } } // [Story] Autoren prüfen: Fundort in der Chronik
      ] });
    // s === 4: Sturm zieht auf → Verdandi-Zwischenspiel → Höhle
    return Object.assign(head, { portrait: 'astrid', title: 'Der Sturm',
      html: `<p>Thema der Moore: Namen sind die erste Wärme. Wer sie vergisst, friert zuerst.</p>
        <p>Am Ende des Moors kippt der Himmel. Der Sturm kommt ohne Warnung. Die einzige bekannte Höhle im Umkreis steht auf Hrimnirs Jagdkarten und auf Astrids alter Pässekarte.</p>${Q('Astrid', 'Eine Tagesreise. Wenn wir jetzt laufen.')}`,
      choices: [{ text: 'Zur Basalthöhle', meta: '1 Tag Marsch im Sturm', red: true, action: () => go('zs_a2_webstuhl') }] });
  },

  // ==================== SZENE 5 · DIE BASALTHÖHLE ====================
  a2_hoehle: () => {
    const s = a2Step('hh'), name = G.flags.a2_toke_name, PJ = name ? 'Pelle' : 'Der Junge';   // Namensregel: ohne Frage nach dem Namen heißt er erst in Nacht 2 Pelle
    const head = { bg: 'a2_hoehle', kicker: `BASALTHÖHLE · TAG ${G.day}` };
    if (s === 0) return Object.assign(head, { portrait: 'ylva', title: 'Der Sturm',
      html: `${(G.a2last || []).length ? `<p class="note">${G.a2last.join(' ')}</p>` : ''}
        <p>Ylva hat ihren kranken Bruder mitgenommen und eine Ärztin, die glaubt, dass schon die Nähe zum Keim den Jungen am Leben hält. Astrid treibt die vordersten Schlitten in einen Spalt im Basalt. Drinnen: ein Feuer, das schon brennt. Daneben eine Armbrust, gespannt.</p>
        ${Q('Ylva', 'Noch einen Schritt, Vanen.')}${SZ('Die Ärztin steht auf, zwischen beiden.')}
        ${Q('Ylva', 'Maren, setz dich.')}${Q('Maren', 'Nein. Kein Schritt und kein Bolzen. Draußen sind es vierzig Grad unter null. Wer hier schießt, schießt auf alle.')}
        ${name ? Q('Kari', 'Und das ist Pelle.') : ''}${SZ('Der Junge sieht auf. Er hat Ylvas Augen und keine Angst, nur Neugier.')}`,
      choices: [a2Weiter('hh', 'Die erste Nacht')] });
    if (s === 1) return Object.assign(head, { portrait: 'toke', title: 'Erste Nacht · Misstrauen',
      html: `<p>Zwei Feuer, fünf Schritt voneinander. Ylva schläft nicht. Kari auch nicht. Sie sehen sich über die Flammen an, die ganze Nacht.</p>
        ${Q(PJ, 'Warum glüht er?')}${Q('Ylva', 'Schlaf.')}${Q(PJ, 'Er glüht wie ein Ofen. Kann ich mich da hinsetzen?')}${Q('Ylva', 'Nein.')}`,
      choices: [
        { text: 'Die Wärmeblase über die fünf Schritt reichen lassen', meta: `Kari −2 Max-LP · ${name ? 'Pelle' : 'Der Junge'} schläft zum ersten Mal ohne Husten`, echo: true, action: () => { G.flags.a2_nacht1_warm = true; maxHpLoss(2); setNote('hh', '<p>Ylva sieht es. Sie sagt nichts.</p>'); } },
        { text: 'Sie eng halten', action: () => { a2Nacht(); G.a2.hh = 2; saveGame(); setNote('hh', `<p>${name ? 'Pelle' : 'Der Junge'} hustet die halbe Nacht. Ylva sieht dich an, als hätte sie nichts anderes erwartet.</p>`); } }
      ] });
    if (s === 2) return Object.assign(head, { bg: 'key_hoehle_nacht2', portrait: 'maren', title: 'Zweite Nacht · Pelle vergisst',
      html: `${G.flags.a2_toke_name ? '' : '<p>Ylva sagt seinen Namen in die Dunkelheit, immer wieder: „Pelle.“ Jetzt kennst du ihn.</p>'}<p>Pelle hustet Blut. Maren arbeitet mit Händen, die nicht zittern dürfen. Pelle sieht Ylva an und weiß nicht, wer sie ist.</p>
        ${Q('Pelle', 'Du hast schöne Haare. Bist du von hier?')}
        ${SZ('Ylva steht auf und geht in den Sturm hinaus. Drei Schritte. Dann bleibt sie stehen, weil weiter draußen nichts ist als Tod.')}
        ${Q('Maren', 'Er braucht Wärme. Echte. Nicht Kohle. Nicht Kessel.')}${Q('Kari', 'Wie viel?')}${Q('Maren', 'Mehr als du hast, wenn du klug bist.')}`,
      choices: [
        { text: 'Die Blase ganz um Pelle legen', meta: 'Kari −8 Max-LP · Ballast „Brandnarbe“ · Pelle erinnert sich', red: true, echo: true, action: () => {
          G.flags.a2_toke = 'gerettet'; maxHpLoss(8, 'In der Basalthöhle legt Kari die Wärmeblase ganz um Pelle'); addBallast('brandnarbe', 'Basalthöhle'); a2Next('hh', 3); } }, // [Story] Autoren prüfen: Fundort in der Chronik
        { text: 'Maren nur so viel geben, wie du entbehren kannst', meta: 'Kari −3 Max-LP · Pelle überlebt, erinnert sich aber nicht', echo: true, action: () => {
          G.flags.a2_toke = 'stabil'; maxHpLoss(3); a2Next('hh', 4); } },
        { text: 'Dich nicht einmischen', meta: 'Pelle fällt ins Fieber · die dritte Nacht ändert sich', echo: true, action: () => { G.flags.a2_toke = 'fieber'; changeMorale(-3); a2Next('hh', 4); } }
      ] });
    if (s === 3) { const ehrlich = G.flags.ylva_brief !== 'versprochen';
      return Object.assign(head, { portrait: 'toke', title: 'Der Morgen danach',
        html: `${Q('Pelle', 'Ylva?')}${SZ('Sie dreht sich um.')}${Q('Pelle', 'Du hast im Schlaf geredet. Du hast gesagt: Sommer.')}
          <p>Pelle liest Kari den Brief vor, den er unter dem Hemd trägt.</p>
          ${ehrlich ? Q('Pelle', '„Ich weiß nicht, ob ich etwas mitbringe. Aber ich komme.“') + SZ('Er lacht.') + Q('Pelle', 'Sie ist gekommen. Und sie hat dich mitgebracht.')
            : Q('Pelle', '„Ich bringe Wärme mit. Bald.“') + SZ('Er sieht Kari an.') + Q('Pelle', 'Bist du die Wärme?') + SZ('Ylva verlässt die Höhle.')}`,
        choices: [a2Weiter('hh', 'Die dritte Nacht')] }); }
    if (s === 4) { const fieber = G.flags.a2_toke === 'fieber';
      return Object.assign(head, { bg: 'key_hoehle_nacht3', portrait: 'ylva', title: 'Dritte Nacht · Die Toten',
        html: `<p>${fieber ? 'Ylva und Kari sitzen wach neben dem fiebernden Jungen. Sie sprechen leiser, mit Pelles Atem dazwischen.' : 'Ein einziges Feuer jetzt. Die anderen schlafen. Ylva setzt sich neben Kari, nicht gegenüber.'}</p>
          ${Q('Ylva', MEHR('Meine Mutter war Weberin. Als ich elf war, kam sie auf die Waage.', 'Sie war zu leicht. Das ist das ganze Gesetz: Wer zu wenig wiegt, kostet mehr Wärme, als er bringt. Hrimnir hat das Gesetz geschrieben. Dann hat er mich aufgenommen. Ich weiß bis heute nicht, ob das Reue war oder Ordnung.'))}
          ${Q('Kari', MEHR('Meine Mutter ist an mir gestorben. Der Keim fiel in ihre Brust, als sie mich trug.', 'Torvald hat gesagt, sie hat gelacht, als sie es wusste. Dass sie wütend war und gelacht hat. Ich habe nie verstanden, wie man beides gleichzeitig kann.'))}
          ${Q('Ylva', 'Doch. Du kannst es. Du machst es gerade.')}
          ${SZ(fieber ? 'Die Nähe entsteht trotzdem. Nur schwerer.' : 'Sie lacht, zum ersten Mal. Er auch. Der Sturm draußen wird leiser, oder sie hören ihn nicht mehr.')}`,
        choices: [a2Weiter('hh', 'Der Morgen')] }); }
    if (s === 5) { const verrat = G.flags.ylva_ketill !== 'belogen';
      return Object.assign(head, { portrait: verrat ? 'ketill' : 'ylva', title: 'Der Morgen',
        html: `<p>Der Sturm ist vorbei. ${verrat ? 'Draußen liegen die Spuren von Hunden. Egil wartet mit zehn Mann vor der Höhle. Er hat Hrimnir längst geschrieben.' : 'Draußen liegt frischer Schnee, glatt und unberührt. Keine Spuren. Egil hat geschwiegen.'}</p>
          ${verrat ? SZ('Ylva kämpft nicht mit. Sie steht daneben. Und das sieht Egil.') : ''}`,
        choices: verrat ? [{ text: 'Egils Hunde', meta: 'Elite-Kampf', red: true, action: () => startFight({ title: 'Egils Hunde', enemies: ['hundemeister', 'kampfhund', 'kampfhund'], isElite: true, rewards: 'elite',
          onWin: () => { G.flags.hrimnir_4 = true; a2Next('hh', 6); } }) }] : [a2Weiter('hh', 'Ylva')] }); }
    if (s === 6) { const brief = G.flags.hrimnir_4 && !G.flags.hrimnir_4_gelesen;
      if (brief) G.flags.hrimnir_4_gelesen = true;
      return Object.assign(head, { portrait: 'hrimnir', title: 'Ein Brief, nie abgeschickt',
        html: `<p>In Egils Satteltasche, unter Ruß und Riemen, liegt ein Brief. Er ist nie abgeschickt worden.</p>
          <blockquote class="brief">„Ylva. Du warst die Einzige, die mir widersprochen hat. In zwölf Jahren. Ich habe dich dafür gehasst und dich behalten. Komm zurück. Bring den Keim oder bring ihn nicht. Aber komm zurück.“</blockquote>
          <p>Kari liest ihn. Er gibt ihn Ylva nicht. Er steckt ihn in seine Tasche.</p>`,
        choices: [a2Weiter('hh', 'Ylva')] }); }
    // s === 7: Ylva geht
    return Object.assign(head, { portrait: 'ylva', title: 'Ylva geht',
      html: `${Q('Ylva', 'Ich gehe zurück. Zu Hrimnir. Mit Pelle.')}${Q('Kari', 'Er wird dich fragen, wo du warst.')}${Q('Ylva', 'Und ich werde ihm antworten. Das ist das Problem.')}
        ${SZ('Sie geht, ohne sich umzudrehen. Pelle dreht sich um und winkt.')}
`,
      choices: [{ text: 'Weiter zur Küste', meta: 'Wegwahl auf der Karte', red: true, action: () => { addChronik(`Tag ${G.day} · Basalthöhle: Drei Nächte mit Ylva, Pelle und Maren. ${G.flags.a2_toke === 'gerettet' ? 'Pelle erinnert sich an Ylvas Namen.' : ''}`); departOrWarn(10, () => startRoute(10)); } }] });
  },

  // ==================== SZENE 6 · DAS KLIFF DER STURMTÖCHTER ====================
  a2_kliff_ankunft: () => ({ bg: 'a2_kliff', portrait: 'astrid', kicker: `KLIFF DER STURMTÖCHTER · TAG ${G.day}`, title: 'Die Belagerung',
    html: `<p>Ein Kliff über dem Eismeer, oben eine verbarrikadierte Siedlung aus Bootsrümpfen, kieloben als Dächer. Unten stehen die Brising-Schlitten der Plünderer: Männer mit Brisingbrillen vor den Augen, die für keine Kuppel mehr arbeiten. Sie haben das Kliff seit zehn Tagen umstellt.</p>
      <p>Vorne ihr Hauptmann. Er trägt einen Hammer, viel zu groß für einen Menschen.</p>
      <p class="note boss-note">☠ Boss von Akt II: <strong>Der Ring der Plünderer</strong> – der Hauptmann mit dem Riesenhammer (zwei Phasen, sein Hammer ignoriert Block) und zwei Brising-Brillen, die Karten stehlen.</p>`,
    choices: [{ text: 'Den Ring brechen', meta: 'Boss-Kampf', red: true, action: () => startFight({ title: 'Der Ring der Plünderer', enemies: ['pluenderer_hauptmann', 'messing_brille', 'messing_brille'], isBoss: true, rewards: 'boss', hpEach: [1, 0.55, 0.55],
      onWin: () => { gainRelic('thryms_hammer'); G.flags.a2_boss = true; addChronik(`Tag ${G.day} · Kliff: Kari bricht den Ring der Plünderer. Beim Hauptmann liegt ein Hammer, zu groß für einen Menschen.`); go('a2_kliff'); } }) }] }),
  a2_kliff: () => ({
    bg: 'a2_kliff', portrait: 'freja', kicker: `KLIFF DER STURMTÖCHTER · TAG ${G.day}`, title: 'Das Kliff der Sturmtöchter',
    pins: [
      { x: 18, y: 36, label: 'Der Hammer', done: G.visited.a2_hammer, action: () => go('a2_hammer') },
      { x: 84, y: 40, label: 'Der Kliffrand · Fackelpfähle', done: G.visited.a2_rand, action: () => go('a2_kliffrand') },
      { x: 50, y: 52, label: G.flags.a2_freja ? 'Freyas Halle ✓' : 'Freyas Halle', done: !!G.flags.a2_freja, new: !G.flags.a2_freja, action: () => go('a2_frejahalle') },
      { x: 34, y: 64, label: G.flags.rest_kl ? 'Bootshaus ✓' : 'Bootshaus · Rasten', done: G.flags.rest_kl, action: () => { if (G.flags.rest_kl) return toast('Ihr habt hier schon gerastet.'); openRest({ heal: 20, upgrade: true, onDone: () => { G.flags.rest_kl = true; renderScene(); } }); } },
      { x: 68, y: 66, label: 'Die Ruderhalle · Tausch', action: () => openShop('a2_kueste', 'Händler der Sippen', 'Fisch, Tran, Robbenleder. Bezahlt wird in Tagen.') }
    ],
    html: `<p>Der Ring ist gebrochen. Die Küstenleute kommen aus ihren Bootshäusern, mit Rudern statt Speeren. Sie sehen Kari an wie etwas, das sie schon einmal gesehen haben und nicht wiedersehen wollten.</p>${G.flags.a2_freja ? '' : '<p class="daylight">Freya wartet in ihrer Halle. Ohne die Sippen geht es nicht weiter.</p>'}`,
    choices: G.flags.a2_freja ? [{ text: 'Aufbruch zum Schrein', meta: 'Das Lager der vier Völker · kein Weg zurück', red: true, action: () => departOrWarn(11, () => a2Move(11, 'a2_lager'), 'rest_kl') }] : []
  }),
  a2_hammer: () => { G.visited.a2_hammer = true;
    return { bg: 'a2_kliff', portrait: G.flags.saved_bror ? 'bror' : 'kaelen', kicker: 'KLIFF · BEIM HAUPTMANN', title: 'Der Hammer',
      html: G.flags.saved_bror ? `${SZ('Bror hebt den Hammer mit zwei Fingern.')}${Q('Bror', MEHR('Der ist für einen von uns gemacht. Für einen Großen.', 'Seht ihr die Rune am Griff? Die ist jünger als der Rest. Jemand hat einen Namen eingeritzt. Ich kann ihn nicht lesen. Ich kann nur sehen, dass er lang ist. Unsere Namen sind lang.'))}`
        : `<p>Der Hammer ist so schwer, dass vier Männer ihn tragen müssen. Am Griff ist eine Rune eingeritzt, jünger als der Rest. Ein langer Name.</p>`,
      choices: [back(null, 'a2_kliff')] };
  },
  a2_kliffrand: () => { G.visited.a2_rand = true;
    return { bg: 'a2_kliff', portrait: 'kaelen', kicker: 'KLIFF · DER RAND', title: 'Die Fackelpfähle',
      html: `<p>Am Kliffrand stehen Fackelpfähle, schwarz vom Ruß vieler Winter. An einem hängt ein alter, verkohlter Fackelhalter. Kari erkennt das Zeichen darauf, bevor er es versteht: ein Speer und ein Kreis. Torvalds Zeichen.</p>
        <p>Hinter ihm steht eine Frau mit einem Ruder über der Schulter. Sie sieht den Halter in seiner Hand.</p>${Q('Freya', 'Du weißt es schon.')}`,
      choices: [{ text: 'Mit ihr gehen', red: true, action: () => go('a2_frejahalle') }, back('Noch nicht', 'a2_kliff')] };
  },
  a2_frejahalle: () => {
    const s = a2Step('fr');
    const head = { bg: 'a2_kliff_halle', portrait: 'freja', kicker: 'KLIFF · FREJAS HALLE' };
    if (G.flags.a2_freja) return Object.assign(head, { title: 'Freyas Halle', html: '<p>Freyas Ruder liegt neben Karis Speer. In der Halle ist es warm, zum ersten Mal seit vierzehn Jahren.</p>', choices: [back(null, 'a2_kliff')] });
    if (s === 0) return Object.assign(head, { title: 'Ein Langschiff, kieloben',
      html: `${SZ('Ein umgedrehtes Langschiff, der Kiel ist der Dachfirst. An den Wänden hängen Ruder, jedes mit einem Namen.')}
        ${Q('Freya', 'Du siehst aus wie er. Nicht im Gesicht. In der Art, wie du stehst. Als wärst du zuständig für alles, was in deinem Schatten liegt.')}
        ${Q('Kari', 'Du kanntest Torvald.')}${Q('Freya', 'Jeder hier kannte ihn. Er war der Letzte, der uns gesehen hat, bevor wir brannten.')}
        ${Q('Kari', 'Ich weiß, dass die Küsten-Sippen verbannt wurden. Astrid hat …')}
        ${Q('Freya', 'Verbannt.')}${SZ('Sie lacht nicht.')}${Q('Freya', 'Ist das das Wort, das sie in Skjoldvik benutzen?')}`,
      choices: [a2Weiter('fr', '„Was ist passiert?“')] });
    if (s === 1) return Object.assign(head, { title: 'Die Fackel',
      html: `${Q('Freya', 'Vor vierzehn Jahren wollten wir den Keim zur Küste holen. Ein Winter Wärme für die Boote, damit die Fischer nicht mehr erfrieren. Wir haben gefragt. Wir haben gebettelt. Dann kamen wir mit Booten. Und Torvald stand auf diesem Kliff mit einer Fackel und hat die Boote angezündet. Sorens Boot zuerst. Dann meine Halle, die alte. Mit allem darin.')}
        ${SZ('Astrid, sehr leise:')}${Q('Astrid', 'Ich habe die Fackeln vom Fels aus gesehen. Ich dachte, es waren eure.')}
        ${Q('Freya', 'Er hat es für dich getan, Junge. Damit der Keim in Skjoldvik blieb. Damit <em>du</em> ihn behalten durftest. Du warst fünf.')}
        ${SZ('Lange Stille. Das Feuer knackt. Kari schaut auf seine Hände.')}
        ${Q('Kari', 'Dann bin ich der Grund. Wie bei meiner Mutter.')}
        ${Q('Freya', 'Nein. Du bist das, wofür es getan wurde. Das ist schlimmer, aber es ist nicht dasselbe.')}
        ${G.knowledge.torvald_bruder ? `<p class="kreuz">◆ ${Q('Kari', 'Die Asen haben ihm den Bruder als Pfand genommen. Er hat nie wieder etwas hergegeben.')}${Q('Freya', 'Das erklärt es. Es entschuldigt es nicht.')}${SZ('Sie sieht ihn lange an.')}${Q('Freya', 'Aber es ist gut, dass du es weißt.')}</p>` : ''}`,
      choices: [   // Entscheidung aus b2 („Was geschieht mit Astrid?“), Anlage für Akt III/IV (`a2_astrid`), nachgetragen 22.12.2026
        { text: 'Astrid schützen', meta: '„Sie hat vierzig Jahre auf der Mauer gestanden. Ich brauche sie.“', action: () => { G.flags.a2_astrid = 'geschuetzt'; addChronik(`Tag ${G.day} · Kliff: Kari schützt Astrid. Die Küstenleute murren.`); a2Next('fr', 2); } },
        { text: 'Freya richten lassen', meta: 'Freya nimmt Astrids Schildbuckel', action: () => { G.flags.a2_astrid = 'freja'; addChronik(`Tag ${G.day} · Kliff: Freya reißt den Buckel von Astrids Schild und wirft ihn ins Meer. Mehr nicht.`); a2Next('fr', 2); } },
        { text: 'Astrid vor allen verurteilen', meta: 'Moral −4 · Astrid geht ans Ende der Karawane', action: () => { G.flags.a2_astrid = 'verurteilt'; changeMorale(-4); addChronik(`Tag ${G.day} · Kliff: Kari spricht das Urteil, das Torvald nie sprach. Astrid geht ans Ende der Karawane.`); a2Next('fr', 2); } }] });
    if (s === 2) { const so = G.flags.soren;
      const txt = so === 'gestaendnis' ? `${Q('Freya', 'Soren hat dir die Wahrheit gesagt und du hast ihn gehen lassen?')}${SZ('Pause.')}${Q('Freya', 'Dann bist du nicht ganz wie dein Vater.')}${EFF('Freya vertraut leichter · Moral +6')}`
        : so === 'angeklagt' ? `${Q('Freya', 'Du hast ihn vor allen angeklagt, ohne ihn anzuhören. Du machst es wie dein Vater. Du richtest, ohne zuzuhören.')}${EFF('Die Sippen fordern einen Preis')}`
          : `<p>Freya fragt nach Soren. Kari weiß nichts. Sie nickt, als hätte sie das erwartet.</p>`;
      return Object.assign(head, { title: 'Sorens Schatten', html: txt,
        choices: [{ text: 'Was gibst du den Küsten-Sippen?', red: true, action: () => { if (so === 'gestaendnis' && !G.flags.a2_soren_moral) { G.flags.a2_soren_moral = true; changeMorale(6); } a2Next('fr', 3); } }] }); }
    const preis = G.flags.soren === 'angeklagt';
    const fertig = (wahl, chron) => { G.flags.a2_freja = wahl; joinComp('freja', 'kueste', 'ruderschlag', 'frejas_ruder');
      G.survivors += 40; G.supplies = Math.max(0, G.supplies - 4); if (preis) G.supplies = Math.max(0, G.supplies - 3);
      addChronik(`Tag ${G.day} · Kliff: ${chron} Freya und vierzig Küstenleute schließen sich an.`); G.day += 2; G.a2.fr = 4; renderScene(); };
    return Object.assign(head, { title: 'Was Kari gibt',
      html: `<p>Die Sippen warten. Freya wartet. Das Feuer wartet nicht, es brennt herunter.</p>${preis ? EFF('Die Sippen verlangen zusätzlich 3 Tage Vorräte') : ''}`,
      choices: [
        { text: 'Eine Nacht Wärme für alle Boote auf dem Kliff', meta: 'Kari −4 Max-LP · wirkt in Akt III', red: true, echo: true, action: () => { maxHpLoss(4); fertig('vertrauen', 'Kari wärmt eine Nacht lang alle Boote auf dem Kliff. Freya legt ihr Ruder neben seinen Speer.'); } },
        { text: '„Wo der neue Baum wächst, ist Platz für euch.“', meta: 'Keine Kosten · Freya: „Versprechen hat dein Vater auch gemacht.“', echo: true, action: () => fertig('versprochen', 'Kari verspricht den Sippen Platz am neuen Baum.') },
        { text: 'Den Hammer als Pfand geben', meta: 'Relikt „Ein Hammer, zu groß“ bleibt bei Freya · wirkt am Basaltpass', echo: true, action: () => { G.relics = G.relics.filter(r => r !== 'thryms_hammer'); G.flags.a2_hammer = 'freja'; fertig('pfand', 'Kari gibt Freya den Riesenhammer als Pfand.'); } }
      ] });
  },

  // ==================== SZENE 7 · VIER VÖLKER AN EINEM FEUER ====================
  a2_lager: () => {
    const s = a2Step('lg');
    const head = { bg: 'a2_lager_voelker', kicker: `LAGER DER VIER VÖLKER · TAG ${G.day}` };
    const hat = k => G.companions.includes(k) || (k === 'andvari' && G.flags.andvari);
    if (s === 0) {
      const streit = [{ text: 'Freya und Astrid', meta: '„Du hast die Fackeln gesehen und geschwiegen.“', action: () => { G.flags.a2_streit = 'astrid'; a2Nacht(); G.a2.lg = 1; saveGame(); setNote('lg', `${Q('Freya', 'Du hast die Fackeln gesehen und geschwiegen.')}${Q('Astrid', 'Ich habe vierzig Jahre geschwiegen. Das ist mein Beruf.')}<p>Kari setzt sich zwischen sie. Am Ende gibt Astrid Freya ihren Schild ohne Buckel als Pfand. Freya nimmt ihn. Sie sagt nichts. Aber sie nimmt ihn.</p>`); } }];
      if (hat('runa') && hat('odr')) streit.push({ text: 'Runa und Odd', meta: '„Verdandis Schoßhund.“', action: () => { G.flags.a2_streit = 'nornen'; gainCard('zweite_rechnung', false, { where: 'Lager' }); a2Nacht(); G.a2.lg = 1; saveGame(); setNote('lg', `${Q('Odd', 'Verdandis Schoßhund.')}${Q('Runa', 'Der Mann, der wegrannte, statt zu rechnen.')}<p>Kari legt die Dämpfer-Protokolle zwischen sie. Sie rechnen bis zum Morgen. Zum ersten Mal kommt dieselbe Zahl heraus. ${EFF('Karte „Zweite Rechnung“')}</p>`); } });
      if (hat('bror') && hat('andvari')) streit.push({ text: 'Bror und Andvari', meta: '„Made.“ – „Steinkopf.“', action: () => { G.flags.a2_streit = 'bror'; changeMorale(3); a2Nacht(); G.a2.lg = 1; saveGame(); setNote('lg', `${Q('Andvari', 'Made.')}${Q('Bror', 'Steinkopf.')}${SZ('Dann Stille. Dann:')}${Q('Andvari', 'Dein Großvater hat unsere Brücke getragen.')}<p>Am nächsten Morgen trägt Bror Andvari auf der Schulter durch den Schnee.</p>`); } });
      return Object.assign(head, { portrait: 'freja', title: 'Nachtlager 1 · Alte Feindschaften',
        html: `<p>Vanen-Schlitten, umgedrehte Küstenboote als Windschutz, ${G.flags.saved_bror ? 'Brors Gestalt als dunkler Fels am Rand, ' : ''}eine Brisinglampe bei Runa. Die Karawane ist zum ersten Mal mehr als ein Volk.</p>
          <p>Am Feuer streiten sie. Du kannst <strong>einen</strong> Streit schlichten. Die anderen bleiben offen.</p>`,
        choices: streit });
    }
    if (s === 1) return Object.assign(head, { portrait: 'astrid', title: 'Nachtlager 2 · Die Wache',
      html: `<p>Vorräte sind knapp. Hrimnirs Feuer stehen auf jedem Hügel im Süden. Jemand muss die Nachtwache am Rand halten.</p>
        ${!G.flags.hrimnir_4 ? '<p>Am Rand des Lagers liegt ein toter Jäger aus Niflheim, erfroren. In seiner Tasche ein Brief, nie abgeschickt.</p><blockquote class="brief">„Ylva. Du warst die Einzige, die mir widersprochen hat. In zwölf Jahren. Ich habe dich dafür gehasst und dich behalten. Komm zurück. Bring den Keim oder bring ihn nicht. Aber komm zurück.“</blockquote><p>Kari steckt ihn ein.</p>' : ''}`,
      choices: [
        { text: 'Astrid hält Wache', echo: true, action: () => { G.flags.a2_geisel = 'astrid'; G.flags.hrimnir_4 = true; a2Next('lg', 2); } },
        { text: 'Jon hält Wache', echo: true, action: () => { G.flags.a2_geisel = 'halfdan'; G.flags.hrimnir_4 = true; a2Next('lg', 2); } },
        { text: 'Kari hält selbst Wache', meta: 'Kari schläft nicht: −6 LP', echo: true, action: () => { G.flags.a2_geisel = 'wagen'; G.flags.hrimnir_4 = true; G.hp = Math.max(1, G.hp - 6); a2Next('lg', 2); } }
      ] });
    if (s === 2) { const g = G.flags.a2_geisel;
      if (g === 'wagen' && !G.flags.a2_wagen_weg) { G.flags.a2_wagen_weg = true; loseSurvivors(12, 'Hrimnirs Jäger holen zwölf Menschen aus den hinteren Schlitten'); }
      return Object.assign(head, { portrait: g === 'astrid' ? 'halfdan' : 'astrid', title: 'Der Morgen',
        html: `<p>${g === 'astrid' ? 'Am Morgen ist Astrids Platz am Rand leer. Ihr Schild liegt im Schnee. Spuren von Hunden, nach Süden.' : g === 'halfdan' ? 'Am Morgen ist Jons Platz am Rand leer. Seine Kräutertasche liegt im Schnee. Spuren von Hunden, nach Süden.' : 'Kari hat die ganze Nacht gewacht. Niemand ist an ihm vorbeigekommen. Am Morgen fehlen trotzdem zwölf Menschen aus den hinteren Schlitten. Hrimnir hat dort zugegriffen, wo keiner hinsah.'}</p>`,
        choices: [a2Weiter('lg', 'Nachtlager 3')] }); }
    if (s === 3) return Object.assign(head, { portrait: G.flags.a2_toke === 'gerettet' ? 'toke' : 'keim', title: 'Nachtlager 3 · Der Bote',
      html: G.flags.a2_toke === 'gerettet'
        ? `<p>Im Morgengrauen kommt jemand über den Schnee, allein, zu klein für einen Krieger. Es ist Pelle. Ylva hat ihn geschickt, weil auf ein Kind keine Wache achtet.</p>${Q('Pelle', 'Ylva sagt, ich soll dir sagen: Am Schrein ist eine Falle. Sie sagt, du sollst nicht kommen.')}${SZ('Pause.')}${Q('Pelle', 'Ich hab ihr gesagt, dass du trotzdem kommst. Sie hat gesagt: Ich weiß.')}`
        : `<p>Im Morgengrauen landet ein Runen-Rabe auf dem vordersten Schlitten, mit einem roten Stoffstreifen am Bein. Darauf, mit Kohle:</p><blockquote class="brief">„Schrein. Falle. Komm nicht. – Y.“</blockquote>`
        + (G.flags.a2_geisel !== 'astrid' ? Q('Astrid', 'Er hat Geiseln. Er weiß, dass wir kommen.') : '') + Q('Kari', 'Dann kommen wir.'),
      choices: [a2Weiter('lg', 'Vor dem Aufbruch')] });
    // s === 4: zu wem?
    const opts = [['astrid', 'Astrid', 'Sie bringt ihm bei, wie man den Schild hält, damit er nicht bricht: „Nicht gegen den Schlag. Mit ihm.“'],
      ['halfdan', 'Jon', 'Er schreibt Karis Namen auf sein Leder, ganz oben. „Damit ich ihn nicht in die Chronik schreiben muss.“'],
      ['bror', 'Bror', 'Bror fragt, ob Menschen träumen. Kari erzählt von einem Sommer, den er nie gesehen hat.'],
      ['runa', 'Runa', 'Sie rechnet ihm vor, wie lange er noch hat, wenn er so weitermacht. Er bittet sie, die Zahl nicht zu sagen. Sie sagt sie nicht.'],
      ['freja', 'Freya', 'Sie gibt ihm ein Ruder mit seinem Namen. „Für den Tag, an dem du zur Küste kommst.“'],
      ['andvari', 'Andvari', 'Andvari liest ihm vor, was er über ihn geschrieben hat. Es ist nur ein Satz. Kari fragt nicht, welcher.']]
      .filter(([k]) => k !== G.flags.a2_geisel && (k === 'halfdan' || k === 'astrid' || hat(k)));
    return Object.assign(head, { portrait: 'kaelen', title: 'Vor dem Aufbruch',
      html: `<p>Kari geht vor dem Aufbruch zu einem einzigen Menschen.</p>${G.answer ? '' : SZ('Bevor man jemanden verliert, muss man ihn kennen.')}`,
      choices: opts.map(([k, n, t]) => ({ text: n, meta: 'wirkt in Akt III', echo: true, action: () => {
        G.flags.a2_letzte_nacht = k; addChronik(`Tag ${G.day} · Lager der vier Völker: Kari verbringt die letzte Nacht vor dem Schrein bei ${n}.`);
        openInfo(n, `<p>${t}</p>`, 'Aufbruch', () => { G.flags.zs_schrein = true; go('zs_a2_zelt'); }); } })) });
  },

  // ==================== SZENE 8 · DER WURZELSCHREIN ====================
  a2_schrein: () => {
    const s = a2Step('ws'), g = G.flags.a2_geisel || 'wagen', verrat = G.flags.ylva_ketill !== 'belogen';
    const head = { bg: 'key_wurzelschrein', kicker: `DER WURZELSCHREIN · TAG ${G.day}` };
    if (s === 0) return Object.assign(head, { portrait: 'kaelen', title: 'Der Schrein',
      html: `${(G.a2last || []).length ? `<p class="note">${G.a2last.join(' ')}</p>` : ''}
        <p>Ein Heiligtum aus einer einzigen, riesigen Wurzel, die aus dem Eis bricht wie ein erstarrter Wal. Hier legten die Vanen einst ihren Saat-Eid ab. In die Wurzel sind Hände geschnitzt, Hunderte, eine über der anderen.</p>
        <p>Im Hintergrund die Weiße Wand. Nur noch einen Pfeilschuss entfernt.</p>`,
      choices: [a2Weiter('ws', 'Die Falle')] });
    if (s === 1) return Object.assign(head, { portrait: 'hrimnir', title: 'Die Falle',
      html: `<p>Hrimnir steht am Schrein. ${g === 'astrid' ? 'Astrid ist an einen Eidpfahl gebunden.' : g === 'halfdan' ? 'Jon ist an einen Eidpfahl gebunden.' : 'Zwölf Menschen aus den hinteren Schlitten stehen an den Eidpfählen. Kari kennt nicht alle Namen. Das ist der Punkt.'}</p>
        <p>Neben Hrimnir, in einem guten Pelz: Gunnar. Er hat die Route verkauft. Hinter ihnen rückt der Nebel.</p>
        ${Q('Hrimnir', 'Du bist gekommen. Ylva hat gesagt, du würdest. Sie kennt dich besser, als mir lieb ist.')}${Q('Kari', 'Lass sie gehen.')}
        ${g === 'astrid' ? Q('Astrid', 'Hör nicht auf ihn. Ich habe vierzig Jahre länger gelebt, als ich verdient habe.') : g === 'halfdan' ? Q('Jon', 'Mein Leder ist in meiner Tasche, Junge. Wenn das hier schiefgeht, nimm es. Da stehen Namen drauf, die sonst niemand mehr kennt.') : ''}`,
      choices: [a2Weiter('ws', 'Die Forderung')] });
    if (s === 2) return Object.assign(head, { portrait: 'hrimnir', title: 'Die Forderung',
      html: `${Q('Hrimnir', 'Gib mir den Keim, und sie gehen. Ich bin kein Schlächter, Vanen. Ich bin ein Mann mit einer Waage und zu wenig Gewichten.')}
        ${Q('Kari', 'Wenn ich ihn herausnehme, stirbt er in deinem Kessel. In fünf Wintern ist er Schlacke.')}
        ${Q('Hrimnir', 'Fünf Winter sind fünf Winter, in denen keine Kinder auf die Waage müssen.')}${SZ('Er glaubt es. Das macht ihn gefährlich.')}`,
      choices: [a2Weiter('ws', 'Ylva')] });
    if (s === 3) return Object.assign(head, { portrait: 'ylva', title: 'Ylvas Bruch',
      html: `<p>Ylva tritt aus Hrimnirs Reihe. Ohne Befehl. Sie geht zum Eidpfahl und schneidet die Fesseln durch.</p>
        ${Q('Hrimnir', 'Ylva.')}${Q('Ylva', 'Du hast mir beigebracht, dass man nur die retten darf, die genug wiegen. Ich habe nachgewogen.')}
        ${verrat ? Q('Egil', 'Ich wusste es seit dem Südhang.') + SZ('Egil hebt die Armbrust gegen Ylva.') : SZ('Egil senkt die Armbrust.') + Q('Egil', 'Ich habe dich bei Hrimnir gedeckt. Ich decke dich nicht noch einmal.') + SZ('Er geht. Er wird in Akt III wiederkommen.')}
        ${SZ('Hrimnir, leise, als würde etwas in ihm brechen:')}${Q('Hrimnir', 'Du warst meine Tochter, als ich keine mehr hatte.')}${Q('Ylva', 'Ich weiß. Darum tut es so weh.')}
        <p>Dann greifen Hrimnirs Männer an.</p>`,
      choices: [{ text: 'Der letzte Kampf', meta: 'Ein Kampf, den man nicht gewinnen kann', red: true, action: () => {
        if (g === 'wagen' && !G.flags.a2_wagen_frei) { G.flags.a2_wagen_frei = true; G.survivors += 12; }   // Ylva hat die zwölf losgeschnitten
        G.a2.schreinStart = G.survivors;
        startFight({ title: 'Am Wurzelschrein', enemies: ['hrimnirs_garde', 'hrimnirs_garde'], rewards: 'none', scripted: 'schrein', onWin: () => a2Next('ws', 4) }); } }] });
    // Übergabe in vier Bildern (s 4–7), dann Echo (8)
    const bilder = [
      ['key_uebergabe_1', 'Karis Hand auf Ylvas Brust. Seine Finger zittern nicht mehr.'],
      ['key_uebergabe_2', 'Das Glühen wandert. Für einen Moment leuchten beide.'],
      ['key_uebergabe_3', 'Kari lächelt. Er sieht nicht Ylva an, sondern über ihre Schulter: dorthin, wo die Sonne wäre, wenn es eine gäbe.'],
      ['key_uebergabe_4', 'Stille. Ylva kniet im Schnee. Die Nebelwand bleibt stehen. Dann weicht sie zurück, einen Schritt.']];
    if (s >= 4 && s <= 7) { const [b, t] = bilder[s - 4];
      if (typeof windOn === 'function' && SOUND_ON) windOn();   // Keine Musik. Nur Wind.
      return { bg: b, portrait: s < 6 ? 'kaelen' : 'ylva', kicker: 'DIE ÜBERGABE', title: ['I', 'II', 'III', 'IV'][s - 4],
        html: `<p class="uebergabe">${t}</p>${s === 6 ? Q('Kari', 'Sag Pelle, er soll sich an „Sommer“ erinnern.') + SZ('Pause.') + Q('Kari', 'Ich glaube, ich hätte ihn gemocht.') : ''}`,
        choices: [{ text: '…', red: true, action: () => { if (s === 4) { a2Tote('Kari', 'Träger des Urd-Keims. Er gab den Funken weiter, am Wurzelschrein, für einen Jungen, der ein Wort vergessen hatte.'); addChronik(`Tag ${G.day} · Wurzelschrein: Kari gibt den Funken an Ylva weiter. Er stirbt im Schnee.`); } a2Next('ws'); } }] }; }
    const echo = { astrid: 'Nicht gegen den Schlag. Mit ihm. Sie hatte recht, die alte Schildkuh.', halfdan: 'Er hat mich ganz oben aufgeschrieben. Sieh nach, ob er Platz für dich gelassen hat.',
      bror: 'Ich habe ihm von einem Sommer erzählt. Du musst ihn jetzt finden. Ich habe ihn versprochen.', runa: 'Sie hat mir die Zahl nicht gesagt. Jetzt weiß ich sie.',
      freja: 'Ich schulde jemandem einen Besuch an der Küste. Das bist jetzt du.', andvari: 'Ich frage mich immer noch, was in dem Satz stand.' }[G.flags.a2_letzte_nacht]
      || 'Du hast besser geschossen, als du denkst. Du hast nur nie getroffen, was du treffen wolltest.';
    return { bg: 'key_uebergabe_4', portrait: 'ylva', kicker: 'DAS ERSTE ECHO', title: 'Eine Stimme',
      html: `${SZ('Schwarzbild. Dann eine Stimme, trocken, warm, nur in Ylvas Kopf.')}<p class="echo">„${echo}“</p>
        ${Q('Ylva', 'Wer bist du?')}<p class="echo">„Der, dem du das Feuer abgenommen hast. Hüte es besser als ich.“</p>`,
      choices: [{ text: 'Akt II endet', red: true, action: () => go('akt2_ende') }] };
  },

  akt2_ende: () => {
    const hooks = [];
    hooks.push('Hrimnir zieht ab, ohne sich umzudrehen. Der Nebel steht, zum ersten Mal seit vierzig Jahren, still.');
    hooks.push('Ylva trägt jetzt den Keim, Karis Echo und, ohne es zu wissen, sein Kind.');
    if (G.flags.a2_toke === 'gerettet') hooks.push('Pelle erinnert sich an „Sommer“.'); else if (G.flags.a2_toke === 'fieber') hooks.push('Pelle hat das Fieber überlebt. Ylvas Namen hat er vergessen.');
    if (G.flags.a2_freja) hooks.push(G.flags.a2_freja === 'vertrauen' ? 'Freyas Ruder liegt neben Karis Speer.' : G.flags.a2_freja === 'pfand' ? 'Der Riesenhammer hängt in Freyas Halle. Jemand wird ihn zurückholen müssen.' : 'Freya hat ein Versprechen. Sie glaubt nicht daran.');
    if (G.flags.a2_harz) hooks.push({ getrunken: 'Unter dem Schrein schlägt etwas, viel zu groß für einen Baum.', zurueck: 'Das Harz der Asen ist in die Wurzel zurückgekehrt.', runa: 'Runa trägt ein Fläschchen Harz und eine Rechnung, die niemand hören will.' }[G.flags.a2_harz]);
    if (G.flags.a2_loki_pfad) hooks.push('In Lokis Buch steht Karis Name jetzt zweimal. Ein Jahr fehlt ihm. Es spielt keine Rolle mehr.');
    if (G.flags.a2_rohre) hooks.push(`${G.flags.a2_rohre} Rohre platzten am Aquädukt. Runa hat die Zahl nicht vergessen.`);
    hooks.push('Gunnar stand neben Hrimnir, in einem guten Pelz.');
    if (!G.flags.totenliste2) setTimeout(() => { if (G.scene === 'akt2_ende' && !G.flags.totenliste2) openTotenliste(2); }, 700);
    return { bg: 'key_uebergabe_4', portrait: 'ylva', kicker: `ENDE AKT II · TAG ${G.day} · ${G.km} KM`, title: 'Der Bruch des Fadens',
      html: `<div class="summary"><div><b>${G.survivors}</b>Überlebende</div><div><b>${G.companions.length}</b>Gefährten</div><div><b>${G.morale}</b>Moral</div><div><b>${G.deck.length}</b>Karten im Deck</div><div><b>${G.relics.length}</b>Relikte</div></div>
        <p>${hooks.join('<br>')}</p>
        <p class="zs-intro">Der Held stirbt nicht im Finale, sondern in der Mitte. Und er stirbt nicht für die Welt, sondern für einen Jungen, der ein Wort vergessen hat.</p>
        <p class="titelkarte">AKT III – DIE ASCHE DER EISERNEN FLAMME<br><span>Ab hier spielt man Ylva. In Arbeit.</span></p>`,
      choices: [{ text: 'Die Toten nennen', action: () => openTotenliste(2) }, { text: 'Weltkarte ansehen', action: () => openMap() }, { text: 'Neues Spiel', red: true, action: () => showTitle() }] };
  },

  // ==================== ZWISCHENSPIELE ====================
  zs_a2_drill: () => ({ bg: 'zs_a2_drill', portrait: 'ylva', kicker: 'ZWISCHENSPIEL · YLVA', title: 'Strohpuppen',
    html: `${ZS_INTRO('Währenddessen, in Hrimnirs Vorhut, zwei Tagesmärsche östlich.')}
      <p>Ylva lässt die Jäger auf Strohpuppen schießen. Egil zählt Treffer. Ylva zählt Gesichter.</p>
      ${YLVA('Wer auf einen Träger schießt, bevor ich es sage, trägt selbst. Den ganzen Weg zurück nach Niflheim.')}${EGIL('Und wenn Hrimnir es sagt?')}${YLVA('Hrimnir ist nicht hier.')}
      ${SZ('Egils Blick bleibt an ihr hängen.')}`,
    choices: [{ text: 'Weiter', red: true, action: () => zsWeiter(6) }] }),
  zs_a2_geisel: () => ({ bg: 'a2_geiselhalle', portrait: 'ylva', kicker: 'ZWISCHENSPIEL · YLVA · NACHT', title: 'Die Geisel-Liste',
    html: `${ZS_INTRO('Währenddessen, in der Asen-Wacht, die Karis Karawane gerade verlassen hat.')}
      <p>Ylva schleicht nachts in die Geisel-Halle. Auf dem Boden liegt ${G.flags.a2_hallvard ? 'ein abgeschabtes Stück Stein, wo Kari einen Namen herausgekratzt hat' : 'Ruß von Karis Fackel'}. Darunter, in der Steinwand: Niflheim-Namen. Kinder. Pfand für Kohle, die nie geliefert wurde.</p>`,
    choices: [
      { text: 'Einen Namen abschreiben und mitnehmen', meta: 'wirkt in Akt IV', echo: true, action: () => { G.flags.ylva_asen_name = true; zsWeiter(7); } },
      { text: 'Gehen', action: () => zsWeiter(7) }
    ] }),
  zs_a2_webstuhl: () => ({ bg: 'zs_a2_webstuhl', portrait: 'verdandi', kicker: 'ZWISCHENSPIEL · VERDANDI', title: 'Die Warnung',
    html: `${ZS_INTRO('Währenddessen, in der Herz-Kuppel am Spiegel-See.')}
      <p>Ein Saal mit einem Webstuhl aus Brising, so hoch wie eine Kirche. In seinen Fäden hängen Zahnräder. Verdandi schickt die ersten Automaten aus. Dann öffnet sie eine Schublade. Darin: ihre eigene Warnung an die Zwerge, geschrieben vor vierzig Jahren, mit Andvaris Siegel darunter: <em>erhalten</em>.</p>
      ${Q('Verdandi', MEHR('Er wusste es. Er hat es gewusst und nichts gesagt. Und ich habe es gewusst und die Schleuse trotzdem geöffnet.', 'Wir haben beide gewartet, dass der andere spricht. Dreitausend sind ertrunken, während wir warteten.'))}
      ${SZ('Sie legt das Brisingband ab, nur für einen Atemzug. Wir sehen die Seide. Dann legt sie es wieder an.')}`,
    choices: [{ text: 'Weiter', red: true, action: () => a2Move(9, 'a2_hoehle') }] }),
  zs_a2_zelt: () => ({ bg: 'zs_a2_zelt', portrait: 'ylva', kicker: 'ZWISCHENSPIEL · YLVA', title: 'Der Haftbefehl',
    html: `${ZS_INTRO('Nacht im Jägerlager, eine Tagesreise vor dem Schrein.')}
      <p>Ein Zelt aus Robbenfell, eine Kerze. Ylva rechnet Rationen. Unter Egils Sachen findet sie ein Leder mit Hrimnirs Siegel. Es ist ein Haftbefehl. Gegen sie.</p>
      <blockquote class="brief">„Sollte Ylva den Schrein betreten, ohne den Keim zu bringen, ist sie festzusetzen. Nicht zu verletzen. Festzusetzen.“</blockquote>
      ${SZ('Das Siegel ist verwischt, als hätte die Hand gezittert. Ylva legt das Leder zurück, genau so, wie es lag. Dann geht sie zum Schrein.')}`,
    choices: [{ text: 'Zum Wurzelschrein', red: true, action: () => { G.flags.hrimnir_5 = true; a2Move(12, 'a2_schrein'); } }] })
});

// ---------- Akt II direkt beginnen (für alle, die Akt I nicht gespielt haben) ----------
// Typischer Stand am Ende von Akt I: mittlere Entscheidungen, ein gewachsenes Deck.
function startAkt2Direkt(mode) {
  G = newGame(mode || selectedMode || 'taktik');
  Object.assign(G, { day: 32, km: 380, station: 5, survivors: 78, sick: 4, morale: 55, supplies: 10, aufenthaltVon: 5,   // Aufenthalt am See (30–32) gilt als verbucht
    caravanActive: true, hp: 64, maxHp: 68, scene: 'a2_titel', tutOff: true });
  G.companions = ['astrid', 'bror', 'odr']; G.factions = ['vanen', 'funke', 'jotunn', 'nornen'];
  G.relics = ['torvalds_speer', 'schildbuckel', 'odrs_eule', 'brors_kiesel', 'gerstenkorn'];
  ['speerwurf', 'glutstoss', 'basaltwache', 'steinhaut', 'uhrwerk', 'doppelstoss', 'bror_schulter', 'funkenschild'].forEach(id => CARDS[id] && G.deck.push({ id, up: false }));
  G.deck.find(c => c.id === 'speerhieb').up = true;
  Object.assign(G.flags, { ylva: 'verschont', ylva_ketill: 'misstrauisch', ylva_brief: 'ehrlich', runa_trust: true, kuppel: 'verschont', soren: 'gestaendnis', saved_bror: true,
    zurueckgelassen: 0, defection: 18, totenliste1: true, akt1_direkt: true });
  Object.assign(G.knowledge, { asen_geiseln: true, grosser_daempfer: true });
  G.chronik.unshift('Tag 32 · Spiegel-See: Ausbruch durch den Schildwall. Gunnar und 18 Vanen bleiben bei den Nornen.');
  saveGame(); go('a2_titel');
}

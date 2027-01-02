// Umbau 1.4 (Entwickler, 25.12.2026): Der Treck. Vor manchen Abschnitten muss Kari sagen, wer zurückbleibt.
// Freiwillige: einmal, keine Schuld. Alte und Schwache: einmal, die Leute vertrauen ihm weniger. Kinder: dreimal; einmal sind alle entsetzt, dann geht ein Held, dann noch einer.
// Los: immer möglich, eine zufällige Karte aus dem Deck (nicht aus dem Gepäck) ist fort. Neuankömmlinge ab Akt II: ihr Vorteil geht verloren, ein Held zieht sich zurück.
// Was eine Wahl kostet, steht NICHT vorher da. Danach zeigt das Ergebnisbild klar, was passiert ist (Entwickler, 25.12.2026, 19:25). Selten: zweimal in Akt I (erst Freiwillige, dann die Alten), dreimal in Akt II (nur noch Kinder, Neuankömmlinge oder das Los).
function treckNeu() { return { frei: 1, alte: 1, kinder: 3, neue: 0, weg: [], fort: [], n: 0 }; }
function neu14(g) { g.v14 = true; g.supplies = 6; g.treck = treckNeu(); const alt = G; G = g; g.reise = reiseWuerfeln(); G = alt; return g; }
const treckBild = k => `<img class="${TRECK[k].img ? 'gruppe' : ''}" src="assets/${TRECK[k].img || `portraits/${TRECK[k].bild}.jpg`}" alt="">`;
const TRECK = {
  frei:   { name: 'Freiwillige', img: 'szenen/kar_lampe.webp', satz: () => 'Einige melden sich von selbst.' },
  alte:   { name: 'Alte und Schwache', bild: 'thorgest_ulla', satz: () => 'Sie halten alle auf, und sie wissen es.' },
  kinder: { name: 'Kinder', img: 'szenen/kar_ring.webp', satz: () => 'Sie essen, sie frieren, sie tragen nichts.' },
  neue:   { name: 'Neuankömmlinge', bild: 'soren', satz: () => 'Sie sind erst seit Kurzem dabei.' },
  los:    { name: 'Das Los entscheidet', bild: 'keim', satz: () => 'Dann trägt keiner die Schuld. Es kann jeden treffen.' }
};
// Der Streit am Feuer, je Abschnitt. Gunnar rechnet und hat meistens recht. Ist er fort, rechnet Nils.
const TRECK_BILD = { 2: 'treck_kluft', 4: 'treck_see', 6: 'treck_wacht', 8: 'treck_moor', 10: 'treck_kliff' };   // Malauftrag 30
const TRECK_STREIT = {
  2: ['Hinter der Kluft wird der Schnee tiefer. Ein Schlitten zu viel, und alle bleiben stecken.', [['Gunnar', 'Wer noch laufen will, soll laufen. Wer sich meldet, den hält man nicht auf.'], ['Bror', 'Kann man nicht einfach langsamer gehen?'], ['Astrid', 'Nein.']]],
  4: ['Der Pass ist steil. Hinten bleiben die Schlitten mit den Kranken zurück. Und unten am Hang, einen halben Tag hinter ihnen, brennen Fackeln. Das sind Ylvas Jäger.', [['Gunnar', 'Hinter uns kommen Jäger. Wer Kranke zieht, kann nicht kämpfen.'], ['Jon', 'Einer von den Kranken schuldet mir seit zwölf Wintern eine Revanche beim Brettspiel. Er schummelt. Ich will sie trotzdem.'], ['Astrid', 'Kari. Sag etwas, sonst sagt es die Kälte.']]],
  6: ['Vor der Asen-Wacht weht ein Wind, der durch jede Decke geht. Nils hat gerechnet.', [['*', 'Zwei Schlitten Kinder. Ein Schlitten Schilde. Eines davon bringt uns hinüber.'], ['Jon', 'Wenn du das noch einmal sagst, nähe ich dir den Mund zu.'], ['Runa', 'Er hat recht. Das ist das Schlimme daran.']]],
  // 8 entfällt (T-69): Im Moor fällt die Wahl im Sturm, Kinder oder Schilde (folgen14.js)
  10: ['Zum Kliff ist es nicht mehr weit. Aber seit dem Sturm ziehen zu wenige an zu vielen Schlitten.', [['*', 'Nicht mehr weit ist immer noch zu weit für alle.'], ['Astrid', 'Ich habe am Südhang schon einmal entschieden. Ich mache es nicht noch einmal für dich.'], ['Nils', 'Ich habe kein Blatt mehr. Ich schreibe auf den Rand.']]]
};
const treckFaellig = i => v14() && G.treck && TRECK_STREIT[i] && !(G.flags.treck || {})[i];
const treckHeldFort = () => !!(G.treck && G.treck.fort.length);
const HELD_NAME = { gef_astrid: 'Astrid', gef_bror: 'Bror', gef_runa: 'Runa', gef_odr: 'Odd', gef_freja: 'Freya' };
// Ein Held zieht sich aus dem Kampf zurück: erst Astrid und Odd, zuletzt der Begleiter
function heldGeht() {
  const id = ['gef_astrid', 'gef_odr', 'gef_freja', 'gef_bror', 'gef_runa'].find(x => G.deck.some(c => c.id === x)); if (!id) return null;
  const c = G.deck.splice(G.deck.findIndex(x => x.id === id), 1)[0]; G.treck.fort.push(c); return HELD_NAME[id];
}
function heldZurueck() { const c = G.treck.fort.pop(); if (!c) return null; G.deck.push(c); delete G.flags.held_ruf; addChronik(`Tag ${G.day}: ${HELD_NAME[c.id]} kämpft wieder an Karis Seite.`); return HELD_NAME[c.id]; }
// Führt die Entscheidung aus und gibt zurück, was der Spieler danach sieht
function treckOpfer(wer) {
  const T = G.treck; T.n++; T.weg.push({ wer, i: G.route ? G.route.i : G.station, tag: G.day });
  if (wer === 'los') {
    const L = G.deck.map((c, i) => ({ c, i })).filter(x => zaehlt(x.c) && !istPerson(x.c.id)), z = L[Math.floor(rnd() * L.length)]; if (!z) return { titel: 'Das Los', text: 'Das Holz zerbricht. Heute trifft es niemanden.' };
    G.deck.splice(z.i, 1); addChronik(`Tag ${G.day}: Das Los fällt. „${cardDef(z.c).name}“ ist fort.`);
    return { titel: 'Das Los ist gefallen', text: 'Der Mann nickt, als hätte er es gewusst. Was er dir beigebracht hat, geht mit ihm.', karte: z.c };
  }
  if (wer === 'alte' || wer === 'kinder') G.flags.zurueckgelassen = (G.flags.zurueckgelassen || 0) + 8;   // spätere Szenen wissen davon
  T[wer]--; addChronik(`Tag ${G.day}: ${TRECK[wer].name} bleiben zurück.`);
  if (wer === 'frei') return T.frei ? { titel: 'Sie bleiben am Rand', text: 'Vier legen ihre Decken auf den hinteren Schlitten und setzen sich in den Schnee. Eine winkt. Keiner macht dir einen Vorwurf, und das hilft nicht.' } : { titel: 'Sie bleiben am Rand', text: 'Vier legen ihre Decken auf den hinteren Schlitten und setzen sich in den Schnee. Eine winkt. Danach sieht jeder auf seine Stiefel.' };
  if (wer === 'alte') { return T.alte ? { titel: 'Sie haben genickt', text: 'Die Alten steigen selbst ab. Jon hilft ihnen dabei. Abends stellt er das Brettspiel auf und spielt gegen sich selbst. Er schummelt nicht.' } : { titel: 'Der leere Schlitten', text: 'Der Schlitten der Alten ist leer. Nils hatte noch drei Fragen für sie aufgeschrieben. Jetzt kann er nur noch Jon fragen.' }; }
  if (wer === 'neue') { const h = heldGeht(); return { titel: 'Sie waren noch neu', text: `Sie sagen nichts. Sie kennen das schon, von anderen Toren.${h ? ` ${h} sieht ihnen nach. „Ich kämpfe nicht für so etwas.“` : ''}`, held: h }; }
  const n = 3 - T.kinder;
  if (n === 1) return { titel: 'Es ist sehr still', text: 'Niemand schreit. Astrid nimmt den Helm ab und setzt ihn nicht wieder auf. Den ganzen Tag fragt keiner, ob wir bald da sind.' };
  const h = heldGeht(); return n === 2 ? { titel: `${h || 'Einer'} geht`, text: `${h ? `${h} legt die Waffe vor dich in den Schnee. „Mit dir ziehe ich. Für dich kämpfe ich nicht mehr.“` : 'Es ist keiner mehr da, der noch gehen könnte.'}`, held: h }
    : { titel: 'Keine Kinder mehr', text: `Nils sitzt allein auf dem Schlitten, auf dem er nie allein saß.${h ? ` ${h} sieht dich nicht mehr an und bleibt hinten.` : ''}`, held: h };
}
// Die Folge in einem Satz, unter dem Ergebnis
function treckFolge(k, e) { return e.held ? `${e.held} kämpft nicht mehr mit dir. Die Karte ist aus deinem Deck.${k === 'neue' ? ' Und im ersten Zug ziehst du wieder eine Karte weniger.' : ''}` : k === 'los' ? (e.karte ? 'Eine Karte weniger in deinem Deck.' : 'Nichts verloren.') : k === 'frei' ? (G.treck.frei ? 'Niemand gibt dir die Schuld.' : 'Es gibt keine Freiwilligen mehr.') : k === 'alte' ? (G.treck.alte ? 'Die Leute vertrauen dir weniger.' : 'Die Leute vertrauen dir weniger. Und es gibt keine Alten mehr.') : k === 'kinder' ? 'Alle sind entsetzt. Noch einmal, und einer von ihnen geht.' : 'Im ersten Zug ziehst du wieder eine Karte weniger.'; }
const treckOffen = () => ['frei', 'alte', 'kinder', 'neue'].filter(k => G.treck[k] > 0).concat('los');
function treckFrage(i, done) {
  const [lage, streit] = TRECK_STREIT[i], rechner = G.flags.gunnar_weg ? 'Nils' : 'Gunnar', bild = {};
  const zeile = ([wer, t]) => { const w = wer === '*' ? rechner : wer === 'Bror' && !G.companions.includes('bror') ? 'Nils' : wer === 'Runa' && !G.companions.includes('runa') ? 'Astrid' : wer, p = SPRECHER[w] || bild[w];
    return `<div class="tk-zeile">${p ? `<img src="assets/portraits/${p}.jpg" alt="" onerror="this.remove()">` : ''}<p><b>${w}</b>„${t}“</p></div>`; };
  const el = document.createElement('div'); el.className = 'treck14'; el.id = 'ov-treck';
  const zeig = html => { el.innerHTML = `<img class="tk-bild" src="assets/szenen/${TRECK_BILD[i] || 'karawane_grund'}.jpg" alt=""><div class="tk-schatten"></div><div class="tk-inhalt">${html}</div>`; };
  const fertig = () => { (G.flags.treck = G.flags.treck || {})[i] = true; saveGame(); el.remove(); done(); };
  const wahl = () => { zeig(`<h2>Wer bleibt zurück?</h2><p class="tk-lage">${lage}</p><div class="tk-wahl">${treckOffen().map(k => `<button class="tk-k tk-${k}" data-k="${k}">${k === 'los' ? '<svg class="tk-halme" viewBox="0 0 100 100"><path d="M26 82V20M42 82V14M58 82V44M74 82V18"/><path class="faust" d="M14 62h72v22c0 6-6 10-12 10H26c-6 0-12-4-12-10z"/></svg>' : treckBild(k)}<b>${TRECK[k].name}</b><span>${TRECK[k].satz(G.treck[k])}</span></button>`).join('')}</div>`);
    el.querySelectorAll('.tk-k').forEach(b => b.onclick = () => { const k = b.dataset.k; if (!b.classList.contains('an')) { el.querySelectorAll('.tk-k').forEach(x => x.classList.toggle('an', x === b)); b.querySelector('span').textContent = 'Noch einmal tippen, dann gilt es.'; return; }
      const e = treckOpfer(k); if (typeof logbuch === 'function') logbuch('treck', { stelle: i, wer: k }); (G.flags.treck = G.flags.treck || {})[i] = true; saveGame(); sfx('chime');
      zeig(`<h2>${e.titel}</h2><p class="tk-folge">${e.text}</p>${e.karte ? `<div class="tk-karte">${cardHTML(e.karte, 'md')}<small>für immer aus deinem Deck</small></div>` : ''}<p class="tk-held">${treckFolge(k, e)}</p><button class="btn red">Weiter</button>`); el.querySelector('.btn').onclick = fertig; }); };
  zeig(`<h2>Am Feuer</h2><p class="tk-lage">${lage}</p>${streit.map(zeile).join('')}<button class="btn red">Alle sehen Kari an</button>`); el.querySelector('.tk-inhalt').classList.add('tk-streit'); el.querySelector('.btn').onclick = wahl; stage().appendChild(el);
}
// Vor jedem Abschnitt, bevor die Wege gezeigt werden
{ const alt = startRoute; startRoute = i => v14() && i === 1 && !G.flags.lernszene3 ? (G.flags.lernEtappe = 1, G.note = {}, G.answer = null, go('feuer_torvald')) : treckFaellig(i) ? treckFrage(i, () => { alt(i); if (G.umwegNach && G.route) { G.route.extra = G.umwegNach; delete G.umwegNach; } }) : alt(i); }
function treckKnopf() { return !G.treck || !G.caravanActive ? '' : `<button class="stat ppl tk-knopf" onclick="treckInfo()" aria-label="Der Treck">${zeichen('mensch')}</button>`; }
function treckInfo() { const T = G.treck, z = k => T[k] > 0 ? 'ziehen noch mit' : 'sind fort';
  overlay('ov-treckinfo', 'Der Treck', `<p>Manchmal reicht die Wärme nicht für alle. Du entscheidest, wer zurückbleibt.</p><div class="tk-wahl klein">${['frei', 'alte', 'kinder'].concat(T.neue || T.weg.some(w => w.wer === 'neue') ? 'neue' : []).map(k => `<div class="tk-k${T[k] ? '' : ' aus'}">${treckBild(k)}<b>${TRECK[k].name}</b><span>${z(k)}${k === 'neue' && T.neue ? '<br>Erster Zug: 1 Karte mehr' : ''}</span></div>`).join('')}</div>${T.fort.length ? `<p>${T.fort.map(c => HELD_NAME[c.id]).join(' und ')} kämpft nicht mehr mit dir. Vielleicht ergibt sich unterwegs eine Gelegenheit.</p>` : ''}`, []); }
// Einen Helden zurückgewinnen: teuer oder richtig
EVENTS.u_rueckkehr = { run: () => { const c = G.treck.fort[G.treck.fort.length - 1], n = c ? HELD_NAME[c.id] : 'Astrid'; return { title: 'Jemand geht allein', portrait: SPRECHER[n] || 'astrid', html: `<p>${n} geht seit Tagen am Rand des Lichts. Heute bleibt ein Schlitten mit einer kranken Frau liegen, und nur ${n} ist stehen geblieben.</p>`,
  choices: [{ text: 'Umkehren und die Frau selbst tragen', meta: '−3 Max-LP', action: () => { G.maxHp -= 3; G.hp = Math.min(G.hp, maxHpEff()); heldZurueck(); G.flags.held_geholt = 'getragen'; nodeDone(`${n} nimmt die andere Seite der Trage. „Gut“, sagt ${n}. Mehr nicht.`); } },
    { text: 'Einen Platz für sie kaufen', meta: '−10 Vorräte', disabled: G.supplies < 10, action: () => { G.supplies -= 10; heldZurueck(); G.flags.held_geholt = 'bezahlt'; nodeDone(`Das Brising wechselt die Hand. ${n} sieht das Brising an, dann dich, und kommt mit.`); } }, { text: 'Weitergehen', action: () => { delete G.flags.held_ruf; nodeDone(`${n} dreht sich nicht um.`); } }] }; } };
// Der Vorteil der Neuankömmlinge: im ersten Zug eine Karte mehr
{ const alt = trossZug; trossZug = () => (v14() && G.treck && G.treck.neue > 0 && C.turn === 1 && !C.lern && !isSchrein() && !isSenken() ? 1 : 0) + alt(); }
// Nachtlager: keine Frage mehr, wer außen schläft. Die Geschichte des Abends, dann der Morgen
{ const alt = legDone; legDone = () => { if (!v14()) return alt(); const i = G.leg.i, lines = finishLeg(i, 0); G.leg = null; G.arrival = { i, lines: [].concat(G.rueckblick || [], lines) }; G.rueckblick = null; if (i === 5 && G.treck && !G.treck.neue && !G.flags.neue_da) { G.flags.neue_da = true; G.treck.neue = 1; G.arrival.lines.push('Am Rand des Lichts stehen Fremde. Sie kennen hier jeden Weg und ziehen mit euch.'); } go('ankunft'); }; }

// ---------- Decks: Akt I Glut mit Bror, Akt II Zorn mit Runa, im Finale beides ----------
const GLUT_WEG = c => ['hitze', 'stein'].includes(buildVon(c.id)) || c.id === 'gef_bror' || c.id === 'urdfunke';
// Nach dem ersten Kampf in Akt II: Glut und Bror gehen auf den Schlitten und kommen im Finale wieder. Dafür fünfmal Zorn wählen
function deckUmbau(done) {
  if (G.flags.zorndeck && G.glutdeck) return zornWahl(G.flags.zornwahl || 0, done);   // neu geladen: Das Glut-Deck liegt schon sicher, nur die offenen Wahlen fehlen
  const alle = G.deck.concat(G.schlitten || []); G.glutdeck = { deck: G.deck.filter(c => zaehlt(c)).map(c => Object.assign({}, c)) };
  // S-64: Wer in Akt I klar gebaut hat, verlor hier fast sein ganzes Deck und stand schlechter da als ein planloser Spieler. Jetzt zählt, was man weglegt: je zwei Glut-Karten eine Wahl, und jede Verbesserung wandert mit
  const weg = G.deck.filter(c => GLUT_WEG(c) && zaehlt(c)); G.flags.zornstufen = weg.filter(c => c.up).length; const wahlen = zornWahlen(weg.length);
  G.deck = G.deck.filter(c => !GLUT_WEG(c)); G.schlitten = (G.schlitten || []).filter(c => !GLUT_WEG(c));
  G.kann = G.kann || {}; G.kann.trotz = true; G.kann.saga = true; delete G.kann.hitze; delete G.kann.stein; G.fokus = 'trotz'; G.flags.build39 = 'trotz'; G.flags.zorndeck = true;
  while (deckAnzahl() < 9) G.deck.push({ id: G.deck.filter(c => c.id === 'schildwall').length < 4 ? 'schildwall' : 'speerhieb', up: false });
  G.hp = Math.max(G.hp, Math.ceil(maxHpEff() * .75));   // Rast nach dem Reif-Kampf: Zorn-Karten kosten LP, mit 4 LP wählt die keiner
  zornWahl(wahlen, done);
}
const zornWahlen = n => Math.max(4, Math.min(8, Math.round(n / 2)));   // [Wert]
function zornWahl(n, done) { G.flags.zornwahl = n; saveGame(); if (n <= 0) return done(); openReward('zorn', () => zornWahl(n - 1, done), `NOCH ${n} ${n === 1 ? 'KARTE' : 'KARTEN'}`); }
let ZORN_FREI = .8;   // [Wert]
{ const ws = wahlSchema; wahlSchema = function () { return v14() && G.flags.zorndeck && !G.zorndeck ? ['trotz', rnd() < ZORN_FREI ? '' : 'trotz', ''] : ws(); }; }
{ const alt = rollRewards; rollRewards = kind => { if (kind !== 'zorn') return alt(kind);
    const da = id => G.deck.filter(c => c.id === id).length, P = k39('trotz').filter(id => da(id) < 2), out = [], gibt = P.filter(id => ['k_kraft', 'k_bruell', 'k_blut', 'k_schule'].includes(id));
    if (!G.deck.some(c => ['k_kraft', 'k_bruell', 'k_blut', 'k_schule', 'k_dick'].includes(c.id)) && gibt.length) { const id = gibt[Math.floor(rnd() * gibt.length)]; P.splice(P.indexOf(id), 1); out.push({ id, up: false }); } 
    // S-64: Eine Karte baut Zorn, die anderen beiden sind meist einfach nur gut. Vorher waren alle drei Zorn-Karten, dann gewann auch das planlose Deck
    const F = k39('').filter(id => !istEinfach(id) && da(id) < 2); if (!out.length) { const L = P.filter(id => !(CARDS[id].type === 'Kraft' && da(id))), id = L[Math.floor(rnd() * L.length)]; P.splice(P.indexOf(id), 1); out.push({ id, up: false }); }
    while (out.length < 3 && F.length && rnd() < ZORN_FREI) out.push({ id: F.splice(Math.floor(rnd() * F.length), 1)[0], up: false });
    while (out.length < 3 && P.length) { const id = P.splice(Math.floor(rnd() * P.length), 1)[0]; if (!(CARDS[id].type === 'Kraft' && da(id))) out.push({ id, up: false }); } return out; }; }
const REIF_KAMPF = { title: 'Reif auf den Schilden', enemies: ['hrimnirs_jaeger', 'pluenderer'], rewards: 'none', hpBonus: 1.2, dmgBonus: 1.25, reif: true };   // [Wert] knapp zu gewinnen, obwohl nichts mehr brennt
function akt2Beginn(done) { startFight(Object.assign({}, REIF_KAMPF, { onWin: () => typeof regie === 'function' && SCENES.a2_wuetend14 ? go('a2_wuetend14') : openInfo('Der Keim antwortet nicht', `<p>Jede Flamme ist am Reif verpufft. Hrimnirs Leute haben sich auf dich vorbereitet.</p>${Q('Astrid', 'So gewinnen wir keinen zweiten Kampf. Leg die Glut weg, Kari. Womit kämpfst du, wenn dir kalt ist?')}${Q('Kari', 'Ich bin nicht kalt. Ich bin wütend.')}<p><b>Deine Glut-Karten und Brors Karten liegen auf dem Schlitten. Sie kommen wieder, sobald der Reif bricht.</b></p><p>Bis dahin kämpfst du mit <b>Zorn</b>: Jeder Zorn macht jeden Angriff um 1 stärker, den ganzen Kampf lang. Beginnt dein Zug mit 6 oder mehr, verliert Kari diesen Zug lang die Kontrolle: anderthalbfacher Schaden, kein Block, und seine Angriffe treffen irgendwen. Such dir zuerst eine Karte, die Zorn gibt. Du wählst fünfmal.</p>`, 'Neu aufstellen', () => deckUmbau(done)) })); }
// Finale: zweiter Kampf mit dem Glut-Deck aus Akt I. Danach liegt wieder das Zorn-Deck da
function glutZurueck(kampf) { G.zorndeck = { deck: G.deck, kann: Object.assign({}, G.kann) }; G.deck = G.glutdeck ? G.glutdeck.deck.map(c => Object.assign({}, c)).filter(c => c.id !== 'gef_bror') : G.deck; if (!G.deck.some(c => c.id === 'gef_runa') && G.zorndeck.deck.some(c => c.id === 'gef_runa')) G.deck.push({ id: 'gef_runa', up: false }); Object.assign(G.kann, { hitze: true, stein: true }); saveGame(); kampf(); }
function glutWiederWeg() { if (!G.zorndeck) return; G.deck = G.zorndeck.deck; G.kann = G.zorndeck.kann; delete G.zorndeck; }

// ---------- Händler: alles gegen Brising ----------
function laden14(key, who, sh, intro, onClose) {
  if (!sh.v14) { sh.v14 = true; const da = sh.picks; while (sh.picks.length < 4) { const p = rollRewards('shop').find(x => !da.some(y => y.id === x.id)); if (!p) break; sh.picks.push(p); } sh.relic = randomRelic(['common', 'uncommon']); }
  const kann = n => G.supplies >= n, zu = () => { closeOverlay('ov-shop'); if (onClose) onClose(); else renderScene(); }, neu = () => { saveGame(); const tb = document.getElementById('topbar'); if (tb && typeof topbarHTML === 'function') tb.outerHTML = topbarHTML(); openShop(key, who, intro, onClose); }, preis = p => PREIS14[stufe(p.id)] || 6, S = n => mitZeichen(`${n} Brising`), rot = n => kann(n) ? '' : ' knapp';
  window._l14 = (was, i) => { const zahl = n => { if (!kann(n)) return false; G.supplies -= n; return true; };
    if (was === 'karte') { const p = sh.picks[i], n = preis(p); if (sh.bought[i]) return; return karteGross({ id: p.id, up: p.up }, kann(n) ? { okText: `Kaufen (${n} Brising)`, ok: () => { if (!zahl(n)) return; sh.bought[i] = true; const k = gainCard(p.id, !!p.up, { wahl: true, chronik: `${who}: ${CARDS[p.id].name} gekauft.` }); saveGame(); tauschWahl(k, neu); } } : {}); }
    if (was === 'relikt') { if (sh.relicBought || !zahl(PREIS14.relikt)) return; sh.relicBought = true; (G.flags.laden_relikt = G.flags.laden_relikt || {})[akt14()] = true; gainRelic(sh.relic); return neu(); }
    if (was === 'salbe') { if (sh.salve || !zahl(PREIS14.salbe)) return; sh.salve = true; G.hp = Math.min(maxHpEff(), G.hp + 5); return neu(); }
    if (was === 'essen') { if (sh.essen || !zahl(PREIS14.essen)) return; sh.essen = true; G.maxHp += 2; G.hp += 2; return neu(); }
    if (was === 'weg') { if (sh.removed || !kann(PREIS14.weg)) return; return pickCard('Welche Karte gibst du ab?', c => !istPerson(c.id), k => { zahl(PREIS14.weg); sh.removed = true; const c = G.deck.splice(k, 1)[0]; kartenEreignis(c.id, 'weg'); neu(); }); } };
  const ding = (was, n, t, x, weg, satt) => `<button class="l14-d${rot(n)}" ${weg || satt ? 'disabled' : ''} onclick="window._l14('${was}')"><b>${t}</b><span>${x}</span><em>${weg ? 'verkauft' : S(n)}</em></button>`;
  overlay('ov-shop', `${who} · ${S(G.supplies)} <span class="lp-kopf">${zeichen('lp')} ${G.hp}/${maxHpEff()}</span>`, `${sortenZeile()}<div class="l14"><div class="l14-karten">${sh.picks.map((p, i) => `<button class="pick${rot(preis(p))}" ${sh.bought[i] ? 'disabled' : ''} onclick="window._l14('karte',${i})">${cardHTML({ id: p.id, up: p.up }, 'md')}${sh.bought[i] ? '' : sortenMarke(p.id)}<em>${sh.bought[i] ? 'verkauft' : S(preis(p))}</em></button>`).join('')}</div>
    <div class="l14-dinge">${sh.relic && (sh.relicBought || !ladenReliktWeg()) ? `<button class="l14-d l14-r${rot(PREIS14.relikt)}" ${sh.relicBought ? 'disabled' : ''} onclick="window._l14('relikt')">${reliktMedaillon(sh.relic)}<b>${RELICS[sh.relic].name}</b><span>${reliktText(sh.relic)}</span><em>${sh.relicBought ? 'verkauft' : S(PREIS14.relikt)}</em></button>` : ''}${ding('salbe', PREIS14.salbe, 'Salbe', G.hp >= maxHpEff() && !sh.salve ? 'Du bist gesund' : '+5 LP', sh.salve, G.hp >= maxHpEff())}${ding('essen', PREIS14.essen, 'Satt essen', '+2 Max-LP', sh.essen)}${ding('weg', PREIS14.weg, 'Karte abgeben', 'für immer aus dem Deck', sh.removed)}</div></div>`, [{ text: 'Fertig', red: true, action: zu }], true);
}

// ---------- Einbau in die Geschichte ----------
// Bror ist der Begleiter in Akt I, Runa in Akt II. Odd und Freya ziehen mit, kämpfen aber nicht als Karte mit
{ const alt = gainCard; gainCard = (id, up, why) => v14() && ['gef_odr', 'gef_freja'].includes(id) ? { id, up: !!up } : alt(id, up, why); }
// Die alten Schlitten gibt es nicht mehr
{ const f = friert; friert = (a, b) => v14() ? undefined : f(a, b); const t = tautAuf; tautAuf = id => v14() ? undefined : t(id);
  if (typeof waehleSchlitten === 'function') { const w = waehleSchlitten; waehleSchlitten = (a, b, fn) => v14() ? fn(null) : w(a, b, fn); }
  if (typeof tauenLassen === 'function') { const x = tauenLassen; tauenLassen = fn => v14() ? fn() : x(fn); } }
// Vor dem Endgegner von Akt I: eine seltene Karte, für Kari oder von Bror
{ const alt = seeKampf; seeKampf = mehr => { if (!v14() || G.flags.selten14) return alt(mehr); openReward('selten', () => { G.flags.selten14 = true; saveGame(); alt(mehr); }, 'EINE SELTENE KARTE'); }; }
// Ende von Akt I: nur die Opfer und die Weltkarte, dann weiter
function opferZeilen() { const W = G.treck.weg, n = k => W.filter(w => w.wer === k).length, Z = [['frei', n('frei')], ['alte', n('alte')], ['kinder', n('kinder')], ['neue', n('neue')], ['los', n('los')]].filter(z => z[1]);
  const T = { frei: x => `<b>Freiwillige</b> blieben ${x === 1 ? 'einmal' : x + '-mal'} am Rand sitzen.`, alte: x => `<b>Die Alten</b> hast du ${x === 1 ? 'einmal' : x + '-mal'} zurückgelassen.`, kinder: x => `<b>Kinder</b> hast du ${x === 1 ? 'einmal' : x + '-mal'} zurückgelassen.`, neue: () => '<b>Die Fremden</b> sind wieder allein.', los: x => `<b>Das Los</b> fiel ${x === 1 ? 'einmal' : x + '-mal'}.` };
  return Z.length ? Z.map(([k, x]) => `<p>${T[k](x)}</p>`).join('') : '<p>Noch hast du niemanden zurückgelassen.</p>'; }
{ const alt = SCENES.akt1_ende; SCENES.akt1_ende = () => { if (!v14()) return alt();
    return { bg: 'spiegelsee', portrait: null, kicker: `ENDE AKT I · TAG ${G.day}`, title: 'Der Weg ins Niemandsland', html: `<p>Hinter euch schnappen die Riegel ein. Ihr lauft über den Kraterrand nach Osten.</p>${opferZeilen()}`,
      choices: [{ text: 'Weiter: Akt II', red: true, action: () => testerFragen('akt1', () => go('a2_titel')) }, { text: 'Weltkarte ansehen', action: () => openMap() }] }; }; }
{ const alt = SCENES.a2_titel; SCENES.a2_titel = () => { const sc = alt(); if (!v14()) return sc;
    sc.choices = [{ text: 'Aufbrechen nach Osten', red: true, action: () => { aufenthalt(5); G.station = 5; G.caravanActive = true; G.hp = maxHpEff(); brisingDazu(LOHN.boss); addChronik(`Tag ${G.day}: Die Karawane verlässt den Spiegel-See nach Osten. Akt II beginnt.`);
      truheOeffnen(() => { G.flags.akt2 = true; go('a2_reif14'); }, 'Was der Wächter bewacht hat'); } }]; return sc; }; }
// Finale von Akt II: erst Zorn gegen den Hauptmann, dann Rast am Schlitten, dann Glut gegen Hrimnirs Garde. Runa bleibt dabei
{ const alt = SCENES.c2_eis; SCENES.c2_eis = () => { if (!v14()) return alt();
    return { bg: 'a2_kliff', portrait: 'odr', kicker: 'PHASE 3 · MORGEN', title: 'Der Reif muss herunter', html: `${SZA('Draußen auf dem Eis steht Hrimnirs Garde. Weiß bis zum Helm.')}${Q('Odd', 'Reif ist nur Wasser, das sich für Eisen hält. Ich habe die Nacht über etwas gebaut. Es macht Krach, und dann haben die da drüben nichts mehr an, was gegen dich hilft.')}${Q('Kari', 'Der Keim ist still, seit ich wütend bin.')}${Q('Astrid', 'Dann hör auf damit. Torvald hat gelogen, damit du losgehst. Und du bist hier.')}<p><b>Der Keim antwortet wieder. In diesem letzten Kampf spielst du dein Glut-Deck aus Akt I. Dein Zorn-Deck wartet am Schlitten.</b></p>`,
      choices: [{ text: 'Mit der Glut hinaus aufs Eis', red: true, action: () => { G.hp = maxHpEff(); glutZurueck(() => startFight({ title: 'Feuer gegen Reif', enemies: ['reifgarde', 'reifgarde'], wellen: [['hrimnirs_jaeger', 'reifgarde']], isBoss: true, glut: true, hpBonus: FINALE.garde[0], dmgBonus: FINALE.garde[1], rewards: 'none', onWin: () => { glutWiederWeg(); G.flags.c2 = true; G.maxHp = Math.max(10, G.maxHp - 2); G.hp = Math.max(1, Math.ceil(maxHpEff() / 2)); addChronik(`Tag ${G.day} · Kliff: Odds Apparat bricht den Reif. Kari brennt wieder.`); go('c2_danach'); } })); } }] }; }; }

// Der Reif-Kampf erklärt sich im Augenblick, in dem er beginnt, vor dem ersten Zug (Neuling-Test Akt II: „Ich hielt es für einen Fehler“)
function reifErklaeren() { if (G.flags.reif_erklaert) return; G.flags.reif_erklaert = true; setTimeout(() => openInfo('Reif', `${Q('Astrid', 'Die Schilde sind nass! Und von dir kommt keine Flamme. Nimm, was nicht brennt!')}<p>Gegen nasse Schilde hilft Karis Feuer nicht. In diesem Kampf bekommst du <b>keine Hitze</b>. Glut-Karten, die Hitze kosten, kannst du nicht spielen.</p>`, 'Dann eben so', () => {}), 350); }
{ const alt = renderCombat; renderCombat = function () { const x = alt.apply(this, arguments); if (C && !C.over && C.cfg && C.cfg.reif) reifErklaeren(); document.body.classList.toggle('glut-tot', !!(C && !C.over && typeof glutTot === 'function' && glutTot())); document.body.classList.toggle('raserei-an', !!(C && !C.over && C.raserei)); return x; }; }
// In Akt II gab es viel zu viele Relikte: Nur Truhen, Händler, Endgegner und die großen Stücke der Geschichte bleiben, alles andere wird Brising
const KEIN_RELIKT14 = { runas_rechenstab: [6, 'Runa gibt dir 6 Brising. „Rechne selbst.“'], hallvards_ring: [6, 'In der Gruft: +6 Brising'], thryms_hammer: [0], frejas_ruder: [0] };   // Hammer und Ruder gehören zur Geschichte, sind aber kein Relikt mehr
{ const alt = gainRelic; gainRelic = function (id) { const k = v14() && KEIN_RELIKT14[id]; if (k) { if (k[0]) { brisingDazu(k[0]); toast(k[1]); } return false; } return alt.apply(this, arguments); }; }
const akt14 = () => G.flags.akt2 ? 2 : 1, ladenReliktWeg = () => !!(G.flags.laden_relikt || {})[akt14()];   // ein gekauftes Relikt je Akt

// Der alte Nachtabschnitt („Blase weiten oder eng halten“) und die Frage nach den hinteren Schlitten sind durch die Triage ersetzt
{ const alt = legScene; legScene = function (i, ev) { if (v14() && G.leg && G.leg.step === 'night') { setTimeout(() => { if (G.leg) legDone(); }, 0); return { bg: 'lager', kicker: 'NACHTLAGER', title: 'Der Morgen', html: '<p>Es schneit.</p>', choices: [] }; } return alt(i, ev); };
  const f = LAGER.l2.fragen; LAGER.l2.fragen = () => f().filter(x => !(v14() && x.title === 'Die hinteren Schlitten')); }

// Das Finale am Kliff: Der Hauptmann starb in einem Zug, die Garde tat niemandem weh (Neuling-Test Akt II). [Wert] gemessen mit tests/umbau_akt1.js
const FINALE = { ring: 1.9, mauer: 1.7, hauptmann: [2.1, .95], garde: [1.8, 1] };
{ const alt = startFight; startFight = function (cfg) { if (v14() && cfg) { const x = { 'Durch den Ring': [FINALE.ring, 1], 'Die Mauer aus Booten': [FINALE.mauer, 1.1], 'Der Hauptmann am Tor': FINALE.hauptmann }[cfg.title]; if (x && !cfg.finale) { cfg.finale = true; cfg.hpBonus = (cfg.hpBonus || 1) * x[0]; cfg.dmgBonus = (cfg.dmgBonus || 1) * x[1]; if (cfg.title === 'Der Hauptmann am Tor') cfg.wellen = [['messing_brille', 'pluenderer']]; } } return alt.apply(this, arguments); }; }
// Solange die Glut schweigt: keine Hitze-Relikte, keine Bror- oder Glut-Karten
const glutSchweigt = () => v14() && G.flags.zorndeck && !G.zorndeck;
{ const alt = randomRelic; randomRelic = function (t) { for (let k = 0; k < 14; k++) { const id = alt(t); if (!id || !glutSchweigt() || !/Hitze|überhitz|Glut/.test(RELICS[id].text + reliktText(id))) return id; } return null; };
  const a0 = rollRewards; rollRewards = kind => { const P = a0(kind); if (kind === 'zorn' && (G.flags.zornstufen || 0) > 0) { G.flags.zornstufen--; P.forEach(p => { if (CARDS[p.id].up) p.up = true; }); } return P; };
  const a = rollRewards; rollRewards = function (kind) { if (!glutSchweigt()) return a(kind); let P = a(kind).filter(c => !GLUT_WEG(c)); for (let k = 0; k < 6 && P.length < 3; k++) a(kind).forEach(c => { if (P.length < 3 && !GLUT_WEG(c) && !P.some(p => p.id === c.id)) P.push(c); }); return P; }; }

{ const alt = SCENES.c2_danach; SCENES.c2_danach = () => { const sc = alt(); if (v14()) sc.html += '<p><b>Kari hat alles gegeben, was in ihm brannte: halbes Leben, −2 Max-LP.</b></p>'; return sc; }; }

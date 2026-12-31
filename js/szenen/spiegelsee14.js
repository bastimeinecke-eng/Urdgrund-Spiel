// Der Spiegel-See ab 1.4 (E-83, Punkt 2; freigegeben am 26.12.2026). Texte wörtlich aus docs/story/texte_fuer_bau/E-83_spiegelsee.md. Alte Spielstände behalten den alten Ablauf.
// Ankunft → Angebot → Abend → Runa nimmt Maß → Treppe oder Wache → Aufbruch → Kampf → Ende von Akt I → (Akt II) Hrimnir und der Reif → erster Kampf → „Ich bin wütend“
const see14 = () => v14() && !!(G.flags.see14 || !G.flags.zeitluege_haltung);   // wer schon mitten im alten Ablauf steckt, spielt ihn zu Ende
const mitOdd = () => G.companions.includes('odr');
{ const alt = SCENES.spiegelsee_hub; SCENES.spiegelsee_hub = () => { if (!see14()) return alt();
    if (!G.flags.see14) { const r = regie('15_see_ankunft');
      return { ...r, sequenz: r.sequenz.filter(e => e.wer !== 'Bror' && !/Für den Großen/.test(e.text || '') || G.flags.saved_bror), ende: () => { G.flags.see14 = 'da'; go('see14_angebot'); } }; }
    if (G.flags.see14 === 'da') return SCENES.see14_angebot();
    return { bg: 'sp_ankunft', img: 'sp_ankunft', portrait: 'verdandi', kicker: `SPIEGEL-SEE · ABEND · TAG ${G.day}`, title: 'Der Spiegel-See',
      pins: [{ x: 61, y: 40, label: 'Der Baum', done: G.visited.see_odd, action: () => go('see14_odd') }, { x: 80, y: 66, label: 'Draußen vor dem Glas', done: G.visited.see_draussen, action: () => go('see14_draussen') },
        { x: 32, y: 73, label: 'Heilstube', done: G.visited.triage, action: () => go('spiegelsee_heilstube') }, !G.flags.gunnar_weg && { x: 12, y: 60, label: 'Gunnar bei den Säcken', done: G.visited.see_gunnar, action: () => go('see14_gunnar') }].filter(Boolean),
      html: '<p>Verdandi will Karis Keim für ihren Baum. Er gibt sofort Wärme, Karis Baum braucht hundert Jahre. Am Morgen will sie eine Antwort.</p>',
      choices: [{ text: 'Schlafen gehen', red: true, action: () => { G.note = {}; go('see14_mass'); } }] }; }; }
const see14Ort = (marke, bg, wer, titel, html) => () => { G.visited[marke] = true; return { bg, img: bg, portrait: wer, kicker: 'SPIEGEL-SEE · ABEND', title: titel, html, choices: [back(null, 'spiegelsee_hub')] }; };
Object.assign(SCENES, {
  see14_angebot: () => { const antwort = (text, b, k, satz) => ({ text, bleibt: true, act: () => {}, folge: [].concat(satz).map(t => ({ b, k, wer: 'Verdandi', text: `„${t}“` })) });
    return { ...regie('15_see_angebot'), frage: 'Was sagst du ihr?', wahl: [
      antwort('„Und wenn ich Nein sage?“', 'sp_zeitluege', [17, 30, 1.8], ['Dann frieren meine Leute weiter, und deine auch.', 'Ich würde dich morgen noch einmal fragen.']),
      antwort('„Du hast die Zwerge ertränkt.“', 'sp_zeitluege', [17, 30, 1.8], ['Ja. Dreitausend. Ich dachte, sonst sterben alle.', 'Frag mich nicht, wie ich schlafe.']),
      antwort('„Was wird dann aus mir?“', 'sp_zeitluege', [17, 30, 1.8], ['Du bleibst hier. Du hast es warm, und du bist nie allein.']),
      { text: '„Ich muss darüber schlafen.“', ziel: 'see14_schlaf', act: () => { G.flags.see14 = 'abend'; addKnowledge('quote_eins_von_vier'); addChronik(`Tag ${G.day} · Spiegel-See: Verdandi will den Keim für ihren eigenen Baum. Karis Baum braucht hundert Jahre. Astrid und Torvald wussten es.`); } }] }; },
  see14_schlaf: () => { const r = regie('15_see_schlaf'); if (!mitOdd()) r.sequenz = r.sequenz.slice(0, 2).concat({ b: 'seq_astrid_blick', k: [76, 34, 1.7], wer: 'Astrid', text: '„Der hat uns einiges nicht erzählt.“' }); return { ...r, ende: () => go('spiegelsee_hub') }; },
  see14_odd: () => see14Ort('see_odd', 'sp_brisingbaum', mitOdd() ? 'odr' : 'kaelen', 'Der Baum aus Brising', mitOdd() ? `${Q('Odd', 'Gute Arbeit. Das ärgert mich.')}${Q('Kari', 'Was hast du für sie getan, Odd?')}${Q('Odd', 'Frag mich, wenn wir hier weg sind. <i>(Pause.)</i> Bitte.')}` : '<p>Er reicht bis unter das Glas. Jedes Blatt ist geschmiedet. Es bewegt sich keines.</p>')(),
  see14_draussen: see14Ort('see_draussen', 'sp_ankunft', 'kaelen', 'Draußen vor dem Glas', '<p>Eine Frau rückt zur Seite, damit Kari ans Feuer kann. „Du bist der Warme“, sagt sie. „Setz dich ruhig. Du bist der Erste von drinnen, der herauskommt.“</p>'),
  see14_gunnar: () => see14Ort('see_gunnar', 'sp_gunnar', 'gunnar', 'Gunnar bei den Säcken', Q('Gunnar', 'Ich habe nachgezählt. Hier fehlt nichts. Weißt du, wie lange ich das nicht mehr gesagt habe?'))(),
  see14_mass: () => ({ ...regie('15_see_mass'), frage: 'Runa sieht zur Tür. Wenn du nichts sagst, geht sie.', wahl: [{ text: '„Warum sagst du mir das?“', act: () => {}, nach: () => go('see14_warum') }] }),
  see14_warum: () => ({ ...regie('15_see_warum'), ende: () => { G.flags.zeitluege_haltung = 'wuetend'; saveGame(); go('see14_wahl'); } }),
  see14_wahl: () => ({ ...regie('15_see_treppe'),
    frage: 'Wann geht ihr?', wahl: [
      { b: 'wahl_treppe', k: [46, 66, 1.4], text: 'Sofort los', meta: 'Die Treppe schaffen nicht alle.', act: () => { G.flags.see_flucht = 'nacht'; }, nach: () => go('see14_treppe') },
      { b: 'wahl_wache', k: [52, 36, 1.4], text: 'Bis zum Morgen warten', meta: 'Alle kommen mit. Die Wache will ein Relikt oder zwei Karten. Kammer neun friert eine Nacht.', act: () => { G.flags.see_flucht = 'morgen'; }, nach: () => go('see14_wache') }] }),
  see14_treppe: () => ({ bg: 'wahl_treppe', img: 'wahl_treppe', portrait: 'runa', kicker: 'SPIEGEL-SEE · NACHT', title: 'Vierhundert Stufen', html: '<p>Die Stufen sind schmal und vereist. Mit den Schlitten müssen sie einzeln hinauf, ohne ein Wort.</p>', choices: [{ text: 'Wer kommt nicht mit hinauf?', red: true, action: () => treppeWahl(() => go('see14_aufbruch')) }] }),
  see14_wache: () => ({ bg: 'wahl_wache', img: 'wahl_wache', portrait: null, kicker: 'SPIEGEL-SEE · NORDTOR · MORGEN', title: 'Die Wache am Nordtor', html: '<p>Die Wache hält die Hand auf und sieht dabei weg.</p>', choices: [
      { text: 'Ein Relikt geben', meta: `${bestechRelikte().length} zur Wahl`, disabled: !bestechRelikte().length, action: () => bestechRelikt() }, { text: 'Zwei Karten geben', meta: 'Für immer aus dem Deck', disabled: G.deck.filter(k => !istPerson(k.id)).length < 6, action: () => bestechKarten() }] }),
  see14_aufbruch: () => { if (G.flags.astrid_see) return SCENES.see14_zieh(); const s = G.flags.gunnar_saecke, gunnar = '„Ich bleibe auch. Hier ist es warm.“', mehr = s === 'blossgestellt' ? '„Du hast mich vor allen als Dieb hingestellt. Hier kennt mich keiner.“' : s === 'schuldet' ? '„Zwei Säcke schulde ich dir. Das vergesse ich nicht. Ich vergesse nur gern, wo ich sie hingetan habe.“' : '';
    const w = wert => ({ act: () => { G.flags.astrid_see = wert; }, nach: () => go('see14_zieh') }), r = regie('15_see_aufbruch', { werte: { gunnar }, optionen: [{ meta: 'Im Kampf beginnt ein Wächter mit Block', ...w('gehoert') }, { meta: 'Kostet nichts', ...w('zieh') }] });
    if (mehr) r.sequenz.splice(r.sequenz.findIndex(e => e.wer === 'Gunnar') + 1, 0, { b: 'sp_gunnar', k: [58, 45, 1.2], wer: 'Gunnar', text: mehr });
    if (G.flags.gunnar_weg) r.sequenz = r.sequenz.filter(e => e.wer !== 'Gunnar' && !/Gunnar/.test(e.text || ''));
    return r; },
  see14_zieh: () => ({ ...regie('15_see_zieh'), ende: () => { ueberlaufen(); saveGame(); seeKampf({ wacheBlock: G.flags.astrid_see === 'gehoert' ? 8 : 0, onWin: () => { aufenthalt(5); go('see14_knoten'); } }); } }),   // [Wert] 8 Block für den Preis des Zuhörens
  see14_knoten: () => ({ ...regie('15_see_knoten'), ende: () => go('akt1_ende') })
});
const bestechRelikte = () => G.relics.filter(r => !['torvalds_speer', 'schildbuckel'].includes(r));
function wacheFertig(html) { openInfo('Die Wache am Nordtor', `${Q('Wache', 'Dafür bin ich bis Mittag blind. Die Automaten nicht. Die nehmen kein Geld.')}${html || ''}`, 'Durch das Tor', () => go('see14_aufbruch')); }
function bestechRelikt() { window._brr = id => { G.relics = G.relics.filter(r => r !== id); addChronik(`Tag ${G.day} · Nordtor: Kari besticht die Wache mit „${RELICS[id].name}“.`); G.scene = 'see14_aufbruch'; saveGame(); closeOverlay('ov-bossrelic'); wacheFertig(); };
  overlay('ov-bossrelic', 'Was bekommt die Wache?', `<div class="relic-row">${bestechRelikte().map(r => `<button class="relic-pick" onclick="window._brr('${r}')">${reliktMedaillon(r)}<b>${RELICS[r].name}</b><span>${reliktText(r)}</span></button>`).join('')}</div>`, [{ text: 'Zurück', action: () => closeOverlay('ov-bossrelic') }]); }
function bestechKarten() {   // beide Karten erst zusammen abgeben, sonst kostet Neuladen dazwischen eine dritte
  const darf = c => !istPerson(c.id); pickCard('Welche Karte gibst du ab? Zwei will sie haben.', darf, a => { const A = G.deck[a]; pickCard('Und die zweite?', c => darf(c) && c !== A, b => { const B = G.deck[b];
    G.deck = G.deck.filter(c => c !== A && c !== B); [A, B].forEach(c => kartenEreignis(c.id, 'weg')); addChronik(`Tag ${G.day} · Nordtor: Kari besticht die Wache mit zwei Karten.`); G.scene = 'see14_aufbruch'; saveGame(); wacheFertig('<p>Zwei von euren Leuten bleiben bei ihr und nehmen mit, was sie dir beigebracht haben.</p>'); }, true); }, true); }
// Triage auf der Treppe: Alte oder Kinder. Ist eine Gruppe fort, steht nur die andere da, sind beide fort, Freiwillige oder das Los
function treppeWahl(done) {
  const T = G.treck, satz = { alte: 'Sie schaffen die Stufen nicht.', kinder: 'Sie schaffen sie nicht leise.' }, folge = { alte: 'Eine Alte setzt sich auf die unterste Stufe. „Geht schon mal vor“, sagt sie.', kinder: 'Ein Schlitten mit schlafenden Kindern bleibt unten stehen. Nils legt seine Decke dazu.' };
  let L = ['alte', 'kinder'].filter(k => T[k] > 0); if (!L.length) L = ['frei'].filter(k => T[k] > 0).concat('los');
  const el = document.createElement('div'); el.className = 'treck14'; el.id = 'ov-treck'; const zeig = h => { el.innerHTML = `<img class="tk-bild" src="assets/szenen/wahl_treppe.jpg" alt=""><div class="tk-schatten"></div><div class="tk-inhalt">${h}</div>`; };
  zeig(`<h2>Wer kommt nicht mit hinauf?</h2><div class="tk-wahl">${L.map(k => `<button class="tk-k tk-${k}" data-k="${k}">${k === 'los' ? '' : treckBild(k)}<b>${TRECK[k].name}</b><span>${satz[k] || TRECK[k].satz()}</span></button>`).join('')}</div>`);
  el.querySelectorAll('.tk-k').forEach(b => b.onclick = () => { const k = b.dataset.k; if (!b.classList.contains('an')) { el.querySelectorAll('.tk-k').forEach(x => x.classList.toggle('an', x === b)); b.querySelector('span').textContent = 'Noch einmal tippen, dann gilt es.'; return; }
    const e = treckOpfer(k); if (typeof logbuch === 'function') logbuch('treck', { stelle: 'treppe', wer: k }); G.scene = 'see14_aufbruch'; saveGame(); sfx('chime');
    zeig(`<h2>Die unterste Stufe</h2><p class="tk-folge">${folge[k] || e.text}</p>${e.karte ? `<div class="tk-karte">${cardHTML(e.karte, 'md')}<small>für immer aus deinem Deck</small></div>` : ''}<p class="tk-held">${treckFolge(k, e)}</p><button class="btn red">Weiter</button>`); el.querySelector('.btn').onclick = () => { el.remove(); done(); }; });
  stage().appendChild(el);
}
{ const alt = combatStart; combatStart = function (cfg) { const r = alt.apply(this, arguments); if (cfg && cfg.wacheBlock && C && C.enemies[0]) { C.enemies[0].block += cfg.wacheBlock; KAMPF_HOOKS.changed(); } return r; }; }
// ---------- Aktende: nur die Opfer, dann Weltkarte und weiter ----------
{ const alt = SCENES.akt1_ende; SCENES.akt1_ende = () => { const sc = alt(); if (v14()) sc.html = opferZeilen(); return sc; }; }
// ---------- Akt II, Anfang ----------
Object.assign(SCENES, {
  a2_reif14: () => ({ ...regie('16_reif'), ende: () => akt2Beginn(() => startRoute(5)) }),
  a2_wuetend14: () => ({ ...regie('16_wuetend'), ende: () => openInfo('Zorn', '<p><b>Deine Glut-Karten und Brors Karten liegen auf dem Schlitten. Sie kommen wieder, sobald der Reif bricht.</b></p><p>Bis dahin kämpfst du mit <b>Zorn</b>: Jeder Zorn macht jeden Angriff um 1 stärker, den ganzen Kampf lang. Ab 4 Zorn darfst du <b>loslassen</b>: diesen Zug doppelter Schaden, aber dein Block fällt weg, und danach ist der Zorn weg. Am Schlitten stellst du dir dafür ein neues Deck zusammen.</p>', 'Neu aufstellen', () => deckUmbau(() => startRoute(5))) }) });
// ---------- Aquädukt: Runa kennt Kari ----------
{ const alt = SCENES.a2_aquaedukt; SCENES.a2_aquaedukt = () => { const s = a2Step('aq'); if (v14() && G.flags.see14 && s >= 1 && s <= 4) G.flags.runa_trust = true; const sc = alt(); if (!v14() || !G.flags.see14) return sc;
    if (s === 1) { sc.html = sc.html.replace(/<p>Auf dem Steg über euch steht eine junge Frau[^<]*<\/p>/, '<p>Auf dem Steg über euch steht Runa, neben ihr zwei Brising-Wächter.</p>'); }
    if (s === 2) sc.html = `${Q('Runa', 'Kari. Bleib stehen. Noch drei Schritte, und das Rohr nach Kammer neun reißt.')}${Q('Kari', 'Da schlafen deine Mutter und deine Schwester.')}${Q('Runa', 'Darum stehe ich hier.' + (G.flags.see_flucht === 'morgen' ? ' Meine Schwester hustet seit jener Nacht.' : ''))}`;
    if (s === 4) { sc.html = sc.html.replace(Q('Runa', 'Ich komme mit. Nicht für dich. In Kammer neun schlafen meine Mutter und meine Schwester.'), Q('Runa', 'Verdandi weiß, wer dich gewarnt hat. Zurück kann ich nicht. <i>(Pause.)</i> Solange sie dich nicht hat, bleibt das Rohr offen. Also passe ich auf, dass sie dich nicht kriegt.'));
      const c = sc.choices[0], a = c.action; c.action = () => { const r = renderScene; renderScene = () => {}; try { a(); } finally { renderScene = r; } go('zs_verdandi1'); }; }   // erst jetzt ist Runa wirklich fort: Quotenbuch und Gunnars Riegel
    return sc; };
  const g = SCENES.zs_gunnar; SCENES.zs_gunnar = () => { const sc = g(); if (v14() && G.flags.see14 && G.flags.akt2) sc.choices = [{ text: 'Weiter', red: true, action: () => go('a2_aquaedukt') }]; return sc; };
  const l = SCENES.a2_saftkammer; SCENES.a2_saftkammer = () => { const sc = l(); if (v14() && G.flags.see14) sc.html = sc.html.replace('Dann kann Verdandi ihren Baum nie bauen.', 'Dann hält Verdandis Baum nie.'); return sc; }; }

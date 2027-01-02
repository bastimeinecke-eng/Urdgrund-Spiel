// Akt III spielt man Ylva (Entwickler, 25./26.12.2026): „volle Punktzahl und ihr eigenes Deck, in Akt III gibt's ein Intro in ihren Build.“ Sie wählt Bror oder Runa.
// Nur neue Läufe (v14). Regeln und Karten: js/engine/voelker.js. Karis Deck und Relikte liegen in G.kariDeck und G.kariRelikte.
const YLVA_LP = 18, ylvaLauf = () => !!(G && G.figur === 'ylva' && G.volk === 'ylva');
const ylvaKarte = f => Object.assign({ faction: 'niflheim', rarity: 'story', geschichte: true, key: true, fl: '' }, f);   // [Wert] Begleiter nach Ylvas Regeln: ohne Zorn und Hitze
Object.assign(CARDS, {
  vy_bror: ylvaKarte({ name: 'Bror', cost: 1, type: 'Angriff', gefaehrte: 'bror', bild: 'gef_bror', dmg: 4, n: 3, up: { dmg: 6, n: 4 }, nach: c => gainBlock(c.n), text: c => `${c.dmg} Schaden. ${c.n} Block.` }),
  vy_runa: ylvaKarte({ name: 'Runa', cost: 1, type: 'Block', gefaehrte: 'runa', bild: 'gef_runa', block: 4, draw: 1, up: { block: 6 }, text: c => `${c.block} Block. Ziehe ${c.draw}.` }) });
Object.assign(EK_FERTIG, { vy_bror: CARDS.vy_bror, vy_runa: CARDS.vy_runa });

{ const alt = a3Beginn; a3Beginn = function () { const neu = G.figur !== 'ylva' && v14(); if (neu) { G.kariRelikte = G.relics.slice(); G.relics = []; } alt(); if (!neu) return;
    if (typeof glutWiederWeg === 'function') glutWiederWeg(); G.kariDeck = G.deck.filter(c => ['Angriff', 'Block'].includes(CARDS[c.id].type) && !CARDS[c.id].gefaehrte && !/Zorn|Hitze|Glut|glüh|Speer|Werfen|Herausreißen|festen Block/i.test(cardDef(c).text(cardDef(c)))).map(c => ({ id: c.id, up: !!c.up }));   // „Kari fragen“ bringt nur, was Ylva auch benutzen kann
    if (!G.kariDeck.length) G.kariDeck = [{ id: 'gluehender_speer', up: false }, { id: 'schildwall', up: false }].filter(c => CARDS[c.id]);
    Object.assign(G, { volk: 'ylva', deck: V39.start.ylva.map(id => ({ id, up: false })), schlitten: [], maxHp: YLVA_LP, hp: YLVA_LP }); delete G.zorndeck; saveGame(); }; }

function ylvaBuild(done) {
  const x = VOLK39.ylva; window._yb = b => { closeOverlay('ov-probe'); G.ylvaBuild = b; G.probe = undefined; V39.kern[b].forEach(probeKarte); G.deck.push({ id: YLVA_WERT.saga[b], up: false }); saveGame(); done(); };
  overlay('ov-probe', 'Wie jagt Ylva?', `<p class="probe-t"><b>${x.satz}</b> ${x.tipp}</p><div class="probe-builds">${V39.builds.ylva.map(b => `<div class="probe-b"><div class="lern-karten drei">${V39.kern[b].map(id => cardHTML({ id, up: false }, 'lg')).join('')}</div><p>${x[b]}</p><button class="btn red" onclick="window._yb('${b}')">${VOLK_BUILD(b)}</button></div>`).join('')}</div>`, [], true);
}
function ylvaBeute(n, ziel) { G.ylvaLohn = { n, ziel }; saveGame(); ylvaLohn(n, () => go(ziel)); }   // der offene Lohn wird gemerkt: Neuladen lässt nicht noch einmal kämpfen
function ylvaLohn(n, done) {   // nach jedem Sieg eine Karte aus Ylvas Vorrat, dazu das Brising
  const L = probeAngebot(n), zu = id => { if (id) { probeKarte(id); kartenEreignis(id, 'neu'); } closeOverlay('ov-probe'); brisingDazu(LOHN.elite); delete G.ylvaLohn; done(); };
  window._pl = id => karteGross({ id, up: false }, { okText: 'Ins Deck', ok: () => zu(id) });
  overlay('ov-probe', `Sieg · +${LOHN.elite} Brising · Wähle eine Karte`, `${typeof sortenZeile === 'function' ? sortenZeile() : ''}<div class="probe-lohn">${L.map(id => { const g = V39.karten.find(k => k.id === id).g; return `<button class="pick" onclick="window._pl('${id}')">${cardHTML({ id, up: false }, 'lg')}<small class="${g === G.ylvaBuild ? 'mein' : ''}">${g === 'Standard' ? 'OHNE BONUS' : VOLK_BUILD(g).toUpperCase()}</small>${typeof sortenMarke === 'function' ? sortenMarke(id) : ''}</button>`; }).join('')}</div>`, [{ text: 'Keine Karte', action: () => zu(null) }], true);
}
Object.assign(SCENES, {
  a3_ylva: () => { const kopf = { bg: 'zs_a2_drill', portrait: 'ylva', kicker: `UNTERWEGS NACH NORDEN · TAG ${G.day}` };
    if (!G.ylvaBuild) return Object.assign(kopf, { title: 'Ylva zählt ihre Pfeile', html: '<p>Kari hatte Glut und Zorn. Ylva hat eine Armbrust und kalte Hände. Was sie nicht braucht, wirft sie weg, auch mitten im Kampf.</p>', choices: [{ text: 'Ylvas Deck ansehen', meta: `Volle ${YLVA_LP} LP · ein eigenes Deck`, red: true, action: () => ylvaBuild(() => renderScene()) }] });
    if (!G.flags.ylva_begleiter) { const nimm = (k, satz) => () => { G.flags.ylva_begleiter = k; G.deck.push({ id: 'vy_' + k, up: false }); addChronik(`Tag ${G.day}: ${satz}`); saveGame(); renderScene(); }, bror = G.flags.saved_bror || G.companions.includes('bror');
      return Object.assign(kopf, { bg: 'key_bruch', portrait: bror ? 'bror' : 'runa', title: 'Wer geht mit?', html: `<p>Jemand stapft hinter Ylva, Maren und Pelle durch den Schnee. ${bror ? 'Es sind zwei, und sie haben sich nicht abgesprochen.' : 'Es ist Runa.'}</p>${bror ? Q('Bror', 'Ich habe Kari versprochen, dass ich aufpasse. Er hat nicht gesagt, auf wen.') : ''}${Q('Runa', 'Du brauchst jemanden, der rechnet, bevor du schießt.')}${bror ? Q('Maren', 'Einer. Zwei fallen auf.') : ''}`,
        choices: [bror && { text: 'Bror', meta: `${cardDef({ id: 'vy_bror' }).text(CARDS.vy_bror)} Runa bleibt beim Treck`, echo: true, action: nimm('bror', 'Bror geht mit Ylva nach Norden.') }, { text: 'Runa', meta: `${cardDef({ id: 'vy_runa' }).text(CARDS.vy_runa)}${bror ? ' Bror bleibt beim Treck' : ''}`, echo: true, action: nimm('runa', 'Runa geht mit Ylva nach Norden.') }].filter(Boolean) }); }
    if (!G.flags.ylva_uebung) return Object.assign(kopf, { bg: 'kampf_schneefeld', portrait: 'maren', title: 'Zwei Wölfe', html: `<p>Zwei Wölfe folgen euch seit einer Stunde.</p>${Q('Maren', 'Weißt du noch, wie das geht, ohne ein Heer im Rücken?')}`,
      choices: [{ text: 'Die Armbrust spannen', meta: 'Kampf · eine Karte', red: true, action: () => startFight({ title: 'Zwei Wölfe', enemies: ['frostwolf', 'frostwolf'], rewards: 'none', hpBonus: YLVA_WERT.woelfe[0], dmgBonus: YLVA_WERT.woelfe[1], onWin: () => { G.flags.ylva_uebung = true; G.hp = Math.min(maxHpEff(), G.hp + 8); ylvaBeute(1, 'a3_nachhut'); } }) }] });
    return SCENES.a3_nachhut(); } });
const YLVA_WERT = { woelfe: [1.25, 1.4], nachhut: [1, 1.35], welle: [['nachhut_jaeger']], saga: { Bolzen: 'vy_egil', Frost: 'vy_hauch' } };   // [Wert] gemessen mit tests/ylva_pruefen.js
{ const alt = SCENES.a3_nachhut; SCENES.a3_nachhut = () => { if (!v14() || !ylvaLauf()) return alt(); if (G.ylvaLohn) return { bg: 'kampf_schneefeld', portrait: 'ylva', kicker: `TAG ${G.day}`, title: 'Nach dem Kampf', html: '<p>Im Schnee liegt, was die anderen nicht mehr brauchen.</p>', choices: [{ text: 'Ansehen', meta: `Eine Karte · +${LOHN.elite} Brising`, red: true, action: () => ylvaLohn(G.ylvaLohn.n, (z => () => go(z))(G.ylvaLohn.ziel)) }] }; if (!G.flags.ylva_uebung) return SCENES.a3_ylva(); return alt(); };
  const f = startFight; startFight = function (cfg) { if (ylvaLauf() && cfg && cfg.title === 'Die Nachhut' && !cfg.ylva) { const w = cfg.onWin; Object.assign(cfg, { ylva: true, rewards: 'none', wellen: isStory() ? [] : YLVA_WERT.welle, hpBonus: YLVA_WERT.nachhut[0], dmgBonus: YLVA_WERT.nachhut[1], onWin: () => { const weiter = go; let ziel; go = z => { ziel = z; }; try { w(); } finally { go = weiter; } ylvaBeute(2, ziel); } }); } return f.apply(this, arguments); };
  // Ging Runa mit, sitzt sie am Morgen nicht mehr auf dem Schlitten
  const n = SCENES.a3_nils63; SCENES.a3_nils63 = () => { const s = n(); if (s && s.html && G.flags.ylva_begleiter === 'runa') s.html = s.html.replace(/Runa sitzt auf einem Schlitten, das Rechenbrett[^<]*/, 'Runas Rechenbrett liegt auf einem Schlitten. Darauf steht mit Zahlen, was passiert ist. Einer wirft einen Stein danach. Er trifft nicht.'); return s; }; }
// Ausschnitte aus vorhandenen Szenen, bis Ylvas Karten gemalt sind (B-97)
{ const B = { A: ['yl_schuss', 'yl_zielt', 'yl_arm'], B: ['yl_kniet', 'yl_rohr'], F: ['yl_arm', 'yl_puppen', 'yl_schreibt'], S: ['yl_blick', 'yl_schreibt'], Frost: ['yl_eis', 'yl_schnee'] }, n = {};
  Object.values(B).flat().forEach(b => KARTEN_MIT_BILD.add(b));
  V39.karten.filter(k => k.v === 'ylva' && !CARDS[k.id].bild).forEach(k => { const a = k.g === 'Frost' && k.typ !== 'A' ? 'Frost' : k.typ; n[a] = (n[a] || 0) + 1; CARDS[k.id].bild = B[a][n[a] % B[a].length]; });
  ['vy_b', 'vy_b3', 'vy_b5', 'vy_bo1', 'vy_bo2'].forEach(i => CARDS[i].bild = 'yl_schuss'); }

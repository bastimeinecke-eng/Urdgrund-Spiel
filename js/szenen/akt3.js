// Akt III – Der lange Winter (Tag 63–92). Grundlage: Detaildrehbuch docs/story/drehbuch/b3.md (Story 1.0, Texte nicht umschreiben).
// Bauplan: docs/design/bauplan_akt3_4.md. Gebaut ist Stufe 1:
//   Akt-II-Ende → Titel → Prolog „Die Asche-Hallen“ (ylva_kindheit) → Szene 1 „Der Bruch“ (a3_bruch)
//   → Nils Tag 63 (ey_eintrag) → Nils Tag 64 (Sten oder Glod) → Haltepunkt vor Szene 2 „Kessel drei“.
// Ab hier spielt man Ylva: G.figur = 'ylva', Moral 30, Relikt „Karis Echo“ (Karte „Kari fragen“), Karis Deck bleibt als G.kariDeck erhalten.

const ECHO = t => `<p class="echo">„${t}“</p>`;
const RINDENBLATT = (tag, satz) => `<blockquote class="brief">Tag ${tag}<br>${satz || '&nbsp;'}</blockquote>`;
function a3Step(k) { return (G.a3 && G.a3[k]) || 0; }
function a3Next(k, n) { G.a3 = G.a3 || {}; G.a3[k] = n === undefined ? a3Step(k) + 1 : n; G.note = {}; G.answer = null; saveGame(); renderScene(); }
function a3Weiter(k, text, meta) { return { text: text || 'Weiter', meta, red: true, action: () => a3Next(k) }; }
// Nils' Rinde: Chronik und Epilog zeigen später genau diesen Wortlaut (b3 „Mechanik · Die Rinde“)
function rindeSchreiben(tag, satz) {
  G.rinde = (G.rinde || []).filter(r => r.tag !== tag); G.rinde.push({ tag, satz });
  addChronik(satz ? `Tag ${tag} · Nils' Rinde: „${satz}“` : `Tag ${tag} · Nils' Rinde bleibt leer.`);
}

// Wechsel von Kari zu Ylva (b3 „Ylvas Spielweise“). Nur einmal.
// Offen für Stufe 2: Ylvas eigenes Deck, ihre LP, die Hitzegrenze 4 (braucht kampf-logik.js) und wer von Karis Relikten bleibt.
function a3Beginn() {
  if (G.figur === 'ylva') return;
  G.figur = 'ylva';
  G.kariDeck = G.deck.map(c => ({ id: c.id, up: !!c.up }));   // Karis letztes Deck: Quelle für „Kari fragen“
  G.morale = 30;   // Führung statt Vertrauen: Die Moral startet bei 30
  gainRelic('karis_echo');
  G.a3 = G.a3 || {};
}

// Ersatzbilder, solange die Akt-III-Bilder fehlen (Bilder kommen gesammelt über den Art-Director)
if (typeof A2_BG !== 'undefined') Object.assign(A2_BG, {
  key_aschehallen: 'ni_halle', key_bruch: 'key_uebergabe_4', a3_grube: 'kluft', key_eyvind_rinde: 'zs_lager', a3_kesselzug: 'kampf_schneefeld'
});

Object.assign(SCENES, {
  // ---------- Titelkarte ----------
  a3_titel: () => ({ bg: 'key_bruch', portrait: 'ylva', kicker: 'AKT III', title: 'Der lange Winter',
    html: `<p class="zs-intro">Ab hier spielt man Ylva. Sie trägt Karis Echo in der Brust und den Keim, den er ihr gegeben hat. In der ersten Nacht bricht sie seinen letzten Wunsch.</p>`,
    choices: [{ text: 'Zwölf Jahre vorher', meta: 'Moral 30 · Relikt „Karis Echo“', red: true, action: () => { a3Beginn(); G.a3.pr = 0; go('a3_prolog'); } }] }),

  // ---------- Prolog · Die Asche-Hallen (spielbarer Flashback, zwölf Jahre vorher) ----------
  a3_prolog: () => {
    const s = a3Step('pr');
    const head = { bg: 'key_aschehallen', kicker: 'PROLOG · ZWÖLF JAHRE VORHER', portrait: 'ylva' };
    if (s === 0) return Object.assign(head, { title: 'Der Ring',
      html: `${SZ('Die Asche-Halle unter Tage, so groß wie ein Tal. In der Mitte der eine Kessel der Stadt, um ihn neun Feuerklappen, die glühen wie Augen.')}
        <p>Ylva, elf, schläft mit ihrer Mutter Tove im dritten Ring, weit vom Kessel. Tove webt nachts, damit Ylva warme Hände hat. Sie summt beim Weben. Einmal im Jahr legt sie ein Gerstenkorn unter Ylvas Kissen.</p>
        ${Q('Tove', 'Saattag. Frag nicht. Meine Mutter hat es auch gemacht.')}`,
      choices: [a3Weiter('pr')] });
    if (s === 1) return Object.assign(head, { title: 'Die Liste',
      html: `<p>Am Morgen hängt eine neue Liste an der Halle. Drei Spalten: Hand, Kopf, Mund. Tove steht darauf, gestrichen: zwei Münder auf ein Paar Hände. Im dritten Ring gibt es kein Zurückstellen mehr.</p>
        ${Q('Tove', 'Wenn ich nicht mehr da bin, bleib nah am Kessel. Und nimm deinen Bruder mit. Er ist leicht. Er wird immer leicht sein.')}
        ${Q('Ylva', 'Dann wird er auch auf die Liste kommen.')}${Q('Tove', 'Nicht, wenn du schwer genug für zwei wirst.')}`,
      choices: [a3Weiter('pr')] });
    if (s === 2) return Object.assign(head, { portrait: 'hrimnir', title: 'Hrimnir',
      html: `<p>Die Waage ist ein Beschluss der Kesselräte. Auch der dritte Ring hat dafür gestimmt. Hrimnir zeichnet als ihr Waagmeister, vor allen, die drei Gewichte am Gürtel. Seine Hand zittert nicht.</p>
        ${Q('Hrimnir', MEHR('Es gibt nicht genug Wärme für alle. Wer das bestreitet, rechnet nicht.', 'Wer es ausspricht, wird gehasst. Ich werde gehasst. Damit ihr weiterrechnen könnt.'))}
        ${Q('Hrimnir', 'Kessel elf hat gerecht geteilt. Jeder gleich viel, bis zum Schluss. Es war ein sehr gerechter Schluss.')}
        ${SZ('Aus dem dritten Ring ruft einer: „Herrensohn!“ Hrimnir sieht nicht hin. Erst als er sich umdreht, sieht Ylva, dass er weint.')}`,
      // b3: spielbar, aber ohne Ausweg. Jede Wahl endet gleich, Hrimnir erinnert sich am Runenkessel daran (Stufe 3).
      choices: [
        { text: 'Zum Kessel laufen', meta: 'Hrimnir erinnert sich daran', echo: true, action: () => { G.flags.ylva_kindheit = 'kessel'; a3Next('pr'); } },
        { text: 'Sich an Hrimnirs Mantel hängen', meta: 'Hrimnir erinnert sich daran', echo: true, action: () => { G.flags.ylva_kindheit = 'mantel'; a3Next('pr'); } },
        { text: 'Bei der Mutter bleiben', meta: 'Hrimnir erinnert sich daran', echo: true, action: () => { G.flags.ylva_kindheit = 'mutter'; a3Next('pr'); } }
      ] });
    return Object.assign(head, { title: 'Der Schwur',
      html: `${SZ('Tove geht. An der Hallentür wartet Egil, um sie zu holen. Auf dem Weg hinaus nimmt sie das Webschiffchen aus dem Gürtel und gibt es ihm. Sie sagt etwas, das Ylva nicht hört. Egil steckt das Schiffchen ein.')}
        <p>Ylva trägt Pelle in den warmen Ring, den ersten, direkt am Kessel, wo sie nicht hingehört.</p>
        ${Q('Maren', 'Komm. Ich zeig dir, wo du ihn hinlegen kannst. Ich nehme es auf mich.')}
        ${SZ('Am Abend steht Ylva in der Waage, in Egils Schrift: „Lehrling der Jäger, trägt einen.“ Hrimnir hat gegengezeichnet.')}
        ${MEHR('<p>Kessel eins, der große Runenkessel in der Mitte, trägt Zwergenrunen.</p>', '<p>Ylva fragt, wer ihn gebaut hat. Niemand weiß es.</p>')}`,
      choices: [{ text: 'Tag 63 · Der Wurzelschrein', red: true, action: () => { addChronik('Vor zwölf Jahren · Asche-Hallen: Tove steht gestrichen auf der Liste. Ylva trägt Pelle in den ersten Ring.'); G.a3.br = 0; go('a3_bruch'); } }] });
  },

  // ---------- Szene 1 · Der Bruch (Tag 63) ----------
  a3_bruch: () => {
    if (G.day < 63) G.day = 63;
    const s = a3Step('br');
    const head = { bg: 'key_bruch', kicker: `DER BRUCH · TAG ${G.day}`, portrait: 'ylva' };
    if (s === 0) return Object.assign(head, { title: 'Das Totenfeuer',
      html: `<p>Die Vanen verbrennen Karis Schlitten, wie es nach Vanen-Brauch geschieht. Jon liest Namen, Freya schnitzt. Niemand lädt Ylva ein. Sie steht am Rand.</p>
        ${MEHR('<p>Hinter dem abziehenden Hrimnir kriecht eine Kette aus Glut über die Ebene: der Kesselzug.</p>', '<p>Kessel eins, der Runenkessel, auf einem Schlitten. Dahinter Kessel drei. Dahinter der dritte Ring, zu Fuß.</p>')}
        ${SZ('Pelle hustet. Er fragt, wo Kari ist. Dann fragt er, wer Kari war.')}`,
      choices: [a3Weiter('br', 'Die Nacht')] });
    if (s === 1) return Object.assign(head, { title: 'Die Nacht',
      html: `<div>${Q('Pelle', 'Und Ari?')}${SZ('Ari ist zehn, sein Freund, und schläft an Kessel drei. Ylva antwortet nicht. Sie packt.')}</div>
        <div>${ECHO('Der Stumpf liegt im Osten. Der Zug liegt im Norden.')}${Q('Ylva', 'Ich weiß, wo Norden ist.')}</div>
        <div>${ECHO('Ich habe ihn dir gegeben, damit er wächst. Nicht, damit er brennt.')}${Q('Ylva', 'Dein Baum braucht hundert Jahre. Ari hat einen Winter.')}</div>
        <div>${ECHO('Ich weiß. Ich habe ihn dir trotzdem gegeben.')}${Q('Ylva', 'Du hast ihn mir gegeben, weil du gestorben bist. Das ist kein Vertrag. Das ist ein Unfall.')}</div>`,
      choices: [a3Weiter('br', 'Zum Ausgang des Lagers')] });
    if (s === 2) return Object.assign(head, { portrait: 'runa', title: 'Runa',
      html: `${SZ('Runa steht am Ausgang des Lagers, als hätte sie gewusst, wann Ylva kommt. Sie hat seit dem Schrein nicht geschlafen. Ihre Augen sind rot, und sie versucht nicht, es zu verbergen.')}
        ${Q('Runa', 'Du gehst zum Zug.')}${Q('Ylva', 'Kessel drei hat noch einen Winter, wenn er Kohle hat. Ich habe etwas Besseres als Kohle.')}
        ${Q('Runa', 'Er hat dich gewählt. Nicht mich. Nicht Freya. Dich. <i>(Pause.)</i> Ich habe gerechnet, warum. Ich bin auf nichts gekommen.')}
        ${Q('Ylva', 'Dann rechne weiter. Ich bin in drei Nächten zurück.')}${Q('Runa', 'Das sagen alle. <i>(Sie tritt zur Seite.)</i> Und dann kommen sie doch nicht.')}
        <p><b>Wem sagt Ylva es?</b></p>`,
      choices: [
        { text: 'Astrid wecken', meta: 'Sie gibt dir die Pässekarte · wirkt in der Grube', echo: true, action: () => { G.flags.a3_bruch = 'astrid'; a3Next('br'); } },
        { text: 'Nur Runa', meta: 'Runa sagt es allen, mit Zahlen · wirkt in der Grube', echo: true, action: () => { G.flags.a3_bruch = 'runa'; a3Next('br'); } },
        { text: 'Niemandem', meta: 'Am Morgen fehlt der Keim · das Aschefeuer wird härter', echo: true, red: true, action: () => { G.flags.a3_bruch = 'heimlich'; a3Next('br'); } }
      ] });
    return Object.assign(head, { portrait: 'maren', title: 'Nach Norden',
      html: `${G.flags.a3_bruch === 'astrid' ? SZ('Astrid sagt kein Wort. Sie gibt Ylva die Pässekarte.') : ''}
        ${SZ('Maren geht mit. Sie fragt nicht warum. Sie weiß, wem der Zug gehört.')}`,
      choices: [{ text: 'Dem Zug nach', red: true, action: () => {
        addChronik(`Tag ${G.day} · Wurzelschrein: Ylva trägt den Keim nach Norden, zum Kesselzug. Maren geht mit.`); G.day = Math.max(G.day, 64); go('a3_nachhut'); } }] });
  },

  // ---------- Pflichtkampf P3 · Die Nachhut (Tag 64), direkt nach dem Bruch (T-36, Entwickler, 24.12.2026) ----------
  // Ylva kämpft hier noch mit Karis Deck, ihr eigenes kommt mit Stufe 2 (S-39). Maren zählt wie ein Schlitten: Was Ylva nicht blockt, trifft sie.
  a3_nachhut: () => ({ bg: 'a3_kesselzug', portrait: 'ylva', kicker: `PFLICHTKAMPF · TAG ${G.day}`, title: 'Die Nachhut',
    html: `<p>Ein Kohleschlitten ist liegen geblieben. Der Zug ist nur noch ein graues Band am Horizont. Vier Jäger bewachen, was niemand mehr ziehen kann. Ylva kennt alle vier. Sie hat mit ihnen gejagt. Einen hat sie selbst ausgebildet.</p>
      ${Q('Sven', 'Ylva. Du sollst festgesetzt werden. <i>(Pause.)</i> Nicht verletzt. Festgesetzt.')}${Q('Ylva', 'Ich habe das Leder gelesen.')}
      ${Q('Sven', 'Dann weißt du, dass wir nicht schießen sollen. <i>(Er spannt trotzdem.)</i> Der Befehl ist alt. Widerrufen hat ihn keiner.')}
      <p class="note boss-note">Sonderregel: Die Jäger schießen auf Maren. Fällt sie, ist der Kampf verloren. Hast du am Zugende so viel Block übrig, wie dein Ziel noch Leben hat, gibt es auf, statt zu sterben.</p>`,
    choices: [{ text: 'Vor Maren stellen', meta: 'Pflichtkampf', red: true, action: () => { const alle = ['Sven', 'Asa', 'Kolbein', 'Unn'].slice(0, isStory() ? 3 : 4);
      startFight({ title: 'Die Nachhut', rewards: 'normal', enemies: alle.map(() => 'nachhut_jaeger'), namen: alle, akt2: true, niederhalten: true,
        sleds: { hp: [isStory() ? 72 : 36], names: ['Maren'], titel: 'Maren', pflicht: true },
        onWin: () => { const n = (G.kampf && G.kampf.nieder) || 0; G.flags.a3_nachhut = n >= 3 ? 'verschont' : 'getoetet';
          addChronik(n >= 3 ? `Tag ${G.day} · Nachhut: ${n === alle.length ? 'Alle' : `${n} von ${alle.length}`} legen die Armbrust in den Schnee und gehen nach vorn, ${v14() ? 'zu ihren Familien' : 'in den dritten Ring'}.` : `Tag ${G.day} · Nachhut: ${alle.slice(0, -1).join(', ')} und ${alle[alle.length - 1]}. Ylva zieht die Toten in den Schnee.`);
          go('a3_nachhut_danach'); } }); } }] }),
  a3_nachhut_danach: () => ({ bg: 'a3_kesselzug', portrait: 'maren', kicker: `NACH DEM KAMPF · TAG ${G.day}`, title: 'Die Nachhut',
    html: `${G.flags.a3_nachhut === 'verschont' ? SZ('Sie gehen nach vorn in den dritten Ring, ohne Armbrust.') : SZ('Ylva zieht die Toten in den Schnee. Maren hilft ihr wortlos.')}
      ${Q('Maren', 'Du hast sie gekannt.')}${Q('Ylva', 'Ich kenne alle hier. Darum bin ich gekommen.')}`,
    choices: [{ text: 'Währenddessen am Schrein', meta: 'Du spielst kurz Nils, Jons Enkel', red: true, action: () => { G.a3.n63 = 0; go('a3_nils63'); } }] }),

  // ---------- Nils' elf Tage · Tag 63 · Der Morgen ohne Feuer ----------
  a3_nils63: () => {
    const s = a3Step('n63'), b = G.flags.a3_bruch;
    const head = { bg: 'key_eyvind_rinde', kicker: 'NILS · TAG 63', title: 'Der Morgen ohne Feuer', portrait: 'eyvind' };
    if (s === 0) return Object.assign(head, {
      html: `${SZ('Kalt. Nicht kälter als gestern, aber anders kalt, so wie ein Raum kalt ist, aus dem jemand gegangen ist.')}
        ${b === 'heimlich' ? SZ('Leif rennt durch das Lager und schreit.') + Q('Leif', 'Er ist weg! Der Keim ist weg! <i>(Er bleibt vor Astrid stehen.)</i> Du hast es gewusst!') : ''}
        ${b === 'astrid' ? SZ('Astrid steht am Rand der Schlitten, die Hände leer. Die Pässekarte hat sie Ylva gegeben. Sie sagt kein Wort. Als die Vanen aufwachen, sagt sie:') + Q('Astrid', 'Wir gehen zur Grube.') + SZ('Mehr sagt sie den ganzen Tag nicht.') : ''}
        ${b === 'runa' ? SZ('Runa sitzt auf einem Schlitten, das Rechenbrett auf den Knien. Am Mittag steht sie auf und sagt allen, was passiert ist, mit Zahlen. Leif wirft einen Stein nach ihr. Er trifft nicht.') : ''}
        ${b !== 'astrid' ? SZ('An die Kufe des ersten Schlittens, unter die Strohpuppe vom See, ist ein roter Tuchstreifen geknotet, darauf mit Kohle ein Pfeil nach Süden und ein Zeichen, das Astrid kennt: Stens Grube.') : ''}
        ${SZ('Jon sitzt im Schnee und kocht Rinde, als wäre nichts.')}
        ${Q('Jon', 'Schreib es auf.')}${Q('Nils', 'Was denn?')}${Q('Jon', 'Was war. Nicht, was du willst. Was war.')}
        ${RINDENBLATT(63, '')}`,
      choices: [
        { text: '„Ylva nahm den Keim.“', meta: 'Steht so in der Chronik', echo: true, action: () => { G.flags.ey_eintrag = 'nahm'; rindeSchreiben(63, 'Ylva nahm den Keim.'); a3Next('n63'); } },
        { text: '„Ylva ging nach Norden. Der Keim ging mit.“', meta: 'Steht so in der Chronik', echo: true, action: () => { G.flags.ey_eintrag = 'ging'; rindeSchreiben(63, 'Ylva ging nach Norden. Der Keim ging mit.'); a3Next('n63'); } },
        { text: 'Nichts schreiben', meta: 'Die Rinde bleibt leer', echo: true, action: () => { G.flags.ey_eintrag = 'leer'; rindeSchreiben(63, ''); a3Next('n63'); } }
      ] });
    const r = (G.rinde || []).find(x => x.tag === 63);
    return Object.assign(head, {
      html: `${RINDENBLATT(63, r && r.satz)}${G.flags.ey_eintrag === 'leer' ? SZ('Jon sieht die leere Rinde und nickt.') + Q('Jon', 'Auch das ist was. Aber merk dir, dass du es nicht geschrieben hast.') : ''}`,
      choices: [{ text: 'Zur Grube', red: true, action: () => { G.day = Math.max(G.day, 64); G.a3.n64 = 0; go('a3_nils64'); } }] });
  },

  // ---------- Nils' elf Tage · Tag 64 · Die Grube ----------
  a3_nils64: () => {
    const s = a3Step('n64');
    const head = { bg: 'a3_grube', kicker: 'NILS · TAG 64', title: 'Die Grube', portrait: 'eyvind' };
    if (s === 0) return Object.assign(head, {
      html: `${MEHR(SZ('Die Grube ist ein Berg, umgedreht. Auf jeder Stufe Zelte aus Kohlesäcken. Unten ein Feuer, so klein, dass man es vom Rand aus für eine Laterne hält.'), SZ('Die Deserteure sind Niflheimer. Vor zwei Monaten haben Leute wie sie Grünfjord angezündet.'))}
        ${SZ('Sten kommt den Schlitten der Karawane entgegen. Er ist breit und hat keine Zähne mehr vorn.')}
        ${Q('Sten', 'Ylvas Rabe war vor euch da. <i>(Er sieht die Vanen an.)</i> Sie hat nicht gesagt, dass ihr so wenige seid.')}
        <p><b>Wen fragt Nils?</b></p>`,
      choices: [
        { text: 'Sten', meta: 'Ein Name auf der Rinde', action: () => { G.a3.grube = 'Sten'; a3Next('n64'); } },
        { text: 'Ein Kind aus der Grube', meta: 'Ein Name auf der Rinde', action: () => { G.a3.grube = 'Glod'; a3Next('n64'); } }
      ] });
    const sten = G.a3.grube === 'Sten';
    return Object.assign(head, {
      html: `${sten ? Q('Sten', 'Wie man mich schreibt? <i>(Er lacht, es klingt wie Husten.)</i> Mit einem Strich. Wie die anderen. Mein Vater fuhr die Toten über den Totenfluss. Uns Fährleute hat nie einer aufgeschrieben.') + SZ('Er nimmt die Kohle und malt vier Zeichen, langsam.') + Q('Sten', 'Ylva hat es mir beigebracht. Ich kann es nur nicht mehr gut.')
          : SZ('Ein Mädchen mit Rußgesicht.') + Q('Mädchen', 'Glod. <i>(Sie zeigt auf das Feuer unten.)</i> Wie das da. Nur dass ich noch brenne.') + '<p>Es ist das erste Mal, dass ein Niflheim-Name auf einer Vanen-Rinde steht.</p>'}
        ${SZ('Nils schreibt ihn auf dieselbe Rinde wie die Vanen-Toten, ein Stück weiter unten. Jon sieht es und sagt nichts.')}
        ${MEHR('<p>Die Deserteure sind von der Kesselliste gestrichen und stehen auf keiner anderen. Sten nennt sie die Ungezählten.</p>', '<p>Nils fängt an, sie aufzuschreiben.</p>')}
        ${RINDENBLATT(64, `Grube. ${G.a3.grube} wohnt hier.`)}`,
      choices: [{ text: 'Weiter', red: true, action: () => {
        rindeSchreiben(64, `Grube. ${G.a3.grube} wohnt hier.`);
        G.a3.ungezaehlte = true;   // fest, ohne Wahl: Nils schreibt die Ungezählten auf, zählt später auf die Waagschale Namen (Stufe 5)
        go('a3_weiter'); } }] });
  },

  // ---------- Haltepunkt: Hier setzt Stufe 2 an (Szene 2 · Kessel drei, Pflichtkampf P3) ----------
  a3_weiter: () => ({ bg: 'a3_kesselzug', portrait: 'ylva', kicker: `AKT III · TAG ${G.day}`, title: 'Kessel drei',
    html: `<div class="summary"><div><b>${G.survivors}</b>Überlebende</div><div><b>${G.morale}</b>Moral</div><div><b>${G.deck.length}</b>Karten im Deck</div><div><b>${G.relics.length}</b>Relikte</div></div>
      <p class="titelkarte">Ylva geht nach Norden, zum Kesselzug.<br><span>Hier endet der spielbare Teil von Akt III. Fortsetzung in Arbeit.</span></p>`,
    choices: [{ text: 'Weltkarte ansehen', action: () => openMap() }, { text: 'Neues Spiel', red: true, action: () => showTitle() }] })
});

// ---------- Akt III direkt beginnen (Tests, später Titelmenü) ----------
// Typischer Stand am Ende von Akt II: mittlere Entscheidungen, Karis gewachsenes Deck.
function startAkt3Direkt(mode) {
  startAkt2Direkt(mode);
  Object.assign(G, { day: 62, km: 700, station: 13, survivors: 96, sick: 6, morale: 45, supplies: 8, hp: 22, maxHp: 26, scene: 'a3_titel' });
  G.companions = ['astrid', 'bror', 'odr', 'runa', 'freja']; G.factions = ['vanen', 'funke', 'jotunn', 'nornen'];
  ['gluehender_speer', 'nachsetzen', 'schildmutter'].forEach(id => CARDS[id] && G.deck.push({ id, up: false }));
  Object.assign(G.flags, { akt2: true, a2_toke: 'gerettet', a2_freja: 'versprochen', a2_astrid: 'geschuetzt', a2_letzte_nacht: 'halfdan', a2_geisel: 'wagen', hrimnir_5: true, akt2_direkt: true });
  G.chronik.unshift('Tag 61 · Wurzelschrein: Kari gibt den Funken an Ylva weiter. Er stirbt im Schnee.');
  saveGame(); go('a3_titel');
}

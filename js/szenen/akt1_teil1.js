// Akt I – Flucht aus der Asche (Version 1.1), Teil 1: Prolog, Grünfjord, Rabenbucht, Kluft-Brücke
// Texte aus Kanon v8.0, erweitert. Jede Szene ist eine Funktion, die bei jeder Anzeige neu gebaut wird.
// pins = antippbare Orte im Bild (x/y in Prozent). echo = Entscheidung wirkt später nach.

// Wer spricht, sieht man am Gesicht (wie in Banner Saga): kleines Porträt neben jedem Zitat
const SPRECHER = { 'Kari': 'kaelen', 'Astrid': 'astrid', 'Jon': 'halfdan', 'Torvald': 'torvald', 'Soren': 'soren', 'Loki': 'loki', 'Runa': 'runa',
  'Verdandi': 'verdandi', 'Bror': 'bror', 'Odd': 'odr', 'Andvari': 'andvari', 'Ylva': 'ylva', 'Pelle': 'toke', 'Hrimnir': 'hrimnir', 'Egil': 'ketill',
  'Maren': 'maren', 'Freya': 'freja', 'Gunnar': 'gunnar', 'Dagny': 'ragna', 'Nils': 'eyvind', 'Leif': 'bjarni',
  'Die Frau am Eisrand': 'freja', 'Fahrerin': 'ragna', 'Hauptmann': 'ketill', 'Schleusenmeister': 'andvari' };   // Freya ohne Namen in Akt I (Autorenrunde 22.12.2026)
const Q = (who, text) => { const id = SPRECHER[who];
  return `<div class="quote${id ? ' mit-bild' : ''}">${id ? `<span class="qbild">${portraitHTML(id)}</span>` : ''}<span class="who">${who}</span>„${text}“</div>`; };
const EFF = t => { t = typeof G !== 'undefined' && G ? (/^(Moral|Kranke)/.test(t) && !G.winter ? '' : einfacheMarke(t)) : t; return t ? `<span class="effect">${typeof G !== 'undefined' && G ? mitZeichen(t) : t}</span>` : ''; };
// Nachfragen: Die Antwort erscheint oben in der Szene, mit der gestellten Frage darüber.
const note = () => '';
const setNote = (key, html) => { G.note[key] = html; G.answer = { scene: G.scene, q: G.lastQ || '', html }; renderScene(); };
const back = (text, scene) => ({ kind: 'back', text: text || 'Noch etwas anderes …', action: () => { G.note = {}; G.answer = null; go(scene); } });
const ask = (text, key, done, fn) => ({ kind: 'ask', text, done: !!G.visited[key], action: () => { G.visited[key] = true; fn(); } });

function brorDabei() {
  G.flags.saved_bror = true; if (!G.companions.includes('bror')) { G.companions.push('bror'); G.factions.push('jotunn'); gainCard('gef_bror', false, { where: 'Kluft-Brücke' }); }
  go('kluft_ambush'); lernen(2);
}

const SCENES = {
  // ==================== GRÜNFJORD (TAG 1) ====================
  skjoldvik_hub: () => ({
    bg: 'skjoldvik', portrait: 'keim', kicker: 'AKT I · GRÜNFJORD · TAG 1', title: 'Grünfjord — Das letzte warme Tal',
    pins: [
      { x: 18, y: 40, label: 'Einschlag-Mulde', done: G.visited.mulde, action: () => go('skjoldvik_mulde') },
      { x: 25, y: 68, label: 'Heilstube · Jon', done: G.visited.heilstube_hub, action: () => go('skjoldvik_heilstube') },
      { x: 60, y: 62, label: G.visited.torvald_train ? 'Tempelplatz · Torvald ✓' : 'Hier anfangen · Torvald', cls: G.visited.torvald_train ? '' : 'start', done: G.visited.torvald_hub, action: () => go('skjoldvik_torvald') },
      { x: 43, y: 77, label: 'Kornspeicher · Gunnar', done: G.visited.speicher_hub, action: () => go('skjoldvik_speicher') },
      { x: 82, y: 60, label: 'Nordmauer · Astrid', done: G.visited.nordmauer_hub, new: G.knowledge.kaeltesucht_heilstube && !G.visited.astrid_brache, action: () => go('skjoldvik_nordmauer') }
    ],
    html: `<p>Auf den warmen Terrassen hüpfen Kinder barfuß zum Saat-Lied. Nach Norden sind die Läden zu, wegen des Winds. Tippe die Orte im Bild an.</p>`,
    choices: [{ text: 'Auf den Abend warten', meta: G.visited.torvald_train ? 'Leitet die Dämmerung ein – sieh dich vorher um' : 'Torvald wartet am Tempelplatz', disabled: !G.visited.torvald_train, red: !!G.visited.torvald_train, action: () => {
      const seen = ['mulde', 'heilstube_hub', 'torvald_hub', 'nordmauer_hub'].filter(k => G.visited[k]).length;
      const go2 = () => go('schwierigkeit');
      if (seen < 4) return openInfo2('Schon weiter?', `<p>Du hast <b>${seen} von 4 Orten</b> besucht.</p><p>Empfohlen: Sieh dich in Grünfjord um. Die Gespräche erklären die Welt.</p>`, 'Trotzdem weiter', go2, 'Weiter umsehen');
      go2(); } }]
  }),

  skjoldvik_mulde: () => {
    G.visited.mulde = true;
    return { bg: 'skjoldvik', portrait: 'keim', kicker: 'GRÜNFJORD · DIE EINSCHLAG-MULDE', title: 'Wo der Keim lag',
      html: `<p>Eine Schale aus geschmolzenem Basalt. Hier brannte sich vor vierzig Wintern der Keim in den Fels. Alle flohen, nur deine Mutter lief hinein. Der Stein ist noch warm wie ein schlafendes Tier.</p>`,
      choices: [
        ask('Die Hand auf den Basalt legen', 'q_mulde1', 0, () => setNote('mulde', 'Es pocht unter deiner Hand, im Takt deines Herzens. Tief unten, wie unter Wasser, singt jemand. Du summst mit. Woher du das Lied kennst, weißt du nicht.')),
        { text: 'Eine Handvoll Gerste von den warmen Terrassen einstecken', meta: 'Für später', echo: true, done: G.flags.gerste, disabled: G.flags.gerste, action: () => { G.flags.gerste = true; G.lastQ = 'Gerste einstecken'; G.supplies += 1; setNote('mulde', 'Die Ähren am Rand der Mulde sind die letzten, die in dieser Welt noch von selbst wachsen. Du füllst einen Lederbeutel, nicht mehr als zwei Hände voll. Jon sieht es und sagt nichts. Er nickt nur.'); } },
        ask('An deine Mutter denken', 'q_mulde2', 0, () => { changeMorale(2); setNote('mulde', 'Torvald sagt, sie habe gelacht, wenn sie wütend war, und geschwiegen, wenn sie Angst hatte. In den letzten Monaten vor deiner Geburt hat sie viel geschwiegen.'); }),
        back(null, 'skjoldvik_hub')
      ] };
  },

  // E-42: Das Schneehuhn kommt am Südtor und in der Saga wieder, der Knoten in der zweiten Nacht.
  skjoldvik_torvald: () => {
    G.visited.torvald_hub = true;
    const geuebt = !!G.visited.torvald_train;
    const ch = geuebt ? [] : [
      ask('„Was macht das Bein?“', 'q_t2', 0, () => setNote('torvald', '„Es hinkt.“ Das tut es seit vierzehn Jahren, seit die Küsten-Sippen den Keim holen wollten und der Rat sie verbannt hat. „Mehr gibt es nicht zu bereden.“ Er reibt sich das Knie und sieht hinauf zur Nordmauer, wo Astrid steht.'))
    ];
    if (!geuebt || !G.answer) ch.push({ text: geuebt ? 'Übungskampf wiederholen' : 'Übungskampf gegen Torvald', meta: 'Lernt Angriff und Block', red: !geuebt,
      action: () => startFight({ title: 'Übungskampf am Tempelplatz', enemies: ['torvald'], isTraining: true, rewards: 'none', lern: !geuebt, hpBonus: geuebt ? 1 : 1.2,
        onWin: () => { G.visited.torvald_train = true; G.hp = maxHpEff(); if (!geuebt) addChronik('Übungskampf gegen Torvald bestanden.');
          go('skjoldvik_torvald'); setNote('torvald', geuebt ? 'Torvald sieht auf deinen Stiefel. „Der Knoten hält noch. Dann warst du nicht schnell genug.“'
            : 'Torvald geht vor dir in die Knie, das lahme Bein zuletzt, und bindet dir den Stiefel zu. „Ich bin neunzehn“, sagst du. „Dann halt still.“ Er macht einen doppelten Knoten. „Der hält, bis du ihn aufmachst.“ Zum Aufstehen braucht er den Speer. Du tust, als hättest du es nicht gesehen.'); },
        onLose: () => { G.hp = maxHpEff(); go('skjoldvik_torvald'); setNote('torvald', 'Torvald reicht dir die Hand. „Atme durch und versuch es noch einmal.“'); } }) });
    ch.push(geuebt ? Object.assign(back('Zurück ins Dorf ›', 'skjoldvik_hub'), { red: true }) : back(null, 'skjoldvik_hub'));
    return { bg: 'skjoldvik', img: geuebt && G.answer && /doppelten Knoten/.test(G.answer.html) ? 'skjoldvik_knoten' : undefined, portrait: 'torvald', kicker: 'GRÜNFJORD · TEMPELPLATZ', title: 'Torvald am Eschenpfahl',
      html: geuebt ? `<p class="regie">Torvald fegt den Platz. Der Schnee fällt schneller, als er fegt.</p>
        ${Q('Torvald', 'Du hast frei, Kari. Ich weiß, das kennst du nicht.')}`
        : `<p class="regie">Torvald rückt dir den Griff am Speer zurecht, wie jeden Morgen.</p>
        ${Q('Torvald', 'Ruhige Hände, habe ich gesagt. Neunzehn Jahre alt, und du hältst ihn wie einen Besen. Sieh mal, hinter dir. Ein Schneehuhn.')}
        <p class="regie">Du drehst dich um. Sein Speerschaft trifft dich am Hintern.</p>
        ${Q('Torvald', 'Da saß in zehn Wintern noch nie eins, und du drehst dich jedes Mal um. Ich habe eine Erklärung dafür, aber sie ist unhöflich. Jetzt du. Komm her.')}`,
      choices: ch };
  },

  skjoldvik_heilstube: () => {
    G.visited.heilstube_hub = true;
    return { bg: 'skjoldvik', portrait: 'halfdan', kicker: 'GRÜNFJORD · HEILSTUBE', title: 'Jon in der Heilstube',
      html: `<p>Der alte <strong>Jon</strong> reibt einem jungen Späher die blauen Finger mit Tran ein: <em>Kälte-Sucht</em>. Der Junge war zwei Tage draußen.</p>
        ${Q('Jon', 'Erst die Finger, dann das Gesicht der Mutter, dann der eigene Name. Dein Keim heilt das nicht, Kari, er hält es nur auf. Dem Jungen hab ich was anderes gesagt.')}`,
      choices: [
        ask('„Wie verläuft die Kälte-Sucht?“', 'q_h1', 0, () => { addKnowledge('kaeltesucht_heilstube'); setNote('halfdan', '„Wer am Rand der Wärme schläft, erkrankt zuerst. Frag <strong>Astrid auf der Nordmauer</strong>, wie der erste Winter war. Sie redet nicht gern darüber. Darum frag ruhig.“'); }),
        ask('„Kennst du Händler aus Rabenbucht?“', 'q_h2', 0, () => setNote('halfdan', '„Soren? Der hat vor vierzehn Jahren beim Streit um die Brache Haus und Boot verloren. Ein Mann mit so langem Groll verkauft irgendwann selbst Rauch, wenn ihm jemand Kohle dafür bietet.“')),
        ask('„Was weißt du über die Zwerge?“', 'q_h3', 0, () => setNote('halfdan', '„Mein Großvater tauschte mit ihnen Fisch gegen Nägel, die nie rosteten. Städte unter dem Hochland, sagte er, größer als zwanzig Grünfjords.“ Er zuckt mit den Schultern. „Großväter übertreiben.“')),
        back(null, 'skjoldvik_hub')
      ] };
  },

  skjoldvik_speicher: () => {
    G.visited.speicher_hub = true;
    return { bg: 'skjoldvik', portrait: 'gunnar', kicker: 'GRÜNFJORD · KORNSPEICHER', title: 'Am Kornspeicher',
      html: `<p>Zwei Alte streiten über Salz. Eine Fahrerin erklärt ihrem Pferd, warum sie schlechte Laune hat, und daneben kritzelt ein Junge auf Birkenrinde. Vor der verriegelten Tür steht <strong>Gunnar</strong>, der Speicherwart, im besten Pelz des Dorfes. Auf dem Schild über ihm: <em>„Für den Notfall. Den Notfall stellt der Speicherwart fest.“</em></p>
        ${Q('Gunnar', 'Ich denke an die Familien, Kari. Einer muss an morgen denken. Der Speicher bleibt zu.')}`,
      choices: [
        ask('„Was ist für dich ein Notfall, Gunnar?“', 'q_g1', 0, () => setNote('speicher', 'Gunnar lächelt, wie man ein Kind anlächelt. „Wenn es so weit ist, wirst du es merken. Und dann wirst du froh sein, dass einer von uns vorgesorgt hat.“')),
        ask('Mit der Fahrerin reden', 'q_g2', 0, () => setNote('speicher', 'Sie spuckt aus. „Der hier ist das einzige Wesen in Grünfjord mit Verstand. Er frisst, er schläft, er tritt Gunnar, wenn der zu nah kommt.“ Sie klopft dem Pferd den Hals. „Wenn wir je hier wegmüssen, fahre ich vorne. Hinten sieht man nur Ärsche.“')),
        ask('Den Jungen fragen, was er sammelt', 'q_g3', 0, () => setNote('speicher', 'Der Junge ist Jons Enkel, neun Jahre alt. „Namen. Alle, die gestorben sind, seit ich lesen kann. Großvater sagt, wer aufgeschrieben ist, friert nicht ganz.“ Er sieht dich ernst an. „Kari, wie riecht eigentlich Grün?“')),
        ask('Nach dem Apfel in Gunnars Tasche fragen', 'q_g4', 0, () => { G.flags.apfel = true; setNote('speicher', '„Der letzte Apfel aus Grünfjord. Für den Notfall.“ Gunnar lässt die Hand auf der Tasche. Die Kinder bleiben stehen, wenn er ihn herausnimmt. Er nimmt ihn oft heraus.'); }),
        back(null, 'skjoldvik_hub')
      ] };
  },

  skjoldvik_nordmauer: () => {
    G.visited.nordmauer_hub = true;
    const ch = [ask('„Wie steht es an den Pässen?“', 'q_a1', 0, () => setNote('astrid', '„Vierzig Winter Wache. Meistens gegen Schnee. Die Pässe sind gesprengt, die halten jedes Heer auf. Nur keinen, der verzweifelt genug ist.“'))];
    if (G.knowledge.kaeltesucht_heilstube) ch.push({ text: '„Jon sagt, ich soll dich nach dem ersten Winter fragen.“', meta: 'Kreuz-Wissen: Heilstube', echo: true, done: G.visited.astrid_brache,
      action: () => { G.visited.astrid_brache = true; addKnowledge('gesetz_der_brache'); addChronik('Nordmauer: Astrid erzählt vom ersten Winter und vom Gesetz der Brache.');
        G.flags.buckel = true;
        setNote('astrid', '„Im ersten Winter fehlte Brot. Torvald schlug im Rat das Gesetz der Brache vor: <em>Niemand hinein, nichts hinaus.</em> Brache heißt, der Acker ruht ein Jahr, dann sät man. Wer draußen stand, blieb draußen. Geht der Keim, erfriert das Tal. Ich sah von hier ihre Fackeln ausgehen, eine nach der anderen. Ich war so alt wie du.“ Gefragt hast du nie.<br>Sie reibt ihren Schildbuckel, bis er blitzt, und sieht nie hin.'); } });
    ch.push(ask('„Was siehst du da draußen?“', 'q_a2', 0, () => setNote('astrid', 'Sie deutet auf den Grat, wo der Nebel wie eine weiße Wand steht. „Früher stand er drei Tagesmärsche entfernt. Jetzt ist er näher. Jeden Winter ein Stück. Der Rat sagt, das sei Einbildung.“ Sie lacht nicht. „Der Rat steht nie auf der Mauer.“')));
    ch.push(back(null, 'skjoldvik_hub'));
    return { bg: 'nordmauer', portrait: 'astrid', kicker: 'GRÜNFJORD · NORDMAUER', title: 'Schildmutter Astrid',
      html: `<p class="regie"><strong>Astrid</strong> stützt beide Hände auf ihren Schild und starrt zum Grat.</p>
        ${Q('Astrid', 'Kein Vogel über dem Pass seit drei Tagen, Junge. Entweder friert der Himmel ein, oder da draußen ist etwas, das selbst Raben nicht essen wollen.')}`,
      choices: ch };
  },

  schwierigkeit: () => ({
    bg: 'skjoldvik', portrait: 'kaelen', kicker: 'BEVOR DIE NACHT KOMMT', title: 'Wie hart soll die Reise sein?',
    html: `<p>Gleich beginnt die Flucht. Ab dann zählen Vorräte, Menschen und jeder Kampf. Wähle, wie schwer es werden soll. Du kannst das später nicht mehr ändern.</p>`,
    choices: [
      { text: 'Erzählung', meta: 'Mildere Kämpfe, halbe Verluste. Die Reise geht auch nach Niederlagen weiter.', action: () => { G.mode = 'story'; G.hard = false; addChronik('Schwierigkeit: Erzählung.'); go('skjoldvik_abend'); } },
      { text: 'Ausgewogen', meta: 'Empfohlen. Faire Kämpfe. Zwei Versuche pro Kampf, dann beginnt die Reise von vorn.', red: true, action: () => { G.mode = 'taktik'; G.hard = false; addChronik('Schwierigkeit: Ausgewogen.'); go('skjoldvik_abend'); } },
      { text: 'Gnadenlos', meta: 'Stärkere Gegner, volle Verluste. Für erfahrene Deckbauer.', action: () => { G.mode = 'taktik'; G.hard = true; addChronik('Schwierigkeit: Gnadenlos.'); go('skjoldvik_abend'); } }
    ]
  }),

  skjoldvik_abend: () => ({
    bg: 'raid', portrait: 'torvald', kicker: 'TAG 1 · ABEND', title: 'Feuer im weißen Nebel',
    html: `<p>Hörner von der Nordmauer. Über den Schmugglerpass jagen Hundeschlitten herab, <strong>Krieger aus Niflheim</strong>. „Diesmal klopfen sie nicht“, sagt Astrid. Vorne geht ein alter Mann in einem Mantel, der schimmert wie Öl auf Wasser. Zu den Speichern sieht er nicht. Er sieht auf das Glühen unter deinem Hemd.</p>
      ${Q('Torvald', 'Hrimnirs Hunde. Astrid. Südhang. Nimm ihn mit.')}`,
    choices: [{ text: 'Mit Astrid den Fluchtweg freikämpfen', red: true,
      action: () => { if (!G.deck.some(c => c.id === 'gef_astrid')) gainCard('gef_astrid', false, { still: true });   // Astrid kämpft mit: ihre Karte kommt ins Deck
        startFight({ title: 'Durchbruch am Südtor', funke: true, enemies: ['pluenderer', 'fackel'],
        onWin: () => { G.caravanActive = true; if (G.hp < maxHpEff()) { G.hp = maxHpEff(); toast('Astrid zieht dir den Verband fest: LP voll'); } if (G.flags.funke_erwacht) return go('skjoldvik_tor'); G.flags.funke_erwacht = true; ersetze(['urdfunke']); ersetze(['urdfunke']); go('skjoldvik_ylva'); } }); } }]
  }),

  // Torvald sieht den Funken und weiß, wofür er geübt hat (E-35, Entwickler 23.12.2026). Danach bleibt er am Tor.
  skjoldvik_tor: () => ({
    bg: 'raid', portrait: 'torvald', kicker: 'TAG 1 · AM SÜDTOR', title: 'Zehn Winter',
    html: `<p class="regie">Um dich herum liegt kein Schnee mehr. Torvald sieht es.</p>
      ${Q('Torvald', 'Da ist er, der Funke. So heißt der Keim, wenn er zuschlägt, statt zu wärmen. Den Speer hättest du in drei Wintern gekonnt, Kari. Die anderen sieben haben wir für das da geübt.')}
      <p class="regie">Deine Hand glüht. Torvald nimmt sie trotzdem, und es zischt.</p>
      ${Q('Torvald', 'Das sind zwei Wege, Junge. Der Speer tut, was du willst, der Funke, was er will. Heute brauchst du nur deine Beine. Aber bald entscheide dich: Wer beides halb kann, kann nichts ganz.')}
      <p class="regie">„Du wolltest bei mir sein“, sagst du. Er rückt den Griff zurecht.</p>
      ${Q('Torvald', 'Ich habe auch gesagt, du bist dann groß. Eins von beidem stimmt ja.')}
      <p>Torvald zeigt an dir vorbei, den Südhang hinauf. „Sieh mal, hinter dir. Ein Schneehuhn.“ Du drehst dich um, wie jeden Morgen. Da fällt das Tor zu, und Torvald steht auf der anderen Seite.</p>`,
    choices: [{ text: 'Laufen', red: true, action: () => go('skjoldvik_ylva') }]
  }),

  skjoldvik_ylva: () => ({
    bg: 'raid', portrait: 'ylva', kicker: 'TAG 1 · SÜDHANG', title: 'Die Bannerträgerin',
    html: `<p>Am Südhang steckt der letzte Schlitten fest. Darauf sitzen Jon und acht Leute aus der Heilstube, die meisten Kinder. Oben am Hang steht eine Bannerträgerin aus Niflheim, ein rotes Tuch am Arm, und zielt mit der Armbrust auf das Reifrind davor. Fällt das Tier, kommt hier keiner mehr weg. Dann sieht sie das Leuchten in deiner Brust und wartet.</p>`,
    choices: [
      { text: 'Dich vor das Reifrind stellen', meta: '−3 LP · der Schlitten kommt durch', echo: true, action: () => {
        G.hp = Math.max(1, G.hp - klein(8)); G.flags.ylva = 'verschont';
        addChronik('Südhang: Kari stellt sich vor den letzten Schlitten. Die Bannerträgerin senkt die Armbrust. Niemand weiß, warum.');
        G.note = {}; go('skjoldvik_flucht'); } },
      { text: 'Weiterlaufen, ohne den Schlitten', meta: 'Leute −8', echo: true, action: () => {
        G.flags.ylva = 'geschossen'; loseSurvivors(8, 'Der letzte Schlitten bleibt am Südhang unter der Lawine');
        go('skjoldvik_flucht'); } }
    ]
  }),

  skjoldvik_flucht: () => ({
    bg: 'raid', portrait: 'astrid', kicker: 'FLUCHT AUS DER ASCHE', title: 'Die Lawine',
    html: `${G.flags.ylva === 'verschont'
        ? '<p>Du stellst dich vor das Rind. Die Frau zielt jetzt genau auf dich und schießt nicht. Aber ein anderer Schütze schießt, und sein Bolzen reißt dir die Schulter auf. Da senkt sie die Armbrust, und danach schießt keiner mehr. Der Schlitten kommt frei. „Warum hat sie das getan?“, fragst du. „Frag sie, wenn du sie wiedersiehst“, sagt Jon. „Jetzt zieh.“</p>'
        : '<p>Du läufst. Hinter dir trifft ihr Bolzen das Reifrind, es bricht zusammen, und der Schlitten steht. Jon hebt das erste Kind herunter und ruft deinen Namen.</p>'}
      <p>Astrid war noch einmal am Tor. „Torvald ist tot“, sagt sie, „und das Tor ist offen.“ Hrimnirs Leute sind dicht hinter ihr${G.flags.ylva === 'verschont'
        ? '. Da schlägt sie den Keil in den Fels über dem Weg, und der halbe Südhang begräbt alles, was euch folgt.'
        : ', und der Schlitten steht noch auf dem Weg. Sie sieht hin. Dann schlägt sie den Keil in den Fels, und der halbe Südhang begräbt die Verfolger und den Schlitten. Als es still ist, steht Jon neben dir, außer Atem. Allein.'}</p>
      <p>Am Morgen brennt der Kornspeicher immer noch. „So viel war da gar nicht drin“, sagt ein Junge mit Birkenrinde auf den Knien. Gunnar, der Speicherwart, sieht nicht hin. ${EFF(`${G.survivors} Menschen, ${G.supplies} Vorräte. Ab jetzt zählt beides, oben in der Leiste.`)}</p>`,
    choices: [{ text: 'Nach Norden, entlang der Fjorde', meta: 'Wegwahl auf der Karte', red: true, action: () => { addChronik('Tag 1: Ein Stoßtrupp aus Niflheim überfällt Grünfjord. Torvald fällt am Tor. Astrid löst eine Lawine aus und deckt die Flucht.'); zielKarte(() => startRoute(0)); } }]
  }),

  // ==================== ETAPPE 1 ====================
  marsch1: () => legScene(0, {
    title: 'Torvalds Speer', portrait: 'astrid',
    html: `<p class="regie">Zweite Nacht. Torvalds Knoten hält noch.</p>
      ${Q('Nils', 'Ich bin Nils, Jons Enkel. Ich schreibe die Toten auf. Wie schreibt man Torvald? Ich hab es durch den Torspalt gesehen: Dem Alten im Glanzmantel ist die Kapuze gerutscht, da hat er den Speer runtergenommen. Einfach so.')}
      <p class="regie">Gunnar räuspert sich, am wärmsten Platz, ohne aufzustehen.</p>
      ${Q('Gunnar', 'Wenn der Älteste im Rat tot ist, führt der Nächste. Das wäre dann wohl ich. Ich sage nur, was alle denken.')}
      <p class="regie">Torvalds Speer schlägt neben ihm in den Schlitten. Astrid hat geworfen.</p>
      ${Q('Astrid', 'Das gilt hinter Mauern, Gunnar. Die Wärme ist mit uns gegangen, und Hrimnir weiß, wo wir wohnen. Der Keim muss nach Osten, zum Stumpf vom Weltenbaum, und wir mit.')}
      <p class="regie">„Dann wird Frühling“, sagt Nils. Du ziehst, das halbe Brett kommt mit.</p>
      ${Q('Astrid', 'So hat er es gemacht. Geworfen, stecken lassen, geredet, und wenn er ihn wiederhaben wollte, tat es erst richtig weh. Ich habe ihn vom Südtor. Er gehört dir. Lern ihn ganz.')}`,
    choices: [
      { text: 'Totenwache am Feuer halten', meta: '−1 Vorrat · +1 Max-LP', echo: true, action: () => {
        G.supplies = Math.max(0, G.supplies - 1); changeMorale(12); G.flags.totenwache = true; G.maxHp += 1; G.hp += 1;   // Das Saat-Lied ist hier Geschichte, keine Karte: Niemand kennt es vorher (Entwickler, 23.12.2026)
        addChronik('Etappe 1: Totenwache für Torvald. Jeder nennt einen Namen. Kari trägt jetzt seinen Speer.');
        G.leg.banterAt = 1; G.leg.banterHTML = `<div class="banter"><div class="kicker">DAS SAAT-LIED</div><p><em>Leg das Korn in kalte Erde,<br>leg den Namen in den Stein.<br>Was wir säen, wird nicht unser,<br>doch es wird nicht einsam sein.</em></p><p>Daheim haben die Kinder dazu gehüpft. Heute hüpft keiner. Jon buchstabiert Torvald für Nils und macht nach jedem Buchstaben eine Pause.</p></div>`;
        legDone(); } },
      { text: 'Weiterziehen – die Toten können warten', meta: 'Spart einen Vorrat', action: () => { changeMorale(-4); G.flags.totenwache = false; legDone(); } }
    ]
  }),

  // ==================== RABENBUCHT ====================
  hrafnvik_hub: () => ({
    bg: 'hrafnvik', portrait: 'soren', kicker: `RABENBUCHT · TAG ${G.day}`, title: 'Rabenbucht — Nervöse Blicke am Fjord',
    pins: daylightPins('hrafnvik', [
      { x: 60, y: 45, label: G.flags.rest_h ? 'Bootshaus ✓' : 'Bootshaus · Rasten', done: G.flags.rest_h, action: () => { if (G.flags.rest_h) return toast('Ihr habt hier schon gerastet.'); openRest({ heal: 20, upgrade: false, onDone: () => { G.flags.rest_h = true; changeMorale(5); renderScene(); } }); } },
      { x: 22, y: 63, label: 'Bootsschuppen · Soren', done: !!G.flags.soren && !(G.knowledge.soren_kohle && (!G.flags.gunnar_saecke || G.flags.gunnar_saecke === 'gefunden')),  action: () => go('hrafnvik_soren') },
      { x: 80, y: 55, label: 'Nebelsteg · Der Fremde', done: G.visited.loki, action: () => go('hrafnvik_loki') },
      { x: 54, y: 68, label: 'Steg · Tauschhändlerin', done: false, action: () => G.flags.soren === 'angeklagt' ? toast('Die Sippen verweigern dir jeden Handel.') : openShop() },
      { x: 74, y: 74, label: G.flags.trade_h ? 'Trockengestelle ✓' : 'Trockengestelle · Vorräte', done: G.flags.trade_h, action: () => {
        if (G.flags.soren === 'angeklagt') return toast('Die Sippen verweigern dir jeden Handel.');
        if (G.flags.trade_h) return toast('Hier gibt es nichts mehr zu tauschen.');
        G.flags.trade_h = true; G.supplies += 8; G.lastQ = 'Gerste und Werkzeug gegen Trockenfisch'; setNote('hrafn', 'Trockenfisch und Robbenfett wechseln den Besitzer, Gerste und Nägel aus Grünfjord gehen in die andere Richtung. ' + EFF('+8 Tage Vorräte')); } }
    ]),
    html: `<p>Hier wohnen die Familien, die Grünfjord vor vierzehn Jahren vor die Tür gesetzt hat, weil sie den Keim teilen wollten. Jetzt steht ihr vor ihrer.</p>${daylightLine('hrafnvik')}`,
    choices: [{ text: 'Weiter zur Kluft-Brücke', meta: aufenthaltMeta(1, 'Wegwahl auf der Karte'), red: true, action: () => departOrWarn(1, () => startRoute(1), 'rest_h') }]
  }),

  hrafnvik_soren: () => {
    const ch = [
      ask('Ihn fragen, woher die Kohle an seinen Händen kommt', 'q_s1', 0, () => { addKnowledge('soren_kohle'); setNote('soren', '„Vom Treibholz!“ Seine Stimme rutscht nach oben. Er schiebt eine Kiste zu, aber nicht schnell genug: Sie ist voll Kohle, und auf dem Deckel brennt das Zeichen von <strong>Niflheim</strong>. <em>Den geheimen Pass nach Grünfjord kannten nur Leute, die dort einmal gewohnt haben. Einer davon hat ihn verkauft.</em>'); }),
      ask('„Wie steht es um den Pass zur Kluft?“', 'q_s2', 0, () => setNote('soren', '„An der Kluft-Brücke ist vor zwei Tagen der Hang abgerutscht. Haltet dort nicht an, auch wenn unter den Steinen etwas stöhnt. Ich habe auch nicht angehalten.“')),
      ask('„Was ist dir vor vierzehn Jahren passiert?“', 'q_s3', 0, () => setNote('soren', '„Ich habe gefragt, ob wir den Keim teilen, einen Winter bei euch, einen bei uns. Am nächsten Morgen brannte mein Boot, und euer Tor war zu. Dein Torvald hat die Fackel gehalten, so erzählt man es.“ Er sieht zum Verschlag. „Sie kennt nur draußen.“'))
    ];
    if (G.flags.soren) ch.length = 0;   // Nach der Entscheidung ist das Gespräch vorbei, nur Gunnars Säcke bleiben (Entwickler, 24.12.2026)
    if (G.knowledge.soren_kohle && !G.flags.soren) {
      ch.push({ text: 'Unter vier Augen mit ihm reden', meta: 'Er sagt dir, wo Hrimnirs Späher lauern', echo: true, action: () => {
        G.flags.soren = 'gestaendnis'; addChronik('Rabenbucht: Soren gesteht. Für Kohle hat er Niflheim den Pass nach Grünfjord gezeigt. Er verrät, wo die Späher lauern.');
        setNote('soren', 'Soren setzt sich auf die Kiste. „Kohle für den Winter, und danach dürfen wir zurück nach Hause. Dafür habe ich ihnen den Pass gezeigt. Sie hustet seit dem Herbst. Was hättest du getan?“ Als du nichts sagst, zeichnet er dir in den Ruß auf dem Boden, wo Hrimnirs Späher auf euch warten. ' + EFF('Ihr könnt den Spähern eine Falle stellen')); } });
      ch.push({ text: 'Ihn vor allen anklagen', meta: 'Deine Leute wollen das · danach handelt hier keiner mehr mit euch', echo: true, action: () => {
        G.flags.soren = 'angeklagt'; changeMorale(10); addChronik('Rabenbucht: Kari klagt Soren öffentlich an. Die Sippen schließen ihre Speicher.');
        setNote('soren', 'Deine Leute jubeln, als man Soren in Ketten legt. Die Familien von Rabenbucht jubeln nicht, sie schließen ihre Vorräte weg. „Vierzehn Jahre habt ihr uns ausgesperrt“, sagt ihre Älteste, „und am ersten Tag richtet ihr unsere Leute?“ Im Verschlag hat das Husten aufgehört. Da hört jemand zu. ' + EFF('Kein Handel mehr in Rabenbucht')); } });
    }
    // erst Soren klären, dann Gunnar: vorher standen zwei Gespräche „unter vier Augen“ nebeneinander (Entwickler, 23.12.2026)
    if (G.knowledge.soren_kohle && G.flags.soren && !G.flags.gunnar_saecke) ch.push({ text: 'Die zwei Kornsäcke in der Ecke ansehen', meta: 'Das sind eure', echo: true, action: () => { G.flags.gunnar_saecke = 'gefunden';
      setNote('soren', `Zwei Säcke Gerste, gestern noch auf euren Schlitten. Soren hebt die Hände${G.flags.soren === 'angeklagt' ? ', so weit die Kette reicht' : ''}. „Nicht gestohlen! Die hat mir euer Gunnar gebracht, und Robbenfett wollte er dafür, für seinen eigenen Schlitten. Er sagt, er denkt an die Familien. Er hat nicht gesagt, an welche.“`); } });
    if (G.flags.soren && G.flags.gunnar_saecke === 'gefunden') {
      ch.push({ text: 'Es allen sagen', meta: 'Gunnar wird sich das merken', echo: true, action: () => { G.flags.gunnar_saecke = 'blossgestellt'; changeMorale(4); addChronik('Rabenbucht: Kari stellt Gunnar bloß. Er hatte Korn der Karawane gegen Robbenfett für seinen eigenen Schlitten getauscht.');
        setNote('soren', 'Du stellst die Säcke mitten ins Lager. Gunnar wird erst rot, dann weiß. „Für die Familien! Ich habe für die Familien vorgesorgt!“ Niemand glaubt ihm. Aber ein paar sehen dabei dich an und nicht ihn, und freundlich ist das nicht. Ihnen hatte er etwas abgegeben.'); } });
      ch.push({ text: 'Nichts sagen und abends allein mit Gunnar reden', meta: '+3 Vorräte · Gunnar schuldet dir etwas', echo: true, action: () => { G.flags.gunnar_saecke = 'schuldet'; G.supplies += 3;
        setNote('soren', 'Am Abend setzt du dich neben Gunnar und sagst nur: „Zwei Säcke.“ Am Morgen liegen sie wieder auf dem Schlitten. „Das vergesse ich dir nicht, Junge“, sagt er leise, und du überlegst bis Mittag, ob das ein Dank war. ' + EFF('+3 Tage Vorräte')); } });
    }
    ch.push({ kind: 'back', text: 'Noch etwas anderes …', action: () => { if (G.knowledge.soren_kohle && !G.flags.soren) G.flags.soren = 'gelassen'; G.note = {}; go('hrafnvik_hub'); } });
    return { bg: 'hrafnvik', portrait: 'soren', kicker: 'RABENBUCHT · BOOTSSCHUPPEN', title: 'Händler Soren',
      html: `<p>Soren kauft und verkauft alles, was auf ein Boot passt. Früher hatte er sogar eins. Seine Hände sind schwarz von Kohle, obwohl es an dieser Küste keine gibt. Hinter ihm, in einem Verschlag, hustet ein Kind.</p>
        ${Q('Soren', 'Grünfjord ist gefallen? Das tut mir leid. Wirklich. An den Gestellen draußen hängt Fisch, tauscht, was ihr braucht, und dann zieht weiter. Am besten noch heute.')}`,
      choices: ch };
  },

  hrafnvik_loki: () => ({
    bg: 'hrafnvik', portrait: 'loki', kicker: 'RABENBUCHT · NEBELSTEG', title: 'Loki — Ein Geschenk, fast',
    html: `<p class="regie">Der Fremde hat Narben wie alte Fesseln an den Mundwinkeln.</p>
      ${Q('Loki', 'Loki. Ja, der. Keine Angst, kleiner Ofen, ich habe nur das Ende der Welt angezettelt. Feuer sollte es geben, Wölfe und eine Schlange im Meer. Geliefert wurde Frost. Seitdem handle ich im Kleinen.')}
      ${Q('Loki', 'Die Nornen haben dein Schicksal aufgeschrieben, und ich habe nachgesehen. Es ist sehr kurz. Darum hier ein Splitter alter Zauber, der dich im Kampf keine Kraft kostet. Zahlen musst du später. Der Preis ist das Einzige auf der Welt, das noch pünktlich ist.')}`,
    choices: [
      { text: 'Den Splitter annehmen', meta: 'Karte „Seidr-Schlupfloch“, kostet keine Energie · er wird einen Preis fordern', echo: true, action: () => {
        G.visited.loki = true; G.flags.took_loki = true; addKnowledge('loki_pakt'); gainCard('schlupfloch', false, { where: 'Rabenbucht, Lokis Pakt' }); // [Story] Autoren prüfen: Fundort in der Chronik
        if (!G.factions.includes('loki')) G.factions.push('loki');
        addChronik('Rabenbucht: Pakt mit Loki, einem gebrochenen Jotunn.'); go('hrafnvik_hub'); setNote('hrafn', 'Als du dich umdrehst, ist der Steg leer. In deiner Hand liegt ein geschwärzter Runensplitter. ' + EFF('Karte: Seidr-Schlupfloch')); } },
      { text: 'Ablehnen', meta: '„Ich mache keine Geschäfte mit Schatten.“', action: () => {
        G.visited.loki = true; addKnowledge('loki_pakt'); go('hrafnvik_hub'); setNote('hrafn', 'Loki klatscht langsam in die Hände. „Gut. Ehrlich, gut. Ich hatte schon Sorge, du wärst klug.“ Er zieht den Mantel enger. „Die Ehrenhaften erfrieren immer zuerst. Aber dafür sehr aufrecht.“'); } }
    ]
  }),

  // ==================== ETAPPE 2 & KLUFT ====================
  marsch2: () => {
    const ch = [
      { text: 'Umweg über den Gletscher', meta: '+2 Tage Marsch · die Späher verlieren eure Spur', action: () => { G.flags.kluft = 'umweg'; G.leg.extra = (G.leg.extra || 0) + 2; legDone(); } },
      { text: 'Direkt weiter', meta: 'Keine Zeit verlieren · der Hinterhalt an der Kluft wird härter', action: () => { G.flags.kluft = 'direkt'; legDone(); } }
    ];
    if (G.flags.soren === 'gestaendnis') ch.unshift({ text: 'Den Spähern selbst eine Falle stellen', meta: 'Sorens Route · nur ein Gegner an der Kluft', red: true, action: () => { G.flags.kluft = 'falle'; legDone(); } });
    return legScene(1, { title: 'Spuren im Schnee', portrait: 'astrid',
      html: `<p class="regie">Frische Kufenspuren. Daneben Pfoten, größer als die eines Wolfs.</p>${Q('Astrid', 'Hrimnirs Späher. Sie haben die Lawine umgangen. Jetzt warten sie auf uns. Die Frage ist nur, wo.')}`, choices: ch });
  },

  kluft_arrival: () => ({
    bg: 'kluft', portrait: 'bror', kicker: `KLUFT-BRÜCKE · TAG ${G.day}`, title: 'Stöhnen unter dem Basalt',
    html: `<p>Hinter der Brücke ist ein halber Hang abgerutscht. Darunter liegt ein <strong>junger Jotunn</strong>, ein Riese aus blaugrauem Stein. Es rutscht immer noch nach, und jeder Brocken, der ihn trifft, bleibt einfach auf ihm liegen.</p>
      ${Q('Bror', 'Ich heiße Bror. Ihr könnt drübergehen, es hält. Was auf mich fällt, behalte ich. Habt ihr ein Menschenkind gesehen? Ich habe es gewärmt, da haben sie mich fortgeschickt. Es war klein und hatte nur einen Handschuh.')}
      ${Q('Astrid', 'Er trägt den halben Hang und fragt nach einem Handschuh. So einen will ich vor den Schlitten haben, wenn geschossen wird. Aber wenn wir im Sturm halten, erfrieren uns hinten die Leute.')}`,
    choices: [
      // Bror kommt immer mit, die Frage ist nur, wer zahlt (S-24, Entwickler 23.12.2026). [Story] Arbeitstexte, die endgültigen kommen mit E-26
      { text: 'Alle graben, mitten im Sturm', meta: `−${half(8)} Menschen`, echo: true, action: () => { G.flags.bror_preis = 'menschen'; loseSurvivors(half(8), 'Bror wird an der Kluft freigegraben, der Sturm fordert seinen Preis'); brorDabei(); } },
      { text: 'Kari wärmt den Fels, bis er springt', meta: '−2 Max-LP', echo: true, action: () => { G.flags.bror_preis = 'waerme'; G.maxHp = Math.max(10, G.maxHp - 2); G.hp = Math.min(G.hp, maxHpEff()); brorDabei(); } },
      { text: 'Schlitten und Vorräte als Hebel opfern', meta: '−4 Vorräte', echo: true, disabled: G.supplies < 4, action: () => { G.flags.bror_preis = 'vorraete'; G.supplies = Math.max(0, G.supplies - 4); brorDabei(); } }
    ]
  }),

  kluft_ragna: () => {
    if (!G.flags.ragna_tot) { G.flags.ragna_tot = true; addChronik(`Tag ${G.day} · Kluft-Brücke: Die Fahrerin des ersten Schlittens fiel. Ihr Pferd blieb.`); if (typeof gainCard === 'function') gainCard('grauhuf', false, { where: 'Kluft-Brücke, Tod der Fahrerin' }); }
    return { bg: 'kluft', portrait: 'ragna', kicker: 'KLUFT-BRÜCKE · NACH DEM GEFECHT', title: 'Der erste Schlitten',
      html: `<p>Erst als es still wird, merkt ihr es. Die Fahrerin sitzt noch auf dem Bock, die Zügel in der Hand, einen Bolzen im Hals. Ihr Mund ist offen, mitten im Fluch, und das Pferd wartet auf das nächste Wort. ${EFF('Neue Karte: Das Pferd')}</p>
        <p class="regie">Nils hält die Kohle schon in der Hand. Jon sieht weg.</p>
        ${Q('Nils', 'Sie hat gesagt, wenn sie fällt, kriegt das Pferd ihren Mantel. Alle schreib ich auf, und sie hab ich nie gefragt, wie sie heißt. Weiß es einer?')}`,
      choices: [
        { text: 'Dem Pferd ihren Mantel überlegen', meta: 'Moral +3', red: true, action: () => { changeMorale(3); G.flags.grauhuf = true; go('kluft_hub'); } },
        { text: 'Weiter. Es ist keine Zeit.', action: () => go('kluft_hub') }
      ] };
  },

  kluft_ambush: () => {
    const falle = G.flags.kluft === 'falle', direkt = G.flags.kluft === 'direkt';
    return { bg: 'kluft', portrait: falle ? 'kaelen' : 'astrid', kicker: 'KLUFT-BRÜCKE · HINTERHALT', title: falle ? 'Die Falle schnappt zu' : 'Bolzen aus dem Schneetreiben',
      html: falle ? `<p>Dank Sorens Route liegt ihr zuerst im Fels. Der Hundemeister läuft mit seinen Kesselhunden geradewegs in eine Steinlawine. Nur der Schütze bleibt.</p>`
        : `<p>${G.flags.saved_bror ? 'Kaum stemmt sich Bror aus dem Geröll, ' : 'Kaum rollt der letzte Schlitten von den Planken, '}pfeifen Bolzen aus den Felsen. ${direkt ? 'Die Späher sind ausgeruht und vorbereitet.' : ''}</p>`,
      choices: [{ text: 'Kämpfen', red: true, action: () => startFight({ title: 'Gefecht an der Kluft-Brücke', relikt: true,
        enemies: falle ? ['schuetze'] : ['schuetze', 'hundemeister'], hpBonus: direkt ? 1.1 : 1,
        onWin: () => go('kluft_ragna') }) }] };
  }
};

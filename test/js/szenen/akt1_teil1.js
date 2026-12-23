// Akt I – Flucht aus der Asche (Version 1.1), Teil 1: Prolog, Skjoldvik, Hrafnvik, Kluft-Brücke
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

// Kleiner Kampf nach Torvalds Speer: Der neue Wurf liegt auf der Hand, ein Wolf hält lange genug durch, um ihn auszuprobieren
const speerProbe = () => startFight({ title: 'Ein Wolf am Rand des Lagers', enemies: ['frostwolf'], hpBonus: 1.5, rewards: 'normal', onWin: () => renderScene() });
function brorDabei() {
  G.flags.saved_bror = true; if (!G.companions.includes('bror')) { G.companions.push('bror'); G.factions.push('jotunn'); gainCard('gef_bror', false, { where: 'Kluft-Brücke' }); }
  go('kluft_ambush'); lernen(2);
}

const SCENES = {
  // ==================== SKJOLDVIK (TAG 1) ====================
  skjoldvik_hub: () => ({
    bg: 'skjoldvik', portrait: 'keim', kicker: 'AKT I · SKJOLDVIK · TAG 1', title: 'Skjoldvik — Das letzte warme Tal',
    pins: [
      { x: 12, y: 36, label: 'Einschlag-Mulde', done: G.visited.mulde, action: () => go('skjoldvik_mulde') },
      { x: 33, y: 66, label: 'Heilstube · Jon', done: G.visited.heilstube_hub, action: () => go('skjoldvik_heilstube') },
      { x: 64, y: 58, label: G.visited.torvald_train ? 'Tempelplatz · Torvald ✓' : 'Hier anfangen · Torvald', cls: G.visited.torvald_train ? '' : 'start', done: G.visited.torvald_hub, action: () => go('skjoldvik_torvald') },
      { x: 48, y: 74, label: 'Kornspeicher · Gunnar', done: G.visited.speicher_hub, action: () => go('skjoldvik_speicher') },
      { x: 82, y: 60, label: 'Nordmauer · Astrid', done: G.visited.nordmauer_hub, new: G.knowledge.kaeltesucht_heilstube && !G.visited.astrid_brache, action: () => go('skjoldvik_nordmauer') }
    ],
    html: `<p>Auf den warmen Terrassen hüpfen Kinder barfuß zum Saat-Lied. Nach Norden sind die Läden zu, wegen des Winds. Tippe die Orte im Bild an.</p>`,
    choices: [{ text: 'Auf den Abend warten', meta: 'Leitet die Dämmerung ein – sieh dich vorher um', red: !!G.visited.torvald_train, action: () => {
      const seen = ['mulde', 'heilstube_hub', 'torvald_hub', 'nordmauer_hub'].filter(k => G.visited[k]).length;
      const go2 = () => go('schwierigkeit');
      if (seen < 4 || !G.visited.torvald_train) return openInfo2('Schon weiter?', `<p>Du hast <b>${seen} von 4 Orten</b> besucht${G.visited.torvald_train ? '' : ' und noch nicht mit <b>Torvald geübt</b>'}.</p><p>Empfohlen: Sieh dich in Skjoldvik um. Die Gespräche erklären die Welt, und der Übungskampf zeigt dir die Kartenkämpfe – ohne Risiko.</p>`, 'Trotzdem weiter', go2, 'Weiter umsehen');
      go2(); } }]
  }),

  skjoldvik_mulde: () => {
    G.visited.mulde = true;
    return { bg: 'skjoldvik', portrait: 'keim', kicker: 'SKJOLDVIK · DIE EINSCHLAG-MULDE', title: 'Wo der Keim lag',
      html: `<p>Eine Schale aus geschmolzenem Basalt. Hier brannte sich vor vierzig Wintern der Keim in den Fels. Alle flohen, nur deine Mutter lief hinein. Der Stein ist noch warm wie ein schlafendes Tier.</p>`,
      choices: [
        ask('Die Hand auf den Basalt legen', 'q_mulde1', 0, () => setNote('mulde', 'Es pocht unter deiner Hand, im Takt deines Herzens. Tief unten, wie unter Wasser, singt jemand. Du summst mit. Woher du das Lied kennst, weißt du nicht.')),
        { text: 'Eine Handvoll Gerste von den warmen Terrassen einstecken', meta: '+1 Tag Vorräte', echo: true, done: G.flags.gerste, disabled: G.flags.gerste, action: () => { G.flags.gerste = true; G.lastQ = 'Gerste einstecken'; G.supplies += 1; setNote('mulde', 'Die Ähren am Rand der Mulde sind die letzten, die in dieser Welt noch von selbst wachsen. Du füllst einen Lederbeutel, nicht mehr als zwei Hände voll. Jon sieht es und sagt nichts. Er nickt nur.'); } },
        ask('An deine Mutter denken', 'q_mulde2', 0, () => { changeMorale(2); setNote('mulde', 'Torvald sagt, sie habe gelacht, wenn sie wütend war, und geschwiegen, wenn sie Angst hatte. In den letzten Monaten vor deiner Geburt hat sie viel geschwiegen.'); }),
        back(null, 'skjoldvik_hub')
      ] };
  },

  skjoldvik_torvald: () => {
    G.visited.torvald_hub = true;
    return { bg: 'skjoldvik', portrait: 'torvald', kicker: 'SKJOLDVIK · TEMPELPLATZ', title: 'Torvald am Eschenpfahl',
      html: `<p class="regie">Torvald rückt dir den Griff am Speer zurecht, wie jeden Morgen.</p>
        ${Q('Torvald', 'Du bist neunzehn, Kari. Gegen ein Tor, das bricht, hilft kein Gebet, nur ruhige Hände. Also zeig sie mir.')}`,
      choices: [
        ask('„Was ist der Keim wirklich?“', 'q_t1', 0, () => { addKnowledge('waerme_akkumulation'); setNote('torvald', '„Ein Ofen, der nie ausgeht. Im Schnee wärmt er fünfzehn, zwanzig Schritt, und wenn du ihn für alle weitest, zehrt er an dir wie an deiner Mutter.“ Er sieht auf deine Hände. „Darum halten wir die ruhig.“'); }),
        ask('„Warum wurden die Küsten-Sippen verbannt?“', 'q_t2', 0, () => setNote('torvald', '„Vor vierzehn Jahren wollten sie den Keim holen. Der Rat zog eine Grenze. Mehr gibt es nicht zu bereden.“ Er reibt sein lahmes Bein, das er seit damals hat, und sieht hinauf zur Nordmauer.')),
        ask('„Hast du je einen Asen gesehen?“', 'q_t3', 0, () => setNote('torvald', '„Sie nahmen unsere Söhne als Geiseln mit und nannten es Frieden. Keiner kam zurück.“ Er spuckt in den Schnee. „Bete nie zu jemandem, der dir zuerst etwas genommen hat.“')),
        { text: G.visited.torvald_train ? 'Übungskampf wiederholen' : 'Übungskampf gegen Torvald', meta: 'Lernt Angriff und Block', red: !G.visited.torvald_train,
          action: () => startFight({ title: 'Übungskampf am Tempelplatz', enemies: ['torvald'], isTraining: true, rewards: 'none', lern: !G.visited.torvald_train, hpBonus: G.visited.torvald_train ? 1 : 1.2,
            onWin: () => { G.visited.torvald_train = true; G.hp = maxHpEff(); addChronik('Übungskampf gegen Torvald bestanden.');
              go('skjoldvik_torvald'); setNote('torvald', 'Torvald klopft dir den Schnee von der Schulter. „Gut. Zuschlagen, decken, atmen. Mehr ist es nicht, und wenn es ernst wird, vergisst man davon immer zuerst das Atmen.“'); },
            onLose: () => { G.hp = maxHpEff(); go('skjoldvik_torvald'); setNote('torvald', 'Torvald reicht dir die Hand. „Genug für heute. Atme durch und versuch es noch einmal.“'); } }) },
        G.visited.torvald_train ? Object.assign(back('Zurück ins Dorf ›', 'skjoldvik_hub'), { red: true }) : back(null, 'skjoldvik_hub')
      ] };
  },

  skjoldvik_heilstube: () => {
    G.visited.heilstube_hub = true;
    return { bg: 'skjoldvik', portrait: 'halfdan', kicker: 'SKJOLDVIK · HEILSTUBE', title: 'Jon in der Heilstube',
      html: `<p>Der alte <strong>Jon</strong> reibt einem jungen Späher die blauen Finger mit Tran ein: <em>Kälte-Sucht</em>. Der Junge war zwei Tage draußen.</p>
        ${Q('Jon', 'Erst die Finger, dann das Gesicht der Mutter, dann der eigene Name. Dein Keim heilt das nicht, Kari, er hält es nur auf. Dem Jungen hab ich was anderes gesagt.')}`,
      choices: [
        ask('„Wie verläuft die Kälte-Sucht?“', 'q_h1', 0, () => { addKnowledge('kaeltesucht_heilstube'); setNote('halfdan', '„Wer am Rand der Wärme schläft, erkrankt zuerst. Frag <strong>Astrid auf der Nordmauer</strong>, wie der erste Winter war. Sie redet nicht gern darüber. Darum frag ruhig.“'); }),
        ask('„Kennst du Händler aus Hrafnvik?“', 'q_h2', 0, () => setNote('halfdan', '„Soren? Der hat vor vierzehn Jahren beim Streit um die Brache Haus und Boot verloren. Ein Mann mit so langem Groll verkauft irgendwann selbst Rauch, wenn ihm jemand Kohle dafür bietet.“')),
        ask('„Was weißt du über die Zwerge?“', 'q_h3', 0, () => setNote('halfdan', '„Mein Großvater tauschte mit ihnen Fisch gegen Nägel, die nie rosteten. Städte unter dem Hochland, sagte er, größer als zwanzig Skjoldviks.“ Er zuckt mit den Schultern. „Großväter übertreiben.“')),
        back(null, 'skjoldvik_hub')
      ] };
  },

  skjoldvik_speicher: () => {
    G.visited.speicher_hub = true;
    return { bg: 'skjoldvik', portrait: 'gunnar', kicker: 'SKJOLDVIK · KORNSPEICHER', title: 'Am Kornspeicher',
      html: `<p>Zwei Alte streiten über Salz. Eine Fahrerin erklärt ihrem Pferd, warum sie schlechte Laune hat, und daneben kritzelt ein Junge auf Birkenrinde. Vor der verriegelten Tür steht <strong>Gunnar</strong>, der Speicherwart, im besten Pelz des Dorfes. Auf dem Schild über ihm: <em>„Für den Notfall. Den Notfall stellt der Speicherwart fest.“</em></p>
        ${Q('Gunnar', 'Ich denke an die Familien, Kari. Einer muss an morgen denken. Der Speicher bleibt zu.')}`,
      choices: [
        ask('„Was ist für dich ein Notfall, Gunnar?“', 'q_g1', 0, () => setNote('speicher', 'Gunnar lächelt, wie man ein Kind anlächelt. „Wenn es so weit ist, wirst du es merken. Und dann wirst du froh sein, dass einer von uns vorgesorgt hat.“')),
        ask('Mit der Fahrerin reden', 'q_g2', 0, () => setNote('speicher', 'Sie spuckt aus. „Der hier ist das einzige Wesen in Skjoldvik mit Verstand. Er frisst, er schläft, er tritt Gunnar, wenn der zu nah kommt.“ Sie klopft dem Pferd den Hals. „Wenn wir je hier wegmüssen, fahre ich vorne. Hinten sieht man nur Ärsche.“')),
        ask('Den Jungen fragen, was er sammelt', 'q_g3', 0, () => setNote('speicher', 'Der Junge ist Jons Enkel, neun Jahre alt. „Namen. Alle, die gestorben sind, seit ich lesen kann. Großvater sagt, wer aufgeschrieben ist, friert nicht ganz.“ Er sieht dich ernst an. „Kari, wie riecht eigentlich Grün?“')),
        ask('Nach dem Apfel in Gunnars Tasche fragen', 'q_g4', 0, () => { G.flags.apfel = true; setNote('speicher', '„Der letzte Apfel aus Skjoldvik. Für den Notfall.“ Gunnar lässt die Hand auf der Tasche. Die Kinder bleiben stehen, wenn er ihn herausnimmt. Er nimmt ihn oft heraus.'); }),
        back(null, 'skjoldvik_hub')
      ] };
  },

  skjoldvik_nordmauer: () => {
    G.visited.nordmauer_hub = true;
    const ch = [ask('„Wie steht es an den Pässen?“', 'q_a1', 0, () => setNote('astrid', '„Vierzig Winter Wache. Meistens gegen Schnee. Die Pässe sind gesprengt, die halten jedes Heer auf. Nur keinen, der verzweifelt genug ist.“'))];
    if (G.knowledge.kaeltesucht_heilstube) ch.push({ text: '„Jon sagt, ich soll dich nach dem ersten Winter fragen.“', meta: 'Kreuz-Wissen: Heilstube', echo: true, done: G.visited.astrid_brache,
      action: () => { G.visited.astrid_brache = true; addKnowledge('gesetz_der_brache'); addChronik('Nordmauer: Astrid erzählt vom ersten Winter und vom Gesetz der Brache.');
        G.flags.buckel = true;
        setNote('astrid', '„Das Gesetz der Brache. <em>Niemand hinein, nichts hinaus.</em> Im ersten Winter reichte das Brot nicht für alle, die kamen. Ich stand hier, und ihre Fackeln gingen aus, eine nach der anderen. Ich war so alt wie du.“ Auch du hast die Feuer oft gesehen. Gefragt hast du nie.<br>Sie reibt mit dem Ärmel über den Buckel an ihrem Schild, bis er blitzt. Das macht sie jeden Abend, und sie sieht dabei nie hin.'); } });
    ch.push(ask('„Was siehst du da draußen?“', 'q_a2', 0, () => setNote('astrid', 'Sie deutet auf den Grat, wo der Nebel wie eine weiße Wand steht. „Früher stand er drei Tagesmärsche entfernt. Jetzt ist er näher. Jeden Winter ein Stück. Der Rat sagt, das sei Einbildung.“ Sie lacht nicht. „Der Rat steht nie auf der Mauer.“')));
    ch.push(back(null, 'skjoldvik_hub'));
    return { bg: 'nordmauer', portrait: 'astrid', kicker: 'SKJOLDVIK · NORDMAUER', title: 'Schildmutter Astrid',
      html: `<p class="regie"><strong>Astrid</strong> stützt beide Hände auf ihren Schild und starrt zum Grat.</p>
        ${Q('Astrid', 'Kein Vogel über dem Pass seit drei Tagen, Junge. Entweder friert der Himmel ein, oder da draußen ist etwas, das selbst Raben nicht essen wollen.')}`,
      choices: ch };
  },

  schwierigkeit: () => ({
    bg: 'skjoldvik', portrait: 'kaelen', kicker: 'BEVOR DIE NACHT KOMMT', title: 'Wie hart soll die Reise sein?',
    html: `<p>Gleich beginnt die Flucht. Ab dann zählen Vorräte, Menschen und jeder Kampf. Wähle, wie schwer es werden soll. Du kannst das später nicht mehr ändern.</p>`,
    choices: [
      { text: 'Erzählung', meta: 'Mildere Kämpfe, halbe Verluste. Für alle, die vor allem die Geschichte erleben wollen.', action: () => { G.mode = 'story'; G.hard = false; addChronik('Schwierigkeit: Erzählung.'); go('skjoldvik_abend'); } },
      { text: 'Ausgewogen', meta: 'Empfohlen. Harte Entscheidungen, faire Kämpfe.', red: true, action: () => { G.mode = 'taktik'; G.hard = false; addChronik('Schwierigkeit: Ausgewogen.'); go('skjoldvik_abend'); } },
      { text: 'Gnadenlos', meta: 'Stärkere Gegner, volle Verluste. Für erfahrene Deckbauer.', action: () => { G.mode = 'taktik'; G.hard = true; addChronik('Schwierigkeit: Gnadenlos.'); go('skjoldvik_abend'); } }
    ]
  }),

  skjoldvik_abend: () => ({
    bg: 'raid', portrait: 'torvald', kicker: 'TAG 1 · ABEND', title: 'Feuer im weißen Nebel',
    html: `<p>Hörner von der Nordmauer. Über den geheimen Schmugglerpass jagen Hundeschlitten herab: <strong>Krieger aus Niflheim</strong>. Vorne geht ein alter Mann in einem Mantel, der schimmert wie Öl auf Wasser. Er sieht nicht zu den Speichern. Er sieht auf das Glühen unter deinem Hemd.</p>
      ${Q('Astrid', 'Diesmal klopfen sie nicht.')}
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
      ${Q('Torvald', 'Da ist er also. Den Speer hättest du in drei Wintern gekonnt, Kari. Die anderen sieben haben wir für das da geübt. Jetzt lauf, ich mache das Tor zu.')}
      ${Q('Kari', 'Du hast gesagt, du bist dann bei mir.')}
      <p class="regie">Er rückt dir den Griff zurecht, mitten im Rauch.</p>
      ${Q('Torvald', 'Ich habe auch gesagt, du bist dann groß. Eins von beidem stimmt ja.')}`,
    choices: [{ text: 'Laufen', red: true, action: () => go('skjoldvik_ylva') }]
  }),

  skjoldvik_ylva: () => ({
    bg: 'raid', portrait: 'ylva', kicker: 'TAG 1 · SÜDHANG', title: 'Die Bannerträgerin',
    html: `<p>Der letzte Schlitten steckt fest: Jon und die Kinder aus der Heilstube. Oben auf dem Grat steht eine Frau unter einem roten Banner und zielt auf das Reifrind davor. Sie sieht dich an. Dann das Leuchten in deiner Brust. Dann die Kinder.</p>`,
    choices: [
      { text: 'Dich zwischen Schlitten und Bolzen stellen', meta: '−3 LP · der Schlitten kommt durch', echo: true, action: () => {
        G.hp = Math.max(1, G.hp - klein(8)); G.flags.ylva = 'verschont';
        addChronik('Südhang: Die Bannerträgerin senkt die Armbrust, als Kari sich vor den letzten Schlitten stellt. Niemand weiß, warum.');
        G.note = {}; go('skjoldvik_flucht'); } },
      { text: 'Den Schlitten aufgeben und laufen', meta: 'Leute −8', echo: true, action: () => {
        G.flags.ylva = 'geschossen'; loseSurvivors(8, 'Der letzte Schlitten bleibt am Südhang zurück');
        go('skjoldvik_flucht'); } }
    ]
  }),

  skjoldvik_flucht: () => ({
    bg: 'raid', portrait: 'astrid', kicker: 'FLUCHT AUS DER ASCHE', title: 'Torvalds Opfer & die Lawine',
    html: `${G.flags.ylva === 'verschont' ? '<p>Der Bolzen kommt nicht. Die Bannerträgerin senkt die Armbrust, langsam, als gehöre ihr die Hand nicht.</p>' : '<p>Der Bolzen trifft das Reifrind. Hinter dir ruft Jon Namen. Du läufst.</p>'}
      <p>Astrid lässt den Südhang herunterkommen. Bevor der Schnee alles zudeckt, siehst du Torvalds grauen Mantel im Fackelschein. Er dreht sich nicht um.</p>
      <p>Am Morgen brennt der Kornspeicher immer noch. „So viel war da gar nicht drin“, sagt ein Junge mit Birkenrinde auf den Knien. Gunnar, der Speicherwart, sieht nicht hin.</p>
      ${G.flags.ylva === 'geschossen' ? '<p>Als es still ist, steht Jon neben dir, außer Atem. Allein.</p>' : ''}
      <p>${EFF(`${G.survivors} Menschen, ${G.supplies} Vorräte. Ab jetzt zählt beides, oben in der Leiste.`)}</p>`,
    choices: [{ text: 'Nach Norden, entlang der Fjorde', meta: 'Wegwahl auf der Karte', red: true, action: () => { addChronik('Tag 1: Ein Stoßtrupp aus Niflheim überfällt Skjoldvik. Torvald fällt am Tor; eine Lawine deckt die Flucht.'); startRoute(0); } }]
  }),

  // ==================== ETAPPE 1 ====================
  marsch1: () => legScene(0, {
    title: 'Torvalds Speer', portrait: 'astrid',
    html: `<p class="regie">Zweite Nacht. Neben dir schreibt ein Junge auf Birkenrinde.</p>
      ${Q('Nils', 'Ich bin Nils, Jons Enkel. Ich schreibe alle auf, die tot sind. Wie schreibt man Torvald? Dem Alten im Glanzmantel ist die Kapuze gerutscht, da hat er den Speer runtergenommen. Einfach so.')}
      <p class="regie">Gunnar räuspert sich, am wärmsten Platz, ohne aufzustehen.</p>
      ${Q('Gunnar', 'Wenn der Älteste im Rat tot ist, führt der Nächste. Das wäre dann wohl ich. Ich sage nur, was alle denken.')}
      <p class="regie">Torvalds Speer schlägt neben ihm in den Schlitten. Astrid hat geworfen.</p>
      ${Q('Astrid', 'Das gilt hinter Mauern, Gunnar. Die Wärme ist mit uns gegangen, und Hrimnir weiß, wo wir wohnen. Der Keim muss nach Osten, zum Stumpf vom Weltenbaum, und wir mit.')}
      <p class="regie">Du ziehst am Schaft. Das halbe Brett kommt mit.</p>
      ${Q('Astrid', 'So hat er es gemacht. Geworfen, stecken lassen, geredet, und wenn er ihn wiederhaben wollte, tat es erst richtig weh. Ich habe ihn vom Südtor mitgenommen. Jetzt ist es deiner.')}`,
    choices: [
      { text: 'Totenwache am Feuer halten', meta: '−1 Vorrat · +1 Max-LP', echo: true, action: () => {
        G.supplies = Math.max(0, G.supplies - 1); changeMorale(12); G.flags.totenwache = true; G.maxHp += 1; G.hp += 1;   // Das Saat-Lied ist hier Geschichte, keine Karte: Niemand kennt es vorher (Entwickler, 23.12.2026)
        addChronik('Etappe 1: Totenwache für Torvald. Jeder nennt einen Namen. Kari trägt jetzt seinen Speer.');
        G.leg.banterAt = 1; G.leg.banterHTML = `<div class="banter"><div class="kicker">DAS SAAT-LIED</div><p><em>Leg das Korn in kalte Erde,<br>leg den Namen in den Stein.<br>Was wir säen, wird nicht unser,<br>doch es wird nicht einsam sein.</em></p><p>Daheim haben die Kinder dazu gehüpft. Heute hüpft keiner. Jon buchstabiert Torvald für Nils und macht nach jedem Buchstaben eine Pause.</p></div>`;
        legDone(); lernen(1); } },
      { text: 'Weiterziehen – die Toten können warten', meta: 'Spart einen Vorrat', action: () => { changeMorale(-4); G.flags.totenwache = false; legDone(); lernen(1); } }
    ]
  }),

  // ==================== HRAFNVIK ====================
  hrafnvik_hub: () => ({
    bg: 'hrafnvik', portrait: 'soren', kicker: `HRAFNVIK · TAG ${G.day}`, title: 'Hrafnvik — Nervöse Blicke am Fjord',
    pins: daylightPins('hrafnvik', [
      { x: 60, y: 45, label: G.flags.rest_h ? 'Bootshaus ✓' : 'Bootshaus · Rasten', done: G.flags.rest_h, action: () => { if (G.flags.rest_h) return toast('Ihr habt hier schon gerastet.'); openRest({ heal: 20, upgrade: false, onDone: () => { G.flags.rest_h = true; changeMorale(5); renderScene(); } }); } },
      { x: 22, y: 63, label: 'Bootsschuppen · Soren', done: !!G.flags.soren && !(G.knowledge.soren_kohle && (!G.flags.gunnar_saecke || G.flags.gunnar_saecke === 'gefunden')),  action: () => go('hrafnvik_soren') },
      { x: 80, y: 55, label: 'Nebelsteg · Der Fremde', done: G.visited.loki, action: () => go('hrafnvik_loki') },
      { x: 54, y: 68, label: 'Steg · Tauschhändlerin', done: false, action: () => G.flags.soren === 'angeklagt' ? toast('Die Sippen verweigern dir jeden Handel.') : openShop() },
      { x: 76, y: 70, label: G.flags.trade_h ? 'Trockengestelle ✓' : 'Trockengestelle · Vorräte', done: G.flags.trade_h, action: () => {
        if (G.flags.soren === 'angeklagt') return toast('Die Sippen verweigern dir jeden Handel.');
        if (G.flags.trade_h) return toast('Hier gibt es nichts mehr zu tauschen.');
        G.flags.trade_h = true; G.supplies += 8; G.lastQ = 'Gerste und Werkzeug gegen Trockenfisch'; setNote('hrafn', 'Trockenfisch und Robbenfett wechseln den Besitzer, Gerste und Nägel aus Skjoldvik gehen in die andere Richtung. ' + EFF('+8 Tage Vorräte')); } }
    ]),
    html: `<p>Hier wohnen die Familien, die Skjoldvik vor vierzehn Jahren vor die Tür gesetzt hat, weil sie den Keim teilen wollten. Jetzt steht ihr vor ihrer.</p>${daylightLine('hrafnvik')}`,
    choices: [{ text: 'Weiter zur Kluft-Brücke', meta: aufenthaltMeta(1, 'Wegwahl auf der Karte'), red: true, action: () => departOrWarn(1, () => startRoute(1), 'rest_h') }]
  }),

  hrafnvik_soren: () => {
    const ch = [
      ask('Ihn fragen, woher die Kohle an seinen Händen kommt', 'q_s1', 0, () => { addKnowledge('soren_kohle'); setNote('soren', '„Vom Treibholz!“ Seine Stimme rutscht nach oben. Er schiebt eine Kiste zu, aber nicht schnell genug: Sie ist voll Kohle, und auf dem Deckel brennt das Zeichen von <strong>Niflheim</strong>. <em>Den geheimen Pass nach Skjoldvik kannten nur Leute, die dort einmal gewohnt haben. Einer davon hat ihn verkauft.</em>'); }),
      ask('„Wie steht es um den Pass zur Kluft?“', 'q_s2', 0, () => setNote('soren', '„An der Kluft-Brücke ist vor zwei Tagen der Hang abgerutscht. Haltet dort nicht an, auch wenn unter den Steinen etwas stöhnt. Ich habe auch nicht angehalten.“')),
      ask('„Was ist dir vor vierzehn Jahren passiert?“', 'q_s3', 0, () => setNote('soren', '„Ich habe gefragt, ob wir den Keim teilen, einen Winter bei euch, einen bei uns. Am nächsten Morgen brannte mein Boot, und euer Tor war zu. Dein Torvald hat die Fackel gehalten, so erzählt man es.“ Er sieht zum Verschlag. „Sie kennt nur draußen.“'))
    ];
    if (G.knowledge.soren_kohle && !G.flags.soren) {
      ch.push({ text: 'Unter vier Augen mit ihm reden', meta: 'Er sagt dir, wo Hrimnirs Späher lauern', echo: true, action: () => {
        G.flags.soren = 'gestaendnis'; addChronik('Hrafnvik: Soren gesteht. Für Kohle hat er Niflheim den Pass nach Skjoldvik gezeigt. Er verrät, wo die Späher lauern.');
        setNote('soren', 'Soren setzt sich auf die Kiste. „Kohle für den Winter, und danach dürfen wir zurück nach Hause. Dafür habe ich ihnen den Pass gezeigt. Sie hustet seit dem Herbst. Was hättest du getan?“ Als du nichts sagst, zeichnet er dir in den Ruß auf dem Boden, wo Hrimnirs Späher auf euch warten. ' + EFF('Ihr könnt den Spähern eine Falle stellen')); } });
      ch.push({ text: 'Ihn vor allen anklagen', meta: 'Deine Leute wollen das · danach handelt hier keiner mehr mit euch', echo: true, action: () => {
        G.flags.soren = 'angeklagt'; changeMorale(10); addChronik('Hrafnvik: Kari klagt Soren öffentlich an. Die Sippen schließen ihre Speicher.');
        setNote('soren', 'Deine Leute jubeln, als man Soren in Ketten legt. Die Familien von Hrafnvik jubeln nicht, sie schließen ihre Vorräte weg. „Vierzehn Jahre habt ihr uns ausgesperrt“, sagt ihre Älteste, „und am ersten Tag richtet ihr unsere Leute?“ Im Verschlag hat das Husten aufgehört. Da hört jemand zu. ' + EFF('Kein Handel mehr in Hrafnvik')); } });
    }
    // erst Soren klären, dann Gunnar: vorher standen zwei Gespräche „unter vier Augen“ nebeneinander (Entwickler, 23.12.2026)
    if (G.knowledge.soren_kohle && G.flags.soren && !G.flags.gunnar_saecke) ch.push({ text: 'Die zwei Kornsäcke in der Ecke ansehen', meta: 'Das sind eure', echo: true, action: () => { G.flags.gunnar_saecke = 'gefunden';
      setNote('soren', `Zwei Säcke Gerste, gestern noch auf euren Schlitten. Soren hebt die Hände${G.flags.soren === 'angeklagt' ? ', so weit die Kette reicht' : ''}. „Nicht gestohlen! Die hat mir euer Gunnar gebracht, und Robbenfett wollte er dafür, für seinen eigenen Schlitten. Er sagt, er denkt an die Familien. Er hat nicht gesagt, an welche.“`); } });
    if (G.flags.soren && G.flags.gunnar_saecke === 'gefunden') {
      ch.push({ text: 'Es allen sagen', meta: 'Gunnar wird sich das merken', echo: true, action: () => { G.flags.gunnar_saecke = 'blossgestellt'; changeMorale(4); addChronik('Hrafnvik: Kari stellt Gunnar bloß. Er hatte Korn der Karawane gegen Robbenfett für seinen eigenen Schlitten getauscht.');
        setNote('soren', 'Du stellst die Säcke mitten ins Lager. Gunnar wird erst rot, dann weiß. „Für die Familien! Ich habe für die Familien vorgesorgt!“ Niemand glaubt ihm. Aber ein paar sehen dabei dich an und nicht ihn, und freundlich ist das nicht. Ihnen hatte er etwas abgegeben.'); } });
      ch.push({ text: 'Nichts sagen und abends allein mit Gunnar reden', meta: '+3 Vorräte · Gunnar schuldet dir etwas', echo: true, action: () => { G.flags.gunnar_saecke = 'schuldet'; G.supplies += 3;
        setNote('soren', 'Am Abend setzt du dich neben Gunnar und sagst nur: „Zwei Säcke.“ Am Morgen liegen sie wieder auf dem Schlitten. „Das vergesse ich dir nicht, Junge“, sagt er leise, und du überlegst bis Mittag, ob das ein Dank war. ' + EFF('+3 Tage Vorräte')); } });
    }
    ch.push({ kind: 'back', text: 'Noch etwas anderes …', action: () => { if (G.knowledge.soren_kohle && !G.flags.soren) G.flags.soren = 'gelassen'; G.note = {}; go('hrafnvik_hub'); } });
    return { bg: 'hrafnvik', portrait: 'soren', kicker: 'HRAFNVIK · BOOTSSCHUPPEN', title: 'Händler Soren',
      html: `<p>Soren kauft und verkauft alles, was auf ein Boot passt. Früher hatte er sogar eins. Seine Hände sind schwarz von Kohle, obwohl es an dieser Küste keine gibt. Hinter ihm, in einem Verschlag, hustet ein Kind.</p>
        ${Q('Soren', 'Skjoldvik ist gefallen? Das tut mir leid. Wirklich. An den Gestellen draußen hängt Fisch, tauscht, was ihr braucht, und dann zieht weiter. Am besten noch heute.')}`,
      choices: ch };
  },

  hrafnvik_loki: () => ({
    bg: 'hrafnvik', portrait: 'loki', kicker: 'HRAFNVIK · NEBELSTEG', title: 'Loki — Ein Geschenk, fast',
    html: `<p class="regie">Der Fremde hat Narben wie alte Fesseln an den Mundwinkeln.</p>
      ${Q('Loki', 'Loki. Ja, der. Keine Angst, kleiner Ofen, ich habe nur das Ende der Welt angezettelt. Feuer sollte es geben, Wölfe und eine Schlange im Meer. Geliefert wurde Frost. Seitdem handle ich im Kleinen.')}
      ${Q('Loki', 'Die Nornen haben dein Schicksal aufgeschrieben, und ich habe nachgesehen. Es ist sehr kurz. Darum hier ein Splitter alter Zauber, der dich im Kampf keine Kraft kostet. Zahlen musst du später. Der Preis ist das Einzige auf der Welt, das noch pünktlich ist.')}`,
    choices: [
      { text: 'Den Splitter annehmen', meta: 'Karte „Seidr-Schlupfloch“, kostet keine Energie · er wird einen Preis fordern', echo: true, action: () => {
        G.visited.loki = true; G.flags.took_loki = true; addKnowledge('loki_pakt'); gainCard('schlupfloch', false, { where: 'Hrafnvik, Lokis Pakt' }); // [Story] Autoren prüfen: Fundort in der Chronik
        if (!G.factions.includes('loki')) G.factions.push('loki');
        addChronik('Hrafnvik: Pakt mit Loki, einem gebrochenen Jotunn.'); go('hrafnvik_hub'); setNote('hrafn', 'Als du dich umdrehst, ist der Steg leer. In deiner Hand liegt ein geschwärzter Runensplitter. ' + EFF('Karte: Seidr-Schlupfloch')); } },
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

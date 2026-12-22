// Akt I – Flucht aus der Asche (Version 1.1), Teil 1: Prolog, Skjoldvik, Hrafnvik, Kluft-Brücke
// Texte aus Kanon v8.0, erweitert. Jede Szene ist eine Funktion, die bei jeder Anzeige neu gebaut wird.
// pins = antippbare Orte im Bild (x/y in Prozent). echo = Entscheidung wirkt später nach.

// Wer spricht, sieht man am Gesicht (wie in Banner Saga): kleines Porträt neben jedem Zitat
const SPRECHER = { 'Kari': 'kaelen', 'Astrid': 'astrid', 'Jon': 'halfdan', 'Torvald': 'torvald', 'Soren': 'soren', 'Loki': 'loki', 'Runa': 'runa',
  'Verdandi': 'verdandi', 'Bror': 'bror', 'Odd': 'odr', 'Andvari': 'andvari', 'Ylva': 'ylva', 'Pelle': 'toke', 'Hrimnir': 'hrimnir', 'Egil': 'ketill',
  'Maren': 'maren', 'Freya': 'freja', 'Gunnar': 'gunnar', 'Dagny': 'ragna', 'Nils': 'eyvind', 'Leif': 'bjarni' };
const Q = (who, text) => { const id = SPRECHER[who];
  return `<div class="quote${id ? ' mit-bild' : ''}">${id ? `<span class="qbild">${portraitHTML(id)}</span>` : ''}<span class="who">${who}</span>„${text}“</div>`; };
const EFF = t => `<span class="effect">${t}</span>`;
// Nachfragen: Die Antwort erscheint oben in der Szene, mit der gestellten Frage darüber.
const note = () => '';
const setNote = (key, html) => { G.note[key] = html; G.answer = { scene: G.scene, q: G.lastQ || '', html }; renderScene(); };
const back = (text, scene) => ({ kind: 'back', text: text || 'Noch etwas anderes …', action: () => { G.note = {}; G.answer = null; go(scene); } });
const ask = (text, key, done, fn) => ({ kind: 'ask', text, done: !!G.visited[key], action: () => { G.visited[key] = true; fn(); } });

const SCENES = {
  // ==================== SKJOLDVIK (TAG 1) ====================
  skjoldvik_hub: () => ({
    bg: 'skjoldvik', portrait: 'keim', kicker: 'AKT I · SKJOLDVIK · TAG 1', title: 'Skjoldvik — Das letzte warme Tal',
    pins: [
      { x: 12, y: 36, label: 'Einschlag-Mulde', done: G.visited.mulde, action: () => go('skjoldvik_mulde') },
      { x: 33, y: 66, label: 'Heilstube · Jon', done: G.visited.heilstube_hub, action: () => go('skjoldvik_heilstube') },
      { x: 64, y: 58, label: G.visited.torvald_train ? 'Tempelplatz · Torvald ✓' : 'Hier anfangen · Torvald', cls: G.visited.torvald_train ? '' : 'start', done: G.visited.torvald_hub, action: () => go('skjoldvik_torvald') },
      { x: 48, y: 78, label: 'Kornspeicher · Gunnar', done: G.visited.speicher_hub, action: () => go('skjoldvik_speicher') },
      { x: 82, y: 60, label: 'Nordmauer · Astrid', done: G.visited.nordmauer_hub, new: G.knowledge.kaeltesucht_heilstube && !G.visited.astrid_brache, action: () => go('skjoldvik_nordmauer') }
    ],
    html: `<p>Rauch steigt aus den Torfdächern, auf den Terrassen dampft der Boden. Kinder jagen sich am Bootssteg, und am Hang hängt der Fischgeruch der Trockengestelle. Es ist ein Ort, an dem man vergessen kann, dass draußen die Welt stirbt. Tippe die Orte im Bild an.</p>`,
    choices: [{ text: 'Auf den Abend warten', meta: 'Leitet die Dämmerung ein – sieh dich vorher um', red: !!G.visited.torvald_train, action: () => {
      const seen = ['mulde', 'heilstube_hub', 'torvald_hub', 'nordmauer_hub'].filter(k => G.visited[k]).length;
      const go2 = () => go('schwierigkeit');
      if (seen < 4 || !G.visited.torvald_train) return openInfo2('Schon weiter?', `<p>Du hast <b>${seen} von 4 Orten</b> besucht${G.visited.torvald_train ? '' : ' und noch nicht mit <b>Torvald geübt</b>'}.</p><p>Empfohlen: Sieh dich in Skjoldvik um. Die Gespräche erklären die Welt, und der Übungskampf zeigt dir die Kartenkämpfe – ohne Risiko.</p>`, 'Trotzdem weiter', go2, 'Weiter umsehen');
      go2(); } }]
  }),

  skjoldvik_mulde: () => {
    G.visited.mulde = true;
    return { bg: 'skjoldvik', portrait: 'keim', kicker: 'SKJOLDVIK · DIE EINSCHLAG-MULDE', title: 'Wo der Keim fiel',
      html: `<p>Über dem Dorf liegt eine glatt geschmolzene Schale aus schwarzem Basalt, so groß wie der Tempelplatz. Hier schlug vor vierzig Wintern die brennende Knospe ein. Der Stein ist noch heute warm wie ein schlafendes Tier.</p>
        <p>Die Alten sagen, deine Mutter sei mitten in die Glut gelaufen, während alle anderen flohen. Niemand weiß, warum. Manche sagen, sie habe ein Kind gehört, das in der Mulde weinte. Andere sagen, sie habe einfach nicht zugesehen, wie das Letzte, was vom Baum blieb, im Schnee erlischt.</p>`,
      choices: [
        ask('Die Hand auf den Basalt legen', 'q_mulde1', 0, () => setNote('mulde', 'Unter deiner Handfläche pocht es – langsam, im Takt deines eigenen Herzens. Für einen Atemzug glaubst du, Stimmen zu hören, sehr weit weg, wie unter Wasser. Dann ist es nur noch warmer Stein.')),
        { text: 'Eine Handvoll Gerste von den warmen Terrassen einstecken', meta: 'Für später · Relikt', echo: true, done: G.flags.gerste, disabled: G.flags.gerste, action: () => { G.flags.gerste = true; G.lastQ = 'Gerste einstecken'; gainRelic('gerstenkorn'); setNote('mulde', 'Die Ähren am Rand der Mulde sind die letzten, die in dieser Welt noch von selbst wachsen. Du füllst einen Lederbeutel, nicht mehr als zwei Hände voll. Jon sieht es und sagt nichts. Er nickt nur.'); } },
        ask('An deine Mutter denken', 'q_mulde2', 0, () => { changeMorale(2); setNote('mulde', 'Du kennst sie nur aus Geschichten. Torvald sagt, sie habe gelacht, wenn sie wütend war, und geschwiegen, wenn sie Angst hatte.<!--mehr-->In den letzten Monaten vor deiner Geburt habe sie sehr viel geschwiegen. Der Keim zehrte an ihr – so wie er eines Tages an dir zehren wird.'); }),
        back(null, 'skjoldvik_hub')
      ] };
  },

  skjoldvik_torvald: () => {
    G.visited.torvald_hub = true;
    return { bg: 'skjoldvik', portrait: 'torvald', kicker: 'SKJOLDVIK · TEMPELPLATZ', title: 'Torvald am Eschenpfahl',
      html: `<p>Torvald lehnt an einem geschwärzten Eschenpfahl, zwei stumpfe Übungsspeere im Schnee neben sich. Er ist alt geworden; die Narbe über seinem Auge ist weiß, und er hinkt, wenn er glaubt, dass niemand hinsieht. Sein Blick ruht kurz auf dem Bernstein-Schimmer unter deinem Hemd.</p>
        ${Q('Torvald', 'Du bist neunzehn, Kari. Wenn die äußeren Pässe irgendwann brechen, hilft dir kein Gebet an tote Asen. Nur ruhige Hände – und ein Schwur, den du auch bezahlen kannst.')}`,
      choices: [
        ask('„Was ist der Urd-Funke wirklich?“', 'q_t1', 0, () => { addKnowledge('waerme_akkumulation'); setNote('torvald', '„Ein Ofen, der nie ausgeht. Auf freiem Schnee schützt er in einer Nacht nur fünfzehn, zwanzig Schritt.“<!--mehr-->„Weitest du die Wärme für alle, zehrt sie an dir – so wie sie an deiner Mutter gezehrt hat. Erst vierzig Jahre am selben Hang machten Skjoldvik grün. Vergiss das nie, wenn du je marschieren musst.“'); }),
        ask('„Warum wurden die Küsten-Sippen verbannt?“', 'q_t2', 0, () => setNote('torvald', 'Torvalds Kiefer spannt sich. „Vor vierzehn Jahren wollten sie den Keim hinaustragen, bevor der Baum bereit war. Der Rat zog eine Grenze. Mehr gibt es heute nicht zu bereden.“ <em>Er weicht deinem Blick aus, zum ersten Mal, seit du denken kannst.</em>')),
        ask('„Hast du je einen Asen gesehen?“', 'q_t3', 0, () => setNote('torvald', 'Er lacht ohne Freude. „Sie nahmen unsere besten Söhne als Geiseln mit nach Asgard und nannten es Frieden. Keiner kam zurück.“<!--mehr-->„Ich war ein Junge, als sie zum Wurzelkrieg aufriefen. Sie kamen in Gold und sprachen von Ordnung.“ Er spuckt in den Schnee. „Bete nie zu jemandem, der dir zuerst etwas genommen hat.“')),
        { text: G.visited.torvald_train ? 'Übungskampf wiederholen' : 'Übungskampf gegen Torvald', meta: 'Lernt Ziehen, Speer, Hitze und Block', red: !G.visited.torvald_train,
          action: () => startFight({ title: 'Übungskampf am Tempelplatz', enemies: ['torvald'], isTraining: true, rewards: 'none', lern: !G.visited.torvald_train, hpBonus: G.visited.torvald_train ? 1 : 1.2,
            onWin: () => { G.visited.torvald_train = true; G.hp = maxHpEff(); addChronik('Übungskampf gegen Torvald bestanden.');
              go('skjoldvik_torvald'); setNote('torvald', 'Torvald klopft dir den Schnee von der Schulter. „Gut. Merk dir: Ein Schwur schlägt heute hart zu und holt sich morgen seinen Preis. Und der Funke wärmt – bis er dich verbrennt.“'); },
            onLose: () => { G.hp = maxHpEff(); go('skjoldvik_torvald'); setNote('torvald', 'Torvald reicht dir die Hand. „Genug für heute. Atme durch und versuch es noch einmal.“'); } }) },
        G.visited.torvald_train ? Object.assign(back('Zurück ins Dorf ›', 'skjoldvik_hub'), { red: true }) : back(null, 'skjoldvik_hub')
      ] };
  },

  skjoldvik_heilstube: () => {
    G.visited.heilstube_hub = true;
    return { bg: 'skjoldvik', portrait: 'halfdan', kicker: 'SKJOLDVIK · HEILSTUBE', title: 'Jon in der Heilstube',
      html: `<p>In der niedrigen Balkenhütte riecht es nach Fichtennadeln und heißem Tang-Sud. Vier Strohlager, drei davon belegt. Der alte <strong>Jon</strong> reibt einem jungen Späher die bläulich verfärbten Finger mit Tran ein – das erste Zeichen der <em>Kälte-Sucht</em>. Der Junge war nur zwei Tage hinter der Nordmauer.</p>
        ${Q('Jon', 'Die Finger werden taub, Kari. Dann vergisst man das Gesicht der Mutter, dann den eigenen Namen. Selbst dein Funke heilt nicht, was einmal zu Eis wurde – er hält es nur auf.')}`,
      choices: [
        ask('„Wie verläuft die Kälte-Sucht?“', 'q_h1', 0, () => { addKnowledge('kaeltesucht_heilstube'); setNote('halfdan', '„Erst werden die Finger taub, dann vergisst man Namen. Frag <strong>Astrid auf der Nordmauer</strong>, warum wir seit vierzig Jahren niemandem draußen geholfen haben.“<!--mehr-->„Wer am Rand der Wärme schläft, erkrankt zuerst. Die Nornen messen die Kälte mit Brising-Nadeln, heißt es. Astrid trägt schwerer an dem Schweigen als der Rat.“'); }),
        ask('„Kennst du Händler aus Hrafnvik?“', 'q_h2', 0, () => setNote('halfdan', '„Soren? Der hat vor vierzehn Jahren beim Streit um die Brache Haus und Boot verloren. Ein Mann mit so langem Groll verkauft irgendwann selbst Rauch, wenn ihm jemand Kohle dafür bietet.“')),
        ask('„Was weißt du über die Zwerge?“', 'q_h3', 0, () => setNote('halfdan', 'Jon hält inne. „Mein Großvater hat noch mit ihnen gehandelt. Unter dem Hochland sollen ihre Städte liegen, größer als zwanzig Skjoldviks.“<!--mehr-->„Fisch gegen Nägel, die nie rosteten. Er erzählte von Brücken über Abgründe aus Feuer. Dann kam der Große Dämpfer, und es kamen keine Nägel mehr.“ Er zuckt mit den Schultern. „Vielleicht hat er übertrieben. Großväter übertreiben.“')),
        back(null, 'skjoldvik_hub')
      ] };
  },

  skjoldvik_speicher: () => {
    G.visited.speicher_hub = true;
    return { bg: 'skjoldvik', portrait: 'gunnar', kicker: 'SKJOLDVIK · KORNSPEICHER', title: 'Am Kornspeicher',
      html: `<p>Vor dem steinernen Speicher drängen sich die Leute. Die Tür ist verriegelt. Davor steht <strong>Gunnar</strong>, der Speicherwart, in einem Pelz, der besser ist als jeder andere im Dorf. Den Schlüsselbund trägt er am Gürtel, als wäre er festgewachsen.</p>
        ${Q('Gunnar', 'Ich denke an die Familien, Kari. Irgendwer muss an morgen denken, während alle anderen an heute denken. Der Speicher bleibt zu. Für den Notfall.')}
        <p>Daneben streiten zwei Alte, <strong>Ivar und Inga</strong>, ob man Hering mit grobem oder feinem Salz einlegt, seit vermutlich fünfzig Jahren. Auf dem ersten Schlitten sitzt <strong>Dagny</strong> und erklärt ihrem Pferd, warum sie heute schlechte Laune hat. Ein Junge mit Birkenrinde unter dem Arm sieht dich an, als hätte er eine Frage.</p>`,
      choices: [
        ask('„Was ist für dich ein Notfall, Gunnar?“', 'q_g1', 0, () => setNote('speicher', 'Gunnar lächelt, wie man ein Kind anlächelt. „Wenn es so weit ist, wirst du es merken. Und dann wirst du froh sein, dass einer von uns vorgesorgt hat.“<!--mehr-->Hinter ihm flüstert Leif, Torvalds Speerlehrling, etwas, und beide lachen leise. Leif wollte Torvalds Speer immer selbst tragen. Er hat nie verstanden, warum ein Junge mit einem Ofen in der Brust ihn bekommen soll.')),
        ask('Mit Dagny reden', 'q_g2', 0, () => setNote('speicher', 'Dagny spuckt aus. „Grauhuf hier ist das einzige Wesen in Skjoldvik mit Verstand. Er frisst, er schläft, er tritt Gunnar, wenn der zu nah kommt.“ Sie klopft dem Pferd den Hals. „Wenn wir je hier wegmüssen, fahre ich vorne. Hinten sieht man nur Ärsche.“')),
        ask('Den Jungen fragen, was er sammelt', 'q_g3', 0, () => setNote('speicher', 'Das ist <strong>Nils</strong>, neun Jahre, Jons Enkel. Auf seiner Birkenrinde stehen Namen. „Von allen, die gestorben sind, seit ich lesen kann. Großvater sagt, wer aufgeschrieben ist, friert nicht ganz.“<!--mehr-->Er sieht dich ernst an. „Wie schreibt man deinen Namen? Nur so. Für später.“ Dann, leiser: „Kari, wie riecht eigentlich Grün? Großvater sagt, draußen war früher alles grün. Ich kenne nur das Moos an der Mulde.“')),
        ask('Nach dem Apfel in Gunnars Tasche fragen', 'q_g4', 0, () => { G.flags.apfel = true; setNote('speicher', 'Gunnar legt die Hand auf die Tasche, als hätte er Angst, sie könnte weglaufen. „Der letzte Apfel aus Skjoldvik. Vom Baum hinter dem Tempel, bevor er erfroren ist. Für den Notfall.“<!--mehr-->Er ist schrumpelig und braun und riecht trotzdem nach etwas, das du nicht kennst. Die Kinder bleiben stehen, wenn er ihn herausnimmt. Er nimmt ihn oft heraus.'); }),
        back(null, 'skjoldvik_hub')
      ] };
  },

  skjoldvik_nordmauer: () => {
    G.visited.nordmauer_hub = true;
    const ch = [ask('„Wie steht es an den Pässen?“', 'q_a1', 0, () => setNote('astrid', '„Vierzig Winter halte ich hier Wache. Immer gegen Schneestürme, nie gegen Menschen. Die gesprengten Pässe halten jedes Heer auf. Aber kein Berg hält einen Verräter auf – oder einen Mann, der verzweifelt genug ist.“'))];
    if (G.knowledge.kaeltesucht_heilstube) ch.push({ text: '„Jon sagt, du trägst schwer an dem Schweigen.“', meta: 'Kreuz-Wissen: Heilstube', echo: true, done: G.visited.astrid_brache,
      action: () => { G.visited.astrid_brache = true; addKnowledge('gesetz_der_brache'); addChronik('Nordmauer: Astrid beichtet ihre Reue über das Gesetz der Brache.');
        if (!G.relics.includes('schildbuckel')) G.relics.push('schildbuckel');
        setNote('astrid', 'Astrid senkt lange den Blick. „Vierzig Jahre hieß es: <em>Wartet, bis die anderen Völker im Schnee vergehen, dann gehört der neue Baum allein den Vanen.</em> Ich stand auf dieser Mauer, als die äußeren Sippen um Einlass baten.“„Ich habe die Fackeln unten am Fels ausgehen sehen.“ Sie löst den alten Buckel von ihrem Schild und drückt ihn dir in die Hand. „Damit du nicht vergisst, auf welcher Seite du stehen willst.“ ' + EFF('Relikt: Astrids Schildbuckel')); } });
    ch.push(ask('„Was siehst du da draußen?“', 'q_a2', 0, () => setNote('astrid', 'Sie deutet auf den Grat, wo der Nebel wie eine weiße Wand steht. „Früher stand er drei Tagesmärsche entfernt. Jetzt ist er näher. Jeden Winter ein Stück. Der Rat sagt, das sei Einbildung.“ Sie lacht nicht. „Der Rat steht nie auf der Mauer.“')));
    ch.push(back(null, 'skjoldvik_hub'));
    return { bg: 'nordmauer', portrait: 'astrid', kicker: 'SKJOLDVIK · NORDMAUER', title: 'Schildmutter Astrid',
      html: `<p>Auf dem vereisten Wehrgang pfeift ein schneidender Wind. <strong>Astrid</strong>, graues Haar unter dem Eisenhelm, stützt beide Hände auf den runden Eschenschild und starrt hinüber zum kahlen Grat. Hier oben ist es still; die Dämmerung ist noch weit.</p>
        ${Q('Astrid', 'Kein Vogel über dem Pass seit drei Tagen, Junge. Entweder friert der Himmel selbst ein – oder draußen bewegt sich etwas, das selbst die Raben scheuen.')}`,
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
    bg: 'raid', portrait: 'hrimnir', kicker: 'TAG 1 · ABEND', title: 'Feuer im weißen Nebel',
    html: `<p>Kaum sinkt die Sonne, heulen die Hörner von der Nordmauer. Schlitten jagen den Hang herab, gezogen von rußschwarzen Hunden: <strong>Krieger aus Niflheim</strong>, dem kalten Bergbauvolk im Norden. Sie wollen den Keim – für ihre frierenden Kinder.</p>
      <p>Vorne reitet ihr Anführer <strong>Hrimnir</strong>, ein Bär von einem Mann. Sie kennen den geheimen Schmugglerpass. Jemand hat Skjoldvik verraten.</p>
      ${Q('Torvald', 'Lauf, Kari! Der Keim darf nicht in ihre Asche-Kessel fallen! Astrid – bring ihn und die Leute über den Südhang!')}`,
    choices: [{ text: 'Mit Astrid den Fluchtweg freikämpfen', red: true,
      action: () => startFight({ title: 'Durchbruch am Südtor', enemies: ['pluenderer', 'fackel'],
        onWin: () => { G.caravanActive = true; if (G.hp < maxHpEff()) { G.hp = maxHpEff(); toast('Jon verbindet dich am Südhang: LP voll'); } go('skjoldvik_ylva'); } }) }]
  }),

  skjoldvik_ylva: () => ({
    bg: 'raid', portrait: 'ylva', kicker: 'TAG 1 · SÜDHANG', title: 'Die Bannerträgerin',
    html: `<p>Der Südhang ist frei, die Familien strömen hinauf. Nur der letzte Schlitten steckt im Schnee fest: Jon und die Kinder aus der Heilstube. Oben auf dem Felsgrat steht <strong>Ylva</strong>. Sie hat eine Armbrust angelegt, auf das Zugpferd.</p>
      <p>Für einen Herzschlag sieht sie dich an. Dann das Leuchten in deiner Brust. Dann die Kinder.</p>`,
    choices: [
      { text: 'Dich zwischen Schlitten und Bolzen stellen', meta: '−8 LP · der Schlitten kommt durch', echo: true, action: () => {
        G.hp = Math.max(1, G.hp - 8); G.flags.ylva = 'verschont';
        addChronik('Südhang: Ylva senkt die Armbrust, als Kari sich vor den letzten Schlitten stellt. Niemand weiß, warum.');
        G.note = {}; go('skjoldvik_flucht'); } },
      { text: 'Den Schlitten aufgeben und laufen', meta: '−8 Überlebende', echo: true, action: () => {
        G.flags.ylva = 'geschossen'; loseSurvivors(8, 'Der letzte Schlitten bleibt am Südhang zurück');
        go('skjoldvik_flucht'); } }
    ]
  }),

  skjoldvik_flucht: () => ({
    bg: 'raid', portrait: 'astrid', kicker: 'FLUCHT AUS DER ASCHE', title: 'Torvalds Opfer & die Lawine',
    html: `${G.flags.ylva === 'verschont' ? '<p>Der Bolzen kommt nicht. Ylva senkt die Armbrust, langsam, als täte sie es gegen ihren eigenen Willen, und ruft etwas, das der Wind verschluckt. Der Schlitten rollt an dir vorbei.</p>' : '<p>Der Bolzen trifft das Pferd. Hinter dir schreit Jon Namen, die du nicht verstehst. Du läufst.</p>'}
      <p>Astrid sprengt die morschen Stützbalken über dem Südhang. Eine Wand aus Schnee und Basalt begräbt Hrimnirs Verfolger für kostbare Stunden. Dahinter siehst du ein letztes Mal Torvalds grauen Mantel im Fackelschein. Er dreht sich nicht um.</p>
      <p>Ganz vorne treibt Dagny den ersten Schlitten an und flucht so kunstvoll, dass selbst die Kinder kurz aufhören zu weinen. Gunnar sitzt auf dem zweiten Schlitten. Die Säcke unter seiner Plane sind die einzigen, die nicht leer aussehen.</p>
      <p>Hinter dir sammeln sich <strong>${G.survivors} Überlebende</strong> mit Handkarren und hastig gerafften Säcken – Vorräte für <strong>${G.supplies} Tage</strong>. Vor dir liegt der Weg nach Osten: zum Spiegel-See und weiter, tausend Kilometer Eis, bis zum Wurzelstumpf.</p>
      <p>${EFF('Ab jetzt zählen Vorräte, Kranke und Moral – oben in der Leiste')}</p>`,
    choices: [{ text: 'Nach Norden, entlang der Fjorde', meta: 'Wegwahl auf der Karte', red: true, action: () => { addChronik('Tag 1: Hrimnirs Stoßtrupp überfällt Skjoldvik. Torvald fällt am Tor; eine Lawine deckt die Flucht.'); startRoute(0); } }]
  }),

  // ==================== ETAPPE 1 ====================
  marsch1: () => legScene(0, {
    title: 'Torvalds Speer', portrait: 'eyvind',
    html: `<p>In der zweiten Nacht bringt dir Nils Torvalds Eschenspeer. Er hat ihn am Südtor aus dem Schnee gezogen, bevor die Lawine kam. Die Leute sehen dich an. Niemand hat Torvald verabschiedet. Niemand hat überhaupt jemanden verabschiedet.</p>
      <p>Dann räuspert sich Gunnar. Er steht nicht auf, er bleibt am wärmsten Platz sitzen.</p>
      ${Q('Gunnar', 'Bei allem Respekt vor dem Jungen: Nach Ältestenrecht führt der Älteste im Rat. Das wäre ich. Ich sage nur, was alle denken. Irgendjemand muss es ja sagen.')}
      ${Q('Astrid', 'Ältestenrecht gilt hinter Mauern, Gunnar. Wir haben keine mehr. Der Keim geht dorthin, wo Kari hingeht. Also gehen wir auch dorthin.')}
      <p>Leif nickt zu Gunnars Worten, sieht aber zu Boden, als Astrid spricht. Die Sache ist nicht vorbei. Sie ist nur vertagt.</p>`,
    choices: [
      { text: 'Totenwache am Feuer halten', meta: 'Moral +12 · 1 Tag Vorräte · Relikt „Torvalds Speer“ · Karte „Das Saat-Lied“', echo: true, action: () => {
        G.supplies = Math.max(0, G.supplies - 1); changeMorale(12); G.relics.push('torvalds_speer'); G.flags.totenwache = true; gainCard('saatlied', false, { where: 'Totenwache für Torvald' });
        addChronik('Etappe 1: Totenwache für Torvald. Jeder nennt einen Namen. Kari trägt jetzt seinen Speer.');
        G.leg.banterAt = 1; G.leg.banterHTML = `<div class="banter"><div class="kicker">DAS SAAT-LIED</div><p><em>Leg das Korn in kalte Erde,<br>leg den Namen in den Stein.<br>Was wir säen, wird nicht unser,<br>doch es wird nicht einsam sein.</em></p><p>Nils schreibt jeden Namen mit, der genannt wird. Bei Torvald fragt er, wie man ihn buchstabiert. Jon sagt es ihm, Buchstabe für Buchstabe.</p></div>`;
        legDone(); } },
      { text: 'Weiterziehen – die Toten können warten', meta: 'Moral −4', action: () => { changeMorale(-4); G.flags.totenwache = false; legDone(); } }
    ]
  }),

  // ==================== HRAFNVIK ====================
  hrafnvik_hub: () => ({
    bg: 'hrafnvik', portrait: 'soren', kicker: `HRAFNVIK · TAG ${G.day}`, title: 'Hrafnvik — Nervöse Blicke am Fjord',
    pins: daylightPins('hrafnvik', [
      { x: 60, y: 45, label: G.flags.rest_h ? 'Bootshaus ✓' : 'Bootshaus · Rasten', done: G.flags.rest_h, action: () => { if (G.flags.rest_h) return toast('Ihr habt hier schon gerastet.'); openRest({ heal: 20, upgrade: false, onDone: () => { G.flags.rest_h = true; changeMorale(5); renderScene(); } }); } },
      { x: 54, y: 68, label: 'Steg · Händler Soren', done: !!G.flags.soren, action: () => go('hrafnvik_soren') },
      { x: 80, y: 55, label: 'Nebelsteg · Der Fremde', done: G.visited.loki, action: () => go('hrafnvik_loki') },
      { x: 32, y: 46, label: 'Zelt der Tauschhändlerin', done: false, action: () => G.flags.soren === 'angeklagt' ? toast('Die Sippen verweigern dir jeden Handel.') : openShop() },
      { x: 82, y: 85, label: G.flags.trade_h ? 'Trockengestelle ✓' : 'Trockengestelle · Vorräte', done: G.flags.trade_h, action: () => {
        if (G.flags.soren === 'angeklagt') return toast('Die Sippen verweigern dir jeden Handel.');
        if (G.flags.trade_h) return toast('Hier gibt es nichts mehr zu tauschen.');
        G.flags.trade_h = true; G.supplies += 8; G.lastQ = 'Gerste und Werkzeug gegen Trockenfisch'; setNote('hrafn', 'Trockenfisch und Robbenfett wechseln den Besitzer, Gerste und Nägel aus Skjoldvik gehen in die andere Richtung. ' + EFF('+8 Tage Vorräte')); } }
    ]),
    html: `<p>Nach fünf Nächten im Schnee erreicht die Karawane die schiefen Bootshäuser von <strong>Hrafnvik</strong>. Hier leben die Sippen, die Skjoldvik vor vierzehn Jahren ausgesperrt hat. Sie blicken euch entgegen, als sähen sie Gespenster – und manche von euch senken den Blick.</p>
      <p>Am Steg hockt der Händler <strong>Soren</strong> zwischen vernagelten Kisten. Im Schatten der Trockengestelle lacht ein hagerer Fremder mit ungleichen Augen leise in seinen Mantel.</p>${daylightLine('hrafnvik')}`,
    choices: [{ text: 'Weiter zur Kluft-Brücke', meta: 'Wegwahl auf der Karte', red: true, action: () => departOrWarn(1, () => startRoute(1), 'rest_h') }]
  }),

  hrafnvik_soren: () => {
    const ch = [
      ask('Ihn auf den Kohlenstaub ansprechen', 'q_s1', 0, () => { addKnowledge('soren_kohle'); setNote('soren', 'Sorens Stimme überschlägt sich. „Treibholz-Ruß! Weiter nichts!“ Doch als er eine Kiste zuschiebt, blitzt eine geprägte <strong>Niflheim-Kohlemarke</strong> auf. <em>Er hat Skjoldvik verkauft.</em>'); }),
      ask('„Wie steht es um den Pass zur Kluft?“', 'q_s2', 0, () => setNote('soren', '„Vor zwei Tagen ist ein Felssturz an der Kluft-Brücke niedergegangen. Haltet nicht an – egal, was unter dem Geröll stöhnt.“')),
      ask('„Was ist dir vor vierzehn Jahren passiert?“', 'q_s3', 0, () => setNote('soren', 'Er sieht dich lange an. „Ich habe gefragt, ob wir den Keim nicht teilen könnten. Ein Winter für Skjoldvik, einer für die Küste. Am nächsten Morgen brannte mein Boot, und der Rat sprengte den Pass.“ Seine Hände zittern. „Dein Torvald hat die Fackel gehalten.“'))
    ];
    if (G.knowledge.soren_kohle && !G.flags.soren) {
      ch.push({ text: 'Ihn unter vier Augen zur Rede stellen', meta: 'Er verrät Hrimnirs Späher-Route', echo: true, action: () => {
        G.flags.soren = 'gestaendnis'; addChronik('Hrafnvik: Soren gesteht den Verrat und verrät die Route von Hrimnirs Spähern.');
        setNote('soren', 'Soren bricht zusammen. „Sie haben mir die Rückkehr versprochen … und Kohle für den Winter. Meine Tochter hustet seit Monaten.“ Er zeichnet dir die Route der Späher in den Schnee. ' + EFF('Hinterhalt an der Kluft möglich')); } });
      ch.push({ text: 'Ihn vor den Sippen anklagen', meta: 'Moral +10 · kein Handel in Hrafnvik', echo: true, action: () => {
        G.flags.soren = 'angeklagt'; changeMorale(10); addChronik('Hrafnvik: Kari klagt Soren öffentlich an. Die Sippen schließen ihre Speicher.');
        setNote('soren', 'Die Karawane jubelt, als Soren in Ketten gelegt wird. Die Sippen von Hrafnvik aber schließen ihre Speicher. „Ihr habt uns vierzehn Jahre ausgesperrt“, sagt ihre Älteste, „und jetzt richtet ihr unsere Leute?“ ' + EFF('Moral +10') + EFF('Kein Handel')); } });
    }
    if (G.knowledge.soren_kohle && !G.flags.gunnar_saecke) ch.push({ text: 'Die Kornsäcke hinter Sorens Kisten ansehen', meta: 'Sie tragen das Zeichen von Skjoldvik', echo: true, action: () => { G.flags.gunnar_saecke = 'gefunden'; renderScene(); } });
    if (G.flags.gunnar_saecke === 'gefunden') {
      ch.push({ text: 'Gunnar vor allen bloßstellen', meta: 'Moral +4 · Gunnar wird gefährlicher', echo: true, action: () => { G.flags.gunnar_saecke = 'blossgestellt'; changeMorale(4); addChronik('Hrafnvik: Kari stellt Gunnar bloß. Er hatte Korn der Karawane gegen Robbenfett für seinen eigenen Schlitten getauscht.');
        setNote('soren', 'Gunnar wird erst rot, dann weiß. „Für die Familien! Ich habe für die Familien vorgesorgt!“ Niemand glaubt ihm. Aber einige merken sich, wer ihn bloßgestellt hat, und nicht alle sind dir dankbar. ' + EFF('Moral +4')); } });
      ch.push({ text: 'Schweigen und Gunnar unter vier Augen sprechen', meta: '+3 Tage Vorräte · Gunnar schuldet dir etwas', echo: true, action: () => { G.flags.gunnar_saecke = 'schuldet'; G.supplies += 3;
        setNote('soren', 'Gunnar gibt die Säcke zurück, ohne ein Wort. Dann, sehr leise: „Das vergesse ich dir nicht, Junge.“ Du weißt nicht, ob das Dank ist. ' + EFF('+3 Tage Vorräte')); } });
    }
    ch.push({ text: 'Noch etwas anderes …', action: () => { if (G.knowledge.soren_kohle && !G.flags.soren) G.flags.soren = 'gelassen'; G.note = {}; go('hrafnvik_hub'); } });
    return { bg: 'hrafnvik', portrait: 'soren', kicker: 'HRAFNVIK · BOOTSSCHUPPEN', title: 'Händler Soren',
      html: `<p>Soren reibt sich unentwegt die Hände. Zwischen seinen Fellen klebt schwarzer, öliger Kohlenstaub – genau der, der in den Asche-Hallen Niflheims brennt. Hinter ihm, in einem Verschlag, hustet ein Kind.</p>
        ${Q('Soren', 'Skjoldvik gefallen? Bei den toten Göttern … ich habe seit Wochen keinen Schlitten gesehen! Nimm deinen Fisch und zieh weiter!')}`,
      choices: ch };
  },

  hrafnvik_loki: () => ({
    bg: 'hrafnvik', portrait: 'loki', kicker: 'HRAFNVIK · NEBELSTEG', title: 'Loki — Das Seidr-Schlupfloch',
    html: `<p>Der Fremde hat Narben wie alte Fesseln an den Mundwinkeln. Kein strahlender Gott aus den Liedern – ein <strong>gebrochener, machtloser Jotunn</strong>, der Ragnarök versehrt überlebt hat. Die Asen nahmen ihn einst auf, benutzten ihn und banden ihn, als er unbequem wurde.</p>
      ${Q('Loki', 'Keine Angst, kleiner Ofen. Ich habe das Ende der Welt gesehen. Es sollte Feuer werden, Wölfe, eine Schlange im Meer. Stattdessen: Frost. Und drei Frauen mit Brising vor den Augen, die zählen. Weißt du, wie demütigend das ist, für einen, der das Ende der Götter angezettelt hat?')}
      ${Q('Loki', 'Ein Schicksal hast du übrigens auch. Die Nornen haben es in einen Brisingstab geritzt und zu den anderen gelegt. Ich habe nachgesehen. Es ist sehr kurz.<!--mehr-->Aber jedes Gesetz, das Götter schreiben, hat ein Schlupfloch, weil sie es selbst noch brechen wollten. Willst du Messer, die keine Kraft kosten? Der Preis kommt später. Er kommt immer später. Das ist das Einzige auf der Welt, das noch pünktlich ist.')}`,
    choices: [
      { text: 'Annehmen', meta: 'Loki-Karten werden angeboten · er wird einen Preis fordern', echo: true, action: () => {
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
      html: `<p>Am vierten Tag findet Astrid Kufenspuren, frisch und tief, und Pfotenabdrücke, größer als die eines Wolfs. Hrimnirs Späher haben die Lawine umgangen.</p>${Q('Astrid', 'Sie warten auf uns. Die Frage ist nur, wo.')}`, choices: ch });
  },

  kluft_arrival: () => ({
    bg: 'kluft', portrait: 'bror', kicker: `KLUFT-BRÜCKE · TAG ${G.day}`, title: 'Stöhnen unter dem Basalt',
    html: `<p>Die alte Basalt- und Seilbrücke schwankt über einer Eisschlucht, so tief, dass man den Grund nicht sieht. Am jenseitigen Pfeiler ist ein halber Hang abgerutscht. Unter tonnenschwerem Schotter bewegt sich eine blaugraue Schulter: ein <strong>junger Jotunn</strong>.</p>
      ${Q('Astrid', 'Wenn wir im offenen Sturm anhalten, kostet uns die Kälte Menschen in den hinteren Schlitten. Aber ein Steinbrecher wiegt zwanzig Speere auf.')}
      <p><em>„Mein Name ist Bror … sie haben mich fortgeschickt, weil ich ein erfrierendes Menschenkind gewärmt habe. Die Alten sagen, man darf das Ende nicht aufhalten. Nicht einmal für ein Kind.“</em></p>`,
    choices: [
      { text: 'Bror freigraben', meta: `−${half(8)} Überlebende · Gefährte Bror · Jotunn-Karten`, red: true, echo: true, action: () => {
        loseSurvivors(half(8), 'Bror wird an der Kluft freigegraben, der Sturm fordert seinen Preis'); G.flags.saved_bror = true;
        G.companions.push('bror'); G.factions.push('jotunn'); gainCard('basaltwache', false, { where: 'Kluft-Brücke, Bror' }); go('kluft_ambush'); } }, // [Story] Autoren prüfen: Fundort in der Chronik
      { text: 'Weitertreiben', meta: 'Keine Verluste · kein Bror', echo: true, action: () => { G.flags.saved_bror = false; addChronik('Kluft-Brücke: Der verschüttete Jotunn bleibt zurück.'); go('kluft_ambush'); } }
    ]
  }),

  kluft_ragna: () => {
    if (!G.flags.ragna_tot) { G.flags.ragna_tot = true; addChronik(`Tag ${G.day} · Kluft-Brücke: Dagny fiel. Grauhuf blieb.`); if (typeof gainCard === 'function') gainCard('grauhuf', false, { where: 'Kluft-Brücke, Dagnys Tod' }); }
    return { bg: 'kluft', portrait: 'ragna', kicker: 'KLUFT-BRÜCKE · NACH DEM GEFECHT', title: 'Grauhuf',
      html: `<p>Erst als es still wird, merkt ihr es. Dagny sitzt noch auf dem Bock des ersten Schlittens, die Zügel in der Hand. Ein Bolzen steckt in ihrem Hals. Sie muss mitten im Fluch gestorben sein; ihr Mund ist noch offen.</p>
        <p>Grauhuf steht ganz still und wartet auf das nächste Wort.</p><p>${EFF('Neue Karte: Grauhuf')}</p>
        ${Q('Astrid', 'Sie hat gesagt, das Pferd kriegt ihren Mantel. Es friert schneller als sie.')}`,
      choices: [
        { text: 'Grauhuf ihren Mantel überlegen', meta: 'Moral +3', red: true, action: () => { changeMorale(3); G.flags.grauhuf = true; go('kluft_hub'); } },
        { text: 'Weiter. Es ist keine Zeit.', action: () => go('kluft_hub') }
      ] };
  },

  kluft_ambush: () => {
    const falle = G.flags.kluft === 'falle', direkt = G.flags.kluft === 'direkt';
    return { bg: 'kluft', portrait: falle ? 'kaelen' : 'astrid', kicker: 'KLUFT-BRÜCKE · HINTERHALT', title: falle ? 'Die Falle schnappt zu' : 'Bolzen aus dem Schneetreiben',
      html: falle ? `<p>Dank Sorens Route liegt ihr zuerst im Fels. Der Hundemeister läuft mit seinen Kesselhunden geradewegs in eine Steinlawine. Nur der Schütze bleibt.</p>`
        : `<p>${G.flags.saved_bror ? 'Kaum stemmt sich Bror aus dem Geröll – und staunt mit kindlicher Neugier über den kleinen Kesselwärmer an deinem Gürtel –, ' : 'Kaum rollt der letzte Schlitten von den Planken, '}pfeifen Bolzen aus den Felsen. ${direkt ? 'Die Späher sind ausgeruht und vorbereitet.' : ''}</p>`,
      choices: [{ text: 'Kämpfen', red: true, action: () => startFight({ title: 'Gefecht an der Kluft-Brücke',
        enemies: falle ? ['schuetze'] : ['schuetze', 'hundemeister'], hpBonus: direkt ? 1.1 : 1,
        onWin: () => go('kluft_ragna') }) }] };
  }
};

// Akt I – Flucht aus der Asche (Version 1.1), Teil 1: Prolog, Skjoldvik, Hrafnvik, Kluft-Brücke
// Texte aus Kanon v8.0, erweitert. Jede Szene ist eine Funktion, die bei jeder Anzeige neu gebaut wird.
// pins = antippbare Orte im Bild (x/y in Prozent). echo = Entscheidung wirkt später nach.

const Q = (who, text) => `<div class="quote"><span class="who">${who}</span>„${text}“</div>`;
const EFF = t => `<span class="effect">${t}</span>`;
// Nachfragen: Die Antwort erscheint oben in der Szene, mit der gestellten Frage darüber.
const note = () => '';
const setNote = (key, html) => { G.note[key] = html; G.answer = { scene: G.scene, q: G.lastQ || '', html }; renderScene(); };
const back = (text, scene) => ({ text: text || 'Noch etwas anderes …', action: () => { G.note = {}; G.answer = null; go(scene); } });
const ask = (text, key, done, fn) => ({ text, done: !!G.visited[key], action: () => { G.visited[key] = true; fn(); } });

const SCENES = {
  // ==================== SKJOLDVIK (TAG 1) ====================
  skjoldvik_hub: () => ({
    bg: 'skjoldvik', portrait: 'keim', kicker: 'AKT I · SKJOLDVIK · TAG 1', title: 'Skjoldvik — Das letzte warme Tal',
    pins: [
      { x: 17, y: 38, label: 'Einschlag-Mulde', done: G.visited.mulde, action: () => go('skjoldvik_mulde') },
      { x: 38, y: 50, label: 'Heilstube · Halfdan', done: G.visited.heilstube_hub, action: () => go('skjoldvik_heilstube') },
      { x: 65, y: 50, label: G.visited.torvald_train ? 'Tempelplatz · Torvald ✓' : 'Tempelplatz · Torvald', done: G.visited.torvald_hub, action: () => go('skjoldvik_torvald') },
      { x: 86, y: 40, label: 'Nordmauer · Astrid', done: G.visited.nordmauer_hub, new: G.knowledge.kaeltesucht_heilstube && !G.visited.astrid_brache, action: () => go('skjoldvik_nordmauer') }
    ],
    html: `<p>Rauch steigt aus den Torfdächern, auf den Terrassen dampft der Boden. Kinder jagen sich am Bootssteg, und am Hang hängt der Fischgeruch der Trockengestelle. Es ist ein Ort, an dem man vergessen kann, dass draußen die Welt stirbt. Tippe die Orte im Bild an.</p>`,
    choices: [{ text: 'Auf den Abend warten', meta: 'Leitet die Dämmerung ein – sieh dich vorher um', red: true, action: () => {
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
        ask('An deine Mutter denken', 'q_mulde2', 0, () => { changeMorale(2); setNote('mulde', 'Du kennst sie nur aus Geschichten. Torvald sagt, sie habe gelacht, wenn sie wütend war, und geschwiegen, wenn sie Angst hatte. In den letzten Monaten vor deiner Geburt habe sie sehr viel geschwiegen. Der Keim zehrte an ihr – so wie er eines Tages an dir zehren wird.'); }),
        back(null, 'skjoldvik_hub')
      ] };
  },

  skjoldvik_torvald: () => {
    G.visited.torvald_hub = true;
    return { bg: 'skjoldvik', portrait: 'torvald', kicker: 'SKJOLDVIK · TEMPELPLATZ', title: 'Torvald am Eschenpfahl',
      html: `<p>Torvald lehnt an einem geschwärzten Eschenpfahl, zwei stumpfe Übungsspeere im Schnee neben sich. Er ist alt geworden; die Narbe über seinem Auge ist weiß, und er hinkt, wenn er glaubt, dass niemand hinsieht. Sein Blick ruht kurz auf dem Bernstein-Schimmer unter deinem Hemd.</p>
        ${Q('Torvald', 'Du bist neunzehn, Kaelen. Wenn die äußeren Pässe irgendwann brechen, hilft dir kein Gebet an tote Asen. Nur ruhige Hände – und ein Schwur, den du auch bezahlen kannst.')}`,
      choices: [
        ask('„Was ist der Urð-Funke wirklich?“', 'q_t1', 0, () => { addKnowledge('waerme_akkumulation'); setNote('torvald', '„Ein Ofen, der nie ausgeht. Auf freiem Schnee schützt er in einer Nacht nur fünfzehn, zwanzig Schritt. Weitest du die Wärme für alle, zehrt sie an dir – so wie sie an deiner Mutter gezehrt hat. Erst vierzig Jahre am selben Hang machten Skjoldvik grün. Vergiss das nie, wenn du je marschieren musst.“'); }),
        ask('„Warum wurden die Küsten-Sippen verbannt?“', 'q_t2', 0, () => setNote('torvald', 'Torvalds Kiefer spannt sich. „Vor vierzehn Jahren wollten sie den Keim hinaustragen, bevor der Baum bereit war. Der Rat zog eine Grenze. Mehr gibt es heute nicht zu bereden.“ <em>Er weicht deinem Blick aus, zum ersten Mal, seit du denken kannst.</em>')),
        ask('„Hast du je einen Asen gesehen?“', 'q_t3', 0, () => setNote('torvald', 'Er lacht kurz und ohne Freude. „Einen? Ich war ein Junge, als sie zum Wurzelkrieg aufriefen. Sie kamen in Gold und sprachen von Ordnung. Sie nahmen unsere besten Söhne als Geiseln mit nach Asgard und nannten es Frieden. Keiner kam zurück.“ Er spuckt in den Schnee. „Bete nie zu jemandem, der dir zuerst etwas genommen hat.“')),
        { text: G.visited.torvald_train ? 'Übungskampf wiederholen' : 'Übungskampf gegen Torvald', meta: 'Lernt Ziehen, Schuld, Hitze und Block', red: !G.visited.torvald_train,
          action: () => startFight({ title: 'Übungskampf am Tempelplatz', enemies: ['torvald'], isTraining: true, rewards: 'none',
            onWin: () => { G.visited.torvald_train = true; G.hp = maxHpEff(); addChronik('Übungskampf gegen Torvald bestanden.');
              go('skjoldvik_torvald'); setNote('torvald', 'Torvald klopft dir den Schnee von der Schulter. „Gut. Merk dir: Ein Schwur schlägt heute hart zu und holt sich morgen seinen Preis. Und der Funke wärmt – bis er dich verbrennt.“'); },
            onLose: () => { G.hp = maxHpEff(); go('skjoldvik_torvald'); setNote('torvald', 'Torvald reicht dir die Hand. „Genug für heute. Atme durch und versuch es noch einmal.“'); } }) },
        back(null, 'skjoldvik_hub')
      ] };
  },

  skjoldvik_heilstube: () => {
    G.visited.heilstube_hub = true;
    return { bg: 'skjoldvik', portrait: 'halfdan', kicker: 'SKJOLDVIK · HEILSTUBE', title: 'Halfdan in der Heilstube',
      html: `<p>In der niedrigen Balkenhütte riecht es nach Fichtennadeln und heißem Tang-Sud. Vier Strohlager, drei davon belegt. Der alte <strong>Halfdan</strong> reibt einem jungen Späher die bläulich verfärbten Finger mit Tran ein – das erste Zeichen der <em>Kälte-Sucht</em>. Der Junge war nur zwei Tage hinter der Nordmauer.</p>
        ${Q('Halfdan', 'Die Finger werden taub, Kaelen. Dann vergisst man das Gesicht der Mutter, dann den eigenen Namen. Selbst dein Funke heilt nicht, was einmal zu Eis wurde – er hält es nur auf.')}`,
      choices: [
        ask('„Wie verläuft die Kälte-Sucht?“', 'q_h1', 0, () => { addKnowledge('kaeltesucht_heilstube'); setNote('halfdan', '„Wer am Rand der Wärme schläft, erkrankt zuerst. Erst die Finger, dann die Erinnerung. Die Nornen messen die Kälte mit Messing-Nadeln, heißt es. Aber frag <strong>Astrid auf der Nordmauer</strong>, warum wir seit vierzig Jahren niemandem draußen geholfen haben. Sie trägt schwerer an dem Schweigen als der Rat.“'); }),
        ask('„Kennst du Händler aus Hrafnvik?“', 'q_h2', 0, () => setNote('halfdan', '„Soren? Der hat vor vierzehn Jahren beim Streit um die Brache Haus und Boot verloren. Ein Mann mit so langem Groll verkauft irgendwann selbst Rauch, wenn ihm jemand Kohle dafür bietet.“')),
        ask('„Was weißt du über die Zwerge?“', 'q_h3', 0, () => setNote('halfdan', 'Halfdan hält inne. „Mein Großvater hat noch mit ihnen gehandelt. Fisch gegen Nägel, die nie rosteten. Er sagte, unter dem Hochland gebe es Städte, größer als zwanzig Skjoldviks, mit Brücken über Abgründe aus Feuer. Dann kam der Große Dämpfer, und es kamen keine Nägel mehr.“ Er zuckt mit den Schultern. „Vielleicht hat er übertrieben. Großväter übertreiben.“')),
        back(null, 'skjoldvik_hub')
      ] };
  },

  skjoldvik_nordmauer: () => {
    G.visited.nordmauer_hub = true;
    const ch = [ask('„Wie steht es an den Pässen?“', 'q_a1', 0, () => setNote('astrid', '„Zweiundzwanzig Winter halte ich hier Wache. Immer gegen Schneestürme, nie gegen Menschen. Die gesprengten Pässe halten jedes Heer auf. Aber kein Berg hält einen Verräter auf – oder einen Mann, der verzweifelt genug ist.“'))];
    if (G.knowledge.kaeltesucht_heilstube) ch.push({ text: '„Halfdan sagt, du trägst schwer an dem Schweigen.“', meta: 'Kreuz-Wissen: Heilstube', echo: true, done: G.visited.astrid_brache,
      action: () => { G.visited.astrid_brache = true; addKnowledge('gesetz_der_brache'); addChronik('Nordmauer: Astrid beichtet ihre Reue über das Gesetz der Brache.');
        if (!G.relics.includes('schildbuckel')) G.relics.push('schildbuckel');
        setNote('astrid', 'Astrid senkt lange den Blick. „Vierzig Jahre hieß es: <em>Wartet, bis die anderen Völker im Schnee vergehen, dann gehört der neue Baum allein den Vanen.</em> Ich stand auf dieser Mauer, als die äußeren Sippen um Einlass baten. Ich habe die Fackeln unten am Fels ausgehen sehen.“ Sie löst den alten Buckel von ihrem Schild und drückt ihn dir in die Hand. „Damit du nicht vergisst, auf welcher Seite du stehen willst.“ ' + EFF('Relikt: Astrids Schildbuckel')); } });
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
    bg: 'raid', portrait: 'ylva', kicker: 'TAG 1 · ABEND', title: 'Feuer im weißen Nebel',
    html: `<p>Kaum sinkt die Sonne hinter die Fjordklippen, heulen die Hörner von der Nordmauer. Kein schwerfälliges Heer – ein schneller <strong>40-Mann-Schlitten-Stoßtrupp aus Vígríðr</strong>, gezogen von rußschwarzen Kesselhunden. Vorne Kriegsherr <strong>Hrimnir</strong>, ein Bär von einem Mann mit grauem Bart, und neben ihm seine Bannerträgerin <strong>Ylva</strong>, das rote Tuch Niflheims über der Schulter.</p>
      <p>Sie kennen den alten Schmugglerpass. Sie wissen genau, wo der warme Kessel liegt. Jemand hat Skjoldvik verraten.</p>
      ${Q('Torvald', 'Lauf, Kaelen! Der Keim darf nicht in ihre Asche-Kessel fallen! Astrid – bring ihn und die Leute über den Südhang!')}`,
    choices: [{ text: 'Mit Astrid den Fluchtweg freikämpfen', red: true,
      action: () => startFight({ title: 'Durchbruch am Südtor', enemies: ['pluenderer', 'fackel'],
        onWin: () => { G.caravanActive = true; go('skjoldvik_ylva'); } }) }]
  }),

  skjoldvik_ylva: () => ({
    bg: 'raid', portrait: 'ylva', kicker: 'TAG 1 · SÜDHANG', title: 'Die Bannerträgerin',
    html: `<p>Der Südhang ist frei, die Familien strömen hinauf. Nur der letzte Wagen steckt im Schnee fest: Halfdan und die Kinder aus der Heilstube. Oben auf dem Felsgrat steht <strong>Ylva</strong>. Sie hat eine Armbrust angelegt, auf das Zugpferd.</p>
      <p>Für einen Herzschlag sieht sie dich an. Dann das Leuchten in deiner Brust. Dann die Kinder.</p>`,
    choices: [
      { text: 'Dich zwischen Wagen und Bolzen stellen', meta: '−8 LP · der Wagen kommt durch', echo: true, action: () => {
        G.hp = Math.max(1, G.hp - 8); G.flags.ylva = 'verschont';
        addChronik('Südhang: Ylva senkt die Armbrust, als Kaelen sich vor den letzten Wagen stellt. Niemand weiß, warum.');
        G.note = {}; go('skjoldvik_flucht'); } },
      { text: 'Den Wagen aufgeben und laufen', meta: '−8 Überlebende', echo: true, action: () => {
        G.flags.ylva = 'geschossen'; loseSurvivors(8, 'Der letzte Wagen bleibt am Südhang zurück');
        go('skjoldvik_flucht'); } }
    ]
  }),

  skjoldvik_flucht: () => ({
    bg: 'raid', portrait: 'astrid', kicker: 'FLUCHT AUS DER ASCHE', title: 'Torvalds Opfer & die Lawine',
    html: `${G.flags.ylva === 'verschont' ? '<p>Der Bolzen kommt nicht. Ylva senkt die Armbrust, langsam, als täte sie es gegen ihren eigenen Willen, und ruft etwas, das der Wind verschluckt. Der Wagen rollt an dir vorbei.</p>' : '<p>Der Bolzen trifft das Pferd. Hinter dir schreit Halfdan Namen, die du nicht verstehst. Du läufst.</p>'}
      <p>Astrid sprengt die morschen Stützbalken über dem Südhang. Eine Wand aus Schnee und Basalt begräbt Hrimnirs Verfolger für kostbare Stunden. Dahinter siehst du ein letztes Mal Torvalds grauen Mantel im Fackelschein. Er dreht sich nicht um.</p>
      <p>Hinter dir sammeln sich <strong>${G.survivors} Überlebende</strong> mit Handkarren und hastig gerafften Säcken – Vorräte für <strong>${G.supplies} Tage</strong>. Vor dir liegt der Weg nach Osten: zum Spiegel-See und weiter, tausend Kilometer Eis, bis zum Wurzelstumpf.</p>
      <p>${EFF('Ab jetzt zählen Vorräte, Kranke und Moral – oben in der Leiste')}</p>`,
    choices: [{ text: 'Nach Norden, entlang der Fjorde', meta: 'Wegwahl auf der Karte', red: true, action: () => { addChronik('Tag 1: Hrimnirs Stoßtrupp überfällt Skjoldvik. Torvald fällt am Tor; eine Lawine deckt die Flucht.'); startRoute(0); } }]
  }),

  // ==================== ETAPPE 1 ====================
  marsch1: () => legScene(0, {
    title: 'Torvalds Speer', portrait: 'kaelen',
    html: `<p>In der zweiten Nacht bringt dir ein Junge Torvalds Eschenspeer. Er hat ihn am Südtor aus dem Schnee gezogen, bevor die Lawine kam. Die Leute sehen dich an. Niemand hat Torvald verabschiedet. Niemand hat überhaupt jemanden verabschiedet.</p>`,
    choices: [
      { text: 'Totenwache am Feuer halten', meta: 'Moral +12 · 1 Tag Vorräte · Relikt „Torvalds Speer“', echo: true, action: () => {
        G.supplies = Math.max(0, G.supplies - 1); changeMorale(12); G.relics.push('torvalds_speer'); G.flags.totenwache = true;
        addChronik('Etappe 1: Totenwache für Torvald. Jeder nennt einen Namen. Kaelen trägt jetzt seinen Speer.'); legDone(); } },
      { text: 'Weiterziehen – die Toten können warten', meta: 'Moral −4', action: () => { changeMorale(-4); G.flags.totenwache = false; legDone(); } }
    ]
  }),

  // ==================== HRAFNVIK ====================
  hrafnvik_hub: () => ({
    bg: 'hrafnvik', portrait: 'soren', kicker: `HRAFNVIK · TAG ${G.day}`, title: 'Hrafnvik — Nervöse Blicke am Fjord',
    pins: daylightPins('hrafnvik', [
      { x: 12, y: 40, label: G.flags.rest_h ? 'Bootshaus ✓' : 'Bootshaus · Rasten', done: G.flags.rest_h, action: () => { if (G.flags.rest_h) return toast('Ihr habt hier schon gerastet.'); openRest({ heal: 20, upgrade: false, onDone: () => { G.flags.rest_h = true; changeMorale(5); renderScene(); } }); } },
      { x: 30, y: 52, label: 'Steg · Händler Soren', done: !!G.flags.soren, action: () => go('hrafnvik_soren') },
      { x: 53, y: 44, label: 'Nebelsteg · Der Fremde', done: G.visited.loki, action: () => go('hrafnvik_loki') },
      { x: 70, y: 38, label: 'Zelt der Tauschhändlerin', done: false, action: () => G.flags.soren === 'angeklagt' ? toast('Die Sippen verweigern dir jeden Handel.') : openShop() },
      { x: 88, y: 50, label: G.flags.trade_h ? 'Trockengestelle ✓' : 'Trockengestelle · Vorräte', done: G.flags.trade_h, action: () => {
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
        G.flags.soren = 'angeklagt'; changeMorale(10); addChronik('Hrafnvik: Kaelen klagt Soren öffentlich an. Die Sippen schließen ihre Speicher.');
        setNote('soren', 'Die Karawane jubelt, als Soren in Ketten gelegt wird. Die Sippen von Hrafnvik aber schließen ihre Speicher. „Ihr habt uns vierzehn Jahre ausgesperrt“, sagt ihre Älteste, „und jetzt richtet ihr unsere Leute?“ ' + EFF('Moral +10') + EFF('Kein Handel')); } });
    }
    ch.push({ text: 'Noch etwas anderes …', action: () => { if (G.knowledge.soren_kohle && !G.flags.soren) G.flags.soren = 'gelassen'; G.note = {}; go('hrafnvik_hub'); } });
    return { bg: 'hrafnvik', portrait: 'soren', kicker: 'HRAFNVIK · BOOTSSCHUPPEN', title: 'Händler Soren',
      html: `<p>Soren reibt sich unentwegt die Hände. Zwischen seinen Fellen klebt schwarzer, öliger Kohlenstaub – genau der, der in den Asche-Hallen Niflheims brennt. Hinter ihm, in einem Verschlag, hustet ein Kind.</p>
        ${Q('Soren', 'Skjoldvik gefallen? Bei den toten Göttern … ich habe seit Wochen keinen Schlitten gesehen! Nimm deinen Fisch und zieh weiter!')}`,
      choices: ch };
  },

  hrafnvik_loki: () => ({
    bg: 'hrafnvik', portrait: 'loki', kicker: 'HRAFNVIK · NEBELSTEG', title: 'Loki — Das Seiðr-Schlupfloch',
    html: `<p>Der Fremde hat Narben wie alte Fesseln an den Mundwinkeln. Kein strahlender Gott aus den Liedern – ein <strong>gebrochener, machtloser Jötunn</strong>, der Ragnarök versehrt überlebt hat. Die Asen nahmen ihn einst auf, benutzten ihn und banden ihn, als er unbequem wurde.</p>
      ${Q('Loki', 'Keine Angst, kleiner Ofen. Ich habe gesehen, wie Götter Gesetze schrieben, damit nur sie sie brechen durften. Jedes zerrissene Gesetz hat ein Schlupfloch. Willst du Messer, die keine Kraft kosten? Der Preis kommt später – er kommt immer später.')}`,
    choices: [
      { text: 'Annehmen', meta: 'Loki-Karten werden angeboten · er wird einen Preis fordern', echo: true, action: () => {
        G.visited.loki = true; G.flags.took_loki = true; addKnowledge('loki_pakt'); G.deck.push({ id: 'schlupfloch', up: false });
        if (!G.factions.includes('loki')) G.factions.push('loki');
        addChronik('Hrafnvik: Pakt mit Loki, einem gebrochenen Jötunn.'); go('hrafnvik_hub'); setNote('hrafn', 'Als du dich umdrehst, ist der Steg leer. In deiner Hand liegt ein geschwärzter Runensplitter. ' + EFF('Karte: Seiðr-Schlupfloch')); } },
      { text: 'Ablehnen', meta: '„Ich mache keine Geschäfte mit Schatten.“', action: () => {
        G.visited.loki = true; addKnowledge('loki_pakt'); go('hrafnvik_hub'); setNote('hrafn', 'Loki lächelt schief. „Die Ehrenhaften erfrieren immer zuerst. Aber das weißt du ja schon.“'); } }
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
    html: `<p>Die alte Basalt- und Seilbrücke schwankt über einer Eisschlucht, so tief, dass man den Grund nicht sieht. Am jenseitigen Pfeiler ist ein halber Hang abgerutscht. Unter tonnenschwerem Schotter bewegt sich eine blaugraue Schulter: ein <strong>junger Jötunn</strong>.</p>
      ${Q('Astrid', 'Wenn wir im offenen Sturm anhalten, kostet uns die Kälte Menschen in den hinteren Wagen. Aber ein Steinbrecher wiegt zwanzig Speere auf.')}
      <p><em>„Mein Name ist Bror … sie haben mich fortgeschickt, weil ich ein erfrierendes Menschenkind gewärmt habe. Die Alten sagen, man darf das Ende nicht aufhalten. Nicht einmal für ein Kind.“</em></p>`,
    choices: [
      { text: 'Bror freigraben', meta: `−${half(8)} Überlebende · Gefährte Bror · Jötunn-Karten`, red: true, echo: true, action: () => {
        loseSurvivors(half(8), 'Bror wird an der Kluft freigegraben, der Sturm fordert seinen Preis'); G.flags.saved_bror = true;
        G.companions.push('bror'); G.factions.push('jotunn'); G.deck.push({ id: 'basaltwache', up: false }); go('kluft_ambush'); } },
      { text: 'Weitertreiben', meta: 'Keine Verluste · kein Bror', echo: true, action: () => { G.flags.saved_bror = false; addChronik('Kluft-Brücke: Der verschüttete Jötunn bleibt zurück.'); go('kluft_ambush'); } }
    ]
  }),

  kluft_ambush: () => {
    const falle = G.flags.kluft === 'falle', direkt = G.flags.kluft === 'direkt';
    return { bg: 'kluft', portrait: falle ? 'kaelen' : 'astrid', kicker: 'KLUFT-BRÜCKE · HINTERHALT', title: falle ? 'Die Falle schnappt zu' : 'Bolzen aus dem Schneetreiben',
      html: falle ? `<p>Dank Sorens Route liegt ihr zuerst im Fels. Der Hundemeister läuft mit seinen Kesselhunden geradewegs in eine Steinlawine. Nur der Schütze bleibt.</p>`
        : `<p>${G.flags.saved_bror ? 'Kaum stemmt sich Bror aus dem Geröll – und staunt mit kindlicher Neugier über den kleinen Kesselwärmer an deinem Gürtel –, ' : 'Kaum rollt der letzte Wagen von den Planken, '}pfeifen Bolzen aus den Felsen. ${direkt ? 'Die Späher sind ausgeruht und vorbereitet.' : ''}</p>`,
      choices: [{ text: 'Kämpfen', red: true, action: () => startFight({ title: 'Gefecht an der Kluft-Brücke',
        enemies: falle ? ['schuetze'] : ['schuetze', 'hundemeister'], hpBonus: direkt ? 1.1 : 1,
        onWin: () => go('kluft_hub') }) }] };
  }
};

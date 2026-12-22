// Zwischenspiele: kurze Szenen aus Ylvas (und Verdandis) Sicht zwischen den Stationen.
// Kari weiß davon nichts – der Spieler schon. Jede Ylva-Szene hat höchstens eine Entscheidung,
// deren Folgen in Akt II–IV wiederkehren (Flags ylva_*).

const ZS_ROUTE = { 0: 'zs_ylva0', 1: 'zs_ylva1', 2: 'zs_ylva2', 3: 'zs_ylva3', 4: 'zs_ylva4' };

// startRoute umleiten: vor jedem Aufbruch einmal das passende Zwischenspiel
const _startRouteOhneZS = startRoute;
startRoute = function (i) {
  if (ZS_ROUTE[i] && !G.flags['zs' + i]) { G.flags['zs' + i] = 'offen'; G.note = {}; G.answer = null; return go(ZS_ROUTE[i]); }
  _startRouteOhneZS(i);
};
function zsWeiter(i) { G.flags['zs' + i] = true; _startRouteOhneZS(i); }

const ZS_INTRO = t => `<p class="zs-intro">${t}</p>`;
const EGIL = t => Q('Egil', t);
const YLVA = t => Q('Ylva', t);

Object.assign(SCENES, {

  // ---------- 1 · Nach Skjoldvik: das Lager am Südhang ----------
  zs_ylva0: () => {
    const verschont = G.flags.ylva === 'verschont';
    return { bg: 'skj_suedhang', img: 'zs_egil', portrait: 'ylva', kicker: 'ZWISCHENSPIEL · YLVA · NACHT 1', title: 'Der Bolzen',
      html: ZS_INTRO('Währenddessen, am Südhang über dem brennenden Skjoldvik.') +
        (verschont
          ? `<p>Ylva wischt Ruß von der Armbrust, länger als nötig. Hinter ihr hockt Egil am Feuer, Hrimnirs ältester Hauptmann. Er hat ihr das Schießen beigebracht, als sie noch nicht über den Schaft sehen konnte.</p>
             ${EGIL('Du triffst einen Hasen auf zweihundert Schritt. Heute Nacht hast du einen Schlitten auf vierzig verfehlt.')}
             <p>Er sieht sie nicht an. Er wartet.</p>`
          : `<p>Unten am Hang liegt der Schlitten, den ihr Bolzen getroffen hat. Das Reifrind lebt noch. Egil, Hrimnirs ältester Hauptmann, klopft ihr auf die Schulter.</p>
             ${EGIL('Sauberer Schuss. Hrimnir wird zufrieden sein.')}
             <p>Zwischen den Rädern bewegt sich etwas. Ein Mensch, der nicht mehr aufstehen kann.</p>`),
      choices: verschont ? [
        { text: '„Der Wind.“', meta: 'Lügen · wirkt in Akt II', echo: true, action: () => { G.flags.ylva_ketill = 'belogen'; zsWeiter(0); } },
        { text: 'Schweigen', meta: 'Egil wird sie beobachten · wirkt in Akt II', echo: true, action: () => { G.flags.ylva_ketill = 'misstrauisch'; zsWeiter(0); } }
      ] : [
        { text: 'Eine Decke den Hang hinunterwerfen', meta: 'Egil wird sie beobachten · wirkt in Akt II', echo: true, action: () => { G.flags.ylva_ketill = 'misstrauisch'; G.flags.ylva_decke = true; zsWeiter(0); } },
        { text: 'Weiterreiten', meta: 'Egil vertraut ihr · wirkt in Akt II', echo: true, action: () => { G.flags.ylva_ketill = 'treu'; zsWeiter(0); } }
      ] };
  },

  // ---------- 2 · Nach Hrafnvik: Marens Brief ----------
  zs_ylva1: () => ({ bg: 'hr_nebelsteg', img: 'zs_rabe', portrait: 'ylva', kicker: `ZWISCHENSPIEL · YLVA · TAG ${G.day}`, title: 'Ein Brief aus Kessel drei',
    html: ZS_INTRO('Währenddessen, in den Klippen über Hrafnvik.') +
      `<p>Ein Runen-Rabe landet auf Ylvas Unterarm, die Federn steif vor Frost. An seinem Bein ein Röllchen aus Birkenrinde.</p>
       <div class="quote"><span class="who">Brief aus Kessel drei</span>„Pelle isst wieder. Heute hat er nach einem Wort gesucht und es nicht gefunden. Ich glaube, es war <em>Sommer</em>. Er hat dich gemalt, mit einem Bogen, der größer ist als du. Schreib ihm. Er fragt jeden Tag. – M.“</div>
       <p>Ylva liest es dreimal. Dann sucht sie nach einem Stück Kohle.</p>`,
    choices: [
      { text: '„Ich weiß nicht, ob ich etwas mitbringe. Aber ich komme.“', meta: 'Ehrlich · Pelle liest es Kari in Akt II vor', echo: true, action: () => { G.flags.ylva_brief = 'ehrlich'; zsWeiter(1); } },
      { text: '„Ich bringe Wärme mit. Bald.“', meta: 'Ein Versprechen · Pelle liest es Kari in Akt II vor', echo: true, action: () => { G.flags.ylva_brief = 'versprochen'; zsWeiter(1); } }
    ] }),

  // ---------- 3 · Nach der Kluft: die toten Späher ----------
  zs_ylva2: () => {
    addKnowledge('hrimnir_2');
    const falle = G.flags.kluft === 'falle';
    return { bg: 'kluft', img: 'zs_spaeher', portrait: 'ylva', kicker: `ZWISCHENSPIEL · YLVA · TAG ${G.day}`, title: 'Die Späher an der Kluft',
      html: ZS_INTRO('Einen Tag später, an der Kluft-Brücke.') +
        `<p>Ylva zählt ihre Späher. Sie kennt jeden Namen. ${falle ? 'Sie wurden erwartet – jemand hat ihre Route verraten.' : 'Sie hatten die Höhe, die Bolzen, den Wind. Und trotzdem.'}</p>
         ${G.flags.saved_bror ? `<p>Im Schnee stecken Fußspuren, so lang wie ein Schlitten.</p>${EGIL('Ein Riese. Sie haben einen Riesen bei sich. Das wird Hrimnir nicht gefallen.')}` : ''}
         <p>Egil bringt ein Leder mit Hrimnirs Siegel, frisch von einem Läufer.</p>
         <div class="quote"><span class="who">Hrimnir an Egil</span>„Wer zurückbleibt, bleibt zurück. Wir haben keine Wärme für Gefangene. Holt den Keim.“</div>`,
      choices: [
        { text: 'Die Namen der Toten in den Pfeiler ritzen', meta: 'Eine Nacht Vorsprung verloren · wirkt in Akt IV', echo: true, action: () => { G.flags.ylva_namen = true; zsWeiter(2); } },
        { text: 'Weiter, bevor die Spur kalt wird', meta: 'Hrimnirs Befehl folgen', action: () => { G.flags.ylva_namen = false; zsWeiter(2); } }
      ] };
  },

  // ---------- 4 · Nach Vindheimr: der Friedhof mit den Nummern ----------
  zs_ylva3: () => ({ bg: 'vi_friedhof', img: 'zs_friedhof', portrait: 'ylva', kicker: `ZWISCHENSPIEL · YLVA · TAG ${G.day}`, title: 'Nummern',
    html: ZS_INTRO('Zwei Tage später, auf dem Friedhof von Vindheimr.') +
      `<p>Brisingtafeln, in Reihen, jede mit einer Nummer statt eines Namens. Ylva geht sie ab, als suche sie jemanden.</p>
       ${EGIL('Was suchst du?')}
       ${YLVA('Nichts. Bei uns kriegen sie nicht mal eine Nummer.')}
       ${EGIL('Deine Mutter hatte einen Namen.')}
       ${YLVA('Auf der Waage nicht.')}
       ${G.companions.includes('odr') ? '<p>Die Uhrwerk-Werkstatt am Rand steht offen und leer. Der Mechaniker ist mit ihnen gegangen.</p>' : ''}`,
    choices: [{ text: 'Weiter', red: true, action: () => zsWeiter(3) }] }),

  // ---------- 5 · Nach dem Nebel-Kamm: die hinteren Schlitten oder Loki ----------
  zs_ylva4: () => {
    const n = G.flags.zurueckgelassen;
    if (n) return { bg: 'ne_rand', img: 'zs_wagen', portrait: 'ylva', kicker: `ZWISCHENSPIEL · YLVA · TAG ${G.day}`, title: 'Was zurückblieb',
      html: ZS_INTRO('Am Nebel-Kamm, wo Kari die Kranken zurückließ.') +
        `<p>${n} Menschen. Die meisten sind tot, zugedeckt mit allem, was die anderen nicht tragen konnten. Unter einem Schlitten atmet ein Mädchen, vielleicht sechs Jahre alt.</p>
         ${EGIL('Wer zurückbleibt, bleibt zurück. Du hast den Befehl gelesen.')}
         <p>Ylva sieht das Mädchen an. Das Mädchen sieht zurück, ohne Angst. Es hat keine Kraft mehr dafür.</p>`,
      choices: [
        { text: 'Das Kind mitnehmen', meta: 'Gegen Hrimnirs Befehl · wirkt in Akt III', echo: true, red: true, action: () => { G.flags.ylva_kind = true; zsWeiter(4); } },
        { text: 'Liegen lassen, wie befohlen', meta: 'Egil nickt', action: () => { G.flags.ylva_kind = false; zsWeiter(4); } }
      ] };
    return { bg: 'ne_rand', img: 'zs_loki', portrait: 'loki', kicker: `ZWISCHENSPIEL · YLVA · TAG ${G.day}`, title: 'Ein zweites Angebot',
      html: ZS_INTRO('Am Nebel-Kamm, eine Nacht hinter der Karawane.') +
        `<p>Die Spuren zeigen es: Die Vanen haben ihre Kranken getragen, alle. Ylva steht lange davor. Als sie sich umdreht, sitzt jemand an ihrem Feuer, der vorher nicht da war.</p>
         ${Q('Loki', 'Ein Pfad durch den Nebel. Zwei Tage schneller, und du bist vor ihm am See. Der Preis kommt später, wie immer. Ich hätte gern auch mal etwas, das früher kommt, aber so ist die Schöpfung nicht gebaut.')}
         ${G.flags.took_loki ? Q('Loki', 'Er hat übrigens ja gesagt. Ihr seid euch ähnlicher, als ihr denkt.') : ''}`,
      choices: [
        { text: 'Ablehnen', meta: 'Loki lacht', action: () => { G.flags.ylva_loki = false; G.note = {}; zsWeiter(4); toast(G.flags.took_loki ? 'Loki: „Schade. Er war leichter zu überzeugen.“' : 'Loki: „Ihr sagt beide dasselbe Nein. Er sagt es nur später.“'); } },
        { text: 'Annehmen', meta: 'Loki schuldet ihr nichts – sie ihm · wirkt in Akt III', echo: true, action: () => { G.flags.ylva_loki = true; zsWeiter(4); } }
      ] };
  },

  // ---------- 6 · Nach dem Spiegel-See: Hrimnir kommt selbst ----------
  zs_ylva5: () => ({ bg: 'spiegelsee', img: 'key_hrimnir', portrait: 'hrimnir', kicker: `ZWISCHENSPIEL · YLVA · TAG ${G.day}`, title: 'Hrimnir',
    html: ZS_INTRO('Auf dem Kraterrand über dem Spiegel-See, während die Karawane nach Osten flieht.') +
      `<p>Durch ein Fernrohr hat Ylva alles gesehen: die Quote, die Schildwand, ${G.flags.defection ? `die ${G.flags.defection} Vanen, die zu den Nornen hinübergingen,` : 'den Bruch der Schildwand,'} und einen jungen Mann, der zu viel trägt.</p>
       <p>Dann knirschen Kufen hinter ihr. Hrimnir ist selbst gekommen. Breite Schultern unter einem Mantel aus Robbenfell, ein eiserner Kragen. Am Gürtel klappern kleine Holzfiguren: Kinder-Talismane aus den Asche-Hallen, jeder mit einem Namen.</p>
       ${Q('Hrimnir', 'Bring ihn lebend, Ylva. Ich brauche den Keim, nicht seinen Tod.')}
       ${YLVA('Und wenn das nicht geht?')}
       ${Q('Hrimnir', 'Dann frag mich nicht. Dann tu es.')}
       ${G.flags.ylva_kind ? '<p>Sein Blick fällt auf das Vanen-Mädchen vor ihrem Sattel. Er sagt nichts. Das ist schlimmer.</p>' : ''}`,
    choices: [{ text: 'Weiter', red: true, action: () => go('zs_verdandi1') }] }),

  // ---------- Verdandi · Zwischenspiel 1 ----------
  zs_verdandi1: () => ({ bg: 'sp_verdandi', img: 'zs_quotenbuch', portrait: 'verdandi', kicker: 'ZWISCHENSPIEL · VERDANDI', title: 'Das Quotenbuch',
    html: ZS_INTRO('In der Herz-Kuppel, nachdem die Riegel eingeschnappt sind.') +
      `<p>Ein Schreib-Automat führt das Quotenbuch, Brisingfedern auf Pergament. Verdandi diktiert, ohne zu sehen, was er schreibt.</p>
       ${Q('Verdandi', G.flags.defection ? `${G.flags.defection} Vanen. Neu zu verteilen auf die Kammern vier bis neun. Wärmebedarf: tragbar.` : 'Keine Zugänge. Wärmebedarf: unverändert.')}
       ${Q('Verdandi', 'Darunter ein Ratsältester namens Gunnar, der nach einem eigenen Zimmer fragt. Vermerk: Nutzen ungeklärt. Wiedervorlage im Frühjahr.')}
       ${G.flags.runa_trust
         ? `<p>Ein Stuhl am Pult ist leer. Der Automat wartet auf den nächsten Namen. Verdandi hält inne.</p>${Q('Verdandi', 'Runa. Streich sie nicht. Schreib: <em>vermisst</em>.')}`
         : `<p>Runa sitzt an ihrem Pult und rechnet, zu schnell, um wirklich zu rechnen.</p>${Q('Verdandi', 'Du hast gezögert, als sie gezählt wurden. Schreib das nicht auf.')}`}
       <p>Dann hebt sie das Brisingband über ihren Augen ein wenig an. Darunter liegt weiße Seide. Sie berührt sie kurz, wie man eine alte Narbe berührt, und legt das Band zurück.</p>`,
    choices: [{ text: 'Weiter', red: true, action: () => { aufenthalt(5); go('akt1_ende'); } }] })   // Tag 30–32 am Spiegel-See (Drehbuch b1)
});

KNOWLEDGE_LABELS.hrimnir_befehl = KNOWLEDGE_LABELS.hrimnir_befehl || 'Hrimnirs Befehl I: „Da sind Kinder drin.“';
KNOWLEDGE_LABELS.hrimnir_2 = 'Hrimnirs Befehl II: „Wer zurückbleibt, bleibt zurück.“';
KNOWLEDGE_LABELS.hrimnir_3 = 'Hrimnirs Befehl III: Die Liste der Kälte-Waage';

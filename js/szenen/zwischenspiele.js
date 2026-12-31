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
// Antwort auf eine Entscheidung, bevor es weitergeht (E-58)
function antwortDann(text, fn) { const sc = SCENES[G.scene] && SCENES[G.scene](); openInfo(sc && sc.title || '', `<p>${text}</p>`, 'Weiter', fn); }
function zsWeiter(i) { G.flags['zs' + i] = true; _startRouteOhneZS(i); }

const ZS_INTRO = t => `<p class="zs-intro">${t}</p>`;
const EGIL = t => Q('Egil', t);
const YLVA = t => Q('Ylva', t);

Object.assign(SCENES, {

  // ---------- 1 · Nach Grünfjord: das Lager am Südhang ----------
  zs_ylva0: () => {
    const verschont = G.flags.ylva === 'verschont';
    return { bg: 'skj_suedhang', img: 'zs_egil', portrait: 'ylva', kicker: 'ZWISCHENSPIEL · YLVA · NACHT 1', title: 'Der Schuss',
      html: ZS_INTRO('Währenddessen, am Südhang über dem brennenden Grünfjord. ' + (verschont
          ? 'Ylva wischt Ruß von der Armbrust, länger als nötig. Hinter ihr hockt Hrimnirs ältester Hauptmann, Egil. An seinem Gürtel hängt ein Webschiffchen. Er webt nicht, und sie hat nie gefragt.'
          : 'Unten, am Rand der Lawine, liegen ein Reifrind mit Ylvas Pfeil im Hals und ein halber Schlitten. Hinter ihr steht Hrimnirs ältester Hauptmann, Egil. An seinem Gürtel hängt ein Webschiffchen. Er webt nicht, und sie hat nie gefragt.')) +
        (verschont
          ? EGIL('Du triffst einen Hasen auf zweihundert Schritt. Heute Nacht stand ein Schlitten auf vierzig, und dein Pfeil liegt noch in der Rinne.')
          : `${EGIL('Sauberer Schuss. Hrimnir wird zufrieden sein.')}
             <p>Zwischen den Kufen bewegt sich ein Mensch, der nicht mehr aufstehen kann.</p>`),
      choices: verschont ? [
        { text: '„Der Wind.“', meta: 'Lügen · wirkt in Akt II', echo: true, action: () => { G.flags.ylva_ketill = 'belogen'; antwortDann('Egil hält einen nassen Finger hoch: „Es weht kein Wind.“', () => zsWeiter(0)); } },
        { text: 'Schweigen', meta: 'Egil wird sie beobachten · wirkt in Akt II', echo: true, action: () => { G.flags.ylva_ketill = 'misstrauisch'; antwortDann('„Dann sehe ich ab jetzt selbst hin“, sagt Egil und reitet hinter ihr.', () => zsWeiter(0)); } }
      ] : [
        { text: 'Eine Decke den Hang hinunterwerfen', meta: 'Egil wird sie beobachten · wirkt in Akt II', echo: true, action: () => { G.flags.ylva_ketill = 'misstrauisch'; G.flags.ylva_decke = true; antwortDann('Die Decke landet neben dem Verletzten, und Egil sieht, wer sie geworfen hat.', () => zsWeiter(0)); } },
        { text: 'Weiterreiten', meta: 'Egil vertraut ihr · wirkt in Akt II', echo: true, action: () => { G.flags.ylva_ketill = 'treu'; antwortDann('Egil reitet neben ihr und lobt den Schuss noch einmal.', () => zsWeiter(0)); } }
      ] };
  },

  // ---------- 2 · Nach Rabenbucht: Marens Brief ----------

  // ---------- 3 · Nach der Kluft: die toten Späher ----------
  zs_ylva2: () => {
    addKnowledge('hrimnir_2');
    const falle = G.flags.kluft === 'falle';
    return { bg: 'kluft', img: 'zs_spaeher', portrait: 'ylva', kicker: `ZWISCHENSPIEL · YLVA · TAG ${G.day}`, title: 'Die Späher an der Kluft',
      html: ZS_INTRO(`Einen Tag später, an der Kluft-Brücke. Ylva zählt ihre toten Späher. Sie kennt jeden Namen.${falle ? ' Jemand hat ihre Route verraten.' : ''}`) +
        `${G.flags.saved_bror ? EGIL('Fußspuren, so lang wie ein Schlitten. Sie haben einen Riesen bei sich. Das wird Hrimnir nicht gefallen.') : ''}
         <div class="quote"><span class="who">Hrimnir an Egil</span>„Wer zurückbleibt, bleibt zurück. Wer nicht ziehen kann, bleibt liegen. Holt den Keim.“</div>
         <p>Pelle hat heute ein Wort weniger als gestern. Jede Nacht ohne das Feuer kostet ihn eins.</p>`,
      choices: [
        { text: 'Die Namen der Toten in den Pfeiler ritzen', meta: 'Kostet eine Nacht. Und Pelle ein Wort.', echo: true, action: () => { G.flags.ylva_namen = true; antwortDann('Ylva ritzt die ganze Nacht, und Egil hält ihr die Lampe.', () => zsWeiter(2)); } },
        { text: 'Weiter, bevor die Spur kalt wird', meta: 'Keine Nacht verloren. Die Toten bleiben ohne Namen.', action: () => { G.flags.ylva_namen = false; antwortDann('Ylva reitet los und sagt die Namen leise vor sich hin.', () => zsWeiter(2)); } }
      ] };
  },

  // ---------- 4 · Nach Windheim: der Friedhof mit den Nummern ----------
  zs_ylva3: () => ({ bg: 'vi_friedhof', img: 'zs_friedhof', portrait: 'ylva', kicker: `ZWISCHENSPIEL · YLVA · TAG ${G.day}`, title: 'Nummern',
    html: ZS_INTRO('Zwei Tage später, auf dem Friedhof von Windheim. Ylva geht die Schilder mit den Nummern ab, Reihe für Reihe, als suche sie jemanden.') +
      `${EGIL(G.flags.ylva_namen ? 'Eine Nacht haben uns deine Namen an der Brücke gekostet.' : 'An der Brücke hast du unseren Toten auch keinen Namen gelassen.')}${YLVA('Bei uns kriegen sie nicht mal eine Nummer.')}
       <p class="regie">Egils Hand liegt auf dem Webschiffchen.</p>${EGIL('Deine Mutter hatte einen Namen.')}
       ${YLVA('Auf der Waage nicht.')}`,
    choices: [{ text: 'Weiter', red: true, action: () => zsWeiter(3) }] }),

  // ---------- 5 · Nach dem Nebel-Kamm: die hinteren Schlitten oder Loki ----------
  zs_ylva4: () => {
    const n = G.flags.zurueckgelassen;
    if (n) return { bg: 'ne_rand', img: 'zs_wagen', portrait: 'ylva', kicker: `ZWISCHENSPIEL · YLVA · TAG ${G.day}`, title: 'Was zurückblieb',
      html: ZS_INTRO(`Am Nebel-Kamm, wo Kari ${n} Menschen zurückließ, zugedeckt mit allem, was keiner mehr tragen konnte. Unter einem Schlitten atmet noch ein Mädchen.`) +
        `${EGIL('Wer zurückbleibt, bleibt zurück. Du hast den Befehl gelesen.')}
         <p>Das Mädchen sieht Ylva an, ohne Angst. Es hat keine Kraft mehr dafür. Am Kessel gibt es keinen freien Platz. Nur Pelles.</p>`,
      choices: [
        { text: 'Das Kind mitnehmen', meta: 'Pelle muss seinen Platz mit ihr teilen', echo: true, red: true, action: () => { G.flags.ylva_kind = true; antwortDann('Das Mädchen wiegt weniger als Ylvas Armbrust.', () => zsWeiter(4)); } },
        { text: 'Liegen lassen, wie befohlen', meta: 'Pelle behält seinen Platz. Sie überlebt die Nacht nicht.', action: () => { G.flags.ylva_kind = false; antwortDann('Ylva zieht dem Mädchen die Decke bis ans Kinn und reitet weiter.', () => zsWeiter(4)); } }
      ] };
    return { bg: 'ne_rand', img: 'zs_loki', portrait: 'loki', kicker: `ZWISCHENSPIEL · YLVA · TAG ${G.day}`, title: 'Ein zweites Angebot',
      html: ZS_INTRO('Am Nebel-Kamm, eine Nacht hinter der Karawane. ' + (typeof v14 === 'function' && v14() && G.treck && G.treck.weg.length ? 'Zwischen den Spuren der Schlitten liegt eine gefaltete Decke.' : 'Kari hat seine Kranken mitgenommen, alle.') + ' Ylva steht lange vor den Spuren. Als sie sich umdreht, sitzt jemand an ihrem Feuer.') +
        `${Q('Loki', 'In zwei Wochen sitzt der Junge am Spiegel-See hinter dickem Glas. Da holst du ihn nicht mehr heraus. Ich kenne einen kürzeren Weg. Der Preis kommt später.')}
         ${G.flags.took_loki ? Q('Loki', 'Er hat übrigens ja gesagt. Ihr seid euch ähnlicher, als ihr denkt.') : ''}`,
      choices: [
        { text: 'Ablehnen', meta: 'Du kommst nach ihm an. Du schuldest niemandem etwas.', action: () => { G.flags.ylva_loki = false; G.note = {}; zsWeiter(4); toast(G.flags.took_loki ? 'Loki: „Schade. Er war leichter zu überzeugen.“' : 'Loki: „Ihr sagt beide dasselbe Nein. Er sagt es nur später.“'); } },
        { text: 'Annehmen', meta: 'Du bist zwei Tage früher dort. Loki holt sich etwas dafür.', echo: true, action: () => { G.flags.ylva_loki = true; antwortDann('Loki reicht ihr die Hand, und hinter ihm geht der Nebel auf.', () => zsWeiter(4)); } }
      ] };
  },

  // ---------- 6 · Nach dem Spiegel-See: Hrimnir kommt selbst ----------

  // ---------- Verdandi · Zwischenspiel 1 ----------
  zs_verdandi1: () => ({ bg: 'sp_verdandi', img: 'zs_quotenbuch', portrait: 'verdandi', kicker: 'ZWISCHENSPIEL · VERDANDI', title: 'Das Quotenbuch',
    html: ZS_INTRO('In der Herz-Kuppel, nachdem die Riegel eingeschnappt sind. Ein Schreib-Automat führt das Quotenbuch. Verdandi diktiert.') +
      `${Q('Verdandi', `${G.flags.defection || 'Einige'} aus Grünfjord, zu verteilen auf die Kammern vier bis neun. Darunter ein gewisser Gunnar, der nach einem eigenen Zimmer fragt. Vermerk: Nutzen ungeklärt. Wiedervorlage im Frühjahr.`)}
       ${G.flags.runa_trust
         ? `<p class="regie">Ein Stuhl am Pult ist leer. Der Automat wartet.</p>${Q('Verdandi', 'Runa. Streich sie nicht. Schreib: <em>vermisst</em>.')}`
         : `<p class="regie">Runa rechnet an ihrem Pult, zu schnell, um wirklich zu rechnen.</p>${Q('Verdandi', 'Du hast gezögert, als sie gezählt wurden. Schreib das nicht auf.')}`}
       <p>Dann hebt sie das Brisingband über ihren Augen an, berührt die weiße Seide darunter wie eine alte Narbe und legt es zurück.</p>`,
    choices: [{ text: 'Weiter', red: true, action: () => go('zs_gunnar') }] }),

  // ---------- Gunnar: der Riegel (nach Akt I) ----------
  zs_gunnar: () => ({ bg: 'spiegelsee', img: 'key_gunnar', portrait: 'gunnar', kicker: 'ZWISCHENSPIEL · GUNNAR', title: 'Der Riegel',
    html: ZS_INTRO(`Am Fuß der Herz-Kuppel. Gunnar hat die kleinste Kammer bekommen. Er hat gezählt, was er mitgebracht hat, zweimal. Jetzt steht er vor der Tür und dreht ${G.flags.apfel ? 'den letzten Apfel aus Grünfjord' : 'den Schlüsselbund'} in der Hand.`) +
      `<p>Mit fünfzehn hielt er den Riegel am Tor, am ersten Tag, an dem keiner mehr hereindurfte. Draußen klopfte sein Bruder, zu spät vom Fischen. „Morgen“, sagte Gunnar durch das Holz. „Morgen frage ich den Rat.“ Am Morgen klopfte keiner mehr. Die Fische ließ der Rat hereinholen.</p>
       <p class="regie">Eine Mutter mit einem kleinen Mädchen fragt, ob drinnen noch Platz ist.</p>
       ${Q('Gunnar', 'Morgen. Ich denke an die Familien. Irgendjemand muss das ja.')}`,
    choices: [{ text: 'Weiter', red: true, action: () => { aufenthalt(5); go('akt1_ende'); } }] })   // Tag 30–32 am Spiegel-See (Drehbuch b1)
});

KNOWLEDGE_LABELS.hrimnir_befehl = KNOWLEDGE_LABELS.hrimnir_befehl || 'Hrimnirs Befehl I: „Da sind Kinder drin.“';
KNOWLEDGE_LABELS.hrimnir_2 = 'Hrimnirs Befehl II: „Wer zurückbleibt, bleibt zurück.“';
KNOWLEDGE_LABELS.hrimnir_3 = 'Hrimnirs Befehl III: Die Liste mit den Gewichten';

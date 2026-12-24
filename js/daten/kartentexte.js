// Kartentexte der Autorenrunde 21.12.2026: Kurznamen für die Hand (Brown), Gefährten-Zitate (Brown),
// Herkunft (Tolkien) und Flavortexte der Flüche (Martin). Wird nach karten.js geladen und ergänzt CARDS.
const KARTEN_KURZ = {
  speerhieb: 'Speerhieb', urdfunke: 'Urd-Funke', torvalds_wurf: 'Wurf', herausreissen: 'Reißen',
  blosse_haende: 'Bloße Hände', gluehender_speer: 'Glühspeer', torvalds_schule: 'Zehn Jahre', entfesseln: 'Entfesseln', brennendes_herz: 'Brandherz',
  geduld: 'Berggeduld', ahnengeduld: 'Ahnengeduld', bergruhe: 'Bergruhe', glutbasalt: 'Glutbasalt',
  schicksalsfaden: 'Urds Faden', schlupfloch: 'Schlupfloch', astrid_schildstoss: 'Schildstoß', bror_brotkanten: 'Brotkanten',
  verm_bror: 'Fußstapfen', verm_odr: 'Odds Feder', verm_andvari: 'Andvaris Buch', hintere_wagen: 'Die Hinteren'
};
const KARTEN_ZITAT = {
  speerhieb: ['Torvald', 'Erst der Fuß, dann die Esche, dann du.'],
  schildwall: ['Astrid', 'Schild hoch, Kopf runter. Der Rest ist Glück und Holz.'],
  urdfunke: ['Torvald', 'Halt die Hände ruhig, Junge. Der Rest von dir macht ohnehin, was er will.'],
  waermeblase: ['Jon', 'Atme ruhig. Die Kinder frieren schneller, wenn du keuchst.'],
  torvalds_wurf: ['Astrid', 'Wirf ihn und lauf hinterher. Torvald hatte nur einen Speer.'],
  fjordklinge: ['Astrid', 'Am Fjord schneidet man flach und breit, wie ein Ruder.'],
  eschenwall: ['Astrid', 'Esche splittert nicht. Sie biegt sich und wartet. Wie ich.'],
  sippentreue: ['Nils', 'Ich schreib alle Namen auf. Dann friert keiner allein.'],
  glutatem: ['Loki', 'Atme aus, Kleiner. So habe ich einmal eine Halle geheizt. Kurz.'],
  herzofen: ['Jon', 'Wenn du schon brennst, Junge, dann stell dich vor die Kinder.'],
  daempfen: ['Jon', 'Halt ihn tief, Junge. Der Winter kommt von unten.'],
  glutstoss: ['Odd', 'Heißes Eisen geht leichter rein. Das gilt nicht nur fürs Schmieden.'],
  aschewind: ['Astrid', 'Asche in die Augen. Unfair? Grünfjord war auch unfair.'],
  funkenschild: ['Astrid', 'Funken als Schild. Auf der Mauer hätte ich dich dafür heruntergeholt.'],
  kohlenatem: ['Loki', 'Tief einatmen. Was soll schon passieren? Ach ja: alles.'],
  funkenmesser: ['Nils', 'Darf ich auch eins? Jon sagt nein. Jon sagt immer nein.'],
  funkenflug: ['Leif', 'Zweimal stechen. Einmal für Torvald, einmal für mich.'],
  glutschwur: ['Loki', 'Zorn und Feuer. So hat meine Familie jedes Fest beendet.'],
  basaltwache: ['Bror', 'Stehen bleiben. Das können wir Riesen am besten. Leider.'],
  geduld: ['Bror', 'Mein Großvater kniet seit Jahrhunderten. Er ist sehr geduldig.'],
  felswurf: ['Bror', 'Den Stein mag ich nicht so. Den darfst du werfen.'],
  kieselhagel: ['Nils', 'Bror sagt, das sind nur Kiesel. Für Bror vielleicht.'],
  bergruhe: ['Bror', 'Ganz still werden. Dann hört man, wie der Berg atmet.'],
  steinruf: ['Andvari', 'Ruf den Stein. Er antwortet langsam, aber er lügt nicht.'],
  wachstein: ['Gunnar', 'Hinter dem Stein ist es warm. Für einen.'],
  frostbasalt: ['Runa', 'Frost rechnet jede Runde nach. Er verrechnet sich nie.'],
  glutbasalt: ['Jon', 'Warmer Stein unter den Füßen. Davon hat ganz Grünfjord gelebt.'],
  uhrwerk: ['Odd', 'Tick, tack. Zeit ist das Einzige, das ich noch reparieren kann.'],
  eulenblick: ['Runa', 'Wer drei Züge vorausschaut, sieht auch, wer stirbt. Schau trotzdem.'],
  zahnrad: ['Odd', 'Ein Zahnrad dreht nur, wenn ein anderes mitmacht. Wie wir.'],
  schleusenbruch: ['Andvari', 'Wir haben die Schleuse gebaut. Wir wissen auch, wo sie bricht.'],
  astrid_schildstoss: ['Jon', 'Astrid schlägt mit dem Schild. Ich nähe hinterher.'],
  bror_schulter: ['Odd', 'Hinter Bror steht man im Windschatten eines Berges. Mit Herzschlag.'],
  bror_brotkanten: ['Jon', 'Iss, Großer. Wer vier Meter warm hält, muss sich nicht schämen.'],
  schlangengift: ['Loki', 'Von meinem Sohn. Er hat nie teilen gelernt. Ich auch nicht.'],
  odr_zahnwerk: ['Loki', 'Odd baut Wunder aus Schrott. Ich baue Schrott aus Wundern.']
};
const KARTEN_HERKUNFT = {
  speerhieb: 'Torvalds Übungsspeer aus Esche, zweimal geflickt und nie ersetzt.',
  schildwall: 'Wie Astrid es den Jungen auf der Nordmauer einbläute.',
  urdfunke: 'Der Keim in Karis Brust. Neunzehn Winter hat er nur gewärmt, bis zum Abend am Südtor.',
  waermeblase: 'Fünfzehn Schritt Wärme, um die sich ein ganzes Volk drängt.',
  kein_zurueck: 'Grünfjord brennt am Abend von Tag 1. Danach gibt es nur Norden.',
  glutkern: 'Erst seine Mutter, dann Kari: der Keim, der einundzwanzig Jahre wartete.',
  brennendes_herz: 'Die zweite Nacht in der Basalthöhle, über einem frierenden Jungen.',
  weltenbrand: 'Der Stumpf im Osten glimmt seit vierzig Jahren. Das ist sein Rest.',
  ahnengeduld: 'Die Knienden in ihrer Halle, auf den Knien seit 350 v. R.',
  lawine: 'Astrid sprengte sie bei der Flucht aus Grünfjord.',
  berg_ohne_zeit: 'Brors Großvater: ein Kniender mit Moos auf den Schultern.',
  ymirs_knochen: 'Aus Ymirs Leib bauten die Asen die Welt. Hier liegen seine Knochen.',
  schicksalsfaden: 'Vom Webstuhl in der Herz-Kuppel, vor dem die blinde Skuld sitzt.',
  esseglut: 'Aus einer Esse von Zwergenhall, die das Eiswasser nicht löschte.',
  astrid_mauer: 'Fünf Meter hoch, vierhundert lang, vierzig Winter gehalten.',
  schlangengift: 'Eine Schuppe aus dem Pressrücken, wo die Schlange an den Flanken fault.',
  odr_feinmechanik: 'Aus Odds mittlerer Mühle in Windheim, Zahn um Zahn.'
};
const KARTEN_FLAVOR = {
  hunger: 'Der Hund hieß Flekk. Er war zäh.',
  frostfinger: 'Odd sagt, neun reichen auch. Odd hat noch zehn.',
  zweifel: 'Zweifel? Nein, Junge. Das ist dein Verstand, der endlich aufholt. – Loki',
  seidr_schuld: 'Loki schreibt nichts auf. Loki vergisst auch nichts.',
  brandnarbe: 'Pelle schläft warm. Kari nicht mehr.'
};
(function () {
  const setze = (map, feld, f) => Object.keys(map).forEach(id => { if (CARDS[id]) CARDS[id][feld] = f ? f(map[id]) : map[id]; });
  setze(KARTEN_KURZ, 'kurz');
  setze(KARTEN_ZITAT, 'zitat', z => ({ wer: z[0], text: z[1] }));
  setze(KARTEN_HERKUNFT, 'herkunft');
  setze(KARTEN_FLAVOR, 'fl');
})();

// Hilfe für neue Spieler: Begriffe zum Antippen, Handbuch, geführtes Tutorial, Text in Seiten.
// Grundsatz: Oberfläche einfach, Tiefe optional (Kurz erklärt → „Mehr erfahren“).

// ---------- Begriffe ----------
// w = Schreibweisen im Text, kurz = ein Satz, lang = optional mehr Hintergrund
const LEXIKON = {
  keim: { name: 'Urd-Keim', w: ['Urd-Keim', 'Urd-Funke', 'Urd-Funken', 'Keim'], kurz: 'Die letzte lebende Knospe des Weltenbaums. Sie schlägt in Karis Brust. Wo sie ist, wächst noch etwas. Sonst nirgends.',
    lang: 'Als der Weltenbaum brannte, blieb eine einzige Knospe übrig. Ein Fremder brachte sie nach Grünfjord. Sie springt beim Tod ihres Trägers in das nächste schlagende Herz – erst in Karis Mutter, dann in Kari. Wer sie zum Wurzelstumpf im Osten trägt, kann einen neuen Baum pflanzen, und der Winter endet. Krankheiten heilt sie nicht. Was sie außer Wärme noch kann, hat in Grünfjord nie jemand gefragt.' },
  webnebel: { name: 'Weißer Webnebel', w: ['Weiße Webnebel', 'Weißen Webnebel', 'Weißer Webnebel', 'Webnebel'], kurz: 'Eine stille weiße Wand, die die Welt an ihren Rändern auslöscht.',
    lang: 'Seit der Weltenbaum fiel, ist das Muster des Schicksals zerrissen. An den Rändern hört die Welt einfach auf. Wer zu lange in der Nähe bleibt, bekommt die Kälte-Sucht. Im Spiel ist der Nebel als leeres Papier gezeichnet: Dort ist nichts mehr.' },
  kaelte: { name: 'Kälte-Sucht', w: ['Kälte-Sucht'], kurz: 'Eine Krankheit der Kälte: erst taube Finger, dann vergessene Namen.',
    lang: 'Sie trifft zuerst die, die am Rand der Wärme schlafen. Im Spiel siehst du es an den Schlitten in der oberen Leiste: Wer nachts außen schläft, friert durch. An einer Rast kannst du ihn auftauen.' },
  skjoldvik: { name: 'Grünfjord', w: ['Grünfjord'], kurz: 'Karis Heimatdorf, das letzte warme Tal der Welt.',
    lang: 'Ein Fischerdorf der Vanen am Fjord. Vierzig Jahre lang wärmte der Keim hier den Basalt. Auf den Terrassen wächst das letzte Korn, von dem man weiß, nicht viel, aber jedes Jahr. Am ersten Tag des Spiels wird es überfallen.' },
  vanen: { name: 'Vanen', w: ['Vanen'], kurz: 'Karis Volk: Fischer und Bauern an den Fjorden.',
    lang: 'Die Vanen hüteten den Keim und wurden darüber hart. Im Kampf stehen ihre Karten für Schild und Speer: werfen, stecken lassen, herausreißen.' },
  nornen: { name: 'Nornen', w: ['Nornen', 'Norne'], kurz: 'Ein Volk von Rechnern und Uhrmachern am Spiegel-See. Sie entscheiden nach Zahlen, wer leben darf.',
    lang: 'Früher hüteten die Nornen Urds Brunnen unter dem Weltenbaum und sahen das Schicksal voraus. Seit der Baum verbrannt ist, sind sie blind und rechnen stattdessen. Heute leben rund zweitausend von ihnen am Spiegel-See, aber nur fünfhundert passen in die warme Herz-Kuppel: eins von vier. Im Kampf: Uhrwerk-Karten, Vorschau und Kontrolle.' },
  jotunn: { name: 'Jotunn', w: ['Jotunn', 'Riesen', 'Riese'], kurz: 'Riesen aus Stein. Sie knien an den Wurzeln des toten Baums und warten auf das Ende.',
    lang: 'Die Jotunn glauben, dass die Welt aus dem Körper ihres Ahnen Ymir gebaut ist und dass er ihn am Ende zurücknimmt. Sie hassen die Götter und misstrauen den Zwergen. Bror ist ein junger Jotunn. Im Kampf: fester Block, der nicht verfällt, aber zu viel Starre lässt dich versteinern.' },
  niflheim: { name: 'Niflheim', w: ['Niflheims', 'Niflheim'], kurz: 'Das große Bergbauvolk im Norden. Es hat seine Herren gestürzt und wählt seitdem selbst. Jetzt verheizt es seine Städte, um die Kinder zu wärmen.',
    lang: 'Mit rund neuntausend Menschen ist Niflheim das größte Volk. Kriegsherr Hrimnir überfällt Grünfjord, weil seine Kessel nur noch einen Winter reichen. Bevor sie dort ein Haus verheizen, nehmen sie Abschied davon wie von einem Toten.' },
  asen: { name: 'Die Götter', w: ['Asen', 'die Götter', 'der Götter', 'den Göttern'], kurz: 'Die Asen, die alten Götter. Sie sind tot, aber ihre Taten wirken nach.',
    lang: 'Die Götter herrschten von Asgard aus, nahmen Geiseln aus jedem Volk und ließen sich von den Zwergen Waffen schmieden, für eine letzte Schlacht gegen die Riesen. Die Schlacht fand nie statt. Tot sind die Götter trotzdem. Viele Völker hassen sie bis heute.' },
  ragnarok: { name: 'Ragnarök', w: ['Ragnarök'], kurz: 'Das Ende der Götter vor vierzig Jahren.',
    lang: 'Die alten Lieder versprachen eine Schlacht, die Götter gegen die Riesen, und danach einen neuen Frühling. Die Schlacht fiel aus. Der Weltenbaum brannte trotzdem. Der Frühling kam nie, seitdem friert die Welt.' },
  baum: { name: 'Weltenbaum', w: ['Yggdrasil', 'Weltenbaum', 'Wurzelstumpf'], kurz: 'Yggdrasil, der Baum, der alle Welten trug. Er verbrannte in Ragnarök.',
    lang: 'Sein Wurzelstumpf liegt tausend Kilometer im Osten. Dorthin muss der Keim, damit ein neuer Baum wachsen kann – das ist das Ziel der ganzen Reise.' },
  brache: { name: 'Gesetz der Brache', w: ['Gesetz der Brache'], kurz: 'Grünfjords Regel seit dem ersten Winter: niemand hinein, nichts hinaus.',
    lang: 'Im ersten Winter reichte das Brot nicht für alle, die ans Tor kamen. Da schloss es der Rat. Aus der Not wurde Gewohnheit, und wer eine Gewohnheit hat, sucht keine Gründe mehr. Astrid stand die ganze Zeit auf der Mauer.' },
  kuppel: { name: 'Herz-Kuppel', w: ['Herz-Kuppel'], kurz: 'Die warme Glaskuppel der Nornen am Spiegel-See. Platz für fünfhundert.',
    lang: 'Verdandi will den Keim in ihren Brising-Webstuhl spannen, um die Kuppel zu heizen. Das würde fünfhundert Nornen retten – und die Reise beenden.' },
  spiegelsee: { name: 'Spiegel-See', w: ['Spiegel-Sees', 'Spiegel-See'], kurz: 'Der zugefrorene Kratersee der Nornen. Hier endet Akt I.',
    lang: 'Der See liegt vierzig Meter unter seiner alten Uferlinie. Die weiße Linie an den Wänden zeigt, wie hoch einst das heilige Wasser stand. Die warme Quelle im Norden nennen die Nornen Urds Brunnen. Darunter liegen die ertrunkenen Hallen der Zwerge.' },
  zwerge: { name: 'Zwerge', w: ['Zwergenhall', 'Zwerge', 'Zwergen'], kurz: 'Die Schmiede der alten Welt. Ihre Städte liegen ertrunken unter dem Hochland.',
    lang: 'Einst lebten über hunderttausend Zwerge unter dem Hochland. Die Nornen fluteten ihre Schmieden in einer einzigen Nacht. Die übrigen zerstreuten sich in die Minen von Niflheim oder verhungerten in den ersten Wintern. Dass dort unten noch einer lebt, ist nur ein Gerücht.' },
  brising: { name: 'Brising', w: ['Brising'], kurz: 'Das Metall der Zwerge. Es hält Wärme länger als jedes andere. Seit vierzig Jahren gießt es keiner mehr.',
    lang: 'Rohre, Uhrwerke, Automaten: Was von der alten Welt noch läuft, ist meist daraus. Bronze kann fast dasselbe, aber Bronze friert fest. Wie man Brising macht, wussten nur die Zwerge. Jedes Stück ist älter als der Winter, und jedes Jahr werden es weniger. In Karis Nähe wird es warm. Warum, musst du selbst herausfinden.' },
  daempfer: { name: 'Die Flut von Zwergenhall', w: ['Großen Dämpfer', 'Großer Dämpfer'], kurz: 'Die Nacht, in der die Nornen die Zwergenstädte fluteten.',
    lang: 'Die Schmieden liefen heiß, weil die Götter Waffen bestellt hatten. Verdandi war sicher, dass ihre Hitze den Weltenbaum umbringt. Sie ließ die Schleusen öffnen. Dreitausend Zwerge ertranken. So sagen es die Nornen.' },
  seidr: { name: 'Seidr', w: ['Seidr'], kurz: 'Alte Schattenmagie. Mächtig, aber sie fordert immer einen Preis.',
    lang: 'Loki handelt damit. Seidr-Karten kosten wenig, bringen aber Ballast ins Deck oder fordern später etwas ein.' },
  hrimnir: { name: 'Hrimnir', w: ['Hrimnirs', 'Hrimnir'], kurz: 'Kriegsherr aus Niflheim. Er will den Keim für seine Kessel.',
    lang: 'Ein Bär von einem Mann mit grauem Bart. Er befahl, den Träger lebend zu fangen und keine Schlitten mit Kindern anzuzünden.' },
  vigridr: { name: 'Schwerterfeld', w: ['Schwerterfeld'], kurz: 'Das Niemandsland im Osten. Hier sollte die letzte Schlacht stattfinden: die Götter gegen die Riesen. Sie fiel aus.' },
  waermeblase: { name: 'Wärmeblase', w: ['Wärmeblase'], kurz: 'Die warme Zone um Kari. Nachts entscheidest du, wie weit sie reicht.',
    lang: 'Weit: Alle schlafen warm, aber es kostet Kari LP. Eng: Kari schont sich, aber ein Schlitten schläft außen und friert durch.' },
  auszehrung: { name: 'Auszehrung', w: ['Auszehrung'], kurz: 'Vorübergehend weniger Max-LP, weil Kari sich verausgabt hat. Endet bei einer Rast.' },
  verdandi: { name: 'Verdandi', w: ['Verdandi'], kurz: 'Die blinde Hohepriesterin der Nornen. Sie rechnet, wer leben darf.' },
  loki: { name: 'Loki', w: ['Loki'], kurz: 'Ein gebrochener Riese, einst Gefährte der Götter. Er bietet Abkürzungen an – gegen einen Preis.' }
};

// Nach dem Spiegel-See weiß Kari mehr (T-73): Zusatz zur Brache und ein neuer Eintrag. Sonst verrät das Handbuch die Wendung
{ const b = LEXIKON.brache, alt = b.lang, spaet = () => typeof G !== 'undefined' && G && G.station >= 6; Object.defineProperty(b, 'lang', { get: () => alt + (spaet() ? ' Die Regel galt auch für Kari. Wer von außen kam, hätte vom Keim erfahren. Darum schwieg das ganze Dorf, vierzig Winter lang.' : '') });
  Object.defineProperty(LEXIKON, 'verdandibaum', { enumerable: true, get: () => spaet() ? { name: 'Verdandis Baum', w: ['Verdandis Baum'], kurz: 'Am Spiegel-See steht ein Baum aus Brising. Er hat Rohre statt Wurzeln.', lang: 'Er wärmt genau so viele, wie Verdandi ausgerechnet hat.' } : { name: '', w: [] } }); }
function annotateTerms(root) {
  if (!root) return;
  const used = new Set();
  const entries = [];
  Object.entries(LEXIKON).forEach(([k, v]) => v.w.forEach(w => entries.push([w, k])));
  entries.sort((a, b) => b[0].length - a[0].length);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('.term, button, .who') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(node => {
    let text = node.nodeValue;
    for (const [w, k] of entries) {
      if (used.has(k)) continue;
      const re = new RegExp(`(^|[^\\wÄÖÜäöüßðÐ-])(${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(?![\\wÄÖÜäöüßðÐ])`);
      const m = re.exec(text);
      if (!m) continue;
      used.add(k);
      const start = m.index + m[1].length;
      const before = text.slice(0, start), word = m[2], after = text.slice(start + word.length);
      const span = document.createElement('span'); span.className = 'term'; span.dataset.k = k; span.textContent = word;
      span.onclick = e => { e.stopPropagation(); showTerm(k); };
      const frag = document.createDocumentFragment();
      frag.append(document.createTextNode(before), span);
      const rest = document.createTextNode(after); frag.append(rest);
      node.replaceWith(frag);
      node = rest; text = after;
    }
  });
}
function showTerm(k) {
  const t = LEXIKON[k]; if (!t) return;
  G.lex = G.lex || {}; G.lex[k] = true;
  const old = document.getElementById('termpop'); if (old) old.remove();
  const d = document.createElement('div'); d.id = 'termpop'; d.className = 'termpop panel';
  d.innerHTML = `<div class="h">${t.name}</div><p>${t.kurz}</p>${t.lang ? `<details><summary>Mehr erfahren</summary><p>${t.lang}</p></details>` : ''}<button class="btn small">Schließen</button>`;
  d.querySelector('button').onclick = () => d.remove();
  stage().appendChild(d);
}

// ---------- Handbuch ----------
const HANDBUCH = [
  { id: 'start', t: 'Erste Schritte', html: `
    <p><b>Worum geht es?</b> Die Götter sind tot, die Welt erfriert. Du bist <b>Kari</b>, und in deiner Brust schlägt der Urd-Keim, das letzte Stück Wärme der Welt. Nach einem Überfall führst du einige hundert Menschen nach Osten. Ziel von Akt I ist der Spiegel-See.</p>
    <p><b>So spielst du:</b></p>
    <ul><li><b>Orte antippen:</b> Die Schilder im Bild sind Orte und Menschen. Gespräche kosten nichts.</li>
    <li><b>Rote Knöpfe</b> bringen die Geschichte voran. Andere Knöpfe sind Fragen oder Nebenwege.</li>
    <li><b>⚖ wird nicht vergessen</b> heißt: Diese Entscheidung hat später Folgen.</li>
    <li><b>Unterstrichene Wörter</b> kannst du antippen, dann werden sie erklärt.</li>
    <li><b>Weiter ›</b> blättert lange Texte um.</li></ul>
    <p>Die drei Säulen des Spiels: <b>Geschichte</b> (Entscheidungen), <b>Treck</b> (Brising, Menschen) und <b>Kämpfe</b> (Karten).</p>` },
  { id: 'kampf', t: 'Kampf', html: `
    <p>Kämpfe laufen in <b>Zügen</b>. In deinem Zug spielst du Karten, dann handeln die Gegner.</p>
    <ul><li><b>Energie</b> (Kugel links unten): 3 pro Zug. Jede Karte kostet so viel, wie oben links auf ihr steht.</li>
    <li><b>Karten lesen:</b> Finger auf die Hand legen und seitlich wischen. Loslassen spielt nichts.</li>
    <li><b>Karten spielen:</b> Angriffe auf einen Gegner ziehen, alles andere nach oben ziehen. Oder: einmal tippen zum Anheben, nochmal tippen zum Spielen.</li>
    <li><b>Absichten:</b> Über jedem Gegner steht, was er als Nächstes tut (⚔ Angriff, ⛨ Block). Gegner antippen zeigt die nächsten drei Züge.</li>
    <li><b>Block</b> fängt Schaden ab und verfällt am Ende der Runde. „−12 droht“ zeigt, was dich ohne Block trifft.</li>
    <li><b>Zug beenden:</b> Übrige Karten gehen auf die Ablage, du ziehst 5 neue. Ist der Stapel leer, wird die Ablage gemischt.</li></ul>
    <p><b>Besondere Werte</b> (antippen im Kampf zeigt sie auch):</p>
    <ul><li><b>Stoß und Schild:</b> Angriff direkt nach Block oder Block direkt nach Angriff bekommt +2. Karten, die gerade mehr bekommen, leuchten.</li>
    <li><b>Wunde:</b> zählt, wie oft du in diesem Kampf LP verloren hast. Zorn-Karten kosten manchmal LP, auch das zählt.</li>
    <li><b>Hitze:</b> Glut-Karten heizen auf. Mit Hitze <b>zahlst</b> du für starke Karten. Was du nicht ausgibst, bleibt für den nächsten Zug. Manche Karten werden stärker, je mehr du gerade hast.</li>
    <li><b>Fester Block:</b> verfällt nicht. Du trägst höchstens 12.</li>
    <li><b>Verwundbar:</b> Jeder Angriff auf das Ziel macht +1 Schaden.</li>
    <li><b>Frost:</b> Am Zugende verliert das Ziel so viel LP, wie es Frost hat. Block hilft nicht. Danach sinkt Frost um 1.</li>
    <li><b>Zorn</b> gibt jedem Angriff mehr Schaden. Ab 4 Zorn erscheint der Knopf <b>Loslassen</b>: diesen Zug doppelter Schaden, aber dein Block fällt weg, und danach ist der Zorn weg. <b>Abwehr</b> gibt jeder Block-Karte mehr Block.</li>
    <li><b>Gefährten</b> kämpfen als Karte mit: Jeder hat genau eine, und sie trägt sein Gesicht. Stirbt er, ist sie weg.</li></ul>
    <p><b>Niederlage:</b> Du hast einen zweiten Versuch mit vollem Leben. Danach gilt: <b>Erzählung</b> – ihr flieht und zahlt einen hohen Preis. <b>Ausgewogen</b> – der Lauf ist verloren. <b>Gnadenlos</b> – schon die erste Niederlage beendet den Lauf.</p>` },
  { id: 'karawane', t: 'Karawane & Heilen', html: `
    <p>Nach dem Überfall führst du die Überlebenden. Oben in der Leiste stehen deine LP und dein Brising:</p>
    <ul><li><b>LP:</b> Karis Leben, wichtig für Kämpfe.</li>
    <li><b>Brising:</b> das einzige Geld. Du bekommst es in Kämpfen, für die Jagd und aus Funden. Beim Händler kaufst du damit Karten, Relikte und Salbe.</li>
    <li><b>Der Treck:</b> Manchmal reicht die Wärme nicht für alle. Du entscheidest, wer zurückbleibt. Was daraus folgt, siehst du erst danach.</li></ul>
    <p><b>So heilst du Kari:</b></p>
    <ul><li><b>Rast</b> an Rast-Orten (Schild „Rasten“ in Orten, ♨ auf der Karte): heilt LP. Statt zu heilen kannst du auch eine Karte abgeben oder verbessern.</li>
    <li><b>Verbessern:</b> Macht eine Karte für immer stärker. Das gibt es für den langen Weg und wenn du bei einem neuen Build bei deinem alten bleibst.</li>
    <li><b>Salbe</b> beim Händler: +5 LP für 3 Brising.</li>
    <li><b>Warme Quellen</b> und manche Ereignisse unterwegs.</li>
    <li>Nach dem Übungskampf mit Torvald bist du wieder ganz gesund.</li></ul>
    <p><b>Die Nacht</b> heilt am Ende jeder Etappe ein paar LP.</p>` },
  { id: 'karte', t: 'Karte & Wege', html: `
    <p>Zwischen zwei Orten wählst du einen von zwei Wegen. Der harte hat zwei Eliten, der sichere eine Elite und einen Händler.</p>
    <ul><li><b>⚔ Kampf:</b> gibt Brising.</li>
    <li><b>☠ Elite:</b> schwerer Kampf, gibt eine Karte und Brising.</li>
    <li><b>? Unbekannt:</b> Ereignis, Kampf, Fund oder Händler.</li>
    <li><b>▣ Truhe:</b> ein Relikt.</li>
    <li><b>⚖ Händler:</b> Karten, Relikte und Salbe für Brising.</li>
    <li><b>➹ Jagd:</b> freiwilliger Kampf am Ende des Weges für mehr Brising.</li></ul>` },
  { id: 'karten', t: 'Karten', html: `
    <ul><li><b>Farbstrich oben:</b> rot = Angriff, blau = Block, grün = Fertigkeit, grau = Ballast.</li>
    <li><b>Runensiegel unten rechts:</b> die Rune zeigt das Volk (ᚠ Vanen, ᚲ Funke, ᚦ Jotunn, ᛈ Nornen, ᛚ Loki, ᛞ Zwerge), das Material die Seltenheit (schwarz, rot, Gold).</li>
    <li><b>Relikte</b> stehen als runde Zeichen oben in der Leiste. Antippen zeigt, was sie tun. Wirken sie, leuchten sie auf.</li>
    <li><b>Ballast</b> sind schlechte Karten (Hunger, Zweifel …), die dein Deck verstopfen. Entferne sie bei einer Rast oder beim Händler.</li>
    <li><b>Verbessern</b> (bei Rast mit Odd, an Ambossen) macht eine Karte stärker.</li>
    <li>Ein kleines Deck mit guten Karten ist oft stärker als ein großes.</li></ul>` },
  { id: 'charaktere', t: 'Charaktere', html: `
    <p>In der Geschichte spielst du Kari. Im <b>Winterlauf</b> wählst du:</p>
    <ul><li><b>Kari:</b> In Akt I Glut (Hitze sammeln und ausgeben), in Akt II Zorn (jeder Angriff wird stärker, ab 4 kann er loslassen).</li>
    <li><b>Ylva:</b> Bolzen kosten nichts und sind danach weg. Frost trifft am Zugende. Verbrennen wirft Karten für diesen Kampf weg und macht heiß. Zielen lädt einen großen Schuss auf. Sie glüht ab Hitze 3 und überhitzt bei 5 (−7 LP).</li>
    <li><b>Runa:</b> Drei Fäden hängen am Webstuhl und wirken am Zugende. Schneiden löst sie sofort und stärker aus. Skuld wächst, bis sie über 24 reißt (−10 LP).</li>
    <li><b>Bror:</b> In <b>Berg</b> bleibt Block liegen, in <b>Lawine</b> zählt aller Schaden doppelt. Ein Wechsel pro Zug. Geduld 9 weckt Ymir: ein Zug mit dreifachem Schaden.</li></ul>
    <p><b>Stärker werden:</b> Alle fangen mit wenig LP an. Mehr Leben gibt es beim Händler und in manchen Ereignissen.</p>` },
  { id: 'begriffe', t: 'Begriffe', html: '' },
  { id: 'optionen', t: 'Einstellungen', html: '' }
];
// Einstellungen gelten für dieses Gerät, nicht für den Spielstand
const OPT = (() => { try { return Object.assign({ text: 1, fx: true, tempo: 1 }, JSON.parse(localStorage.getItem('urdgrund_opt') || '{}')); } catch (e) { return { text: 1, fx: true, tempo: 1 }; } })();
function applyOpt() {
  document.documentElement.style.setProperty('--ts', OPT.text);
  document.documentElement.style.setProperty('--tempo', OPT.tempo);
  document.body.classList.toggle('nofx', !OPT.fx);
}
function setOpt(k, v) { OPT[k] = v; try { localStorage.setItem('urdgrund_opt', JSON.stringify(OPT)); } catch (e) {} applyOpt(); openHandbuch('optionen'); }
function optionenHTML() {
  const row = (label, k, vals) => `<div class="optrow"><span>${label}</span><span class="optbtns">${vals.map(([v, t]) => `<button class="btn small ${OPT[k] === v ? 'red' : ''}" onclick="setOpt('${k}', ${JSON.stringify(v)})">${t}</button>`).join('')}</span></div>`;
  return row('Textgröße', 'text', [[1, 'Normal'], [1.15, 'Groß'], [1.3, 'Sehr groß']])
    + row('Bewegung (Schnee, Kamerafahrt, Wackeln)', 'fx', [[true, 'An'], [false, 'Aus']])
    + '<p class="note">Gilt nur auf diesem Gerät.</p>'
    + logbuchHTML();
}
function logbuchHTML() {
  if (typeof logbuchZusammenfassung !== 'function') return '';
  const z = logbuchZusammenfassung();
  return `<h3 style="margin-top:1em">Lauf-Logbuch</h3>
    <p>Das Spiel merkt sich auf diesem Gerät deine Kämpfe und Kartenwahl, damit das Balancing besser wird. ${typeof testerAn === 'function' && testerAn() ? 'Es schickt sie dem Entwickler, weil du zugestimmt hast.' : 'Nichts wird verschickt.'}</p>
    <p><b>${z.laeufe}</b> ${z.laeufe === 1 ? "Lauf" : "Läufe"} · <b>${z.kaempfe}</b> Kämpfe · <b>${z.wahlen}</b> Kartenwahlen</p>
    <div class="optrow"><span>Logbuch</span><span class="optbtns"><button class="btn small red" onclick="logbuchExport()">Herunterladen</button><button class="btn small" onclick="logbuchLoeschen()">Löschen</button></span></div>
    <p class="note">Die Datei kannst du zum Auswerten weitergeben.</p>${typeof testerHTML === 'function' ? testerHTML() : ''}`;
}
applyOpt();
function openHandbuch(tab) {
  tab = tab || 'start';
  const list = HANDBUCH.map(h => `<button class="btn small ${h.id === tab ? 'red' : ''}" onclick="openHandbuch('${h.id}')">${h.t}</button>`).join('');
  const sec = HANDBUCH.find(h => h.id === tab);
  const body = tab === 'optionen' ? optionenHTML() : tab === 'begriffe'
    ? Object.values(LEXIKON).filter(t => t.name).map(t => `<details class="lexitem"><summary><b>${t.name}</b> – ${t.kurz}</summary>${t.lang ? `<p>${t.lang}</p>` : ''}</details>`).join('')
    : sec.html;
  closeOverlay('ov-help');
  overlay('ov-help', 'Handbuch', `<div class="helptabs">${list}</div><div class="helpbody">${body}</div>
    <p class="note" style="margin-top:.8em">Das Tutorial kannst du hier neu starten: <button class="btn small" onclick="restartTutorial()">Tutorial neu</button></p>`,
    [{ text: 'Schließen', red: true, action: () => closeOverlay('ov-help') }], true);
}
function restartTutorial() { G.tut = {}; G.tutOff = false; saveGame(); closeOverlay('ov-help'); if (C) renderCombat(); else renderScene(); }

// ---------- Geführtes Tutorial ----------
let COACH = null;
function coach(id, steps) {
  if (!G || G.tutOff) return;
  G.tut = G.tut || {};
  if (G.tut[id] || COACH) return;
  G.tut[id] = true; saveGame();
  COACH = { id, steps, i: 0, ctx: coachCtx() };
  drawCoach();
}
function drawCoach() {
  const old = document.getElementById('coach'); if (old) old.remove();
  if (!COACH) return;
  const s = stage(), st = COACH.steps[COACH.i];
  const el = st.sel ? s.querySelector(st.sel) : null;
  const sr = s.getBoundingClientRect();
  const d = document.createElement('div'); d.id = 'coach';
  let ring = '', boxStyle = 'left:50%;top:50%;transform:translate(-50%,-50%)';
  if (el) {
    const r = el.getBoundingClientRect(), pad = 6;
    const x = r.left - sr.left - pad, y = r.top - sr.top - pad, w = r.width + pad * 2, h = r.height + pad * 2;
    ring = `<div class="coach-ring" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"></div>`;
    const cx = Math.min(Math.max(x + w / 2, sr.width * 0.22), sr.width * 0.78);
    boxStyle = (y + h / 2 > sr.height / 2) ? `left:${cx}px;bottom:${sr.height - y + 10}px;transform:translateX(-50%)` : `left:${cx}px;top:${y + h + 10}px;transform:translateX(-50%)`;
  }
  d.innerHTML = `${el ? ring : '<div class="coach-dim"></div>'}<div class="coach-box panel" style="${boxStyle}">
    <div class="kicker">TUTORIAL · ${COACH.i + 1}/${COACH.steps.length}</div><div class="h">${st.t}</div><p>${st.x}</p>
    <div class="coach-btns"><button class="btn small" id="coach-off">Tutorial aus</button><button class="btn red" id="coach-next">${COACH.i + 1 < COACH.steps.length ? 'Weiter' : 'Verstanden'}</button></div></div>`;
  s.appendChild(d);
  // Fenster immer ganz im Bild halten (sonst ragt es oben, unten oder seitlich heraus)
  const bx = d.querySelector('.coach-box'), br = bx.getBoundingClientRect();
  if (br.top < sr.top + 4) { bx.style.top = '4px'; bx.style.bottom = 'auto'; }
  else if (br.bottom > sr.bottom - 4) { bx.style.top = 'auto'; bx.style.bottom = '4px'; }
  const links = sr.left + 4 - br.left, rechts = sr.right - 4 - br.right;
  if (links > 0 || rechts < 0) bx.style.marginLeft = (links > 0 ? links : rechts) + 'px';
  d.querySelector('#coach-next').onclick = () => { COACH.i++; if (COACH.i >= COACH.steps.length) { COACH = null; d.remove(); } else drawCoach(); };
  // „Tutorial aus“ braucht zwei Tipps, damit ein Fehltipp nicht alles abschaltet
  const off = d.querySelector('#coach-off');
  off.onclick = () => {
    if (!off.dataset.sure) { off.dataset.sure = '1'; off.textContent = 'Wirklich aus?'; return; }
    G.tutOff = true; saveGame(); COACH = null; d.remove(); toast('Tutorial aus. Neu starten über „?“ → Handbuch.');
  };
}
// Ein Hinweis gehört entweder zum Kampf oder zur Welt. Wechselt der Bildschirm, verschwindet er
// und darf beim nächsten passenden Moment noch einmal kommen.
function coachCtx() { return (typeof C !== 'undefined' && C && !C.over) ? 'kampf' : 'welt'; }
function coachRestore() {
  if (!COACH) return;
  if (COACH.ctx !== coachCtx()) {
    if (G.tut) { delete G.tut[COACH.id]; saveGame(); }
    COACH = null; const o = document.getElementById('coach'); if (o) o.remove();
    return;
  }
  drawCoach();
}

const TUTORIAL = {
  ort: [
    { sel: '.pin.start', t: 'Fang bei Torvald an', x: 'Die Schilder im Bild sind Orte und Menschen – tippe sie an. Beginne bei <b>Torvald</b>: Er bringt dir den Kampf bei, ohne Risiko.' }
  ],
  rot: [
    { sel: '#choices .btn.red', t: 'Weiter geht es mit Rot', x: 'Rote Knöpfe bringen die Geschichte voran. Sieh dich ruhig noch um – Gespräche kosten nichts. Unter <b>≡</b> findest du jederzeit das Handbuch.' }
  ],
  kampf: [
    { sel: '.intent', t: 'Was der Gegner vorhat', x: '<b>⚔ 3</b> heißt: Er greift gleich mit 3 an. Gegner antippen zeigt seine nächsten Züge.' },
    { sel: '.orb', t: 'Energie', x: '3 Energie pro Zug. Die Zahl oben links auf einer Karte ist ihr Preis.' },
    { sel: '#hand', t: 'Karten spielen', x: 'Finger auf die Karten legen und wischen: <b>lesen</b>. <b>Angriffe</b> auf den Gegner ziehen, <b>alle anderen</b> nach oben. Oder: zweimal tippen. Block fängt Schaden ab, verfällt aber am Rundenende.' },
    { sel: '.endturn', t: 'Zug beenden', x: 'Fertig? Zug beenden. Du ziehst 5 neue Karten. Mehr brauchst du jetzt nicht.' }
  ],
  karawane: [
    { sel: '.stat.sup', t: 'Die Karawane', x: 'Ab jetzt führst du die Karawane nach Osten. Oben steht dein <b>Brising</b>. Es ist das einzige Geld. Du bekommst es in Kämpfen und gibst es beim Händler aus.' }
  ],
  weg: [
    { t: 'Zwei Wege', x: 'Der harte Weg hat <b>zwei Eliten</b>, der sichere <b>eine Elite und einen Händler</b>. Karten bekommst du nur von Eliten und Händlern.' },
    { sel: '.pin.node', t: 'Stationen', x: '<b>⚔</b> Kampf · <b>☠</b> Elite (schwer, gibt eine Karte) · <b>?</b> Unbekannt · <b>▣</b> Truhe · <b>⚖</b> Händler.' },
    { sel: '#choices', t: 'Weg wählen', x: 'Tippe einen Weg an, dann geht es los.' }
  ],
  nacht: [
    { sel: '#choices', t: 'Die Nacht', x: 'Jede Etappe endet mit dieser Frage. Tippe an, wer außen schläft: Der Schlitten friert durch und hilft dir nicht mehr, bis du ihn auftaust. Oder Kari hält alle warm und zahlt LP.' }
  ],
  tageslicht: [
    { sel: '.daylight', t: 'Tageslicht', x: 'Pro Tag schaffst du <b>zwei Orte</b>. Willst du mehr sehen, bleibst du einen Tag länger. Gespräche an einem Ort sind frei.' }
  ],
  rast: [
    { sel: '#ov-rest .panel', t: 'Rast', x: 'Wähle eins: <b>Heilen</b>, eine Karte <b>entfernen</b> (macht dein Deck stärker) oder – mit Odd – eine Karte <b>verbessern</b>.' }
  ],
  belohnung: [
    { sel: '.reward-row', t: 'Eine neue Karte', x: 'Nach einer Elite wählst du eine Karte oder überspringst. Weniger, aber gute Karten sind oft stärker. <b>Blauer Rand</b> = ungewöhnlich, <b>Gold</b> = selten.' }
  ],
  handel: [
    { sel: '#ov-shop .panel', t: 'Händler', x: 'Bezahlt wird mit <b>Brising</b>: Karten, Relikte, Salbe.' }
  ]
};

// ---------- Text in Seiten ----------
// Lange Szenentexte werden in Seiten geteilt: wenig Text auf einmal, „Weiter ›“ blättert.
// Kein Knopf über dem Text (Endkontrolle 1.3): Reicht der Platz auf kleinen Handys nicht, wird der Text schrittweise kleiner, nie unter 13 px
function textFrei() {
  const t = document.getElementById('scenetext'), s = stage(); if (!t || !s || C) return; const draussen = s.classList.contains('revealing') || s.classList.contains('imgfirst');   // solange das Bild allein steht, ist das Feld noch unter dem Rand
  t.style.fontSize = ''; t.style.lineHeight = '';
  const eng = () => { const r = document.createRange(), S = s.getBoundingClientRect(), B = [...document.querySelectorAll('#choices .btn')].filter(b => b.offsetParent).map(b => b.getBoundingClientRect());
    r.selectNodeContents(t); return [...r.getClientRects()].some(z => z.width > 2 && z.height > 2 && (!draussen && z.bottom > S.bottom + 2 || B.some(b => z.left < b.right && z.right > b.left && z.top < b.bottom - 3 && z.bottom > b.top + 3))); };
  const g = parseFloat(getComputedStyle(t).fontSize); if (!eng()) return;
  t.style.lineHeight = '1.32';
  for (let f = g; f >= 13; f -= .7) { t.style.fontSize = f + 'px'; if (!eng()) return; }
}
function paginateScene(sc, renderChoices) {
  const t = document.getElementById('scenetext'), box = document.getElementById('choices');
  if (!t || !box) return renderChoices();
  const blocks = [...t.children].filter(b => !b.matches('.daylight'));   // Tageslicht steht als Marke oben rechts, nie als eigene Seite
  const s = stage(), town = !!sc.pins;
  const wahl = !town && (sc.choices || []).filter(c => c.kind !== 'ask' && c.kind !== 'back').length > 1;   // unter dem Text stehen noch Entscheidungen: früher umbrechen
  const maxH = s.clientHeight * (town ? 0.22 : wahl ? 0.3 : s.clientHeight < 380 ? 0.37 : 0.4);
  const pages = []; let cur = [], h = 0;
  blocks.forEach(b => {
    const bh = b.getBoundingClientRect().height + 8;
    // Gespräch: jeder Satz ein eigener Bildschirm (Entwickler, 21.12.2026)
    // Takt (Entwickler + Art-Director, 22.12.2026): eine kurze Regiezeile (bis 12 Wörter) bleibt mit der folgenden Rede auf einer Seite
    const kurzeRegie = cur.length === 1 && cur[0].matches('.regie') && cur[0].textContent.trim().split(/\s+/).length <= 12 && b.matches('.quote');
    if (cur.length && !kurzeRegie && (s.classList.contains('gespraech') || s.classList.contains('schluessel') || h + bh > maxH)) { pages.push(cur); cur = []; h = 0; }
    cur.push(b); h += bh;
  });
  if (cur.length) pages.push(cur);
  if (pages.length <= 1) { merkeNamen(); return renderChoices(); }
  let p = 0;
  let show = () => {
    blocks.forEach(b => { b.style.display = 'none'; });
    pages[p].forEach(b => { b.style.display = ''; });
    t.scrollTop = 0;
    box.innerHTML = '';
    if (p < pages.length - 1) {
      // Fußzeile: nur Weiter rechts, kein Zurückblättern (Entwickler, 22.12.2026)
      const fuss = document.createElement('div'); fuss.className = 'zone z-fuss'; box.appendChild(fuss);
      const lu = document.createElement('span'); lu.className = 'z-luecke'; fuss.appendChild(lu);
      const nx = document.createElement('button'); nx.className = 'btn red choice pagebtn weiter'; nx.innerHTML = `Weiter › <span class="meta">Seite ${p + 1} von ${pages.length}</span>`;
      nx.onclick = () => { p++; sfx('page'); show(); }; fuss.appendChild(nx);
      // UX-13: Ein Tipp auf den Text blättert weiter (Begriffe und Knöpfe im Text ausgenommen)
      t.onclick = e => { if (e.target.closest('button, a, [onclick], .term, .kw, details')) return; if (p < pages.length - 1) { p++; sfx('page'); show(); } };
    } else {
      renderChoices();
    }
  };
  const show0 = show; show = () => { show0(); setTimeout(textFrei, 0); if (typeof markiereSprecher === 'function') markiereSprecher(); merkeNamen(); if (town && typeof fitTown === 'function') fitTown(); };   // Textfeld ändert die Höhe: Ortsbild neu einpassen
  show();
}

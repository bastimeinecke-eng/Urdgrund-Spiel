// Geplänkel am Lagerfeuer: kurze Wortwechsel zwischen den Gefährten, mit Humor.
// Jeder Wortwechsel kommt einmal pro Spiel. Bedingung "need" = wer dabei sein muss.
const has = id => id === 'kaelen' || (id === 'andvari' ? G.flags.andvari : id === 'bror' ? G.flags.saved_bror : G.companions.includes(id));
const BANTER = [
  { need: [], when: () => !G.flags.ragna_tot, lines: [['Ragna', 'Wenn ich falle, kriegt Grauhuf meinen Mantel. Der friert schneller als ich.'], ['Astrid', 'Du fällst nicht.'], ['Ragna', 'Sag das dem Pferd. Es glaubt mir nie.']] },
  { need: [], lines: [['Thorgest', 'Ulla, das Feuer ist zu groß. Das sieht man bis Niflheim.'], ['Ulla', 'Gut. Dann sehen sie wenigstens, dass wir es können.'], ['Thorgest', 'Fünfzig Jahre, und sie hat nie einmal Recht gehabt.'], ['Ulla', 'Ich habe dich geheiratet. Da hatte ich Recht. Das hat für fünfzig Jahre gereicht.']] },
  { need: [], lines: [['Eyvind', 'Kári, wie schreibt man deinen Namen?'], ['Kári', 'Warum?'], ['Eyvind', 'Nur so. Für später.']] },
  { need: [], when: () => !G.flags.ragna_tot, lines: [['Gunnar', 'Ragna, könntest du etwas leiser fluchen? Es sind Kinder hier.'], ['Ragna', 'Die Kinder haben gesehen, wie ihr Dorf verbrennt, Gunnar. Die halten meine Wörter aus. Deine Ausreden sind schlimmer.']] },
  { need: [], when: () => G.flags.ragna_tot, lines: [['Halfdan', 'Grauhuf läuft immer noch vorne.'], ['Astrid', 'Er weiß nicht, wo er sonst hin soll.'], ['Halfdan', 'Dann sind wir schon zwei.']] },
  { need: ['bror'], lines: [['Astrid', 'Wir sitzen alle im selben Boot, Bror.'], ['Bror', 'Nein. Ich sitze im Schnee.'], ['Astrid', 'Das ist eine Redensart.'], ['Bror', 'Dann ist sie falsch. Ich habe nachgesehen. Kein Boot.']] },
  { need: ['odr'], lines: [['Odr', 'Die Eule hat ausgerechnet, wie wahrscheinlich es ist, dass wir den Spiegel-See erreichen.'], ['Kári', 'Und?'], ['Odr', 'Sie hat danach eine Stunde nichts gesagt. Ich deute das als Takt.']] },
  { need: ['andvari'], lines: [['Andvari', '„Tag zweiundzwanzig. Der Junge hat wieder entschieden. Die Hälfte der Leute ist dafür, die andere Hälfte ist zu müde, um dagegen zu sein.“'], ['Kári', 'Das schreibst du auf?'], ['Andvari', 'Ich schreibe auf, was stimmt. Ihr sollt es später nicht schöner erzählen können.']] },
  { need: ['bror'], when: () => !G.flags.gunnar_weg, lines: [['Gunnar', 'Der Riese isst für zehn.'], ['Bror', 'Ich bin auch so groß wie zehn.'], ['Gunnar', 'Aber er arbeitet nicht für zehn.'], ['Bror', 'Du isst für zwei und arbeitest für keinen. Ich habe nachgezählt.']] },
  { need: ['astrid'], lines: [['Astrid', 'Du schläfst mit dem Speer im Arm, Junge.'], ['Kári', 'Torvald hat das auch gemacht.'], ['Astrid', 'Torvald hat auch mit offenem Mund geschnarcht. Du musst nicht alles übernehmen.']] },
  { need: ['astrid'], lines: [['Kári', 'Astrid, hattest du je Angst?'], ['Astrid', 'Jeden Tag seit zweiundzwanzig Jahren.'], ['Kári', 'Man sieht es dir nicht an.'], ['Astrid', 'Dafür ist der Helm da.']] },
  { need: ['bror'], lines: [['Bror', 'Warum haben eure Kinder so viele Fragen?'], ['Kári', 'Haben eure keine?'], ['Bror', 'Doch. Aber wir haben hundert Jahre Zeit, sie zu stellen. Eure stellen alle auf einmal.']] },
  { need: ['bror', 'astrid'], lines: [['Astrid', 'Bror. Du sitzt auf meinem Schild.'], ['Bror', 'Ich dachte, das ist ein Teller.'], ['Astrid', 'Er ist jetzt ein Teller.']] },
  { need: ['bror', 'astrid'], lines: [['Bror', 'Astrid, warum lachst du nie?'], ['Astrid', 'Ich lache.'], ['Bror', 'Wann?'], ['Astrid', 'Innerlich. Seit 1. Wintermond. Es ist sehr laut da drin.']] },
  { need: ['odr'], lines: [['Odr', 'Die Eule sagt, wir haben noch Vorräte für genau so viele Tage, wie du denkst. Minus einen.'], ['Kári', 'Warum minus einen?'], ['Odr', 'Weil Bror nachts isst.']], when: () => G.flags.saved_bror },
  { need: ['odr', 'astrid'], lines: [['Astrid', 'Kann dein Vogel auch etwas Nützliches?'], ['Odr', 'Er misst Temperatur, Luftdruck und die Lügen von Nornen-Priesterinnen.'], ['Astrid', 'Und Fische fangen?'], ['Odr', '… Ich arbeite daran.']] },
  { need: ['odr', 'bror'], lines: [['Bror', 'Kleiner Mann, darf ich die Eule halten?'], ['Odr', 'Das letzte Mal, als ein Riese etwas Feines gehalten hat, hieß es danach „Grus“.'], ['Bror', 'Ich halte sie ganz sanft.'], ['Odr', '… Ein Finger. Ein einziger.']] },
  { need: ['odr', 'bror'], lines: [['Odr', 'Wie alt bist du eigentlich, Bror?'], ['Bror', 'Sechzig.'], ['Odr', 'Ich auch.'], ['Bror', 'Du bist sehr klein für sechzig.'], ['Odr', 'Und du bist sehr jung für einen Berg.']] },
  { need: ['andvari', 'bror'], lines: [['Andvari', 'Bei allen Ambossen. Ein Riese. Am selben Feuer.'], ['Bror', 'Und eine Made. Am selben Feuer.'], ['Andvari', '…'], ['Bror', '…'], ['Andvari', 'Du hast Ruß auf der Nase.'], ['Bror', 'Du auch.']] },
  { need: ['andvari', 'odr'], lines: [['Andvari', 'Ein Norne. Der Tag wird ja immer besser.'], ['Odr', 'Ich bin verbannt.'], ['Andvari', 'Warum?'], ['Odr', 'Ich habe Verðandis Zahlen nachgerechnet.'], ['Andvari', 'Hm.'], ['Andvari', 'Willst du einen Schluck? Er ist vierzig Jahre alt. Wie mein Groll.']] },
  { need: ['andvari', 'astrid'], lines: [['Astrid', 'Wie habt ihr vierzig Jahre allein da unten überlebt?'], ['Andvari', 'Pilze, Leuchtfische und schlechte Laune.'], ['Astrid', 'Das klingt nach Skjoldvik im Winter.'], ['Andvari', 'Dann hätten wir uns gut verstanden.']] },
  { need: ['andvari'], lines: [['Kári', 'Was schreibst du da?'], ['Andvari', 'Eure Geschichte. Für später.'], ['Kári', 'Was steht über mich drin?'], ['Andvari', '„Groß, ungeschickt, hat ein Feuer in der Brust und keinen Plan.“ Ich überarbeite noch.']] },
  { need: ['astrid'], when: () => G.flags.took_loki, lines: [['Astrid', 'Der Fremde aus Hrafnvik. Was hast du ihm versprochen?'], ['Kári', 'Nichts.'], ['Astrid', 'Mit Loki macht man keine Geschäfte über nichts. Nichts ist das Teuerste, was er verkauft.']] },
  { need: ['astrid'], when: () => G.flags.nifl_kind, lines: [['Kári', 'Das Mädchen aus Niflheim schläft neben Halfdans Wagen.'], ['Astrid', 'Ich weiß. Sie hat ihm heute Nacht die Decke über die Füße gezogen.'], ['Kári', 'Und?'], ['Astrid', 'Und nichts. Er hat sie gelassen.']] }
];
function nextBanter() {
  G.banter = G.banter || [];
  const i = BANTER.findIndex((b, k) => !G.banter.includes(k) && b.need.every(has) && (!b.when || b.when()));
  if (i < 0) return '';
  G.banter.push(i);
  return `<div class="banter"><div class="kicker">AM FEUER</div>${BANTER[i].lines.map(([w, t]) => `<p><b>${w}:</b> ${t}</p>`).join('')}</div>`;
}

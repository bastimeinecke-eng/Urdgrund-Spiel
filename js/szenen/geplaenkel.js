// Geplänkel am Lagerfeuer: kurze Wortwechsel zwischen den Gefährten, mit Humor.
// Jeder Wortwechsel kommt einmal pro Spiel. Bedingung "need" = wer dabei sein muss.
const has = id => id === 'kaelen' || (id === 'andvari' ? G.flags.andvari : id === 'bror' ? G.flags.saved_bror : G.companions.includes(id));
const BANTER = [
  { need: [], when: () => !G.flags.ragna_tot, lines: [['Dagny', 'Wenn ich falle, kriegt Grauhuf meinen Mantel. Der friert schneller als ich.'], ['Astrid', 'Du fällst nicht.'], ['Dagny', 'Sag das dem Pferd. Es glaubt mir nie.']] },
  { need: [], when: () => G.flags.lager_l1, lines: [['Ivar', 'Inga, das Feuer ist zu groß. Das sieht man bis Niflheim.'], ['Inga', 'Gut. Dann sehen sie wenigstens, dass wir es können.'], ['Ivar', 'Fünfzig Jahre, und sie hat nie einmal Recht gehabt.'], ['Inga', 'Ich habe dich geheiratet. Da hatte ich Recht. Das hat für fünfzig Jahre gereicht.']] },
  // Designrunde Schlangengift 22.12.2026 (Brown, Tolkien): nur wenn Loki mitreist und das Gift im Deck liegt
  { need: [], when: () => G.flags.took_loki && (G.deck || []).some(k => k.id === 'schlangengift'), lines: [['Loki', 'Mein Sohn. Vierzig Jahre erstarrt und immer noch nützlicher als Thor.'], ['Kari', 'Du hast nie von ihm erzählt.'], ['Loki', 'Du hast nie nach ihm gefragt. Wie alle.'], ['Kari', 'Die Schuppe brennt nicht, wenn ich glühe.'], ['Loki', 'Wenigstens einer in der Familie hält etwas aus.']] },
  { need: [], lines: [['Nils', 'Kari, wie schreibt man deinen Namen?'], ['Kari', 'Warum?'], ['Nils', 'Nur so. Für später.']] },
  { need: [], when: () => !G.flags.ragna_tot, lines: [['Gunnar', 'Dagny, könntest du etwas leiser fluchen? Es sind Kinder hier.'], ['Dagny', 'Die Kinder haben gesehen, wie ihr Dorf verbrennt, Gunnar. Die halten meine Wörter aus. Deine Ausreden sind schlimmer.']] },
  { need: [], when: () => G.flags.ragna_tot, lines: [['Jon', 'Grauhuf läuft immer noch vorne.'], ['Astrid', 'Er weiß nicht, wo er sonst hin soll.'], ['Jon', 'Dann sind wir schon zwei.']] },
  { need: ['bror'], lines: [['Astrid', 'Wir sitzen alle im selben Boot, Bror.'], ['Bror', 'Nein. Ich sitze im Schnee.'], ['Astrid', 'Das ist eine Redensart.'], ['Bror', 'Dann ist sie falsch. Ich habe nachgesehen. Kein Boot.']] },
  { need: ['odr'], lines: [['Odd', 'Die Eule hat ausgerechnet, wie wahrscheinlich es ist, dass wir den Spiegel-See erreichen.'], ['Kari', 'Und?'], ['Odd', 'Sie hat danach eine Stunde nichts gesagt. Ich deute das als Takt.']] },
  { need: ['andvari'], lines: [['Andvari', '„Tag zweiundzwanzig. Der Junge hat wieder entschieden. Die Hälfte der Leute ist dafür, die andere Hälfte ist zu müde, um dagegen zu sein.“'], ['Kari', 'Das schreibst du auf?'], ['Andvari', 'Ich schreibe auf, was stimmt. Ihr sollt es später nicht schöner erzählen können.']] },
  { need: ['bror'], when: () => !G.flags.gunnar_weg, lines: [['Gunnar', 'Der Riese isst für zehn.'], ['Bror', 'Ich bin auch so groß wie zehn.'], ['Gunnar', 'Aber er arbeitet nicht für zehn.'], ['Bror', 'Du isst für zwei und arbeitest für keinen. Ich habe nachgezählt.']] },
  { need: ['astrid'], lines: [['Astrid', 'Du schläfst mit dem Speer im Arm, Junge.'], ['Kari', 'Torvald hat das auch gemacht.'], ['Astrid', 'Torvald hat auch mit offenem Mund geschnarcht. Du musst nicht alles übernehmen.']] },
  { need: ['astrid'], lines: [['Kari', 'Astrid, hattest du je Angst?'], ['Astrid', 'Jeden Tag seit zweiundzwanzig Jahren.'], ['Kari', 'Man sieht es dir nicht an.'], ['Astrid', 'Dafür ist der Helm da.']] },
  { need: ['bror'], lines: [['Bror', 'Warum haben eure Kinder so viele Fragen?'], ['Kari', 'Haben eure keine?'], ['Bror', 'Doch. Aber wir haben hundert Jahre Zeit, sie zu stellen. Eure stellen alle auf einmal.']] },
  { need: ['bror', 'astrid'], lines: [['Astrid', 'Bror. Du sitzt auf meinem Schild.'], ['Bror', 'Ich dachte, das ist ein Teller.'], ['Astrid', 'Er ist jetzt ein Teller.']] },
  { need: ['bror', 'astrid'], lines: [['Bror', 'Astrid, warum lachst du nie?'], ['Astrid', 'Ich lache.'], ['Bror', 'Wann?'], ['Astrid', 'Innerlich. Seit 1. Wintermond. Es ist sehr laut da drin.']] },
  { need: ['odr'], lines: [['Odd', 'Die Eule sagt, wir haben noch Vorräte für genau so viele Tage, wie du denkst. Minus einen.'], ['Kari', 'Warum minus einen?'], ['Odd', 'Weil Bror nachts isst.']], when: () => G.flags.saved_bror },
  { need: ['odr', 'astrid'], lines: [['Astrid', 'Kann dein Vogel auch etwas Nützliches?'], ['Odd', 'Er misst Temperatur, Luftdruck und die Lügen von Nornen-Priesterinnen.'], ['Astrid', 'Und Fische fangen?'], ['Odd', '… Ich arbeite daran.']] },
  { need: ['odr', 'bror'], lines: [['Bror', 'Kleiner Mann, darf ich die Eule halten?'], ['Odd', 'Das letzte Mal, als ein Riese etwas Feines gehalten hat, hieß es danach „Grus“.'], ['Bror', 'Ich halte sie ganz sanft.'], ['Odd', '… Ein Finger. Ein einziger.']] },
  { need: ['odr', 'bror'], lines: [['Odd', 'Wie alt bist du eigentlich, Bror?'], ['Bror', 'Sechzig.'], ['Odd', 'Ich auch.'], ['Bror', 'Du bist sehr klein für sechzig.'], ['Odd', 'Und du bist sehr jung für einen Berg.']] },
  { need: ['andvari', 'bror'], lines: [['Andvari', 'Bei allen Ambossen. Ein Riese. Am selben Feuer.'], ['Bror', 'Und eine Made. Am selben Feuer.'], ['Andvari', '…'], ['Bror', '…'], ['Andvari', 'Du hast Ruß auf der Nase.'], ['Bror', 'Du auch.']] },
  { need: ['andvari', 'odr'], lines: [['Andvari', 'Ein Norne. Der Tag wird ja immer besser.'], ['Odd', 'Ich bin verbannt.'], ['Andvari', 'Warum?'], ['Odd', 'Ich habe Verdandis Zahlen nachgerechnet.'], ['Andvari', 'Hm.'], ['Andvari', 'Willst du einen Schluck? Er ist vierzig Jahre alt. Wie mein Groll.']] },
  { need: ['andvari', 'astrid'], lines: [['Astrid', 'Wie habt ihr vierzig Jahre allein da unten überlebt?'], ['Andvari', 'Pilze, Leuchtfische und schlechte Laune.'], ['Astrid', 'Das klingt nach Skjoldvik im Winter.'], ['Andvari', 'Dann hätten wir uns gut verstanden.']] },
  { need: ['andvari'], lines: [['Kari', 'Was schreibst du da?'], ['Andvari', 'Eure Geschichte. Für später.'], ['Kari', 'Was steht über mich drin?'], ['Andvari', '„Groß, ungeschickt, hat ein Feuer in der Brust und keinen Plan.“ Ich überarbeite noch.']] },
  { need: ['astrid'], when: () => G.flags.took_loki, lines: [['Astrid', 'Der Fremde aus Hrafnvik. Was hast du ihm versprochen?'], ['Kari', 'Nichts.'], ['Astrid', 'Mit Loki macht man keine Geschäfte über nichts. Nichts ist das Teuerste, was er verkauft.']] },
  { need: ['astrid'], when: () => G.flags.nifl_kind, lines: [['Kari', 'Das Mädchen aus Niflheim schläft neben Jons Schlitten.'], ['Astrid', 'Ich weiß. Sie hat ihm heute Nacht die Decke über die Füße gezogen.'], ['Kari', 'Und?'], ['Astrid', 'Und nichts. Er hat sie gelassen.']] }
];
function nextBanter() {
  G.banter = G.banter || [];
  const i = BANTER.findIndex((b, k) => !G.banter.includes(k) && b.need.every(has) && (!b.when || b.when()));
  if (i < 0) return '';
  G.banter.push(i);
  return `<div class="banter"><div class="kicker">AM FEUER</div>${BANTER[i].lines.map(([w, t]) => `<p><b>${w}:</b> ${t}</p>`).join('')}</div>`;
}

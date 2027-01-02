// Nils' Rinde – „Wer ist wer“ (Art-Director 22.12.2026, Autorenrunde: alle fünf dafür).
// Nils (9, Jons Enkel) schreibt auf, wer zur Karawane gehört und wem sie begegnet.
// Ein Eintrag erscheint erst, wenn Kari die Figur kennt: Sie hat auf einer gezeigten Seite mit Namen gesprochen
// oder wurde fett genannt (G.kennt, gesetzt in merkeNamen). bekannt() überschreibt das. Tote werden durchgestrichen.
// gruppe: 'karawane' | 'unterwegs' | 'gegen' (darf eine Funktion sein, wenn jemand die Seite wechselt).
// rolle: zwei, drei Wörter, was Kari weiß (kein Spoiler). satz: ein Satz in Nils' Stimme.
const RINDE = [
  { name: 'Torvald', gruppe: 'karawane', rolle: 'Speermeister', satz: () => G.station > 0 || G.route || G.flags.akt2 ? 'Hat den Speer runtergenommen. Ich war dabei. Ich weiß nicht, warum.' : 'Sagt drei Wörter am Tag. Kari kriegt zwei davon.', tot: () => G.station > 0 || !!G.route || !!G.flags.akt2 },
  { name: 'Leif', gruppe: 'karawane', rolle: 'Torvalds Lehrling', bekannt: () => !v14() && !!(G.kennt || {}).Leif, satz: 'Hat zwölf Jahre geübt. Den Speer hat Kari. Er sagt, das ist ihm gleich.' },
  { name: 'Jon', gruppe: 'karawane', rolle: 'Heiler', satz: 'Mein Großvater. Allen sagt er, es wird schon. Mir sagt er, schreib es auf.' },
  { name: 'Gunnar', gruppe: 'karawane', rolle: 'Ältester', satz: () => G.flags.akt2 ? 'Ist im Warmen geblieben. Seinen Becher hat er mitgenommen. Unseren auch.' : 'Passt auf das Essen auf. Das Essen passt besser auf ihn auf.' },
  { name: 'Astrid', gruppe: 'karawane', rolle: 'Schildmutter', satz: 'Vierzig Winter auf der Mauer. Wenn sie schläft, steht sie immer noch.' },
  { name: 'Bror', gruppe: 'karawane', rolle: 'Jotunn, noch jung', satz: 'Ich hab gefragt, wie man ihn schreibt. Er hat gesagt: groß.' },
  { name: 'Odd', gruppe: 'karawane', rolle: 'Mühlenmeister', satz: 'Redet mit einer Eule aus Blech. Die Eule zählt alles. Sie verzählt sich nie.' },
  { name: 'Runa', gruppe: 'karawane', rolle: 'Rechnerin der Nornen', satz: 'Kann ausrechnen, wann wir alle tot sind. Sie sagt es keinem. Nett von ihr.' },
  { name: 'Der Händler', gruppe: 'unterwegs', rolle: 'Rabenbucht', satz: 'Hat gesagt, er hat nichts. Dafür hatte er viele Kisten.' },
  { name: 'Loki', gruppe: 'unterwegs', rolle: 'Der Fremde', satz: 'Wollte wissen, ob ich ihn mit K schreibe. Großvater sagt, gar nicht.' },
  { name: 'Dagny', gruppe: 'unterwegs', rolle: 'Schlittenführerin', satz: () => !G.flags.ragna_tot ? 'Kennt Wörter, die ich nicht aufschreiben darf. Ich hab schon elf.' : G.flags.grauhuf ? 'Grauhuf trägt ihren Mantel. Er passt ihm nicht. Er behält ihn trotzdem an.' : 'Grauhuf läuft immer noch vorne. Dem hat es keiner gesagt.', tot: () => !!G.flags.ragna_tot },
  { name: 'Verdandi', gruppe: 'unterwegs', rolle: 'Norne · Spiegel-See', satz: 'Hat uns gezählt, ohne hinzugucken. Es hat gestimmt.' },
  { name: 'Andvari', gruppe: 'unterwegs', rolle: 'Zwerg · Chronist', satz: 'Schreibt auch alles auf. Er ist älter als Großvater, und der ist schon alt.' },
  { name: 'Freya', gruppe: 'unterwegs', rolle: 'Kapitänin · Sturmtöchter', satz: 'Bei ihr hängen Ruder an der Wand, mit Namen drauf. Das ist auch eine Liste.' },
  { name: 'Pelle', gruppe: 'unterwegs', rolle: 'Ylvas Bruder', satz: 'Ist zwölf und vergisst Wörter. Ich hab welche übrig, wenn er will.' },
  { name: 'Maren', gruppe: 'unterwegs', rolle: 'Heilerin · Niflheim', satz: 'Hat sich vor eine Armbrust gestellt und Nein gesagt. Ganz leise.' },
  { name: 'Hrimnir', gruppe: 'gegen', rolle: 'Herr der Kessel', satz: 'Er wiegt Menschen. Ich hab gefragt, womit. Da hat Großvater Rinde gekocht.' },
  { name: 'Egil', gruppe: 'gegen', rolle: 'Hrimnirs Waffenmeister', satz: 'Hat gesagt, wir stehen wie Schafe. Ich hab noch nie ein Schaf gesehen.' },
  { name: 'Ylva', gruppe: 'gegen', rolle: 'Hrimnirs Bannerträgerin', satz: 'Kann schießen. Tut es aber nicht immer. Das schreib ich mal dazu.' },
  { name: 'Viggo', gruppe: 'gegen', rolle: 'Torvalds Bruder', satz: () => G.a2 && G.a2.vg >= 10 ? 'Karis Vater. Er ist hinausgegangen. Großvater sagt, das ist nicht dasselbe wie weg.' : 'Karis Vater. Kari wusste es nicht. Er schon.' },
  { name: 'Nils', gruppe: 'karawane', rolle: 'schreibt das hier', satz: 'Ich. Großvater sagt, man schreibt sich nicht selber auf. Einer muss es ja machen.', bekannt: () => !!(G.kennt || {}).Nils || G.station > 0 }
];

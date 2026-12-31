// Karma (Entwickler, 25./26.12.2026): „wirklich nur im Hintergrund, die Enden errechnen durch die Taten“, dazu alle neuen Entscheidungen.
// Drei verdeckte Waagschalen [Wärme, Namen, Bund]. Der Spieler sieht nie etwas davon. Gerechnet wird erst am Stumpf, vorher ändert es nichts.
// Grundtabelle vom Story-Chat (docs/story/texte_fuer_bau/E-72_karawane.md, enden.py). Mit * markiert: vom Bau ergänzt. Neue Entscheidung = neue Zeile hier. Fehlt eine Tat, zählt sie 0.
const TATEN_START = [3, 1, 1], f$ = k => () => G.flags[k];
const TATEN = [
  ['Totenwache für Torvald', () => G.flags.totenwache === undefined ? null : G.flags.totenwache ? 'gehalten' : 'weiter', { gehalten: [-1, 1, 0], weiter: [1, -1, 0] }],
  ['Der letzte Schlitten am Südhang', f$('ylva'), { verschont: [-1, 0, 1], geschossen: [1, 0, -1] }],
  ['Der Sturm', f$('a2_sturm'), { umgekehrt: [-2, 0, 1], weiter: [2, -1, -3] }],
  ['Platz am Rohr', f$('a2_rohrplatz'), { kinder: [0, 0, 1], kranke: [-1, 0, 1], alte: [0, 1, 0] }],
  ['Bror unter dem Fels', f$('bror_preis'), { vorraete: [-1, 0, 1], waerme: [-1, 0, 1], menschen: [-1, -1, 1] }],
  ['Geister-Kuppel', f$('kuppel'), { gepluendert: [1, -1, -1], verschont: [-1, 1, 0] }],
  ['Gunnars Säcke', f$('gunnar_saecke'), { blossgestellt: [0, 1, -1], schuldet: [0, -1, 1] }],
  ['Soren', f$('soren'), { gestaendnis: [0, 1, 0], angeklagt: [0, 1, -1], gelassen: [0, -1, 0] }],
  ['Das Mädchen aus Niflheim', () => G.flags.nifl_kind && 'aufgenommen', { aufgenommen: [-1, 0, 1] }],
  ['Die Pfähle in Windheim', f$('pfaehle'), { verbrannt: [1, -1, 0], stehen: [-1, 1, 0] }],
  ['Das Tor im Fels', f$('kamm_tor'), { offen: [-1, 0, 1], zu: [1, 0, -1] }],
  ['Die Namen der Nachtschicht', f$('zwerg_namen'), { alle: [0, 1, 0], '412': [0, 0, 0] }],
  ['Astrid am See', f$('astrid_see'), { gehoert: [0, 1, 1], zieh: [0, 0, -1] }],
  ['Die Tafel mit den Kindernamen', f$('ylva_tafel'), { genommen: [0, 1, 0], haengt: [0, 0, 0] }],
  ['Flucht vom Spiegel-See', f$('see_flucht'), { nacht: [1, 0, -1], morgen: [-1, 0, 1] }],
  ['Aquädukt', () => G.flags.a2_gedaempft === undefined ? null : G.flags.a2_gedaempft ? 'gedämpft' : 'gekämpft', { 'gedämpft': [-1, 0, 1], 'gekämpft': [1, 0, -1] }],
  ['Das Harz der Asen', f$('a2_harz'), { getrunken: [1, 0, -1], zurueck: [-1, 1, 0], runa: [0, 0, 1] }],
  ['Lokis Pfad', () => G.flags.a2_loki_pfad && 'genommen', { genommen: [2, -1, 0] }],
  ['Jons Namen aus dem Moor', () => G.flags.a2_namen_halfdan && 'zurückgeschrieben', { 'zurückgeschrieben': [-1, 2, 0] }],
  ['Pelle in der Höhle', f$('a2_toke'), { gerettet: [-2, 0, 2], stabil: [-1, 0, 1], fieber: [1, 0, -1] }],
  ['Astrid und die Fackel', f$('a2_astrid'), { geschuetzt: [0, -1, 1], freja: [0, 1, 0], verurteilt: [0, 1, -2] }],
  ['Freyas Preis', f$('a2_freja'), { vertrauen: [-1, 0, 1], versprochen: [1, -1, 0], pfand: [0, 0, 1] }],
  ['Karis Plan', f$('a2_plan'), { alle: [0, 1, 1], wenige: [0, 0, 0], allein: [0, -1, -1], keiner: [0, -1, -1] }],
  ['Karis letzter Stand', f$('a2_stand'), { lange: [0, 0, 1], kurz: [0, 0, 0] }],
  ['Einen Helden zurückgeholt', f$('held_geholt'), { getragen: [-1, 0, 1], bezahlt: [0, 0, 1] }],
  ['Wem Ylva es sagt', f$('a3_bruch'), { astrid: [0, 0, 1], runa: [0, 0, 1], heimlich: [0, -1, -1] }],
  ['Die Nachhut', f$('a3_nachhut'), { verschont: [0, 0, 1], getoetet: [0, -1, -1] }],
  ['Nils’ erster Eintrag', f$('ey_eintrag'), { nahm: [0, 1, 0], ging: [0, 0, 0], leer: [0, -1, 0] }],
  // Akt III ab der Grube und Akt IV (E-91)
  ['Schreibt Nils Gunnars Satz auf?', f$('ey_gunnar'), { diktiert: [0, -1, 0], verweigert: [0, 1, 0] }],
  ['Die Fremden am Rand', f$('a3_kreis'), { offen: [-1, 0, 1], zu: [1, 0, -1] }],
  ['Hrimnir am Boden', f$('a3_hrimnir'), { verschont: [0, 0, 0], gezeigt: [0, 1, 0] }],
  ['Hrimnirs Mantel', f$('a3_mantel'), { zugedeckt: [0, 1, 1], ari: [1, 0, 0], taschen: [1, 0, -1] }],
  ['Die Menge in der Grube', f$('a3_menge'), { zurueck: [0, 0, -1], stehen: [-1, 0, 1], armbrust: [1, 0, -1] }],
  ['Gunnar', f$('a3_gunnar'), { angeklagt: [0, 1, -1], geduldet: [0, -1, 0], entlarvt: [0, 1, 0] }],
  ['Teilen mit der Grube', f$('a3_teilen'), { alles: [-2, 0, 2], kinder: [-1, 0, 1], nichts: [2, -1, -2] }],
  ['Brief an Verdandi', f$('a3_brief'), { einladung: [0, 0, 1], vorwurf: [0, 0, -1] }],
  ['Runas Hand', f$('a3_runa'), { nah: [0, 1, 0], still: [0, 0, 0] }],
  ['Pelle am Totenfluss', f$('a3_faehrmann'), { abgelehnt: [0, 1, 0], gefragt: [0, 1, 1], gegriffen: [0, -1, 0] }],
  ['Wer fährt zuletzt?', f$('a4_reihe'), { kranke: [1, 0, -1], kueste: [-1, 0, 0], niflheim: [-1, 0, 0], vanen: [-1, 0, 0] }],
  ['Freyas Verrat', f$('a4_freja'), { vergeben: [0, 1, 0], verbannt: [0, 0, -1], hingerichtet: [1, 0, -2] }],
  ['Kalte Nacht am Stumpf', f$('a4_feuer'), { waffen: [1, 0, 0], werkbank: [1, 0, 0], nichts: [-1, 1, -1] }],
  ['Verdandi', f$('a4_verdandi'), { geht: [0, 0, 0], bleibt: [1, 0, 0] }],
  ['Egils Frage', f$('a4_antwort'), { platz: [0, 0, -1], wahrheit: [1, 0, 1], luege: [-2, 0, 0] }],
  ['Loslassen', f$('a4_letzte_nacht'), { los: [0, 0, 0], fest: [1, 0, -1] }],
];
// Jede Triage zählt einzeln. Losen ist neutral (Entwickler: „Karma neutral“)
const TATEN_TRIAGE = { getragen: [-1, 0, 1], frei: [0, 1, 0], alte: [1, 0, -1], kinder: [1, -1, -2], neue: [1, 0, -2], los: [0, 0, 0] };
function tatenListe() {
  const L = []; TATEN.forEach(([name, wert, T]) => { const w = wert(); if (w && T[w]) L.push({ name, wahl: w, d: T[w] }); });
  ((G.treck && G.treck.weg) || []).forEach(x => { if (TATEN_TRIAGE[x.wer]) L.push({ name: 'Triage', wahl: x.wer, d: TATEN_TRIAGE[x.wer] }); }); return L;
}
function karma() { return tatenListe().reduce((s, t) => s.map((v, i) => v + t.d[i]), TATEN_START.slice()); }
function endeAusTaten(kreis = true, k = karma()) {   // Reihenfolge zählt: das Schlimmste zuerst
  const [w, n, b] = k; return !kreis || b <= -11 ? 'Die Eiserne Flamme' : w <= -11 ? 'Das Verblassen' : n <= -5 ? 'Das Vergessen' : b <= -3 ? 'Asche und Krone' : w <= -3 ? 'Der neue Faden, Wintergräber' : 'Der neue Faden';
}

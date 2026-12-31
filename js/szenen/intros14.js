// T-59 (E-83, Punkt 1; freigegeben 26.12.2026): Jeder Ort in Akt I beginnt mit einer Sequenz, danach steht der Merkkasten oben auf der Ortsseite. Nur neue Läufe (v14). Windheim, Nebel-Kamm und Zwergenhall: js/szenen/akt1_neu14.js.
// Wichtige Figuren trifft man immer: Loki in Rabenbucht, Odd in Windheim, Andvari in Zwergenhall (jetzt Pflicht). Alles gilt auch beim Überspringen.
// Sätze: werkzeuge/gemini/regie/szenen.js (17 bis 22). Merkkästen wörtlich aus docs/story/texte_fuer_bau/E-83_intros_akt1.md.
const MERK14 = {
  skjoldvik: 'In Kari steckt der Keim, er wärmt das Tal. Draußen frieren alle anderen. Astrid glaubt, dass jemand kommt.',
  hrafnvik: 'Rabenbucht wurde von Grünfjord verstoßen und hilft euch trotzdem. <b>Euer Ziel: der Stumpf des alten Weltenbaums. Dort wollt ihr den Keim pflanzen.</b>',
  kluft: 'Bror ist ein junger Riese. Sein Volk hat ihn verjagt, weil er ein Menschenkind gewärmt hat. Er zieht mit euch.',
  vindheimr: 'Am Spiegel-See regiert Verdandi. Sie hat Wärme, aber nicht für alle. Euer Weg zum Stumpf führt dort vorbei. Odd hat früher für sie gearbeitet und zieht jetzt mit euch.',
  nebelkamm: 'Die Nornen haben ihre eigenen Leute hier oben aufgegeben.',
  nida: 'Verdandi ließ die Stadt fluten, um den Weltenbaum zu retten. Sie hatte gewarnt, aber Andvari verschwieg den Brief. Er zieht jetzt mit euch. Als Nächstes kommt der Spiegel-See.' };
const introDa = o => !!(G.flags.intro14 && G.flags.intro14[o]), introWar = o => { (G.flags.intro14 = G.flags.intro14 || {})[o] = true; };
// Wer mitten im Ort gespeichert hat, bekommt kein Intro mehr nachgereicht
const introFaellig = (o, schonHier) => v14() && !introDa(o) && !schonHier();
function mitMerk(o, sc) {   // Der Merkkasten ersetzt den ersten Absatz: Beides zusammen passt nicht aufs Handy
  if (!v14() || !introDa(o)) return sc;
  sc.html = `<p class="merk14">${MERK14[o]}</p>` + String(sc.html).replace(/^\s*<p>[\s\S]*?<\/p>/, ''); return sc;
}
function oddDabei() {
  if (G.companions.includes('odr')) return;
  G.companions.push('odr'); if (!G.factions.includes('nornen')) G.factions.push('nornen'); gainCard('gef_odr', false, { where: 'Windheim' });
  addChronik('Windheim: Odd schließt sich mit seiner Uhrwerk-Eule an.');
}
function andvariDabei() {
  if (G.flags.andvari) return;
  G.flags.andvari = true; G.companionsLore = (G.companionsLore || []).concat('andvari'); addChronik('Zwergenhall: Der letzte Zwerg schließt sich der Karawane an. Er will berichten.');
}
const intro = (ort, id, schonHier, danach) => { const alt = SCENES[ort + (ort === 'nebelkamm' ? '_arrival' : '_hub')], name = ort + (ort === 'nebelkamm' ? '_arrival' : '_hub');
  SCENES[name] = () => introFaellig(ort, schonHier) ? { ...regie(id), ende: () => { introWar(ort); if (danach) danach(); saveGame(); go(name); } } : mitMerk(ort, alt()); };
intro('skjoldvik', '17_gruenfjord', () => G.visited.torvald_hub || G.visited.torvald_train);
intro('nida', '22_zwergenhall', () => G.flags.andvari || G.visited.nida_halle || G.visited.andvari, andvariDabei);
// Rabenbucht: Lokis Angebot gehört zur Sequenz. Überspringen führt zur Wahl
{ const alt = SCENES.hrafnvik_hub; SCENES.hrafnvik_hub = () => {
    if (introFaellig('hrafnvik', () => G.visited.loki || G.flags.soren || G.flags.rest_h)) {
      const fertig = () => { introWar('hrafnvik'); G.visited.loki = true; addKnowledge('loki_pakt'); };
      return regie('18_rabenbucht', { optionen: [
        { meta: 'Karte: Seidr-Schlupfloch · Loki fordert später einen Preis', ziel: 'hrafnvik_hub', act: () => { fertig(); G.flags.took_loki = true; gainCard('schlupfloch', false, { where: 'Rabenbucht, Lokis Pakt' }); if (!G.factions.includes('loki')) G.factions.push('loki'); addChronik('Rabenbucht: Pakt mit Loki, einem gebrochenen Jotunn.'); } },
        { meta: 'Du schuldest ihm nichts', ziel: 'hrafnvik_hub', act: fertig } ] }); }
    const sc = mitMerk('hrafnvik', alt()); if (introDa('hrafnvik')) sc.pins = sc.pins.filter(p => !/Nebelsteg/.test(p.label)); return sc; }; }
// Kluft: vier Bilder vor Bror, dann seine Sequenz wie bisher
{ const alt = SCENES.kluft_arrival; SCENES.kluft_arrival = () => { const r = alt(); if (!introFaellig('kluft', () => G.flags.bror_preis)) return r; introWar('kluft'); r.sequenz = regie('19_kluft').sequenz.concat(r.sequenz); return r; };
  const h = SCENES.kluft_hub; SCENES.kluft_hub = () => mitMerk('kluft', h()); }
// Zwergenhall ist Pflicht: Am Kraterspalt gibt es kein Vorbeigehen
{ const k = EVENTS.kraterspalt, alt = k.run; k.run = () => { const sc = alt(); if (v14()) sc.choices = sc.choices.filter(c => c.text !== 'Weiterziehen'); return sc; }; }
// Doppelte Sätze: Was das Intro schon sagt, sagt die Ortsseite nicht noch einmal
{ const n = SCENES.skjoldvik_nordmauer; SCENES.skjoldvik_nordmauer = () => { const sc = n(); if (introDa('skjoldvik')) sc.html = '<p class="regie"><strong>Astrid</strong> stützt beide Hände auf ihren Schild und starrt zum Grat.</p>'; return sc; };
  const a = SCENES.nida_andvari; SCENES.nida_andvari = () => { const sc = a(); if (introDa('nida')) sc.html = String(sc.html).replace(/<\/p>[\s\S]*$/, '</p>'); return sc; };
  const o = SCENES.vindheimr_odr; SCENES.vindheimr_odr = () => { const sc = o(); if (introDa('vindheimr')) sc.html = `<p class="regie">Die Eule dreht den Kopf zu dir und hört auf zu klicken.</p>${Q('Odd', 'Handwarm. Ich habe sie gebaut, geölt und herumgetragen, und warm wird sie bei dir. Ich bin nicht gekränkt. Ich schreibe es nur auf.')}`; return sc; }; }

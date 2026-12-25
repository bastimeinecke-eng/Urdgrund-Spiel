// Prolog als Film. Bilder, Kameras und Sätze: '00_prolog' in js/daten/regie_plan.js (erzeugt), Abspieler: js/engine/regie.js.
// Fassung B „Torvald erzählt“ (Entwickler, 22.12.2026, E-16; Texte: Autorenrunde, Martin entschied): Kari fragt mit sieben am Herd, Torvald antwortet, dann Sprung ins Heute.
// Ziel: Wer nichts über das Spiel weiß, kann danach sagen, was passiert ist, was der Keim ist, wer er ist und was droht. Der zweite Mensch im Krater bleibt bis Schwerterfeld geheim.
let PRO = null;
function playProlog() {
  G.scene = 'prolog'; saveGame(); PRO = { timer: null };
  sequenzSpielen({ ...regie('00_prolog'), ende: prologTitle, uebersprungen: prologEnd });
}
function prologTitle() {
  if (!PRO) return;
  stage().innerHTML = `<div class="cine"><div class="cine-title"><div class="t1">URDGRUND</div><div class="t2">AKT I · FLUCHT AUS DER ASCHE</div><div class="t3">Grünfjord · Tag 1</div></div></div>`;
  PRO.timer = setTimeout(prologEnd, 1800);
  stage().querySelector('.cine').onclick = () => prologEnd();
}
function prologEnd() { if (!PRO) return; clearTimeout(PRO.timer); PRO = null; if (SEQ) SEQ.aus(); SEQ = null; G.seenPlace = G.seenPlace || {}; G.seenPlace.skjoldvik_hub = true; go('skjoldvik_hub'); }   // UX-25: kein zweiter Titel direkt nach dem Prolog

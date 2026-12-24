// Prolog als Film: Bild für Bild, Zeile für Zeile. Tippen = nächste Zeile, oben rechts überspringen.
// Fassung B „Torvald erzählt“ (Entwickler, 22.12.2026, E-16; Texte: Autorenrunde, Martin entschied): Kari fragt mit sieben am Herd, Torvald antwortet, dann Sprung ins Heute.
// Ziel: Wer nichts über das Spiel weiß, kann danach sagen, was passiert ist, was der Keim ist, wer er ist und was droht.
// w = wer spricht (k = Kari links, t = Torvald rechts, e = Erzähler mittig). Es spricht immer nur einer, seine Zeilen dürfen zusammen stehen.
// f = Punkt, auf den die Kamera zuläuft. hart = harter Schnitt statt Überblenden. Der zweite Mensch im Krater (altes prolog3) bleibt bis Schwerterfeld geheim.
const PROLOG = [
  // Intro (Entwickler, 22.12.2026: „recht spontan, da Torvald zu sehen“): Die Kamera kommt näher, von der Welt ins Tal ins Haus. Winter 28.
  { bg: 'spiegelsee', bild: 'prolog_eismeer', f: '50% 52%', ruhe: 1500, lines: [{ w: 'e', t: 'Seit achtundzwanzig Jahren ist Winter.' }] },
  { bg: 'skjoldvik', bild: 'skjoldvik', f: '45% 50%', lines: [{ w: 'e', t: 'Nur ein kleines Tal ist warm geblieben.' }, { w: 'e', t: 'Dort lebt ein Junge namens Kari.' }] },
  { bg: 'skjoldvik', bild: 'prolog_nacht', f: '19% 62%', lines: [{ w: 'e', t: 'Torvald zieht ihn groß. Kari ist jetzt sieben.' }] },
  { bg: 'keim', bild: 'prolog_herd', f: '45% 14%', lines: [{ w: 'k', n: 'Kari', t: '„Torvald? Warum leuchtet das da in mir?“' }, { w: 't', n: 'Torvald', t: '„Komm her. Ich erzähle es dir.“' }] },
  { bg: 'raid', bild: 'prolog1', f: '50% 40%', lines: [{ w: 't', t: '„Früher hat ein riesiger Baum die Welt gewärmt.“' }, { w: 't', t: '„Aber dann ist er verbrannt, und es wurde kalt.“' }] },
  { bg: 'keim', bild: 'prolog2', f: '32% 45%', lines: [{ w: 't', t: '„Nur ein Samen ist übrig geblieben, der Keim.“' }, { w: 't', t: '„Ein Fremder hat ihn aus dem Feuer geholt.“' }] },
  { bg: 'skjoldvik', bild: 'prolog_mulde', f: '50% 100%', lines: [{ w: 't', t: '„Er hat ihn zu uns gebracht, oben an den Hang.“' }, { w: 'k', t: '„Warum denn zu uns?“' }, { w: 't', t: '„Das weiß ich nicht. Er hat es keinem gesagt.“' }] },
  { bg: 'nebelkamm', bild: 'prolog_krater', f: '60% 88%', lines: [{ w: 't', t: '„Da hat der Boden gebrannt, und wir liefen weg.“' }, { w: 't', t: '„Nur deine Mutter nicht. Sie hat ihn geholt.“' }, { w: 't', t: '„Sie trug ihn viele Jahre in sich. Dann kamst du.“' }] },
  { bg: 'skjoldvik', bild: 'prolog5', f: '40% 40%', lines: [{ w: 'k', t: '„Ist sie gestorben, weil ich geboren bin?“' }, { w: 't', n: 'Torvald', t: '„Ja. Sie hat dich noch gesehen. Du warst ganz warm.“' }, { w: 't', t: '„Der Keim ist jetzt in dir. Er wärmt unser Tal.“' }] },
  { bg: 'spiegelsee', bild: 'prolog4', f: '60% 80%', lines: [{ w: 't', t: '„Aber die draußen frieren. Sie wollen ihn auch.“' }, { w: 'k', t: '„Und wenn sie mich holen kommen?“' }, { w: 't', t: '„Dann bist du groß, und ich bin bei dir.“' }] },
  { bg: 'skjoldvik', bild: 'skj_tempel', f: '55% 40%', hart: true, lines: [{ w: 'e', t: 'Zwölf Winter später.' }, { w: 't', n: 'Torvald', t: '„Den Speer höher, Kari. Noch einmal.“' }] }
];
function prologBg(key) {
  if (key === 'keim') return `<svg viewBox="0 0 1024 576" preserveAspectRatio="xMidYMid slice" class="fill"><defs><radialGradient id="pk" cx="50%" cy="48%" r="45%"><stop offset="0" stop-color="#ffe6a0"/><stop offset=".08" stop-color="#e0632c"/><stop offset=".3" stop-color="#4a1d12"/><stop offset="1" stop-color="#050302"/></radialGradient></defs><rect width="1024" height="576" fill="url(#pk)"/></svg>`;
  return bgFor(key);
}
let PRO = null;
function playProlog() {
  C = null; G.scene = 'prolog'; saveGame();
  const s = stage();
  s.innerHTML = `<div class="cine"><div class="cine-bg" id="cinebg"></div><div class="cine-bar top"></div><div class="cine-bar bot"></div>
    <div class="cine-text" id="cinetext"></div><button class="cine-skip" id="cineskip">Überspringen ›</button><div class="cine-tap">Tippen zum Fortfahren</div></div>`;
  PRO = { shot: 0, line: -1, timer: null };
  s.querySelector('.cine').onclick = e => { if (e.target.id === 'cineskip') return; prologTap(); };
  $('cineskip').onclick = () => prologEnd();
  prologShot();
}
function prologShot() {
  const sh = PROLOG[PRO.shot];
  const bg = $('cinebg'); bg.innerHTML = `<div class="kb" style="transform-origin:${sh.f}">${prologBg(sh.bg)}<img class="bg-img" src="assets/szenen/${sh.bild}.jpg" alt="" style="object-position:${sh.f}" onerror="this.remove()"></div>`;
  const nx = PROLOG[PRO.shot + 1]; if (nx) new Image().src = `assets/szenen/${nx.bild}.jpg`;   // nächstes Bild vorladen
  $('cinetext').innerHTML = '';
  PRO.line = -1; prologNext();
}
function prologZeile(z) {
  const t = $('cinetext');
  if (t.dataset.wer !== z.w) { t.innerHTML = ''; t.dataset.wer = z.w; t.className = 'cine-text wer-' + z.w; }   // Sprecherwechsel: die alte Rede verschwindet ganz
  t.insertAdjacentHTML('beforeend', `${z.n ? `<span class="cine-wer">${z.n}</span>` : ''}<p>${z.t}</p>`);
}
function prologNext() {
  if (!PRO) return;
  if (!$('cinetext')) { clearTimeout(PRO.timer); PRO = null; return; }   // Prolog wurde verlassen
  clearTimeout(PRO.timer);
  const sh = PROLOG[PRO.shot];
  PRO.line++;
  if (PRO.line >= sh.lines.length) {
    PRO.shot++; PRO.line = -1;
    if (PRO.shot >= PROLOG.length) return prologTitle();
    if (PROLOG[PRO.shot].hart) return prologShot();
    const bg = $('cinebg'); bg.classList.add('out');
    PRO.timer = setTimeout(() => { bg.classList.remove('out'); prologShot(); }, 700); PRO.wechsel = true;
    return;
  }
  PRO.wechsel = false;
  const z = sh.lines[PRO.line];
  prologZeile(z);
  PRO.timer = setTimeout(prologNext, 1800 + z.t.length * 35 + (sh.ruhe || 0));
}
// Ein Tipp zeigt die laufende Rede ganz, der nächste die nächste Stimme oder das nächste Bild.
function prologTap() {
  if (!PRO || !$('cinetext') || PRO.wechsel) return;
  const L = PROLOG[PRO.shot].lines, z = L[PRO.line], n = L[PRO.line + 1];
  if (z && n && n.w === z.w) {
    clearTimeout(PRO.timer); PRO.line++; prologZeile(n);
    PRO.timer = setTimeout(prologNext, 1800 + n.t.length * 35);
  } else prologNext();
}
function prologTitle() {
  clearTimeout(PRO.timer);
  const s = stage().querySelector('.cine');
  s.onclick = null;
  s.innerHTML = `<div class="cine-title"><div class="t1">URDGRUND</div><div class="t2">AKT I · FLUCHT AUS DER ASCHE</div><div class="t3">Grünfjord · Tag 1</div></div>`;
  PRO.timer = setTimeout(prologEnd, 1800);
  s.onclick = () => prologEnd();
}
function prologEnd() { if (!PRO) return; clearTimeout(PRO.timer); PRO = null; G.seenPlace = G.seenPlace || {}; G.seenPlace.skjoldvik_hub = true; go('skjoldvik_hub'); }   // UX-25: kein zweiter Titel direkt nach dem Prolog

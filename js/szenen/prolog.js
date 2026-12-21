// Prolog als Film: Bild für Bild, Zeile für Zeile. Tippen = nächste Zeile, oben rechts überspringen.
const PROLOG = [
  { bg: 'raid', lines: ['Die alten Lieder sagten, Ragnarök sei das Ende.', 'Und zugleich ein Anfang.', 'Die Götter fielen.', 'Yggdrasil, der Weltenbaum, brannte drei Nächte lang.'] },
  { bg: 'keim', lines: ['Aus der stürzenden Krone löste sich eine einzige Knospe, noch lebendig.', 'Sie fiel nach Westen, über die Fjorde,', 'in die Arme einer jungen Frau in Skjoldvik.', 'Man nannte sie den Urd-Keim.'] },
  { bg: 'nebelkamm', lines: ['Der Frühling aus den Liedern kam nie.', 'Seitdem verblasst die Welt an ihren Rändern.', 'Der Weiße Webnebel nimmt erst die Wärme.', 'Dann die Namen.'] },
  { bg: 'spiegelsee', lines: ['Die Nornen rechnen aus, wer leben darf.', 'Niflheim verheizt die eigenen Städte, um seine Kinder zu wärmen.', 'Die Riesen knien an den Wurzeln des toten Baums und warten.', 'Von den Zwergen spricht niemand mehr.'] },
  { bg: 'skjoldvik', lines: ['Nur ein Tal blieb warm.', 'Vierzig Jahre lang schlug der Keim in Skjoldvik wie ein zweites Herz.', 'Vor neunzehn Wintern sprang er auf ein Neugeborenes über.', 'Auf dich.'] }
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
  const bg = $('cinebg'); bg.innerHTML = `<div class="kb">${prologBg(sh.bg)}<img class="bg-img" src="assets/szenen/prolog${PRO.shot + 1}.jpg" alt="" onerror="this.remove()"></div>`;
  $('cinetext').innerHTML = '';
  PRO.line = -1; prologNext();
}
function prologNext() {
  if (!PRO) return;
  if (!$('cinetext')) { clearTimeout(PRO.timer); PRO = null; return; }   // Prolog wurde verlassen
  clearTimeout(PRO.timer);
  const sh = PROLOG[PRO.shot];
  PRO.line++;
  if (PRO.line >= sh.lines.length) {
    PRO.shot++;
    if (PRO.shot >= PROLOG.length) return prologTitle();
    const bg = $('cinebg'); bg.classList.add('out');
    PRO.timer = setTimeout(() => { bg.classList.remove('out'); prologShot(); }, 700);
    return;
  }
  const t = $('cinetext');
  t.querySelectorAll('p').forEach(p => p.classList.add('old'));
  t.insertAdjacentHTML('beforeend', `<p>${sh.lines[PRO.line]}</p>`);
  PRO.timer = setTimeout(prologNext, 1300 + sh.lines[PRO.line].length * 22);
}
// UX-5: Ein Tipp zeigt alle Zeilen des Bildes sofort, der nächste Tipp wechselt das Bild.
function prologTap() {
  if (!PRO || !$('cinetext')) return;
  const sh = PROLOG[PRO.shot];
  if (PRO.line < sh.lines.length - 1) {
    clearTimeout(PRO.timer);
    const t = $('cinetext');
    while (PRO.line < sh.lines.length - 1) { PRO.line++; t.querySelectorAll('p').forEach(p => p.classList.add('old')); t.insertAdjacentHTML('beforeend', `<p>${sh.lines[PRO.line]}</p>`); }
    PRO.timer = setTimeout(prologNext, 2600);
  } else prologNext();
}
function prologTitle() {
  clearTimeout(PRO.timer);
  const s = stage().querySelector('.cine');
  s.onclick = null;
  s.innerHTML = `<div class="cine-title"><div class="t1">URDGRUND</div><div class="t2">AKT I · FLUCHT AUS DER ASCHE</div><div class="t3">Skjoldvik · Tag 1</div></div>`;
  PRO.timer = setTimeout(prologEnd, 1800);
  s.onclick = () => prologEnd();
}
function prologEnd() { if (!PRO) return; clearTimeout(PRO.timer); PRO = null; G.seenPlace = G.seenPlace || {}; G.seenPlace.skjoldvik_hub = true; go('skjoldvik_hub'); }   // UX-25: kein zweiter Titel direkt nach dem Prolog

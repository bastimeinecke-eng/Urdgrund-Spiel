// Wege zwischen den Stationen (Version 1.1)
// Zwischen zwei Stationen gibt es zwei Wege mit je zwei Orten. Ungefähr ein Drittel ist Unbekanntes (?).
// Die Wegwahl läuft auf der echten Weltkarte. Danach kommt das Nachtlager der Etappe (Story-Ereignis + Wärmeblase).

const NODE_TYPES = {
  kampf: { icon: '⚔', label: 'Kampf' }, elite: { icon: '☠', label: 'Elite' }, ereignis: { icon: '✦', label: 'Ereignis' },
  '?': { icon: '?', label: 'Unbekannt' }, haendler: { icon: '⚖', label: 'Händler' }, rast: { icon: '♨', label: 'Rast' }
};

const ROUTES = [
  [ { name: 'Fjordufer', days: 4, text: 'Der kurze Weg an den Klippen entlang. Hrimnirs Nachzügler könnten hier suchen.', nodes: [{ t: '?' }, { t: 'kampf', id: 'nachzuegler' }] },
    { name: 'Birkenwald', days: 4, text: 'Länger durch den alten Birkenwald. Heute stehen dort nur noch Stümpfe, aber sie halten den Wind ab.', nodes: [{ t: 'ereignis', id: 'koehler' }, { t: '?' }] } ],
  [ { name: 'Gletscherrand', days: 4, text: 'Über das blanke Eis. Kufenspuren und Hundegebell.', nodes: [{ t: 'kampf', id: 'kesselhunde' }, { t: '?' }] },
    { name: 'Robbenküste', days: 4, text: 'Ein Bogen über die Küste. Dort jagen die Robbenjäger von Rabenbucht.', nodes: [{ t: 'haendler', id: 'robbenjaeger' }, { t: '?' }] } ],
  [ { name: 'Fjordarm', days: 4, text: 'Unten am Wasser. Fische unter dem Eis und eine große Spur im Schnee.', nodes: [{ t: 'ereignis', id: 'eisfischen' }, { t: 'elite', id: 'baer' }] },
    { name: 'Hochpfad', days: 4, text: 'Schneller über den Grat, mitten in den Wind.', nodes: [{ t: '?' }, { t: 'ereignis', id: 'sturm' }] } ],
  [ { name: 'Mühlenstraße', days: 4, text: 'Die alte Nornen-Straße. Gut zu laufen, aber nicht unbewacht.', nodes: [{ t: 'kampf', id: 'vorhut' }, { t: '?' }] },
    { name: 'Geröllfeld', days: 4, text: 'Länger durch Schutt. Es heißt, dort dampft eine warme Quelle.', nodes: [{ t: 'elite', id: 'hundelager' }, { t: 'rast', id: 'quelle' }] } ],
  [ { name: 'Kraterrand', days: 3, text: 'Am Rand des Kraters entlang. Aus dem Fels steigt warme Luft.', nodes: [{ t: '?', fix: 'kraterspalt' }, { t: 'rast', id: 'quelle' }] },
    { name: 'Eisbecken', days: 3, text: 'Quer über die gefrorenen Becken. Schnell, aber hier handeln Schmuggler.', nodes: [{ t: 'haendler', id: 'schmugglerin' }, { t: '?' }] } ]
];

// ---------- Weltkarten-Ausschnitt ----------
function mapRegion(a, b) {
  // Ausschnitt so wählen, dass Start, Ziel und alle Wegpunkte oberhalb des Textfelds liegen
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  const pts = [a, b];
  for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) pts.push(nodePos(a, b, k, j, d));
  const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
  const bw = Math.max(...xs) - Math.min(...xs), bh = Math.max(...ys) - Math.min(...ys);
  const st = stage(), asp = Math.max(16 / 9, Math.min(2.3, (st.clientWidth || 16) / (st.clientHeight || 9)));
  let W = Math.max(250, bw / 0.7, (bh / 0.46) * asp); W = Math.min(W, 1376, 768 * asp);
  const H = W / asp;
  let x0 = (Math.min(...xs) + Math.max(...xs)) / 2 - W / 2, y0 = Math.min(...ys) - H * 0.15;
  x0 = Math.max(0, Math.min(1376 - W, x0)); y0 = Math.max(0, Math.min(768 - H, y0));
  return { x0, y0, W, H, d };
}
function nodePos(a, b, k, j, d) {
  const t = (j + 1) / 3, dx = b.x - a.x, dy = b.y - a.y, off = Math.max(24, d * 0.28) * (k === 0 ? 1 : -1);
  return { x: a.x + dx * t + (-dy / d) * off * Math.sin(Math.PI * t) * 1.15, y: a.y + dy * t + (dx / d) * off * Math.sin(Math.PI * t) * 1.15 };
}
// Gemalte Etappenkarten (T-20): Start, Ziel und je drei Punkte für den oberen und unteren Weg, in Prozent des Bildes.
const ETAPPE_PUNKTE = {
  0: { start: [14, 33], ziel: [87, 37], wege: [[[25, 28], [42, 21], [56, 21]], [[35, 52], [52, 57], [70, 55]]] },
  1: { start: [15, 51], ziel: [79, 28], wege: [[[33, 40], [48, 36], [62, 34]], [[42, 62], [56, 60], [68, 67]]] },
  2: { start: [22, 61], ziel: [88, 35], wege: [[[38, 33], [50, 28], [62, 22]], [[43, 58], [60, 50], [72, 58]]] },
  3: { start: [15, 45], ziel: [84, 22], wege: [[[33, 43], [47, 40], [62, 35]], [[38, 62], [55, 66], [72, 72]]] },
  4: { start: [12, 40], ziel: [83, 40], wege: [[[38, 28], [52, 27], [62, 33]], [[34, 62], [48, 66], [62, 66]]] },
  5: { start: [20, 38], ziel: [84, 50], wege: [[[42, 30], [54, 24], [66, 32]], [[33, 68], [48, 64], [62, 78]]] },
  6: { start: [17, 42], ziel: [86, 42], wege: [[[30, 28], [44, 35], [58, 44]], [[34, 63], [50, 68], [66, 66]]] },
  7: { start: [14, 46], ziel: [86, 53], wege: [[[33, 35], [46, 28], [60, 22]], [[36, 58], [50, 64], [64, 66]]] },
  8: { start: [11, 42], ziel: [89, 43], wege: [[[34, 35], [50, 31], [68, 31]], [[30, 60], [46, 66], [64, 68]]] },
  10: { start: [10, 50], ziel: [88, 38], wege: [[[28, 45], [40, 37], [60, 27]], [[36, 62], [48, 58], [62, 62]]] }
};
// m Stationen gleichmäßig auf den gemalten Weg k verteilen
function etappePunkte(E, k, m) {
  const w = [E.start].concat(E.wege[k], [E.ziel]).map(p => ({ x: p[0], y: p[1] })), len = [0];
  for (let i = 1; i < w.length; i++) len.push(len[i - 1] + Math.hypot(w[i].x - w[i - 1].x, w[i].y - w[i - 1].y));
  return Array.from({ length: m }, (_, j) => { const z = len[len.length - 1] * (j + 1) / (m + 1); let i = 1; while (len[i] < z) i++;
    const u = (z - len[i - 1]) / (len[i] - len[i - 1]); return { x: w[i - 1].x + (w[i].x - w[i - 1].x) * u, y: w[i - 1].y + (w[i].y - w[i - 1].y) * u }; });
}
// Gemalte Karte im richtigen Seitenverhältnis (7:3) so legen, dass alle Stationen zwischen Kopfleiste und Textfeld liegen
function etappeName(E, k) {   // Wegname dort, wo über (oben) oder unter (unten) dem Weg am meisten Platz ist
  const p = E.wege[k].slice().sort((a, b) => k === 0 ? b[1] - a[1] : a[1] - b[1])[0]; return { x: p[0], y: p[1] + (k === 0 ? -14 : 15) };
}
function etappeBox(E) {
  const st = stage(), roh = [E.start, E.ziel].concat(E.wege[0], E.wege[1]).map(p => p[1]);
  // Reicht der Platz zwischen Kopfleiste und Textfeld nicht (Etappe 5), wird das Bild ein paar Prozent flacher
  const h = Math.min(100, 100 * (st.clientWidth || 844) / (st.clientHeight || 390) / (7 / 3), 4500 / (Math.max(...roh) - Math.min(...roh)));
  const ys = roh.map(y => y * h / 100), oben = 19 - Math.min(...ys), unten = 64.5 - Math.max(...ys);
  return { x: 0, y: Math.min(10, oben <= unten ? unten : (oben + unten) / 2), w: 100, h };
}
function mapBgHTML(R, svgInner) {
  return `<div class="maplayer"><img src="${MAP_IMAGE_SRC}" alt="" style="left:${-R.x0 / R.W * 100}%;top:${-R.y0 / R.H * 100}%;width:${1376 / R.W * 100}%;height:${768 / R.H * 100}%">
    <svg viewBox="${R.x0} ${R.y0} ${R.W} ${R.H}" preserveAspectRatio="none">${svgInner}</svg><div class="mapshade"></div></div>`;
}
const pct = (R, p) => ({ x: (p.x - R.x0) / R.W * 100, y: (p.y - R.y0) / R.H * 100 });

// Die Karawane wandert entlang der Kurve von Station „von“ zur nächsten (1,1 s)
function reiseAnimation(P, von, B2) {
  const m = document.querySelector('.reise-marker'); if (!m) return;
  const i = Math.min(von, P.length - 2), p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
  const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 }, c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
  const bez = t => { const u = 1 - t; return { x: u*u*u*p1.x + 3*u*u*t*c1.x + 3*u*t*t*c2.x + t*t*t*p2.x, y: u*u*u*p1.y + 3*u*u*t*c1.y + 3*u*t*t*c2.y + t*t*t*p2.y }; };
  if (typeof OPT !== 'undefined' && !OPT.fx) { const q = B2(p2); m.style.left = q.x + '%'; m.style.top = q.y + '%'; return; }
  const t0 = performance.now(), dauer = 1100;
  const schritt = now => { const t = Math.min(1, (now - t0) / dauer), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, q = B2(bez(e));
    m.style.left = q.x + '%'; m.style.top = q.y + '%'; if (t < 1) requestAnimationFrame(schritt); else m.classList.add('da'); };
  requestAnimationFrame(schritt);
}
// Unterwegs (Art-Director 22.12.2026): Tag und km wandern mit der Karawane mit. Nur Anzeige; verbucht wird weiter in finishLeg.
function unterwegsStand() {
  const r = G && G.route; if (!r || r.p === null || r.p === undefined || (G.scene !== 'weg' && G.scene !== 'knoten')) return null;
  const w = wegeDerEtappe(r.i)[r.p], L = LEGS[r.i]; if (!w || !L) return null;
  const a = Math.min(1, (r.n + 1) / (w.nodes.length + 1));
  return { tag: G.day + Math.round((w.days + (r.extra || 0)) * a), km: G.km + Math.round(L.km * a) };
}
// Vor Trotz (3) und Glut (4) zeigt eine Szene am Feuer die Idee, danach kommt das Fenster „Neuer Build“ (E-34)
// Welche Idee vor welcher Etappe kommt: Glut gleich nach dem Südtor, Trotz vor der zweiten Etappe, Bror an der Kluft, Stoß und Schild danach.
const LERN_ETAPPE = [[0, 4], [2, 2], [2, 1]], offeneIdee = i => G.v14 && G.flags.akt2 ? null : LERN_ETAPPE.filter(e => e[0] <= i).map(e => e[1]).find(k => G.kann && !G.kann[LERNWEG[k].k]);   // alte Spielstände holen Verpasstes nach
// „Der Löffel“ entfällt in neuen Läufen (Entwickler: „versteht man gar nicht“). Er lehrt außerdem das Verbrennen, das es seit 1.4 nicht mehr gibt
const LERN_SZENE = { 3: 'feuer_torvald', 4: 'feuer_loeffel' };
function startRoute(i) { const k = einfach() && offeneIdee(i);
  if (k && LERN_SZENE[k] && !(k === 4 && v14()) && !G.flags['lernszene' + k]) { G.flags.lernEtappe = i; G.note = {}; G.answer = null; return go(LERN_SZENE[k]); }
  if (k) lernen(k); G.route = { i, p: null, n: 0, res: {}, extra: 0 }; G.note = {}; G.answer = null; go('weg'); }
// antwort: ein Satz, der nach jeder Entscheidung unterwegs über der Karte steht (E-58). spaeter: Rückblick bei der nächsten Ankunft, höchstens einer
function nodeDone(antwort, spaeter) {
  if (spaeter) G.rueckblick = spaeter;
  G.route.n++; G.note = {}; G.answer = null; go('weg'); if (antwort) setNote('weg', antwort);
}
// Der Lohn gilt erst nach der Wahl als abgeholt: Wer bei offenem Fenster neu lädt, bekommt es wieder (T-17)
function lohnOffen() { const x = G.route, w = x && x.p != null && wegeDerEtappe(x.i)[x.p]; return !!(w && w.art === 'grind' && x.n >= w.nodes.length && !x.lohn); }
// Lohn des langen Weges (Entwickler 21.12.2026: Über das Grinden soll man Fehlentscheidungen gut ausgleichen können)
function grindLohn() {
  if ($('ov-grind')) return;
  const zu = () => { G.route.lohn = true; closeOverlay('ov-grind'); };
  window._lw = k => (k ? schleifen : einfach() ? umpacken : abgeben)();
  const abgeben = () => pickCard('Welche Karte gibst du ab?', darfWeg, i => { const c = G.deck.splice(i, 1)[0]; if (c.mensch) addChronik(`Tag ${G.day}: Die Karawane lässt ${c.mensch} los.`); else kartenEreignis(c.id, 'weg'); zu(); saveGame(); renderScene(); });
  const umpacken = () => { closeOverlay('ov-grind'); packen({ zurueck: grindLohn, done: () => { G.route.lohn = true; saveGame(); renderScene(); } }); };
  const schleifen = () => { zu(); schleifstein(() => renderScene()); };
  // Zwei große Felder statt Knöpfen am Rand (Entwickler, 23.12.2026: „sieht komisch aus, aber Idee finde ich gut“)
  const feld = (k, pfad, t, x, aus) => `<button class="btn relic-pick lw-feld" ${aus ? 'disabled' : ''} onclick="window._lw(${k})"><i class="medaillon"><svg viewBox="0 0 24 24"><path d="${pfad}"/></svg></i><b>${t}</b><span>${x}</span></button>`;
  overlay('ov-grind', 'Lohn für den langen Weg', `<div class="relic-row lw">${feld(1, 'M4 17h16l-2 4H6zM7 14L18 3l3 3-9 8zM4 11l2-1M3 7l3 1', 'Eine Karte verbessern', 'Sie wird für immer stärker.')}${einfach() ? feld(0, 'M8 3h11v15H8zM5 21L5 7M2 18l3 3 3-3', 'Deck neu packen', `${(G.schlitten || []).length} Karten liegen im Gepäck.`, !(G.schlitten || []).length) : feld(0, 'M8 3h11v15H8zM5 21L5 7M2 18l3 3 3-3', 'Eine Karte abgeben', `Du hast ${G.deck.length}. Mit weniger ziehst du deine besten öfter.`, G.deck.length <= 5)}</div>`, [], true);
}
// Etappen-Mechanik (Entwickler, 21.12.2026): Pro Etappe ein schneller Weg und ein Grind-Weg.
// Der Grind-Weg hat mehr Stationen (Kämpfe, ?, Händler, Elite), kostet mehr Tage, gibt mehr Beute und macht das Spiel leichter.
// GRIND: pfad = welcher Weg der Grind-Weg ist, nach = hinter welcher Station die zusätzlichen eingefügt werden.
// [Design] Werte prüft der Spieldesigner. [Story] Wegnamen und Wegrat-Texte stehen im Autoren-Backlog (docs/story/OFFEN_fuer_autoren.md).
// Akt I (Spieldesigner, 22.12.2026): Marschtage nach Drehbuch b1; der lange Weg kostet 2 Tage mehr (eine Station und der Lohn mehr, Vorräte etwa ausgeglichen).
const GRIND = {
  0: { pfad: 1, nach: 0, days: 2, plus: [{ t: 'kampf', id: 'holzdiebe' }, { t: '?' }] },
  1: { pfad: 1, nach: 0, days: 2, plus: [{ t: 'kampf', id: 'tranlager' }, { t: '?' }] },
  2: { pfad: 0, nach: 0, days: 2, plus: [{ t: 'kampf', id: 'eispluenderer' }, { t: '?' }] },
  3: { pfad: 1, nach: 0, days: 2, plus: [{ t: 'kampf', id: 'schuttlaeuterer' }, { t: '?' }] },
  4: { pfad: 0, nach: 0, days: 2, plus: [{ t: 'kampf', id: 'kuppelwacht' }, { t: '?' }] },
  5: { pfad: 1, nach: 0, days: 1, plus: [{ t: 'kampf', id: 'a2_restwache' }, { t: '?' }] },
  6: { pfad: 0, nach: 0, days: 1, plus: [{ t: '?' }, { t: 'kampf', id: 'a2_nebelvorhut' }] },
  7: { pfad: 1, nach: 0, days: 1, plus: [{ t: 'kampf', id: 'a2_jaeger' }, { t: '?' }] },
  8: { pfad: 1, nach: 0, days: 1, plus: [{ t: 'kampf', id: 'a2_moorjaeger' }, { t: '?' }] },
  10: { pfad: 1, nach: 0, days: 1, plus: [{ t: 'kampf', id: 'a2_brillen' }, { t: '?' }] }
};
const _wege = {};
function wegeDerEtappe(i) {
  if (_wege[i]) return _wege[i];
  const g = GRIND[i];
  return (_wege[i] = (ROUTES[i] || []).map((p, k) => {
    if (!g) return Object.assign({}, p, { art: 'normal' });
    // Ausgewogen (Entwickler, 22.12.2026): der schnelle Weg hat eine Station weniger als der lange, nicht halb so viele (3 gegen 4)
    if (g.pfad !== k) return Object.assign({}, p, { art: 'schnell', nodes: p.nodes.length < 3 ? p.nodes.slice(0, 1).concat([{ t: '?' }], p.nodes.slice(1)) : p.nodes });
    const nodes = p.nodes.slice(0, g.nach + 1).concat(g.plus, p.nodes.slice(g.nach + 1));
    return Object.assign({}, p, { art: 'grind', days: p.days + g.days, nodes });
  }));
}
const WEG_ART = { schnell: { ico: '➶', txt: 'Schnell' }, grind: { ico: '⚔', txt: 'Mehr Beute' }, normal: { ico: '', txt: '' } };
// Wegrat (Entwickler, 21.12.2026): Bevor die Karawane einen Weg nimmt, spricht sich je ein Gefährte für einen Weg aus,
// aus seiner eigenen Vergangenheit. Pro Weg eine Liste in Reihenfolge: der erste, der dabei ist, spricht.
// [Story-Entwurf] von Claude, die Autoren prüfen Ton und Kanon.
const RAT = {   // E-40: Der erste Rat steht unter dem Einstieg und bleibt kurz, der zweite antwortet auf Karis Frage (WEG_GESPRAECH)
  0: [[{ wer: 'Jon', text: 'Das Ufer ist kurz, und am Ende sitzt ein Händler. Den haben wir vor vierzehn Jahren vor die Tür gesetzt. Er wird sich freuen.' }],
      [{ wer: 'Astrid', text: 'Durch den Birkenwald. Da hat Torvald mich als Mädchen auf Schneehühner mitgenommen. Er ist länger, aber die Stümpfe halten den Wind ab, und zu holen gibt es auch etwas.' }]],
  1: [[{ wer: 'Astrid', text: 'Über das Gletschereis hat mein Vater seine Schlitten gezogen. Es trägt. Die Hunde darauf sind eine andere Frage.' }],
      [{ wer: 'Jon', text: 'Lieber an der Robbenküste lang. Dem Ältesten der Jäger hab ich einmal den Arm gelassen, den alle abnehmen wollten. Es ist weiter, aber er schuldet mir was.' }]],
  2: [[{ wer: 'Bror', text: 'Im Fjordarm sind Fische unter dem Eis, älter als ihr. Ich kann sie rufen. Nur hört dann auch etwas Großes zu.' },
       { wer: 'Jon', text: 'Im Fjordarm friert das Wasser nie ganz, darum gibt es dort Fisch. Darum jagt dort auch etwas Großes.' }],
      [{ wer: 'Nils', text: 'Den Grat. Sie hat mal gesagt, mit dem Wind kann man wenigstens streiten. Kürzer ist er auch.' },
       { wer: 'Astrid', text: 'Den Grat, und geflucht hätte sie bis oben. Er ist kürzer, dafür hat man den Wind den ganzen Tag im Gesicht.' }]],
  3: [[{ wer: 'Odd', text: 'Die Straße haben die Nornen gebaut, damit ihre Wächter schneller bei mir sind. Die stehen noch drauf. Gut gebaut ist sie trotzdem.' },
       { wer: 'Astrid', text: 'Die Nornen-Straße, gerade wie ein Lineal und genauso freundlich. Aber man kommt voran.' }],
      [{ wer: 'Bror', text: 'Ich höre dem Geröll zu. Das ist nur Berg, der müde geworden ist. Da durch ist es lang und laut, aber dahinter dampft es.' },
       { wer: 'Jon', text: 'Weil ihr es lieber kurz habt. Im Geröll dampft eine Quelle, da haben Händler ihre Wunden gewaschen. Es ist weit, und jemand lagert dort mit Hunden.' }]],
  4: [[{ wer: 'Jon', text: 'Am Kraterrand kommt warme Luft aus dem Fels. Manche stehen davon wieder auf. Manche legen sich hin und bleiben.' },
       { wer: 'Bror', text: 'Am Kraterrand atmet der Fels. Darunter ist etwas, das älter ist als die Nornen, und es schläft nicht.' }],
      [{ wer: 'Odd', text: 'Ungern. In den Eisbecken handeln Leute, die Verdandi nicht mag. Mich mag sie auch nicht, wir verstehen uns.' },
       { wer: 'Astrid', text: 'Nein. Quer über die Eisbecken sind wir schneller, und die Schmuggler dort fragen nicht, woher man kommt.' }]],
  5: [[{ wer: 'Bror', text: 'Steil hinunter, an den Wachen vorbei. Ich gehe vorn. Ein Riese, der Wachen erschreckt, ist auch zu etwas gut.' },
       { wer: 'Astrid', text: 'Steil hinunter, kurz und bewacht. Mauern kenne ich, nur sonst von oben.' }],
      [{ wer: 'Odd', text: 'Durch die Rinne. Da läuft warmes Wasser, und ich will wissen, wer sie gebaut hat. Unten sitzen Leute, die aus der Quote gefallen sind.' },
       { wer: 'Jon', text: 'Durch die Rinne. Es ist weiter, aber da läuft warmes Wasser, und ich habe Leute, die ihre Zehen nicht mehr spüren.' }]],
  6: [[{ wer: 'Runa', text: 'Die Trasse am Rohr habe ich tausendmal gerechnet. Sie ist warm und gerade. Wer dort jagt, stand nicht auf dem Papier.' },
       { wer: 'Jon', text: 'Am Rohr ist es warm, und wo es warm ist, ist man nie allein. Gesellschaft gibt es da reichlich.' }],
      [{ wer: 'Astrid', text: 'Durch die Pfähle, das ist kürzer. Das Klirren macht nur der Wind. Meistens.' }]],
  7: [[{ wer: 'Bror', text: 'Zwischen den Schwertern durch. Da hat mein Volk auf das große Heer gewartet. Gekommen ist keiner.' },
       { wer: 'Odd', text: 'Zwischen den Schwertern durch. Weißt du, was ich aus rostigem Eisen bauen kann? Alles.' }],
      [{ wer: 'Astrid', text: 'Nein. Im Wolfsgrund gibt es Beute, wenn man länger aushält als das Rudel. Das Rudel weiß das leider auch.' }]],
  8: [[{ wer: 'Odd', text: 'Über die Bohlen. Wer die gelegt hat, weiß keiner, aber er hat gut gebaut. Nur sieht man dich darauf von überall.' },
       { wer: 'Astrid', text: 'Über die Bohlen. Das ist offen wie ein Teller, aber schnell.' }],
      [{ wer: 'Runa', text: 'Die Torfstiche. Torf haben wir verbrannt, wenn die Quote nicht reichte. Wer ihn sticht, handelt, und wer handelt, redet.' },
       { wer: 'Jon', text: 'Die Torfstiche. Da sitzt immer einer, der handelt. Es dauert, und im Moor merkt sich keiner, wer du warst.' }]],
  10: [[{ wer: 'Odd', text: 'Oben am Meer entlang. Da fuhren Brising-Schlitten, und von denen fällt immer etwas herunter. Manchmal ein Mann mit Brille.' },
        { wer: 'Runa', text: 'Oben am Meer entlang. Da bergen die mit den Brillen. Früher für die Kuppel, jetzt für sich.' },
        { wer: 'Astrid', text: 'Oben am Meer entlang. Von da sieht man weit. Leider gilt das für alle.' }],
       [{ wer: 'Jon', text: 'Unten am Eis. Da soll ein Wal liegen, sagen die Späher. Wenn das stimmt, ist er jeden Umweg wert.' },
        { wer: 'Astrid', text: 'Unten am Eis. Ein Wal ist ein Winter Tran, wenn es wirklich einer ist. Und ein Bootshaus steht da auch.' }]]
};
// Wer reist mit? Astrid immer, Jon in Akt I, sonst die Gefährten.
// Karawanen-Figuren ohne Gefährtenstatus: wer lebt auf welcher Etappe noch (Kanon, Autorenrunde 21.12.2026)
const RAT_NPC = { Jon: () => true, Nils: () => true };function ratDabei(wer, i) { const id = SPRECHER[wer]; if (id === 'astrid' || (G.companions || []).includes(id)) return true; const f = RAT_NPC[wer]; return !!(f && f(i)); }
// Einfaches Urdgrund: Beim Rat sprechen nur Figuren, die man schon kennt (Entwickler, 23.12.2026)
const RAT_BEKANNT = ['Astrid', 'Jon', 'Nils', 'Bror', 'Odd', 'Runa', 'Freya'];// Je Weg ein Fürsprecher, nie derselbe für beide Wege.
function ratSprecher(i) { const r = RAT[i]; if (!r) return []; const out = [];
  r.forEach((liste, k) => { const s = liste.find(x => ratDabei(x.wer, i) && (!einfach() || RAT_BEKANNT.includes(x.wer)) && !out.some(o => o && o.wer === x.wer)); out[k] = s || null; });
  return out; }
function curNode() { return wegNodes(G.route)[G.route.n]; }
// Wegpunkte des gewählten Weges, mit eingefügtem Umweg, wenn er genommen wurde
function wegNodes(r) { const p = wegeDerEtappe(r.i)[r.p]; return p ? p.nodes : []; }

// ---------- Unbekanntes ----------
const UNKNOWN_POOL = ['u_schlitten', 'u_familie', 'u_woelfe', 'u_wuerfel', 'u_schleier', 'u_naegel', 'u_wanderer', 'u_deserteur', 'u_runenstein', 'u_hinterhalt', 'u_quelle', 'u_keimecho', 'u_arbeiterin'];
function resolveUnknown(node) {
  const r = G.route, key = r.i + '_' + r.p + '_' + r.n;
  if (r.res[key]) return r.res[key];
  if (node.fix && !G.flags['seen_' + node.fix]) return (r.res[key] = node.fix);
  G.usedUnknown = G.usedUnknown || [];
  let pool = UNKNOWN_POOL.filter(id => !G.usedUnknown.includes(id) && (!EVENTS[id].when || EVENTS[id].when()));
  if (G.station >= 5) { const a2 = pool.filter(id => id.startsWith('u_a2_')); if (a2.length) pool = a2; }
  if (r.i === 0) pool = pool.filter(id => !['u_woelfe', 'u_hinterhalt'].includes(id));   // erste Etappe: kein Kampf im Unbekannten (Neuling-Test)
  if (r.i === 4 && G.flags.nida14) pool = pool.filter(id => ['u_wuerfel', 'u_wanderer', 'u_runenstein', 'u_keimecho', 'u_arbeiterin', 'u_quelle', 'u_naegel'].includes(id));   // unter dem Berg: kein Schnee, keine Wölfe
  if (!pool.length) pool = [r.i === 4 && G.flags.nida14 ? 'u_quelle' : 'u_schlitten'];
  const id = pool[Math.floor(rnd() * pool.length)];
  G.usedUnknown.push(id);
  return (r.res[key] = id);
}

// ---------- Kämpfe auf dem Weg ----------
const ROUTE_FIGHTS = {
  // Grind-Kämpfe mit eigenem Gesicht (Brown-1, Autorenrunde 21.12.2026): gleiche Gegner, neue Szene
  holzdiebe: { title: 'Holzdiebe zwischen den Stümpfen', enemies: ['pluenderer', 'schuetze'], portrait: 'astrid', hpBonus: 0.85,
    html: `<p>Zwei Niflheimer sägen an einem Stumpf. Holz ist hier mehr wert als ihr, und das wissen sie.</p>` },
  tranlager: { title: 'Hunde am Tranlager', enemies: ['hundemeister', 'kesselhund'], portrait: 'astrid',
    html: `<p>Die Kesselhunde haben das Tranlager gefunden, bevor ihr es gefunden habt. Ihr Führer sieht euch an, als wärt ihr die nächste Lieferung.</p>` },
  eispluenderer: { title: 'Die Eisplünderer', enemies: ['pluenderer', 'schuetze'], portrait: 'astrid', hpBonus: 0.85,
    html: `<p>Am Fischloch sitzen schon zwei. Sie haben nicht vor zu teilen.</p>` },
  schuttlaeuterer: { title: 'Läuterer im Schutt', enemies: ['laeuterer', 'schuetze'], portrait: 'odr',
    html: `<p>Ein Läuterer gräbt im Geröll nach Brising. Sein Söldner gräbt nach dir.</p>` },
  nachzuegler: { title: 'Hrimnirs Nachzügler', enemies: ['pluenderer', 'schuetze'], portrait: 'astrid', hpBonus: 0.85,
    html: `<p>Hinter einer Klippe glimmt ein Feuer: zwei Männer aus Niflheim, die die Lawine umgangen haben. Sie wärmen sich die Hände an einem Kessel voll Kohle und sehen dich im selben Moment wie du sie.</p>` },
  kesselhunde: { title: 'Kesselhunde am Gletscher', enemies: ['hundemeister', 'kesselhund'], portrait: 'astrid',
    html: `<p>Ein Hundeschlitten ohne Fahrer steht quer auf dem Eis. Dann siehst du ihn: ein Hundemeister, der seine rußschwarzen Tiere auf euch hetzt. Ihre Pfoten sind mit Lumpen umwickelt, damit sie auf dem Eis nicht erfrieren.</p>` },
  vorhut: { title: 'Die Vorhut der Läuterer', enemies: ['laeuterer', 'schuetze'], portrait: 'odr',
    html: () => `<p>Auf der Mühlenstraße steht ein Brising-Läuterer, flankiert von einem Söldner aus Niflheim. ${G.companions.includes('odr') ? 'Odd flucht leise. „Die Nornen vermieten ihre Maschinen jetzt an die, die sie gestern noch verbrennen wollten.“' : 'Nornen-Maschinen und Niflheimer Söldner Seite an Seite – das hättest du nie erwartet.'}</p>` },
  kuppelwacht: { title: 'Die Wacht am Kraterrand', enemies: ['sonde', 'klingenautomat'], portrait: 'kaelen', hpBonus: 0.8,
    html: `<p>Am Kraterrand wacht eine Faden-Sonde, und hinter ihr klickt ein Klingen-Automat in Ruhestellung. Sie sollen Flüchtlinge zählen, nicht aufhalten – bis sie den Keim spüren.</p>` },
  hundelager: { title: 'Das Hundelager', enemies: ['hundemeister', 'kesselhund', 'hundemeister'], waechst: [0], elite: true, portrait: 'astrid', jagd: 'Das kalte Lager stürmen (Elite)', hpBonus: 0.85,
    html: `<p>Ein Lager zwischen zwei Felsen. Drei Feuer, alle kalt. Zwei Hundeführer sind geblieben. Der eine hat seine Hunde losgelassen und hält noch die leeren Leinen. Fällt ein Führer, kämpfen seine Hunde noch kurz und laufen dann weg.</p>`,
    reliktId: 'hundepfeife', onWin: () => { G.flags.kessellied_fragment = true; addChronik(`Tag ${G.day} · Hundelager: Ein Hundeführer summt im Sterben zwei Takte vom Kessellied.`); } },
  baer: { hpBonus: .85, reliktId: 'baerenzahn', title: 'Fjordarm · Frost-Bär', enemies: ['baer'], elite: true, portrait: 'astrid',
    html: `<p>Riesige Prankenabdrücke führen zu einem eingefrorenen Wrack am Fjordarm. Darin: Fässer – und ein <strong>Frost-Bär</strong>, der sie bewacht. Er ist abgemagert. Er wird nicht zurückweichen.</p>` }
};

// ---------- Ereignisse (feste Orte und Unbekanntes) ----------
// Jedes Ereignis liefert { title, portrait, bg, html, choices }. Am Ende ruft eine Wahl nodeDone().
const fightChoice = (cfg, text) => ({ text: text || 'Kämpfen', red: true, action: () => startFight(Object.assign({ onWin: () => nodeDone() }, cfg)) });
const EVENTS = {
  koehler: { run: () => ({ title: 'Die Köhlerhütte', portrait: 'astrid',
    html: `<p>Eine Köhlerhütte zwischen den Stümpfen. Holz wächst keins mehr, also verkohlt man Häuser. Der Meiler ist noch warm, das Brot liegt auf dem Tisch. Spuren von Kinderstiefeln führen nach Norden. Niflheim hat sie geholt, oder sie sind hingelaufen. Manchmal ist das dasselbe.</p>`,
    choices: [
      { text: 'Die Vorräte mitnehmen', meta: '+4 Tage Vorräte', action: () => { G.supplies += 4; nodeDone(); } },
      { text: 'Eine Nacht am warmen Meiler schlafen', meta: schlittenListe(1).length ? '+3 LP · ein Schlitten taut auf' : '+3 LP', action: () => tauenLassen(() => { zehrt(-3, -3); nodeDone(); }) }
    ] }) },
  eisfischen: { run: () => ({ title: 'Eisfischen am Fjordarm', portrait: G.flags.saved_bror ? 'bror' : 'astrid',
    html: `<p>Ein Fjordarm liegt unter dünnem Eis. Darunter ziehen Schwärme, silbern und träge vor Kälte.</p>${G.flags.saved_bror ? Q('Bror', 'Ich halte das Loch offen. Ich bin schwer. Das ist das erste Mal, dass schwer sein gut ist.') : ''}`,
    choices: [
      { text: 'Einen Tag fischen', meta: `+${G.flags.saved_bror ? 8 : 5} Tage Vorräte · +1 Tag Marsch`, action: () => { G.supplies += G.flags.saved_bror ? 8 : 5; G.route.extra += 1; G.flags.fished = 'ja'; nodeDone(); } },
      { text: 'Weiterziehen', action: () => { G.flags.fished = 'nein'; nodeDone(); } }
    ] }) },
  sturm: { run: () => ({ title: 'Sturm auf dem Grat', portrait: 'astrid',
    html: `<p class="regie">Der Wind reißt Planen von den Schlitten. Die Kinder weinen nicht mehr.</p>${Q('Astrid', 'Zelte oder durchlaufen, solange wir die Füße noch spüren. Ich spüre einen.')}`,
    choices: [
      { text: 'Zelte schlagen und warten', meta: '−2 Tage Vorräte', action: () => { G.supplies = Math.max(0, G.supplies - 2); nodeDone('Zwei Tage esst ihr im Liegen, aber alle behalten ihre Zehen.'); } },
      { text: 'Durchlaufen', meta: 'Ein Schlitten friert durch', action: () => waehleSchlitten('Welcher Schlitten fährt außen?', 'friert', id => { friert(id, 'Sturm auf dem Grat'); nodeDone('Am Abend husten mehr Leute als am Morgen.'); }) },
      { text: 'Die Wärmeblase weit öffnen', meta: `${zehrText(2, half(4))} · alle bleiben warm`, action: () => { zehrt(2, half(4)); nodeDone('Um euch taut der Schnee, und deine Hände zittern bis in die Nacht.'); } }
    ] }) },
  kraterspalt: { run: () => { G.flags.seen_kraterspalt = true; return { title: 'Der Spalt im Kraterrand', portrait: 'keim', bg: 'nida',
    html: `<p>Warme Luft zieht aus einem Riss im Fels, mitten im Eis. Sie riecht nach Eisen und altem Rauch. Dahinter führen Stufen hinab.</p>
      ${G.companions.includes('odr') ? Q('Odd', 'Ein Lüftungsschacht von Zwergenhall. Wenn hier noch Luft zieht, dann ist da unten nicht alles ertrunken. Ich warte hier. Nein. Ich komme mit.') : ''}
      ${G.flags.saved_bror ? Q('Bror', 'Die Kleinen haben in den Knochen des toten Riesen gegraben, sagen die Alten. Ich will sehen, ob es ihm wehgetan hat.') : ''}`,
    choices: [
      { text: 'Hinabsteigen nach Zwergenhall', meta: '+2 Tage · Zwergenstadt erkunden', red: true, echo: true, action: () => { G.flags.war_nida = true; G.route.extra += 2; addChronik('Kraterrand: Kari steigt durch einen Lüftungsschacht hinab nach Zwergenhall.'); go('nida_hub'); } },
      { text: 'Weiterziehen', meta: 'Die Karawane hat keine Zeit für Ruinen', action: () => nodeDone() }
    ] }; } },

  // ----- Unbekanntes -----
  u_schlitten: { run: () => ({ title: 'Ein verlassener Schlitten', portrait: 'kaelen',
    html: `<p>Im Schnee liegt ein umgestürzter Schlitten mit dem Brandzeichen Niflheims. Die Hunde sind fort, der Fahrer auch. Unter einer Plane: Säcke und eine Kiste mit Runen.</p>`,
    choices: [
      { text: 'Die Säcke nehmen', meta: '+3 Tage Vorräte', action: () => { G.supplies += 3; nodeDone(); } },
      { text: 'Die Kiste öffnen', meta: 'Eine Karte wählen', action: () => openReward(false, () => nodeDone(), 'DIE KISTE') }
    ] }) },
  u_familie: { run: () => ({ title: 'Die Familie im Schnee', portrait: 'halfdan',
    html: `<p>Neben dem Weg sitzen vier Gestalten aneinandergelehnt, als würden sie schlafen. Eine Familie von der Küste, seit Tagen erfroren. Die Mutter hält noch einen Beutel mit Trockenfisch umklammert.</p>`,
    choices: [
      { text: 'Sie begraben', meta: '+1 Max-LP · der Fisch bleibt bei ihnen', action: () => { changeMorale(5); G.maxHp += 1; G.hp += 1; addChronik(`Tag ${G.day}: Die Karawane begräbt eine erfrorene Familie am Wegrand.`); nodeDone('Der Boden ist zu hart, also legt jeder einen Stein auf sie.', 'Eine Frau dankt dir, dass du die Familie am Weg begraben hast.'); } },
      { text: 'Den Beutel nehmen', meta: '+3 Tage Vorräte', action: () => { G.supplies += 3; changeMorale(-4); nodeDone('Du musst der Mutter die Finger aufbiegen, und Jon sieht weg.', '„Der Fisch der toten Frau ist alle“, sagt Nils, und keiner sieht dich an.'); } }
    ] }) },
  u_woelfe: { run: () => ({ title: 'Augen im Dunkel', portrait: 'astrid',
    html: `<p>Ein Rudel Frostwölfe folgt der Karawane seit dem Morgen. Am Abend werden sie mutig. Sie suchen die Schwächsten.</p>`,
    choices: [fightChoice({ title: 'Frostwölfe', enemies: ['frostwolf', 'frostwolf'] }, 'Die Wölfe vertreiben'),
      { text: 'Fleisch zurücklassen', meta: '−2 Vorräte, kein Kampf', disabled: G.supplies < 2, action: () => { G.supplies -= 2; addChronik(`Tag ${G.day}: Wir lassen den Wölfen Fleisch. Sie folgen uns nicht mehr.`); nodeDone(); } }] }) },
  u_wuerfel: { run: () => G.flags.took_loki ? { title: 'Ein Spiel am Wegrand', portrait: 'loki',
    html: `<p>Auf einem Findling sitzt Loki und schüttelt einen Becher. „Du schon wieder. Ein Wurf, kleiner Ofen. Ich schenke dir den Würfel, wenn du mir eine Frage beantwortest: Würdest du den Keim für einen einzigen Menschen hergeben?“</p>`,
    choices: [
      { text: '„Nein.“', meta: 'Karte: Lokis Würfel', action: () => { gainCard('wuerfel', false, { where: 'Spiel am Wegrand' }); G.lastQ = '„Nein.“'; nodeDone('„Das sagen alle“, sagt Loki, „bis sie den einen Menschen treffen.“'); } }, // [Story] Autoren prüfen: Fundort in der Chronik
      { text: '„Ja.“', meta: 'Karte: Lokis Würfel · Moral +3', action: () => { gainCard('wuerfel', false, { where: 'Spiel am Wegrand' }); changeMorale(3); nodeDone('„Dann weiß ich, wie es ausgeht“, sagt Loki und gibt dir den Würfel.'); } } // [Story] Autoren prüfen: Fundort in der Chronik
    ] } : { title: 'Ein Spiel am Wegrand', portrait: 'loki',
    html: `<p>Ein hagerer Fremder mit ungleichen Augen schüttelt einen Becher. „Zwei Tage Essen gegen fünf. Gerade gewinnst du, ungerade gewinne ich.“</p>`,
    choices: [
      { text: 'Spielen', meta: '2 Vorräte setzen', disabled: G.supplies < 2, action: () => { const win = rnd() < 0.5; G.supplies += win ? 5 : -2; G.answer = null; openInfo2(win ? 'Der Wurf: gewonnen' : 'Der Wurf: verloren', `<p>${win ? 'Gerade. Der Fremde lacht und zahlt.' : 'Ungerade. Der Fremde lacht und nimmt.'} ${EFF(win ? '+5 Vorräte' : '−2 Vorräte')}</p>`, 'Weiter', () => nodeDone()); } },
      { text: 'Weitergehen', action: () => nodeDone('Der Fremde würfelt allein weiter und gewinnt.') }
    ] } },
  u_schleier: { run: () => ({ title: 'Ein Schleier aus Webnebel', portrait: 'keim', bg: 'nebelkamm', img: (G.route && G.route.i < 3) ? 'zs_lager' : undefined,
    html: `<p>Eine Zunge des Weißen Webnebels liegt quer über dem Weg, dünn wie Atem. Wer hindurchgeht, hört Stimmen und vergisst kurz, wohin er wollte. Außen herum kostet es einen Tag.</p>`,
    choices: [
      { text: 'Hindurchgehen', meta: 'Ballastkarte „Zweifel“', action: () => { addBallast('zweifel', 'Webnebel-Schleier'); nodeDone(); } }, // [Story] Autoren prüfen: Fundort in der Chronik
      { text: 'Außen herum', meta: '+1 Tag Marsch', action: () => { G.route.extra += 1; nodeDone(); } }
    ] }) },
  u_naegel: { run: () => ({ title: 'Ein Amboss im Schnee', portrait: 'kaelen',
    html: `<p>Halb im Schnee: ein Amboss aus schwarzem Metall, der nicht rostet, und daneben eine Kiste Nägel. Zwergenarbeit, hunderte Jahre alt. Auf der Seite eine Rune, die niemand von euch lesen kann.</p>`,
    choices: [
      { text: 'Am Amboss arbeiten', meta: 'Eine Karte verbessern', action: () => pickCard('Welche Karte schmiedest du um?', c => !c.up && CARDS[c.id].up, i => { G.deck[i].up = true; kartenEreignis(G.deck[i].id, 'up'); addKnowledge('zwergen_amboss'); nodeDone(); }) },
      { text: 'Die Nägel mitnehmen', meta: '+2 Vorräte', action: () => { G.supplies += 2; addKnowledge('zwergen_amboss'); nodeDone(); } }
    ] }) },
  u_wanderer: { run: () => ({ title: 'Ein Wanderhändler', portrait: 'soren',
    html: `<p>Ein Mann mit drei Hunden und einem Schlitten voller Kram. Er hat Wolle, Salz, Brisingteile – und Geschichten, die er umsonst erzählt, damit man bleibt und kauft.</p>`,
    choices: [{ text: 'Handeln', action: () => openShop('wanderer', 'Wanderhändler', 'Er nimmt nur Vorräte. „Silber kann man nicht essen“, sagt er.') }, { text: 'Weiterziehen', red: true, action: () => nodeDone() }] }) },
  u_deserteur: { run: () => ({ title: 'Ein Kind aus Niflheim', portrait: 'ylva',
    html: `<p>In einer Schneehöhle findet Astrid ein Mädchen mit dem roten Tuch aus Niflheim. „Zwölf“, sagt es, bevor jemand fragt. „Ab dreizehn wird man gewogen.“ Seine Ärmel sind zweimal verlängert.</p>`,
    choices: [
      { text: 'Sie aufnehmen', meta: 'Sie fährt bei den Kindern mit', echo: true, action: () => { G.survivors += 1; changeMorale(-2); G.flags.nifl_kind = true; addKnowledge('niflheim_stollen'); addChronik(`Tag ${G.day}: Ein Kind aus Niflheim schließt sich der Karawane an.`); nodeDone('Sie setzt sich zu den Kindern, und zwei rücken weg.', 'Das Mädchen aus Niflheim deckt Jon die Füße zu, weil du sie mitgenommen hast.'); } },
      { text: 'Ihr Essen geben und den Weg nach Norden zeigen', meta: '−1 Tag Vorräte', action: () => { G.supplies = Math.max(0, G.supplies - 1); addKnowledge('niflheim_stollen'); nodeDone('Sie zählt das Brot nach und geht, ohne sich umzudrehen.', 'Nils fragt, ob das Mädchen aus Niflheim den Weg nach Norden gefunden hat.'); } }
    ] }) },
  u_runenstein: { run: () => ({ title: 'Ein Stein der Asen', portrait: 'astrid',   // Torvald ist tot (Neuling-Test): Astrid kennt die alten Steine
    html: `<p>Ein Runenstein aus der Zeit vor Ragnarök, golden ausgemalt. Er erzählt von einem Frieden: Die Asen nahmen „Gäste“ aus jedem Volk zu sich, Menschen, Zwerge und Riesenkinder, damit „niemand mehr die Hand gegen die Ordnung erhebe“. Darunter stehen Namen. ${G.visited.a2_geisel || film2('aw') ? 'Auch hier steht Viggo.' : 'Astrid liest einen davon zweimal. Sie sagt nicht, warum.'}</p>`,
    choices: [
      { text: 'Den Stein umstoßen', meta: '+1 Max-LP', action: () => { changeMorale(4); G.maxHp += 1; G.hp += 1; addKnowledge('asen_geiseln'); nodeDone('Vier Leute schieben mit, und der Stein fällt auf die Namen.'); } },
      { text: 'Die Namen abschreiben', meta: 'Wissen: Die Geiseln der Asen', echo: true, action: () => { addKnowledge('asen_geiseln'); G.flags.namen = true; addChronik(`Tag ${G.day}: Kari schreibt die Namen der Asen-Geiseln ab. Einer heißt Viggo.`); nodeDone('Nils hält dir die Rinde. Einer heißt Viggo. Den Namen schreibt Astrid selbst.'); } }
    ] }) },
  u_hinterhalt: { run: () => ({ title: 'Hinterhalt', portrait: 'astrid',
    html: `<p>Ein Pfiff, dann Schritte im Schnee. Plünderer ohne Banner, weder aus Niflheim noch von der Küste. Nur Menschen, die Hunger haben und Messer.</p>`,
    choices: [fightChoice({ title: 'Plünderer ohne Banner', enemies: ['pluenderer', 'fackel'], hpBonus: 0.85 }),
      { text: 'Einen Sack hinwerfen und weiterziehen', meta: '−3 Vorräte, Moral −2', disabled: G.supplies < 3, action: () => { G.supplies -= 3; changeMorale(-2); nodeDone(); } }] }) },
  u_quelle: { run: () => ({ title: 'Dampf zwischen den Steinen', portrait: 'keim',
    html: `<p>Aus einer Felsspalte steigt Dampf. Darunter ein Becken mit warmem Wasser, gerade groß genug für zehn Menschen gleichzeitig. Die Alten weinen, als sie die Füße hineinhalten.</p>`,
    choices: [{ text: 'Eine Stunde rasten', meta: schlittenListe(1).length ? '+3 LP · ein Schlitten taut auf' : '+3 LP', red: true, action: () => tauenLassen(() => { G.hp = Math.min(maxHpEff(), G.hp + klein(10)); nodeDone(); }) }] }) },
  u_keimecho: { run: () => ({ title: 'Ein fremder Traum', portrait: 'keim',
    html: `<p>Du träumst etwas, das du nie erlebt hast. Ein großer Baum brennt. Jemand öffnet ein Tor. Wasser kommt. Dann ist es dunkel.</p>`,
    choices: [{ text: 'Den Traum festhalten', meta: 'Eine starke Karte wählen · −3 LP', action: () => { zehrt(3, 2); openReward(true, () => nodeDone()); } },
      { text: 'Ihn loslassen', action: () => nodeDone() }] }) },
  u_arbeiterin: { when: () => G.route.i >= 2, run: () => ({ title: 'Eine Frau vom See', portrait: 'keim',
    html: `<p>Eine Frau in grauer Wolle, die Hände dunkel vom Pilzanbau. Sie kommt vom Spiegel-See. „In die warme Kuppel darf nur jeder Vierte“, sagt sie. „Mich haben sie genommen. Meinen Mann nicht. Da bin ich gegangen.“</p>`,
    choices: [
      { text: 'Sie mitnehmen', meta: 'Sie zieht mit · Wissen: Die Quote', echo: true, action: () => { G.survivors += 1; G.flags.arbeiterin = true; addKnowledge('quote_eins_von_vier'); nodeDone('Sie fragt nach Arbeit, bevor sie nach Essen fragt.'); } },
      { text: 'Ihr den Weg nach Westen zeigen', meta: 'Wissen: Die Quote', action: () => { addKnowledge('quote_eins_von_vier'); nodeDone('Sie bedankt sich, und am Abend ist ihre Spur zugeschneit.'); } }
    ] }) }
};

// Händler auf dem Weg
const ROUTE_SHOPS = {
  robbenjaeger: { title: 'Die Robbenjäger', portrait: 'soren', who: 'Robbenjäger von Rabenbucht',
    html: () => `<p>Drei Boote, kieloben auf dem Eis, darunter ein Lager aus Fell und Tran. Die Robbenjäger von Rabenbucht ${G.flags.soren === 'angeklagt' ? (v14() ? 'haben gehört, was Gunnar getan hat. Sie verlangen mehr.' : 'wissen, was du mit Soren gemacht hast. Sie verlangen mehr.') : 'kennen die Geschichte von Grünfjord schon. Sie sind vorsichtig, aber sie handeln.'}</p>`,
    intro: 'Robbenfleisch, Fett, Lederriemen. Und Dinge, die sie aus dem Eis gezogen haben.' },
  schmugglerin: { title: 'Die Schmugglerin am Eisbecken', portrait: 'runa', who: 'Nornen-Schmugglerin',
    html: `<p>In einer Eishöhle sitzt eine Norne ohne Abzeichen zwischen Kisten mit Brisingteilen. Sie verkauft, was die Herz-Kuppel nicht mehr braucht – oder nicht vermisst.</p>${Q('Schmugglerin', 'Verdandi rechnet in Menschen. Ich rechne in Fisch. Wir kommen beide auf dieselbe Zahl.')}`,
    intro: 'Brising, Pilzmehl, Karten aus den Archiven der Nornen.' }
};

// Lagerrunde vor der Etappe (Entwickler, 22.12.2026): erst am Feuer „Was nun?“, dann holt jemand die Karte,
// man sieht sie einmal, dann spricht Gefährte A, dann B, und zuletzt entscheidet Kari auf der Karte.
// [Story-Entwurf] von Claude, die Autoren prüfen Ton und Kanon.
// Jon fragt jeden Abend anders: Er zählt, wer noch kann, und sagt nie die ganze Wahrheit.
const JON_FRAGT = {
  0: 'Und? Wohin jetzt, bevor wir hier festfrieren?',
  1: 'Drei husten. Einer sagt, er hustet nicht, das ist der schlimmste. Wohin morgen?',
  2: 'Verbände hab ich noch für zwei Tage. Den Leuten hab ich vier gesagt. Wohin?',
  3: 'Nils hat gefragt, ob wir uns verlaufen haben. Ich hab Nein gesagt. Haben wir?',
  4: 'Heute hat keiner geklagt. Das gefällt mir nicht. Wohin morgen?',
  5: 'Die Knie sagen links. Meine Knie irren sich seit zehn Jahren. Wohin?',
  6: 'Inga redet nicht mehr. Sucht einen Weg aus, bei dem man nicht viel fragen muss.',
  7: 'Ich hab heute zwei Leuten gesagt, es sei nicht mehr weit. Macht mich nicht zum Lügner.',
  8: 'Zwei Söhne hat Ulf gehabt. Heute hab ich den zweiten aufgeschrieben. Wohin?',
  10: 'Am Meer war ich zuletzt, da war es noch Wasser. Wie kommen wir hin?'
};
// Kari spricht die nächste Person direkt an (Entwickler, 23.12.2026), je Etappe anders. [Story] Arbeitstexte, die endgültigen kommen mit E-40
// Warum reden sie gerade jetzt über den Weg? t = Einstieg, f = Karis Frage an den zweiten Ratgeber, lagen = was gerade vorgefallen ist (E-40)
const LAGE_TOD = () => (G.hungertote || []).length > (G.wegTote || 0);          // seit dem letzten Weggespräch ist jemand verhungert
const LAGE_KNAPP = i => G.supplies < LEGS[i].days + 2;                          // reicht nicht oder nur gerade so
const LAGE_GUNNAR = () => G.flags.gunnar_saecke === 'blossgestellt' && !G.flags.gunnar_weg;   // Streit seit Rabenbucht
const WEG_GESPRAECH = {
  0: { t: 'Jon hat die Kinder gezählt. Zweimal, weil es beim ersten Mal stimmte.', f: '„NAME, kennst du einen besseren Weg?“', lagen: [
    { wenn: () => G.flags.ylva === 'geschossen', t: 'Jon sagt seinem Enkel acht Namen: die vom Schlitten, an dem du vorbeigelaufen bist.', f: '„NAME, wo kommen wirklich alle durch?“' },
    { wenn: () => G.flags.ylva === 'verschont', t: 'Ein Kind hält dir seine Decke hin, weil du vor seinem Schlitten gestanden hast.' }] },
  1: { t: 'Hinter euch holt Rabenbucht die Netze ein, als wärt ihr schon lange fort.', f: '„NAME, würdest du auch da langgehen?“', lagen: [
    { wenn: LAGE_TOD, t: 'Nils hat {TOTER} aufgeschrieben und fragt, wie lang die Rinde reichen muss.' },
    { wenn: LAGE_GUNNAR, t: 'Gunnar sitzt allein, seit du seine zwei Säcke ins Lager gestellt hast.', f: '„NAME, sag du etwas, bevor Gunnar es tut.“' },
    { wenn: () => G.flags.soren === 'angeklagt', t: 'In Rabenbucht geht eine Tür zu, dann die nächste. Gewinkt hat keiner.' },
    { wenn: LAGE_KNAPP, t: 'Astrid zählt die Säcke. Sie ist schnell fertig.' }] },
  2: { t: 'Auf dem ersten Schlitten sitzt keiner mehr. Das Pferd zieht trotzdem.', f: '„NAME, was hätte die Fahrerin gesagt?“', lagen: [
    { wenn: LAGE_TOD, t: 'Beim Essen bleibt eine Schale übrig. Sie gehörte {TOTER}.' },
    { wenn: LAGE_KNAPP, t: 'Der Topf ist voll. Nur ist das meiste davon Schnee.' }] },
  3: { t: 'Odd hat die Mühle abgeschlossen. Der Schlüssel liegt noch drinnen.', f: '„NAME, du sagst nichts. Warum?“', lagen: [
    { wenn: LAGE_TOD, t: 'Die Decke von {TOTER} geht herum. Keiner will sie, und alle frieren.' },
    { wenn: LAGE_GUNNAR, t: 'Gunnar hat ausgerechnet, wer zu viel isst. Er selbst ist nicht dabei.' },
    { wenn: LAGE_KNAPP, t: 'In der Suppe sieht man den Boden. Er hat einen Sprung.' },
    { wenn: () => !G.companions.includes('odr'), t: 'Hinter euch tickt die Mühle. Sie klingt nicht, als würde sie euch vermissen.' }] },
  4: { t: 'Alle hinteren Schlitten sind noch da, weil du sie nicht aufgegeben hast. Jon weiß nicht, wohin mit der guten Nachricht.', f: '„NAME, würdest du dich da hinlegen?“', lagen: [
    { wenn: () => G.flags.zurueckgelassen, t: 'Hinten fahren keine Schlitten mehr, weil du sie am Kamm gelassen hast.' },
    { wenn: LAGE_TOD, t: 'Seit {TOTER} nicht mehr aufgewacht ist, weckt Jon alle zweimal.' },
    { wenn: LAGE_GUNNAR, t: 'Gunnar zählt laut, wer noch ziehen kann. Sich selbst vergisst er.' },
    { wenn: LAGE_KNAPP, t: 'Über das Essen klagt keiner mehr. Man müsste es erst finden.' }] },
  5: { t: 'Am wärmsten Feuer ist ein Platz frei. Gunnar ist ja jetzt woanders.', f: '„NAME, geht es auch anders?“', lagen: [
    { wenn: () => G.flags.zeitluege_haltung === 'ehrlich', t: 'Ein Alter sagt dein „für die Kinder“ nach und zieht seinen Schlitten an.' },
    { wenn: () => G.flags.zeitluege_haltung === 'wuetend', t: 'Dein Stiefel ist noch offen, weil du Torvalds Knoten aufgerissen hast.' },
    { wenn: () => G.flags.zeitluege_haltung === 'zweifelnd', t: 'Wer heute zieht, zieht freiwillig, denn du hast jeden gefragt.' },
    { wenn: LAGE_TOD, t: 'Nils hat die Rinde umgedreht. Hinten steht als Erstes {TOTER}.' },
    { wenn: LAGE_KNAPP, t: 'Nils teilt seinen Kanten in drei Tage. Der dritte ist sehr klein.' },
    { wenn: () => G.flags.runa_trust && !G.flags.see14, t: 'Runa steht hinter euch im Schnee und wartet ab, wohin ihr geht.' }] },
  6: { t: 'Inga legt Ivars Decke neben sich, bevor sie sich hinlegt.', f: '„NAME, welchen Weg nimmst du?“', lagen: [
    { wenn: () => G.flags.a2_rohre > 0, t: 'Am Rohr zischt es noch. Runa zählt die Stellen immer wieder nach.' },
    { wenn: i => LAGE_KNAPP(i) && G.flags.saved_bror, t: 'Das Rohr ist warm, aber satt macht es nicht. Bror hat daran geleckt.' }] },
  7: { t: 'Im Norden brennen Hrimnirs Feuer. Nils hört bei zwanzig auf zu zählen.', f: '„Siehst du das auch so, NAME?“', lagen: [
    { wenn: LAGE_TOD, t: 'Über {TOTER} hat keiner etwas gesagt. Jetzt reden alle lieber über den Weg.' },
    { wenn: LAGE_KNAPP, t: 'Jon sagt, hungrig läuft man leichter. Er sagt es im Sitzen.' },
    { wenn: () => G.visited.a2_geisel, t: 'Nils hat Namen aus der Geisel-Halle abgeschrieben. Viele waren so alt wie er.' }] },
  8: { t: 'Viggos Spur ist zugeschneit. Du siehst trotzdem hin.', f: '„NAME, hast du etwas Besseres?“', lagen: [
    { wenn: LAGE_TOD, t: 'Jon schreibt {TOTER} auf sein Leder. Der Platz darauf wird knapp.' },
    { wenn: LAGE_KNAPP, t: 'Der letzte Sack ist so leicht, dass Nils ihn trägt.' },
    { wenn: () => G.flags.a2_trotz, t: 'Astrid sagt, man hätte Hrimnir auch höflicher absagen können.' }] },
  10: { t: 'Pelles Spur führt nach Norden. Ein Stück ist er rückwärts gegangen, um zu winken.', f: '„NAME, wie kämst du zur Küste?“', lagen: [
    { wenn: LAGE_TOD, t: '{TOTER} wollte einmal das Meer sehen. Nils schreibt auf, dass es nicht mehr weit war.' },
    { wenn: LAGE_KNAPP, t: 'Zum ersten Mal riecht es nach Fisch. Zu essen gibt es nur den Geruch.' }] }
};
// Einmal je Etappe wählen und am Weg merken: r.gespraech = { t, f }
function wegGespraech(r) {
  if (r.gespraech) return r.gespraech;
  const W = WEG_GESPRAECH[r.i] || { t: '', f: '„NAME, was meinst du?“', lagen: [] }, L = W.lagen.find(x => x.wenn(r.i)) || W, tote = G.hungertote || [];
  r.gespraech = { t: L.t.replace('{TOTER}', tote.length ? tote[tote.length - 1].name : ''), f: L.f || W.f };
  G.wegTote = tote.length;
  return r.gespraech;
}
const ratFrage = (r, wer) => wer ? wegGespraech(r).f.replace('NAME', wer) : 'Und die anderen?';
function wegLager(r, A, B, legs, rat) {
  // Wer fragt: ein Mitreisender, der nicht Astrid ist (sie holt die Karte)
  const frage = ['Jon', 'Nils'].concat(rat.filter(Boolean).map(x => x.wer)).find(w => w !== 'Astrid' && ratDabei(w, r.i)) || 'Jon';
  return { bg: 'lager', kicker: `LAGER · ${A.name.toUpperCase()} · ABEND`, title: 'Wohin morgen?',
    html: SZ('Astrid rollt die Karte im Schnee aus, zwei Steine auf den Ecken.') + Q(frage, (frage === 'Jon' && JON_FRAGT[r.i]) || 'Und? Wohin jetzt, bevor wir hier festfrieren?'),
    choices: [{ text: 'Die Karte ansehen', red: true, action: () => { r.schritt = 'blick'; go('weg'); } }] };
}

// Reisebilder (bildszenen/reise.md, Welle 2): Nach der Wahl zeigt ein weites Bild, durch welche Welt der Weg führt.
// Ein Bild je Etappe, die Zeile darunter nennt den gewählten Weg. Danach legt sich die Karte darüber.
// Die Zeile wechselt mit dem gewählten Weg, das Bild bleibt (reise.md). Geprüft: Ton und Kanon (Autoren-Backlog 22.12.2026).
const REISEBILD = {
  0: { img: 'reise_terrassen', zeile: ['Unter den weißen Terrassen läuft der Uferweg. Kurz, und hinter jeder Klippe kann jemand warten.',
    'Am Fuß der Terrassen stehen die Stümpfe des Birkenwalds, kniehoch, so weit man sieht.'] },
  1: { img: 'reise_eismeer', zeile: ['Die Kinder schlittern über das Meer und wissen nicht, dass es Wasser war. Vom Gletscher her bellen Hunde.',
    'Ein Alter steht an der Mole, an der er einmal um seine Frau gefreit hat. Die Ringe hielten Flotten. Heute hält einer eine Eisangel.'] },
  2: { img: 'reise_hochpfad', zeile: ['Unten im Fjordarm liegt ein Schiff im Eis. Dort hinunter führt der Weg.',
    'Oben auf dem Grat reißt der Wind an den Schals. Tief unten liegt ein Schiff im Eis.'] },
  3: { img: 'reise_muehlenstrasse', zeile: ['Die Straße der Mühlen läuft schnurgerade in den Nebel. Keine Mühle dreht sich mehr. Hinten klappert noch ein Flügel. Er mahlt nichts.',
    'Die Straße der Mühlen bleibt links zurück. Der Umweg durchs Geröll ist länger, dahinter soll es dampfen.'] },
  5: { img: 'key_a2_rohr', zeile: ['Über das Tal läuft ein Rohr auf Steinpfeilern und dampft. Steil hinunter geht es, an Verdandis letzten Wachen vorbei.',
    'Über das Tal läuft ein Rohr auf Steinpfeilern und dampft. Unten in der Rinne läuft warmes Wasser. Wärme, die nicht Kari gehört.'] },
  // Akt II: die Zeile ist der Wegtext aus ROUTES
  6: { img: 'reise_asenstrasse' }, 7: { img: 'reise_schwertreihen' }, 8: { img: 'reise_torfstich' }, 10: { img: 'reise_walstrand' } };
function wegReisebild(r, A, B, legs) {
  const R = REISEBILD[r.i], weg = legs[r.p];
  return { bg: R.img, img: R.img, kicker: `UNTERWEGS · ${A.name.toUpperCase()} → ${B.name.toUpperCase()}`, title: weg.name,
    html: `<p>${!R.zeile ? weg.text : Array.isArray(R.zeile) ? (R.zeile[r.p] || R.zeile[0]) : R.zeile}</p>`, choices: [{ text: 'Weiter', red: true, action: () => { r.reise = false; go('weg'); } }] };
}

// ---------- Szenen ----------
Object.assign(SCENES, {
  weg: () => {
    if (lohnOffen()) setTimeout(() => { if (G && G.scene === 'weg' && lohnOffen()) grindLohn(); }, 0);
    const r = G.route, legs = wegeDerEtappe(r.i), L = LEGS[r.i];
    const A = MAP_NODES.find(n => n.id === L.from), B = MAP_NODES.find(n => n.id === L.to);
    const R = mapRegion(A, B);
    // Etappe (Entwickler, 21.12.2026), vier Schritte:
    // 1. Blick: die Karte einmal ganz. 2. Wegrat: Karte klein, je ein Gefährte erzählt nacheinander zu einem Weg.
    // 3. Wahl: Karte groß, Tippen lässt einen Weg aufleuchten, dann „Aufbrechen“. 4. Unterwegs: nur der gewählte Weg,
    //    die Karawane wandert von Station zu Station.
    const rat = r.p === null ? ratSprecher(r.i) : [];
    if (r.p === null && r.schritt === undefined) { r.schritt = v14() ? 'wahl' : einfach() ? 'rat' : 'lager'; r.ratStep = 0; }
    if (r.schritt === 'lager') return wegLager(r, A, B, legs, rat);
    if (r.reise) return wegReisebild(r, A, B, legs);
    if (r.schritt === 'rat') { while ((r.ratStep || 0) < legs.length && !rat[r.ratStep || 0]) r.ratStep = (r.ratStep || 0) + 1; if ((r.ratStep || 0) >= legs.length) r.schritt = 'wahl'; }
    const zeig = r.p === null && r.schritt === 'rat' ? (r.ratStep || 0) : -1;
    const E = legs.length === 2 && ETAPPE_PUNKTE[r.i], punkt = p => ({ x: p[0], y: p[1] });
    const box = zeig >= 0 ? { x: 41, y: 13, w: 57, h: 60 } : E ? etappeBox(E) : { x: 0, y: 0, w: 100, h: 100 };   // Wegrat: Sprecher links, Karte rechts
    const B2 = p => ({ x: box.x + p.x * box.w / 100, y: box.y + p.y * box.h / 100 });
    let svg = '';
    const pins = [];
    const kurve = pts => { let d = `M${pts[0].x},${pts[0].y}`; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += ` C${p1.x + (p2.x - p0.x) / 6},${p1.y + (p2.y - p0.y) / 6} ${p2.x - (p3.x - p1.x) / 6},${p2.y - (p3.y - p1.y) / 6} ${p2.x},${p2.y}`; } return d; };
    const SA = E ? punkt(E.start) : { x: 7, y: 36 }, SB = E ? punkt(E.ziel) : { x: 93, y: 36 }, n = legs.length, row = k => n === 1 ? 36 : n === 2 ? 25 + k * 22 : 20 + k * 15;
    const welle = (k, j) => Math.sin((j + 1 + r.i * 1.7 + k) * 1.9) * 4;
    const posVon = (k, m) => E ? (P => j => P[j])(etappePunkte(E, k, m)) : j => ({ x: 22 + (m === 1 ? 28 : j * (56 / (m - 1))), y: row(k) + welle(k, j) });
    let reise = null;
    legs.forEach((path, k) => {
      const m = path.nodes.length, act = r.p === k, pos = posVon(k, m);
      if (r.p !== null && !act) return;                                   // unterwegs: der andere Weg ist ausgeblendet
      const hell = act || zeig === k || (r.schritt === 'wahl' && r.sel === k), blass = (zeig >= 0 && zeig !== k) || (r.schritt === 'wahl' && r.sel != null && r.sel !== k);
      const pts = [SA].concat(path.nodes.map((_, j) => pos(j)), [SB]);
      if (!blass) svg += `<path d="${kurve(pts)}" fill="none" stroke="rgba(20,15,11,.6)" stroke-width="${hell ? 6.5 : 5}" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`;
      svg += `<path ${act && r.einblenden ? 'class="weg-einblenden" pathLength="1000"' : ''} d="${kurve(pts)}" fill="none" stroke="${hell ? '#e0632c' : '#e9d2a0'}" stroke-width="${hell ? 3.4 : 2.6}" stroke-dasharray="${hell ? '' : '7 6'}" stroke-linecap="round" vector-effect="non-scaling-stroke" opacity="${blass ? .22 : .95}"/>`;
      const art = WEG_ART[path.art];
      pins.push(Object.assign(E ? etappeName(E, k) : { x: 17, y: row(k) + (k === 0 ? -9 : 9) }, { cls: 'wegname' + (blass ? ' faded' : '') + (hell ? ' hell' : ''), label: `${art.ico ? art.ico + ' ' : ''}${path.name}${v14() ? '' : ` · ${mitZeichen(vorrat(marschKosten(path.days)))}`}`,
        action: () => { if (r.p === null) { r.schritt = 'wahl'; r.sel = k; go('weg'); } } }));
      path.nodes.forEach((nd, j) => { const T = NODE_TYPES[nd.t];
        pins.push({ x: pos(j).x, y: pos(j).y, icon: T.icon, cls: 'node t' + (nd.t === '?' ? 'q' : nd.t) + (blass ? ' faded' : '') + (act && j === r.n ? ' next' : ''),
          label: nd.t === 'ereignis' ? 'Ereignis' : T.label, done: act && j < r.n,
          action: () => { if (r.p === null) { r.schritt = 'wahl'; r.sel = k; return go('weg'); } if (j < r.n) return; if (j !== r.n) return toast('Erst der nähere Ort.'); go('knoten'); } }); });
      if (act) reise = { pts, von: r.n, kurve };
      if (act && r.einblenden) setTimeout(() => { r.einblenden = false; }, 0);
    });
    [[A, SA, 0], [B, SB, 1]].forEach(([nd, p, k]) => pins.push({ x: p.x, y: p.y, icon: k ? '◎' : '●', cls: 'station' + (k || r.p !== null ? '' : ' hier'), label: k || r.p !== null ? nd.name : 'Hier · ' + nd.name, action: () => toast(k ? `Ziel: ${nd.name}` : `Aufbruch: ${nd.name}`) }));
    pins.forEach(p => { const q = B2(p); p.x = q.x; p.y = q.y; if (E && zeig < 0 && (p.cls || '').startsWith('wegname')) p.y = Math.max(17, Math.min(67, p.y)); if (zeig >= 0) p.cls = (p.cls || '') + ' klein'; });
    // Die Karawane wandert zur nächsten Station (einmal pro Station)
    let marker = '';
    if (reise) {
      const P = reise.pts, a = P[Math.min(r.n, P.length - 2)], b = P[Math.min(r.n + 1, P.length - 1)];
      const ziel = B2(r.angekommen === r.n ? b : a);
      const u = unterwegsStand(); marker = `<div class="reise-marker" style="left:${ziel.x}%;top:${ziel.y}%">${u ? `<span class="reise-hier">Hier</span>` : ''}</div>`;
      if (r.angekommen !== r.n) { const von = r.n; setTimeout(() => reiseAnimation(P, von, B2), 60); r.angekommen = r.n; }
    }
    const etappeBg = `<div class="etappe-karte${zeig >= 0 ? ' klein' : ''}" style="left:${box.x}%;top:${box.y}%;width:${box.w}%;height:${box.h}%">${E ? `<img class="etappe-bild" src="assets/szenen/etappe_${r.i}.jpg" alt="">` : mapBgHTML(R, '')}<svg class="etappe-linien" viewBox="0 0 100 100" preserveAspectRatio="none">${svg}</svg></div>`
      + (zeig >= 0 && SPRECHER[rat[zeig].wer] ? `<div class="weg-sprecher links">${figurFrei(SPRECHER[rat[zeig].wer], 'links')}</div>` : '') + marker;
    const ch = [];
    let html = '';
    const kopf = { bgHTML: etappeBg, mapScene: true, etappe: true, etappeBild: !!E, etappeRat: zeig >= 0, portrait: null, kicker: `WEG · ${A.name.toUpperCase()} → ${B.name.toUpperCase()} · TAG ${(unterwegsStand() || { tag: G.day }).tag}`, title: `Etappe nach ${B.name}`, pins };
    if (r.p === null) {
      if (r.schritt === 'blick' && einfach()) r.schritt = 'wahl';   // kein Wegrat mehr: Karte ansehen, Weg antippen
      if (r.schritt === 'blick') {
        html = `<p>Das Pergament ist steif vor Kälte. ${legs.length === 2 ? 'Zwei Wege' : legs.length + ' Wege'} führen nach ${B.name}.</p>`;
        if (rat.some(Boolean)) ch.push({ text: 'Was meint ihr?', red: true, action: () => { r.schritt = 'rat'; r.ratStep = 0; go('weg'); } });
        else ch.push({ text: 'Den Weg wählen', red: true, action: () => { r.schritt = 'wahl'; go('weg'); } });
      } else if (zeig >= 0) {
        // Wegrat: ein Gefährte erzählt, der besprochene Weg leuchtet, die Karte ist klein wie im Gespräch.
        const auftakt = rat.findIndex(Boolean) === zeig ? wegGespraech(r).t : '';   // nur über dem ersten Rat
        html = `<div>${auftakt ? `<p class="regie">${auftakt}</p>` : ''}<p class="weg-wer">${rat[zeig].wer} · ${legs[zeig].name}</p><p>„${rat[zeig].text}“</p></div>`;
        const rest = legs.some((_, k) => k > zeig && rat[k]);
        ch.push({ text: rest ? ratFrage(r, (rat.slice(zeig + 1).find(Boolean) || {}).wer) : 'Kari entscheidet', red: true, action: () => { r.ratStep = zeig + 1; if (!rest) r.schritt = 'wahl'; go('weg'); } });
      } else {
        // Wahl (Entwickler, 22.12.2026): Tippen auf einen Weg ist die Entscheidung. Kein extra „Aufbrechen“-Schritt;
        // danach leuchtet der gewählte Weg einmal auf und zieht sich durch, der andere verblasst.
        const aufbrechen = k => { r.sel = k; r.p = k; r.angekommen = -1; r.einblenden = true; if (REISEBILD[r.i]) r.reise = true;
          r.chronik = rat[k] && !einfach() ? `Tag ${G.day}: Wir nehmen ${legs[k].name}, wie ${rat[k].wer} geraten hat.` : null;
          if (r.chronik) addChronik(r.chronik);
          // Rat mit kleinen Folgen (Martin-1, Entwickler 21.12.2026): wer überstimmt wurde, grollt bei der Ankunft (Moral −1 wird erst dort verbucht).
          const ander = legs.findIndex((_, j) => j !== k && rat[j]);
          G.ratGroll = ander >= 0 && !einfach() ? { wer: rat[ander].wer, weg: legs[ander].name } : null;
          go('weg'); };
        legs.forEach((path, k) => { const art = WEG_ART[path.art];
          // Entwickler 22.12.2026: nur Tage und ein kurzer Satz, wer rät und wie viele Stationen ist egal
          const R1 = rat[k] && SPRECHER[rat[k].wer];
          ch.push({ text: `<span class="wegkopf">${R1 ? `<img src="assets/portraits/${R1}.jpg" alt="${rat[k].wer} rät dazu">` : ''}<span class="wegname-t">${path.name}<small>${path.lohn || art.txt || ''}</small></span><span class="wegpreis">${v14() ? path.nodes.map(n => NODE_TYPES[n.t].icon).join(' ') : mitZeichen(vorrat(marschKosten(path.days)))}</span></span>`, meta: v14() ? gefahrSatz(r.i, path.nodes) : path.text, cls: 'wegwahl',
            done: false, red: true, action: () => aufbrechen(k) }); });
      }
    } else {
      const path = legs[r.p], roh = path.days + r.extra, days = marschKosten(roh);   // roh weitergeben: Die Küche spart nur einmal
      html = `<p><strong>${path.name}</strong> nach ${B.name}: ${mitZeichen(vorrat(days))} von ${mitZeichen(vorrat(G.supplies))}${days < roh ? ' <small>(Die Küche spart 1.)</small>' : ''}${G.supplies < days ? ' <span class="warn-supply">⚠\uFE0E Das reicht nicht.</span>' : ''}</p>`;
      if (r.n < path.nodes.length) {
        const nd = path.nodes[r.n];
        ch.push({ text: `Weiter: ${NODE_TYPES[nd.t].icon} ${NODE_TYPES[nd.t].label}`, red: true, action: () => go('knoten') });
        // Entwickler 22.12.2026: kein Zurück nach der Wahl; nach dem Einblenden geht es von selbst zur ersten Station
        if (r.n === 0 && !r.autoStart) { r.autoStart = true; setTimeout(() => { if (G.scene === 'weg' && G.route === r && r.n === 0) go('knoten'); }, 1700); }
      } else {
        ch.push({ text: 'Nachtlager aufschlagen', meta: supplyMeta(r.i, roh - L.days), red: true, action: () => {
          G.leg = { i: r.i, step: 'event', extra: roh - L.days }; G.route = null; go(L.scene); } });
      }
    }
    return Object.assign(kopf, { html, choices: ch });
  },

  knoten: () => {
    const nd = curNode();
    let t = nd.t;
    if (t === '?') {
      const id = resolveUnknown(nd), ev = EVENTS[id].run();
      return Object.assign({ bg: ev.bg || 'marsch', kicker: '? · UNBEKANNT', img: 'ev_' + id }, ev);
    }
    if (t === 'kampf' || t === 'elite') {
      const f = ROUTE_FIGHTS[nd.id];
      const ch = [{ text: t === 'elite' ? (f.jagd || 'Den Bären jagen (Elite)') : 'Kämpfen', meta: t === 'elite' ? `Harter Kampf · +${nd.id === 'baer' ? 5 : 2} Vorräte · Relikt · bessere Karten` : '', red: true,
        action: () => startFight({ title: f.title, enemies: f.enemies, isElite: t === 'elite', rewards: t === 'elite' ? 'elite' : 'normal', hpBonus: f.hpBonus, waechst: f.waechst,
          onWin: () => { if (f.onWin) f.onWin(); if (nd.id !== 'baer') { G.supplies += 2; toast('Beute: +2 Vorräte'); } if (nd.id === 'baer') { G.flags.baer = 'erlegt'; G.supplies += 5; addChronik('Fjordarm: Der Frost-Bär ist erlegt.'); } nodeDone(); } }) }];
      if (t === 'elite') ch.push({ text: 'Der Spur ausweichen', action: () => { if (nd.id === 'baer') G.flags.baer = 'gemieden'; nodeDone(); } });
      return { bg: 'marsch', img: 'ev_' + nd.id, portrait: f.portrait, kicker: `${NODE_TYPES[t].icon} ${NODE_TYPES[t].label.toUpperCase()}`, title: f.title, html: typeof f.html === 'function' ? f.html() : f.html, choices: ch };
    }
    if (t === 'ereignis') return Object.assign({ bg: 'marsch', kicker: '✦ EREIGNIS', img: 'ev_' + nd.id }, EVENTS[nd.id].run());
    if (t === 'haendler') {
      const s = ROUTE_SHOPS[nd.id];
      return { bg: 'marsch', portrait: s.portrait, kicker: '⚖ HÄNDLER', title: s.title, html: typeof s.html === 'function' ? s.html() : s.html,
        choices: [{ text: 'Handeln', action: () => openShop(nd.id, s.who, s.intro) }, { text: 'Weiterziehen', red: true, action: () => nodeDone() }] };
    }
    const RS = (typeof A2_RESTS !== 'undefined' && A2_RESTS[nd.id]) || null;
    if (t === 'rast') return { bg: 'marsch', img: RS ? RS.img : 'ev_quelle', portrait: 'keim', kicker: '♨ RAST', title: RS ? RS.title : rastOrt()[0],
      html: RS ? RS.html : `<p>${rastOrt()[1]}</p>`,
      choices: [{ text: 'Rasten', red: true, action: () => openRest({ heal: 18, upgrade: G.companions.includes('odr'), onDone: () => { G.rasten = (G.rasten || 0) + 1; nodeDone(); } }) }] };
  }
});

// ---------- Tageslicht in den Stationen ----------
// Pro Tag schafft man zwei Orte. Wer mehr sehen will, bleibt einen Tag länger: −1 Tag Vorräte.
// Einfaches Urdgrund: In Orten hat man so viel Zeit, wie man will.
function daylightInit(st) { if (!G.daylight || G.daylight.st !== st) G.daylight = { st, left: 2, seen: {} }; }
function daylightPins(st, pins) {
  if (einfach()) return pins;
  daylightInit(st);
  const D = G.daylight;
  return pins.map(p => p.free ? p : Object.assign({}, p, { action: () => {
    const k = p.key || p.label;
    if (D.seen[k]) return p.action();
    if (D.left > 0) { D.left--; D.seen[k] = true; return p.action(); }
    if (G.supplies < 1) return toast('Keine Vorräte mehr, um einen Tag länger zu bleiben.');
    openInfo2('Die Sonne sinkt', `<p>Für heute ist es zu spät. Willst du einen Tag länger in ${placeName(st)} bleiben? Dann kannst du zwei weitere Orte besuchen.</p><p>${EFF('−1 Tag Vorräte')} ${EFF('+1 Tag')}</p>`,
      'Einen Tag bleiben', () => { G.supplies -= 1; G.day += 1; D.left = 1; D.seen[k] = true; saveGame(); p.action(); }, 'Nein');
  } }));
}
function daylightLine(st) {
  if (einfach()) return '';
  daylightInit(st);
  const n = G.daylight.left;
  return `<p class="daylight" onclick="toast('Pro Tag schaffst du zwei Orte. Ein weiterer Tag kostet 1 Tag Vorräte. Gespräche an einem Ort sind frei.')">☀ ${n > 0 ? `Heute noch <b>${n} ${n === 1 ? 'Ort' : 'Orte'}</b>` : 'Die Sonne ist untergegangen'}</p>`;
}

// Händler (Rabenbucht, Weg, Unbekanntes, Winterlauf): Vorräte sind die Währung
// 2.0: Karten nach Seltenheit bepreist, Entfernen wird jedes Mal teurer, ein Relikt und ein Trank im Angebot
// Ortspreise (Designrunde Handel 22.12.2026): Jeder Händler hat etwas Billiges und etwas Teures, passend zu dem, was der Ort hat.
// Werte ersetzen den Normalpreis (salbe 2, trank 2, relikt 4) oder verschieben ihn (karte, entfernen).
const ORTSPREIS = {
  robbenjaeger:    { salbe: 1, entfernen: 1, billig: 'Salbe aus Robbenfett', teuer: 'Karte abgeben' },
  schmugglerin:    { relikt: 3, karte: 1, billig: 'Relikt aus Nornen-Lagern', teuer: 'Karten' },
  a2_ueberlaeufer: { relikt: 3, salbe: 3, billig: 'Relikt', teuer: 'Salbe' },
  a2_torfhaendler: { trank: 1, relikt: 5, billig: 'Trank', teuer: 'Relikt' },
  a2_tribut:       { relikt: 3, salbe: 3, billig: 'Relikt aus alten Schätzen', teuer: 'Salbe' },
  a2_kueste:       { trank: 1, salbe: 3, billig: 'Trank', teuer: 'Salbe' }
};
function openShop(key, who, intro, onClose) {
  key = key || 'hrafnvik'; who = who || 'Tauschhändlerin der Sippen';
  intro = intro || 'Die Händlerin wiegt jede Ware mit der Hand. Bezahlt wird mit Vorräten: Trockenfisch, Gerste, Robbenfett. „Kein Brising“, sagt sie. „Das hält warm, nicht satt.“';
  if (v14() && ROUTE_SHOPS[key] && G.route && G.scene !== 'a2_kliff') key += '#' + G.route.i;   // jede Etappe hat ihre eigene Auslage
  G.shops = G.shops || {};
  let sh = G.shops[key];
  if (!sh || !sh.picks || typeof sh.picks[0] === 'string') {
    sh = G.shops[key] = { picks: rollRewards('shop'), bought: {}, relic: einfach() && rnd() < .5 ? null : randomRelic(G.winter ? ['common', 'uncommon', 'rare'] : ['common', 'uncommon']), potion: randomPotion() };
    if (G.winter) { const mehr = rollRewards('shop').filter(p => !sh.picks.some(x => x.id === p.id)); sh.picks = sh.picks.concat(mehr).slice(0, 4); }
  }
  const extra = (key === 'robbenjaeger' && G.flags.soren === 'angeklagt' ? 1 : 0) + (G.winter && G.winter.stufe >= 4 ? 1 : 0);
  const OP = ORTSPREIS[key] || {};
  const W = !!G.winter, A2 = W && G.winter.floor >= AKT2_AB;   // Im Winterlauf sind Vorräte nur Geld: mehr Lohn, höhere Preise. In der Geschichte sind sie auch Brot.
  const rab = schlittenHilft('speicher') ? 1 : 0, billiger = n => Math.max(1, n - rab);   // Gunnars Speicher (S-35)
  const salbeK = W ? 4 : billiger(OP.salbe != null ? OP.salbe : 2), trankK = W ? 4 : OP.trank != null ? OP.trank : 2, reliktK = (W ? (A2 ? 14 : 11) : OP.relikt != null ? OP.relikt + (einfach() ? 2 : 0) : einfach() ? 6 : 4) + extra - rab, essenK = W ? (A2 ? 8 : 6) : billiger(3);
  const priceOf = id => billiger(((A2 ? { common: 5, uncommon: 8, rare: 13 } : W ? { common: 4, uncommon: 6, rare: 10 } : einfach() ? { common: 2, uncommon: 4, rare: 7 } : { common: 2, uncommon: 3, rare: 4 })[stufe(id)] || 2) + extra + (OP.karte || 0));
  const can = n => G.supplies >= n;
  if (v14() && !W) return laden14(key, who, sh, intro, onClose);
  const rmCost = (G.removeCost || 3) + (OP.entfernen || 0);
  window._ansehen = i => { const p = sh.picks[i]; if (!can(priceOf(p.id)) || sh.bought[i]) return; karteGross({ id: p.id, up: p.up, rune: p.rune }, { okText: `Tauschen (${priceOf(p.id)} Vorräte)`, ok: () => window._buy(i) }); };
  window._buy = i => { const p = sh.picks[i]; const cost = priceOf(p.id); if (!can(cost) || sh.bought[i]) return; G.supplies -= cost; sh.bought[i] = true; gainCard(p.id, !!p.up, { rune: p.rune, wahl: true, chronik: `${who}: ${CARDS[p.id].name} gegen Vorräte getauscht.` }); saveGame(); const neu = G.deck[G.deck.length - 1]; tauschWahl(neu, () => openShop(key, who, intro, onClose)); };
  window._buyRelic = () => { if (!sh.relic || sh.relicBought || !can(reliktK)) return; G.supplies -= reliktK; sh.relicBought = true; gainRelic(sh.relic); saveGame(); openShop(key, who, intro, onClose); };
  window._buyPotion = () => { if (!sh.potion || sh.potionBought || !can(trankK) || G.potions.length >= POTION_SLOTS) return; G.supplies -= trankK; sh.potionBought = true; gainPotion(sh.potion); saveGame(); openShop(key, who, intro, onClose); };
  const ballastK = billiger(3);   // Spieldesigner, 24.12.2026: überall gleich, ohne Ortsaufschlag
  const packK = billiger(4);   // [Wert] Spieldesigner
  const btns = [
    einfach() ? { text: `Deck neu packen (${packK} Vorräte)`, disabled: !can(packK) || !(G.schlitten || []).length, action: () => { closeOverlay('ov-shop'); packen({ preis: packK, zurueck: () => openShop(key, who, intro, onClose), done: () => openShop(key, who, intro, onClose) }); } } :
    { text: `Karte abgeben (${rmCost} Vorräte)`, disabled: !can(rmCost) || sh.removed, action: () => pickCard('Welche Karte gibst du ab?', darfWeg, i => { G.supplies -= rmCost; G.removeCost = (G.removeCost || 3) + (W ? 2 : 1); sh.removed = true; const c = G.deck.splice(i, 1)[0]; kartenEreignis(c.id, 'weg', null, `${who}: ${CARDS[c.id].name} abgegeben.`); saveGame(); openShop(key, who, intro, onClose); }) },
    ...(einfach() && (hatBallast() || sh.abgelegt) ? [{ text: `Ballast ablegen (${ballastK} Vorräte)`, disabled: !can(ballastK) || sh.abgelegt || !hatBallast(), action: () => ballastAblegen(() => { G.supplies -= ballastK; sh.abgelegt = true; saveGame(); openShop(key, who, intro, onClose); }) }] : []),
    { text: `Salbe: +4 LP (${salbeK} Vorräte)`, disabled: !can(salbeK) || sh.salve, action: () => { G.supplies -= salbeK; sh.salve = true; G.hp = Math.min(maxHpEff(), G.hp + klein(12)); saveGame(); openShop(key, who, intro, onClose); } },
    { text: `Satt essen: +2 Max-LP (${essenK} Vorräte)`, disabled: !can(essenK) || sh.essen, action: () => { G.supplies -= essenK; sh.essen = true; G.maxHp += klein(5); G.hp += klein(5); saveGame(); openShop(key, who, intro, onClose); } },
    { text: 'Fertig', red: true, action: () => { closeOverlay('ov-shop'); if (onClose) onClose(); else renderScene(); } }
  ];
  if (!einfach()) setTimeout(() => coach('handel', TUTORIAL.handel), 50);   // in der Geschichte sagt es die Zeile im Laden selbst
  const R = sh.relic && RELICS[sh.relic], P = !einfach() && sh.potion && POTIONS[sh.potion];
  overlay('ov-shop', `${who} · ${W ? `Vorräte: ${G.supplies}` : mitZeichen(vorrat(G.supplies))}`, `<p${W ? ' hidden' : ''}>${intro || ''}${W ? '' : ' Jeder Vorrat, den du hier ausgibst, fehlt auf dem Marsch.'}</p>${OP.billig && (!einfach() || !/Relikt/.test(OP.billig) || sh.relic) && !(einfach() && /Trank/.test(OP.billig)) ? `<p class="hinweis">Hier billig: ${OP.billig} · teuer: ${einfach() ? OP.teuer.replace(/^Karte abgeben$|^Trank$/, 'alles andere') : OP.teuer}</p>` : ''}
    <div class="shopgrid"><div class="cardgrid">${sh.picks.map((p, i) => `<button class="pick ${p.rune ? 'is-rune' : ''}" ${sh.bought[i] || !can(priceOf(p.id)) ? 'disabled' : ''} onclick="window._ansehen(${i})">${cardHTML({ id: p.id, up: p.up, rune: p.rune }, 'md')}<div class="note" style="text-align:center">${sh.bought[i] ? 'getauscht' : mitZeichen(priceOf(p.id) + ' Vorräte')}</div></button>`).join('')}</div>
    <div class="relic-list">${R ? `<button class="relic-pick" ${sh.relicBought || !can(reliktK) ? 'disabled' : ''} onclick="window._buyRelic()">${reliktMedaillon(sh.relic)}<b>${R.name}</b><span>${reliktText(sh.relic)}</span><em>${sh.relicBought ? 'getauscht' : mitZeichen(reliktK + ' Vorräte')}</em></button>` : ''}
    ${P ? `<button class="relic-pick" ${sh.potionBought || !can(trankK) || G.potions.length >= POTION_SLOTS ? 'disabled' : ''} onclick="window._buyPotion()"><b>Trank: ${P.icon} ${P.name}</b><span>${P.text}</span><em>${sh.potionBought ? 'getauscht' : G.potions.length >= POTION_SLOTS ? 'kein Platz' : trankK + ' Vorräte'}</em></button>` : ''}</div></div>`, btns, true);
}
// Sechs Rasten statt einer (E-106), der Reihe nach je Lauf
const RASTORTE = [['Die warme Quelle', 'Zwischen den Felsen dampft eine Quelle. Heute Nacht muss sich keiner an den anderen drängen.'], ['Hinter dem großen Felsen', 'Hier geht kein Wind. Erst jetzt merken alle, wie laut er war.'], ['Der alte Stall', 'Dicke Mauern, ein halbes Dach. Es riecht noch ein wenig nach Heu. Jon bleibt lange stehen und atmet.'],
  ['Die Mulde', 'Kari setzt sich hin, und der Schnee um ihn taut. Einer nach dem anderen rückt näher. Am Morgen liegt Kari ganz am Rand.'], ['Eine stille Nacht', 'Es schneit nicht, und der Rauch steigt gerade nach oben. Astrid gefällt das nicht, den sieht man weit. Alle anderen schlafen.'], ['Das Haus ohne Tür', 'Im Balken stehen Namen, alle in derselben Schrift. Nils liest sie vor und sagt jedem Gute Nacht.']];
const rastOrt = () => RASTORTE[(G.rasten || 0) % RASTORTE.length];

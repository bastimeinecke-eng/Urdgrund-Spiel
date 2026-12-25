// Karawane als großes Bild (S-57). Regeln: tross.js. Bilder vorläufig aus a2_lager_voelker zusammengesetzt, neue Bilder: B-33.
// Jede Gruppe ist eine eigene Ebene mit fester Stelle (Prozent vom Bild 16:9). Geht sie, bleibt ihr Platz leer.
const TROSS_BILD = {   // x, y = Mitte · b = Breite · alles in Prozent des Bildes
  ruest:   { bild: 'kar_ring', x: 29.2, y: 63, b: 19 },
  boote:   { bild: 'kar_boote', x: 44, y: 60, b: 16 },
  spaeher: { bild: 'kar_lampe', x: 58.6, y: 61.4, b: 14 },
  werk:    { bild: 'kar_ring', x: 72.4, y: 64, b: 19, um: 1 },
  krank:   { bild: 'kar_stein', x: 25.5, y: 82.6, b: 25, um: 1 },
  kinder:  { bild: 'kar_ring', x: 47.2, y: 80.6, b: 23 },
  kessel:  { bild: 'kar_stein', x: 69, y: 83.2, b: 25 }
};
const TROSS_ZEICHEN = {
  ruest: '<path d="M12 2.500 4 5.500v6.500c0 5 4 7.500 8 9.500 4-2 8-4.500 8-9.500V5.500z"/>', werk: '<path d="M4 20 14 10M11 5l3-3 8 8-3 3zM11 5l8 8"/>', krank: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
  kinder: '<circle cx="8" cy="7" r="3"/><circle cx="17" cy="10" r="2.400"/><path d="M3 21c0-6 2-9 5-9s5 3 5 9M13 21c0-4 1-7 4-7s4 3 4 7"/>', spaeher: '<path d="M2 12c5-8 15-8 20 0-5 8-15 8-20 0z"/><circle cx="12" cy="12" r="3"/>',
  boote: '<path d="M2 14h20l-4 6H6zM12 14V3l7 8h-7"/>', kessel: '<path d="M4 10h16l-2 10H6zM2 10h20M9 6c0-2 2-2 2-4M14 6c0-2 2-2 2-4"/>' };
const trossSvg = id => `<svg viewBox="0 0 24 24" aria-hidden="true">${TROSS_ZEICHEN[id]}</svg>`;
// Knopf oben in der Leiste: ein Punkt je Gruppe, leer = fort
function trossKnopf() {
  const da = Object.keys(G.tross.da);
  return `<button class="stat schl" onclick="openTross()" aria-label="Karawane, ${da.length} Gruppen">${SCHLITTEN_ZEICHEN}<span class="schl-punkte">${da.map(() => '<i class="z0"></i>').join('')}${G.tross.weg.map(() => '<i class="z2"></i>').join('')}</span></button>`;
}
function trossGruppe(id, o) {
  const B = TROSS_BILD[id], da = trossDa(id), S = TROSS[id], wahl = o.wahl && o.wahl.includes(id), weg = !da && G.tross.weg.find(w => w.id === id);
  if (!da && !weg) return '';
  return `<div class="tr-g${da ? '' : ' fort'}${o.wahl ? wahl ? ' ziel' : ' blass' : ''}${o.neu === id ? ' neu' : ''}${o.geht === id ? ' geht' : ''}" data-id="${id}" style="left:${B.x}%;top:${B.y}%;width:${B.b}%">
    <img src="assets/szenen/${B.bild}.webp" alt=""${B.um ? ' class="um"' : ''}><button class="tr-k" data-id="${id}" aria-label="${S.name}: ${da ? trossText(id) : 'fort'}">${trossSvg(id)}<b>${S.name}</b></button></div>`;
}
// Das Bild als ganzer Bildschirm. o = { titel, satz, knoepfe: [{ text, meta, red, fn }], wahl: [ids], tipp: fn(id), neu, geht }
let TROSS_AN = null;   // offenes Bild, damit Drehen des Handys es nicht verschluckt (25.12.2026)
function trossBild(o) {
  closeOverlay('ov-tross'); TROSS_AN = o;
  const d = document.createElement('div'); d.className = 'overlay tross'; d.id = 'ov-tross';
  d.innerHTML = `<div class="tr-b"><img class="tr-grund" src="assets/szenen/karawane_grund.jpg" alt="Das Lager der Karawane bei Nacht">${Object.keys(TROSS_BILD).map(id => trossGruppe(id, o)).join('')}</div>
    <div class="tr-kopf"><h2>${o.titel}</h2><p>${mitZeichen(o.satz || '')}</p></div>
    <div class="tr-fuss"><div class="tr-info" role="status"></div><div class="tr-kn"></div></div>`;
  const kn = d.querySelector('.tr-kn');
  (o.knoepfe || []).forEach(k => { const b = document.createElement('button'); b.className = 'btn' + (k.red ? ' red' : ''); b.innerHTML = `<span>${k.text}</span>${k.meta ? `<small>${mitZeichen(k.meta)}</small>` : ''}`; b.onclick = k.fn; kn.appendChild(b); });
  d.querySelectorAll('.tr-k').forEach(b => { b.onclick = () => { const id = b.dataset.id; if (o.wahl && !o.wahl.includes(id)) return trossInfo(id); d.querySelectorAll('.tr-g').forEach(g => g.classList.toggle('an', g.dataset.id === id)); if (o.wahl) o.tipp(id); else trossInfo(id); }; });
  stage().appendChild(d);
  const fuss = d.querySelector('.tr-fuss').offsetHeight, b = d.querySelector('.tr-b');   // Bild füllt den Schirm über der Fußleiste, die Gruppen vorn bleiben ganz zu sehen
  b.style.bottom = fuss + 'px'; b.style.width = Math.max(d.clientWidth, (d.clientHeight - fuss) * 16 / 9) + 'px';
  return d;
}
// Nach dem Drehen: dasselbe Bild neu aufbauen. Gibt true zurück, wenn die Szene darunter nicht gezeichnet werden soll.
function trossWieder() {
  if (TROSS_AN && document.getElementById('ov-tross')) {
    const an = document.querySelector('#ov-tross .tr-g.an'), id = an && an.dataset.id, info = document.querySelector('#ov-tross .tr-info').innerHTML;
    trossBild(Object.assign({}, TROSS_AN, { neu: null, geht: null }));
    document.querySelector('#ov-tross .tr-info').innerHTML = info; if (id) document.querySelector(`#ov-tross .tr-g[data-id="${id}"]`).classList.add('an');
    return true;
  }
  return !!(G && G.probelauf && !C);   // die Probe hat keine Szene darunter
}
function trossInfo(id, html) {
  const e = document.querySelector('#ov-tross .tr-info'); if (!e) return;
  const w = G.tross.weg.find(x => x.id === id);
  e.innerHTML = html || (w ? `<b>${TROSS[id].name}</b> <span>Zurückgelassen${w.wo ? ': ' + w.wo : ''}</span>` : `<b>${TROSS[id].name}</b> <span>${mitZeichen(trossText(id))}</span>`);
}
const trossLasten = () => G.tross.last.map(l => `${l.name}: ${l.text}`).join(' · ');
function openTross() {
  if (!trossAn()) return;
  trossBild({ titel: 'Deine Karawane', satz: trossLasten() || 'Jede Gruppe hilft dir im Kampf. Tippe sie an.', knoepfe: [{ text: 'Zurück', fn: () => closeOverlay('ov-tross') }] });
}
// Neue Gruppe: Ihr Feuer geht an
function trossKommt(id, titel, satz, wo, fn) {
  trossDazu(id, wo); saveGame();
  trossBild({ titel, satz, neu: id, knoepfe: [{ text: 'Weiter', red: true, fn: () => { closeOverlay('ov-tross'); fn(); } }] });
  trossInfo(id);
}
// Harte Entscheidung. wege = { id: { text, preis, act } }: Wer dort angetippt wird, bleibt zurück. bleibt = { text, meta, act }: alle mitnehmen, mit Preis.
// Der Preis steht immer da, bevor man bestätigt. Danach gibt es kein Zurück.
function trossFrage(o) {
  const ids = Object.keys(o.wege).filter(trossDa);
  const weg = id => {
    const w = o.wege[id]; trossWeg(id, o.wo); if (w.act) w.act(); saveGame();
    trossBild({ titel: w.danach || `${TROSS[id].name}: zurückgelassen`, satz: w.nachsatz || '', geht: id, knoepfe: [{ text: 'Weiter', red: true, fn: () => { closeOverlay('ov-tross'); o.fertig(id); } }] });
  };
  const alle = o.bleibt && { text: o.bleibt.text, meta: o.bleibt.meta, fn: () => { if (o.bleibt.act) o.bleibt.act(); saveGame(); closeOverlay('ov-tross'); o.fertig(null); } };
  const zeig = gewaehlt => {
    const d = trossBild({ titel: o.titel, satz: o.satz, wahl: ids, tipp: zeig, knoepfe: (alle ? [alle] : []).concat(gewaehlt ? [{ text: `${o.wege[gewaehlt].text}`, red: true, fn: () => weg(gewaehlt) }] : []) });
    if (gewaehlt) { d.querySelector(`.tr-g[data-id="${gewaehlt}"]`).classList.add('an'); trossInfo(gewaehlt, `<b>${o.wege[gewaehlt].preis ? 'Der Preis' : 'Für immer fort'}</b> <span>${mitZeichen(o.wege[gewaehlt].preis || trossText(gewaehlt))}</span>`); }
    else trossInfo(ids[0], `<span>${ids.length > 1 ? 'Tippe an, wer zurückbleibt.' : 'Tippe die Gruppe an, um den Preis zu sehen.'}</span>`);
  };
  zeig();
}
// Ende eines Akts: was gekostet hat, ohne Urteil
function trossRueckblick(titel, fn) {
  const W = G.tross.weg;
  trossBild({ titel, satz: W.length ? 'Diese Feuer brennen nicht mehr.' : 'Alle Feuer brennen noch.', knoepfe: [{ text: 'Weiter', red: true, fn: () => { closeOverlay('ov-tross'); fn(); } }] });
  trossInfo(null, W.length ? W.map(w => `<b>${TROSS[w.id].name}</b> <span>${w.wo || 'zurückgelassen'}</span>`).join('<br>') : '<span>Bis hierher sind alle mitgekommen.</span>');
}

// ---------- Probe: vier Kämpfe, zwei Entscheidungen. Rührt keinen Spielstand an (G.probelauf). Sätze sind Platzhalter, die Geschichte folgt. ----------
const TROSS_PROBE = [{ title: 'Wölfe am Weg', enemies: ['frostwolf', 'frostwolf'] }, { title: 'Hinterhalt', enemies: ['schuetze', 'hundemeister'] }, { title: 'Hundeführer', enemies: ['hundemeister', 'kesselhund'] }, { title: 'Der Frost-Bär', enemies: ['baer'], isElite: true }];
function openTrossProbe() {
  G = newGame('taktik');
  Object.assign(G, { probelauf: true, tutOff: true, caravanActive: true, station: 2, scene: 'probe', companions: ['astrid'], kann: { hitze: 1, stein: 1, trotz: 1, wechsel: 1 }, tut: { kampf: 1, stapel: 1, hitze: 1, speer: 1, kw_eigenart: 1, kw_medaille: 1 } });
  if (!G.deck.some(c => c.id === 'gef_astrid')) G.deck.push({ id: 'gef_astrid', up: false });
  trossNeu();
  trossBild({ titel: 'Deine Karawane', satz: 'Einige hundert Menschen. Vier Gruppen kennst du schon. Tippe sie an und sieh, was sie dir bringen.', knoepfe: [{ text: 'Zum ersten Kampf', red: true, fn: () => trossProbeKampf(0) }] });
}
function trossProbeKampf(n) {
  closeOverlay('ov-tross');
  startFight(Object.assign({ rewards: 'none', isTraining: true, onWin: () => trossProbeDanach(n), onLose: () => { G.hp = G.maxHp; openInfo('Niedergeschlagen', '<p>In der Probe versuchst du es mit vollem Leben noch einmal.</p>', 'Noch einmal', () => trossProbeKampf(n)); } }, TROSS_PROBE[n]));
}
function trossProbeDanach(n) {
  G.hp = Math.min(maxHpEff(), G.hp + 8);   // kleine Rast, damit die Probe nicht am Leben scheitert
  const weiter = () => trossProbeKampf(n + 1);
  if (n === 0) return trossKommt('spaeher', 'Fremde im Schnee', 'Du nimmst sie mit. Sie kennen das Gelände.', 'Probe', weiter);
  if (n === 1) return trossFrage({ titel: 'Die Kranken kommen nicht mehr mit', satz: 'Tragt ihr sie, fehlt euch die Kraft. Lasst ihr sie hier, sterben sie.', wo: 'Erste Entscheidung', fertig: weiter,
    wege: { krank: { text: 'Die Kranken zurücklassen', nachsatz: 'Niemand sagt etwas. Morgen geht es schneller.' } },
    bleibt: { text: 'Alle tragen mit', meta: 'Erster Zug: 1 Energie weniger', act: () => trossLast({ id: 'krank', name: 'Die Kranken ziehen mit', text: 'erster Zug 1 Energie weniger', kraft: -1 }) } });
  if (n === 2) return trossFrage({ titel: 'Der Sturm lässt dir nur einen', satz: 'Die Kinder oder die Waffen. Lässt du die Kinder hier, wird dir das keiner verzeihen.', wo: 'Zweite Entscheidung', fertig: weiter,
    wege: { kinder: { text: 'Die Kinder zurücklassen', preis: 'Astrid kämpft nicht mehr für dich. Alle verachten dich. Dafür: Rüstkammer 4 Block statt 2', danach: 'Astrid legt ihren Schild ab', nachsatz: 'Sie geht weiter mit, aber nicht mehr für dich. Ihre Karte ist fort.', act: () => { G.deck = G.deck.filter(c => c.id !== 'gef_astrid'); G.schlitten = (G.schlitten || []).filter(c => c.id !== 'gef_astrid'); G.flags.kinder_geopfert = true; trossStaerker('ruest'); } },
      ruest: { text: 'Die Rüstkammer zurücklassen', nachsatz: 'Die Kinder schlafen. Niemand bedankt sich.' } } });
  trossRueckblick('Was es gekostet hat', () => trossProbeEnde());
}
function trossProbeEnde() { openInfo2('Ende der Probe', '<p>Vier Kämpfe, zwei Entscheidungen. Wähle beim nächsten Mal anders und vergleiche.</p>', 'Noch einmal', openTrossProbe, 'Zum Titel'); document.querySelector('#ov-info .choices button').onclick = () => location.reload(); }

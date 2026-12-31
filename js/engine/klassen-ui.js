// Anzeige der Klassen im Kampf: Figur, Webstuhl, Haltung, Geduld, Zielen, Gegenschlag und Kartenauswahl.
// Regeln: js/daten/klassen.js und kampf-logik.js. Hier wird nur gezeichnet und angetippt.
const KLASSE_BILD = { ylva: 'ylva', runa: 'runa', bror: 'bror' };
const spielerKlasse = () => (G && (G.volk || G.klasse)) || 'kari';

// Solange es keine Ganzkörperbilder gibt, stehen Ylva, Runa und Bror als freigestellte Brustbilder auf der Bühne (offene_bilder.md)
function heldenFigur() {
  const b = KLASSE_BILD[spielerKlasse()];
  if (!b) return `<div class="spr ${FIG.kaelen === 'png' || FIG.kaelen === 'jpg' ? 'hat-bild' : ''}">${SPRITES.kaelen}${figurImg('kaelen')}</div><i class="ember"></i>`;
  if (b === 'ylva') return '<div class="ylva-kniet"><img src="assets/gegner/ylva.png" alt="Ylva"></div>';   // eigene Kampffigur aus seq_ylva_schuss freigestellt (31.12.2026): kniet auf dem Boden und zielt zum Gegner
  return `<div class="spr hat-bild klassen-held b-${b} ${C.haltung ? 'h-' + C.haltung : ''}"><img src="assets/portraits/frei/${b}.webp" alt="${KLASSEN[b].name}"></div>`;
}

const FADEN_ZEICHEN = { urd: 'ᚢ', verdandi: 'ᚹ', skuld: 'ᛋ' };
const HALTUNG_TEXT = { berg: 'Berg', lawine: 'Lawine', ymir: 'Ymir' };
// Leiste über der Figur: was die Klasse gerade tut
function klassenLeiste() {
  const k = spielerKlasse(); if (!KLASSE_BILD[k] || !C.klasse || G.volk) return '';
  if (k === 'runa') {
    const p = []; for (let i = 0; i < C.plaetze; i++) { const f = C.faden[i];
      if (!f) { p.push('<button class="faden leer" onclick="explain(\'webstuhl\')" aria-label="Freier Platz"><i>·</i></button>'); continue; }
      const wert = f.a === 'skuld' ? f.w : FADEN[f.a].zug + fk(), eng = f.a === 'skuld' && f.w + FADEN.skuld.zug + fk() > skuldMax();
      p.push(`<button class="faden f-${f.a} ${i === 0 ? 'alt' : ''} ${eng ? 'reisst' : ''}" onclick="explain('${f.a}')" aria-label="${FADEN[f.a].name} ${wert}${eng ? ', reißt am Zugende' : ''}"><i>${FADEN_ZEICHEN[f.a]}</i><b>${wert}</b><em>${eng ? 'reißt!' : FADEN[f.a].name}</em></button>`); }
    return `<div class="klassen-leiste webstuhl">${p.join('')}</div>`;
  }
  if (k === 'bror') {
    const h = C.haltung, g = C.geduld || 0;
    return `<div class="klassen-leiste haltung">
      <button class="halt ${h ? 'an-' + h : ''}" onclick="explain('${h || 'haltung'}')"><b>${h ? HALTUNG_TEXT[h] : 'Keine Haltung'}</b><em>${h === 'berg' ? (power('knienicht') ? 'versteinert nie' : `Zug ${C.bergZuege + 1} von 3`) : h === 'lawine' ? '×2, auch gegen dich' : h === 'ymir' ? '×3, nur jetzt' : 'antippen erklärt'}</em></button>
      <button class="geduld ${g >= YMIR_AB ? 'voll' : ''}" onclick="explain('geduld')" aria-label="Geduld ${g} von ${YMIR_AB}"><span class="gbar"><i style="width:${Math.min(100, g / YMIR_AB * 100)}%"></i></span><em>${g >= YMIR_AB ? 'Ymir erwacht!' : `Geduld ${g}/${YMIR_AB}`}</em></button></div>`;
  }
  return '';
}
function klassenTags() {
  if (!C.klasse) return ''; const t = [];
  if (C.zielen) t.push(chip('ziel', 'ziel', '+' + C.zielen, "explain('zielen')", 'Zielen +' + C.zielen));
  if (C.fadenkraft) t.push(chip('blk', 'faden', C.fadenkraft, "explain('fadenstaerke')", 'Fadenstärke ' + C.fadenkraft));
  const g = C.klasse === 'bror' ? gegenschlag() : 0; if (g) t.push(chip('gegen', 'gegen', g, "explain('gegenschlag')", 'Gegenschlag ' + g));
  if (C.klasse === 'ylva' && C.verbrannt) t.push(chip('heat', 'asche', C.verbrannt, "toast('Verbrannte Karten in diesem Kampf: " + C.verbrannt + "')", 'Verbrannt ' + C.verbrannt));
  return t.join('');
}
Object.assign(ICO, {
  ziel: '<circle cx="8" cy="8" r="5"/><path d="M8 1 V5 M8 11 V15 M1 8 H5 M11 8 H15"/>',
  gegen: '<path d="M8 1 L9.6 5 L14 3 L12 7.4 L15 9.5 L10.8 10.5 L10 15 L7.6 11.4 L3 13 L4.8 9 L1 7 L5.6 6 Z"/>',
  asche: '<path d="M2 14 H14 M4 11 H12 M6 8 H10 M8 2 V5"/>'
});
Object.assign(EXPLAIN, KLASSEN_BEGRIFFE);

// ---------- Kartenauswahl (Verbrennen, Ablegen, Zurückholen, Retten, Nehmen) ----------
const WAHL_TEXT = { verbrennen: ['Welche Karte verbrennst du?', 'Verbrennen', 'Nichts verbrennen'], ablegen: ['Welche Karte legst du ab?', 'Ablegen', ''],
  holen: ['Welche Karte holst du zurück?', 'Zurückholen', ''], retten: ['Welche eine Karte rettest du? Der Rest verbrennt.', 'Retten', ''], nehmen: ['Welche Karte nimmst du auf die Hand?', 'Nehmen', ''] };
function openWahl() {
  const p = C.pending, karten = wahlListe(p), T = WAHL_TEXT[p.was], sel = new Set();
  const fertig = l => { closeOverlay('ov-vorschau'); if (!resolveWahl(l)) return openWahl(); renderCombat(); };
  if (!karten.length) return fertig([]);
  const draw = () => { const el = $('ov-vorschau'); if (!el) return;
    el.querySelector('.cardgrid').innerHTML = karten.map((c, i) => `<button class="pick ${sel.has(i) ? 'sel' : ''}" onclick="window._wt(${i})">${cardHTML(c, karten.length > 4 ? 'sm' : 'md')}</button>`).join('');
    const b = el.querySelectorAll('.choices .btn'); b[b.length - 1].disabled = sel.size < Math.max(1, p.min); };
  window._wt = i => { if (p.max === 1) { sel.clear(); sel.add(i); } else if (sel.has(i)) sel.delete(i); else if (sel.size < p.max) sel.add(i); draw(); };
  const btns = []; if (!p.min) btns.push({ text: T[2] || 'Keine', action: () => fertig([]) });
  btns.push({ text: T[1], red: true, action: () => fertig([...sel]) });
  overlay('ov-vorschau', p.max > 1 ? `${T[0].replace('Welche Karte', 'Welche Karten')} (bis zu ${p.max})` : T[0], '<div class="cardgrid wahlgrid"></div>', btns, true); draw();
}

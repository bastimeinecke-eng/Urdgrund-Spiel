// Navigation, Kopfleiste, Szenen-Anzeige, Titelbildschirm
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let selectedMode = 'story';

function stage() { return $('stage'); }

// Relikte immer sichtbar in der Kopfleiste (Entwickler, 23.12.2026: „wie bei Slay the Spire“). Antippen erklärt, beim Wirken blinken sie (reliktBlinkt).
const RELIKT_ZEICHEN = {
  torvalds_speer: 'M4 20L17 7M14 4l6 0 0 6-3-1-2-2z', odrs_eule: 'M6 5l3 3h6l3-3v9a6 6 0 0 1-12 0zM9.5 11h.01M14.5 11h.01M12 13l-1 2h2z', schildbuckel: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  robbenfett: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11zM9 15a3 3 0 0 0 3 3', treibholz: 'M4 7l16-3v6L4 13zM4 15l16-3v5L4 20z', eschenzweig: 'M5 21C9 15 12 10 19 4M10 14c-4 0-5-2-5-5 3 0 5 2 5 5zM14 9c0-3 1-5 4-5M14 11c3 1 5 0 6-2',
  flintstein: 'M5 16l3-9 7-3 5 7-4 8-8 1zM8 7l5 6 7-2M13 13l-1 7', baerenzahn: 'M8 3h8c1 7-1 13-6 18-1-6-3-11-2-18zM8 7h8', wolfspelz: 'M4 4l4 5h8l4-5v9l-5 5-3 3-3-3-5-5zM9 12h.01M15 12h.01M12 16h.01',
  nornenwaage: 'M12 3v18M7 21h10M4 7h16M4 7l-2 6h5zM20 7l-3 6h5z', kupferplatte: 'M5 5h14v14H5zM8 8h.01M16 8h.01M8 16h.01M16 16h.01M9 12h6', mimirs_auge: 'M2 12c4-7 16-7 20 0-4 7-16 7-20 0zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  brors_kiesel: 'M4 15c0-5 4-8 9-8s7 4 7 7-3 5-8 5-8-1-8-4zM9 11c1-1 3-2 5-1',
  andvaranaut: 'M12 9a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM9 9L8 5l4-2 4 2-1 4M8 5h8',
  hundepfeife: 'M3 9h11a5 5 0 1 1-4 8l-1-3H3zM14 9V6M15 14h.01M17 5l2-2M20 7l2-1',
  gerstenkorn: 'M12 21V8M12 8c-2-2-2-4 0-6 2 2 2 4 0 6zM12 13c-3 0-4-2-4-4 3 0 4 2 4 4zM12 13c3 0 4-2 4-4-3 0-4 2-4 4zM12 18c-3 0-4-2-4-4 3 0 4 2 4 4zM12 18c3 0 4-2 4-4-3 0-4 2-4 4z',
  karis_echo: 'M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM8 8a6 6 0 0 0 0 8M16 8a6 6 0 0 1 0 8M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14',
  rabenfeder: 'M4 21L15 9M8 17C5 10 11 4 20 3c0 9-5 15-12 14zM11 13l5 0M13 11l0-4',
  salzbeutel: 'M8 3l1 4h6l1-4M9 7c-4 3-5 6-5 9 0 4 3 5 8 5s8-1 8-5c0-3-1-6-5-9M10 13h.01M14 13h.01M12 16h.01M9 17h.01M15 17h.01',
  wollmantel: 'M9 3h6l5 6-2 12H6L4 9zM9 3l3 5 3-5M12 8v13M10.500 11h3',
  trockenfisch: 'M3 8c4-4 9-4 13 0l5-3v6l-5-3c-4 4-9 4-13 0zM3 17c4-4 9-4 13 0l5-3v6l-5-3c-4 4-9 4-13 0zM6.500 7.500h.01M6.500 16.500h.01',
  kesselring: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 4v4M12 16v4M4 12h4M16 12h4',
  hrimnirs_talisman: 'M6 3c0 4 3 6 6 7 3-1 6-3 6-7M12 10l5 5-5 6-5-6zM12 13v5M10 15.500h4',
  basaltring: 'M8 3h8l5 5v8l-5 5H8l-5-5V8zM10 8h4l2 2v4l-2 2h-4l-2-2v-4z',
  frostsplitter: 'M12 2l4 8-4 12-4-12zM8 10h8M12 2v20M4 6l2 3M20 6l-2 3',
  runenstab: 'M9 2h6v20H9zM9 6h3M9 10h4M9 14h3M9 18h4',
  gungnir_splitter: 'M13 2l6 9-5 2 2 4-4 5-2-6-4-2 5-3zM13 2v9',
  idunns_kern: 'M12 7c-6-4-9 1-8 6s5 9 8 7c3 2 7-2 8-7s-2-10-8-6zM12 7c0-2 1-4 3-5M12 11c2 2 2 4 0 6-2-2-2-4 0-6z',
  surts_glut: 'M12 2c1 5 6 7 6 13a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-3 1-6 1-10zM12 20c-2-2-1-4 0-5 1 1 2 3 0 5z',
  hammerstiel: 'M3 5l8 5h10M11 10l-2 9c6 0 10-3 12-9M6 4l3 4',
  helvegs_obolus: 'M4 17L17 4l3 3L7 20zM8 13l3 3M11 10l3 3M14 7l3 3',
  fimbulherz: 'M12 21C5 16 3 12 3 8.500A4.500 4.500 0 0 1 12 6a4.500 4.500 0 0 1 9 2.500C21 12 19 16 12 21zM12 9v8M8.500 11l7 4M15.500 11l-7 4',
  verdandis_band: 'M4 9c0-3 16-3 16 0v6c0 3-16 3-16 0zM4 9c0 3 16 3 16 0M12 12v5M9 14h6',
  lokis_fessel: 'M7 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM17 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM10 12h4M7 8V4M17 16v4',
  ymirs_zahn: 'M6 4c2-1 4 1 6 1s4-2 6-1c3 2 2 7 0 10-1 3-1 7-3 7s-1-6-3-6-1 6-3 6-2-4-3-7C4 11 3 6 6 4z',
  runas_rechenstab: 'M4 5h16v14H4zM4 9h16M4 14h16M8 7h.01M12 7h.01M9 11.500h.01M15 11.500h.01M8 16.500h.01M13 16.500h.01M17 16.500h.01',
  hallvards_ring: 'M12 8a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM12 11a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7zM8 8l1-5h6l1 5',
  thryms_hammer: 'M4 4h16v8H4zM10 12v10h4V12M4 8h3M17 8h3',
  frejas_ruder: 'M12 2v11M9 13h6l1 5-4 4-4-4zM9 2h6',
  einherjar_gold: 'M9 4a5 5 0 1 0 0 10A5 5 0 0 0 9 4zM15 10a5 5 0 1 0 0 10 5 5 0 0 0 0-10z',
  nebelstein: 'M7 11l5-6 5 6-2 4H9zM3 18c2-2 4-2 6 0s4 2 6 0 4-2 6 0M5 21c2-1 3-1 5 0s4 1 6 0 2-1 3 0',
  gydas_kanne: 'M7 7h9l2 13H5zM7 7L4 5M9 7V4h5v3M17 10c4 0 4 7 .6 7',
  gleipnir: 'M4 7c5-6 11 0 8 5s3 11 8 5M4 17c5 6 11 0 8-5s3-11 8-5',
  drei_wurzeln: 'M12 2v8M12 10c-1 5-6 5-8 11M12 10c0 5-1 7 0 12M12 10c1 5 6 5 8 11M8 15l-3 0M16 15l3 0',
  gjallarhorn: 'M3 6c1 9 7 14 17 13l1-8c-6 1-10-1-12-6zM3 6l6-1M15 11l-1 8',
  egils_koecher: 'M7 9h10l-2 13H9zM9 9V3M12 9V2M15 9V3M7.500 13h9M8 4l1-2 1 2M14 4l1-2 1 2',
  vierter_pfosten: 'M4 21V10M9 21V10M14 21V10M19 21V4M17 6l2-3 2 3M2 14h19M17 10h4',
  moospolster: 'M3 17c0-3 2-4 4-4 0-3 3-5 5-3 2-3 6-1 6 2 2 0 3 2 3 5zM3 17c0 3 18 3 18 0M8 16v-1M12 15v-2M16 16v-1'
};
// Relikt als Medaillon: überall gleich, beim Händler, in der Beute, im Deck und in der Leiste (Entwickler, 23.12.2026)
// Gemalte Relikte (A-21). Fehlt ein Bild, bleibt das Linienzeichen.
const RELIKT_GEMALT = new Set('andvaranaut apfel baerenzahn basaltring bernstein brors_kiesel eisenhut eschenzweig eulenfeder fimbulherz flintstein frostsalz frostsplitter gerstenkorn gungnir_splitter hallvards_ring hammerstiel heilkraut helvegs_obolus hrimnirs_talisman hundepfeife idunns_kern karis_echo kesselring kohle kupferplatte lokis_fessel met mimirs_auge nornenwaage odrs_eule rabenfeder robbenfett runenstab salzbeutel schildbuckel surts_glut thurisaz torvalds_speer treibholz trockenfisch verdandis_band wolfspelz wollmantel ymirs_zahn'.split(' '));
function reliktBild(id, klein) { return RELIKT_GEMALT.has(id) ? `<img class="relikt-bild" src="assets/relikte/${klein && id === 'torvalds_speer' ? 'torvalds_speer_klein' : id}.webp" alt="">` : RELIKT_ZEICHEN[id] ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${RELIKT_ZEICHEN[id]}"/></svg>` : `<b>${RELICS[id].name.replace(/^(Der|Die|Das|Ein|Eine)\s/, '').charAt(0)}</b>`; }
function reliktMedaillon(id) { return `<i class="medaillon">${reliktBild(id)}</i>`; }
const RELIKTE_MAX = 4;
function openRelikte() { overlay('ov-relikte', 'Deine Relikte', `<div class="relikt-liste">${(G.relics || []).filter(id => RELICS[id]).map(id => `<div>${reliktMedaillon(id)}<p><b>${RELICS[id].name}</b>${reliktText(id)}</p></div>`).join('')}</div>`); }
function reliktLeiste() {
  const L = (G.relics || []).filter(id => RELICS[id]); if (!L.length) return '';
  const viel = L.length > RELIKTE_MAX + 1, zeig = viel ? L.slice(-RELIKTE_MAX) : L;   // höchstens vier, der Rest hinter „+3“ (A-82). Die neuesten stehen vorn
  return `<div class="relikte">${zeig.map(id => `<button class="relikt" data-relikt-id="${id}" aria-label="${RELICS[id].name}" onclick="event.stopPropagation();toast(\`\${RELICS['${id}'].name}: \${reliktText('${id}')}\`)">${reliktBild(id, true)}</button>`).join('')}${viel ? `<button class="relikt mehr" aria-label="Alle ${L.length} Relikte" onclick="event.stopPropagation();openRelikte()">+${L.length - RELIKTE_MAX}</button>` : ''}</div>`;
}
function reliktBlinkt(id) { const e = document.querySelector(`.relikt[data-relikt-id="${id}"]`) || document.querySelector('.relikt.mehr'); if (!e) return; e.classList.remove('wirkt'); void e.offsetWidth; e.classList.add('wirkt'); }

const LEISTE_ZEICHEN = { karte: '<svg class="lz" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6l6-2.5 6 2.500 6-2.500v14.500l-6 2.500-6-2.500-6 2.500zM9 3.500v14.500M15 6v14.500"/></svg>', deck: '<svg class="lz" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.500 6.500h11v14h-11zM5.500 17.500l-2-12 9.500-1.800"/></svg>' };
function topbarHTML(extra) {
  const warn = v => v ? ' warn' : '';
  const c = G.caravanActive;
  return `<div id="topbar"${(G.relics || []).length > 3 || extra ? ' class="knapp"' : ''}>
    <div class="stats">
      <span class="stat hp" onclick="toast('LP: deine Lebenskraft. Die zweite Zahl ist dein Maximum (Max-LP). Eine Rast heilt dich.')">${einfach() ? zeichen('lp') : 'LP '}<b>${G.hp}/${maxHpEff()}</b></span>
      ${c ? `<span class="stat sup${warn(!v14() && G.supplies <= 3)}" onclick="toast(v14() ? 'Brising: das Geld der alten Welt. Du bekommst es im Kampf und gibst es beim Händler aus.' : 'Vorräte: Jeder Weg und jeder Aufenthalt kostet welche.')">${zeichen('vorrat')}<b>${G.supplies}</b></span>
      ${G.tross ? trossKnopf() : schlittenAn() ? schlittenLeiste() : ''}${v14() ? treckKnopf() : G.tross || schlittenAn() && !G.flags.akt2 ? '' : `<span class="stat ppl" onclick="toast('Menschen: So viele leben noch in deiner Karawane.')">${zeichen('mensch')}<b>${G.survivors}</b></span>`}` : G.winter ? `<span class="stat sup" onclick="toast('Vorräte: Damit kaufst du beim Händler Karten, Relikte und Essen.')">Vorräte <b>${G.supplies}</b></span>` : ''}
    </div>
    ${reliktLeiste()}<div class="loc">${G.winter ? `Akt ${G.winter.floor >= AKT2_AB ? 'II' : 'I'} · Etappe ${G.winter.floor % AKT2_AB + 1}` : (einfach() ? '' : `Tag ${G.day}`)}</div>
    <div class="btns">${extra || ''}
      ${G.caravanActive ? '<button class="btn small" onclick="openMap()" aria-label="Karte">' + LEISTE_ZEICHEN.karte + '<span>Karte</span></button>' : ''}
      <button class="btn small" onclick="openDeck()" aria-label="Deck, ${G.deck.length} Karten">${LEISTE_ZEICHEN.deck}<span>Deck</span>${G.deck.length}</button>
      ${fsApp() ? '' : `<button class="btn small fs-knopf" onclick="fsTippen()" data-fs aria-label="Vollbild">${FS_ZEICHEN}</button>`}
      <button class="btn small menubtn" id="helpbtn" onclick="openMenu()" aria-label="Menü und Hilfe"><svg class="lz" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5h16M4 12h16M4 17.500h16"/></svg></button>
    </div></div>`;
}
// Alles, was man selten braucht, liegt im Menü – die Kopfleiste bleibt frei für große Daumen-Knöpfe.
function openMenu() {
  const inFight = typeof C !== 'undefined' && C && !C.over;
  const b = (text, fn) => ({ text, action: () => { closeOverlay('ov-menu'); fn(); } });
  const btns = [b('Handbuch & Begriffe', () => openHandbuch()), b('Nils\u2019 Rinde · Wer ist wer', () => openRinde()), b('Chronik der Karawane', () => openChronik())];
  if (inFight) btns.push(b('Kampfprotokoll ' + (SHOWLOG ? 'aus' : 'an'), () => { SHOWLOG = !SHOWLOG; renderCombat(); }), b(AUTO ? 'Auto-Kampf aus' : 'Auto-Kampf an', () => toggleAuto()));
  btns.push(b(SOUND_ON ? 'Ton aus' : 'Ton an', () => { toggleSound(); if (inFight) renderCombat(); else if (G) renderScene(); }));
  if (!fsApp()) btns.push(b(fsOn() ? 'Vollbild verlassen' : 'Vollbild', () => fsTippen()));
  overlay('ov-menu', 'Menü', '<div class="menu-list"></div>', []);
  const list = document.querySelector('#ov-menu .menu-list');
  btns.forEach(x => { const el = document.createElement('button'); el.className = 'btn'; el.textContent = x.text; el.onclick = x.action; list.appendChild(el); });
}

function go(id) { G.scene = id; G.answer = null; saveGame(); renderScene(); }

function endReveal() {
  G.seenPlace = G.seenPlace || {}; G.seenPlace[G.scene] = true; saveGame();
  const s = stage(), r = $('reveal'); s.classList.remove('revealing');
  // Kamerafahrt sanft beenden, damit die Orte genau auf dem Bild sitzen
  const L = s.querySelector('.layer.kb-pan');
  if (L) { const t = getComputedStyle(L).transform; L.style.transform = t; L.classList.remove('kb-pan'); void L.offsetWidth; L.style.transition = 'transform .8s ease-out'; L.style.transform = 'none'; }
  if (r) { r.classList.add('out'); setTimeout(() => r.remove(), 600); }
  fitTown();
  setTimeout(() => { if (G.scene === 'skjoldvik_hub') coach('ort', TUTORIAL.ort); else if (document.querySelector('.daylight')) coach('tageslicht', TUTORIAL.tageslicht); }, 900);
}
function togglePeek() {
  const s = stage(); s.classList.toggle('peek');
  const b = $('peekbtn'); if (b) b.textContent = s.classList.contains('peek') ? 'Text zeigen' : 'Bild ansehen';
  setTimeout(fitTown, 360);
}
// „Bild ansehen“ liegt nie über einem Ort: rechts oben, sonst links, sonst in der Mitte
function peekPlatz() {
  const s = stage(), b = $('peekbtn'); if (!b || !s.classList.contains('town-view')) return;
  const frei = () => { const r = b.getBoundingClientRect(); return ![...s.querySelectorAll('.pin, .ausgang')].some(p => { const q = p.getBoundingClientRect(); return q.width && q.left < r.right + 4 && q.right > r.left - 4 && q.top < r.bottom + 4 && q.bottom > r.top - 4; }); };
  const setz = (l, r) => { b.style.setProperty('left', l, 'important'); b.style.setProperty('right', r, 'important'); };
  b.style.left = b.style.right = ''; if (s.classList.contains('peek') || frei()) return;
  for (const [l, r] of [['.8em', 'auto'], ['auto', '.8em'], ['42%', 'auto'], ['28%', 'auto'], ['58%', 'auto'], ['72%', 'auto']]) { setz(l, r); if (frei()) return; }
  b.style.left = b.style.right = '';
}
// Ortsbild und Pins gemeinsam so legen, dass alle Pins über dem Textfeld sichtbar sind.
// Bild und Pins teilen sich ein Rechteck im Seitenverhältnis des Bildes: Pins sitzen so genau auf ihren Objekten.
const TOWN_RATIO = 1376 / 768;
function fitTown() {
  const s = stage(), layer = s && s.querySelector('.layer'), box = s && s.querySelector('.pinbox');
  if (!layer || !box || !s.classList.contains('town-view')) return;
  const W = s.clientWidth, Hs = s.clientHeight, peek = s.classList.contains('peek');
  const panel = s.querySelector('.scene-panel'), tb = (s.querySelector('.topbar') || { offsetHeight: 0 }).offsetHeight;
  const bottom = peek || !panel ? Hs : panel.offsetTop - 6;
  box.querySelectorAll('.pin').forEach(p => { if (p.dataset.y) p.style.top = p.dataset.y; else p.dataset.y = p.style.top; });   // immer von der Ausgangslage rechnen
  const ys = [...box.querySelectorAll('.pin')].map(p => parseFloat(p.style.top)).filter(v => !isNaN(v));
  const lo = ys.length ? Math.min(...ys) : 30, hi = ys.length ? Math.max(...ys) : 60;
  // Bild mindestens so breit wie die Bühne und hoch genug bis unter das Textfeld
  let w = W, h = W / TOWN_RATIO;
  if (h < bottom) { h = bottom; w = h * TOWN_RATIO;
    // aber nie so breit, dass ein Schild am Rand hinausrutscht (iPad)
    const grenze = Math.max(W, Math.min(...[...box.querySelectorAll('.pin')].map(p => (W / 2 - 10 - p.offsetWidth / 2) / Math.max(.01, Math.abs(50 - parseFloat(p.style.left)) / 100)))); if (w > grenze) { w = grenze; h = w / TOWN_RATIO; } }
  // Pins (mit Schild darüber ~ 2.4em) sollen zwischen Topbar und Textfeld liegen
  const fs = parseFloat(getComputedStyle(s).fontSize) || 14, pad = (box.querySelector('.am-feuer') ? 10.5 : box.querySelector('.pin-gesicht') ? 3.4 : 2.6) * fs;   // Figuren über den Pins brauchen mehr Kopfraum
  let t = (tb + pad + bottom - 8) / 2 - ((lo + hi) / 2) * h / 100;   // Mitte der Pins in die Mitte der freien Fläche
  t = Math.min(0, Math.max(bottom - h, t));
  // Oberster Pin samt Figur nie unter der Kopfleiste: lieber das Bild etwas nach unten rücken (oben bleibt dunkler Grund)
  const need = tb + pad - lo * h / 100;
  if (t < need) t = need;
  // Endet das Bild über dem unteren Rand, rückt es so weit nach unten, wie die Pins über dem Textfeld bleiben (A-82)
  if (!peek && t + h < Hs) t += Math.min(Hs - t - h, Math.max(0, bottom - 26 - t - hi * h / 100));
  const l = (W - w) / 2;
  [layer, box].forEach(el => Object.assign(el.style, { left: l + 'px', top: t + 'px', width: w + 'px', height: h + 'px', right: 'auto', bottom: 'auto' }));
  box.style.transform = 'none';
  // Nachmessen: ragt eine Marke (samt Figur) unter die Kopfleiste, das Bild um genau so viel tiefer setzen
  const tbBottom = (s.querySelector('#topbar') || { getBoundingClientRect: () => ({ bottom: s.getBoundingClientRect().top }) }).getBoundingClientRect().bottom + 6;
  const ober = Math.min(...[...box.querySelectorAll('.pin')].map(p => p.getBoundingClientRect().top));
  if (isFinite(ober) && ober < tbBottom) { const d = tbBottom - ober; [layer, box].forEach(el => { el.style.top = (parseFloat(el.style.top) + d) + 'px'; }); }
  layer.classList.toggle('streifen', parseFloat(layer.style.top) + h < Hs - 2);   // endet das Bild über dem unteren Rand, läuft es weich aus statt mit harter Kante (A-82)
  // Kein Ort unter dem Textfeld: Reicht der Platz nicht, rücken die Schilder gleichmäßig nach oben zusammen
  if (!peek && panel) {
    const pins = [...box.querySelectorAll('.pin')], grenze = panel.getBoundingClientRect().top - 3, bh = box.clientHeight;
    const unten = pins.map(p => p.getBoundingClientRect().bottom), max = Math.max(...unten), min = Math.min(...unten);
    if (max > grenze && max > min) pins.forEach((p, i) => { const y = min + (unten[i] - min) * Math.max(0, grenze - min) / (max - min); p.style.top = (parseFloat(p.style.top) + (y - unten[i]) * 100 / bh) + '%'; });
  }
}
window.addEventListener('resize', () => setTimeout(fitTown, 50));
{ const ft = fitTown; fitTown = function () { ft(); peekPlatz(); }; }
function renderScene() {
  C = null; setTimeout(neueKarteZeigen, 700);   // neue Karten aus Szenen einmal groß
  if (!SCENES[G.scene]) console.error('Szene fehlt: ' + G.scene);
  const sc = (SCENES[G.scene] || SCENES.skjoldvik_hub)(); if (typeof szene14 === 'function') szene14(sc);
  if (sc.sequenz) return sequenzSpielen(sc);
  const s = stage();
  // Antwort auf eine Nachfrage steht oben, nicht versteckt am Textende
  // Antwort kurz – mehr Hintergrund nur auf Wunsch („Mehr erfahren“)
  const ansHtml = G.answer && G.answer.html.includes('<!--mehr-->') ? (([k, t]) => `${k}<details class="more"><summary>${nachfrage(t)}</summary>${t}</details>`)(G.answer.html.split('<!--mehr-->')) : (G.answer ? G.answer.html : '');
  const ans = G.answer && G.answer.scene === G.scene ? `<div class="answer"><div class="q">${esc(G.answer.q)}</div>${ansHtml}</div>` : '';
  // Schon gelesener Text fällt weg (Entwickler, 21.12.2026): Kommt in einer Szene neuer Text dazu, zeigen wir nur den neuen.
  const rohHtml = String(sc.html || '');   // ungekürzt: für „Wer ist hier?“
  if (!ans && sc.html && !sc.mapScene && !sc.prolog) sc.html = nurNeuerText(G.scene, sc.html);
  // Wer an einem Ort wartet, steht mit Gesicht im Schild (Entwickler, 23.12.2026: frei stehende Figuren „erkennt man nicht mehr und liegen teilweise schlecht“)
  const pinWer = p => { const m = /^(.*?)\s*·\s*([A-ZÄÖÜ][\wäöüß]+)\s*$/.exec(String(p.label || '')); const id = p.figur || (m && typeof SPRECHER !== 'undefined' ? SPRECHER[m[2]] : null); return id && PORTRAITS[id] ? { id, ort: m ? m[1] : '', name: m ? m[2] : p.label } : null; };
  const pins = (sc.pins || []).map((p, i) => { const feuer = /am-feuer/.test(p.cls || ''), w = !feuer && pinWer(p), haken = p.done && !p.new && !p.icon && !String(p.label).includes('✓') ? '✓ ' : '', neu = p.new && p.done ? '<em class="pin-neu">Neues</em>' : '';
    return `<button class="pin ${p.done && !p.new ? 'done' : ''} ${p.new ? 'new' : ''} ${w ? 'mit-wer' : ''} ${p.cls || ''}" style="left:${p.x}%;top:${p.y}%" onclick="window._pin(${i})">${feuer && p.figur ? `<img class="pinfig" src="assets/portraits/frei/${p.figur}.webp" alt="">` : ''}${p.icon ? `<b>${p.icon}</b>` : ''}<span>${w ? `<em class="pin-gesicht"><img src="assets/portraits/${w.id}.jpg" alt=""></em><q>${haken}${w.name}${w.ort ? `<small>${w.ort}</small>` : ''}</q>` : haken + p.label}${neu}</span><i></i></button>`; }).join('');
  // Ortsbilder: beim ersten Betreten erst das Bild zeigen, dann den Text. Jederzeit „Bild ansehen“.
  const town = sc.pins && !sc.mapScene;
  G.seenPlace = G.seenPlace || {};
  const reveal = town && !sc.ohneAuftakt && !G.seenPlace[G.scene];
  s.classList.remove('peek', 'entscheidung');   // sonst blieb nach einer Entscheidung das breite Feld stehen und lag über den Gesichtern
  s.classList.toggle('revealing', !!reveal);
  if (reveal) { const sid = G.scene; setTimeout(() => { if ($('reveal') && G.scene === sid) endReveal(); }, 2400); }   // UX-25: Ortstitel endet von selbst
  s.classList.toggle('town-view', !!town);
  // UX-9/10 · Bild zuerst: ein neues Schlüsselbild ist kurz frei zu sehen, dann gleitet der Text hoch (Tippen überspringt)
  const pic = sc.img || SCENE_IMG[G.scene];
  G.seenImg = G.seenImg || {};
  const imgFirst = !reveal && !sc.prolog && !sc.mapScene && pic && IMG_OK[pic] && !G.seenImg[pic];
  if (imgFirst) { G.seenImg[pic] = true; const sid = G.scene; setTimeout(() => { if (G.scene === sid) s.classList.remove('imgfirst'); }, 1500); }
  s.classList.toggle('imgfirst', !!imgFirst);
  // Ausblend-Kante am Text nur, solange noch etwas darunter liegt
  setTimeout(() => { const t = $('scenetext'); if (!t) return; const upd = () => t.classList.toggle('at-end', t.scrollTop + t.clientHeight >= t.scrollHeight - 4); upd(); t.addEventListener('scroll', upd, { passive: true }); }, 60);
  if (imgFirst) s.addEventListener('pointerdown', function skip() { s.classList.remove('imgfirst'); s.removeEventListener('pointerdown', skip); });
  // Gleicher Hintergrund wie eben: Bildebene behalten statt neu zu laden (kein Flackern)
  const detail = sc.img || SCENE_IMG[G.scene];
  if (!sc.mapScene && !sc.prolog) { G.lastBg = detail && IMG_OK[detail] ? detail : sc.bg; if (sc.pins) G.lastStationBg = sc.bg; }
  const bgKey = sc.bgHTML ? '' : sc.bg + (detail ? '|' + detail : '');
  // Gespräch wie in Banner Saga (Entwickler, 21.12.2026): Sprecher groß im Bild, A links, B rechts, C hinten in der Mitte.
  const schluessel = /^key_/.test(sc.img || sc.bg || '') || MOMENT_BILD.has(detail) || /^zs_a2_/.test(sc.bg || '') && MOMENT_BILD.has(sc.bg);   // Schlüsselbilder zeigen den Moment selbst: scharf, ohne Sprecherfigur davor (23.12.2026)
  const personen = (town || sc.mapScene || sc.prolog || schluessel) ? [] : gespraechPersonen((ans || '') + sc.html);
  s.classList.toggle('gespraech', personen.length > 0);
  s.classList.toggle('schluessel', schluessel);
  s.classList.toggle('etappe-rat', !!sc.etappeRat);
  s.classList.toggle('etappe-bild-an', !!sc.etappeBild && !sc.etappeRat);
  // Zwischenspiele (andere Sicht als Karis) tragen einen eigenen Rahmen: Glut an den Rändern, Kopfzeile „Währenddessen“
  const zsJetzt = /^ZWISCHENSPIEL/i.test(String(sc.kicker || ''));
  if (s.classList.contains('zwischenspiel') && !zsJetzt && !sc.prolog) setTimeout(() => toast('Zurück bei Kari.'), 300);   // Neuling-Test: Rückkehr ansagen
  s.classList.toggle('zwischenspiel', zsJetzt);
  ['p1', 'p2', 'p3'].forEach((c, k) => s.classList.toggle(c, Math.min(2, personen.length) === k + 1));   // Bühne v2: höchstens zwei
  // Ausgang immer oben rechts, benannt nach dem Ort (Entwickler, 21.12.2026)
  const ausgang = (sc.choices || []).find(c => c.kind === 'back');
  // Geht es hier nicht mehr weiter (nur noch der Rückweg, Fragen erledigt), steht der Ausgang unten als Hauptknopf (Entwickler, 21.12.2026).
  // Auch nach einer Antwort, wenn danach nur noch der Rückweg bleibt (Entwickler, 23.12.2026, Sorens Lager: „hab nicht gemerkt, dass das Gespräch zu Ende ist“)
  const ausgangUnten = !!ausgang && (ans ? (sc.choices || []).every(c => c.kind === 'back') : (sc.choices || []).every(c => c.kind === 'back' || (istFrage(c) && c.done)));
  // Alles gefragt (A-15): Schon die letzte Antwort endet mit dem Abschied, nicht mit „Ich habe noch andere Fragen“
  const alleGefragt = !!ans && (sc.choices || []).some(istFrage) && (sc.choices || []).filter(istFrage).every(c => c.done), abschiedJetzt = alleGefragt && !!ausgang && (sc.choices || []).every(c => c.kind === 'back' || istFrage(c));
  const abschied = abschiedText(sc, rohHtml);
  window._ausgang = () => { G.answer = null; G.fragenListe = null; ausgang.action(); };
  // Zurück aus einer Antwort: gleich zur Fragenliste, ohne den Einstieg noch einmal zu erzählen
  const nurFragen = !ans && G.fragenListe === G.scene;
  const personenHTML = personen.length ? `<div class="personen">${personen.map((p, k) => `<div class="person weg" data-who="${p.who}" data-id="${p.id}"><div class="bust">${figurFrei(p.id, ['links', 'rechts', 'mitte'][k])}</div></div>`).join('')}</div>` : '';
  const oldLayer = bgKey && !reveal ? s.querySelector(`.layer[data-bg="${bgKey}"]`) : null;
  s.innerHTML = `<div class="layer ${reveal ? 'kb-pan' : ''}" data-bg="${bgKey}">${sc.bgHTML || (detail ? bgDetail(sc.bg, detail) : bgFor(sc.bg))}</div><canvas id="fx"></canvas>${personenHTML}${ausgang && !ausgangUnten && !abschiedJetzt ? `<button class="btn ausgang" onclick="window._ausgang()">${ausgangText(sc)}</button>` : ''}${sc.prolog ? '' : topbarHTML()}${town ? `<div class="pinbox">${pins}</div>` : pins}
    ${town || (!sc.prolog && !sc.mapScene && pic && IMG_OK[pic]) ? `<button class="btn small peekbtn" id="peekbtn" onclick="togglePeek()">Bild ansehen</button>` : ''}
    ${reveal ? `<div class="place-reveal" id="reveal" onclick="endReveal()"><div class="k">${sc.kicker || ''}</div><div class="t">${sc.title.split(' — ')[0]}</div>${sc.title.includes(' — ') ? `<div class="s">${sc.title.split(' — ')[1]}</div>` : ''}<div class="tap">Tippen zum Betreten</div></div>` : ''}
    <div class="scene-panel panel ${sc.feld ? 'feld-' + sc.feld : ''} ${sc.pins ? 'town' : ''} ${sc.mapScene ? 'mapscene' : ''} ${sc.prolog ? 'prolog' : ''}">
      ${sc.portrait && PORTRAITS[sc.portrait] && sc.portrait !== 'keim' && portraitPasst(sc, rohHtml) ? `<div class="portrait">${portraitHTML(sc.portrait)}</div>` : ''}
      <div class="body">
        <div><div class="kicker">${sc.kicker || ''}</div><div class="h">${sc.title}</div></div>
        <div class="text" id="scenetext">${ans && G.scene === 'weg' ? ans + sc.html : ans || (nurFragen ? '<p class="regie">Was willst du noch wissen?</p>' : sc.html)}</div>
        <div class="choices" id="choices"></div>
      </div>
    </div>`;
  if (oldLayer) { const nl = s.querySelector('.layer'); nl.replaceWith(oldLayer); }
  window._pin = i => { G.answer = null; sc.pins[i].action(); };
  const box = $('choices');
  // Gespräch und Handlungen getrennt: oben Fragen als Sprechblasen, darunter Handlungen als Karten
  const mkBtn = ch => {
    const b = document.createElement('button');
    b.className = 'btn choice' + (ch.kind === 'ask' ? ' ask' : ch.kind === 'back' ? ' back' : ' act') + (ch.red ? ' red' : '') + (ch.done ? ' done' : '');
    // „Hat Folgen“ ohne zu verraten, wann und wie (Entwickler, 21.12.2026)
    const meta = ch.meta ? String(ch.meta).split(' · ').filter(t => !/^Wegwahl auf der Karte$|Akt\s*[IV]+|wirkt|später|liest .* vor|Kreuz-Wissen/i.test(t)).join(' · ') : '';
    b.innerHTML = `<span class="ct">${ch.text}</span>${ch.echo ? '<span class="echo" title="Diese Entscheidung wird nicht vergessen">⚖ wird nicht vergessen</span>' : ''}${meta ? `<span class="meta">${lohnMarken(meta)}</span>` : ''}`;
    if (ch.meta && /Kreuz-Wissen/.test(ch.meta)) b.classList.add('wissen');
    if (ch.kind !== 'ask' && ch.kind !== 'back' && ch.echo) b.classList.add('entscheid'); // Entscheidungen sehen aus wie die anderen Karten, nur kräftiger umrandet (Entwickler, 22.12.2026)
    if (ch.cls) b.classList.add(...ch.cls.split(' ').filter(Boolean));
    if (ch.disabled) b.disabled = true;
    b.onclick = () => { if (ch.disabled) return; G.lastQ = ch.text; G.vorWege = sc.choices.map(c => c.text); const vor = folgeStand(); ch.action(); if (ch.kind !== 'ask' && ch.kind !== 'back') setTimeout(() => zeigFolge(vor, ch), 90); };
    // UX-13: „↻ wirkt nach“ erklärt sich beim ersten Auftauchen einmal selbst
    if (ch.echo && !G.tutOff && !(G.tut || {}).echo) { G.tut = G.tut || {}; G.tut.echo = true; saveGame(); setTimeout(() => toast('⚖ wird nicht vergessen: Diese Entscheidung hat später Folgen – manchmal erst Tage später.'), 600); }
    return b;
  };
  // Drei feste Zonen (Entscheidung des Entwicklers, 21.12.2026):
  // 1. Fragen als kleine Chips in einer Zeile · 2. Entscheidungen als große Karten mit ⚖ · 3. Fußzeile: ‹ Zurück links, Weiter rechts
  const renderChoices = () => {
    s.classList.remove('entscheidung');
    const asks = sc.choices.filter(c => c.kind === 'ask' || (c.kind !== 'back' && istWissen(c)));   // Kreuz-Wissen wird wie eine Frage behandelt
    const backs = [];   // der Rückweg steht oben rechts
    if (ausgangUnten) {
      const f = document.createElement('div'); f.className = 'zone z-fuss';
      f.insertAdjacentHTML('beforeend', '<span class="z-luecke"></span>');
      const b = document.createElement('button'); b.className = 'btn choice red weiter ausgang-unten'; b.textContent = abschied;
      b.onclick = () => window._ausgang(); f.appendChild(b); box.appendChild(f);
      return;
    }
    // Hat die Antwort eine Entscheidung ausgelöst, steht sie sofort darunter (Entwickler, 23.12.2026: „muss sofort zu einer Entscheidung führen, jetzt nochmal zurück ist komisch“)
    const neueWege = ans && asks.length && G.vorWege ? sc.choices.filter(c => c.kind !== 'ask' && c.kind !== 'back' && !istWissen(c) && !G.vorWege.includes(c.text)) : [];
    if (neueWege.length) {
      const g = document.createElement('div'); g.className = 'zone z-entscheid';
      neueWege.forEach(c => { const b = mkBtn(c); b.classList.add('wahl'); g.appendChild(b); }); box.appendChild(g);
      const f = document.createElement('div'), z = document.createElement('button'); f.className = 'zone z-fuss'; z.className = 'btn choice zurueck'; z.textContent = alleGefragt ? 'Später' : 'Erst noch fragen';
      z.onclick = () => { G.answer = null; G.fragenListe = G.scene; renderScene(); }; f.appendChild(z); box.appendChild(f); s.classList.add('entscheidung');
      return;
    }
    // Nach einer Antwort: nur „Ich habe noch andere Fragen“ zurück zur Fragenliste
    if (ans && asks.length) {
      const f = document.createElement('div'); f.className = 'zone z-fuss';
      f.insertAdjacentHTML('beforeend', '<span class="z-luecke"></span>');
      const b = document.createElement('button'); b.className = 'btn choice red weiter'; b.textContent = abschiedJetzt ? abschied : alleGefragt ? 'Weiter' : sc.portrait && /„|quote/.test(ans.html || '') ? '„Ich habe noch andere Fragen.“' : 'Zurück';
      b.onclick = () => { if (abschiedJetzt) return window._ausgang(); G.answer = null; G.fragenListe = G.scene; renderScene(); }; f.appendChild(b); box.appendChild(f);
      return;
    }
    const acts = sc.choices.filter(c => c.kind !== 'ask' && c.kind !== 'back' && !istWissen(c));
    // Eine einzelne Handlung neben Fragen steht als hervorgehobene Option in derselben Reihe, nicht allein am Rand (Entwickler, 22.12.2026)
    const inReihe = asks.length && acts.length === 1 && !acts[0].red;
    const haupt = acts.find(c => c.haupt);   // genau ein Weg geht weiter, der Rest ist freiwillig: Gespräche links, roter Hauptknopf rechts (A-82)
    if (haupt) { const g = document.createElement('div'); g.className = 'zone z-fuss freiwillig'; acts.filter(c => c !== haupt).forEach(c => { const b = mkBtn(c); b.classList.add('chip', 'wichtig'); g.appendChild(b); }); g.insertAdjacentHTML('beforeend', '<span class="z-luecke"></span>'); const b = mkBtn(haupt); b.classList.add('weiter', 'red'); g.appendChild(b); box.appendChild(g); return; }
    const weiter = acts.length === 1 && !inReihe ? acts : [], entscheid = acts.length === 1 ? [] : acts;
    // Nicht alles auf einmal: erst die Fragen, dann auf eigenem Bildschirm die Entscheidung
    if (asks.length && entscheid.length && !box.dataset.entscheiden) {
      const g = document.createElement('div'); g.className = 'zone z-fragen';
      asks.forEach(c => { const b = mkBtn(c); b.classList.add('chip'); g.appendChild(b); }); box.appendChild(g);
      const f = document.createElement('div'); f.className = 'zone z-fuss';
      backs.forEach(c => { const b = mkBtn(Object.assign({}, c, { text: rueckwegText(c, personen.length > 0) })); b.classList.add('zurueck'); f.appendChild(b); });
      f.insertAdjacentHTML('beforeend', '<span class="z-luecke"></span>');
      const e = document.createElement('button'); e.className = 'btn choice red weiter'; e.innerHTML = `Entscheiden › <span class="meta">${entscheid.length} Wege</span>`;
      e.onclick = () => { box.dataset.entscheiden = '1'; box.innerHTML = ''; renderChoices(); }; f.appendChild(e); box.appendChild(f);
      return;
    }
    if (box.dataset.entscheiden) {
      const f = document.createElement('div'); f.className = 'zone z-fuss';
      const z = document.createElement('button'); z.className = 'btn choice zurueck'; z.textContent = 'Fragen';
      z.onclick = () => { delete box.dataset.entscheiden; box.innerHTML = ''; renderChoices(); };
      const g = document.createElement('div'); g.className = 'zone z-entscheid';
      entscheid.forEach(c => { const b = mkBtn(c); b.classList.add('wahl'); g.appendChild(b); }); box.appendChild(g);
      f.appendChild(z); box.appendChild(f); s.classList.add('entscheidung');
      return;
    }
    if (asks.length) {
      const g = document.createElement('div'); g.className = 'zone z-fragen';
      asks.forEach(c => { const b = mkBtn(c); b.classList.add('chip'); g.appendChild(b); });
      if (inReihe) { const b = mkBtn(acts[0]); b.classList.add('chip', 'wichtig'); g.appendChild(b); }
      box.appendChild(g);
    }
    if (entscheid.length) {
      const g = document.createElement('div'); g.className = 'zone z-entscheid';
      entscheid.forEach(c => { const b = mkBtn(c); b.classList.add('wahl'); g.appendChild(b); }); box.appendChild(g);
      s.classList.add('entscheidung');
    }
    if (backs.length || weiter.length) {
      const g = document.createElement('div'); g.className = 'zone z-fuss';
      backs.forEach(c => { const b = mkBtn(Object.assign({}, c, { text: rueckwegText(c, personen.length > 0) })); b.classList.add('zurueck'); g.appendChild(b); });
      const sp = document.createElement('span'); sp.className = 'z-luecke'; g.appendChild(sp);
      weiter.forEach(c => { const b = mkBtn(c); b.classList.add('weiter'); if (c.red !== false) b.classList.add('red'); g.appendChild(b); }); box.appendChild(g);   // red: false = Weiter noch nicht dran (Grünfjord vor dem Übungskampf)
    }
  };
  annotateTerms($('scenetext'));
  if (personen.length) setTimeout(markiereSprecher, 0);
  paginateScene(sc, renderChoices);
  const t = $('scenetext'); if (t) t.scrollTop = 0;
  startFx();
  if (town) { const tx = $('scenetext'); if (tx) tx.onclick = e => { if (e.target.closest('a,button,abbr,.term')) return; tx.classList.toggle('open'); fitTown(); };
    fitTown(); requestAnimationFrame(fitTown); }
  sceneTutorial(sc, town, reveal);
  if (G.lernOffen) lernZeigen(); else if (!sc.prolog) setTimeout(deckZuVoll, 0);
  if (town) { const pn = s.querySelector('.scene-panel'), tx = $('scenetext'); pn.classList.toggle('kurz', !!tx && !tx.textContent.trim()); s.classList.toggle('orte-offen', (sc.pins || []).some(p => !p.done)); if (pn.classList.contains('kurz')) fitTown(); } else s.classList.remove('orte-offen');   // ohne Fließtext steht der Name neben dem Knopf, und „Weiter“ glüht erst, wenn kein Ort mehr offen ist (A-82)
  setTimeout(textFrei, 60); setTimeout(textFrei, 1300); setTimeout(textFrei, 2700);   // zweites Mal, wenn das Textfeld steht
}
// Tutorial-Hinweise passend zur Szene (jeder nur einmal)
function sceneTutorial(sc, town, reveal) {
  if (COACH) { coachRestore(); if (COACH) return; }
  if (reveal) return;
  if (town && G.scene === 'skjoldvik_hub') return G.visited.torvald_train ? coach('rot', TUTORIAL.rot) : coach('ort', TUTORIAL.ort);
  // UX-20: Karawanen-Werte erklären sich einzeln, wenn sie zum ersten Mal wichtig werden
  if (G.caravanActive && !G.tutOff && (G.tut || {}).karawane && !einfach()) {
    const once = (k, cond, txt) => { if (cond && !G.tut[k]) { G.tut[k] = true; saveGame(); setTimeout(() => toast(txt), 700); return true; } };
    once('kw_kranke', G.sick > 0, 'Kranke: Menschen mit Kälte-Sucht. Sie entstehen nachts in der Kälte. Rasten senkt sie.')
      || once('kw_moral', G.morale !== 60, 'Moral: die Hoffnung der Leute. Unter 30 laufen Menschen davon. Totenwachen, Geschichten und gute Taten heben sie.')
      || once('kw_heilen', G.hp < maxHpEff() * 0.6, 'So heilst du: Rast an Rast-Orten, Salbe beim Händler, warme Quellen unterwegs.');
  }
  // Solange ein Berater spricht, kein Fenster: Vorräte werden erst erklärt, wenn man zwischen den Wegen wählt (Test Bruder, 24.12.2026)
  const beraet = G.scene === 'weg' && stage().classList.contains('etappe-rat');
  if (G.scene === 'weg' && !beraet && G.route && G.route.p === null && !G.route.reise && !(G.tut || {}).karawane && !(G.tut || {}).weg) { G.tut = G.tut || {}; G.tut.karawane = true; const W = TUTORIAL.weg; coach('weg', [W[0], TUTORIAL.karawane[0], W[2], W[1]]); }
  if (G.caravanActive && !beraet && town) coach('karawane', TUTORIAL.karawane);
  if (G.scene === 'weg' && !beraet && G.route && G.route.schritt !== 'lager' && !G.route.reise) coach('weg', TUTORIAL.weg);   // erst, wenn die Karte zu sehen ist (Neuling-Test 22.12.2026)
  if (sc.title === 'Die Wärmeblase') coach('nacht', TUTORIAL.nacht);
  if (town && document.querySelector('.daylight')) coach('tageslicht', TUTORIAL.tageslicht);
}

// ---------- Titel ----------
function fsCan() { const d = document.documentElement; return !!(document.fullscreenEnabled || document.webkitFullscreenEnabled) && !!(d.requestFullscreen || d.webkitRequestFullscreen); }
// Schon als App vom Startbildschirm geöffnet: Dann ist es bereits Vollbild
const FS_APP = !!navigator.standalone || ['fullscreen', 'standalone'].some(m => matchMedia(`(display-mode: ${m})`).matches) && !document.fullscreenElement;   // einmal beim Öffnen, denn Vollbild meldet sich später genauso
function fsApp() { return FS_APP; }
// Manche Android-Handys lassen auch der App oben und unten leere Systemstreifen (Foto des Entwicklers, 25.12.2026). Dann beim ersten Tipp echtes Vollbild holen
const fsStreifen = () => innerWidth > innerHeight && innerHeight < Math.min(screen.width, screen.height) * .97;
const FS_ZEICHEN = '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 7V3h4M13 3h4v4M17 13v4h-4M7 17H3v-4"/></svg>';
// Kann der Browser kein Vollbild (iPhone, Link in WhatsApp geöffnet), sagt der Knopf, wie es trotzdem geht (Entwickler, 24.12.2026)
function fsTippen() {
  if (fsCan()) { toggleFs(); if (FS_WUNSCH) setTimeout(() => { if (!fsOn()) { FS_WUNSCH = false; fsHilfe(); } }, 1200); return; }   // manche iPads bieten es an und tun dann nichts
  fsHilfe();
}
function fsHilfe() {
  const iphone = APPLE;
  overlay('ov-fs', 'So wird es Vollbild', iphone ? '<p>1. Öffne den Link in <b>Safari</b>.</p><p>2. Tippe auf <b>Teilen</b>, dann auf <b>Zum Home-Bildschirm</b>.</p><p>3. Starte Urdgrund über das neue Symbol.</p><p class="note">Am besten gleich am Anfang: Die App hat einen eigenen Spielstand.</p>'
    : '<p>Dieser Browser kann kein Vollbild. Öffne den Link in <b>Chrome</b> und tippe dort auf „Vollbild“.</p><p class="note">Aus WhatsApp heraus: oben rechts auf ⋮ und „Im Browser öffnen“.</p>', [{ text: 'Verstanden', red: true, action: () => closeOverlay('ov-fs') }], true);
}
// Am Handy geht das Spiel beim Start von selbst ins Vollbild. Zurück: Menü, „Vollbild verlassen“.
// Apple-Geräte nie von selbst: Auf dem iPad verschluckte der wiederholte Versuch jeden Tipp (Test Vater, 24.12.2026). Dort nur über den Knopf.
const APPLE = /iPhone|iPod|iPad/.test(navigator.userAgent) || (/Mac/.test(navigator.platform || '') && navigator.maxTouchPoints > 1);
let FS_FEHL = 0;   // springt es zweimal nicht an, lassen wir es
function fsStart() { if (!APPLE && fsCan() && !fsOn() && (!fsApp() || fsStreifen()) && matchMedia('(pointer: coarse)').matches) { FS_WUNSCH = true; fsAn(); } }
function fsOn() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
// PC-Ansicht (#pc): Knopf zurück in den Handy-Simulator, in der Leiste und auf dem Titel.
// Merkt sich pro Szene, welche Absätze schon zu sehen waren (kurze Prüfsummen im Spielstand).
const _zuletzt = {};   // gleiche Szene, gleicher Text neu gezeichnet: dieselbe Ansicht wie vorher
function nurNeuerText(key, html) {
  if (!_zuletzt[key]) Object.keys(_zuletzt).forEach(k => delete _zuletzt[k]);   // neue Szene: alte Ansichten vergessen
  if (_zuletzt[key] && _zuletzt[key][0] === html) return _zuletzt[key][1];
  const r = nurNeuerText2(key, html); _zuletzt[key] = [html, r]; return r;
}
function nurNeuerText2(key, html) {
  try {
    const d = document.createElement('div'); d.innerHTML = html;
    const bl = [...d.children];
    const h = el => { let x = 0; const t = el.textContent.replace(/\s+/g, ' ').trim(); for (let i = 0; i < t.length; i++) x = (x * 31 + t.charCodeAt(i)) | 0; return (x >>> 0).toString(36); };
    const alt = (G.gelesen || {})[key] || [];
    const neu = bl.filter(el => !alt.includes(h(el)));
    merkeGelesen(key, bl, h);
    if (bl.length < 2 || !neu.length || neu.length === bl.length) return html;
    return neu.map(el => el.outerHTML).join('');
  } catch (e) { return html; }
}
function merkeGelesen(key, bl, h) {
  if (!h || !bl.length) return;
  G.gelesen = G.gelesen || {}; const a = G.gelesen[key] || (G.gelesen[key] = []);
  bl.forEach(el => { const x = h(el); if (!a.includes(x)) a.push(x); });
  if (a.length > 40) a.splice(0, a.length - 40);
}
function fsButton() { return fsCan() ? `<button class="btn small" onclick="toggleFs()">${fsOn() ? 'Fenster' : 'Vollbild'}</button>` : ''; }
// Nach Sperrbildschirm oder App-Wechsel verlässt der Browser das Vollbild. Wer es wollte, bekommt es beim nächsten Tipp zurück (Browser erlauben es nur nach einem Tipp).
// Dazu bleibt der Bildschirm im Spiel an (Wake Lock), solange der Browser das erlaubt.
let FS_WUNSCH = false, WACH = null;
function wachHalten() { try { if (navigator.wakeLock && !WACH && document.visibilityState === 'visible') navigator.wakeLock.request('screen').then(w => { WACH = w; w.addEventListener('release', () => { WACH = null; }); }).catch(() => {}); } catch (e) {} }
function fsAn() { const d = document.documentElement, p = (d.requestFullscreen || d.webkitRequestFullscreen).call(d); if (p && p.then) p.then(() => { try { screen.orientation.lock('landscape').catch(() => {}); } catch (e) {} }).catch(() => {}); }
document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible') return; wachHalten();
  if (FS_WUNSCH && fsOn()) { try { const p = (document.exitFullscreen || document.webkitExitFullscreen).call(document); if (p && p.catch) p.catch(() => {}); } catch (e) {} } });   // hängengebliebenes Vollbild lösen, sonst nimmt der Browser das neue nicht an
document.addEventListener('pointerup', e => { wachHalten(); if (FS_WUNSCH && !APPLE && FS_FEHL < 2 && fsCan() && !fsOn() && !(e.target.closest && e.target.closest('[data-fs], [onclick*="toggleFs"], #ov-menu'))) { fsAn(); setTimeout(() => { FS_FEHL = fsOn() ? 0 : FS_FEHL + 1; }, 900); } }, true);
function toggleFs() {
  const d = document.documentElement; FS_WUNSCH = !fsOn();
  if (fsOn()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
  else { const p = (d.requestFullscreen || d.webkitRequestFullscreen).call(d); if (p && p.then) p.then(() => { try { screen.orientation.lock('landscape').catch(() => {}); } catch (e) {} }).catch(() => {}); }
}
function showTitle() {
  C = null; G = null;
  const s = stage(); s.className = '';   // aus einem Ort zurück zum Titel: sonst blieb das Titelbild schwarz
  const save = loadSave();
  s.innerHTML = `<div class="layer title-bg">${bgFor('skjoldvik')}</div><div class="title-vignette"></div><canvas id="fx"></canvas>
    ${fsApp() ? '' : `<button class="btn small fsbtn" onclick="fsTippen()" data-fs>${fsOn() ? 'Fenster' : 'Vollbild'}</button>`}
    <div class="title-box">
      <div class="title-rune">ᚢ ᚱ ᛞ</div>
      <h1>URDGRUND</h1>
      <div class="title-sub">AKT I · FLUCHT AUS DER ASCHE</div>
      <p class="title-tag">Vierzig Winter nach dem Fall der Götter. Ein Keim, ein Herz, einige hundert Menschen – und tausend Kilometer Eis.</p>
      <div class="choices title-main">
        ${save ? '<button class="btn red big" onclick="fsStart();testerFrage(continueGame)">Fortsetzen</button><button class="btn" onclick="fsStart();testerFrage(startNew)">Neues Spiel</button>' : '<button class="btn red big" onclick="fsStart();testerFrage(startNew)">Neues Spiel</button>'}
      </div>
      <div id="dev">${typeof devTitelHTML === 'function' ? devTitelHTML() : ''}</div>
      <div id="offline">${typeof offHTML === 'function' ? offHTML() : ''}</div>
      <details class="title-more"><summary>Weitere Wege ›</summary>
        <div class="choices">
          <button class="btn" onclick="openAkt2Start()">Akt II direkt</button>
          ${loadWinter() ? '<button class="btn" onclick="continueWinter()">Winterlauf fortsetzen</button>' : '<button class="btn" onclick="openWinterMenu()">Winterlauf</button>'}
          <button class="btn" onclick="openProbe()">Völkerprobe: Bror, Runa, Ylva</button>
          <button class="btn" onclick="openTrossProbe()">Karawanenprobe</button>
          <button class="btn" onclick="openCardChronik()">Kartenchronik</button>
        </div>
        <p class="note">Winterlauf: jedes Mal ein neuer Weg durch denselben Winter, ohne deine Geschichte zu berühren.</p>
      </details>
      <div class="title-ver" onclick="devTipp()">Version 1.5 Test · alle vier Akte</div>
    </div>`;
  startFx();
}
function startNew() { G = neu14(newGame('story')); if (typeof logbuch === 'function') logbuch('neues_spiel'); playProlog(); }   // Laufbeginn sofort notieren, nicht erst nach dem ersten Kampf (T-41)
function continueWinter() { G = loadWinter(); if (!G) return openWinterMenu(); renderScene(); }
function continueGame() { G = loadSave(); if (!G) return startNew(); if (G.scene === 'prolog') return playProlog(); renderScene(); }

// ---------- Kampf starten (Brücke zwischen Story und Kampf) ----------
let FIGHT = null; // aktuelle Kampf-Konfiguration inkl. Rückrufen
function startFight(cfg) {
  // Vor dem Kampf: Wer steht an Karis Seite? (nur wenn es etwas zu wählen gibt, nie im Lernkampf und am Schrein)
  const da = Object.keys(COMPANIONS).filter(k => G.companions.includes(k));
  if (!einfach() && da.length > 1 && !cfg.scripted && !cfg.isTraining && !cfg.lern && !testModus()) return heldWahl(cfg, da);
  kampfBeginnen(cfg);
}
function heldWahl(cfg, da) {
  overlay('ov-held', 'Wer geht an deiner Seite?', `<div class="heldwahl">${da.map(k => { const t = HELDEN_TATEN[k];
    return `<button class="pick held-karte ${G.held === k ? 'zuletzt' : ''}" onclick="window._held('${k}')">
      <img src="assets/portraits/${COMPANIONS[k].portrait}.jpg" alt=""><b>${COMPANIONS[k].name}</b><i>${t.art}</i><span class="tat">${t.name}</span><span>${t.text}</span></button>`; }).join('')}</div>
    <p class="note">Die Tat kostet 1 Energie und geht einmal pro Zug.</p>`, [], true);
  window._held = k => { G.held = k; closeOverlay('ov-held'); saveGame(); kampfBeginnen(cfg); };
}
function kampfBeginnen(cfg) {
  if (G && G.flags) G.flags.kampfNr = (G.flags.kampfNr || 0) + 1;   // Hinweise nur in den ersten Kämpfen
  FIGHT = cfg; G.log.fights += cfg.isTraining ? 0 : 1;
  combatStart({ a34: cfg.a34, title: cfg.title, stand: cfg.stand, feld: cfg.feld, enemies: cfg.enemies, isTraining: cfg.isTraining, isElite: cfg.isElite, isBoss: cfg.isBoss, hpBonus: cfg.hpBonus, dmgBonus: cfg.dmgBonus, akt2: cfg.akt2, hpEach: cfg.hpEach, tuer15: cfg.tuer15, scripted: cfg.scripted, gedaempft: cfg.gedaempft, funke: cfg.funke,
    survive: cfg.survive, surviveText: cfg.surviveText, sleds: cfg.sleds, halten: cfg.halten, niederhalten: cfg.niederhalten, waechst: cfg.waechst, namen: cfg.namen, wellen: cfg.wellen, glut: cfg.glut, reif: cfg.reif, heatGoal: cfg.heatGoal, wacheBlock: cfg.wacheBlock });   // diese Sonderregeln standen auf dem Bildschirm, kamen aber nie im Kampf an (gefunden 23.12.2026)
  C.hpStart = G.hp;
  if (cfg.lern && !G.tutOff) lernkampfSetup(); else if (G.uebung && !cfg.isTraining) uebungSetup();
  renderCombat();
  if (typeof devKampfBeginn === 'function') devKampfBeginn();   // Testmodus: Autokampf oder sofort gewinnen
}
// Kämpfe sofort gewinnen (testmodus.js)
function testModus() { return typeof devKampf === 'function' && devKampf() === 'sofort'; }
function testSieg() { if (typeof C === 'undefined' || !C || C.over) return; C.sofort = true; C.enemies.forEach(e => { e.hp = 0; }); checkWin(); renderCombat(); }
// UX-4: Geführter Lernkampf gegen Torvald. Feste Ziehreihenfolge, je Zug eine neue Sache:
// Zug 1 Angriff und Block, Zug 2 Speer, Zug 3 Hitze. Hinweise als Torvalds Sprechzeilen, ohne Fenster.
function lernkampfSetup() {
  const all = C.hand.concat(C.draw), take = id => { const k = all.findIndex(c => c.id === id); return k < 0 ? null : all.splice(k, 1)[0]; };
  C.hand = ['speerhieb', 'speerhieb', 'speerhieb', 'schildwall', 'schildwall'].map(take).filter(Boolean);
  C.draw = all;
  C.lern = true; G.tut = G.tut || {}; G.tut.kampf = G.tut.speer = G.tut.hitze = G.tut.stapel = true; saveGame();
}
// Zu Beginn von Zug 2 und 3 bekommt der Lernkampf eine feste Hand (UX-14): je Zug genau eine neue Sache.
const LERN_HAND_EINFACH = { 1: ['speerhieb', 'schildwall', 'speerhieb', 'schildwall', 'speerhieb'] };
const LERN_HAND = { 2: ['torvalds_wurf', 'herausreissen', 'speerhieb', 'schildwall', 'speerhieb'], 3: ['urdfunke', 'waermeblase', 'speerhieb', 'schildwall', 'schildwall'] };
function lernkampfHand() {
  if (!C || !C.lern || C.over) return; const LH = einfach() ? LERN_HAND_EINFACH : LERN_HAND; if (!LH[C.turn]) return;
  const pool = C.hand.concat(C.draw, C.discard); C.hand = []; C.draw = []; C.discard = [];
  LH[C.turn].forEach(id => { const k = pool.findIndex(c => c.id === id); if (k >= 0) C.hand.push(pool.splice(k, 1)[0]); });
  C.discard = pool;
}
function afterCombat() {
  const cfg = FIGHT;
  if (typeof logbuchKampf === 'function') logbuchKampf(cfg);
  if (C.won) {
    if (G.niederlagen) delete G.niederlagen[cfg.title];
    G.log.hpLost += Math.max(0, (C.hpStart || G.hp) - G.hp); G.log.overheats += C.stats.overheats;
    if (C.wette) { wetteZurueck(C.wette); C.wette = 0; }   // Sieg vor dem Gegnerzug: Wette gewonnen
    if (einfach() && C.powers.k_lohn && C.gezahlt) { const n = Math.min(C.powers.k_lohn, C.gezahlt); G.hp = Math.min(maxHpEff(), G.hp + n); toast(`Wird schon wieder: +${n} LP`); }
    if (typeof trossSieg === 'function') { const h = trossSieg(); if (h) toast(`Krankenlager: +${h} LP`); }
    C = null;
    if (!cfg.isTraining) (G.relics || []).forEach(id => RELICS[id] && RELICS[id].win && RELICS[id].win());
    if (G.relics.includes('andvaranaut') && !cfg.isTraining) G.supplies = Math.max(0, G.supplies - 1);
    saveGame();
    const rew = cfg.rewards || 'normal';
    if (rew === 'none') return cfg.onWin();
    if (v14() && ['normal', 'jagd'].includes(rew)) { G.siege = (G.siege || 0) + 1; return lohnZeigen(LOHN[rew], 'SIEG', () => cfg.onWin()); }   // Umbau 1.4: Karten nur von Eliten und Händlern
    // Jeder Kampf gibt eine Kartenwahl, seit nichts mehr geschenkt wird (24.12.2026, vorher S-38: nur jeder zweite)
    if (einfach()) G.siege = (G.siege || 0) + 1;
    const fertig = () => wahlFehlt() ? openReward('normal', () => cfg.onWin(), 'NOCH EINE KARTE') : cfg.onWin();   // höchstens eine Wahl dazu, auch bei alten Spielständen
    return openReward(['elite', 'boss', 'selten'].includes(rew) ? rew : false, rew === 'boss' ? () => cfg.onWin() : fertig, rew === 'elite' && !cfg.isElite ? 'SIEG' : rew === 'selten' ? 'EINE SELTENE KARTE' : undefined);
  }
  // Niederlage
  if (cfg.isTraining) { C = null; return (cfg.onLose || cfg.onWin)(); }
  if (G.winter) { G.log.defeats++; C = null; G.winter.lost = true; saveGame(); return go('winter_ende'); }
  G.log.defeats++;
  // Ein Satz, warum (Neuling-Test 21.12.2026): Duo ungenutzt oder schon wund in den Kampf gegangen
  const grund = niederlageGrund();   // verstehen14.js
  // Wann ist ein Lauf verloren? (Entwickler, 23.12.2026, Entscheidung 14) Gnadenlos: sofort. Ausgewogen: ein zweiter Versuch mit vollem Leben, dann verloren.
  // Erzählung: ein zweiter Versuch, danach Flucht mit hohem Preis. Der Zähler steht im Spielstand, Neuladen hilft nicht.
  const bosse = C.enemies.filter(e => e.hp > 0).map(e => e.name).join(' und ');
  G.niederlagen = G.niederlagen || {}; const n = G.niederlagen[cfg.title] = (G.niederlagen[cfg.title] || 0) + 1;
  const art = G.mode === 'story' ? 'erzaehlung' : G.hard ? 'gnadenlos' : 'ausgewogen';
  if (art === 'gnadenlos' || (art === 'ausgewogen' && n >= 2)) {
    G.verloren = { kampf: cfg.title, gegner: bosse, grund }; G.hp = 1; C = null; G.scene = 'lauf_ende'; saveGame(); return go('lauf_ende');
  }
  const leute = Math.min(art === 'erzaehlung' ? (n >= 2 ? 12 : 5) : 8, Math.max(0, G.survivors - 5));
  const frost = schlittenAn() ? einerFriert('Niederlage') : null, zahlt = frost ? EFF(schlittenSatz(frost)) : schlittenAn() ? EFF('Der letzte Schlitten hält') : G.caravanActive ? EFF(`−${leute} Überlebende`) : '';
  if (G.caravanActive && !schlittenAn()) loseSurvivors(leute, `Niederlage im Kampf: ${cfg.title}`);
  changeMorale(-10); C = null;
  if (art === 'erzaehlung' && n >= 2) {
    delete G.niederlagen[cfg.title]; G.hp = Math.max(1, Math.round(maxHpEff() * .5)); saveGame();
    return openInfo('Lauft!', `<p class="hinweis">${grund}</p><p>Ihr lasst alles liegen und lauft. Wer hinten war, ist es nicht mehr.</p><p>${EFF(`LP auf ${G.hp}`)}${zahlt}${EFF('Keine Beute')}</p>`, 'Weiter', () => cfg.onWin());
  }
  cfg.hpBonus = (cfg.hpBonusBase || (cfg.hpBonusBase = cfg.hpBonus || 1)) * .9;
  G.hp = maxHpEff(); saveGame();
  openInfo('Am Boden', `<p class="hinweis">${grund}</p><p>Jemand packt dich am Kragen und zieht. Es ist nicht sanft. Auch die anderen bluten (Gegner: −10 % LP).</p><p>${EFF('Volle LP')}${zahlt}</p><p><b>${art === 'ausgewogen' ? 'Einmal noch. Verlierst du wieder, ist der Lauf vorbei.' : 'Einmal noch. Verlierst du wieder, flieht ihr und zahlt teuer.'}</b></p>`,
    'Letzter Versuch', () => startFight(cfg));
}

// ---------- Schnee ----------
let fxRaf = null;
const flakes = Array.from({ length: 55 }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 1.8, vy: .0008 + Math.random() * .0014, vx: -.0004 - Math.random() * .0007, a: .3 + Math.random() * .45 }));
function startFx() {
  const cv = $('fx'); if (!cv) return;
  cv.width = cv.parentElement.clientWidth; cv.height = cv.parentElement.clientHeight;
  if (fxRaf) return;
  const reduce = (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || (typeof OPT !== 'undefined' && !OPT.fx);
  const loop = () => {
    const c = $('fx');
    if (c && c.width) {
      const ctx = c.getContext('2d'); ctx.clearRect(0, 0, c.width, c.height);
      flakes.forEach(f => { if (!reduce) { f.x += f.vx; f.y += f.vy; } if (f.y > .97) { f.y = 0; f.x = Math.random(); } if (f.x < 0) f.x = 1;
        ctx.fillStyle = `rgba(240,246,252,${f.a})`; ctx.beginPath(); ctx.arc(f.x * c.width, f.y * c.height, f.r, 0, 6.29); ctx.fill(); });
    }
    fxRaf = requestAnimationFrame(loop);
  };
  loop();
}

// Akt II: aus dem Spielstand am Ende von Akt I weiter, oder direkt mit typischen Entscheidungen
function openAkt2Start() {
  const sv = loadSave();
  const amEnde = sv && (sv.scene === 'akt1_ende' || (sv.flags && sv.flags.akt2));
  openInfo2('Akt II – Der Bruch des Fadens', amEnde
    ? `<p>Dein Spielstand ist ${sv.flags && sv.flags.akt2 ? 'schon in Akt II' : 'am Ende von Akt I'}. Akt II übernimmt alle deine Entscheidungen.</p>`
    : `<p>Akt II übernimmt die Entscheidungen aus Akt I. Ohne Spielstand beginnt er mit einer typischen Reise: Bror, Odd und Runa halten zu dir, Ylva hat nicht geschossen, der Händler hat gestanden.</p>`,
    amEnde ? 'Weiter mit meinem Spielstand' : 'Akt II direkt beginnen', () => { if (amEnde) { G = sv; if (G.scene === 'akt1_ende') go('a2_titel'); else renderScene(); } else startAkt2Direkt(selectedMode); }, 'Zurück');
}

// ---------- Gespräche ----------
// Sprecher aus den Zitaten der Szene: höchstens drei, in der Reihenfolge ihres ersten Satzes.
function gespraechPersonen(html) {
  const out = [], seen = new Set();
  for (const m of html.matchAll(/<span class="who">([^<]+)<\/span>/g)) {
    const who = m[1].trim(), id = typeof SPRECHER !== 'undefined' ? SPRECHER[who] : null;
    if (!id || seen.has(who) || who === 'Kari' || id === 'kaelen') continue;   // Bühne v2: Kari steht nie im Bild, der Spieler ist Kari
    seen.add(who); out.push({ who, id });
    if (out.length === 6) break;   // Auf der Bühne stehen ohnehin höchstens zwei. Bei 3 fehlte, wer als Vierter sprach (Jon in der Geisel-Halle)
  }
  return out;
}
// Gesprächsbühne v2 (Art-Director, 22.12.2026): Bühne je Seite, höchstens zwei Figuren, Kari nie.
// Die Reihenfolge der Auftritte bis zur aktuellen Seite wird nachgespielt: Neue Figur → freier Platz, sonst verdrängt sie
// die, die am längsten nicht gesprochen hat. Wer steht, wechselt nie die Seite. Wer spricht, ist hell, wer zuhört, dunkler.
function markiereSprecher() {
  const t = $('scenetext'), st = stage(); if (!t || !st) return;
  const els = [...document.querySelectorAll('.personen .person')]; if (!els.length) return;
  const cast = els.map(p => p.dataset.who);
  const bl = [...t.querySelectorAll('.quote, .regie, p')].filter(b => !b.parentElement.closest('.quote'));
  let last = -1; bl.forEach((b, i) => { if (b.offsetParent !== null) last = i; });
  const seq = [];
  bl.slice(0, last + 1).forEach(b => {
    let who = null;
    if (b.matches('.quote')) { const w = b.querySelector('.who'); who = w ? w.textContent.trim() : null; if (who && !cast.includes(who)) who = who.split(/[ ,·]/)[0]; }
    else { const anf = b.textContent.slice(0, 40); let best = 99;   // wer zuerst genannt wird, handelt
      cast.forEach(n => { const m = new RegExp('(^|[^\\wäöüß])' + n + '($|[^\\wäöüß])').exec(anf); if (m && m.index < best) { best = m.index; who = n; } }); }
    seq.push(who && cast.includes(who) ? who : null);
  });
  const B = { links: null, rechts: null }, zeit = {};
  seq.forEach((who, i) => { if (!who) return; zeit[who] = i;
    if (B.links !== who && B.rechts !== who) { const s = !B.links ? 'links' : !B.rechts ? 'rechts' : ((zeit[B.links] || 0) <= (zeit[B.rechts] || 0) ? 'links' : 'rechts'); B[s] = who; } });
  const jetzt = seq.length ? seq[seq.length - 1] : null;
  els.forEach(p => { const w = p.dataset.who, seite = B.links === w ? 'links' : B.rechts === w ? 'rechts' : null;
    const neu = seite && !p.classList.contains(seite);
    p.classList.remove('links', 'rechts', 'mitte', 'weg', 'kommt'); p.classList.add(seite || 'weg');
    if (neu) p.classList.add('kommt'); p.classList.toggle('aktiv', !!seite && w === jetzt); });
  st.classList.toggle('buehne-leer', !B.links && !B.rechts);
}

// Statt „Mehr erfahren“ fragt Kari nach, wie man im Gespräch nachfragt (Entwickler, 21.12.2026).
const NACHFRAGEN = ['Weiter zuhören ›'];  // schlicht statt „Und dann?“ (Entwickler, 22.12.2026)
function nachfrage(text) { let h = 0; for (const ch of String(text || '')) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return NACHFRAGEN[h % NACHFRAGEN.length]; }
// Der Rückweg heißt, was er ist: im Gespräch verabschiedet man sich, an einem Ort sieht man sich weiter um.
function rueckwegText(ch, imGespraech) { return ch.text && ch.text !== 'Noch etwas anderes …' ? ch.text : (imGespraech ? 'Sich verabschieden' : 'Weiter umsehen'); }
const istWissen = c => !!(c.wissen || c.meta && /Kreuz-Wissen/.test(c.meta));
const istFrage = c => c.kind === 'ask' || (c.kind !== 'back' && istWissen(c));   // Kreuz-Wissen ist auch eine Frage
const SPRECHER_NAME = id => Object.keys(SPRECHER).filter(n => SPRECHER[n] === id);
// Wer ist hier? Das Porträt zeigt nur, wer in der Szene spricht oder genannt wird (A-18). Kari darf immer.
function portraitPasst(sc, html) {
  if (sc.portrait === 'kaelen') return true;
  const namen = SPRECHER_NAME(sc.portrait); if (!namen.length) return true;
  const t = ohneMarken(`${sc.title || ''} ${html || ''} ${G.answer && G.answer.scene === G.scene ? G.answer.html : ''}`.replace(/ alt="[^"]*"/g, ''));
  return namen.some(n => new RegExp('(^|[^\\wäöüß])' + n + 's?($|[^\\wäöüß])').test(t));
}
// Abschied mit Namen, wenn alles gefragt ist: „Von Astrid verabschieden“, an Orten ohne Person „Zurück nach Grünfjord“ (A-15)
function abschiedText(sc, html) {
  const n = SPRECHER_NAME(sc.portrait || '').find(x => String(html).includes(`<span class="who">${x}</span>`)) || (sc.portrait && sc.portrait !== 'kaelen' && SPRECHER_NAME(sc.portrait).find(x => String(sc.title || '').includes(x)));
  return n && n !== 'Die Frau am Eisrand' ? `Von ${n} verabschieden` : ausgangText(sc);
}
// Ausgang nach dem Ort: im Lager „Zurück ins Lager“, sonst „Zurück nach <Ort>“
function ausgangText(sc) {
  const k = String(sc.kicker || ''), ort = (k.split('·').map(x => x.trim()).find(x => x && !/^(AKT|TAG|ZWISCHENSPIEL)\b/i.test(x)) || '');
  if (/\bLAGER|LAGERNACHT|NACHTLAGER|LAGERFEUER|MORGEN\b/i.test(k)) return '‹ Zurück ins Lager';   // nicht „Feuerstelle“ (A-15)
  if (!ort) return '‹ Zurück';
  const schoen = ort === ort.toUpperCase() ? ort.charAt(0) + ort.slice(1).toLowerCase() : ort;
  const o = schoen.replace(/-(\w)/g, (m, c) => '-' + c.toUpperCase());
  return '‹ Zurück ' + (/See$|Kamm$|Schrein$|Kliff$|Moor$/.test(o) ? 'zum ' : /Brücke$|Wacht$/.test(o) ? 'zur ' : 'nach ') + o;
}

// Belohnungen und Preise als Marken: Moral, Vorräte, Überlebende … Relikte und Karten lassen sich antippen.
function lohnMarken(meta) {
  return String(meta).split(' · ').map(t => typeof einfacheMarke === 'function' ? einfacheMarke(t) : t).filter(Boolean).map(t => {
    if (/^(Das tut den|Das nehmen dir|Weniger Leute|Einige werden)/.test(t)) return `<span class="lohn-text">${t}</span>`;
    const rel = /Relikt\s+„([^“]+)“/.exec(t), kar = /Karte\s+„([^“]+)“/.exec(t);
    if (rel) return `<span class="lohn l-relikt"><i class="l-auf" role="button" tabindex="0" aria-label="${rel[1]} ansehen" data-relikt="${rel[1]}" onclick="lohnInfo(event,this)">◆</i> ${rel[1]}</span>`;
    if (kar) return `<span class="lohn l-karte"><i class="l-auf" role="button" tabindex="0" aria-label="${kar[1]} ansehen" data-karte="${kar[1]}" onclick="lohnInfo(event,this)">▭</i> ${kar[1]}</span>`;
    const neg = (/[−-]\s*\d/.test(t) && !/\+/.test(t)) || /\+\s*\d+ Tage? (Marsch|auf dem)/.test(t);
    if (t.length > 30) return `<span class="lohn-text">${mitZeichen(t)}</span>`;   // lange Beschreibungen bleiben Fließtext
    return `<span class="lohn ${neg ? 'l-minus' : /\+/.test(t) ? 'l-plus' : ''}">${mitZeichen(t)}</span>`;
  }).join('');
}
function lohnInfo(ev, el) {
  ev.stopPropagation(); ev.preventDefault();
  if (el.dataset.relikt) {
    const r = Object.values(RELICS).find(x => x.name === el.dataset.relikt);
    return openInfo(el.dataset.relikt, `<p>${r ? r.text : 'Ein Relikt.'}</p>`, 'Zurück', () => {});
  }
  const id = Object.keys(CARDS).find(k => CARDS[k].name === el.dataset.karte);
  if (id) karteGross({ id, up: false }); else openInfo(el.dataset.karte, '<p>Eine Karte.</p>', 'Zurück', () => {});
}

// Nachfrage öffnet eine neue Seite: der alte Text verschwindet, nur das Neue steht da (Entwickler, 22.12.2026)
document.addEventListener('toggle', e => {
  const d = e.target;
  if (!d.matches || !d.matches('details.more') || !d.open) return;
  const box = d.closest('#scenetext') || d.parentElement;
  const neu = [...d.childNodes].filter(n => n.nodeName !== 'SUMMARY');
  box.innerHTML = ''; neu.forEach(n => box.appendChild(n)); box.scrollTop = 0;
  box.classList.remove('neue-seite'); void box.offsetWidth; box.classList.add('neue-seite');
}, true);

// Der nächste Schritt leuchtet (Entwickler, 24.12.2026: „narrensicher auch ohne Tutorial“). Wie in Slay the Spire: Spielbares leuchtet, ist nichts mehr spielbar, leuchtet „Zug beenden“.
// Nur in den ersten drei Kämpfen und nur am Anfang der Geschichte, danach stört es.
function naechsterSchritt() {
  const s = stage(); if (!s) return;
  const an = G && einfach() && !G.volk && ((G.log && G.log.fights) || 0) < 4 && !document.getElementById('coach') && !s.querySelector('.overlay');
  const ziel = new Set();
  if (an && typeof C !== 'undefined' && C && !C.over) { if (!AUTO && !C.lern && !C.pending) { const k = [...s.querySelectorAll('.hand .cardslot')].filter((e, i) => C.hand[i] && canPlay(i)); if (k.length) k.forEach(e => ziel.add(e)); else { const z = s.querySelector('.endturn'); if (z) ziel.add(z); } } }
  else if (an) { const start = s.querySelector('.pin.start:not(.done)'); const e = start || [...s.querySelectorAll('.choices .btn.red, .choices .weiter')].find(x => !x.disabled && x.offsetParent && !x.classList.contains('wegwahl')); if (e) ziel.add(e); }
  s.querySelectorAll('.naechst').forEach(e => { if (!ziel.has(e)) e.classList.remove('naechst'); }); ziel.forEach(e => e.classList.add('naechst'));
}
setInterval(() => { try { naechsterSchritt(); } catch (e) {} }, 500);

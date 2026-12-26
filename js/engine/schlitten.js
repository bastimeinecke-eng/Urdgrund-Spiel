// Anzeige der Karawane (S-35): Leiste oben, Wahl eines Schlittens, große Einblendung. Regeln stehen in zustand.js (SCHLITTEN, friert, tautAuf).
const SCHLITTEN_ZEICHEN = '<svg class="lz" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 19.500h17c2 0 3-1.200 3-3M6 19.500v-4M15.500 19.500v-4M3 15.500h15.500V9.500c-3.500-3-12-3-15.500 0z"/></svg>';
// „Der Kinderschlitten friert durch“: immer mit Artikel, sonst stimmt die Grammatik nicht
const schlittenSatz = id => `${SCHLITTEN[id].art[0].toUpperCase() + SCHLITTEN[id].art.slice(1)} ${['taut auf', 'friert durch', 'ist verloren', 'fährt nicht mehr mit'][karawane()[id]]}`;
const ZUSTAND_TEXT = ['', 'durchgefroren · hilft nicht', 'verloren', 'fort'];
// Kleine Punkte: Gold = warm, blau = durchgefroren, leer = verloren
function schlittenLeiste() {
  const K = karawane(), ids = Object.keys(K).filter(id => K[id] < 3);
  return `<button class="stat schl" onclick="openKarawane()" aria-label="Schlitten, ${schlittenListe(0).length} von ${ids.length} warm">${SCHLITTEN_ZEICHEN}<span class="schl-punkte">${ids.map(id => `<i class="z${K[id]}"></i>`).join('')}</span></button>`;
}
function schlittenKachel(id, attr, unter) {
  const S = SCHLITTEN[id], z = karawane()[id];
  return `<button class="schlk z${z}" ${attr || ''}><img src="assets/portraits/${S.bild}.jpg" alt=""><b>${S.name}</b><i>${S.wer}</i><span>${mitZeichen(unter || ZUSTAND_TEXT[z] || S.nutzen)}</span></button>`;
}
function openKarawane() {
  if (!schlittenAn()) return;
  overlay('ov-karawane', 'Deine Schlitten', `<p>Jeder warme Schlitten hilft dir. Friert er durch, hilft er nicht mehr. Friert er noch einmal, ist er verloren, und eine Ballastkarte kommt in dein Deck. An jeder Rast könnt ihr einen für ${mitZeichen(vorrat(tauPreis()))} auftauen.</p>
    <div class="schl-reihe">${Object.keys(karawane()).map(id => schlittenKachel(id, 'disabled')).join('')}</div>`, []);
}
// Einen Schlitten wählen. was: 'friert', 'taut' oder 'weg' (ganz verloren). Nicht wegtippbar.
function waehleSchlitten(titel, was, fn) {
  const L = schlittenListe().filter(id => was === 'taut' ? G.kar[id] === 1 : kannFrieren(id));
  if (!L.length) return fn(null);
  window._schl = id => { closeOverlay('ov-schlitten'); fn(id); };
  overlay('ov-schlitten', titel, `<div class="schl-reihe">${L.map(id => schlittenKachel(id, `onclick="window._schl('${id}')"`, was === 'taut' ? 'taut auf' : was === 'weg' ? 'geht verloren, dazu Ballast' : G.kar[id] === 1 ? 'geht verloren, dazu Ballast' : `verliert: ${SCHLITTEN[id].nutzen}`)).join('')}</div>`, [], true);
}
const tauBare = () => schlittenListe(1);
// Ein durchgefrorener Schlitten taut kostenlos auf, bei mehreren wählt der Spieler
function tauenLassen(fn) { const L = tauBare(); if (L.length < 2) { tautAuf(L[0]); return fn(); } waehleSchlitten('Welcher Schlitten taut auf?', 'taut', id => { tautAuf(id); fn(); }); }

// ---------- Folge einer Entscheidung, kurz und groß (Test Bruder, 24.12.2026: „kein Feedback zum Ergebnis seiner Entscheidung“) ----------
function folgeKasten() {
  let d = document.getElementById('folge');
  if (d && !d.classList.contains('weg')) { clearTimeout(d._t); } else { if (d) d.remove(); d = document.createElement('div'); d.id = 'folge'; d.innerHTML = '<small></small><div class="folge-w"></div>'; stage().appendChild(d); }
  d._t = setTimeout(() => { d.classList.add('weg'); setTimeout(() => d.remove(), 600); }, G.scene === 'weg' ? 2000 : 2900);   // auf der Karte kürzer, sie verdeckt sonst den Weg
  return d;
}
// Wartet, bis kein Fenster mehr offen ist; im Kampf erscheint nichts
function folgeZeigen(tun, n) { if (document.querySelector('.cine.regie')) return;   // in einer Sequenz steht die Folge am Ende, nicht vorher
 
  if (!G || (typeof C !== 'undefined' && C && !C.over) || (n || 0) > 240) return;
  if (document.querySelector('#stage .overlay, #coach')) return setTimeout(() => folgeZeigen(tun, (n || 0) + 1), 250);
  tun(folgeKasten());
}
function zeigSchlitten(id, z) {
  if (typeof document === 'undefined' || !document.getElementById('stage')) return;
  const S = SCHLITTEN[id];
  setTimeout(() => folgeZeigen(d => { d.querySelector('.folge-w').insertAdjacentHTML('afterbegin', `<span class="folge-s z${z}"><img src="assets/portraits/${S.bild}.jpg" alt=""><span><small class="folge-wer">Schlitten von ${S.wer}</small><b>${schlittenSatz(id)}</b><i>${mitZeichen(['', 'Ruht: ', 'Fort: ', 'Fort: '][z] + S.nutzen)}</i></span></span>`); }), 80);
}
function folgeStand() { return { v: G.supplies, m: G.survivors, lp: G.hp, max: G.maxHp, deck: G.deck.map(c => c.id), rel: (G.relics || []).slice(), g: (G.companions || []).slice() }; }
// Verglichen wird der Stand vorher und nachher, darum stimmt die Anzeige immer, auch bei Zufall
function zeigFolge(a, ch) {
  if (!G || G.verloren || (typeof C !== 'undefined' && C && !C.over)) return;
  const T = [], z = (n, w) => { if (n) T.push(`<span class="${n > 0 ? 'plus' : 'minus'}">${n > 0 ? '+' : '−'}${Math.abs(n)} ${w}</span>`); };
  if (G.caravanActive) z(G.supplies - a.v, zeichen('vorrat'));
  if (G.caravanActive && G.flags.akt2) z(G.survivors - a.m, zeichen('mensch'));   // in Akt I sprechen die Schlitten
  z(G.maxHp - a.max, 'max. ' + zeichen('lp')); if (G.maxHp === a.max) z(G.hp - a.lp, zeichen('lp'));
  (G.companions || []).filter(k => !a.g.includes(k)).forEach(k => T.push(`<span class="plus">${COMPANIONS[k] ? COMPANIONS[k].name : k} geht mit euch</span>`));
  if (!T.length) return;
  folgeZeigen(d => { if (!/gesicht/.test(ch.cls || '')) d.querySelector('small').textContent = String(ch.text).replace(/<[^>]+>/g, '').slice(0, 60); d.querySelector('.folge-w').insertAdjacentHTML('beforeend', T.join('')); });
}
// Die Totenliste kommt kurz nach dem Aktende von selbst, aber nie über ein offenes Fenster: Sie wartet, bis es zu ist.
function totenlisteBald(szene, marke, zeig) {
  setTimeout(function da() { if (!G || G.scene !== szene || G.flags[marke]) return; if (document.querySelector('.overlay, #karte-gross')) return setTimeout(da, 600); zeig(); }, 700);
}

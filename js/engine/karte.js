// Die Karte 1.2 (23.12.2026): ein Baustein, drei Stufen. Regeln und Farben: css/karte.css, Plan: docs/design/ux_regeln.md („Karten“).
// Klein  = Überblick (Name, Bild, Zahl): Hand, Deck, Stapel, Händler, Auswählen, Chronik.
// Mittel = Entscheiden (dazu Typ und Kartentext): im Kampf angetippt, Belohnung.
// Groß   = Verstehen und genießen (dazu Erklärung und Geschichte): gedrückt halten, im Deck antippen, einmal je neuer Karte.
const KARTE_RAHMEN = { uncommon: 'stahl', rare: 'brising', ballast: 'ballast' };   // alles andere: Holz
const KARTE_SELTEN = { basis: 'Starterkarte', common: 'Gewöhnlich', uncommon: 'Ungewöhnlich', rare: 'Selten', story: 'Besondere Karte', ballast: 'Ballast' };
const karteRahmen = c => KARTE_RAHMEN[c.rarity] || 'holz';
const ohneMarken = t => String(t || '').replace(/<[^>]*>/g, '');

// size: 'lg' = Mittel, alles andere = Klein. opts: off (nicht spielbar), prev (Vorschau-Zahl), kampf (echte Kosten, Kurzname)
// „Passt zu“ verrät keine Idee, die Kari noch nicht gelernt hat (Entwickler, 23.12.2026)
// „Passt zu“ nennt nur Karten, die man jetzt auch bekommen kann (Neuling-Test 24.12.2026)
function passtJetzt(t) {
  if (!t || !einfach() || typeof KARI39 === 'undefined' || G.volk) return t;
  const spaeter = Object.keys(KARI39).filter(id => !/^v /.test(KARI39[id].g || '') && (/z/.test(KARI39[id].m || '') || (/2/.test(KARI39[id].m || '') && !G.flags.akt2))).map(id => CARDS[id] && (EK_FERTIG[id] || CARDS[id]).name).filter(Boolean);
  if (!spaeter.some(n => t.includes(n))) return t;
  const namen = Object.keys(KARI39).map(id => (EK_FERTIG[id] || CARDS[id] || {}).name).filter(Boolean).sort((a, b) => b.length - a.length); let x = t;
  namen.forEach((n, k) => { x = x.split(n).join(`#${k}#`); });   // Namen mit Komma nicht zerteilen
  const da = x.replace(/\.$/, '').split(/, | und /).map(y => y.trim()).filter(Boolean).map(y => y.replace(/#(\d+)#/g, (_, k) => namen[k])).filter(y => !spaeter.includes(y));
  return da.length ? (da.length > 1 ? da.slice(0, -1).join(', ') + ' und ' : '') + da[da.length - 1].replace(/\.$/, '') + '.' : '';
}
const zuFrueh = x => (/Hitze|Glut|Funke|glüh/i.test(x) && !kann('hitze')) || (/fest|Stein|Fels|Basalt/i.test(x) && !kann('stein')) || (/Saga/.test(x) && !kann('saga'));
function cardHTML(inst, size, opts) {
  const o = opts || {}, mittel = size === 'lg', c = zeigKarte(cardDef(inst));
  const k = c.cost === null ? null : o.kampf ? cardCost(c) : c.cost;
  const name = (!mittel && o.kampf && c.kurz) || c.name, L = name.length + (c.isUp ? 1 : 0), z = kurzwert(c, o.kampf), x = c.text(c), xl = ohneMarken(x).length;
  return `<div class="uk ${mittel ? 'um' : ''} s-${karteRahmen(c)} f-${c.faction} t-${c.type} ${k === null ? 'ohne' : ''} ${o.off ? 'off' : ''} ${c.rune ? 'rune' : ''}" data-id="${inst.id}" data-up="${inst.up ? 1 : ''}" data-rune="${inst.rune ? 1 : ''}" data-mensch="${inst.mensch || ''}">
    ${k === null ? '' : `<div class="uk-k ${k < c.cost ? 'frei' : k > c.cost ? 'teuer' : ''}"><b>${k}</b></div>`}
    <div class="uk-t ${L > 17 ? 'mini' : L > 14 ? 'sehr' : L > 9 ? 'lang' : ''}"><b>${name}${c.isUp ? '<span class="plus">+</span>' : ''}</b></div>
    <div class="uk-b">${cardArt(c, mittel)}</div>
    ${mittel ? `<div class="um-y">${typName(c.type)}</div><div class="um-x ${xl > 112 ? 'sehrviel' : xl > 75 ? 'viel' : ''}"><div>${kwMark(x)}</div></div>`
      : `<div class="uk-z ${ohneMarken(z).length > (z.includes('k-preis') ? 7 : 9) ? 'eng' : ''}"><div>${z}</div></div>`}
    <div class="uk-r"></div>${o.prev ? `<div class="uk-p">${o.prev}</div>` : ''}</div>`;
}

// ---------- Hand ----------
// Breite, Fächer und Abstand: Links bleiben Stapel und Energie frei, rechts „Zug beenden“. Ab 7 Karten enger und kleiner.
function handMasse(n, breite, hoehe) {
  const voll = n > 6, f = hoehe / 390, W = Math.max(60, Math.min(150, (voll ? 70 : 78) * f)), rand = breite < 720 ? 116 : Math.max(108, voll ? 146 : 132) * Math.min(1.35, Math.max(.94, f));   // am kleinen Handy ist „Zug beenden“ schmaler (A-82)
  const schritt = Math.min(W * 1.12 - 3, (breite - 2 * rand - W) / Math.max(1, n - 1));
  return { voll, W, sicht: voll ? Math.min(W - 7, schritt - 7) : W, abstand: (schritt - W) / 2, dreh: voll ? 2 : 3, tief: (voll ? breite < 720 ? .3 : .7 : 1.4) * f };
}
// Die mittlere Karte sucht sich den Platz, an dem sie am wenigsten verdeckt: zuerst die Gegner, dann Karis Leben und Hitze.
function mittelAusrichten() {
  const slot = document.querySelector('#hand .cardslot.sel'), mk = slot && slot.querySelector('.mk'); if (!mk) return;
  const B = stage().getBoundingClientRect(), s = slot.getBoundingClientRect(), w = mk.offsetWidth, h = mk.offsetHeight, oben = B.bottom - 8 - h;
  const zonen = [...document.querySelectorAll('#stage .actor.enemy:not(.dead)')].map(e => [e, 3]).concat([...document.querySelectorAll('#stage .hpbox[data-enemy]')].map(e => [e, 6]), [...document.querySelectorAll('#stage .hero-hp')].map(e => [e, 4]), [...document.querySelectorAll('#stage .endturn')].map(e => [e, 50]))
    .map(([e, g]) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, o: r.top, u: r.bottom, g }; });
  const wunsch = s.left + s.width / 2 - w / 2, min = B.left + 112, max = B.right - w - 20; let best = null;
  for (let x = min; x <= max; x += 6) {
    let k = Math.abs(x - wunsch) * .05;
    for (const z of zonen) { const dx = Math.min(x + w, z.r) - Math.max(x, z.l), dy = Math.min(B.bottom, z.u) - Math.max(oben, z.o); if (dx > 0 && dy > 0) k += z.g * dx * Math.min(dy, 40) / 40; }
    if (!best || k < best.k) best = { k, x };
  }
  mk.style.left = (best ? best.x : wunsch) - s.left + 'px'; mk.style.bottom = s.bottom - B.bottom + 8 + 'px';
}

// ---------- Groß ----------
// opts: neu (Überschrift „Neue Karte“), ok (Handlung), okText, zurueck (Handlung beim Schließen), kampf (Kampfbild bleibt dahinter)
function karteGross(inst, opts) {
  const o = opts || {}, c = cardDef(inst), g = typeof GT_TEXTE !== 'undefined' && GT_TEXTE[inst.id], w = v => typeof v === 'function' ? v(c) : v, x = c.text(c), xl = ohneMarken(x).length;
  const kosten = c.cost === null ? 'nicht spielbar' : `kostet ${c.cost} Energie`;
  const zeilen = g && !einfach() ? g.z.map(b => [w(b[0]), w(b[1])]) : cardKeywords(c).slice(0, 3).map(k => { const t = begriff(k), i = t.indexOf(':'); return i > 0 ? [t.slice(0, i), t.slice(i + 1).trim()] : [k, t]; });
  const eg = einfach() && typeof EG_GROSS !== 'undefined' && EG_GROSS[inst.id];
  if (eg) { const p = passtJetzt(eg.passt); if (p && !zuFrueh(p)) zeilen.unshift(['Passt zu', w(p)]); zeilen.unshift(['Wann', w(eg.wann)]); }
  if (einfach() && o.kampf) { const j = geradeJetzt(c); if (j) zeilen.unshift(['Gerade jetzt', j]); }
  if (o.zeile) zeilen.unshift(o.zeile);
  if (eg) zeilen.splice(o.kampf ? 4 : 5);
  const story = g ? w(g.st) : c.herkunft || (c.zitat ? `„${c.zitat.text}“ – ${c.zitat.wer}` : c.fl || '');
  let besser = ''; if (CARDS[inst.id].up && !inst.up) { const b = cardDef(Object.assign({}, inst, { up: true })), t = ohneMarken(b.text(b)); besser = t !== ohneMarken(x) ? t : b.cost !== c.cost ? `kostet ${b.cost} Energie` : t; }
  karteGrossZu(true);
  const e = document.createElement('div'); e.id = 'karte-gross';
  e.className = `gv t-${c.type} s-${karteRahmen(c)} ${o.kampf || !g ? 'kampf' : ''}`;
  e.innerHTML = `${g && !o.kampf ? `<div class="gv-bg" style="background-image:url(assets/szenen/${g.bg}.jpg)"></div>` : ''}<div class="gv-dunkel"></div>
    <div class="gv-karte">${cardHTML(inst, 'lg')}</div>
    <div class="gv-text">${o.neu ? `<div class="gv-neu">Neue Karte${(G.schlitten || []).includes(inst) ? ' · liegt im Gepäck' : ''}</div>` : ''}<h1>${c.name}${c.isUp ? '+' : ''}</h1>
      <div class="gv-sub"><span class="gv-typ">${typName(c.type)}</span>${KARTE_SELTEN[c.rarity] || ''}${c.rarity === 'ballast' && c.cost === null ? '' : ' · '}${c.rarity === 'ballast' && c.cost === null ? ' · nicht spielbar' : kosten}</div>
      <div class="gv-lauf"><p class="gv-tut">${eg ? w(eg.tut) : g && !einfach() ? w(g.tut) : kwMark(x)}</p>${zeilen.map(b => `<div class="gv-z${b[0] === 'Gerade jetzt' ? ' jetzt' : ''}"><b>${b[0]}</b><span>${b[1]}</span></div>`).join('')}${story ? `<div class="gv-story">${story}</div>` : ''}</div>
      <div class="gv-fuss"><span class="gv-besser">${besser ? `<b>Verbessert:</b> ${besser}` : ''}</span>${o.ok ? `<button class="btn zurueck">Zurück</button><button class="btn red ok">${o.okText || 'Ins Deck'}</button>` : '<button class="btn zurueck">Schließen</button>'}</div></div>`;
  e.onclick = ev => { if (ev.target.closest('.ok')) { karteGrossZu(true); o.ok(); } else if (ev.target.closest('.zurueck') || !o.ok) karteGrossZu(); };
  karteGrossZu.danach = o.zurueck || null;
  stage().appendChild(e);
  const lauf = e.querySelector('.gv-lauf'); for (let f = .95; f > .78 && lauf.scrollHeight > lauf.clientHeight + 1; f -= .05) lauf.style.fontSize = f + 'em';   // lange Texte etwas kleiner statt zum Rollen
  const m = metaLoad(); m.gross = m.gross || {}; if (!m.gross[inst.id]) { m.gross[inst.id] = 1; metaSave(); }
}
function karteGrossZu(still) { const e = document.getElementById('karte-gross'); if (e) e.remove(); const f = karteGrossZu.danach; karteGrossZu.danach = null; if (e && f && !still) f(); }
// Schon einmal groß gesehen? Karten ohne eigene Texte zeigen sich nie von selbst.
const karteNeu = id => typeof GT_TEXTE !== 'undefined' && !!GT_TEXTE[id] && !(metaLoad().gross || {})[id];
// Karten aus Szenen (kein Belohnungsbild): einmal groß zeigen, sobald die nächste Szene steht und kein Fenster offen ist.
const KARTEN_WARTEN = [];
function neueKarteZeigen() {
  if (!KARTEN_WARTEN.length || C || document.getElementById('karte-gross') || document.querySelector('#stage .overlay, #stage .reward-screen, #stage .cine')) return;
  const inst = KARTEN_WARTEN.shift(); if (karteNeu(inst.id)) karteGross(inst, { neu: true, zurueck: neueKarteZeigen }); else neueKarteZeigen();
}

// ---------- Gedrückt halten zeigt überall die große Karte ----------
const HALTEN_MS = 420;
let HALT = null, HALT_KLICK = 0;
document.addEventListener('pointerdown', ev => {
  const k = ev.target.closest && ev.target.closest('.uk[data-id]'); if (!k || k.closest('#hand, #karte-gross, .unseen')) return;
  clearTimeout(HALT && HALT.t);
  HALT = { x: ev.clientX, y: ev.clientY, t: setTimeout(() => { HALT = null; HALT_KLICK = Date.now(); karteGross({ id: k.dataset.id, up: !!k.dataset.up, rune: !!k.dataset.rune, mensch: k.dataset.mensch || undefined }); }, HALTEN_MS) };
}, true);
const haltAus = ev => { if (HALT && (ev.type !== 'pointermove' || Math.hypot(ev.clientX - HALT.x, ev.clientY - HALT.y) > 10)) { clearTimeout(HALT.t); HALT = null; } if (HALT_KLICK && ev.type !== 'pointermove') HALT_KLICK = Date.now(); };
['pointerup', 'pointercancel', 'pointermove'].forEach(t => document.addEventListener(t, haltAus, true));
// Der Klick beim Loslassen darf weder die Karte darunter wählen noch die große Karte gleich wieder schließen
document.addEventListener('click', ev => { if (HALT_KLICK && Date.now() - HALT_KLICK < 350) { ev.stopPropagation(); ev.preventDefault(); } HALT_KLICK = 0; }, true);
document.addEventListener('contextmenu', ev => { if (ev.target.closest && ev.target.closest('.uk')) ev.preventDefault(); });

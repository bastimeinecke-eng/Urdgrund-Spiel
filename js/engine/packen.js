// Kartenaufbau (Entwickler, 23.12.2026, S-38): Das Deck hat feste Plätze, der Rest fährt auf dem Schlitten mit.
// 1. Jede Kartenwahl: Der Held des eigenen Builds gibt eine Empfehlung, auch mal „keine davon“.
// 2. Ist das Deck voll, geht danach eine Karte auf den Schlitten.
// 3. Am Ende des Aktes wird einmal ganz neu gepackt, beim Händler gegen Vorräte, bei der Rast statt zu heilen.
// Gilt nur für die Geschichte, der Winterlauf behält seine Regeln.
// 10 am Anfang, dann bis 16 (S-44, Entwickler, 24.12.2026): Bis 16 hält der Build, zwischen 16 und 20 kippt es, weil man immer 5 Karten zieht. Gemessen: tests/s39/hebel.js
const DECK_PLATZ = { 1: 16, 2: 16, 3: 16, 4: 16 };
const BUILD_HELD = { trotz: { id: 'astrid', name: 'Astrid', build: 'Zorn' }, stein: { id: 'bror', name: 'Bror', build: 'Brors Karten' }, hitze: { id: 'halfdan', name: 'Jon', build: 'Glut' } };
const aktJetzt = () => G.flags.akt3 || String(G.scene || '').startsWith('a3') ? 3 : G.flags.akt2 || (G.station || 0) >= 5 ? 2 : 1;
const deckPlatz = () => G.figur === 'ylva' && G.volk ? 999 : einfach() ? DECK_PLATZ[aktJetzt()] : 999;
const zaehlt = c => CARDS[c.id] && CARDS[c.id].type !== 'Ballast';   // Ballast nimmt keinen Platz weg und lässt sich nicht wegpacken
const deckAnzahl = d => (d || G.deck).filter(zaehlt).length;
const istPerson = id => /^gef_/.test(id);
const istEinfach = id => id === 'speerhieb' || id === 'schildwall';
function buildVon(id) {
  if (KARI39[id]) return KARI39[id].g;
  const c = CARDS[id] || {}; if (istPerson(id) || istEinfach(id)) return '';
  return c.type === 'Kraft' ? 'saga' : c.faction === 'funke' ? 'hitze' : c.faction === 'jotunn' ? 'stein' : '';
}
// Welcher Build ist es wirklich? Gezählt wird, was im Deck steckt, der gewählte Schwerpunkt zählt zwei Karten mehr.
function meinBuild() {
  const n = { trotz: 0, hitze: 0 }; G.deck.forEach(c => { const b = buildVon(c.id); if (b in n) n[b]++; }); if (G.fokus in n) n[G.fokus] += 2;
  const b = Object.keys(n).filter(kann).sort((x, y) => n[y] - n[x])[0]; return b && n[b] ? b : '';
}
const heldFuer = b => { const h = BUILD_HELD[b] || BUILD_HELD.trotz; return h.id === 'bror' && !G.companions.includes('bror') ? BUILD_HELD.trotz : h; };
const schutz = id => { const c = CARDS[id]; return c.type === 'Block' || !!(c.block || c.stone); };
function kartenGewicht(c, b, da) {   // wie gern hätte man diese Karte, wenn man Build b spielt und da = Karten schon im Deck
  if (istPerson(c.id)) return 99;
  const k = buildVon(c.id), d = CARDS[c.id], r = { uncommon: 1, rare: 2 }[stufe(c.id)] || 0, gleiche = da.filter(x => x.id === c.id).length;
  return (istEinfach(c.id) ? 1 : k && k === b ? 10 : k === 'saga' ? 6 : k === 'stein' ? 5.5 : !k ? 5 : 2) + r + (c.up ? 3 : 0) - Math.max(0, gleiche - 1) * 3;
}
function schwaechste(b, ausser) {   // Vorschlag zum Weglegen: einfache zuerst, Angriff und Schutz bleiben im Gleichgewicht
  const L = G.deck.map((c, i) => ({ c, i })).filter(x => zaehlt(x.c) && !istPerson(x.c.id) && x.c !== ausser), s = G.deck.filter(c => zaehlt(c) && schutz(c.id)).length, a = deckAnzahl() - s;
  const g = x => kartenGewicht(x.c, b, G.deck.filter(y => y !== x.c)) + ((schutz(x.c.id) ? s <= a - 3 : a <= s) ? 4 : 0);
  return L.sort((x, y) => g(x) - g(y))[0] || null;
}
// ---------- 1. Rat bei der Kartenwahl: Jeder Held spricht nur für seine Karten. Ist für ihn nichts dabei, sagt er nichts (Entwickler, 23.12.2026) ----------
// [Story] Arbeitstexte, die endgültigen kommen mit E-47
const RAT_SATZ = { trotz: ['Die ist stur. Wie du.', 'Damit stehst du wieder auf.', 'Nimm die. Zahl es ihnen heim.'], stein: ['Die bleibt liegen.', 'Die mag ich.', 'Schwer. Gut.'], hitze: ['Die wärmt, Junge.', 'Vorsicht, heiß.', 'Die passt zu dir.'] };
// Empfehlungen gibt es nur auf Erzählung, und nur für die beste der drei Karten (Entwickler, 24.12.2026)
function besteKarte(ids) { if (!isStory()) return null; const b = meinBuild(); return ids.filter(kartenRat).sort((x, y) => kartenGewicht({ id: y }, b, G.deck) - kartenGewicht({ id: x }, b, G.deck))[0] || null; }
function kartenRat(id) {   // liefert den Helden und seinen Satz oder nichts
  const b = buildVon(id), h = BUILD_HELD[b]; if (!h || !kann(b) || (b === 'stein' && !G.companions.includes('bror'))) return null;
  if (G.deck.filter(c => c.id === id).length >= 2) return null;   // davon gibt es schon genug
  return { h, text: RAT_SATZ[b][([...id].reduce((a, x) => a + x.charCodeAt(0), 0) + (G.siege || 0)) % 3] };
}
const gesicht = id => `<em class="pin-gesicht"><img src="assets/portraits/${id}.jpg" alt=""></em>`;
const ratHTML = (h, text) => `<div class="rat-zeile">${gesicht(h.id)}<p><b>${h.name} rät</b>„${text}“</p></div>`;
const ratChip = r => r ? `<span class="rat-chip">${gesicht(r.h.id)}<q><b>${r.h.name}</b>„${r.text}“</q></span>` : '';
const BUILD_NAME = { trotz: 'ZORN', stein: 'VON BROR', hitze: 'GLUT', saga: 'SAGA' };

// ---------- 2. Deck voll: eine Karte geht auf den Schlitten ----------
function aufSchlitten(i) { const c = G.deck.splice(i, 1)[0]; (G.schlitten = G.schlitten || []).push(c); return c; }
function stapel(L) { const G1 = {}; L.forEach((c, i) => { const k = [c.id, c.up ? 1 : 0, c.rune ? 1 : 0].join('|'); (G1[k] = G1[k] || { c, i, n: 0 }).n++; }); return Object.values(G1); }
function tauschWahl(neu, done, alt) {   // alt: nur aufräumen, dann gibt es keine „neue Karte“ zum Ablehnen
  if (!einfach() || deckAnzahl() <= deckPlatz()) return done();
  const b = meinBuild(), h = heldFuer(b), rat = isStory() ? schwaechste(b, neu) : null, n = rat ? G.deck.filter(c => c.id === rat.c.id).length - 1 : 0;
  const weg = i => { const c = aufSchlitten(i); saveGame(); closeOverlay('ov-tausch'); toast(`${cardDef({ id: c.id }).name} liegt im Gepäck.`); done(); };
  window._ts = weg;
  const L = stapel(G.deck).filter(g => zaehlt(g.c) && !istPerson(g.c.id)).sort((x, y) => kartenGewicht(x.c, b, G.deck) - kartenGewicht(y.c, b, G.deck));
  overlay('ov-tausch', `Dein Deck ist voll: ${deckPlatz()} Karten`, `${rat ? ratHTML(h, `Leg ${/^(Eine|Ein|Die|Der|Das) /.test(cardDef({ id: rat.c.id }).name) ? '' : 'dafür '}<b>${cardDef({ id: rat.c.id }).name}</b> ins Gepäck.${n > 0 ? ` Davon hast du noch ${n}.` : ''}`) : `<p>${G.deck.includes(neu) && zaehlt(neu) && (!alt || istPerson(neu.id)) ? `Neu dabei: <b>${cardDef(neu).name}</b>. ` : ''}Welche Karte legst du dafür ins Gepäck? Sie ist nicht weg: An jeder Rast kannst du neu packen.</p>`}
    <div class="cardgrid pickgrid">${L.map(g => `<button class="pick${rat && g.c.id === rat.c.id && !!g.c.up === !!rat.c.up ? ' rat' : ''}" onclick="window._ts(${g.i})">${cardHTML(g.c, 'sm')}${g.n > 1 ? `<span class="stackn">×${g.n}</span>` : ''}${g.c === neu ? '<span class="updiff">neu</span>' : ''}</button>`).join('')}</div>`,
    (!alt && G.deck.includes(neu) && !istPerson(neu.id) && neu.id !== 'schlupfloch' ? [{ text: 'Neue Karte doch nicht nehmen', action: () => { const k = G.deck.indexOf(neu); if (k >= 0) G.deck.splice(k, 1); saveGame(); closeOverlay('ov-tausch'); done(); } }] : []).concat(rat ? [{ text: `${h.name}s Rat folgen`, red: true, action: () => weg(G.deck.indexOf(rat.c)) }] : []), true);
}
// Karten, die man nicht gewählt hat: Personen und Lokis Pakt gehören ins Deck, Geschenke fahren auf dem Schlitten mit (S-36)
function einsortieren(inst, why) {
  if (!einfach() || why.wahl || why.still || !zaehlt(inst)) return;
  if (!istPerson(inst.id) && inst.id !== 'schlupfloch') { aufSchlitten(G.deck.indexOf(inst)); if (typeof toast === 'function' && typeof stage === 'function' && stage() && inst.id !== 'grauhuf') setTimeout(() => toast(`Dein Deck ist gepackt: ${cardDef({ id: inst.id }).name} liegt im Gepäck. Tauschen kannst du an jeder Rast.`), 900); return; }
  if (typeof stage === 'function' && stage()) return;   // Der Spieler wählt selbst, was dafür ins Gepäck geht: deckZuVoll fragt, sobald die Szene steht (Testrunde 1.3)
  if (deckAnzahl() > deckPlatz()) { const r = schwaechste(meinBuild(), inst); if (r) { aufSchlitten(r.i); } }
}

// ---------- 3. Neu packen ----------
// Ein Gefährte packt: Personen, dann die Karten seines Builds, dann was fehlt. gabe: Am Aktende bringt er fehlende Karten mit, damit jeder Build für den nächsten Akt reicht.
const PACK_KERN = 8;
function packVorschlag(b, platz, gabe) {
  const alle = G.deck.concat(G.schlitten || []).filter(zaehlt), deck = [], rest = alle.slice(), neu = [];
  const nimm = c => { deck.push(c); const i = rest.indexOf(c); if (i >= 0) rest.splice(i, 1); };
  alle.filter(c => istPerson(c.id)).forEach(nimm);
  const kern = () => deck.filter(c => buildVon(c.id) === b).length, beste = f => rest.filter(f).sort((x, y) => kartenGewicht(y, b, deck) - kartenGewicht(x, b, deck))[0];
  while (kern() < PACK_KERN + 2 && deck.length < platz) { const c = beste(x => buildVon(x.id) === b && deck.filter(y => y.id === x.id).length < 3); if (!c) break; nimm(c); }
  if (gabe) for (const id of LERNWEG[Object.keys(LERNWEG).find(i => LERNWEG[i].k === b)].karten.concat(k39(b))) {
    if (kern() >= PACK_KERN || deck.length >= platz) break; if (deck.some(c => c.id === id) || !CARDS[id] || (CARDS[id].rarity === 'rare' && !kann('saga'))) continue; const c = { id, up: false }; neu.push(c); deck.push(c); }
  while (deck.length < platz) {
    const s = deck.filter(c => schutz(c.id)).length, a = deck.length - s, will = s < platz * .42 ? true : a < platz * .42 ? false : null;
    const c = beste(x => !istEinfach(x.id) && (will === null || schutz(x.id) === will) && ['saga', '', 'stein', b].includes(buildVon(x.id)) && (CARDS[x.id].rarity !== 'ballast'));
    if (c && kartenGewicht(c, b, deck) >= 5) { nimm(c); continue; }
    const id = (will === null ? s <= a : will) ? 'schildwall' : 'speerhieb', e = rest.filter(x => x.id === id).sort((x, y) => (y.up ? 1 : 0) - (x.up ? 1 : 0))[0]; if (e) nimm(e); else deck.push({ id, up: false });
  }
  return { deck, rest, neu };
}
function packen(o) {
  o = o || {}; const platz = o.platz || deckPlatz(), ballast = G.deck.filter(c => !zaehlt(c));
  let P = { deck: G.deck.filter(zaehlt), rest: (G.schlitten || []).slice(), neu: [] }, wer = '';
  const helden = BUILDS39.filter(kann);   // gepackt wird nach Karis Build, Brors Karten kommen dazu
  const ordne = (L, b) => stapel(L).sort((x, y) => (istPerson(y.c.id) - istPerson(x.c.id)) || (kartenGewicht(y.c, b, []) - kartenGewicht(x.c, b, [])));
  window._pk = (wo, id, up) => { const von = wo ? P.deck : P.rest, nach = wo ? P.rest : P.deck, i = von.findIndex(c => c.id === id && !!c.up === !!up); if (i < 0) return; if (wo && istPerson(id)) return toast('Gefährten bleiben an deiner Seite.'); if (!wo && P.deck.length >= platz) return toast(`Voll: ${platz} Karten. Nimm erst eine heraus.`); nach.push(von.splice(i, 1)[0]); wer = 'selbst'; zeig(); };
  window._ph = b => { P = packVorschlag(b, platz, o.gabe); wer = b; zeig(); };
  const karte = (g, wo) => `<button class="pick${P.neu.includes(g.c) ? ' rat' : ''}" onclick="window._pk(${wo},'${g.c.id}',${g.c.up ? 1 : 0})">${cardHTML(g.c, 'sm')}${g.n > 1 ? `<span class="stackn">×${g.n}</span>` : ''}</button>`;
  const zeig = () => {
    const b = BUILD_HELD[wer] ? wer : meinBuild(), alt = document.querySelector('#ov-pack .ov-body'), y = alt ? alt.scrollTop : 0;
    overlay('ov-pack', o.titel || 'Deck neu packen', `<div class="pack-helden">${helden.map(k => `<button class="btn ph${wer === k ? ' an' : ''}" onclick="window._ph('${k}')">${gesicht(BUILD_HELD[k].id)}<span>${BUILD_HELD[k].name} packt<small>${BUILD_HELD[k].build}</small></span></button>`).join('')}<p>${P.neu.length ? `${BUILD_HELD[wer].name} bringt ${P.neu.length === 1 ? 'eine Karte' : P.neu.length + ' Karten'} mit.` : 'Oder tippe Karten an, um sie zu tauschen.'}</p></div>
      <p class="pack-t">Im Deck · ${P.deck.length} von ${platz}</p><div class="cardgrid pack-deck">${ordne(P.deck, b).map(g => karte(g, 1)).join('')}</div>
      ${P.rest.length ? `<p class="pack-t">Im Gepäck · ${P.rest.length}</p><div class="cardgrid pack-rest">${ordne(P.rest, b).map(g => karte(g, 0)).join('')}</div>` : ''}`,
      (o.zurueck ? [{ text: 'Zurück', action: () => { closeOverlay('ov-pack'); o.zurueck(); } }] : []).concat([{ text: o.preis ? `So ziehen wir los (${o.preis} Vorräte)` : 'So ziehen wir los', red: true, disabled: P.deck.length < 10 || P.deck.length > platz, action: () => {
        G.deck = P.deck.concat(ballast); G.schlitten = P.rest; if (BUILDS39.includes(wer)) G.fokus = wer; if (o.preis) G.supplies = Math.max(0, G.supplies - o.preis);
        saveGame(); closeOverlay('ov-pack'); (o.done || renderScene)(); } }]), true);
    const neu = document.querySelector('#ov-pack .ov-body'); if (neu) neu.scrollTop = y;
  };
  zeig();
}
// Nach Neuladen oder mit altem Spielstand: Ist das Deck zu voll, wird es hier geordnet (renderScene)
function deckZuVoll() {
  if (!G || !einfach() || C || G.lernOffen || document.querySelector('.overlay, .reward-screen, #demo')) return false;
  const zuviel = deckAnzahl() - deckPlatz(); if (zuviel <= 0) return false;
  if (zuviel === 1) tauschWahl(G.deck.filter(zaehlt).pop(), renderScene, true); else packen({ titel: `Zu viele Karten: Nimm ${zuviel} heraus` });
  return true;
}
// Kleiner Sieg ohne Karte (jeder zweite normale Kampf): Zeit für eine Sache
function beuteOhneKarte(done) {
  const f = (k, z, t, x, aus) => `<button class="btn relic-pick lw-feld" ${aus ? 'disabled' : ''} onclick="window._bo(${k})"><i class="medaillon voll">${zeichen(z)}</i><b>${t}</b><span>${x}</span></button>`;
  window._bo = k => { if (k) G.supplies += 2; else G.hp = Math.min(maxHpEff(), G.hp + 3); saveGame(); closeOverlay('ov-beute'); done(); };
  overlay('ov-beute', 'Sieg · Eine Stunde Zeit', `<div class="relic-row lw">${f(1, 'vorrat', '+2 Vorräte', 'Ihr sammelt ein, was liegen blieb.')}${f(0, 'lp', '+3 LP', 'Jon verbindet dich.', G.hp >= maxHpEff())}</div>`, [], true);
}

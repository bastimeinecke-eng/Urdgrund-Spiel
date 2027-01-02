// Deckbau soll zählen (S-76, vom Entwickler freigegeben am 27.12.2026: „Bonus und Begleiter“, Vorschlag des sts-veteran nach 26 Kämpfen von Hand).
// Zwei Stufen: ab 4 Pfeil-Karten im ersten Zug 2 Pfeile, ab 7 dazu jeden Zug 1. Ab 4 Frost-Karten im ersten Zug 2 Frost auf alle, ab 7 dazu jeden Zug 1, und Frost stapelt bis 12.
// Der erste Entwurf (6 und 9 Karten, zwei Pfeile je Zug) gewann 98 zu 54 %. Riot über Teamfight Tactics: Sorten-Decks sollen gut sein, aber nicht besser als eine kluge Mischung, und schon die kleine Stufe muss sich lohnen (docs/design/spass_grundlage.md).
// Begleiter: Grundwert zwei Drittel (halb fühlte sich nutzlos an, sts-veteran), voller Wert +1 ab 7 Karten einer Art. Vorher trugen sie jedes Deck, auch ein planloses. Ohne Bildschirm, Anzeige unten.
const SORTEN = { ab: [4, 7], ab4: [6, 11], begleiter: 7, start: 2, zug: 1, frostMax: 12 };   // [Wert]
// Akt II, Kari (S-79, 28.12.2026): derselbe Gedanke für Zorn und Wunden. Schwellen nach gezählten Decks: 6 Zorn-Karten haben 88 % der geplanten, aber nur 23 % der planlosen Decks (tests/umbau_akt1.js mit ZAEHL=1)
const SORTEN2 = { ab: [6, 9], zorn: [1, 2], stein: [4, 8] };   // [Wert]
const kariSorten = () => !ylvaLauf() && v14() && !!G.flags.akt2 && typeof ZORN_ART !== 'undefined', sortenAb = () => ylvaLauf() ? (akt4Jetzt() ? SORTEN.ab4 : SORTEN.ab) : SORTEN2.ab;
const akt4Jetzt = () => G.day >= 93 || !!(C && C.cfg && typeof AKT4_34 !== 'undefined' && AKT4_34.includes(C.cfg.a34));   // Akt IV: Das Deck ist größer, sonst hat jedes planlose den vollen Bonus (sts-veteran, 29.12.2026)
const sorteVon = id => { if (kariSorten()) { const a = umbauArt(id); return /ZORN/.test(a) ? 'Zorn' : /WUNDEN|LEBEN/.test(a) ? 'Wunden' : undefined; } return ((typeof V39 !== 'undefined' && V39.karten.find(k => k.id === id)) || {}).g; };
const sorten = (dazu = []) => { const L = G.deck.map(c => c.id).concat(dazu), z = g => L.filter(id => sorteVon(id) === g).length; return kariSorten() ? { Zorn: z('Zorn'), Wunden: z('Wunden') } : { Bolzen: z('Bolzen'), Frost: z('Frost') }; };
const sortenStufe = n => { const ab = sortenAb(); return (n >= ab[0]) + (n >= ab[1]); };
const sortenPlan = () => { const s = sorten(); return Math.max(s.Bolzen, s.Frost); };
const BEGLEITER34 = { vy_leif: 'dmg', vy_zehn: 'dmg', vy_astrid: 'block', vy_andvari: 'block', vy_freja: 'dmg', vy_jorunn: 'dmg', vy_bror: 'dmg', vy_runa: 'block' };
{ const cd = cardDef; cardDef = function (x) { const c = cd(x), f = x && BEGLEITER34[x.id]; if (!f || !c || !ylvaLauf()) return c;
    const voll = sortenPlan() >= SORTEN.begleiter, wert = voll ? c[f] + 1 : Math.ceil(c[f] * 2 / 3), alt = c.text, ganz = c[f] + 1;
    return Object.assign({}, c, { [f]: wert, text: d => alt(d) + (voll ? '' : ` Ab ${SORTEN.begleiter} Karten einer Art: ${ganz}.`) }); }; }
{ const st = startTurn; startTurn = function (f) {
    if (C && !C.over && ylvaLauf() && !C.sorten) { C.sorten = sorten(); if (sortenStufe(C.sorten.Frost) > 1) C.frostMax = SORTEN.frostMax; }
    if (C && !C.over && f && kariSorten() && !C.sorten && !(C.cfg && (C.cfg.glut || C.cfg.isTraining))) C.sorten = sorten();   // nicht im Finale mit dem Glut-Deck
    const r = st(f); if (f && C && !C.over && C.sorten && kariSorten()) { const z = sortenStufe(C.sorten.Zorn), w = sortenStufe(C.sorten.Wunden); if (z) { C.mut += SORTEN2.zorn[z - 1]; clog(`Zorn-Karten: +${SORTEN2.zorn[z - 1]} Zorn.`); } if (w) { gainStone(SORTEN2.stein[w - 1], 0); clog(`Wunden-Karten: ${SORTEN2.stein[w - 1]} fester Block.`); } return r; }
    if (!C || C.over || !C.sorten || !ylvaLauf()) return r;
    const jetzt = g => { const s = sortenStufe(C.sorten[g]); return (f && s ? SORTEN.start : 0) + (s > 1 ? SORTEN.zug : 0); };
    for (let i = jetzt('Bolzen'); i > 0 && C.hand.length < HAND_MAX; i--) C.hand.push({ id: 'vy_b', up: false });
    const k = jetzt('Frost'); if (k) livingEnemies().forEach(e => applyEnemyStatus(e, 'frost', k)); return r; }; }
// ---------- Anzeige: der Zähler steht überall, wo man Karten wählt, und im Kampf ----------
const SORTEN_TEXT = { Bolzen: ['Pfeil-Karten', n => n > 1 ? `jeden Zug ${SORTEN.zug} Pfeil` : `${SORTEN.start} Pfeile zu Kampfbeginn`], Frost: ['Frost-Karten', n => n > 1 ? `jeden Zug ${SORTEN.zug} Frost auf alle, stapelt bis ${SORTEN.frostMax}` : `${SORTEN.start} Frost auf alle zu Kampfbeginn`],
  Zorn: ['Zorn-Karten', n => `${SORTEN2.zorn[n - 1]} Zorn zu Kampfbeginn`], Wunden: ['Wunden-Karten', n => `${SORTEN2.stein[n - 1]} fester Block zu Kampfbeginn`] };
const sortenDa = () => ylvaLauf() ? ['Bolzen', 'Frost'] : kariSorten() ? ['Zorn', 'Wunden'] : [];
function sorteSatz(g, n) { const [name, was] = SORTEN_TEXT[g], s = sortenStufe(n), ziel = sortenAb()[s]; return `<b>${name} ${n}${ziel ? `/${ziel}` : ''}</b>: ${s ? was(s) : ''}${s && ziel ? ' · ' : ''}${ziel ? `ab ${ziel}: ${was(s + 1)}` : ''}`; }
const sortenZeile = dazu => { if (!sortenDa().length) return ''; const s = sorten(dazu); return `<div class="sorten-zeile">${sortenDa().map(g => `<span class="${sortenStufe(s[g]) ? 'an' : ''}">${sorteSatz(g, s[g])}</span>`).join('')}</div>`; };
// Unter jeder Karte zur Wahl: Was fehlt mit ihr noch bis zum nächsten Bonus? (S-79, Schritt 4)
function sortenMarke(id, dazu = []) { const g = sorteVon(id); if (!sortenDa().includes(g)) return ''; const n = sorten(dazu)[g], ziel = sortenAb()[sortenStufe(n)]; if (!ziel) return ''; const rest = ziel - n - 1; if (rest > 1) return '';   // nur, wenn es knapp ist: Unter jeder Karte derselbe Satz ist Rauschen. Den Stand zeigt die Zeile oben
  return `<span class="bonus-marke${rest ? '' : ' voll'}">${rest ? `noch ${rest} bis zum Bonus` : 'bringt den Bonus'}</span>`; }
if (typeof volkTags === 'function') { const vt = volkTags; volkTags = function () { if (!C || !C.sorten || !sortenDa().some(g => C.sorten[g] !== undefined)) return vt();
    return vt() + sortenDa().filter(g => C.sorten[g] >= sortenAb()[0] - 1).map(g => { const n = C.sorten[g], ziel = sortenAb()[sortenStufe(n)], kurz = `${g === 'Bolzen' ? 'Pfeile' : g} ${n}${ziel ? '/' + ziel : ''}`; return `<button class="sorten-chip${sortenStufe(n) ? ' an' : ''}" onclick="toast('${sorteSatz(g, n).replace(/<[^>]+>/g, '')}')">${kurz}</button>`; }).join(''); }; }

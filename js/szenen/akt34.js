// Akt III und IV, grob spielbar bis zu allen sechs Enden (T-62, E-110; Entwickler, 27.12.2026). Nur neue Läufe (v14).
// Filme: js/daten/akt34_plan.js (erzeugt). Jeder Film ist eine Szene (a3_01 …), was danach kommt (Kampf, Spielstelle, zweite Wahl), heißt a3_01_d0, _d1. So bringt Neuladen nichts doppelt.
// Hier steht nur: Reihenfolge, Bedingungen, Wirkung jeder Wahl, eingeschobene Kämpfe, Rast, Begleiter, Enden. Wortlaut nie hier.
const FILM34 = {}; A34.forEach((f, i) => { FILM34[f.id] = f; f.i = i; });
const wert34 = k => { const v = G.flags[k]; return v === true ? 'ja' : v === undefined || v === null || v === false ? 'nein' : String(v); };
const gilt34 = b => !b || b.split('&').every(t => { const [k, w] = t.split('='), v = wert34(k); return w[0] === '!' ? v !== w.slice(1) : w.split('|').includes(v); });
// ---------- Karten, Kämpfe und Tage zwischen den Filmen ----------
const VOR34 = { a3_43: ['n_wald'], a4_02: ['n_halle'], a4_24: ['n_weiss'], a4_33: ['n_stumpf'] };   // drei bis vier normale Kämpfe je Akt (Entwickler). Nummern: 1.5_uebergabe.md, bei Verschiebung zählt der Titel in 1.5_ablauf.md
const GROSS34 = { a3_21: 'sturm', a3_23: 'hrimnir', a3_43: 'schnitter', a3_50: 'n_spur', a3_59: 'lauscher', a3_62: 'n_fluss', a3_70: 'pass', a4_17: 'flut', a4_30: 'kurbel', a4_36: 'kreis' };
const TAG34 = { a3_01: 62, a3_09: 64, a3_16: 70, a3_28: 74, a3_43: 78, a3_50: 82, a3_52: 82, a3_62: 86, a3_70: 90, a4_01: 93, a4_10: 99, a4_21: 103, a4_26: 107, a4_41: 110 };
// Wer kommt mit einer Karte dazu, wer geht. Läuft einmal vor dem genannten Film.
const LEUTE34 = {
  a3_43: () => dazu34('vy_runa', ...(volk34('bror') ? ['vy_bror'] : []), ...(G.flags.a3_menge === 'armbrust' ? [] : ['vy_zehn'])),   // hat Ylva die Armbrust gehoben, gehen zehn aus Grünfjord zu Egil (T-120)
  a4_09: () => dazu34('vy_astrid', 'vy_odd', 'vy_andvari', 'vy_freja', 'vy_jorunn'),
  a4_15: () => { weg34('vy_runa'); return dazu34('vy_tafel'); },
  a4_19: () => { weg34(G.flags.a4_kurbel === 'astrid' ? 'vy_astrid' : 'vy_andvari'); return []; },
  a4_21: () => { if (!volk34('freja')) weg34('vy_freja'); return []; },
  a4_36: () => G.flags.a3_menge === 'armbrust' && G.flags.a4_antwort === 'wahrheit' ? dazu34('vy_zehn') : []   // sagst du Egil die Wahrheit, kommen sie herüber
};
// Was eine Wahl sofort bewirkt. [Wert] Karma steht in taten.js
const maxLp34 = n => { G.maxHp = Math.max(8, G.maxHp + n); G.hp = Math.min(G.hp, maxHpEff()); };
const WIRKT34 = { 'a3_letzter=gezogen': [null, 'Im nächsten Kampf noch eine Karte weniger'], 'a3_letzter=eigene': [null, ''], 'a3_hrimnir=verschont': [null, 'Keiner erfährt, wie schwach er ist'], 'a3_hrimnir=gezeigt': [() => maxLp34(-1), 'Alle sehen ihn · Max-LP −1'], 'a4_verdandi=bleibt': [null, 'Leute gehen · beim Kreis fehlt dir eine Karte'], 'a3_kreis=offen': [() => maxLp34(-3), 'Max-LP −3'], 'a3_menge=stehen': [() => maxLp34(-1), 'Max-LP −1'], 'a3_teilen=alles': [() => { G.hp = Math.max(1, G.hp - 6); }, 'LP −6 · alle hungern'], 'a3_teilen=kinder': [() => { G.hp = Math.max(1, G.hp - 3); }, 'LP −3 · ihre Eltern bleiben hier'],
  'a3_gunnar=entlarvt': [null, 'Der Beweis in deiner Hand'], 'a3_brief=vorwurf': [null, 'Ein Vorwurf'], 'a4_feuer=waffen': [null, 'Beim Kreis fehlt dir eine Karte'], 'a4_letzte_nacht=fest': [() => { G.hp = maxHpEff(); }, 'Eine Nacht mehr mit Kari'] };
// ---------- Reihenfolge ----------
const teile34 = id => gilt34(FILM34[id].nur) ? FILM34[id].s.filter(e => gilt34(e.wenn)) : [];   // `nur`: Filme, die es nur auf einem Weg gibt
const ENDEN34 = { 'Wintergräber': 'a4_51', 'Asche und Krone': 'a4_52', 'Das Vergessen': 'a4_53', 'Die Eiserne Flamme': 'a4_54', 'Das Verblassen': 'a4_55' };
const endeJetzt34 = () => endeAusTaten(G.flags.a4_kreis !== 'gebrochen').replace('Der neue Faden, ', '');
function nach34(id) {   // welcher Film folgt auf diesen?
  const e = endeJetzt34(), ende = n => { G.flags.ende34 = n; return ENDEN34[n]; };
  if (id === 'a3_05') return 'a3_ylva';
  if (id === 'a4_22' && e === 'Das Verblassen') return ende(e);
  if (id === 'a4_36' && e === 'Die Eiserne Flamme') return ende(e);
  if (id === 'a4_41' && e === 'Das Vergessen') return ende(e);
  if (id === 'a4_41') return G.flags.a4_letzte_nacht === 'fest' ? 'a4_42' : 'a34_ablegen';
  if (id === 'a4_43') return 'a34_ablegen';
  if (id === 'a4_45' && (e === 'Asche und Krone' || e === 'Wintergräber')) return ende(e);
  if (id === 'a4_51') return 'a4_46';
  if (id === 'a4_50' || /^a4_5[2-5]$/.test(id)) { G.flags.ende34 = G.flags.ende34 || 'Der neue Faden'; return 'akt4_ende'; }
  for (let i = FILM34[id].i + 1; i < A34.length; i++) { const f = A34[i]; if (!f.frei && teile34(f.id).length) return f.id; }
  return 'akt4_ende';
}
// Vor einem Film: eingeschobener Kampf, neue Karten
// Freiwillige Gespräche stehen genau da, wo das Drehbuch sie hat: zwischen diesem und dem nächsten Pflichtfilm. Danach sind sie vorbei (fünf Leser, 29.12.2026: sonst packt Maren im Norden, während sie schon in der Grube sitzt)
function frei34(id) { const L = []; for (let i = FILM34[id].i + 1; i < A34.length; i++) { const f = A34[i]; if (!f.frei) { if (teile34(f.id).length) break; continue; } if (teile34(f.id).length && !(G.a34 && G.a34['f_' + f.id])) L.push(f); } return L; }
const freiKnopf34 = id => frei34(id).slice(0, 2).map(f => ({ text: /^Am Feuer/.test(f.titel) ? 'Am Feuer sitzen bleiben' : f.titel, meta: 'Ein Gespräch, freiwillig', action: () => { G.a34['f_' + f.id] = true; G.a34.zurueck = G.scene; saveGame(); go(f.id); } }));
SCENES.a34_pause = () => { const { nach, ziel } = G.a34.pause; return { bg: bild34(nach), kicker: kick34(), title: FILM34[nach].titel, html: '', choices: [{ text: 'Weiter', red: true, haupt: true, action: () => geh34(ziel) }, ...freiKnopf34(nach)] }; };
const weiter34 = id => { G.a34 = G.a34 || {}; const ziel = nach34(id), hatStelle = FILM34[id].d.some(d => d.art === 'spielstelle'); if (!hatStelle && FILM34[ziel] && frei34(id).length) { G.a34.pause = { nach: id, ziel }; saveGame(); return go('a34_pause'); } geh34(ziel); };
function geh34(ziel) {
  if (FILM34[ziel]) {
    G.a34 = G.a34 || {}; const ein = (VOR34[ziel] || []).find(k => !G.a34['k_' + k]); if (TAG34[ziel]) G.day = Math.max(G.day, TAG34[ziel]); if (ziel === 'a4_46') G.day = 475;
    if (ein) { G.a34.ein = { k: ein, ziel }; saveGame(); return go('a34_ein'); }
    if (LEUTE34[ziel] && !G.a34['l_' + ziel]) { G.a34['l_' + ziel] = true; const neu = LEUTE34[ziel](); if (neu.length) { G.a34.neu = { ids: neu, ziel }; saveGame(); return go('a34_neu'); } }
  }
  go(ziel);
}
function dann34(id, n) { FILM34[id].d.length > n && !(n === 0 && FILM34[id].d[0].art === 'wahl') ? go(`${id}_d${n}`) : FILM34[id].d.length > n + 1 ? go(`${id}_d${n + 1}`) : weiter34(id); }
const dannWahl34 = (id, n) => FILM34[id].frei ? go(G.a34.zurueck || nach34(id)) : FILM34[id].d.length > n + 1 ? go(`${id}_d${n + 1}`) : weiter34(id);
const schoen34 = t => t.charAt(0) + t.slice(1).toLowerCase();
function film34(id) {
  if (id === 'a3_36') G.flags.a3_gunnar = G.flags.a3_mantel === 'taschen' || G.flags.gunnar_saecke === 'schuldet' ? 'entlarvt' : 'geduldet';   // abgeleitet statt gewählt (E-157)
  const f = FILM34[id]; let S = teile34(id); const e = endeJetzt34();
  if (id === 'a4_45' && e === 'Asche und Krone') S = S.slice(0, S.findIndex(x => /so lang wie ein Finger/.test(x.text || '')) + 1);
  if (id === 'a4_47' && G.flags.ende34 === 'Wintergräber') S = S.filter(x => x.b !== 'ep_wintergraeber');
  if (id === 'a4_22' && e === 'Das Verblassen') S = S.slice(0, S.findIndex(x => x.b === 'key_hallvard_kniet'));
  S = S.map(x => { const y = Object.assign({}, x); delete y.wenn; if (y.wer) y.wer = y.wer.replace(/^Kari, in ihr$/i, 'Kari, in ihr'); return y; });
  if (!S.length) return { sequenz: [{ b: '', dauer: 50 }], ende: () => geh34(nach34(id)) };
  const w = f.d[0] && f.d[0].art === 'wahl' ? wahl34(id, 0, S) : null;
  return w ? { sequenz: S, frage: w.frage, wahl: w.wahl } : { sequenz: S, ende: () => f.frei ? (f.titel === 'Andere Mützen' && (G.flags.gespraech_baecker = true), go(G.a34.zurueck || nach34(id)) ) : dann34(id, 0) };
}
// Große Wahlen als zwei Bildhälften. Die Karte zeigt zwei Wege, Norden links, Osten rechts, bewusst ohne Preis (T-117)
const WAHLBILD34 = { a3_richtung: { danach: ['a3_pelle_decke', [50, 44, 1.2]], folge: ['norden', 'osten'], norden: { b: 'karte_urdgrund', k: [56, 21, 2.4] }, osten: { b: 'karte_urdgrund', k: [70, 51, 2.4] } } };
function wahl34(id, n, S) {
  const d = FILM34[id].d[n], l = [...S].reverse().find(x => x.b) || { b: 'key_nebelwall', k: [50, 45, 1.1] };
  const B = WAHLBILD34[d.flagge] || {}, O = B.folge ? B.folge.map(w => d.optionen.find(o => o.wert === w)) : d.optionen;
  return { frage: d.text, wahl: O.map(o => { const x = WIRKT34[`${d.flagge}=${o.wert}`];
    return { text: o.text, ...(B[o.wert] || {}), meta: x ? x[1] : o.meta, folge: o.folge.map(([w, t]) => ({ b: B.danach ? B.danach[0] : l.b, k: B.danach ? B.danach[1] : l.k, ...(w ? { wer: schoen34(w), text: `„${t}“` } : { text: t }) })),
      act: () => { G.flags[d.flagge] = o.wert; if (x && x[0]) x[0](); }, ziel: `${id}_w${n}`, nach: () => dannWahl34(id, n) }; }) };
}
// ---------- Kampf, Beute ----------
function kampf34(k, ziel, bg) {
  const x = KAMPF34[k]; if (G.a34 && G.a34['k_' + k]) return { bg, portrait: 'ylva', kicker: kick34(), title: 'Nach dem Kampf', html: x.ohneLohn ? SZ('Es ist vorbei.') : '',
    choices: [{ text: x.ohneLohn ? 'Weiter' : 'Ansehen', meta: x.ohneLohn ? '' : 'Eine Karte', red: true, action: () => { if (x.ohneLohn || G.a34['b_' + k]) return ziel(); const fertig = () => { G.a34['b_' + k] = true; saveGame(); ziel(); }; ylvaLohn(x.boss || x.elite ? 3 : 2, fertig); } }] };
  return { bg, portrait: 'ylva', kicker: kick34(), title: x.titel, html: x.satz ? `<p class="note boss-note">${x.satz}</p>` : '<p>Sie stehen im Weg.</p>',
    choices: [{ text: 'Die Armbrust spannen', meta: x.boss ? 'Endkampf' : x.elite ? 'Schwerer Kampf' : 'Kampf', red: true, action: () => startFight(Object.assign(cfg34(k), { onWin: () => { G.a34 = G.a34 || {}; G.a34['k_' + k] = true; G.hp = Math.min(maxHpEff(), G.hp + HEIL34.kampf); saveGame(); renderScene(); } })) }] };
}
const HEIL34 = { kampf: 4, rast: 10 }, kick34 = () => `${G.day >= TAG34.a4_01 ? 'AKT IV' : 'AKT III'} · TAG ${G.day}`;   // [Wert]
const bild34 = id => { const x = [...FILM34[id].s].reverse().find(e => e.b); return x ? x.b : 'key_nebelwall'; };
Object.assign(SCENES, {
  a34_ein: () => { const e = G.a34.ein; return kampf34(e.k, () => { delete G.a34.ein; geh34(e.ziel); }, bild34(e.ziel)); },
  a34_neu: () => { const { ids, ziel } = G.a34.neu; return { bg: bild34(ziel), kicker: kick34(), title: ids.length > 1 ? 'Sie gehen mit' : 'Neu in deinem Deck', html: `<div class="lern-karten drei neu34">${ids.map(id => cardHTML({ id, up: false }, 'sm')).join('')}</div>`, choices: [{ text: 'Ins Deck', meta: `${ids.length} ${ids.length > 1 ? 'Karten' : 'Karte'}`, red: true, action: () => { delete G.a34.neu; go(ziel); } }] }; },
  // Loslassen: Ylva legt Karis Karten eine nach der anderen ins Holz (Entwickler, 27.12.2026: „Kreis, dann Loslassen“)
  a34_ablegen: () => { G.a34 = G.a34 || {}; const L = (G.a34.kari = G.a34.kari || kariKarten34()), n = G.a34.abgelegt || 0, k = L[n];
    if (!k) return { bg: 'key_abloesung', kicker: kick34(), title: 'Loslassen', html: SZ('Die Hand ist leer.'), choices: [{ text: 'Weiter', red: true, action: () => go('a4_44') }] };
    const c = cardDef(k); return { bg: 'key_abloesung', kicker: kick34(), title: 'Loslassen', html: `<div class="lern-karten drei neu34">${L.slice(n).map(x => cardHTML(x, 'sm')).join('')}</div>`, choices: [{ text: `„${c.name}“ ins Holz legen`, meta: `noch ${L.length - n}`, red: true, action: () => { G.a34.abgelegt = n + 1; saveGame(); if (typeof sfx === 'function') sfx('chime'); renderScene(); } }] }; },
  akt4_ende: () => { const e = G.flags.ende34 || 'Der neue Faden'; return { bg: { 'Der neue Faden': 'ep_junge', 'Wintergräber': 'ep_junge', 'Asche und Krone': 'ende_asche_krone', 'Das Vergessen': 'ep_astrid', 'Die Eiserne Flamme': 'key_runenkessel', 'Das Verblassen': 'key_nebelwall' }[e], kicker: 'ENDE', title: e, html: `<p class="titelkarte">Dein Ende: <b>${e}</b><br><span>Eines von sechs. Was du unterwegs getan hast, hat es entschieden.</span></p>`, choices: [{ text: 'Neues Spiel', red: true, action: () => showTitle() }] }; }
});
// Fünf Karten aus Karis letztem Deck: zuerst schlichte, zuletzt die liebsten. Ganz am Ende sein Echo.
function kariKarten34() { const s = {}, L = (G.kariDeck || []).filter(c => CARDS[c.id] && !s[c.id] && (s[c.id] = 1)), w = c => ({ rare: 3, uncommon: 2 }[CARDS[c.id].rarity] || (CARDS[c.id].rarity === 'basis' ? 0 : 1)); return L.sort((x, y) => w(x) - w(y)).slice(-4).map(c => ({ id: c.id, up: !!c.up })).concat(CARDS.kari_fragen ? [{ id: 'kari_fragen', up: false }] : []); }
// ---------- Spielstellen: vorerst eine Seite mit einem Knopf, die Rast heilt oder verbessert ----------
const SCHRITTE34 = ['Fünfzehn.', 'Sechzehn.', 'Siebzehn.', 'Achtzehn.', 'Neunzehn.', 'Zwanzig.'];
const RAST34 = ['a3_32', 'a3_44', 'a3_64', 'a3_71', 'a4_05', 'a4_06', 'a4_23', 'a4_29'];
function stelle34(id, d, n = 0) {
  const bg = bild34(id), t = ((d.fassungen || []).find(x => gilt34(x.wenn)) || d).text.replace(/ ?\(Ha(t|st)[^)]*\)/g, '').replace(', die du antippen kannst', '').replace('Tippst du jemanden an, steht dort, was Nils über ihn geschrieben hat', 'In Nils’ Buch steht').replace(/ ?(Kein Kampf, keine Wahl, keine Musik\.|Eine Seite ohne Worte, du blätterst selbst um\.|Jeder Ort ist ein kurzes Bild\.|Zu Runa kommst du zuletzt\.|Du blätterst selbst weiter\.)/g, ''), weiter = () => dann34(id, n + 1), sc = { bg, kicker: kick34(), title: FILM34[id].titel, html: `<p>${t}</p>` }, eine = /Auf der Hand liegt (?:nur )?eine Karte: „([^“]+)“/.exec(d.text);
  G.a34 = G.a34 || {};
  if (eine) return Object.assign(sc, { title: 'Eine Karte', html: `<p>${t.replace(/^Auf der Hand[^.]*\. ?/, '') || '&nbsp;'}</p>`, choices: [{ text: eine[1], meta: '0 Energie', red: true, action: weiter }] });
  if (id === 'a4_12') return Object.assign(sc, { title: 'Die Hand ist leer', choices: [{ text: 'Zug beenden', red: true, action: weiter }] });
  if (id === 'a4_13') { const n = G.a34.schritte || 0; return Object.assign(sc, { title: 'Noch sechs Schritte', html: `<p>${n ? SCHRITTE34.slice(0, n).join(' ') : 'Du gehst sie selbst.'}</p>`, choices: [{ text: n < 6 ? 'Einen Schritt gehen' : 'Weiter', red: true, action: () => { if (n >= 6) return weiter(); G.a34.schritte = n + 1; saveGame(); renderScene(); } }] }); }
  if (id === 'a4_14') return Object.assign(sc, { title: '', html: '', choices: [{ text: 'Umblättern', action: weiter }] });
  const rast = RAST34.includes(id) && G.flags.a4_feuer !== 'werkbank' && !G.a34['r_' + id], nimm = f => () => { f(() => { G.a34['r_' + id] = true; saveGame(); weiter(); }); };
  const frei = FILM34[id].d.length > n + 1 ? [] : freiKnopf34(id);
  if (!rast) return Object.assign(sc, { choices: [{ text: 'Weiter', red: true, haupt: true, action: weiter }, ...frei] });
  const besser = G.deck.some(c => !c.up && CARDS[c.id].up);
  return Object.assign(sc, { choices: [{ text: 'Ausruhen', meta: `+${Math.min(HEIL34.rast, maxHpEff() - G.hp)} LP`, red: true, action: nimm(f => { G.hp = Math.min(maxHpEff(), G.hp + HEIL34.rast); f(); }) },
    besser && { text: 'Eine Karte verbessern', meta: 'Bleibt für immer', action: nimm(f => pickCard('Welche Karte verbesserst du?', c => !c.up && CARDS[c.id].up, i => { if (i === null || i === undefined || !G.deck[i]) return; G.deck[i].up = true; f(); })) },
    G.deck.length > 9 && { text: 'Eine Karte abgeben', meta: `Dein Deck: ${G.deck.length} Karten`, action: nimm(f => pickCard('Welche Karte gibst du ab?', c => !!c, i => { if (i === null || i === undefined || !G.deck[i]) return; G.deck.splice(i, 1); f(); })) }, ...frei].filter(Boolean) });
}
A34.forEach(f => {
  SCENES[f.id] = () => film34(f.id);
  f.d.forEach((d, n) => { if (d.art === 'wahl') SCENES[`${f.id}_w${n}`] = () => ({ sequenz: [{ b: '', dauer: 50 }], ende: () => dannWahl34(f.id, n) });   // nach der Wahl neu geladen: weiter, ohne noch einmal zu wählen
    SCENES[`${f.id}_d${n}`] = () => { if (d.art === 'kampf') return f.id === 'a3_07' ? SCENES.a3_nachhut() : kampf34(GROSS34[f.id], () => dann34(f.id, n + 1), bild34(f.id));
    if (d.art === 'wahl') { const S = [{ b: bild34(f.id), k: [50, 45, 1.1], dauer: 700 }], w = wahl34(f.id, n, S); return { sequenz: S, frage: w.frage, wahl: w.wahl }; }
    return stelle34(f.id, d, n); }; });
});
// ---------- Anschluss an das Gebaute (E-110, Abschnitt 2 und 3) ----------
v14An('akt2_ende', alt => { const sc = alt(); sc.html = String(sc.html).replace('Nur Ylva hat sein Gesicht gesehen: Gunnar.', 'Nur Ylva hat sein Gesicht gesehen. Seinen Namen kennt sie nicht.'); return sc; });
SCENES.a3_titel = (alt => () => { if (!v14()) return alt(); return { bg: 'key_uebergabe_4', portrait: 'ylva', kicker: 'AKT III', title: 'Reicht ein Feuer für alle?', html: '<p class="zs-intro">Ab hier spielst du Ylva. Sie trägt den Keim und hört Karis Stimme in sich.</p>', choices: [{ text: 'Weiter', red: true, action: () => { a3Beginn(); G.a34 = { e157: true }; G.flags.loki_schuld = !!(G.flags.took_loki || G.flags.ylva_loki); G.flags.kleine_lebt = G.flags.a2_sturm === 'umgekehrt' && !((G.treck && G.treck.weg) || []).some(x => x.wer === 'kinder'); go('a3_01'); } }] }; })(SCENES.a3_titel);
v14An('a3_ylva', alt => { if (G.ylvaBuild && !G.flags.ylva_begleiter) { return { bg: 'key_uebergabe_4', portrait: 'maren', kicker: `UNTERWEGS NACH NORDEN · TAG ${G.day}`, title: 'Maren geht mit', html: Q('Maren', 'Ich kann nicht schießen. Aber ich weiß, wo man euch wieder zunäht.'), choices: [{ text: 'Weiter', meta: 'Marens Karte kommt ins Deck', red: true, haupt: true, action: () => { G.flags.ylva_begleiter = 'maren'; dazu34('vy_maren'); addChronik(`Tag ${G.day}: Maren geht mit Ylva nach Norden.`); saveGame(); renderScene(); } }, G.a34 && !G.a34.f_a3_06 && { text: 'Am Feuer sitzen bleiben', meta: 'Ein Gespräch, freiwillig', action: () => { G.a34.f_a3_06 = true; G.a34.zurueck = 'a3_ylva'; saveGame(); go('a3_06'); } }].filter(Boolean) }; } return alt(); });
v14An('a3_nachhut', alt => { if (!G.ylvaLohn && G.flags.ylva_uebung && !(G.a34 && G.a34.vor_nachhut) && G.scene !== 'a3_07_d0') { G.a34 = G.a34 || {}; G.a34.vor_nachhut = true; return SCENES.a3_07(); } const sc = alt(); if (sc.title === 'Die Nachhut') { const n = String(sc.html).match(/<p class="note boss-note">[\s\S]*<\/p>/); if (n) sc.html = n[0]; } return sc; });
v14An('a3_nachhut_danach', () => SCENES.a3_08());
v14An('a3_weiter', () => { G.scene = 'a3_16'; return SCENES.a3_16(); });   // Läufe, die hier gewartet haben

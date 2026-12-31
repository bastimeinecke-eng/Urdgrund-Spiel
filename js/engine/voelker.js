// ERZEUGT aus tests/s39/karten.js und regeln.js durch werkzeuge/skripte/voelker_bauen.js. Nicht von Hand ändern.
// Bror, Runa und Ylva mit dem neuen Kartensystem (S-39). Aktiv nur, wenn G.volk gesetzt ist (Völkerprobe). Ohne Bildschirm.
const V39 = { karten: [], start: {}, builds: { bror: ['Steinschlag', 'Gegenschlag'], runa: ['Verbunden', 'Aufrüsten'], ylva: ['Bolzen', 'Frost'] } };
(() => {
const da = () => !!(G && G.volk), TYP = { A: 'Angriff', B: 'Block', F: 'Fertigkeit', S: 'Kraft' };
let VOLK = '', GRUPPE = ''; const gruppe = (a, b) => { VOLK = a; GRUPPE = b; };
const BILD = { vb_lawine: 'lawine', vb_brocken: 'steinbruch', vb_grab: 'grabstein', vb_fels: 'felswurf', vb_sfaust: 'steinfaust', vb_beben: 'basaltbeben', vb_kiesel: 'kieselhagel', vb_nein: 'basaltwache', vb_schulter: 'bror_schulter', vb_brot: 'bror_brotkanten', vb_ruhe: 'bergruhe', vb_riese: 'riesenschritt', vb_ymir: 'steinhaut', vb_ruecken: 'wachstein', vb_ahnen: 'geduld', vb_rutsch: 'steinbruch', vr_takt: 'uhrwerk', vr_schraube: 'zahnrad', vr_wart: 'odr_zahnwerk', vy_glut: 'glutatem', vy_ducken: 'vy_ducken', vy_sproede: 'vy_sproede', vy_opferpfeil: 'vy_opferpfeil', vy_werk: 'vy_werk', vy_sack: 'vy_sack' };
const ziel = () => getTarget(), P = k => (C && C.powers[k]) || 0, getroffen = () => !!C.wund, halb = () => G.hp <= maxHpEff() / 2;
const zeig = (f, a) => { if (f.dmg === undefined) { const d = f.dx !== undefined ? f.dx : a ? (f.d !== undefined ? f.d : f.n) : undefined; if (d !== undefined) f.dmg = d; } return f; };
function K(id, name, cost, typ, text, f, up, spruch, m) {
  m = m || ''; f = Object.assign({}, f); up = Object.assign({}, up); const steinN = /^(\{\w+\} Schaden\. )?\{n\} festen Block/.test(text);
  const c = Object.assign({ name, cost, type: TYP[typ], faction: { bror: 'jotunn', runa: 'nornen', ylva: 'niflheim' }[VOLK], rarity: m.includes('s') ? 'rare' : m.includes('1') ? 'basis' : m.includes('g') ? 'common' : 'uncommon', geschichte: true, key: m.includes('k'), bild: BILD[id], fl: spruch || '', zeigS: steinN ? 'n' : '',
    up: typ === 'A' ? zeig(up, f.wert) : up, text: c => text.replace(/\{(\w+)\}/g, (_, x) => c[x]).replace(/\b1 Pfeile\b/, '1 Pfeil') }, typ === 'A' ? zeig(f, f.wert) : f);
  if (typ === 'S') c.power = c.power || id;
  CARDS[id] = c; EK_FERTIG[id] = c; KARI39[id] = { g: 'v ' + VOLK + ' ' + GRUPPE, m }; V39.karten.push({ id, v: VOLK, g: GRUPPE, m, typ, name });
}

const X = { cap: 15, start: 5, teil: 1 };
const selbst = n => { G.hp = Math.max(1, G.hp - n); C.stats.dmgTaken += n; };
const stein = n => gainStone(n, 0);
const zahl = n => { if (P('vb_zeit')) n = Math.ceil(n / 2); if (C.stoneBlock + C.block < n) return false; const a = Math.min(C.block, n); C.block -= a; C.stoneBlock -= n - a; return true; };
const gz = n => { C.gsz = (C.gsz || 0) + n; };
const dornen = () => (C.gs || 0) + (C.gsz || 0);
// Automaten
const au = () => C.auto = C.auto || [];
const plaetze = () => (G.volk === 'runa' ? 3 : 2) + P('vr_anbau');
const stell = a => { const x = { a, w: P('vr_hand'), l: 0, id: C.autoN = (C.autoN || 0) + 1 }; au().push(x); if (au().length > plaetze()) { au().shift(); drawCards(1); } return x; };
const kraft = a => ({ k: 2, s: 1, l: 5 })[a.a] + a.w;
const staerke = (a, n) => { if (a) a.w += n; };
const bester = () => au().slice().sort((a, b) => (b.w - a.w) || (a.a === 'k' ? -1 : 1))[0];
const wirke = a => { if (!a || C.over) return; if (a.a === 'k') { const t = getTarget(); if (t) hitEnemy(t, kraft(a), true); } else if (a.a === 's') C.block += kraft(a); else if (++a.l >= 3) { a.l = 0; livingEnemies().forEach(e => hitEnemy(e, kraft(a), true)); } };
const arbeiten = () => au().slice().forEach(wirke);
// Bund: { t: 'g', x, y } zwei Gegner · { t: 'i', x } ich und Gegner · { t: 'a', x, a } Automat und Gegner
const binde = (art, a) => { const l = livingEnemies(), t = getTarget(); if (!t) return; let b;
  if (art === 'g' && l.length > 1) b = { t: 'g', x: t.i, y: l.filter(e => e !== t).sort((p, q) => q.hp - p.hp)[0].i }; else if (art === 'a') b = { t: 'a', x: t.i, a: a.id }; else b = { t: 'i', x: t.i };
  if (P('vr_zweiter') && C.bund) C.bund2 = C.bund; C.bund = b; };
const buende = () => [C.bund, C.bund2].filter(Boolean);
const partner = e => { if (!e) return null; for (const b of buende()) if (b.t === 'g' && (b.x === e.i || b.y === e.i)) { const o = C.enemies[b.x === e.i ? b.y : b.x]; if (o && o.hp > 0) return o; } return null; };
// Ylva
const bolzen = n => { for (let i = 0; i < n && C.hand.length < HAND_MAX; i++) C.hand.push({ id: 'vy_b', up: false }); };
const rang = x => ({ speerhieb: 0, schildwall: .5, vy_schuss: 0, vy_ducken: .5, vy_b: 1, vy_b3: 1.2, vy_b5: 1.4, vy_holz: -1, vb_faust: 0, vb_ruecken: .5, vr_schl: 0, vr_riegel: .5 }[x.id] !== undefined ? { speerhieb: 0, schildwall: .5, vy_schuss: 0, vy_ducken: .5, vy_b: 1, vy_b3: 1.2, vy_b5: 1.4, vy_holz: -1, vb_faust: 0, vb_ruecken: .5, vr_schl: 0, vr_riegel: .5 }[x.id] : (CARDS[x.id].rarity === 'rare' ? 5 : 3) + (CARDS[x.id].cost || 0) * .3);
// C.opferPlan: Im Spiel wählt der Spieler die Karte vorher ('nein' = keine), C.rette bleibt auf der Hand. Der Bot nimmt die schwächste.
const opfer = () => { const plan = C.opferPlan; if (plan === 'nein') return false; const geht = x => CARDS[x.id].rarity !== 'token' && x !== C.rette; if (!C.hand.some(geht)) return false; const i = plan && C.hand.includes(plan) ? C.hand.indexOf(plan) : C.hand.map((x, j) => [rang(x), j]).filter(q => geht(C.hand[q[1]])).sort((a, b) => a[0] - b[0])[0][1], k = C.hand.splice(i, 1)[0]; (C.asche = C.asche || []).push(k); C.opferPlan = undefined; C.exhaust.push(k); C.geopfert = (C.geopfert || 0) + 1; C.opferZug = true;
  if (k.id === 'vy_holz') { C.energy++; drawCards(1); } if (P('vy_spaene')) bolzen(P('vy_spaene')); if (P('vy_kalt')) fr(P('vy_kalt')); if (P('vy_mantel')) gainBlock(CARDS[k.id].type === 'Block' ? 4 : 1); if (P('vy_kessel') && !C.kessZug) { C.kessZug = true; const t = getTarget(); if (t) hitEnemy(t, P('vy_kessel') + 2 * (CARDS[k.id].cost || 0), true); }
  if (P('vy_raus')) drawCards(1); return true; };
const nachschub = n => { for (let i = 0; i < n; i++) { if (!C.sled || !C.sled.length) return; const k = C.sled.map((id, j) => [rang({ id }), j]).sort(() => rnd() - .5).slice(0, 3).sort((a, b) => b[0] - a[0])[0][1]; C.hand.push({ id: C.sled.splice(k, 1)[0], up: false }); } };
const fr = n => frz(getTarget(), n);
const frz = (t, n) => { if (t && t.hp > 0) applyEnemyStatus(t, 'frost', n); };

// Ylvas Grundfähigkeit: einmal pro Zug eine Handkarte opfern und 1 ziehen
const opferZug = () => { if (G.volk !== 'ylva' || C.freiOpfer || C.over || C.pending || !C.hand.length) return false; C.freiOpfer = true; if (!opfer()) return true; drawCards(1); checkWin(); return true; };
const kz = kbZuege; kbZuege = function () { if (!da()) return kz(); const z = kz(); if (G.volk === 'ylva' && !C.freiOpfer && !C.pending && C.hand.length) z.push(['o']); return z; };
const kt = kbTu; kbTu = function (z) { if (!da()) return kt(z); if (z[0] === 'o') return opferZug(); return kt(z); };
// Der Ablagestapel wird höchstens einmal pro Zug neu gemischt: keine Endlosschleifen
const dw = drawCards; drawCards = function (n) { if (!da()) return dw(n); for (let i = 0; i < n; i++) { if (!C.draw.length) { if (C.gemischt || !C.discard.length) return; C.gemischt = true; } dw(1); } };
const aes = applyEnemyStatus; applyEnemyStatus = function (e, w, n) { if (!da()) return aes(e, w, n); aes(e, w, n); const m = C && C.frostMax || 8; if (w === 'frost' && e.frost > m) e.frost = m; };
// Klamm: ab 5 Frost macht ein Gegner 1 Schaden weniger je Treffer
const av = attackValue; attackValue = function (e, i, h) { if (!da()) return av(e, i, h); return Math.max(0, av(e, i, h) - (e.frost >= 5 ? 1 : 0)); };
const gb = gainBlock; gainBlock = function (n) { if (!da()) return gb(n); if (G.volk === 'bror' && n > 0) return gainStone(n, 0); return gb(n); };
const gs0 = gainStone; gainStone = function (n, z) { if (!da()) return gs0(n, z); if (n <= 0) return; n += P('vb_ruhe'); C.stoneBlock = Math.min(G.volk === 'bror' ? X.cap : 12, C.stoneBlock + n); if (P('vb_lawine')) { const t = getTarget(); if (t) hitEnemy(t, P('vb_lawine'), true); } };
const cp = canPlay; canPlay = function (i) { if (!da()) return cp(i); return !(C.ruhig && C.hand[i] && cardDef(C.hand[i]).type === 'Angriff') && cp(i); };
const he = hitEnemy; hitEnemy = function (e, d, a, p) { if (!da()) return he(e, d, a, p); const vor = e.hp, r = he(e, d, a, p); if (C.over) return r;
  if (!C.teilt && d > 0) { const o = partner(e); if (o) { C.teilt = true; he(o, Math.max(1, Math.round(d * X.teil)) + P('vr_fest'), true); C.teilt = false; } }
  if (vor > 0 && e.hp <= 0 && C.tod && !C.teilt) { for (const b of buende()) if (b.t === 'g' && (b.x === e.i || b.y === e.i)) { const o = C.enemies[b.x === e.i ? b.y : b.x]; if (o && o.hp > 0) { C.teilt = true; he(o, C.tod, true, true); C.teilt = false; } } }
  if (vor > 0 && e.hp <= 0) { const g = C.discard.findIndex(x => x.id === 'vb_grab'); if (g >= 0 && C.hand.length < HAND_MAX) C.hand.push(C.discard.splice(g, 1)[0]); }
  if (e.hp <= 0) { if (C.bund2 && (C.bund2.x === e.i || C.bund2.y === e.i)) C.bund2 = null; if (C.bund && (C.bund.x === e.i || C.bund.y === e.i)) { C.bund = C.bund2 || null; C.bund2 = null; } } return r; };
const pc = playCard; playCard = function (i, z) { if (!da()) return pc(i, z);
  if (!canPlay(i)) return false; const x = C.hand[i], c = cardDef(x), art = c.type === 'Angriff' ? 'A' : c.type === 'Block' ? 'B' : '';
 
  if (art === 'B' && P('vb_berg')) gz(P('vb_berg'));
  const angr = C.angr || 0, z0 = getTarget(), r = pc(i, z);
  if (C.over) return r;
  if (P('vb_roll') && art === 'A') stein(1);
  if (art === 'B') { if (P('vy_werk')) bolzen(1); if (P('vr_band') && C.bund) { const b = C.bund, L = b.t === 'g' ? [b.x, b.y] : [b.x]; C.teilt = true; L.forEach(k => { const e = C.enemies[k]; if (e && e.hp > 0) he(e, 1, true, true); }); C.teilt = false; checkWin(); if (C.over) return r; } }
  if (art === 'A') { if (P('vr_werk') && au().length) staerke(bester(), 1); if (P('vy_hauch') && CARDS[x.id].rarity !== 'token') { const t = getTarget(); if (t) frz(t, 1); } }
  if (art) C.zuletzt = art; if (art === 'A') { C.angr = angr + 1; if (!angr && P('vr_imtakt') && au().length) { for (let k = 0; k < P('vr_imtakt'); k++) wirke(au()[0]); checkWin(); } }
  if (x.id.startsWith('vy_b') && CARDS[x.id].rarity === 'token') { C.bolzZug = (C.bolzZug || 0) + 1; if (P('vy_sehne') && !C.over && C.bolzZug % (P('vy_sehne') > 3 ? 2 : P('vy_sehne')) === 0) { C.energy++; drawCards(1); } } C.vorher = x.id;
  if (C.quote && C.hand.length) { const q = C.quote; C.quote = false; const k = C.hand.map((y, j) => [rang(y), j]).sort((a, b) => a[0] - b[0])[0][1]; (q === 'weg' ? C.exhaust : C.discard).push(C.hand.splice(k, 1)[0]); }
  return r; };
const dc = dmgCalc; dmgCalc = function (b, t, a) { if (!da()) return dc(b, t, a); return dc(b + (a && P('vb_kante') ? dornen() : 0) + (a && C.heat >= hotAt() ? 1 : 0), t, a); };
const st = startTurn; startTurn = function (f) { if (!da()) return st(f);
  if (f) { C.sled = (G.schlitten || []).map(c => c.id); C.wund = false; if (G.volk === 'runa') stell('k'); if (G.volk === 'bror') C.stoneBlock += X.start;  }
  else { C.wund = !!C.traf; if (C.wund && P('k_dick')) C.mut += P('k_dick'); C.mut += P('k_schule'); }
  C.traf = false; C.gsz = 0; C.zuletzt = ''; C.angr = 0; C.bolzZug = 0; C.opferZug = false; C.gemischt = false; C.freiOpfer = false; C.kessZug = false; C.ruhig = false; C.moos = false; C.kitzelt = false; C.vorher = ''; C.spiegel = false; C.heute = false; C.amEnde = false;
  if (f) C.lpweg = false;
  const r = st(f); if (C.over) return r;
  if (!f) { if (P('vb_ahnen')) stein(P('vb_ahnen')); if (P('vy_tief')) livingEnemies().forEach(e => applyEnemyStatus(e, 'frost', P('vy_tief'))); if (P('vy_asche') && C.asche && C.asche.length && C.hand.length < HAND_MAX) { const L = C.asche, k = L.map((x, j) => [rang(x), j]).sort((x, y) => y[0] - x[0])[0][1], z = L.splice(k, 1)[0], w = C.exhaust.indexOf(z); if (w >= 0) C.exhaust.splice(w, 1); z.frei = true; C.hand.push(z); } if (P('vy_voll')) bolzen(P('vy_voll') + (C.uebrig || 0)); if (C.nick) { if (!C.lpweg) G.hp = Math.min(maxHpEff(), G.hp + C.nick); C.nick = 0; } if (C.rauh) { if (!C.angegriffen) stein(C.rauh); C.rauh = 0; } if (C.gereizt !== undefined) { C.enemies[C.gereizt].mut--; C.gereizt = undefined; } if (C.tuer) { if (!C.lpweg) drawCards(2); C.tuer = false; } if (P('vr_wart') && au().length) staerke(au()[0], P('vr_wart')); if (P('vr_serie')) for (let k = 0; k < P('vr_serie'); k++) arbeiten(); if (P('k_hieb')) C.firstAtkBonus = (C.firstAtkBonus || 0) + P('k_hieb'); checkWin(); }
  return r; };
const et = endTurn; endTurn = function () { if (!da()) return et(); if (C && !C.over && !C.pending) { C.uebrig = C.energy; C.lpweg = false; C.angegriffen = false; C.esche = C.hand.some(x => x.id === 'eschenwall') ? 1 : 0; arbeiten(); C.weit = C.hand.some(x => x.id === 'vy_weit') ? (C.weit || 0) + 1 : 0; C.kruste = C.hand.some(x => x.id === 'vb_kruste') ? (C.kruste || 0) + 1 : 0; checkWin(); if (C.over) return KAMPF_HOOKS.changed(); } return et(); };
const dp = damagePlayer; damagePlayer = function (d, s, p, v) { if (!da()) return dp(d, s, p, v); const h = G.hp, bl = C.block + C.stoneBlock; dp(d, s, p, v); const weg = h - G.hp; if (v) C.angegriffen = true; if (weg > 0) C.lpweg = true; if (d > 0 && bl > 0 && C.block + C.stoneBlock <= 0) C.traf = true; if (C.heute && G.hp < 1) G.hp = 1;
  if (weg > 0) { C.traf = true; if (P('vb_groll')) C.gs = (C.gs || 0) + P('vb_groll'); } if (d > 0 && P('k_narben')) gb(P('k_narben'));
  for (const b of buende()) if (b.t === 'i') { const o = C.enemies[b.x], n = (C.spiegel ? d : weg) + (weg > 0 || C.spiegel ? P('vr_fest') : 0); if (o && o.hp > 0 && n > 0) he(o, n, true); } else if (b.t === 'a' && v && v.i === b.x) { const a = au().find(q => q.id === b.a); if (a) wirke(a); }
  const t = dornen() + (P('vb_kitz') && !C.kitzelt ? P('vb_kitz') : 0); C.kitzelt = true; if (t && v && v.hp > 0) { if (P('vb_hang')) livingEnemies().forEach(e => he(e, t, true)); else he(v, t, true); }
  checkWin(); };
const kw = kbWert; kbWert = function () { if (!da()) return kw(); let v = kw(); if (C && !C.over && G.hp > 0) {
  v += Math.min(4, C.heat) * 3 + (C.heat >= hotAt() ? 6 : 0) + au().reduce((a, x) => a + 13 + x.w * 7 + (x.a === 'l' ? x.l * 4 : 0), 0) + buende().length * 9 + (C.gs || 0) * 9 + (G.volk === 'bror' ? C.stoneBlock * .7 : 0);
  if (C.mut > 4) v -= (C.mut - 4) * 6; const n = C.draw.length + C.discard.length + C.hand.length; if (n < 8) v -= (8 - n) * 5; }
  return v; };


// ==================== BROR · Defence ====================
gruppe('bror', 'Standard');
K('vb_faust', 'Faust', 1, 'A', '{dmg} Schaden.', { dmg: 3 }, { dmg: 5 }, 'Mehr Werkzeug braucht er nicht.', '1');
K('vb_ruecken', 'Rücken', 1, 'B', '{n} festen Block.', { n: 3, nach: c => stein(c.n) }, { n: 5 }, 'Dahinter passen elf Kinder. Wir haben gezählt.', '1');
K('vb_gfaust', 'Große Faust', 1, 'A', '{dmg} Schaden.', { dmg: 4 }, { dmg: 7 }, 'Dieselbe Faust. Nur ausgeholt.', 'g');
K('vb_breit', 'Breiter Rücken', 1, 'B', '{n} festen Block.', { n: 4, nach: c => stein(c.n) }, { n: 7 }, 'Er dreht sich um, und es wird dunkel.', 'g');
K('vb_nein', 'Nein.', 1, 'B', '{n} festen Block. In diesem Zug keine Angriffe mehr.', { n: 6, nach: c => { stein(c.n); C.ruhig = true; } }, { n: 9 }, 'Nein.');
K('vb_nick', 'Nickerchen', 2, 'B', '{n} festen Block. Verlierst du bis zum nächsten Zug keine LP: heile 2.', { n: 7, nach: c => { stein(c.n); C.nick = 2; } }, { n: 10 }, 'Weckt mich, wenn sie müde sind.');
K('vb_abst', 'Abstützen', 0, 'F', 'Zahle 3 Block: ziehe {n}.', { n: 2, geht: 3, nach: c => { if (zahl(3)) drawCards(c.n); } }, { n: 3 }, 'An der Wand. Die Wand hat es fast geschafft.', 'xh');
K('vb_moos', 'Moos kratzen', 0, 'F', 'Einmal pro Zug: Zahle {p} Block: +1 Energie, ziehe 1.', { p: 3, nach: c => { if (!C.moos && zahl(c.p)) { C.energy++; drawCards(1); C.moos = true; } } }, { p: 2 }, 'Links. Tiefer. Ja. Da.', 'xh');
K('vb_brot', 'Brors Brotkanten', 0, 'F', 'Ziehe 1. Heile {heal} LP. Einmalig.', { draw: 1, heal: 1, exhaust: true }, { heal: 3 }, 'Der Rest vom Laib fiel ihm beim Halten auf.');
K('vb_schulter', 'Brors Schulter', 1, 'B', '{n} festen Block. Alle Gegner 1 Schwäche.', { n: 2, weak: 1, weakAll: true, nach: c => stein(c.n) }, { n: 4 }, 'Er hat sich nur umgedreht.', 'g');
K('vb_maden', 'Maden zertreten', 1, 'A', '{dmg} Schaden an alle Gegner. Je Gegner 1 festen Block.', { dmg: 2, aoe: true, vor: () => stein(livingEnemies().length) }, { dmg: 4 }, 'Er meint die Plünderer. Glauben wir.', 'g');
K('vb_grab', 'Grabstein', 1, 'B', '{n} festen Block. Fällt ein Gegner, kommt diese Karte zurück auf die Hand.', { n: 4, nach: c => stein(c.n) }, { n: 6 }, 'Der Name fehlt noch. Nur Geduld.');
K('vb_klein', 'Kleiner Stein, großer Wurf', 1, 'A', '{dx} Schaden. Ab 8 festem Block: +{n}.', { dx: 3, n: 3, wert: c => c.dx + (C.stoneBlock >= 8 ? c.n : 0) }, { dx: 4, n: 5 }, 'Klein ist bei Bror ein Kürbis.');
K('vb_riese', 'Riesenschritt', 2, 'A', '{dmg} Schaden, 2 Schwäche.', { dmg: 5, weak: 2 }, { dmg: 8 }, 'Für ihn ein Schritt. Für den Wald ein Abschied.');
K('vb_kleine', 'Vor die Kleinen stellen', 2, 'B', 'Verdopple deinen festen Block (mindestens +6).', { nach: () => stein(Math.min(10, Math.max(6, C.stoneBlock))) }, { cost: 1 }, 'Dagny ging für ihn. Seitdem zählt er jeden Abend nach.');
K('vb_kruste', 'Frostkruste', 1, 'B', '{n} festen Block. Behalten. Jeden Zug auf der Hand: +1.', { n: 4, retain: true, nach: c => stein(c.n + (C.kruste || 0)) }, { n: 6 }, 'Er taut im Frühjahr. Falls es eins gibt.');
K('vb_ruhe', 'Ruhe des Berges', 1, 'S', 'Jeder feste Block, den du bekommst: +{amount}.', { amount: 1 }, { amount: 2 }, 'Er hat es nicht eilig. Seit zweihundert Jahren nicht.');
K('vb_stuhl', 'Der Stuhl war müde', 1, 'A', '{dx} Schaden. Zahle 2 Block: +{n} Schaden.', { dx: 3, n: 5, wert: c => c.dx + (C.stoneBlock + C.block >= 2 ? c.n : 0), nach: () => zahl(2) }, { dx: 5, n: 7 }, 'Er hat sich nur hingesetzt. Auf jemanden.');
K('vb_denken', 'Langsam denken', 1, 'F', 'Ziehe {draw}. {n} festen Block.', { draw: 2, n: 2, nach: c => stein(c.n) }, { n: 4 }, 'Moment.');
K('vb_schritt', 'Kleiner Schritt', 2, 'A', '{dmg} Schaden. Will das Ziel angreifen: {n} festen Block.', { dmg: 5, n: 5, vor: (c, t) => { if (t && intentDamage(t) > 0) stein(c.n); } }, { dmg: 7, n: 7 }, 'Für uns waren es elf.');
K('vb_darf', 'Darf ich mal?', 1, 'A', '{dmg} Schaden. Hast du höchstens 3 Block: {n} festen Block.', { dmg: 3, n: 3, vor: c => { if (C.stoneBlock + C.block <= 3) stein(c.n); } }, { dmg: 5, n: 4 }, 'Er hat gefragt. Das zählt.');
K('vb_ymir', 'Ymirs Knochen', 1, 'B', '{n} festen Block, dann verdopple ihn. Einmalig.', { n: 3, exhaust: true, nach: c => { stein(c.n); stein(C.stoneBlock); } }, { n: 5 }, 'Aus so etwas ist die Welt gemacht. Man merkt es.', 's');
K('vb_ahnen', 'Geduld der Ahnen', 2, 'S', 'Sofort und zu Beginn jedes Zuges: {amount} festen Block.', { amount: 3, nach: c => stein(c.amount) }, { amount: 5 }, 'Dreihundert knien noch. Einer ist aufgestanden.', 's');
gruppe('bror', 'Steinschlag');
K('vb_lawine', 'Lawine', 1, 'S', 'Immer wenn du festen Block bekommst: {amount} Schaden an einen Gegner.', { amount: 2 }, { amount: 3 }, 'Es fing mit einem Kiesel an. Er hieß Bror.', 'k');
K('vb_drauf', 'Aus Versehen draufgesetzt', 1, 'A', 'Zahle allen Block. Schaden = bezahlter Block + {n}.', { n: 6, wert: c => C.stoneBlock + C.block + c.n, nach: () => { C.stoneBlock = 0; C.block = 0; } }, { n: 9 }, 'Oh.', 'x');
K('vb_fels', 'Felswurf', 1, 'A', '{dmg} Schaden. {n} festen Block.', { dmg: 3, n: 2, nach: c => stein(c.n) }, { dmg: 6, n: 3 }, 'Hinter dem Loch, wo der Fels war, sitzt er jetzt.', 'g');
K('vb_sfaust', 'Steinfaust', 1, 'A', '{dmg} Schaden. Du bekommst so viel festen Block, wie sie beim Ziel zerschlägt (mindestens {n}).', { dmg: 6, n: 2, vor: (c, t) => { C.faust = t ? t.block : 0; }, nach: (c, t) => stein(Math.max(c.n, C.faust - (t ? t.block : 0))) }, { dmg: 8, n: 3 }, 'Er hat sie nicht geballt. Die ist so.');
K('vb_beben', 'Basalt-Beben', 1, 'A', '{d} Schaden, + dein fester Block. Danach verlierst du die Hälfte davon.', { d: 4, wert: c => c.d + C.stoneBlock, nach: () => { C.stoneBlock = Math.ceil(C.stoneBlock / 2); } }, { d: 7 }, 'Er hat aufgestampft, weil ihm kalt war.');
K('vb_kiesel', 'Kieselhagel', 1, 'A', '{dmg} Schaden, dreimal. Ab 8 festem Block: viermal.', { dmg: 1, treffer: () => C.stoneBlock >= 8 ? 4 : 3 }, { dmg: 2 }, 'Handvoll, sagt er. Seine Hand.', 'h');
K('vb_brocken', 'Der ganze Tisch', 2, 'A', '{dx} Schaden. Zahle bis zu 5 Block: je +2 Schaden.', { dx: 10, wert: c => c.dx + 2 * Math.min(5, C.stoneBlock + C.block), nach: () => { const h = P('vb_zeit') ? 3 : 5; const n = Math.min(h, C.stoneBlock + C.block), a = Math.min(C.block, n); C.block -= a; C.stoneBlock -= n - a; } }, { dx: 13 }, 'Mit Geschirr. Inga redet seitdem nicht mit ihm.');
K('vb_hinter', 'Hinterherwerfen', 0, 'A', '{dx} Schaden. Zahle 2 Block: +{n}.', { dx: 2, n: 3, wert: c => c.dx + (C.stoneBlock + C.block >= 2 ? c.n : 0), nach: () => zahl(2) }, { dx: 3, n: 5 }, 'Er hatte noch einen in der Tasche.', 'xh');
K('vb_rutsch', 'Erdrutsch', 2, 'A', 'Zahle allen Block. Alle Gegner erleiden so viel, + {n}.', { n: 8, aoe: true, wert: c => C.stoneBlock + C.block + c.n, nach: () => { C.stoneBlock = 0; C.block = 0; } }, { cost: 1 }, 'Es war erst nur ein Niesen.');
K('vb_locker', 'Der hier war locker', 1, 'B', '{n} festen Block. {d} Schaden an das Ziel.', { n: 3, d: 1, nach: c => { stein(c.n); const t = ziel(); if (t) hitEnemy(t, c.d, true); } }, { n: 5, d: 5 }, 'Stand vierzig Jahre. Bis Bror sich anlehnte.', 'g');
K('vb_tal', 'Das ganze Tal', 3, 'A', '{dx} Schaden an alle, + dein fester Block.', { dx: 6, aoe: true, wert: c => c.dx + C.stoneBlock }, { cost: 2 }, 'Schöne Aussicht. Gewesen.', 's');
K('vb_zeit', 'Berg ohne Zeit', 1, 'S', 'Sofort {n} festen Block. Mit Block bezahlen kostet nur die Hälfte.', { n: 4, nach: c => stein(c.n) }, { n: 8 }, 'Schulden bei einem Berg eilen nicht.', 'sx');
K('vb_roll', 'Der Berg rollt', 1, 'S', 'Jeder Angriff gibt dir 1 festen Block.', {}, { cost: 0 }, 'Langsam. Aber niemand hält ihn auf.');
gruppe('bror', 'Gegenschlag');
K('vb_berg', 'Der Berg wirft zurück', 1, 'S', 'Jede Block-Karte gibt dir Gegenschlag {amount} bis zu deinem nächsten Zug.', { amount: 2 }, { amount: 3 }, 'Er macht das nicht extra. Er ist nur hart.', 'k');
K('vb_kitz', 'Das kitzelt', 1, 'S', 'Der erste Treffer in jedem Gegnerzug kostet den Angreifer {amount} LP.', { amount: 3 }, { amount: 5 }, 'Hihi.');
K('vb_rauh', 'Raue Haut', 1, 'B', '{n} festen Block. Gegenschlag {g}. Greift dich im Gegnerzug niemand an: danach noch einmal {n}.', { n: 4, g: 1, nach: c => { stein(c.n); gz(c.g); C.rauh = c.n; } }, { n: 5, g: 2 }, 'Nicht streicheln. Haben schon andere versucht.', 'h');
K('vb_haut', 'Harte Haut', 1, 'B', '{n} festen Block. Gegenschlag {g}.', { n: 3, g: 1, nach: c => { stein(c.n); gz(c.g); } }, { n: 5, g: 2 }, 'Wer draufhaut, zählt danach seine Finger.', 'g');
K('vb_dage', 'Dagegenhalten', 1, 'A', '{dmg} Schaden. Gegenschlag {g}.', { dmg: 3, g: 2, nach: c => gz(c.g) }, { dmg: 6, g: 4 }, 'Er schiebt nicht. Er bleibt nur stehen.', 'g');
K('vb_komm', 'Komm nur', 1, 'F', 'Gegenschlag {g}. 2 festen Block. Ziehe 1.', { g: 5, draw: 1, n: 2, nach: c => { stein(c.n); gz(c.g); } }, { g: 7 }, 'Eine Einladung. Mit Kuchen wäre sie netter.');
K('vb_verg', 'Vergeltung', 1, 'A', '{dx} Schaden, +1 je Gegenschlag.', { dx: 5, wert: c => c.dx + dornen() }, { dx: 8 }, 'Er merkt sich alles. Er sagt es nur nie.', 'x');
K('vb_reiz', 'Ist das alles?', 0, 'F', 'Das Ziel schlägt im nächsten Gegnerzug um 1 stärker zu. Gegenschlag {g}.', { g: 3, nach: c => { const t = ziel(); if (t) { t.mut++; C.gereizt = t.i; } gz(c.g); } }, { g: 5 }, 'Ehrlich gefragt.');
K('vb_steh', 'Steh wie ein Fels', 2, 'B', '{n} festen Block. Gegenschlag {g}.', { n: 8, g: 3, nach: c => { stein(c.n); gz(c.g); } }, { n: 10, g: 5 }, 'Vögel nisten auf ihm. Er lässt sie.');
K('vb_dorn', 'Dornen im Moos', 1, 'B', '{n} festen Block. Gegenschlag +1 für den ganzen Kampf. Einmalig.', { n: 4, exhaust: true, nach: c => { stein(c.n); C.gs = (C.gs || 0) + 1; } }, { n: 7 }, 'Weich aussehen ist auch eine Falle.');
K('vb_ecken', 'Spitze Ecken', 0, 'F', 'Gegenschlag 1 bis zu deinem nächsten Zug. Zahlst du {p} Block, gilt er den ganzen Kampf. Einmalig.', { p: 3, exhaust: true, nach: c => { if (zahl(c.p)) C.gs = (C.gs || 0) + 1; else gz(1); } }, { p: 1 }, 'Umarmen auf eigene Gefahr.', 'xh');
K('vb_groll', 'Der Berg vergisst nicht', 1, 'S', '{s}Verlierst du durch einen Treffer LP: Gegenschlag +1 für den ganzen Kampf.', { s: '', g: 0, nach: c => { C.gs = (C.gs || 0) + c.g; gz(1); } }, { g: 1, s: 'Gegenschlag 1. ' }, 'Einer schuldet ihm noch einen Fisch. Seit 41 vor Ragnarök.', 's');
K('vb_hang', 'Der Hang schlägt zurück', 1, 'S', 'Gegenschlag {n} für den ganzen Kampf. Dein Gegenschlag trifft alle Gegner.', { n: 1, nach: c => { C.gs = (C.gs || 0) + c.n; } }, { n: 2 }, 'Einer hat geschubst. Alle haben etwas davon.', 'sx');
K('vb_kante', 'Alles an ihm ist Kante', 1, 'S', 'Gegenschlag 1 für den ganzen Kampf. Dein Gegenschlag zählt auch für deine Angriffe.', { nach: () => { C.gs = (C.gs || 0) + 1; } }, { cost: 0 }, 'Er wollte nur mal drücken.');

// ==================== RUNA · der Defekt ====================
// Automaten: k Klinge 2 Schaden, s Schildwächter 2 Block, l Läuterer (jeden dritten Einsatz 6 Schaden an alle)
gruppe('runa', 'Standard');
K('vr_schl', 'Schraubenschlüssel', 1, 'A', '{dmg} Schaden.', { dmg: 3 }, { dmg: 5 }, 'Neunzehner. Passt auf fast jeden Kopf.', '1');
K('vr_riegel', 'Riegel', 1, 'B', '{block} Block.', { block: 3 }, { block: 5 }, 'Zu ist zu.', '1');
K('vr_gschl', 'Großer Schlüssel', 1, 'A', '{dmg} Schaden.', { dmg: 4 }, { dmg: 7 }, 'Zweiunddreißiger. Passt auf jeden Kopf.', 'g');
K('vr_griegel', 'Doppelter Riegel', 1, 'B', '{block} Block.', { block: 4 }, { block: 7 }, 'Zu ist zu. Doppelt zu ist Verdandi.', 'g');
K('vr_stich', 'Erst ich, dann er', 1, 'A', '{dmg} Schaden. Stell einen Klingen-Automaten auf.', { dmg: 1, nach: () => stell('k') }, { dmg: 4 }, 'Sie hat ihm gezeigt, wie es geht.', 'g');
K('vr_klinge', 'Klingen-Automat', 1, 'F', 'Stell einen Klingen-Automaten auf. Er arbeitet sofort einmal.', { nach: () => { const a = stell('k'); wirke(a); } }, { cost: 0 }, 'Gestern wollte er uns noch töten. Er lernt schnell.');
K('vr_schild', 'Schildwächter', 1, 'B', 'Stell einen Schildwächter auf. {block} Block.', { block: 2, nach: () => stell('s') }, { block: 4 }, 'Er stellt sich vor alles. Auch vor die Suppe.', 'g');
K('vr_laeut', 'Läuterer', 1, 'F', 'Stell einen Läuterer auf. Ziehe {draw}.', { draw: 1, nach: () => stell('l') }, { draw: 2 }, 'Alle drei Züge wird es warm. Sehr warm.');
K('vr_beide', 'Beide Hände voll', 2, 'F', 'Stell einen Klingen-Automaten und einen Schildwächter auf. Einmalig.', { exhaust: true, nach: () => { stell('k'); stell('s'); } }, { cost: 1 }, 'Und den Schraubenzieher im Mund.');
K('vr_quote', 'Quote', 1, 'F', 'Ziehe {draw}. Leg dann 1 Handkarte bis Kampfende weg.', { draw: 3, nach: () => { C.quote = 'weg'; } }, { draw: 4 }, 'Eins von vier. Runa hat die Liste nie unterschrieben.', 'h');
K('vr_nach', 'Nachgerechnet', 1, 'F', 'Ziehe {draw}. Arbeiten drei Automaten: ziehe 1 mehr.', { draw: 2, nach: () => { if (au().length >= 3) drawCards(1); } }, { draw: 3 }, 'Ihr habt zu 31 Prozent recht.', 'h');
K('vr_kommt', 'Kommt hin', 1, 'B', '2 Block, + {n} für jeden Automaten.', { n: 1, blockF: c => 2 + c.n * au().length }, { n: 2 }, 'Plus minus zwei.');
K('vr_seit', 'Das habe ich kommen sehen', 1, 'B', '{block} Block. Will ein Gegner angreifen: +{n} Block, sonst ziehe 1.', { block: 2, n: 3, nach: c => { if (C.enemies.some(e => e.hp > 0 && intentDamage(e) > 0)) gainBlock(c.n); else drawCards(1); } }, { block: 3, n: 4 }, 'Seit Dienstag.');
K('vr_schraube', 'Eine Schraube zu viel', 0, 'F', 'Stell einen zufälligen Automaten auf. Einmalig.', { exhaust: true, nach: c => { stell('ksl'[Math.floor(rnd() * 3)]); if (c.isUp) drawCards(1); } }, {}, 'Die gehört da nicht hin. Lassen wir.');
K('vr_fehler', 'Ihr Fehler', 1, 'A', '{dmg} Schaden, 1 Schwäche. War er schon schwach: ziehe 1.', { dmg: 2, vor: (c, t) => { C.warschwach = t && t.weak > 0; }, weak: 1, nach: () => { if (C.warschwach) drawCards(1); } }, { dmg: 4 }, 'Ich habe ihn angestrichen.');
K('vr_nadel', 'Nadelstich', 0, 'A', '{dx} Schaden. Arbeitet ein Klingen-Automat: +2.', { dx: 2, wert: c => c.dx + (au().some(a => a.a === 'k') ? 2 : 0) }, { dx: 4 }, 'Nur zum Testen.');
K('vr_gegen', 'Gegenprobe', 1, 'A', '{dmg} Schaden. Arbeiten zwei gleiche Automaten: ziehe 1.', { dmg: 4, nach: () => { const a = au().map(x => x.a); if (new Set(a).size < a.length) drawCards(1); } }, { dmg: 6 }, 'Einmal ist Zufall. Zweimal ist Runa.', 'h');
K('vr_spule', 'Hoppla, die Spule', 2, 'A', '{dmg} Schaden. Stell einen Klingen-Automaten auf.', { dmg: 6, nach: () => stell('k') }, { dmg: 9 }, 'Vierzig Kilo Draht. Von oben.');
K('vr_aufr', 'Wer hat hier aufgeräumt?', 1, 'B', '{block} Block. Arbeitet höchstens ein Automat: +{n}.', { block: 4, n: 2, vor: c => { if (au().length <= 1) gainBlock(c.n); } }, { block: 5, n: 4 }, 'Es war niemand. Es war Bror.', 'h');
K('vr_takt', 'Uhrwerk-Takt', 0, 'F', '+1 Energie, ziehe {draw}. Einmalig.', { energy: 1, draw: 1, exhaust: true }, { draw: 2 }, 'Tick. Der Rest kommt gleich.');
K('vr_alle', 'Alle mal herhören', 1, 'F', 'Alle Automaten arbeiten sofort einmal. Ziehe 1.', { draw: 1, nach: () => arbeiten() }, { cost: 0 }, 'Keiner hört. Aber alle arbeiten.', 'x');
K('vr_ersatz', 'Ersatzteile', 0, 'F', 'Zerlege deinen ältesten Automaten: ziehe {n}, +1 Energie. Ohne Automaten: ziehe 1. Einmalig.', { n: 1, exhaust: true, nach: c => { if (au().length) { au().shift(); drawCards(c.n); C.energy++; } else drawCards(1); } }, { n: 2 }, 'Er hat nichts gespürt. Er hat nur kurz geguckt.', 'xh');
K('vr_voll', 'Voll besetzt', 2, 'F', 'Fülle alle freien Plätze: Klinge, Schildwächter, Läuterer. Einmalig.', { exhaust: true, nach: () => { for (const a of 'kslksl') { if (au().length >= plaetze()) break; stell(a); } } }, { cost: 1 }, 'So sah der Spiegel-See aus. Nur andersherum.', 's');
K('vr_anbau', 'Anbau', 1, 'S', 'Platz für einen Automaten mehr. Stell {k} auf.', { k: 'einen Klingen-Automaten', nach: c => { stell('k'); if (c.isUp) stell('s'); } }, { k: 'Klinge und Schildwächter' }, 'Die Statik ist eine Meinung.', 's');
gruppe('runa', 'Verbunden');
K('vr_fest', 'Fester Bund', 1, 'S', 'Verbinde zwei Gegner. Ist nur einer da: verbinde ihn mit dir. Geteilter Schaden +{amount}.', { amount: 3, nach: () => binde('g') }, { amount: 4 }, 'Niemand hat gefragt. So ist das mit Familie.', 'k');
K('vr_zwei', 'Ihr zwei kennt euch?', 1, 'F', 'Verbinde zwei Gegner. Ist nur einer da: verbinde ihn mit dir. Ziehe {draw}.', { draw: 2, nach: () => binde('g') }, { draw: 3 }, 'Jetzt schon.');
K('vr_leid', 'Geteiltes Leid', 1, 'A', 'Verbinde zwei Gegner. Ist nur einer da: verbinde ihn mit dir. {dmg} Schaden.', { dmg: 7, vor: () => binde('g') }, { dmg: 9 }, 'Ist doppeltes Leid. Sie hat es ausgerechnet.');
K('vr_leine', 'An die Leine', 1, 'A', '{dmg} Schaden. Verbinde dich mit dem Ziel.', { dmg: 3, nach: () => binde('i') }, { dmg: 6 }, 'Wer hier wen führt, klärt sich noch.', 'g');
K('vr_mit', 'Mitgehangen', 1, 'B', '{block} Block. Verbinde dich mit dem Ziel.', { block: 4, nach: () => binde('i') }, { block: 7 }, 'Mitgefangen kommt später.', 'g');
K('vr_spiegel', 'Wie du mir', 1, 'F', 'Verbinde dich mit dem Ziel. Bis zu deinem nächsten Zug verliert es auch LP für Schaden, den du blockst.', { nach: () => { binde('i'); C.spiegel = true; } }, { cost: 0 }, 'Der zweite Teil des Satzes ist länger.', 'xh');
K('vr_treib', 'Angestiftet', 1, 'F', 'Stell einen Klingen-Automaten auf und verbinde ihn mit dem Ziel.', { nach: () => { const a = stell('k'); binde('a', a); } }, { cost: 0 }, 'Jedes Mal, wenn er zuhaut, haut etwas zurück.', 'h');
K('vr_wache', 'Auf Zuruf', 1, 'B', 'Stell einen Schildwächter auf und verbinde ihn mit dem Ziel. Er arbeitet sofort{w}.', { w: ' einmal', n: 1, nach: c => { const a = stell('s'); binde('a', a); for (let i = 0; i < c.n; i++) wirke(a); } }, { w: ' zweimal', n: 2 }, 'Er hört nur auf den Feind. Praktisch.', 'h');
K('vr_schwach', 'Schlechter Einfluss', 1, 'A', '{dmg} Schaden, 2 Schwäche. Wer verbunden ist, bekommt sie auch.', { dmg: 6, weak: 2, nach: () => { const o = partner(ziel()); if (o) applyEnemyStatus(o, 'weak', 2); } }, { dmg: 8 }, 'Der eine gähnt. Der andere auch.');
K('vr_imtakt', 'Im Takt', 1, 'S', 'Bei deinem ersten Angriff in jedem Zug arbeitet dein ältester Automat mit{w}.', { w: '', nach: c => { if (!au().length) stell('k'); if (c.isUp) stell('s'); } }, { w: '. Stell einen Schildwächter auf' }, 'Eins, zwei, zuschlagen, vier.');
K('vr_trenn', 'Trennung', 1, 'A', '{dx} Schaden. Beende deinen Bund: Der verbundene Gegner verliert {n} LP.', { dx: 4, n: 13, wert: c => c.dx, vor: (c, t) => { const o = partner(t) || (C.bund && t); if (C.bund) { C.bund = null; C.bund2 = null; if (o && o.hp > 0) hitEnemy(o, c.n, true); } } }, { dx: 5, n: 18 }, 'Manche gehen erst auseinander, wenn man zieht.', 'x');
K('vr_zweiter', 'Zweiter Bund', 1, 'S', 'Du darfst zwei Bünde haben. Verbinde sofort zwei Gegner und dich mit einem davon.{w}', { w: '', nach: () => { binde('i'); binde('g'); } }, { draw: 2, w: ' Ziehe 2.' }, 'Jetzt wird es kompliziert. Also gemütlich.', 'sx');
K('vr_tod', 'Bis in den Tod', 2, 'F', 'Verbinde zwei Gegner. Fällt einer, verliert der andere {n} LP. Ist nur einer da: {n} Schaden.', { n: 9, nach: c => { const l = livingEnemies(); if (l.length === 1) return hitEnemy(l[0], c.n, true); binde('g'); C.tod = c.n; } }, { n: 13 }, 'Das stand im Kleingedruckten.', 's');
K('vr_band', 'Rotes Band', 1, 'S', 'Verbinde. Jede Block-Karte kostet alle Verbundenen 1 LP.', { nach: () => binde('g') }, { cost: 0 }, 'Sie zieht daran. Irgendwo fällt einer um.');
gruppe('runa', 'Aufrüsten');
K('vr_wart', 'Laufende Wartung', 1, 'S', 'Sofort und zu Beginn jedes Zuges: Dein ältester Automat bekommt Bonus +1{w}.', { w: '', nach: c => { if (!au().length) stell('k'); staerke(au()[0], c.isUp ? 2 : 1); } }, { w: ', das erste Mal +2' }, 'Ein bisschen Öl. Ein bisschen Drohen.', 'k');
K('vr_nachz', 'Fester anziehen', 1, 'F', 'Ein Automat bekommt Bonus +{n} und arbeitet sofort.', { n: 2, nach: c => { if (!au().length) stell('k'); const a = bester(); staerke(a, c.n); wirke(a); } }, { n: 3 }, 'Nach fest kommt ab. Sagt Odd. Odd irrt.');
K('vr_klinge2', 'Zweite Schneide', 1, 'A', '{dmg} Schaden. Ein Klingen-Automat bekommt Bonus +1. Hast du keinen: stell einen auf.', { dmg: 3, nach: () => { const a = au().find(x => x.a === 'k'); if (a) staerke(a, 1); else stell('k'); } }, { dmg: 7 }, 'Die erste war einsam.', 'g');
K('vr_blech', 'Dickeres Blech', 1, 'B', '{block} Block. Ein Schildwächter bekommt Bonus +1. Hast du keinen: stell einen auf.', { block: 2, nach: () => { const a = au().find(x => x.a === 's'); if (a) staerke(a, 1); else stell('s'); } }, { block: 4 }, 'Von einem Schlitten, den niemand vermissen wird.', 'g');
K('vr_kohle', 'Mehr Kohle', 1, 'F', 'Dein Läuterer rückt {n} Einsätze vor, beim dritten feuert er. Hast du keinen: stell vorher einen auf.', { n: 2, nach: c => { let a = au().find(x => x.a === 'l'); if (!a) a = stell('l'); for (let i = 0; i < c.n; i++) wirke(a); } }, { n: 3 }, 'Die Flamme im Kopf mag das. Glauben wir.');
K('vr_eins', 'Aus zwei mach eins', 1, 'F', 'Zerlege deinen schwächsten Automaten. Dein bester bekommt Bonus +{n}. Ziehe 1. Hast du nur einen: Er bekommt Bonus +1.', { n: 4, draw: 1, nach: c => { if (au().length < 2) { if (!au().length) stell('k'); return staerke(au()[0], 1); } const s = au().slice().sort((a, b) => a.w - b.w)[0]; au().splice(au().indexOf(s), 1); staerke(bester(), c.n); } }, { n: 6 }, 'Übrig blieb eine Schraube. Immer.', 'xh');
K('vr_wucht', 'Mit Nachdruck', 1, 'A', '{dx} Schaden, + 2 je Bonus deines besten Automaten.', { dx: 6, wert: c => c.dx + 2 * (au().length ? bester().w : 0) }, { dx: 9 }, 'Sie hat ihn einfach geworfen.', 'x');
K('vr_dahinter', 'Dahinter ist es warm', 1, 'B', '{n} Block, + 1 je Bonus deiner Automaten.', { n: 5, blockF: c => c.n + au().reduce((a, x) => a + x.w, 0) }, { n: 7 }, 'Der Motor läuft. Die Kinder sitzen schon da.');
K('vr_probe', 'Probelauf', 0, 'F', 'Dein bester Automat arbeitet sofort. Ohne Automaten: ziehe 1.', { nach: c => { if (au().length) wirke(bester()); else drawCards(1); if (c.isUp) drawCards(1); } }, {}, 'Bitte alle hinter die Linie. Weiter. Ja, auch du.', 'xh');
K('vr_hand', 'Handbuch gelesen', 1, 'S', 'Stell einen Klingen-Automaten auf. Jeder neue Automat bekommt Bonus +{amount}.', { amount: 1, nach: () => stell('k') }, { amount: 2 }, 'Seite 4 fehlte. Seite 4 war die Bremse.');
K('vr_meister', 'Meisterstück', 2, 'F', 'Verdopple den Bonus deines besten Automaten (mindestens +3). Einmalig.', { exhaust: true, nach: () => { if (!au().length) stell('k'); const a = bester(); staerke(a, Math.max(3, a.w)); } }, { cost: 1 }, 'Es hat jetzt einen Namen. Das macht es schwerer.', 's');
K('vr_serie', 'Serienreife', 2, 'S', 'Deine Automaten arbeiten auch zu Beginn deines Zuges.', { nach: () => { if (!au().length) stell('k'); } }, { cost: 1 }, 'Verdandi hätte daraus ein Heer gemacht. Runa macht Feierabend.', 's');
K('vr_werk', 'Alles ist Werkzeug', 1, 'S', 'Jeder Angriff gibt deinem besten Automaten Bonus +1.', { nach: () => { if (!au().length) stell('k'); } }, { cost: 0 }, 'Auch der Löffel. Gerade der Löffel.');

// ==================== YLVA · die Stille ====================
gruppe('ylva', 'Standard');
K('vy_schuss', 'Armbrustschuss', 1, 'A', '{dmg} Schaden.', { dmg: 3 }, { dmg: 5 }, 'Einer reicht. Meistens.', '1');
K('vy_ducken', 'Ducken', 1, 'B', '{block} Block.', { block: 3 }, { block: 5 }, 'Klein sein ist auch ein Talent.', '1');
K('vy_gschuss', 'Fester Schuss', 1, 'A', '{dmg} Schaden.', { dmg: 4 }, { dmg: 7 }, 'Zwei Kurbeln mehr.', 'z');   // S-79 (28.12.2026): raus aus dem Vorrat, war nur die Startkarte mit einem Punkt mehr
K('vy_gduck', 'Tief ducken', 1, 'B', '{block} Block.', { block: 4 }, { block: 7 }, 'Nase im Schnee, Kopf dran.', 'z');   // S-79 (28.12.2026): raus aus dem Vorrat, war nur die Startkarte mit einem Punkt mehr
K('vy_glut', 'In die Glut', 1, 'B', '{block} Block. Opfere 1: +1 Energie.', { block: 4, nach: () => { if (opfer()) C.energy++; } }, { block: 6 }, 'Alles brennt. Man muss nur entscheiden, wann.');
K('vy_punkt', '…', 0, 'F', 'Opfere 1: ziehe {n}.', { n: 2, nach: c => { if (opfer()) drawCards(c.n); else drawCards(1); } }, { n: 3 }, '…', 'xh');
K('vy_sack', 'Kohlensack', 1, 'B', '{block} Block. Opfere 1: +{n} Block.', { block: 3, n: 4, nach: c => { if (opfer()) gainBlock(c.n); } }, { block: 4, n: 6 }, 'Weit weg vom Kessel heißt so ein Sack Erbe.', 'g');
K('vy_rest', 'Restwärme', 1, 'A', '{dx} Schaden. Opfere 1: +{n} Schaden.', { dx: 3, n: 4, vor: () => { C.restO = opfer(); }, wert: c => c.dx + ((C.imSpiel ? C.restO : C.hand.filter(x => CARDS[x.id].rarity !== 'token').length > 1) ? c.n : 0) }, { dx: 4, n: 6 }, 'Der letzte Rest ist immer der heißeste.', 'g');
K('vy_holz', 'Altes Holz', 1, 'B', '{block} Block. Wird sie geopfert: +1 Energie, ziehe 1.', { block: 4 }, { block: 6 }, 'War mal eine Wiege. Fragt nicht.', 'x');
K('vy_umb', 'Umbettung', 1, 'F', 'Opfere bis zu {n} Startkarten. Ziehe ebenso viele.', { n: 3, nach: c => { let k = 0; while (k < c.n && C.hand.some(x => rang(x) < 1)) { if (!opfer()) break; k++; } drawCards(k || 1); } }, { cost: 0 }, 'Die Kranken nach innen. Die Karten nach außen.', 'h');
K('vy_ball', 'Ballast abwerfen', 1, 'A', '{dmg} Schaden an alle Gegner. Opfere 1: noch einmal.', { dmg: 2, aoe: true, nach: c => { if (opfer()) livingEnemies().forEach(e => hitEnemy(e, dmgCalc(c.dmg, e, true))); } }, { dmg: 3 }, 'Was weg ist, zieht keiner mehr.');
K('vy_sten', 'Stens Handschlag', 1, 'B', '{block} Block. Hast du in diesem Zug geopfert: +1 Energie.', { block: 4, nach: () => { if (C.opferZug) C.energy++; } }, { block: 6 }, 'Drei Finger. Fester als andere mit fünf.', 'xh');
K('vy_spur', 'Spur lesen', 1, 'F', 'Opfere 1. Ziehe {draw}.', { draw: 3, nach: () => opfer() }, { draw: 4 }, 'Zwei Mann, ein Hund, schlechte Laune.');
K('vy_waden', 'Wadenschuss', 1, 'A', '{dmg} Schaden. Will das Ziel angreifen: 3 Schwäche.', { dmg: 3, nach: (c, t) => { if (t && t.hp > 0 && intentDamage(t) > 0) applyEnemyStatus(t, 'weak', 3); } }, { dmg: 5 }, 'Er wollte noch etwas sagen. Dann musste er sich setzen.');
K('vy_doppel', 'Zwei auf einmal', 1, 'A', '{dx} Schaden. Fällt das Ziel, trifft der Schuss den nächsten mit 5.', { dx: 4, wert: c => c.dx, nach: (c, t) => { if (t && t.hp <= 0) { const o = ziel(); if (o) hitEnemy(o, 5, true); } } }, { dx: 6 }, 'Der Zweite hatte sich gerade gefreut.', 'z');
K('vy_kessel', 'Kesselglut', 1, 'S', 'Einmal pro Zug, wenn du opferst: {amount} Schaden an das Ziel, +2 je Energie der geopferten Karte.', { amount: 2 }, { amount: 4 }, 'Kessel drei. Der kälteste. Ihrer.');
K('vy_mantel', 'Eiserner Mantel', 1, 'S', 'Sofort {amount} Block. Opferst du eine Block-Karte: {n} Block, sonst 1.', { amount: 3, n: 4, nach: c => gainBlock(c.amount) }, { amount: 6 }, 'Von ihrer Mutter. Zwei Nummern zu groß.');
K('vy_decke', 'Marens Decke', 1, 'B', '{block} Block. Heile {heal} LP. Einmalig.', { block: 5, heal: 2, exhaust: true }, { block: 7, heal: 3 }, 'Sie kratzt. Beide kratzen.');
K('vy_nach', 'Nachladen', 1, 'F', 'Sieh dir 3 Karten vom Schlitten an. Nimm 1 davon. Ziehe {draw}.', { n: 1, draw: 1, nach: c => nachschub(c.n) }, { draw: 2 }, 'Irgendwo hier war doch … ah. Eine Socke.', 'h');
K('vy_weit', 'Weiter Schuss', 1, 'A', '{dx} Schaden. Behalten. Jeden Zug auf der Hand: +3.', { dx: 4, retain: true, wert: c => c.dx + 3 * (C.weit || 0) }, { dx: 7 }, 'Er hat sie nie gesehen. Sie ihn schon.');
K('vy_flick', 'Stens Flickwerk', 1, 'F', 'Verbessere alle Handkarten für diesen Kampf. Einmalig.', { exhaust: true, nach: () => C.hand.forEach(x => { x.up = true; }) }, { cost: 0 }, 'Hält nicht schön. Hält.', 'h');
K('vy_retten', 'Ich darf nur einen retten', 0, 'F', 'Wähle 1 Handkarte: Sie kostet 0 und wirkt zweimal. Opfere den Rest. Einmalig.', { exhaust: true, nach: () => { while (C.hand.length > 1 && opfer()); const x = C.rette && C.hand.includes(C.rette) ? C.rette : C.hand[0]; if (x) { x.frei = true; x.doppelt = true; } C.rette = undefined; } }, { retain: true }, 'Pelle.', 'sx');
K('vy_raus', 'Alles muss raus', 1, 'S', '{s}Opferst du eine Karte, ziehst du eine.', { s: '' }, { draw: 2, s: 'Ziehe 2. ' }, 'Der Schlitten wird leichter. Sonst nichts.', 's');
// S-76 (27.12.2026): je Gruppe zwei seltene mehr, fünf Belohnungen brauchen Auswahl. [Story] Namen und Sprüche sind Arbeitstexte
K('vy_asche', 'Nichts verkommt', 2, 'S', 'Zu Beginn jedes Zuges kommt deine beste geopferte Karte zurück auf die Hand. Sie kostet dann 0.', {}, { cost: 1 }, 'In Kessel drei gibt es jede Suppe zweimal.', 's');
K('vy_feuer', 'Alles ins Feuer', 1, 'A', 'Opfere deine ganze Hand, nur Pfeile nicht. Je Karte {dx} Schaden an alle Gegner. Ziehe ebenso viele.', { dx: 3, wert: c => c.dx * (C.imSpiel ? C.feuerN || 0 : Math.max(0, C.hand.filter(x => CARDS[x.id].rarity !== 'token').length - 1)), vor: () => { let k = 0; while (opfer()) k++; C.feuerN = k; }, nach: () => drawCards(C.feuerN || 0), aoe: true }, { dx: 4 }, 'Auch der Stuhl. Er hat sowieso gequietscht.', 's');
gruppe('ylva', 'Bolzen');
K('vy_spaene', 'Es fallen Späne', 1, 'S', '{n} Pfeile auf die Hand. Jede geopferte Karte gibt dir 1 Pfeil.', { n: 2, nach: c => bolzen(c.n) }, { n: 3 }, 'Aus allem wird ein Pfeil, wenn man lange genug schnitzt.', 'k');
K('vy_zwei', 'Zwei Pfeile', 0, 'F', '2 Pfeile auf die Hand.{w}', { w: '', nach: () => bolzen(2) }, { draw: 1, w: ' Ziehe 1.' }, 'Falls der erste sich allein fühlt.');
K('vy_daneben', 'Daneben', 1, 'F', '3 Pfeile mit je {n} Schaden auf die Hand. Sie treffen zufällige Gegner.', { n: 3, nach: c => { for (let i = 0; i < 3 && C.hand.length < HAND_MAX; i++) C.hand.push({ id: c.isUp ? 'vy_b5' : 'vy_b3', up: false }); } }, { n: 4 }, 'Das war Absicht.', 'z');
// Kombi-Karten (S-79, Schritt 3, vom Entwickler ausgewählt am 28.12.2026). [Story] Namen und Sprüche sind Arbeitstexte
K('vy_opferpfeil', 'Brandpfeile', 1, 'F', 'Opfere 1: {n} Pfeile auf die Hand, je +1 Schaden pro Energie der geopferten Karte (höchstens +2).', { n: 3, nach: c => { if (!opfer()) return; const k = C.asche[C.asche.length - 1], m = Math.max(0, Math.min(2, (cardDef(k) || {}).cost || 0)); for (let i = 0; i < c.n && C.hand.length < HAND_MAX; i++) C.hand.push({ id: ['vy_b', 'vy_bo1', 'vy_bo2'][m], up: false }); } }, { n: 4 }, 'Das Stuhlbein flog erstaunlich gerade.');
K('vy_lauf', 'Schuss im Laufen', 1, 'A', '{dmg} Schaden. 1 Pfeil.', { dmg: 3, nach: () => bolzen(1) }, { dmg: 7 }, 'Stehenbleiben ist etwas für Leute mit Mantel.', 'g');
K('vy_deck', 'In Deckung', 1, 'B', '{block} Block. 1 Pfeil.', { block: 3, nach: () => bolzen(1) }, { block: 6 }, 'Der Stein war zuerst da. Sie hat ihn überredet.', 'g');
K('vy_rutsch', 'Rutschen und schießen', 0, 'A', '{dmg} Schaden. War davor ein Pfeil: ziehe 1.', { dmg: 2, nach: () => { if ((C.vorher || '').startsWith('vy_b') && CARDS[C.vorher].rarity === 'token') drawCards(1); } }, { dmg: 4 }, 'Elegant sah es nicht aus. Es sah niemand.', 'h');
K('vy_egil', 'Egils Schule', 1, 'S', '{n} Pfeile auf die Hand. Pfeile machen +1 Schaden.', { amount: 1, n: 3, nach: c => bolzen(c.n) }, { n: 5 }, 'Lektion eins: atmen. Lektion zwei: nicht mehr atmen.');
K('vy_voll', 'Voller Köcher', 1, 'S', '1 Pfeil auf die Hand. Zu Beginn jedes Zuges: {amount} Pfeile, +1 je Energie, die im letzten Zug übrig blieb.', { amount: 1, nach: () => bolzen(1) }, { amount: 2 }, 'Er wird nie leer. Das macht den anderen Angst.');
K('vy_sechs', 'Der sechste Schuss', 1, 'A', '{dx} Schaden, + {n} für jeden Angriff davor in diesem Zug (höchstens 5).', { dx: 3, n: 2, wert: c => c.dx + c.n * Math.min(5, C.angr || 0) }, { n: 3 }, 'Bei fünf haben sie angefangen, sich zu freuen.', 'xh');
K('vy_noch', 'War noch was?', 0, 'F', '1 Pfeil auf die Hand. Hast du in diesem Zug schon 2 verschossen: ziehe {n}. Einmalig.', { n: 2, exhaust: true, nach: c => { bolzen(1); if ((C.bolzZug || 0) >= 2) drawCards(c.n); } }, { n: 3 }, 'Sie hat nicht einmal hingesehen.', 'h');
K('vy_hagel', 'Pfeilhagel', 2, 'F', 'Ein Pfeil für jede Karte in deiner Ablage (mindestens 4, höchstens {n}). Einmalig.', { n: 8, exhaust: true, nach: c => bolzen(Math.max(4, Math.min(c.n, C.discard.length))) }, { cost: 1 }, 'Alles, was wir mitgeschleppt haben. Wofür sonst.', 's');
K('vy_best', 'Die beste Schützin', 1, 'S', '{n} Pfeile auf die Hand. Dein erster Pfeil in jedem Zug macht dreifachen Schaden.', { n: 1, nach: c => bolzen(c.n) }, { n: 3 }, 'Sie hat es nie gesagt. Sie hat nur nie widersprochen.', 'sx');
K('vy_werk', 'Pfeile aus dem Ärmel', 1, 'S', 'Jede Block-Karte gibt dir 1 Pfeil.', {}, { cost: 0 }, 'Der Mantel hat elf Taschen. Zwei sind für Brot.');
K('vy_sehne', 'Neue Sehne', 1, 'S', '1 Pfeil auf die Hand. Jeder {amount}. Pfeil in einem Zug: +1 Energie, ziehe 1.', { amount: 3, nach: () => bolzen(1) }, { cost: 0 }, 'Die alte riss beim dritten Schuss. Die neue wird da erst warm.', 's');   // verbessert nicht mehr jeder 2. Pfeil: Ab da liefen Züge von selbst (sts-veteran, 28.12.2026)
K('vy_buendel', 'Alle auf einmal', 1, 'A', '{dx} Schaden, + {n} je Pfeil auf der Hand. Die Pfeile sind danach weg.', { dx: 5, n: 5, wert: c => c.dx + c.n * C.hand.filter(x => CARDS[x.id].rarity === 'token').length, nach: () => { C.hand = C.hand.filter(x => CARDS[x.id].rarity !== 'token'); } }, { n: 7 }, 'Welcher ihn traf, weiß keiner. Er auch nicht mehr.', 's');
gruppe('ylva', 'Frost');
K('vy_kalt', 'Kalter Kessel', 1, 'S', '{amount} Frost. Jede geopferte Karte: {amount} Frost auf einen Gegner.', { amount: 3, nach: c => fr(c.amount) }, { amount: 4 }, 'Auch Kälte kann man einheizen.', 'k');
K('vy_spitze', 'Kalte Spitze', 1, 'A', '{dmg} Schaden, {f} Frost.', { dmg: 3, f: 3, nach: (c, t) => frz(t, c.f) }, { dmg: 4, f: 5 }, 'Erst sticht es. Dann merkt man nichts mehr. Das ist schlecht.', 'g');
K('vy_reif', 'Rauer Reif', 1, 'F', '{f} Frost. Will das Ziel nicht angreifen: {g} Frost.', { f: 4, g: 8, nach: c => { const t = ziel(); if (t) frz(t, intentDamage(t) > 0 ? c.f : c.g); } }, { f: 6, g: 11 }, 'Hübsch, sagte er. Dann sagte er nichts mehr.');
K('vy_loch', 'Schneeloch', 1, 'B', '{block} Block, {f} Frost.', { block: 4, f: 3, nach: c => fr(c.f) }, { block: 6, f: 5 }, 'Drinnen null Grad. Draußen wäre schlimmer.', 'g');
K('vy_atem', 'Atem anhalten', 0, 'B', '{block} Block. Hat das Ziel Frost: ziehe 1.', { block: 3, nach: () => { const t = ziel(); if (t && t.frost > 0) drawCards(1); } }, { block: 5 }, 'Er sieht dich nur, wenn du dampfst.');
K('vy_split', 'Eissplitter', 1, 'A', '{dmg} Schaden und 2 Frost an alle, 4 Frost an Gegner, die schon Frost haben.', { dmg: 1, aoe: true, nach: () => livingEnemies().forEach(e => applyEnemyStatus(e, 'frost', e.frost > 0 ? 4 : 2)) }, { dmg: 2 }, 'Für jeden etwas dabei.');
K('vy_warte', 'Ich warte', 1, 'F', 'Verdopple den Frost des Ziels (mindestens +3). Ziehe {draw}. Einmalig.', { exhaust: true, draw: 1, nach: () => { const t = ziel(); if (t) applyEnemyStatus(t, 'frost', Math.max(3, t.frost)); } }, { draw: 3 }, 'Hab Zeit.', 'xh');
K('vy_steckt', 'Ansteckende Kälte', 1, 'S', 'Alle Gegner {n} Frost. Stirbt ein Gegner, geht sein Frost auf die anderen über.', { power: 'ansteckend', n: 3, nach: c => livingEnemies().forEach(e => applyEnemyStatus(e, 'frost', c.n)) }, { n: 5 }, 'Er hat noch gewunken.');
K('vy_dampf', 'Dampfstoß', 1, 'A', '{dx} Schaden, + den Frost des Ziels. Der Frost bleibt.', { dx: 4, wert: (c, t) => c.dx + (t ? t.frost : 0) }, { dx: 7 }, 'Heiß auf kalt. Maren hat davor gewarnt.', 'x');
K('vy_still', 'Stiller Winter', 2, 'B', '{block} Block. Alle Gegner 1 Frost und 1 Schwäche.', { block: 7, nach: () => livingEnemies().forEach(e => { applyEnemyStatus(e, 'frost', 1); applyEnemyStatus(e, 'weak', 1); }) }, { block: 10 }, 'Kein Laut. Nicht mal der Wind traut sich.');
K('vy_ewig', 'Ewiger Winter', 2, 'S', 'Alle Gegner 4 Frost. Frost nimmt nur noch jeden zweiten Zug ab.', { power: 'ewig', nach: () => livingEnemies().forEach(e => applyEnemyStatus(e, 'frost', 4)) }, { cost: 1 }, 'Vierzig Jahre. Man gewöhnt sich nicht.', 's');
K('vy_erfr', 'Erfrieren', 2, 'F', '3 Frost. Ist der Frost mindestens halb so hoch wie seine LP, fällt der Gegner (mit zweitem Leben nur bis zur Hälfte). Boss: 2 Schaden je Frost.', { nach: () => { const t = ziel(); if (!t) return; applyEnemyStatus(t, 'frost', 3); if (C.isBoss) hitEnemy(t, 2 * t.frost, true, true); else if (t.frost >= t.hp / 2) hitEnemy(t, t.hp + t.block, true, true); } }, { cost: 1 }, 'Am Ende ist es ganz warm. Sagt man.', 'sxh');
K('vy_tief', 'Es wird nicht wärmer', 2, 'S', 'Sofort und zu Beginn jedes Zuges: alle Gegner {amount} Frost.', { amount: 3, nach: c => livingEnemies().forEach(e => applyEnemyStatus(e, 'frost', c.amount)) }, { amount: 4 }, 'Morgen auch nicht. Wir haben nachgesehen.', 's');
K('vy_bruch', 'Das Eis bricht', 1, 'A', '{dx} Schaden an alle Gegner, +1 je Frost deines Ziels. Dessen Frost ist danach weg.', { dx: 5, aoe: true, vor: () => { C.eisT = ziel(); C.eisF = C.eisT ? C.eisT.frost || 0 : 0; }, wert: c => { const t = ziel(); return c.dx + (C.imSpiel ? C.eisF || 0 : t ? t.frost || 0 : 0); }, nach: () => { if (C.eisT) C.eisT.frost = 0; } }, { dx: 9 }, 'Erst knackt es. Dann sehen alle nach unten.', 's');   // sts-veteran, 29.12.2026: mit doppeltem Frost 27 an alle, der Kampf am Stumpf endete in Zug 2
// Bolzen, zählt nicht zu den 180
K('vy_hauch', 'Eiskalte Hände', 1, 'S', 'Jeder Angriff gibt dem Ziel 1 Frost.', {}, { cost: 0 }, 'Handschuhe gab es nur nah am Kessel.');
K('vy_sproede', 'Spröde', 1, 'S', 'Alle Gegner {n} Frost. 1 Pfeil auf die Hand. Pfeile: +1 Schaden je 2 Frost des Ziels (höchstens +{amount}).', { n: 3, amount: 2, nach: c => { livingEnemies().forEach(e => applyEnemyStatus(e, 'frost', c.n)); bolzen(1); } }, { amount: 3 }, 'Kaltes Eisen bricht. Kalte Knochen auch.');   // S-79: Pfeile und Frost. Zählt nicht mit in „Die beste Schützin“
for (const [id, d, z] of [['vy_b', 2, 0], ['vy_b3', 3, 1], ['vy_b5', 4, 1], ['vy_bo1', 3, 0], ['vy_bo2', 4, 0]]) CARDS[id] = EK_FERTIG[id] = { name: 'Pfeil', cost: 0, type: 'Angriff', faction: 'niflheim', rarity: 'token', fl: '', text: () => d + ' Schaden.', up: {}, exhaust: true, ethereal: true, vor: () => { if (z) { const l = livingEnemies(); if (l.length) C.target = l[Math.floor(rnd() * l.length)].i; } }, wert: (c, t) => Math.min(P('vy_sproede'), Math.floor((t && t.frost || 0) / 2)) + (d + P('vy_egil') + ((C.bolzZug || 0) % 3 === 2 ? 2 : 0)) * (P('vy_best') && !C.bolzZug ? 3 : 1) };


V39.start = { bror: ['vb_faust', 'vb_faust', 'vb_faust', 'vb_ruecken', 'vb_ruecken', 'vb_ruecken'], runa: ['vr_schl', 'vr_schl', 'vr_schl', 'vr_riegel', 'vr_riegel', 'vr_riegel'], ylva: ['vy_schuss', 'vy_schuss', 'vy_schuss', 'vy_ducken', 'vy_ducken', 'vy_ducken'] };
V39.kern = { Steinschlag: ['vb_lawine', 'vb_fels', 'vb_beben'], Gegenschlag: ['vb_berg', 'vb_dage', 'vb_verg'], Verbunden: ['vr_fest', 'vr_leid', 'vr_mit'], 'Aufrüsten': ['vr_wart', 'vr_klinge2', 'vr_wucht'], Bolzen: ['vy_spaene', 'vy_zwei', 'vy_deck'], Frost: ['vy_kalt', 'vy_spitze', 'vy_loch'] };
V39.saga = { Steinschlag: 'vb_roll', Gegenschlag: 'vb_kante', Verbunden: 'vr_band', 'Aufrüsten': 'vr_werk', Bolzen: 'vy_werk', Frost: 'vy_hauch' };
V39.pool = g => V39.karten.filter(k => k.v === G.volk && k.g === g && !/[1sz]/.test(k.m) && (G.hard || !k.m.includes('h')) && !Object.values(V39.saga).includes(k.id)).map(k => k.id);
V39.seltene = g => V39.karten.filter(k => k.v === G.volk && k.g === g && k.m.includes('s')).map(k => k.id);
Object.assign(V39, { au, kraft, plaetze, buende, partner, dornen, opferZug });
})();

// S-49: Gegner tun in Akt I mehr als angreifen und blocken. Liegt nach kari-regeln.js über kampf-logik.js, ohne Bildschirm.
// AKTION[Typ](Gegner, Absicht) läuft im Gegnerzug. Neue Typen stehen nicht in ATTACK_INTENTS, sie zählen darum nirgends als Schaden.
// [Story] Alle Namen sind Arbeitstitel.
CARDS.rechnung = { id: 'rechnung', name: 'Rechnung', bild: 'zweite_rechnung', cost: 1, type: 'Ballast', faction: 'reise', rarity: 'ballast', exhaust: true, endInHand: 1, text: () => 'Einmalig. Am Zugende auf der Hand: 1 Schaden.', fl: 'Zahlbar sofort. Er wartet gern.' };
// Was der Gegner Besonderes tut, in einem Satz (Tippen auf den Gegner). [Story] Arbeitstexte
const inBr = s => typeof inBrising === 'function' ? inBrising(s) : s;
const AKTION_SATZ = {
  get pluenderer() { return inBr('Er klaut 2 Vorräte und flieht damit. Besiegst du ihn vorher, bekommst du sie wieder.'); },
  kesselhund: 'Er schnappt eine Karte aus deiner Ablage. Besiegst du ihn, springt sie auf deine Hand.',
  hundemeister: 'Er pfeift einen Hund herbei. Fällt er, läuft der Hund davon.',
  frostwolf: 'Rudel: Stirbt ein Wolf, bekommen die anderen Tiere Zorn +2.',
  schildwaechter: 'Er schläft drei Runden und bekommt in jeder Zorn +2. Triffst du ihn, wacht er auf und setzt einmal aus.',
  schuetze: 'Zielt er, trifft er doppelt. Ab deiner dritten Karte im Zug macht jede seinen Schuss um 3 schwächer.',
  laeuterer: 'Er löscht deine Hitze und bis zu 2 Zorn. Gib sie vorher aus.',
  sonde: 'Sie spinnt eine Karte auf deiner nächsten Hand ein. Triff die Sonde, dann ist die Karte frei.'
};
// Ansage über dem Gegner
const aktionAnsage = (it, e) => it.t === 'flieh' && e && !e.beute ? 'Flieht' : ({ klau: inBr('Klaut 2 Vorräte'), flieh: 'Flieht mit der Beute!', schnapp: 'Schnappt eine Karte', pfiff: 'Ruft einen Hund', heul: 'Heult · Tiere Zorn +1', schlaf: `Schläft${e ? ' noch ' + e.schlaf : ''} · Zorn +2`, oelen: 'Repariert 6', laeutern: 'Löscht Glut und Zorn', spinn: 'Spinnt eine Karte ein', schneid: `Schneidet ${aktW('schnitt')} Karten ab`, rechnung: 'Schreibt Rechnung' })[it.t];
const TIERE = ['kesselhund', 'spaeherhund', 'frostwolf'];
// Werte: Ausgewogen und Erzählung | Gnadenlos
const AKTW = { pump: [14, 24], ruf: [6, 10], schnitt: [2, 3], hand: [2, 4], quittung: [[11, 22], [17, 30]] }, aktW = k => AKTW[k][G.hard ? 1 : 0];
const RUF_LP = () => aktW('ruf');
const nimmZufall = L => L.length ? L.splice(Math.floor(rnd() * L.length), 1)[0] : null;
const echte = L => L.map((c, i) => i).filter(i => CARDS[L[i].id].type !== 'Ballast');
const RUDEL_ZORN = 2, FLINK = [3, 3], SCHLAF = 3, SCHLAF_ZORN = 2;   // [Wert] S-63, nach der Prüfung durch einen anderen Agenten. FLINK: ab der dritten Karte je 3
const wecke = e => { e.schlaf = 0; e.pattern = e.wach; delete e.wach; e.pIdx = 0; };
const AKTION = {
  schlaf(e) { e.mut += SCHLAF_ZORN; KAMPF_HOOKS.fx({ type: 'status', i: e.i, k: 'mut', v: SCHLAF_ZORN }); if (--e.schlaf <= 0) { clog(`${e.name} ist wach.`); wecke(e); e.pIdx = -1; } },
  klau(e) { const n = Math.min(2, G.supplies || 0); G.supplies -= n; e.beute = n; clog(`${e.name} schnappt sich ${n} Vorräte.`); KAMPF_HOOKS.fx({ type: 'raub' }); },
  flieh(e) { e.hp = 0; e.weg = true; clog(`${e.name} ist mit der Beute weg.`); },
  schnapp(e) { if (e.karte) return; const L = echte(C.discard); if (!L.length) return; e.karte = C.discard.splice(L[Math.floor(rnd() * L.length)], 1)[0]; clog(`${e.name} trägt „${cardDef(e.karte).name}“ davon.`); },
  pfiff(e) {
    const alt = C.enemies.find(x => x.ruf === e.i) || C.enemies.find(x => x.hp <= 0 && x.key === 'kesselhund');   // höchstens ein gerufener Hund je Hundemeister. Der Platz eines toten Hundes ist frei, sonst pfiff er im Hundelager immer vergeblich (sts-veteran, 28.12.2026)
    if (alt && alt.hp > 0 || livingEnemies().length >= 3 || !alt && C.enemies.length >= 3) return clog(`${e.name} pfeift. Keiner kommt mehr.`);
    const v = C.enemies[0], h = JSON.parse(JSON.stringify(v)), lp = RUF_LP();
    Object.assign(h, { key: 'kesselhund', bild: 'kesselhund', sprite: 'wolf', name: 'Gerufener Hund', i: alt ? alt.i : C.enemies.length, hp: lp, maxHp: lp, block: 0, vuln: 0, weak: 0, frost: 0, mut: 0, weg: false, aimed: false, acts: 0, phase: 1, phase2: null, pIdx: 0, ruf: e.i, skip: true, waechst: false,
      pattern: [{ t: 'atk', v: 2, n: 'Biss' }] });
    delete h.trait; delete h.traitText; delete h.aktSatz; delete h.karte; delete h.beute; delete h.hunger; delete h.schwach; delete h.offen; C.enemies[h.i] = h; clog(`${e.name} pfeift. Ein Hund kommt aus dem Schnee.`); },
  oelen(e) { const x = livingEnemies().filter(y => y !== e).sort((a, b) => (a.hp - a.maxHp) - (b.hp - b.maxHp))[0]; if (!x) { e.hp = Math.min(e.maxHp, e.hp + 6); return; } x.hp = Math.min(x.maxHp, x.hp + 6); clog(`${e.name} ölt ${x.name}: +6 LP.`); },   // Alternative zu läutern
  heul(e) { livingEnemies().filter(x => TIERE.includes(x.key)).forEach(x => { x.mut += 1; KAMPF_HOOKS.fx({ type: 'status', i: x.i, k: 'mut', v: 1 }); }); clog(`${e.name} heult. Jedes Tier: Zorn +1.`); },
  laeutern(e) { const h = C.heat, z = Math.min(2, Math.max(0, C.mut)); C.heat = 0; C.mut -= z; clog(`${e.name} läutert dich: Hitze −${h}${z ? `, Zorn −${z}` : ''}.`); },
  spinn(e) { C.spinn = e.i; clog(`${e.name} spinnt eine Karte ein.`); },
  schneid(e) { for (let k = 0; k < aktW('schnitt'); k++) { const st = C.draw.length + C.discard.length; if (st <= 8) break; const S = rnd() * st < C.draw.length ? C.draw : C.discard, c = nimmZufall(S); if (c) { C.exhaust.push(c); clog(`${e.name} schneidet „${cardDef(c).name}“ ab.`); } } },
  rechnung(e) { C.discard.push({ id: 'rechnung', up: false }); clog(`${e.name} legt dir eine Rechnung in die Ablage.`); }
};
const frei = e => { if (e.beute) { G.supplies += e.beute; clog(`Die Beute ist wieder da: +${e.beute} Vorräte.`); e.beute = 0; }
  if (e.karte) { (C.hand.length < HAND_MAX && !C.amEnde ? C.hand : C.discard).push(e.karte); clog(`„${cardDef(e.karte).name}“ gehört wieder dir.`); e.karte = null; }
  C.enemies.forEach(x => { if (x.ruf === e.i && x.hp > 0) { x.hp = 0; x.weg = true; clog(`${x.name} läuft davon.`); } }); };
const entspinne = () => { C.hand.concat(C.draw, C.discard).forEach(c => delete c.fest); };
// Wer tut was, ab welcher Station? Muster werden nach dem Skalieren gesetzt
function mitAktionen(cfg) {
  const s = G.station || 0, hat = k => cfg.enemies.includes(k);
  C.enemies.forEach(e => { const p = e.pattern, k = e.key; if (AKTION_SATZ[k] && !(k === 'pluenderer' && cfg.funke) && !(k === 'hundemeister' && (s < 2 || cfg.sleds))) e.aktSatz = AKTION_SATZ[k];
    if (k === 'pluenderer' && !cfg.funke) e.pattern = [p[0], { t: 'klau', v: 0, n: 'In die Vorräte greifen' }, { t: 'flieh', v: 0, n: 'Mit der Beute fliehen' }];
    if (k === 'kesselhund') e.pattern = [p[0], { t: 'schnapp', v: 0, n: 'Eine Karte schnappen' }, p[1]];
    if (k === 'hundemeister' && s >= 2 && !cfg.sleds) e.pattern = [p[0], { t: 'pfiff', v: 0, n: 'Hund herbeipfeifen' }, p[2]];
    if (k === 'frostwolf') { e.rudel = true; e.pattern = [p[0], { t: 'blk', v: 3, n: 'Umkreisen' }, p[1]]; }
    if (k === 'schuetze') { e.flink = true; e.pattern = [p[0], p[1], Object.assign({}, p[2], { v: p[2].v + 1 })]; }
    if (k === 'schildwaechter' && s <= 5 && !G.flags.akt2) { e.wach = [p[1], p[2], p[0]]; e.schlaf = SCHLAF; e.pattern = [{ t: 'schlaf', v: 0, n: 'Schläft' }]; }
    if (k === 'laeuterer') e.pattern = [p[0], { t: globalThis.ALT_OEL ? 'oelen' : 'laeutern', v: 0, n: 'Läutern' }, p[2]];
    if (k === 'sonde') e.pattern = [p[0], { t: 'spinn', v: 0, n: 'Eine Karte einspinnen' }, p[1]];
    if (k === 'see_ofen') e.pattern = [p[0], { t: 'aim', v: 0, stoer: aktW('pump'), n: 'Pumpen' }, Object.assign({}, p[2], { n: 'Überdruck' }), p[3]];
    if (k === 'see_klinge') e.pattern = [Object.assign({}, p[0], { hand: aktW('hand') }), { t: 'schneid', v: 0, n: 'Fäden abschneiden' }, Object.assign({}, p[2], { hand: aktW('hand') }), p[3]];
    if (k === 'see_waage') { delete e.hunger; const z = aktW('quittung'), q = n => ({ t: 'atk', v: z[0], quitt: z, n }); e.pattern = [q('Abzählen'), { t: 'rechnung', v: 0, n: 'Rechnung schreiben' }, q('Quittung'), p[2]]; } });
  C.enemies.filter(e => e.rudel).forEach((e, n) => { if (n % 2) e.pIdx = 1; });   // Wölfe versetzt: Sonst umkreisen alle in derselben Runde, und man tötet gratis
}
(() => {
  const an = () => einfach() && !G.volk && (typeof v14 === 'function' && v14() ? !C.isBoss || (G.station || 0) <= 5 && !G.flags.akt2 : (G.station || 0) <= 5 && !G.flags.akt2);   // seit 1.4 auch in Akt II: Dort griffen alle nur an
  const cs = combatStart; combatStart = function (cfg) { const r = cs(cfg); if (an() && !cfg.isTraining && !cfg.lern) mitAktionen(cfg); return r; };
  const av = attackValue; attackValue = function (e, it, h) { if (e.flink && e.aimed) return Math.max(0, av(e, it, h) - FLINK[1] * Math.max(0, (C.kzug || 0) - FLINK[0] + 1)); if (!it.quitt) return av(e, it, h); return av(e, Object.assign({}, it, { v: Math.max(it.quitt[0], Math.min(it.quitt[1], C.gz || 0)) }), h); };
  const schnitte = it => { if (it.hand !== undefined && !C.amEnde) it.hits = Math.min(7, it.hand + C.hand.length); };
  const id = intentDamage; intentDamage = function (e) { schnitte(currentIntent(e)); return id(e); };
  const he = hitEnemy; hitEnemy = function (e, d, a, b) { if (e.schlaf && d > 0 && e.hp > 0) { wecke(e); e.pIdx = e.pattern.length - 1; e.skip = true; clog(`${e.name} fährt hoch.`); } const v = e.hp + e.block, leb = e.hp > 0; const r = he(e, d, a, b);
    if (!C.amEnde) { e.zt = (e.zt || 0) + v - e.hp - e.block; C.gz = Math.max(C.gz || 0, d); if (d > 0) C.hand.forEach(c => { if (c.fest === e.i) delete c.fest; }); }
    if (leb && e.hp <= 0) { frei(e); if (e.rudel) livingEnemies().filter(x => TIERE.includes(x.key)).forEach(x => { x.mut += RUDEL_ZORN; KAMPF_HOOKS.fx({ type: 'status', i: x.i, k: 'mut', v: RUDEL_ZORN }); clog(`${x.name} sieht ihn fallen: Zorn +${RUDEL_ZORN}.`); }); } return r; };
  const cd = combatDefeat; combatDefeat = function () { C.enemies.forEach(e => { if (e.beute) { G.supplies += e.beute; e.beute = 0; } }); return cd(); };   // zweiter Versuch: wieder mit vollem Sack
  const cp = canPlay; canPlay = function (i) { return !(C && C.hand[i] && C.hand[i].fest !== undefined) && cp(i); };
  const st = startTurn; startTurn = function (f) { C.gz = 0; C.enemies.forEach(e => { e.zt = 0; }); entspinne(); const s = C.spinn; delete C.spinn; const r = st(f);
    if (s !== undefined && !C.over && C.enemies[s].hp > 0) { const L = echte(C.hand); if (L.length) C.hand[L[Math.floor(rnd() * L.length)]].fest = s; } return r; };
  const et = endTurn; endTurn = function () { if (!C || C.over || C.pending) return et(); const z = [];
    C.enemies.forEach(e => { if (e.hp <= 0) return; const it = currentIntent(e); schnitte(it); if (it.t === 'aim' && it.stoer && e.zt >= it.stoer) { it.t = 'blk'; z.push([e.i, e.pIdx % e.pattern.length]); clog(`${e.name}: Der Druck entweicht.`); } });
    const r = et(); z.forEach(([a, i]) => { C.enemies[a].pattern[i].t = 'aim'; }); return r; };
})();

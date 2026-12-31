// Verständlichkeit (S-79, Schritt 4, 28.12.2026): ehrliche Gefahr vor der Wegwahl und der Grund einer Niederlage. Ohne Bildschirm, rechnet nur und gibt Sätze zurück.
// Die Gefahr ist gemessen (js/daten/gefahr14.js, tests/gefahr_messen.js), nicht geschätzt. „?“ und die Jagd zählen nicht mit: Das eine ist offen, das andere freiwillig.
const GEFAHR_STUFEN = [[.35, 'Ruhig'], [.6, 'Mittel'], [.85, 'Gefährlich'], [9, 'Sehr gefährlich']];   // [Wert] erwarteter Verlust geteilt durch die eigenen LP. Läufe des Bots enden dort zu 1, 4, 6 und 11 % (851 Wege)
function wegGefahr(i, nodes) {
  const f = G.hard ? GEFAHR14.stufe.schwer : G.mode === 'story' ? GEFAHR14.stufe.story : 1; let m = 0, v = 0;
  nodes.forEach(n => { if (n.t !== 'kampf' && n.t !== 'elite') return; const w = GEFAHR14.kampf[i + ' ' + n.id] || GEFAHR14.art[i + ' ' + (n.t === 'elite' ? 'elite' : 'normal')]; if (w) { m += w[0] * f; v += (w[1] * f) ** 2; } });
  const s = Math.sqrt(v) * .8, r = m / Math.max(1, G.hp), k = GEFAHR_STUFEN.findIndex(x => r < x[0]);
  return { von: Math.max(1, Math.round(m - s)), bis: Math.round(m + s), mittel: m, stufe: k, wort: GEFAHR_STUFEN[k][1] }; }
const gefahrSatz = (i, nodes) => { const g = wegGefahr(i, nodes); return `<span class="gefahr g${g.stufe}"><b>${g.wort}:</b>&nbsp;kostet meist ${g.von} bis ${g.bis} LP, du hast ${G.hp}${g.bis >= G.hp ? ': Du kannst sterben' : ''}</span>`; };

// ---------- Warum verloren? Ein Satz, was geschah, und ein Satz, was half ----------
// Regel (neuling-tester, 28.12.2026): Ein Rat nur, wenn er wirklich gerettet hätte. Darum rechnet der Block-Rat mit dem ganzen angekündigten Schaden, nicht nur bis zum letzten Treffer.
{ const dp = damagePlayer; damagePlayer = function (d, src, p, von) { const h = G.hp, b = C ? C.block + C.stoneBlock : 0, r = dp(d, src, p, von); if (C && d > 0) { const W = C.wer = C.wer || {}; W[src] = (W[src] || 0) + Math.max(0, h - G.hp);
    C.letzt = { zug: C.turn, d, src, block: b, eigen: !C.imGegnerzug, tot: G.hp <= 0 }; } return r; };
  const et = endTurn; endTurn = function () { if (!C || C.over) return et.apply(this, arguments);
    const L0 = C.hand.map(c => cardDef(c)).filter(c => c.endInHand), weh = L0.reduce((a, c) => a + c.endInHand, 0), frost = C.frost || 0, wer = C.enemies.filter(e => e.hp > 0 && intentDamage(e) > 0).map(e => e.name), lebt = plus => { C.block += plus; const n = netIncoming(); C.block -= plus; return G.hp - weh > n; };
    const boese = C.enemies.filter(e => e.hp > 0 && !e.skip && intentDamage(e) > 0), sicher = !(boese.length > 1 && boese.some(e => currentIntent(e).vu));   // macht einer verwundbar, treffen die nächsten härter: dann lieber kein Rat
    const reserve = boese.slice(1).reduce((a, e) => a + (currentIntent(e).hits || 1), 0);   // Hunde beißen härter, wenn der erste getroffen hat: +1 je weiterem Schlag
    const K = C.hand.map((c, i) => [cardDef(c), i]).filter(([c, i]) => (c.block || 0) > 0 && c.type !== 'Kraft' && !(c.zahlt && c.zahlt.lp) && canPlay(i)).sort((x, y) => y[0].block - x[0].block)[0];
    C.zugEnde = { zug: C.turn, droht: incomingDamage() - frost, durch: pierceDamage() - frost > 0, block: C.block + C.stoneBlock, frost, wer, weh, wehName: L0.length ? L0[0].name : '', karte: K && sicher && !lebt(0) && lebt(K[0].block - reserve) ? [K[0].name, K[0].block] : null,
      bereit: Object.keys(C.res || {}).filter(k => canDuo(k)).map(k => COMPANIONS[k].name) };
    C.imGegnerzug = true; try { return et.apply(this, arguments); } finally { if (C) C.imGegnerzug = false; } }; }
function niederlageGrund() {
  const L = C.letzt, Z = C.zugEnde && C.zugEnde.zug === C.turn ? C.zugEnde : null, da = C.enemies.filter(e => e.hp > 0), S = [];
  const traf = L && L.zug === C.turn && !L.eigen, vorher = Z && !traf && !C.verbrannt && Z.frost + Z.weh > 0;   // gestorben, bevor ein Gegner zuschlug
  if (!Z && L && L.zug === C.turn && L.eigen && L.tot) S.push(`${L.src} schlug in deinem Zug zurück: ${L.d} Schaden, du hattest ${L.block} Block.`);
  else if (vorher) S.push(`Du bist am Zugende gestorben, bevor ein Gegner zuschlug: ${[Z.frost && `${Z.frost} Schaden durch Frost`, Z.weh && `${Z.weh} Schaden durch „${Z.wehName}“ auf deiner Hand`].filter(Boolean).join(' und ')}. Block hilft dagegen nicht.`);
  else if (traf && Z && Z.droht > 0) S.push(`${Z.wer.length === 1 ? `${Z.wer[0]} wollte` : 'Die Gegner wollten'} ${Z.droht} Schaden machen, du hattest ${Z.block} Block.${Z.durch && Z.block ? ' Ein Angriff ging durch deinen Block hindurch.' : ''}`);
  const verlust = Object.values(C.wer || {}).reduce((a, b) => a + b, 0), top = Object.entries(C.wer || {}).sort((a, b) => b[1] - a[1])[0], zu = !(C.stats && C.stats.bruch) && da.find(e => e.schwach);
  const rat = C.verbrannt ? 'Du hast dich verbrannt: Dein Zug endete mit sechs oder mehr Hitze. Gib sie vorher aus, dann kostet sie dich nichts.'
    : Z && Z.karte && traf ? `Mit „${Z.karte[0]}“ (${Z.karte[1]} Block) hättest du überlebt. Die Karte lag auf deiner Hand.`
    : Z && Z.bereit.length ? `${Z.bereit[0]} war bereit und wurde nicht gerufen. Tippe auf das leuchtende Bild, wenn ein Gefährte bereit ist.`
    : C.hpStart && C.hpStart < maxHpEff() * .5 ? `Du bist mit nur ${C.hpStart} LP in den Kampf gegangen. Eine Rast oder Salbe vorher hilft.`
    : (C.gezahlt || 0) >= 5 && C.gezahlt >= verlust * .5 ? `${C.gezahlt} LP hast du selbst bezahlt. Zahle weniger, wenn ein großer Angriff kommt.`
    : zu ? `${zu.name} war schwach gegen ${SCHWACH_ART[zu.schwach.art][0]}. Tippe auf das Schild über dem Gegner, dort steht, was ihn aufbricht.`
    : top && Object.keys(C.wer).length > 1 && top[1] >= verlust * .5 && da.some(e => e.name === top[0]) ? `Am meisten gekostet hat dich: ${top[0]}, ${top[1]} LP. Nimm dir den zuerst vor.`
    : C.turn >= 8 ? `Der Kampf dauerte ${C.turn} Züge. Je länger er dauert, desto mehr Schaden kommt an.`
    : vorher ? '' : traf && Z && Z.droht > 0 ? 'Die Zahl über dem Gegner zeigt das vorher an.' : 'Achte auf die Zahl über dem Gegner: So viel Schaden kommt gleich.';
  return S.concat(rat).filter(Boolean).join(' '); }

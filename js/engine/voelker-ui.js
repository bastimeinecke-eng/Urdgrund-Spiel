// Völkerprobe (S-39, 24.12.2026): Bror, Runa oder Ylva in einem kurzen Lauf ausprobieren. Fünf Kämpfe, nach jedem eine Karte, dann der Boss von Akt I.
// Wird nicht gespeichert und berührt keinen Spielstand (saveGame prüft G.volk). Regeln und Karten: js/engine/voelker.js (erzeugt).
const VOLK39 = {
  bror: { name: 'Bror', lp: 22, titel: 'Der Berg', satz: 'Dein Block bleibt liegen, bis ihn jemand wegschlägt.', tipp: 'Bis zu 15 Block kannst du tragen. Manche Karten bezahlen damit.', leicht: 'Am einfachsten',
    Steinschlag: 'Jeder neue Block löst eine Lawine aus.', Gegenschlag: 'Wer dich schlägt, verletzt sich selbst.' },
  runa: { name: 'Runa', lp: 20, titel: 'Die Rechnerin', satz: 'Deine Automaten arbeiten am Zugende von selbst.', tipp: 'Höchstens drei zugleich.', leicht: 'Am meisten zum Tüfteln',
    Verbunden: 'Zwei Gegner teilen jeden Schaden. Der letzte teilt deinen.', 'Aufrüsten': 'Wenige Automaten, dafür immer stärkere.' },
  ylva: { name: 'Ylva', lp: 18, titel: 'Die Jägerin', satz: 'Einmal pro Zug: Opfere eine Karte und ziehe eine neue.', tipp: 'So wird dein Deck im Kampf immer besser.', leicht: 'Schnell und dünn',
    Bolzen: 'Geopferte Karten werden zu Gratis-Pfeilen.', Frost: 'Frost frisst sich jeden Zug in den Gegner.' } };
const VOLK_BUILD = b => b === 'Bolzen' ? 'Pfeile' : b;   // intern alt, sichtbar „Pfeil“ (Entwickler, 26.12.2026)
const PROBE_KAMPF = [
  { title: 'Wölfe am Weg', enemies: ['frostwolf', 'frostwolf'] }, { title: 'Hundeführer', enemies: ['hundemeister', 'kesselhund'] }, { title: 'Hinterhalt', enemies: ['schuetze', 'hundemeister'] },
  { title: 'Der Frost-Bär', enemies: ['baer'], isElite: true }, { title: 'Läuterer', enemies: ['laeuterer', 'sonde'] }, { title: 'Boss · Ausbruch am Spiegel-See', enemies: ['see_ofen'], isBoss: true }];
// Gemessen mit tests/voelker_pruefen.js: so hart, dass ein gebautes Deck den Boss auf Ausgewogen in etwa 9 von 10 Läufen schafft
const PROBE_HAERTE = { Steinschlag: [1.12, 1], Gegenschlag: [1.12, 1], Verbunden: [1, .86], 'Aufrüsten': [.8, .72], Bolzen: [.8, .66], Frost: [1, .8] };
function probeNeu(volk, build, art) {
  G = newGame(art === 'story' ? 'story' : 'taktik'); if (art === 'hart') G.hard = true;
  Object.assign(G, { volk, tutOff: true, companions: [], relics: [], schlitten: [], flags: {}, scene: 'probe', hp: VOLK39[volk].lp, maxHp: VOLK39[volk].lp, tut: { kampf: 1, stapel: 1, hitze: 1, speer: 1, kw_eigenart: 1, kw_medaille: 1 } }); delete G.kann;
  G.probe = { build, n: 0 }; G.deck = V39.start[volk].map(id => ({ id, up: false })); V39.kern[build].forEach(probeKarte);
}
// Neue Karte rein, dafür geht eine Startkarte derselben Sorte. So bleibt das Deck klein.
function probeKarte(id) { const F = V39.start[G.volk], art = CARDS[id].type === 'Block' ? F[F.length - 1] : F[0], k = G.deck.findIndex(c => c.id === art); if (k >= 0 && G.deck.length >= 9) G.deck.splice(k, 1); G.deck.push({ id, up: false }); }
function probeAngebot(n) {   // 0: beide Build-Sagas · 3 (nach dem Bären): Seltene · sonst je eine Karte pro Build und eine für alle
  const B = V39.builds[G.volk], z = l => l[Math.floor(rnd() * l.length)], da = id => G.deck.filter(c => c.id === id).length;
  // Schlichte Karten kommen öfter und auch doppelt, aufbauende zu 45 %, wie bei Kari (S-44)
  const neu = l => { const u = rnd() < .45, f = l.filter(id => (CARDS[id].rarity === 'uncommon') === u && da(id) < (CARDS[id].type === 'Kraft' || u ? 1 : CARDS[id].rarity === 'rare' ? 2 : 3)), g = l.filter(id => !da(id)); return z(f.length ? f : g.length ? g : l); };
  if (n === 0) return [V39.saga[B[0]], V39.saga[B[1]], neu(V39.pool('Standard'))];
  if (n === 3) return ['Standard', B[0], B[1]].map(g => neu(V39.seltene(g).length ? V39.seltene(g) : V39.pool(g)));
  return [neu(V39.pool(B[0])), neu(V39.pool(B[1])), neu(V39.pool('Standard'))];
}
function probeCfg(n) { let k = PROBE_KAMPF[n], h = PROBE_HAERTE[G.probe.build]; G.station = Math.min(4, n); const sb = k.isBoss && SEE_BOSS[seeBoss()]; if (sb) h = [h[0] * sb.hp, h[1] * sb.dmg]; return Object.assign({}, k, sb ? { enemies: [seeBoss()] } : {}, { rewards: 'none', isTraining: true, hpBonus: k.isBoss || k.isElite ? h[0] : 1, dmgBonus: k.isBoss || k.isElite ? h[1] : 1 }); }

// ---------- Bildschirm ----------
function openProbe() {
  window._pv = v => { closeOverlay('ov-probe'); probeBuild(v); };
  overlay('ov-probe', 'Völkerprobe', `<p class="probe-t">Fünf Kämpfe und ein Boss, etwa 15 Minuten. Dein Spielstand bleibt unberührt. Probefassung: Bilder folgen. Mit wem ziehst du los?</p>
    <div class="probe-reihe">${Object.keys(VOLK39).map(v => { const x = VOLK39[v]; return `<button class="probe-volk" onclick="window._pv('${v}')"><img src="assets/portraits/${v}.jpg" alt=""><b>${x.name}</b><i>${x.leicht}</i><span>${x.satz}</span></button>`; }).join('')}</div>`, [{ text: 'Zurück', action: () => closeOverlay('ov-probe') }], true);
}
function probeBuild(v) {
  const x = VOLK39[v], alt = G; let art = 'normal'; G = Object.assign(newGame('taktik'), { volk: v });
  const zu = () => { closeOverlay('ov-probe'); };
  window._pb = b => { zu(); probeNeu(v, b, art); probeKampf(); };
  overlay('ov-probe', `${x.name} · ${x.titel}`, `<p class="probe-t"><b>${x.satz}</b> ${x.tipp}</p>
    <div class="probe-builds">${V39.builds[v].map(b => `<div class="probe-b"><div class="lern-karten drei">${V39.kern[b].map(id => cardHTML({ id, up: false }, 'lg')).join('')}</div><p>${x[b]}</p><button class="btn red" onclick="window._pb('${b}')">${VOLK_BUILD(b)} spielen</button></div>`).join('')}</div>`,
    [['story', 'Erzählung'], ['normal', 'Ausgewogen'], ['hart', 'Gnadenlos (knifflig)']].map(([a, t]) => ({ text: t, cls: 'probe-art' + (a === 'normal' ? ' an' : ''), action: e => { art = a; document.querySelectorAll('.probe-art').forEach(k => k.classList.toggle('an', k === e.currentTarget)); } })).concat([{ text: 'Zurück', action: () => { zu(); G = alt; openProbe(); } }]), true);
}
function probeKampf() { const n = G.probe.n; G.hp = G.maxHp; startFight(Object.assign(probeCfg(n), { onWin: () => n >= PROBE_KAMPF.length - 1 ? probeEnde(true) : probeLohn(n), onLose: () => probeEnde(false) })); }
function probeLohn(n) {
  const L = probeAngebot(n), B = V39.builds[G.volk], nimm = id => { if (id) probeKarte(id); closeOverlay('ov-probe'); G.probe.n++; probeKampf(); };
  window._pl = id => karteGross({ id, up: false }, { okText: 'Ins Deck', ok: () => nimm(id) });
  overlay('ov-probe', `Sieg · Kampf ${n + 1} von ${PROBE_KAMPF.length}`, `<p class="probe-t">${n === 0 ? '<b>Sagas</b> wirken den ganzen Kampf. Die ersten beiden machen einfache Karten zu Karten deines Builds.' : n === 3 ? 'Der Bär ist gefallen. Diese hier sind <b>selten</b>.' : 'Wähle eine Karte für dein Deck.'} Als Nächstes: ${PROBE_KAMPF[n + 1].title}.</p>
    <div class="probe-lohn">${L.map(id => { const g = V39.karten.find(k => k.id === id).g; return `<button class="pick" onclick="window._pl('${id}')">${cardHTML({ id, up: false }, 'lg')}<small class="${g === G.probe.build ? 'mein' : ''}">${g === 'Standard' ? 'FÜR ALLE' : VOLK_BUILD(g).toUpperCase()}</small></button>`; }).join('')}</div>`,
    [{ text: `Deck ansehen (${G.deck.length})`, action: () => openDeck() }, { text: 'Keine Karte', action: () => nimm(null) }], true);
}
function probeEnde(sieg) {
  const v = G.volk, b = G.probe.build, n = G.probe.n;
  overlay('ov-probe', sieg ? `${VOLK39[v].name} hat es geschafft` : `Gefallen in Kampf ${n + 1}: ${PROBE_KAMPF[n].title}`, `<p class="probe-t">${sieg ? 'Der Boss von Akt I liegt im Schnee.' : 'Kein Verlust, es war nur eine Probe.'} Gespielt: <b>${VOLK_BUILD(b)}</b>. Dein Deck am Ende:</p><div class="cardgrid">${stapel(G.deck).map(g => `<span class="pick">${cardHTML(g.c, 'sm')}${g.n > 1 ? `<span class="stackn">×${g.n}</span>` : ''}</span>`).join('')}</div>`,
    [{ text: 'Zum Titel', action: () => location.reload() }, { text: 'Anderes Volk', action: () => { closeOverlay('ov-probe'); openProbe(); } }, { text: 'Noch einmal', red: true, action: () => { closeOverlay('ov-probe'); probeBuild(v); } }], true);
}

// ---------- Opfern: erst wählen, dann spielen ----------
function opferWahl(titel, ohne, darf, fertig) {
  const L = C.hand.map((c, i) => ({ c, i })).filter(x => darf(x.c, x.i)); if (!L.length) return fertig(null);
  window._ow = i => { closeOverlay('ov-vorschau'); fertig(C.hand[i]); };
  // erst nach dem Neuzeichnen öffnen: Nach jedem Ausspielen zeichnet der Kampf neu und löschte das Fenster sofort (A-84)
  setTimeout(() => C && !C.over && overlay('ov-vorschau', titel, `<div class="cardgrid wahlgrid">${L.map(x => `<button class="pick" onclick="window._ow(${x.i})">${cardHTML(x.c, L.length > 4 ? 'sm' : 'md')}</button>`).join('')}</div>`, ohne ? [{ text: ohne, action: () => { closeOverlay('ov-vorschau'); fertig(null); } }] : [], true), 0);
}
const istBolzen = c => CARDS[c.id].rarity === 'token';
// Alle Kartenspiele des Menschen laufen hier durch
function handSpielen(i, z) {
  if (FILM_WART) return;   // gleich beginnt ein Film (T-72)
  if (!G.volk || G.volk !== 'ylva' || AUTO || !canPlay(i)) return playCard(i, z);
  const c = cardDef(C.hand[i]), t = c.text(c), ich = C.hand[i], andere = x => x !== ich && !istBolzen(x);
  if (c.id === 'vy_retten') return opferWahl('Welche eine Karte rettest du? Alle anderen werden geopfert.', '', x => x !== ich, x => { C.rette = x; playCard(C.hand.indexOf(ich), z); renderCombat(); });
  if (/^(.*\. )?Opfere 1/.test(t) && C.hand.some(andere)) return opferWahl(`${c.name}: Welche Karte opferst du?`, 'Nichts opfern', andere, x => { C.opferPlan = x || 'nein'; playCard(C.hand.indexOf(ich), z); C.opferPlan = undefined; renderCombat(); });
  return playCard(i, z);
}
function opferKnopf() {
  if (!C || C.over || C.freiOpfer) return toast('Du hast in diesem Zug schon geopfert.');
  opferWahl('Welche Karte opferst du? Du ziehst dafür eine neue.', 'Doch nicht', x => !istBolzen(x), x => { if (!x) return; C.opferPlan = x; SEL = null; V39.opferZug(); C.opferPlan = undefined; renderCombat(); });
}

// ---------- Anzeige im Kampf ----------
const AUTOMAT = { k: ['klingenautomat', 'Klingen-Automat: trifft am Zugende dein Ziel.', '⚔'], s: ['schildwaechter', 'Schildwächter: gibt dir am Zugende Block.', '⛨'], l: ['laeuterer', 'Läuterer: trifft bei jedem dritten Einsatz alle Gegner.', '♨'] };
function rasenKnopf() { SEL = null; if (rasen()) renderCombat(); }
function volkLeiste() {
  if (!G.volk) return typeof kannRasen === 'function' && kannRasen() ? '<button class="btn opfer-knopf rasen-knopf" onclick="rasenKnopf()"><b>Loslassen</b><small>Schaden ×2, kein Block</small></button>' : '';
  if (G.volk === 'ylva') return `<button class="btn opfer-knopf${C.freiOpfer ? ' off' : ''}" onclick="opferKnopf()"><b>Opfern</b><small>${C.freiOpfer ? 'nächster Zug' : 'und 1 ziehen'}</small></button>`;
  if (G.volk !== 'runa') return '';
  const p = []; for (let i = 0; i < V39.plaetze(); i++) { const a = V39.au()[i]; p.push(a ? `<button class="automat" onclick="toast('${AUTOMAT[a.a][1]}${a.w ? ` Bonus +${a.w}.` : ''}')"><img src="assets/gegner/${AUTOMAT[a.a][0]}.png" alt=""><b>${AUTOMAT[a.a][2]} ${V39.kraft(a)}</b>${a.a === 'l' ? `<em>${a.l}/3</em>` : ''}</button>` : '<span class="automat leer"></span>'); }
  return `<div class="automaten">${p.join('')}</div>`;
}
function volkTags() {
  if (!G.volk) return ''; const g = V39.dornen(), b = V39.buende().find(x => x.t !== 'g');
  return (g ? chip('gegen', 'gegen', g, "toast('Gegenschlag: Jeder Treffer gegen dich kostet den Angreifer so viele LP.')", 'Gegenschlag ' + g) : '') + (b ? chip('bund', 'bund', '', "toast('Verbunden: Verlierst du LP, verliert der Gegner genauso viele.')", 'Verbunden') : '');
}
const volkGegnerTag = e => G.volk && V39.buende().some(b => b.x === e.i || b.y === e.i) ? chip('bund', 'bund', '', "event.stopPropagation&&0;toast('Verbunden: Was einer erleidet, erleidet der andere auch.')", 'Verbunden') : '';
Object.assign(ICO, { bund: '<path d="M6.5 9.5 L9.5 6.5"/><path d="M7 4.5 L8.6 2.9 A3 3 0 0 1 13 7.3 L11.5 9"/><path d="M9 11.5 L7.4 13.1 A3 3 0 0 1 3 8.7 L4.5 7"/>' });
const pbV = previewBlock; previewBlock = function (c) { const r = pbV(c); if (G && G.volk && c.zeigS) r.stone += c[c.zeigS] || 0; return r; };
Object.assign(EW, { Frost: 'Frost: Am Zugende verliert der Gegner so viele LP, danach sinkt Frost um 1. Ab 5 schlägt er um 1 schwächer zu.', Gegenschlag: 'Gegenschlag: Jeder Treffer gegen dich kostet den Angreifer so viele LP.', Pfeil: 'Pfeil: kostet nichts, 2 Schaden, nur in diesem Zug. Jeder dritte macht 2 mehr.', Opfere: 'Opfern: Die Karte ist für diesen Kampf weg.', Bonus: 'Bonus: So viel stärker arbeitet der Automat.' });
['Opfere', 'Bonus', 'Pfeil'].forEach(k => { KEYWORDS[k] = EW[k]; }); KEYWORDS.Pfeile = EW.Pfeil;

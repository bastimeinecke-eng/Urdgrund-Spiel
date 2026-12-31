// Umbau 1.4 (Entwickler, 25.12.2026, docs/design/spieltests/2026-12-25_flug.md): Reise und Geld.
// Die ganze Reise wird beim Start gewürfelt (G.reise) und bleibt dann fest. Je Etappe zwei Wege: hart = zwei Eliten, sicher = eine Elite und ein Händler.
// Karten gibt es nur von Eliten und Händlern, normale Kämpfe geben Brising. Brising liegt in G.supplies (dort lagen früher die Vorräte). Vorräte gibt es nicht mehr.
// Gilt nur für neue Läufe (G.v14).
const v14 = () => !!(G && G.v14);
const REISE14 = { zweite: 'elite', heil: 5, normal: 1, besser: true };   // Stellschrauben des harten Weges
const LOHN = { normal: 2, elite: 3, jagd: 4, boss: 8, truhe: 4 }, PREIS14 = { common: 6, uncommon: 9, rare: 15, relikt: 20, salbe: 4, essen: 6, packen: 2, ballast: 4, weg: 5 };   // [Wert] Startwerte
const AKT_ETAPPEN = { 1: [0, 1, 2, 3, 4], 2: [5, 6, 7, 8, 10] }, TRUHEN14 = [2, 7];   // eine Truhe je Akt, auf beiden Wegen (Entwickler, 26.12.2026: mit Endgegner und Händler 2 bis 3 Relikte je Akt)
Object.assign(NODE_TYPES, { truhe: { icon: '▣', label: 'Truhe' }, jagd: { icon: '➹', label: 'Jagd' } });
const satz14 = t => `<p>${t}</p>`;
Object.assign(ROUTE_FIGHTS, {
  // Eliten Akt I
  e_fuehrer: { title: 'Der Hundeführer', enemies: ['hundemeister', 'kesselhund'], waechst: [0], hpBonus: .9, portrait: 'astrid', html: satz14('Er pfeift, und der Hund hört auf zu bellen. Das ist schlimmer.') },
  e_brenner: { title: 'Die Brenner von Grünfjord', enemies: ['fackel', 'pluenderer'], waechst: [0, 1], hpBonus: 1.2, portrait: 'astrid', html: satz14('Zwei von denen, die euer Dorf angezündet haben. Die Fackel brennt noch.') },
  e_wache: { title: 'Der Posten am Ufer', enemies: ['schuetze', 'fackel'], waechst: [1], hpBonus: 1, portrait: 'astrid', html: satz14('Ein Schütze auf dem Fels, ein Mann mit Feuer davor. Sie haben euch zuerst gesehen.') },
  e_rudel: { title: 'Das hungrige Rudel', enemies: ['frostwolf', 'frostwolf', 'frostwolf'], waechst: [0], hpBonus: .8, portrait: 'astrid', html: satz14('Drei Wölfe. Man sieht ihre Rippen, und sie sehen eure Kinder.') },
  e_kolonne: { title: 'Die Kolonne', enemies: ['pluenderer', 'schuetze', 'fackel'], waechst: [2], hpBonus: .78, portrait: 'astrid', html: satz14('Ein ganzer Trupp aus Niflheim, müde, hungrig und in der Überzahl.') },
  e_laeuterer: { title: 'Zwei Läuterer', enemies: ['laeuterer', 'laeuterer'], waechst: [0, 1], hpBonus: 1.1, portrait: 'odr', html: satz14('Maschinen der Nornen. Sie suchen Brising, und du glühst.') },
  e_klinge: { title: 'Klingen im Nebel', enemies: ['klingenautomat', 'sonde'], waechst: [0], hpBonus: .85, portrait: 'odr', html: satz14('Erst das Klicken, dann die Klingen.') },
  e_schild: { title: 'Der Schildwächter', enemies: ['schildwaechter', 'schuetze'], hpBonus: .72, portrait: 'astrid', html: satz14('Er steht im einzigen Durchgang und bewegt sich nicht. Noch nicht.') },
  // Normale Kämpfe, damit sich weniger wiederholt
  n_woelfe: { title: 'Wölfe am Weg', enemies: ['frostwolf', 'frostwolf'], portrait: 'astrid', html: satz14('Zwei Wölfe laufen seit dem Morgen neben euch her. Jetzt nicht mehr neben euch.') },
  n_streuner: { title: 'Streuner', enemies: ['pluenderer', 'fackel'], hpBonus: .85, portrait: 'astrid', html: satz14('Zwei Plünderer teilen sich eine Decke. Deine gefällt ihnen besser.') },
  n_schuetzen: { title: 'Zwei Schützen', enemies: ['schuetze', 'schuetze'], hpBonus: .8, portrait: 'astrid', html: satz14('Ein Pfeil steckt im Schlitten, bevor jemand etwas hört.') },
  n_sonden: { title: 'Zählsonden', enemies: ['sonde', 'laeuterer'], hpBonus: .85, portrait: 'odr', html: satz14('Eine Sonde zählt euch. Bei dir hört sie auf zu zählen und fängt an zu piepen.') },
  // Jagd
  j_wolf: { title: 'Auf der Jagd', enemies: ['frostwolf', 'frostwolf'], hpBonus: .9, portrait: 'astrid', html: '' }, j_hund: { title: 'Auf der Jagd', enemies: ['kesselhund', 'frostwolf'], hpBonus: 1, portrait: 'astrid', html: '' },
  // Eliten Akt II
  e2_garde: { title: 'Hrimnirs Garde', enemies: ['reifgarde', 'hrimnirs_jaeger'], waechst: [0], portrait: 'astrid', html: satz14('Reif auf jeder Platte. Sie sind für dich gekleidet.') },
  e2_brillen: { title: 'Die drei Brillen', enemies: ['messing_brille', 'messing_brille', 'pluenderer'], waechst: [2], hpBonus: .85, portrait: 'runa', html: satz14('Drei Diebe, sechs Gläser, keine Geduld.') },
  e2_nebel: { title: 'Die ohne Gesicht', enemies: ['nebelgaenger', 'nebelgaenger'], waechst: [0], portrait: 'halfdan', html: satz14('Zwei Gestalten im Nebel. Sie sagen deinen Namen richtig.') },
  e2_waechter: { title: 'Zwei Brising-Wächter', enemies: ['messingwaechter', 'messingwaechter'], waechst: [0], hpBonus: .9, portrait: 'runa', html: () => satz14(G.companions.includes('runa') ? 'Runa kennt sie. „Die links hat mir früher die Tür aufgehalten.“' : 'Sie stehen vor einer Tür, die es nicht mehr gibt.') },
  e2_meute: { title: 'Egils Meute', enemies: ['hundemeister', 'kampfhund', 'kampfhund'], waechst: [0], hpBonus: .9, portrait: 'astrid', html: satz14('Die Hunde ziehen den Mann, nicht umgekehrt.') }
});
Object.assign(ROUTE_FIGHTS, {   // mehr Abwechslung in Akt II, ohne Ortsnamen, damit sie überall passen.
  n2_treiber: { title: 'Der Treiber', enemies: ['kampfhund', 'pluenderer'], portrait: 'astrid', html: satz14('Er hat den Hund seit Tagen nicht gefüttert. Das sagt er euch sogar.') },
  n2_schild: { title: 'Ein Wächter ohne Tor', enemies: ['messingwaechter'], hpBonus: 1.5, portrait: 'odr', html: satz14('Er bewacht etwas, das nicht mehr da ist. Das macht ihn nicht freundlicher.') },
  n2_schuetze: { title: 'Zwei Armbrüste', enemies: ['schuetze', 'hrimnirs_jaeger'], portrait: 'astrid', html: satz14('Einer zielt. Der andere wartet, bis ihr euch duckt.') },
  n2_hunde: { title: 'Lose Hunde', enemies: ['kampfhund', 'kampfhund'], hpBonus: 1.1, portrait: 'astrid', html: satz14('Zwei Hunde ohne Leine. Den Mann dazu findet ihr später, im Schnee.') },
  n2_nebel: { title: 'Jemand geht mit', enemies: ['nebelgaenger', 'kampfhund'], portrait: 'halfdan', html: satz14('Ihr zählt die Schritte hinter euch. Es sind zu viele.') },
  n2_wacht: { title: 'Vergessene Wacht', enemies: ['messingwaechter', 'sonde'], portrait: 'odr', html: satz14('Die Maschinen laufen noch. Der sie aufgezogen hat, seit zwanzig Wintern nicht mehr.') },
  n2_kueste: { title: 'Strandräuber', enemies: ['pluenderer', 'messing_brille'], hpBonus: 1.1, portrait: 'astrid', html: satz14('Sie warten sonst auf Schiffe. Es kommen keine mehr, also nehmen sie euch.') },
  e2_treiber: { title: 'Jäger und Meister', enemies: ['hundemeister', 'hrimnirs_jaeger'], waechst: [0], portrait: 'astrid', html: satz14('Der eine hat die Hunde, der andere die Geduld.') },
  e2_toter: { title: 'Der Ringwächter', enemies: ['einherjar'], waechst: [0], hpBonus: .65, portrait: 'halfdan', html: satz14('Er bewacht das Gold der Götter. Dass sie tot sind, hat ihm keiner gesagt.') },
  e2_reif: { title: 'Reif und Zähne', enemies: ['reifgarde', 'kampfhund'], waechst: [0], portrait: 'astrid', html: satz14('Ein Mann aus Hrimnirs Garde, und ein Hund, der ihn nicht mag. Euch mag er noch weniger.') },
  e2_kolonne: { title: 'Die letzte Kolonne', enemies: ['schuetze', 'pluenderer', 'hrimnirs_jaeger'], waechst: [2], hpBonus: .75, portrait: 'astrid', html: satz14('Sie sollten das Kliff verstärken. Jetzt verstärken sie sich gegenseitig, gegen euch.') } });
// Hrimnirs Garde zum Besiegen. Die unbesiegbare Fassung (hrimnirs_garde) bleibt für Szenen, in denen es zu viele sind
Object.assign(ENEMIES, { reifgarde: { name: 'Hrimnirs Garde', sprite: 'raider', bild: 'hrimnirs_garde', hp: 42, startBlock: 15, trait: 'reifpanzer', traitText: 'Reifpanzer: höchstens 6 LP je Schlag. Triff ihn dreimal in einem Zug, dann bricht er.', pattern: [{ t: 'atk', v: 16, n: 'Reifklinge' }, { t: 'blk', v: 12, n: 'Neuer Reif' }, { t: 'atk', v: 9, hits: 2, n: 'Speere' }] } });
AKT2_GEGNER.push('reifgarde');
// Jede Elite einzeln eingestellt (S-76, 27.12.2026). Maß: Slay the Spire 2, Bygone Effigy, 7.667 echte Kämpfe: 4,9 Züge, rund ein Viertel des Lebens, 91 % kommen durch (metabot.gg).
// Vorher kosteten die Brenner 4 % und Egils Meute 39 % des Lebens. Messen: SPASS=einzeln NUR=gemischt WEITER=1 node tests/umbau_akt1.js 55 taktik akt2
const ELITE_WERT = { e_brenner: [1.25, 1.75], e_wache: [1, 1.12], e_laeuterer: [.78, 1.2], hundelager: [.8, 1.25], e_kolonne: [.78, 1.15],
  e2_kolonne: [1.15, .95], e2_treiber: [1.35, 1.12], e2_brillen: [1.05, 1], e2_meute: [.8, .74], e2_nebel: [1, .9], a2_rudel: [.78, .62], e2_reif: [1.05, .95], e2_toter: [.88, 1.2] };   // [Wert] [Leben, Schaden]
const REISE_KAMPF = { 0: ['nachzuegler', 'holzdiebe', 'n_streuner'], 1: ['kesselhunde', 'tranlager', 'n_woelfe'], 2: ['eispluenderer', 'n_woelfe', 'n_schuetzen'], 3: ['vorhut', 'schuttlaeuterer', 'n_schuetzen'], 4: ['kuppelwacht', 'n_sonden', 'schuttlaeuterer'],
  5: ['a2_jaeger', 'n_sonden', 'n2_treiber'], 6: ['a2_nebelvorhut', 'n2_schild', 'n2_schuetze'], 7: ['a2_brillen', 'n2_hunde', 'n2_nebel'], 8: ['a2_moorjaeger', 'n2_wacht', 'n2_schuetze'], 10: ['n2_kueste', 'n2_hunde', 'n2_nebel'] };
const REISE_ELITE = { 0: ['e_fuehrer', 'e_brenner', 'e_wache'], 1: ['e_rudel', 'e_brenner', 'e_kolonne'], 2: ['baer', 'e_rudel', 'e_kolonne'], 3: ['hundelager', 'e_laeuterer', 'e_kolonne'], 4: ['e_klinge', 'e_schild', 'e_laeuterer'],
  5: ['e2_waechter', 'e2_meute', 'e2_treiber'], 6: ['e2_garde', 'e2_nebel', 'e2_toter'], 7: ['a2_rudel', 'e2_brillen', 'e2_reif'], 8: ['e2_nebel', 'e2_treiber', 'e2_reif'], 10: ['e2_kolonne', 'e2_garde', 'e2_meute'] };
const REISE_LADEN = { 0: 'robbenjaeger', 1: 'pelzhaendler', 2: 'bergtraeger', 3: 'schmugglerin', 4: 'schmugglerin', 5: 'a2_ueberlaeufer', 6: 'a2_ueberlaeufer', 7: 'a2_torfhaendler', 8: 'a2_torfhaendler', 10: 'a2_kueste' };
Object.assign(ROUTE_SHOPS, {   //
  pelzhaendler: { title: 'Ein Schlitten voller Felle', portrait: 'ketill', who: 'Pelzhändler', html: '<p>Auf dem Schlitten liegen Felle bis über den Kopf. Darunter sitzt ein Mann, der seit Tagen mit niemandem geredet hat. Er holt es jetzt nach.</p>', intro: '' },
  bergtraeger: { title: 'Die Trägerin am Grat', portrait: 'maren', who: 'Bergträgerin', html: '<p>Sie trägt einen ganzen Laden auf dem Rücken und stellt ihn nur ab, wenn jemand Brising zeigt.</p>', intro: '' } });
// Regeln: 1. nie zweimal derselbe Kampf auf einem Weg · 2. kein Ereignis zweimal · 3. hinter einem „?“ nie ein Händler auf dem Weg, der schon einen hat, und nie zwei nacheinander
// 4. „?“ ist meist ein Ereignis, manchmal ein Kampf, selten Händler oder ein Fund · 5. Was die Hauptgeschichte braucht, liegt auf beiden Wegen (Andvari am Krater)
function reiseWuerfeln() {
  const misch = L => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const nr = {}, frisch = L => { const a = misch(L).sort((x, y) => (nr[x] || 0) - (nr[y] || 0)); a.slice(0, 2).forEach(x => nr[x] = (nr[x] || 0) + 1); return a; };   // was schon dran war, kommt zuletzt (A/B-Test: dieselben Gegner zweimal langweilen)
  const R = {};
  const frage = () => ({ t: '?' });   // Fragezeichen wie vor 1.4: die Geschichte wählt resolveUnknown in route.js. Neue Regeln dafür später (Entwickler, 26.12.2026)
  Object.keys(REISE_KAMPF).map(Number).forEach(i => {
    const K = frisch(REISE_KAMPF[i]), E = frisch(REISE_ELITE[i]), truhe = TRUHEN14.includes(i) ? [{ t: 'truhe' }] : [], andvari = null;   // T-74: Zwergenhall liegt vor Etappe 4, nicht mehr am Weg
   
    const bonus = rnd() < .5 ? 'besser' : 'selten', rast = rnd() < .5;   // jede Etappe lockt anders (Neuling: „fünfmal dieselbe Wahl“)
    const hart = [{ t: 'kampf', id: K[0] }].concat(andvari || [frage()], { t: 'elite', id: E[0] }, { t: 'haendler', id: REISE_LADEN[i] }, truhe, REISE14.normal > 1 ? { t: 'kampf', id: K[1] } : [], { t: 'elite', id: E[1] });
    const sicher = [{ t: 'kampf', id: K[1] }].concat(andvari || [frage()], { t: 'haendler', id: REISE_LADEN[i] }, truhe, { t: 'elite', id: E[0] });   // ein Kampf weniger als früher: Der sichere Weg ist kürzer
    if (rast) sicher.splice(sicher.length - 1, 0, { t: 'rast', id: 'quelle14' });
    const oben = rnd() < .5, H = { art: 'hart', nodes: hart, bonus }, S = { art: 'sicher', nodes: sicher, rast }; R[i] = oben ? [H, S] : [S, H];
  });
  return R;
}
Object.assign(WEG_ART, { hart: { ico: '☠☠', txt: 'Zwei Eliten, ein Händler, eine Karte wird besser' }, sicher: { ico: '☠⚖', txt: 'Eine Elite, ein Händler' } });
// Etappe 4 führt unter dem Berg hindurch (T-74)
const WEGE14_BERG = [{ name: 'Die Erzrampe', text: 'Breit genug für zwei Schlitten. Es geht lange, und es geht immer geradeaus.' }, { name: 'Der Schleusengang', text: 'Eng und nass. Das Wasser hat hier vierzig Jahre lang gestanden.' }];
{ const alt = wegeDerEtappe; wegeDerEtappe = function (i) { if (!v14() || !G.reise || !G.reise[i]) return alt(i);
    return (ROUTES[i] || []).map((p, k) => Object.assign({}, p, i === 4 && G.flags.nida14 ? WEGE14_BERG[k] : {}, { art: G.reise[i][k].art, nodes: G.reise[i][k].nodes, bonus: G.reise[i][k].bonus, lohn: wegLohn(G.reise[i][k]), days: LEGS[i].days })); }; }
const wegLohn = w => w.art === 'hart' ? (w.bonus === 'selten' ? 'Zwei Eliten, ein Händler, dafür eine seltene Karte' : 'Zwei Eliten, ein Händler, danach wird eine Karte besser') : w.rast ? 'Eine Elite, ein Händler, eine Rast' : 'Eine Elite, ein Händler';
// ---------- Brising ----------
function brisingDazu(n) { if (!n) return; G.supplies += n; }
// Nach einem normalen Kampf: kein Kartenfenster, nur der Lohn, groß und kurz
function lohnZeigen(n, titel, done) {
  const erstes = !G.flags.brising_gesehen; G.flags.brising_gesehen = true; brisingDazu(n); saveGame(); if (typeof stage !== 'function' || !stage()) return done();
  const el = document.createElement('div'); el.className = 'reward-screen lohn14'; el.id = 'ov-lohn';
  el.innerHTML = `<h2>${titel}</h2><div class="lohn-zahl">+${n}${zeichen('vorrat')}</div><div class="sub">${erstes ? 'Brising ist euer einziges Geld. Beim Händler bekommst du dafür Karten und Heilung. Ein bisschen war noch auf den Schlitten.' : `Brising · du hast ${G.supplies}`}</div><button class="btn red">Weiter</button>`;
  stage().appendChild(el); sfx('reward'); el.querySelector('button').onclick = () => { el.remove(); done(); };
}
// Lohn der zweiten Elite: eine Karte verbessern. Gemessen 25.12.2026: Damit lohnt sich der harte Weg (78 % gegen 70 %), wer abwechselt, fährt am besten (85 %)
function schmiedeLohn(done) { if (!G.deck.some(c => !c.up && CARDS[c.id].up)) return done(); pickCard('Zwei Eliten besiegt. Welche Karte verbesserst du?', c => !c.up && CARDS[c.id].up, i => { if (i !== null && i !== undefined && G.deck[i]) { G.deck[i].up = true; kartenEreignis(G.deck[i].id, 'besser'); } saveGame(); done(); }, 'up'); }
// ---------- Truhe: ein großer Moment ----------
function truheOeffnen(done, titel) {
  const zieh = () => { for (let k = 0; k < 12; k++) { const x = randomRelic(rnd() < .55 ? ['common'] : ['uncommon', 'rare']) || randomRelic(['common', 'uncommon', 'rare']); if (x && x !== 'torvalds_speer' && !L.includes(x)) return x; } return null; }, L = []; L.push(zieh()); L.push(zieh()); const W = L.filter(Boolean), id = W[0]; if (!id) return lohnZeigen(LOHN.truhe * 2, 'Die Truhe', done);
  const el = document.createElement('div'); el.className = 'truhe14'; el.id = 'ov-truhe';
  el.innerHTML = `<div class="tr-strahl"></div><h2>${titel || 'Eine Truhe der alten Welt'}</h2><button class="tr-kiste" aria-label="Truhe öffnen"><img class="zu" src="assets/ui_truhe_zu.webp" alt=""><img class="offen" src="assets/ui_truhe_offen.webp" alt=""></button><p class="tr-tipp">Antippen</p>`;
  stage().appendChild(el);
  el.querySelector('.tr-kiste').onclick = () => { if (el.classList.contains('auf')) return; el.classList.add('auf'); sfx('chime');
    setTimeout(() => { el.insertAdjacentHTML('beforeend', `<div class="tr-relikt"><div class="tr-zwei">${W.map(x => `<div class="tr-eins">${reliktMedaillon(x)}<b>${RELICS[x].name}</b><span>${reliktText(x)}</span><button class="btn red" data-r="${x}">Nehmen</button></div>`).join('')}</div>${W.length > 1 ? '<p>Nur eines davon. Das andere zerfällt.</p>' : ''}</div>`); sfx('reward');
      el.querySelectorAll('.tr-relikt button').forEach(b => b.onclick = () => { gainRelic(b.dataset.r); if (typeof logbuch === 'function') logbuch('truhe', { relikt: b.dataset.r, auswahl: W }); el.remove(); saveGame(); done(); }); }, typeof fxAn === 'function' && !fxAn() ? 60 : 900); };
}
Object.keys(ELITE_WERT).forEach(k => { const f = ROUTE_FIGHTS[k]; if (!f) return; const alt = f.hpBonus || 1; f.hpBonus = k === 'a2_rudel' ? alt * ELITE_WERT[k][0] : ELITE_WERT[k][0]; f.dmgBonus = ELITE_WERT[k][1]; });
{ const cs = combatStart; combatStart = function (cfg) { const r = cs.apply(this, arguments); if (cfg && cfg.title === 'Die Brenner von Grünfjord') C.enemies.forEach(e => { if (e.key === 'fackel') e.pattern = e.pattern.map(p => p.t === 'blk' ? Object.assign({}, p, { v: Math.min(3, p.v) }) : p); }); return r; }; }   // sonst zieht sich der letzte Fackelträger
// ---------- Orte auf dem Weg ----------
{ const alt = SCENES.knoten; SCENES.knoten = () => {
    if (!v14()) return alt();
    const nd = curNode(), frage = nd.t === '?', t = frage && nd.als ? nd.als : nd.t, marke = frage ? '? · ' : '';
    if (t === 'kampf' || t === 'elite') { const f = ROUTE_FIGHTS[nd.id], R = G.route, zweite = t === 'elite' && R && G.reise[R.i] && G.reise[R.i][R.p] && G.reise[R.i][R.p].art === 'hart' && G.reise[R.i][R.p].nodes.slice(0, R.n).some(x => x.t === 'elite');   // zweite Elite auf dem harten Weg
      return { bg: 'marsch', img: 'ev_' + nd.id, portrait: f.portrait, kicker: `${marke}${NODE_TYPES[t].icon} ${NODE_TYPES[t].label.toUpperCase()}`, title: f.title, html: typeof f.html === 'function' ? f.html() : f.html,
        choices: [{ text: 'Kämpfen', meta: t === 'elite' ? `Harter Kampf · eine Karte${zweite ? G.reise[R.i][R.p].bonus === 'selten' ? ' · selten · +5 LP' : ' · eine Karte verbessern · +5 LP' : ''} · +${LOHN.elite} Vorräte` : `+${LOHN.normal} Vorräte`, red: true, action: () => startFight({ title: f.title, enemies: f.enemies, isElite: t === 'elite', rewards: zweite && G.reise[R.i][R.p].bonus === 'selten' ? 'selten' : t === 'elite' ? 'elite' : 'normal', hpBonus: f.hpBonus, dmgBonus: f.dmgBonus, waechst: f.waechst,
          onWin: () => { if (f.onWin) f.onWin(); if (nd.id === 'baer') G.flags.baer = 'erlegt'; if (!zweite) return nodeDone(); const h = Math.min(REISE14.heil, maxHpEff() - G.hp); G.hp += h; const satz = h ? `Zwei harte Kämpfe, beide gewonnen. Alle atmen durch: +${h} LP.` : undefined; G.reise[R.i][R.p].bonus === 'selten' ? nodeDone(satz) : schmiedeLohn(() => nodeDone(satz)); } }) }] }; }
    if (t === 'truhe') return { bg: 'marsch', img: 'kl_rune', portrait: null, kicker: '▣ TRUHE', title: 'Etwas unter dem Eis', html: '<p>Bror klopft den Schnee ab. Darunter liegt Holz, mit Brising beschlagen, älter als der Winter.</p>'.replace('Bror', G.companions.includes('bror') && !G.flags.akt2 ? 'Bror' : 'Astrid'),
      choices: [{ text: 'Die Truhe öffnen', red: true, action: () => truheOeffnen(() => nodeDone()) }] };
    if (t === 'fund') return { bg: 'marsch', img: 'ev_u_schlitten', portrait: 'kaelen', kicker: '? · FUND', title: 'Ein Beutel im Schnee', html: '<p>Kein Mensch weit und breit. Nur ein Beutel, und darin klimpert es.</p>',
      choices: [{ text: 'Einstecken', meta: `+${LOHN.truhe} Vorräte`, red: true, action: () => { brisingDazu(LOHN.truhe); nodeDone(); } }] };
    if (t === 'haendler' && frage) { const s = ROUTE_SHOPS[nd.id]; return { bg: 'marsch', portrait: s.portrait, kicker: '? · ⚖ HÄNDLER', title: s.title, html: typeof s.html === 'function' ? s.html() : s.html, choices: [{ text: 'Handeln', action: () => openShop(nd.id, s.who, s.intro) }, { text: 'Weiterziehen', red: true, action: () => nodeDone() }] }; }
    return alt(); }; }
// Ereignisse stehen seit dem Start fest. Passt eines gerade nicht, rückt ein anderes nach. Ist ein Held fort, kann er hier zurückkommen (treck.js)
{ const alt = resolveUnknown; resolveUnknown = function (node) {
    const r = G.route, key = r.i + '_' + r.p + '_' + r.n; if (!v14() || r.res[key] || node.fix && !G.flags['seen_' + node.fix]) return alt(node);
    G.usedUnknown = G.usedUnknown || [];
    if (typeof treckHeldFort === 'function' && treckHeldFort() && !G.flags.held_ruf) { G.flags.held_ruf = true; return (r.res[key] = 'u_rueckkehr'); }
    if (node.ev && EVENTS[node.ev] && !G.usedUnknown.includes(node.ev) && (!EVENTS[node.ev].when || EVENTS[node.ev].when())) { G.usedUnknown.push(node.ev); return (r.res[key] = node.ev); }
    return alt(node); }; }
// Jagen: freiwillig, einmal je Etappe, am Ende des Weges
{ const alt = SCENES.weg; SCENES.weg = () => { const sc = alt(), r = G.route; if (!v14() || !r) return sc;
    if (r.p !== null && r.p !== undefined) { const path = wegeDerEtappe(r.i)[r.p]; sc.html = `<p><strong>${path.name}</strong> nach ${placeName(LEGS[r.i].to)}</p>`;
      if (r.n >= path.nodes.length && !r.jagd) sc.choices.unshift({ text: 'Vorher noch jagen gehen', meta: `Kampf · +${LOHN.jagd} Vorräte`, action: () => { const f = ROUTE_FIGHTS[r.i % 2 ? 'j_hund' : 'j_wolf']; startFight({ title: f.title, enemies: f.enemies, hpBonus: f.hpBonus, rewards: 'jagd', onWin: () => { r.jagd = true; go('weg'); } }); } }); }
    return sc; }; }
// Nichts isst mehr
{ const m = marschKosten; marschKosten = t => v14() ? 0 : m(t); const s = supplyMeta; supplyMeta = (a, b) => v14() ? '' : s(a, b); const a = aufenthaltMeta; aufenthaltMeta = (i, vorne) => v14() ? vorne : a(i, vorne);
  const w = aufenthalt; aufenthalt = i => { if (!v14()) return w(i); const r = aufenthaltTage(i); if (r && G.aufenthaltVon !== i) { G.aufenthaltVon = i; G.day += r; } };
  const f = finishLeg; finishLeg = (i, x) => { if (!v14()) return f(i, x); const L = LEGS[i]; x = x || (G.leg && G.leg.extra) || 0; const um = Math.min(x, G.supplies); G.supplies -= um; G.day += L.days + x; G.km += L.km; G.sick = 0; G.station = i + 1; (G.ankunft = G.ankunft || {})[G.station] = G.day; const vorLP = G.hp; G.hp = Math.min(maxHpEff(), G.hp + NACHT_HEILT); return (G.hp > vorLP ? [`Die Nacht hat gutgetan: +${G.hp - vorLP} LP.`] : []).concat(um ? `Der längere Weg hat ${um} Brising gekostet.` : []); }; }
const NACHT_HEILT = 3;   // [Wert]

// Stärke der Gegner je Etappe [Leben, Schaden], gemessen mit tests/umbau_akt1.js. Endgegner behalten ihre eigenen Werte. Akt II am 26.12.2026 angehoben (vorher 95 % für gute Decks), Eliten in Akt II am 27.12.2026 weniger Leben, mehr Schaden (S-71: vorher schlug eine Elite mit 2, ein normaler Gegner mit 5)
// 27.12.2026 (Entwickler: Grinden kurz und knackig, Länge und Gefahr bei den großen Kämpfen): normale Kämpfe weniger Leben, mehr Schaden, Eliten länger
const STAERKE14 = { normal: { 0: [.65, 1.2], 1: [.75, 1.2], 2: [1.02, 1.5], 3: [1.2, 1.45], 4: [1.35, 1.45], 5: [1, 1.1], 6: [1.05, 1.05], 7: [1.15, 1.05], 8: [1.2, 1.1], 10: [1.3, 1.12] },
  elite: { 0: [.8, 1.08], 1: [.98, .93], 2: [1.45, 1.28], 3: [1.7, 1.42], 4: [1.8, 1.14], 5: [1.15, .8], 6: [1.2, .75], 7: [1.1, .73], 8: [1.28, .8], 10: [1.4, .82] } };
function staerke14(cfg) { if (!v14() || !einfach() || cfg.isBoss || cfg.isTraining || !G.route && cfg.etappe === undefined && !(G.station >= 1 && G.station <= 4) || cfg.scripted) return null;
  const i = cfg.etappe !== undefined ? cfg.etappe : G.route ? G.route.i : G.station, w = STAERKE14[cfg.isElite ? 'elite' : 'normal'][i]; if (!w) return null;
  const h = G.hard ? (i ? .88 : .78) : 1; return { hp: w[0] * h, dmg: w[1] * h }; }   // Schwer: Der allgemeine Aufschlag wäre in kleinen Zahlen sonst zu viel

// ---------- Befunde aus dem A/B-Test (25.12.2026) ----------
const wegSatz14 = { hart: 'Mehr Gefahr, mehr Beute.', sicher: 'Weniger Kämpfe, weniger Beute.' };
// Vorräte gibt es nicht mehr: überall Brising, keine Warnung vor dem Hungern
const inBrising = s => v14() && typeof s === 'string' ? s.replace(/Tage? Vorräte|Vorräte|Vorrat/g, 'Brising') : s;
{ const d = departOrWarn; departOrWarn = (i, fn, rast) => { if (!v14()) return d(i, fn, rast); const s = G.supplies; G.supplies = 999; try { return d(i, () => { if (G.supplies === 999) G.supplies = s; fn(); }, rast); } finally { if (G.supplies === 999) G.supplies = s; } };
  const c = clog; clog = s => c(inBrising(s)); }
// Händler in Windheim: Wer nur harte Wege geht, bleibt sonst auf seinem Brising sitzen
{ const alt = SCENES.vindheimr_hub; SCENES.vindheimr_hub = () => { const sc = alt(); if (v14()) sc.pins = sc.pins.concat({ x: 73, y: 84, label: 'Mühlenmarkt · Tausch', action: () => openShop('mühlenmarkt', 'Mühlenmarkt', '') }); return sc; };
  const l = SCENES.hrafnvik_loki; SCENES.hrafnvik_loki = () => { const sc = l(); if (G.visited.loki) { sc.html = '<p class="regie">Der Steg ist leer. Im Schnee sind Spuren, die nach zehn Schritten aufhören.</p>'; sc.portrait = null; sc.title = 'Der Nebelsteg'; sc.choices = [back(null, 'hrafnvik_hub')]; } return sc; };
  const s = SCENES.kluft_schlucht; SCENES.kluft_schlucht = () => { const sc = s(), c = sc.choices[0]; if (v14() && c) { c.meta = 'Harter Kampf · eine Karte · +4 Vorräte'; const a = c.action; c.action = () => { const st = startFight; startFight = cfg => st(Object.assign(cfg, { isElite: true, waechst: [0], rewards: 'elite' })); try { a(); } finally { startFight = st; } }; } return sc; }; }

// Endgegner am See: Bei halben LP kommt Verstärkung statt noch mehr LP (Entwickler: „neue Gegner statt viele LP“; Neuling: „wie eine Elite mit mehr LP“)
{ const alt = hitEnemy; hitEnemy = function (e) { const x = alt.apply(this, arguments);
    if (v14() && C && C.isBoss && e && SEE_BOSS[e.key] && !e.gerufen && e.hp > 0 && e.hp <= e.maxHp / 2) { e.gerufen = true; e.mut += 2;   // eigenes Merkmal (S-70): `halb` heißt „halber Schaden“ und wird jede Runde gelöscht, darum rief er jede Runde neu
     
      [['sonde', 'Zählsonde'], ['laeuterer', 'Läuterer']].slice(0, G.hard ? 2 : 1 + (rnd() < .5 ? 1 : 0)).forEach(([k, name]) => { const h = JSON.parse(JSON.stringify(e)), t = kleinerGegner(k), lp = G.hard ? 20 : 16;
        Object.assign(h, { key: k, bild: t.bild || k, sprite: t.sprite, name, i: C.enemies.length, hp: lp, maxHp: lp, block: 0, vuln: 0, weak: 0, frost: 0, mut: 0, weg: false, aimed: false, acts: 0, phase: 1, phase2: null, pIdx: 0, skip: true, waechst: false, pattern: [{ t: 'atk', v: isStory() ? 3 : 5, n: 'Nadelstich' }, { t: 'blk', v: 5, n: 'Surren' }] });
        ['trait', 'traitText', 'aktSatz', 'karte', 'beute', 'hunger', 'herkunft'].forEach(f => delete h[f]); C.enemies.push(h); });
      clog(`${e.name} ruft Verstärkung.`); KAMPF_HOOKS.fx({ type: 'welle' }); }
    if (v14() && C && C.isBoss && e && SEE_BOSS[e.key] && e.hp <= 0) C.enemies.forEach(h => { if (h !== e && h.hp > 0) { h.hp = 0; h.weg = true; } });   // fällt der Endgegner, laufen die Helfer davon
    return x; }; }

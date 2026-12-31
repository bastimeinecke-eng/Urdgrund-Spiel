// Neustart am Schlitten (Entwickler, 27.12.2026): Zu Beginn von Akt II (nach dem Kampf, in dem die Glut am Reif verpufft) und von Akt III (Ylva)
// baut man das Deck neu. Alles liegt offen da, man nimmt n Karten. Vorher waren das bis zu acht Belohnungsfenster nacheinander.
// Akt III ist ein echter Neustart: Karis Karten bleiben zurück, mit gehen nur Dinge, die nicht am Deck hängen (Relikte, Brising, Begleiter).
const ZORN_ART = { macht: ['k_kraft', 'k_bruell', 'k_blut', 'k_schule', 'k_dick', 'k_heute'], nutzt: ['k_anlauf', 'k_dreimal', 'k_alles', 'k_faust', 'k_aua', 'k_fell', 'k_rundum', 'k_gabel'], wunden: ['k_narben', 'k_weh', 'k_schorf', 'k_kratz', 'k_fieber', 'k_liste'] };
const umbauArt = id => { const y = typeof V39 !== 'undefined' && V39.karten.find(k => k.id === id && k.v === 'ylva'); if (y) return y.g === 'Standard' ? 'OHNE BONUS' : VOLK_BUILD(y.g).toUpperCase();
  return ZORN_ART.macht.includes(id) ? 'MACHT ZORN' : ZORN_ART.nutzt.includes(id) ? 'NUTZT ZORN' : ZORN_ART.wunden.includes(id) ? 'WUNDEN' : (KARI39[id] || {}).g === 'trotz' ? 'KOSTET LEBEN' : 'IMMER GUT'; };
const zieh14 = (L, n, da) => { const a = L.filter(id => !da.includes(id)), out = []; while (out.length < n && a.length) out.push(a.splice(Math.floor(rnd() * a.length), 1)[0]); return out; };
// Akt II: jede Sorte liegt sicher da, damit ein Plan möglich ist, aber nie nur eine Sorte
function zornVorrat(n) {
  const Z = k39('trotz'), F = k39('').filter(id => !istEinfach(id)), P = [], dazu = (L, k) => P.push(...zieh14(L, k, P));
  dazu(Z.filter(id => ZORN_ART.macht.includes(id)), 3); dazu(Z.filter(id => ZORN_ART.nutzt.includes(id)), 2); dazu(Z.filter(id => ZORN_ART.wunden.includes(id)), 3); dazu(['k_lohn'], 1); dazu(Z.filter(id => umbauArt(id) === 'KOSTET LEBEN'), 1);   // „Wird schon wieder“ liegt immer da: Beide Wege zahlen mit Leben
 
  dazu(F.filter(id => CARDS[id].type === 'Block'), 2); dazu(F, Math.max(1, n + 7 - P.length)); return P; }
const YLVA14 = { nimm: 5, frei: 3 };   // [Wert]
const ylvaVorrat = () => { const P = [].concat(...V39.builds.ylva.map(b => V39.kern[b].concat(YLVA_WERT.saga[b]))); return P.concat(zieh14(V39.pool('Standard'), YLVA14.frei, P)); };
// Relikte, die auch ohne Karis Karten etwas nützen
const relikteFuerYlva = () => (G.kariRelikte || []).filter(k => RELICS[k] && !RELICS[k].story && k !== 'karis_echo' && reliktPasst(k, 'ylva') && !/Zorn|Hitze|Glut|überhitz|Speer|Saga/i.test(RELICS[k].text + reliktText(k)));

// o: { art: 'zorn' | 'ylva', pool: [ids], n, stufen, titel, satz }. Der offene Vorrat wird gespeichert, Neuladen mischt nicht neu
function umbauWahl(o, done) {
  const U = G.umbau14 = G.umbau14 && G.umbau14.art === o.art ? G.umbau14 : Object.assign({ wahl: [] }, o); saveGame();
  const karte = i => ({ id: U.pool[i], up: U.wahl.indexOf(i) >= 0 ? U.wahl.indexOf(i) < U.stufen && !!CARDS[U.pool[i]].up : false });
  const zeig = () => { const alt = document.querySelector('#ov-umbau .ov-body'), y = alt ? alt.scrollTop : 0, rest = U.n - U.wahl.length;
    overlay('ov-umbau', U.titel, `<p class="probe-t">${U.satz}${U.stufen ? ` Deine ${U.stufen === 1 ? 'erste Karte ist' : `ersten ${U.stufen} Karten sind`} schon verbessert.` : ''}</p>${sortenZeile(U.wahl.map(i => U.pool[i]))}
      <div class="cardgrid pickgrid umbau-pool">${U.pool.map((id, i) => `<button class="pick${U.wahl.includes(i) ? ' rat' : !rest ? ' schon' : ''}" onclick="window._um(${i})">${cardHTML(karte(i), 'sm')}<span class="updiff">${U.wahl.includes(i) ? 'EINGEPACKT' : umbauArt(id) + sortenMarke(id, U.wahl.map(x => U.pool[x]))}</span></button>`).join('')}</div>
      <p class="pack-t">Das hast du schon · ${G.deck.length}</p><div class="cardgrid pack-rest">${stapel(G.deck).map(g => `<button class="pick" onclick="karteGross({ id: '${g.c.id}', up: ${!!g.c.up} })">${cardHTML(g.c, 'sm')}${g.n > 1 ? `<span class="stackn">×${g.n}</span>` : ''}</button>`).join('')}</div>`,
      [{ text: rest ? `Noch ${rest} ${rest === 1 ? 'Karte' : 'Karten'}` : 'So ziehen wir los', red: true, disabled: rest > 0, action: () => { closeOverlay('ov-umbau'); umbauFertig(U.wahl.map(karte)); done(); } }], true);
    const neu = document.querySelector('#ov-umbau .ov-body'); if (neu) neu.scrollTop = y; };
  window._um = i => { const k = U.wahl.indexOf(i); if (k >= 0) { U.wahl.splice(k, 1); saveGame(); return zeig(); }
    if (U.wahl.length >= U.n) return toast(`Voll: ${U.n} Karten. Tippe eine eingepackte an, um sie herauszunehmen.`);
    karteGross({ id: U.pool[i], up: U.wahl.length < U.stufen && !!CARDS[U.pool[i]].up }, { okText: 'Einpacken', ok: () => { U.wahl.push(i); saveGame(); zeig(); } }); };
  window._uz = zeig; zeig();
}
// Was die Wahl bewirkt, ohne Bildschirm
function umbauFertig(L) {
  const art = G.umbau14 && G.umbau14.art; delete G.umbau14;
  L.forEach(c => { if (art === 'ylva') probeKarte(c.id); else G.deck.push({ id: c.id, up: !!c.up }); kartenEreignis(c.id, 'neu'); if (typeof logbuch === 'function') logbuch('karte', { id: c.id, wie: 'schlitten', wo: G.scene }); });
  if (art === 'ylva') { const B = V39.builds.ylva, z = b => L.filter(c => (V39.karten.find(k => k.id === c.id) || {}).g === b).length; G.ylvaBuild = z(B[1]) > z(B[0]) ? B[1] : B[0]; G.probe = undefined; }
  saveGame(); }
// Akt II
zornWahl = function (n, done) { G.flags.zornwahl = n; if (n <= 0 && !G.umbau14) return done();
  const st = G.umbau14 ? 0 : G.flags.zornstufen || 0; if (st) G.flags.zornstufen = 0;
  umbauWahl({ art: 'zorn', pool: G.umbau14 ? [] : zornVorrat(n), n, stufen: Math.min(st, n), titel: `Neu packen: Nimm ${n} Karten`, satz: 'Die Glut liegt auf dem Schlitten, gegen Reif hilft sie nicht. Zwei Wege: Werde <b>zornig</b> und lass alles auf einmal los. Oder steck <b>Wunden</b> ein und zahl sie heim.' },
    () => { G.flags.zornwahl = 0; saveGame(); deckAnzahl() > deckPlatz() ? packen({ titel: 'Das Deck ist zu voll', done }) : done(); }); };
// Akt III
ylvaBuild = function (done) { const R = relikteFuerYlva().map(k => RELICS[k].name);
  umbauWahl({ art: 'ylva', pool: G.umbau14 && G.umbau14.art === 'ylva' ? [] : ylvaVorrat(), n: YLVA14.nimm, stufen: 0, titel: `Ylva packt neu: Nimm ${YLVA14.nimm} Karten`, satz: `Karis Karten bleiben zurück.${G.relics.length > 1 ? ` Mit gehen seine Dinge: ${G.relics.filter(k => RELICS[k] && !RELICS[k].story).map(k => RELICS[k].name).join(', ')}.` : ''} ${VOLK39.ylva.satz}` }, done); };
{ const alt = a3Beginn; a3Beginn = function () { const neu = G.figur !== 'ylva' && v14(); alt.apply(this, arguments); if (!neu) return; relikteFuerYlva().forEach(k => { if (G.relics.includes(k)) return; G.relics.push(k); if (RELICS[k].pickup) RELICS[k].pickup(); });   // nicht gainRelic: Sie sind nicht neu gefunden
  G.hp = maxHpEff(); saveGame(); }; }

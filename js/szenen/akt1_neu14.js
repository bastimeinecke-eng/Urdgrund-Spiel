// T-74 (E-114, Entwickler im Popup, 27.12.2026): Akt I, Anfang und Mitte neu. Nur neue Läufe (v14).
// Wortlaut: docs/story/neufassung/akt1.md → werkzeuge/skripte/akt1_filme.py → regie_plan.js. Hier steht, was Wahlen kosten und was wann kommt. Spätere Folgen: folgen14.js.
const KOSTEN14 = { pfahlRast: 10, torEssen: 4, namenEssen: 4, tragen: 3 };   // [Wert] Rast in Zehnteln wie openRest (10 = 4 LP), Brising, LP
const wahl14 = (flag, wert, meta, dazu, nach) => ({ meta, act: () => { G.flags[flag] = wert; if (dazu) dazu(); }, nach: nach || (() => renderScene()) });
// ---------- Grünfjord: nur Jon und Astrid. Gunnar und Nils kommen am zweiten Abend dazu ----------
v14An('skjoldvik_hub', alt => { G.flags.apfel = true; const sc = alt(); if (sc.pins) sc.pins = sc.pins.filter(p => !/Kornspeicher|Gunnar/.test(p.label)); return sc; });
// ---------- Etappe 2: erst Ylvas Brief, dann Egil und Lokis Angebot. Etappe 4: Lokis Zinsen unter dem Berg ----------
{ const alt = startRoute; startRoute = i => { if (v14()) { if (i === 1) G.flags.zs1 = G.flags.zs1 || true; if (i === 2) G.flags.zs2 = G.flags.zs2 || true; if (i === 3 && G.flags.pfaehle === 'verbrannt') G.flags.zs3 = G.flags.zs3 || true;   /* keine Schilder mehr, die Ylva abgehen kann */ if (i === 4 && !G.flags.zurueckgelassen) G.flags.zs4 = G.flags.zs4 || true; } return alt(i); }; }
{ const alt = zsWeiter; zsWeiter = i => { if (i === 2 && v14() && G.route && G.route.i === 2) { G.flags.zs2 = true; return go('weg'); } return alt(i); }; }
v14An('weg', alt => { const r = G.route; if (!r || r.p === null || r.p === undefined) return alt();
  const ende = r.n >= wegeDerEtappe(r.i)[r.p].nodes.length, weg = () => go('weg'), spaeher = () => G.flags.ylva_namen === undefined ? go('zs_ylva2') : weg();   // erst der Brief, dann die toten Späher: Dort ist Pelle schon bekannt
  if (r.i === 2 && r.n >= 1 && !G.flags.ylva_brief) return regie('06_ylva_brief', { optionen: [wahl14('ylva_brief', 'ehrlich', 'Ehrlich', 0, spaeher), wahl14('ylva_brief', 'versprochen', 'Ein Versprechen', 0, spaeher)] });
  if (r.i === 2 && G.flags.ylva_brief && G.flags.ylva_namen === undefined) { G.scene = 'zs_ylva2'; return SCENES.zs_ylva2(); }   // nach dem Brief neu geladen
  if (r.i === 3 && (r.n >= 1 || ende) && G.flags.ylva_loki === undefined) return regie('37_egil', { optionen: [wahl14('ylva_loki', false, 'Du kommst nach ihm an. Du schuldest niemandem etwas.', 0, weg), wahl14('ylva_loki', true, 'Du bist zwei Tage früher dort. Loki holt sich etwas dafür.', 0, weg)] });
  if (r.i === 4 && r.n >= 1 && G.flags.took_loki && !G.flags.loki_preis) return regie('22f_zinsen', { optionen: [
    wahl14('loki_preis', 'vorraete', '−4 Brising', () => { G.supplies = Math.max(0, G.supplies - 4); }, weg), wahl14('loki_preis', 'karte', 'Ballastkarte „Lokis Fluch“ ins Deck', () => addBallast('seidr_schuld', 'Zwergenhall, Lokis Zinsen'), weg)] });
  return alt(); });
// ---------- Windheim: die Pfähle ----------
v14An('vindheimr_hub', alt => { if (!introFaellig('vindheimr', () => G.companions.includes('odr') || G.visited.friedhof || G.flags.rest_v || G.flags.werkstatt)) { const sc = mitMerk('vindheimr', alt()); if (G.flags.pfaehle === 'verbrannt' && sc.pins) sc.pins = sc.pins.filter(p => !/Friedhof|Nummern|Pfähle/.test(p.label)); return sc; }
  if (!G.flags.pfaehle) return regie('20_windheim', { optionen: [
    wahl14('pfaehle', 'verbrannt', 'Eure nächste Rast heilt mehr', () => { G.flags.rast_plus = KOSTEN14.pfahlRast; addChronik(`Tag ${G.day} · Windheim: Vierhundert Pfähle brennen. Nils hat alle Nummern abgeschrieben.`); }),
    wahl14('pfaehle', 'stehen', 'Ein Kind stirbt · eure nächste Rast heilt weniger', () => { G.flags.rast_plus = -KOSTEN14.pfahlRast; loseSurvivors(1, 'In der kalten Nacht von Windheim erfriert ein Kind'); })] });
  return { ...regie('20b_odd'), ende: () => { introWar('vindheimr'); oddDabei(); saveGame(); go('vindheimr_hub'); } }; });
{ const alt = openRest; openRest = opt => { if (v14() && G.flags.rast_plus && !opt.plus14) { opt.plus14 = true; opt.heal = Math.max(5, opt.heal + G.flags.rast_plus); const f = opt.onDone; opt.onDone = () => { delete G.flags.rast_plus; if (f) f(); }; } return alt(opt); }; }
// ---------- Nebel-Kamm: umsehen, dann legt der Spieler selbst die Hand an die Rippe ----------
v14An('nebelkamm_arrival', () => introFaellig('nebelkamm', () => G.flags.rast_kuppel) ? { ...regie('21_nebelkamm'), ende: () => { introWar('nebelkamm'); saveGame(); go('nebelkamm_hub'); } } : SCENES.nebelkamm_hub());
v14An('nebelkamm_hub', alt => { const sc = mitMerk('nebelkamm', alt()); if (G.flags.nida14) return sc;
  sc.pins = sc.pins.filter(p => !/Feuerstelle/.test(p.label)).map(p => /Windschatten/.test(p.label) ? { ...p, label: G.flags.rast_kuppel ? 'Windschatten ✓' : 'Windschatten · Kurz rasten', done: G.flags.rast_kuppel, action: () => { if (G.flags.rast_kuppel) return toast('Ihr habt hier schon gerastet.'); if (G.supplies < 3 || G.hp >= maxHpEff()) return toast(G.hp >= maxHpEff() ? 'Kari braucht gerade keine Rast.' : 'Dafür fehlt euch Brising.'); G.supplies -= 3; G.hp = Math.min(maxHpEff(), G.hp + 6); G.flags.rast_kuppel = true; saveGame(); toast('−3 Brising · +6 LP'); renderScene(); } } : p);
  sc.choices = [{ text: 'Hand an die Rippe legen', red: true, action: () => go('nebelkamm_licht') }]; return sc; });
Object.assign(SCENES, {
  nebelkamm_licht: () => film2('licht') ? { bg: 'ne_automaten_wach', img: 'ne_automaten_wach', portrait: 'odr', kicker: `NEBEL-KAMM · TAG ${G.day}`, title: 'Zwei Automaten', html: '', choices: [{ text: 'Die Automaten niederkämpfen', meta: 'Kampf', red: true, action: () => startFight({ title: 'Wächter der Geister-Kuppeln', relikt: true, enemies: ['laeuterer', 'sonde'], onWin: () => { G.flags.flucht14 = 0; go('nebelkamm_flucht'); } }) }] }
    : zeig2('licht', '21b_licht'),
  // Die Jäger, das Seil, das Tor: vier kurze Filme, zwei Wahlen. G.flags.flucht14 merkt sich, wie weit man ist
  nebelkamm_flucht: () => { const F = G.flags, n = F.flucht14 || 0, weiter = () => { F.flucht14 = n + 1; saveGame(); renderScene(); }, triage = wer => { (F.treck = F.treck || {})[4] = true; G.treck.weg.push({ wer, i: 4, tag: G.day }); };
    const merk = () => { F.flucht14 = n + 1; };   // schon in act: Neuladen während der Antwort kostet sonst doppelt
    if (n === 0) return regie('21c_jaeger', { optionen: [
      { meta: 'Acht bleiben im Schnee', nach: weiter, act: () => { merk(); triage('alte'); F.kranke = 'fort'; if (G.treck.alte > 0) G.treck.alte--; F.zurueckgelassen = (F.zurueckgelassen || 0) + 8; loseSurvivors(8, 'Am Nebel-Kamm bleiben die Kranken zurück'); } },
      { meta: `Zwei sterben beim Ziehen · −${KOSTEN14.tragen} LP`, nach: weiter, act: () => { merk(); triage('getragen'); F.kranke = 'getragen'; loseSurvivors(2, 'Zwei, die die Schlitten mit den Kranken zogen, stehen nicht mehr auf'); G.hp = Math.max(1, G.hp - KOSTEN14.tragen); } }] });
    if (n === 1) return { ...regie('21d_seil'), ende: weiter };
    if (n === 2) return regie('21e_fremde', { optionen: [
      wahl14('kamm_tor', 'offen', `−${KOSTEN14.torEssen} Brising · sie ziehen mit euch`, () => { merk(); G.supplies = Math.max(0, G.supplies - KOSTEN14.torEssen); G.treck.neue = 1; F.neue_da = true; addChronik(`Tag ${G.day} · Nebel-Kamm: Astrid erkennt die Leute von der Mauer. Diesmal bleibt das Tor offen.`); }, weiter),
      wahl14('kamm_tor', 'zu', 'Ihr verliert nichts', () => { merk(); addChronik(`Tag ${G.day} · Nebel-Kamm: Das Tor im Fels fällt zu. Jemand klopft.`); }, weiter)] });
    return { ...regie('21f_zu'), ende: () => { F.nida14 = 'treppe'; F.seen_kraterspalt = true; saveGame(); go('nida_treppe'); } }; },
  // ---------- Zwergenhall: die Nacht auf der Treppe ist die Rast, dann die Lichter ----------
  nida_treppe: () => { const F = G.flags; if (!film2('nacht')) return zeig2('nacht', '22_nacht'); if (F.nida14 === 'hub') return SCENES.nida_hub();
    return { bg: 'ni_halle', img: 'ni_halle', portrait: null, kicker: `ZWERGENHALL · TAG ${G.day}`, title: 'Unten an der Treppe', html: F.rest_n ? '<p>Es ist stockdunkel.</p>' : '', choices: [
      { text: F.rest_n ? 'Gerastet ✓' : 'Auf der Treppe rasten', disabled: F.rest_n, action: () => openRest({ heal: 15, upgrade: G.companions.includes('odr'), onDone: () => { F.rest_n = true; saveGame(); renderScene(); } }) },
      { text: 'Die Hand an die Wand legen', red: true, action: () => go('nida_licht') }] }; },
  nida_licht: () => ({ ...regie('22b_lichter'), ende: () => { G.flags.nida14 = 'hub'; introWar('nida'); saveGame(); go('nida_hub'); } })
});
v14An('nida_hub', alt => { const sc = alt(); if (!G.flags.nida14 || !sc.pins) return sc; const da = !!G.flags.andvari;
  sc.pins = sc.pins.map(p => /Schleusentor/.test(p.label) ? { ...p, label: da ? 'Der Steg ✓' : 'Der Steg · Andvari', done: da, cls: da ? '' : 'start' } : p); if (!da) sc.html = '';
  sc.choices = [{ text: 'Weiter unter dem Berg', meta: da ? 'Wegwahl auf der Karte' : 'Erst zu dem alten Zwerg auf dem Steg', disabled: !da, red: true, action: () => { G.note = {}; go('nida_dreitage'); } }]; return sc; });
// Odd kommt in Zwergenhall nicht von der Treppe herunter, also erklärt er unten auch nichts
v14An('nida_archiv', alt => { const sc = alt(); if (G.flags.nida14) { sc.html = String(sc.html).replace(/<div class="quote[^>]*>(?:(?!<div)[\s\S])*?>Odd<\/span>[\s\S]*$/, ''); sc.portrait = null; } return sc; });
v14An('nida_andvari', alt => { const F = G.flags; if (!F.nida14 || F.andvari) return alt(); G.visited.andvari = true;
  if (!F.zwerg_namen) return regie('22c_andvari', { optionen: [
    wahl14('zwerg_namen', 'alle', `−${KOSTEN14.namenEssen} Brising · die Jäger sind vor euch am See`, () => { G.supplies = Math.max(0, G.supplies - KOSTEN14.namenEssen); G.day += 1; addChronik(`Tag ${G.day} · Zwergenhall: Nils schreibt dreitausend Namen auf. Die letzten hundert ritzt er in den Stein.`); }),
    wahl14('zwerg_namen', '412', 'Ihr verliert nichts')] });
  return { ...regie('22d_brueche'), ende: () => { andvariDabei(); saveGame(); go('nida_hub'); } }; });
SCENES.nida_dreitage = () => ({ ...regie('22e_dreitage'), ende: () => startRoute(4) });

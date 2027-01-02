// Version 1.5 (T-97): Akt I und II spielen das neue Drehbuch. Nur neue Läufe (v14).
// Sätze: js/daten/akt12_plan.js (erzeugt, werkzeuge/skripte/akt12_bauen.py). Was Wahlen kosten, steht weiter in den alten Szenen, hier nur, welcher neue Film den alten ersetzt (M15) und was ganz neu ist.
// Folgen früherer Wahlen stehen als `wenn` in den Daten. FOLGEN (folgen14.js) gilt darum nur noch für Filme, die M15 nicht kennt.
const FILM15 = {}; A12.forEach(f => { FILM15[f.id] = f; });
const wert15 = k => k === 'kleine_lebt' ? (KLEINE_LEBT() && G.flags.a2_sturm !== 'weiter' ? 'ja' : 'nein') : k === 'bror_preis' && G.flags[k] === 'menschen' ? 'waerme' : wert34(k);
const gilt15 = b => !b || b.split('&').every(t => { const [k, w] = t.split('='), v = wert15(k); return w[0] === '!' ? v !== w.slice(1) : w.split('|').includes(v); });
const teil15 = ids => [].concat(...ids.filter(id => gilt15(FILM15[id].nur)).map(id => { const S = FILM15[id].s.filter(e => gilt15(e.wenn)).map(e => { const y = { ...e }; delete y.wenn; return y; }); if (S[0] && !S[0].ein) S[0].ein = 'schwarz'; return S; }));
// f: neue Filme in Reihe. w: Reihenfolge der alten Optionen zu den neuen Antworten. meta: Preis in Zahlen, wo die Geschichte ihn nur andeutet. ohneFolge: Diese Antwort zeigt ihre Folge später
const M15 = {
  '17_gruenfjord': { f: ['a1_02'] }, '17b_schneehuhn': { f: ['a1_03'] }, '17c_knoten': { f: ['a1_04'] }, '17d_ueberfall': { f: ['a1_05', 'a1_06'] }, '01_tor': { f: ['a1_07'] },
  '02_suedhang': { f: ['a1_08'], w: [0, 1], meta: { verschont: 'Ein Pfeil trifft dich: −3 LP' } }, '03_flucht': { f: ['a1_09'] }, '01b_wer_fuehrt': { f: ['a1_10'], w: [0, 1] },
  '23a_alle': { f: ['a1_21'] }, '18b_soren': { f: ['a1_16'], w: [0, 1] }, '18c_gunnar': { f: ['a1_22'], w: [0, 1], meta: { schuldet: '+3 Brising · er schuldet dir etwas' } }, '19_kluft': { f: [] }, '04_bror': { f: ['a1_23'], w: [2, 1], meta: { vorraete: '−4 Brising · die Werkstatt ist verloren', waerme: '−2 Max-LP' } }, '05_bror_frei': { f: ['a1_24'] },
  '06_ylva_brief': { f: ['a1_26'], w: [0, 1] }, '20_windheim': { f: ['a1_27'], w: [0, 1], meta: { verbrannt: 'Eure nächste Rast heilt mehr · eine Last im Deck', stehen: 'Vielleicht überlebt nicht jeder · eure nächste Rast heilt weniger' } }, '20b_odd': { f: ['a1_28'] }, '37_egil': { f: ['a1_31'], w: [1, 0] },
  '21_nebelkamm': { f: ['a1_32'] }, '21b_licht': { f: ['a1_33'] }, '21c_jaeger': { f: ['a1_34'], w: [0, 1], meta: { getragen: 'Zwei sterben, die ziehen · −3 LP' } }, '21d_seil': { f: ['a1_35'] }, '21e_fremde': { f: ['a1_36'], w: [0, 1], meta: { offen: '−4 Brising · zwei Schlitten mit Essen sind verloren' } }, '21f_zu': { f: ['a1_37'] },
  '22_nacht': { f: ['a1_38'] }, '22b_lichter': { f: ['a1_39'] }, '22c_andvari': { f: ['a1_41'], w: [0, 1], meta: { alle: '−4 Brising · die Jäger sind vor euch am See' } }, '22d_brueche': { f: ['a1_42'] }, '22f_zinsen': { f: ['a1_46'], w: [0, 1], nach: ['a1_47'], meta: { vorraete: '−4 Brising', selbst: 'Last „Lokis Fluch“ im Deck' } }, '39_lied': { f: ['a1_48'] },
  '15_see_ankunft': { f: ['a1_49', 'a1_50'] }, '15_see_mass': { f: ['a1_56'] }, '15_see_treppe': { f: ['a1_57'], w: [0, 1], meta: { morgen: 'Alle kommen mit · die Wache will ein Relikt oder zwei Karten · Kammer neun friert' } }, '15_see_aufbruch': { f: ['a1_58'], w: [0, 1], meta: { hoeren: 'Die Wächter holen euch ein: Einer beginnt mit Block' } }, '15_see_zieh': { f: ['a1_59'] }, '15_see_knoten': { f: ['a1_60'] },
  '40_bisher2': { f: ['a2_01'] }, '16_reif': { f: ['a2_02'] }, '16_wuetend': { f: ['a2_03'] }, '24_puppen': { f: ['a2_11'] }, '25_asenwacht': { f: ['a2_12'] }, '25b_aufbruch': { f: ['a2_13'] }, '26_geisel': { f: ['a2_16'], w: [0, 1], meta: { genommen: 'Ihre Jäger sehen es · am Schrein ein Gegner weniger' } },
  '27_schwerterfeld': { f: ['a2_20', 'a2_23'] }, '27b_alter': { f: ['a2_24'] }, '11_viggo': { f: ['a2_25'] }, '11b_zweig': { f: ['a2_26', 'a2_27'] }, '28_moor': { f: ['a2_28'], w: [0, 1, 2], meta: { loki: 'Alle kommen durch · am Schrein fehlt dir der erste Zug' } }, '28b_sturm': { f: ['a2_29'], w: [0, 1], meta: { umgekehrt: 'Zwölf Erwachsene sterben · die Schilde bleiben liegen: −2 Max-LP', weiter: 'Elf Kinder erfrieren · Astrid kämpft nie wieder für dich' } },
  '29_pelle': { f: ['a2_30'] }, '30_hoehle': { f: ['a2_33', 'a2_34'] }, '30b_nacht2': { f: ['a2_37'], w: [0, 1], meta: { gerettet: '−3 Max-LP, Last „Brandnarbe“ · Pelle weiß wieder, wer Ylva ist' } }, '30c_nacht3': { f: ['a2_39', 'a2_40'] }, '30d_morgen': { f: ['a2_42'] }, '35_warnung': { f: [] },
  '31_kliff': { f: ['a2_47'] }, '31b_mauer': { f: ['a2_48'] }, '12_fackel': { f: ['a2_51'], w: [0, 1], nach: ['a2_52'] }, '31c_schritte': { f: ['a2_53'] }, '32_lager': { f: ['a2_57'], w: [2, 0], nach: ['a2_58'], meta: { wagen: 'Hinten bleibt es eine Nacht kalt · −2 LP' } },
  '33_befehl': { f: ['a2_59'] }, '33_befehl_belogen': { f: ['a2_59'] }, '33_befehl_treu': { f: ['a2_59'] }, '33_befehl_decke': { f: ['a2_59'] }, '32b_bote': { f: ['a2_60'], w: [0, 1, 2] }, '32c_abend': { f: ['a2_61'] },
  '34_schrein': { f: ['a2_65'] }, '13_falle': { f: ['a2_66'] }, '34b_pfeil': { f: ['a2_67'] }, '34c_abschied': { f: ['a2_68'] }, '14_bolzen_uebergabe': { f: ['a2_69'] }, '34d_danach': { f: [] } };
const schoen15 = t => t.toLowerCase().split(' ').map((w, i, a) => i && i < a.length - 1 ? w : w.charAt(0).toUpperCase() + w.slice(1)).join(' ');   // DAS KIND -> Das Kind
const LEER15 = () => [{ b: '', dauer: 50 }];   // nichts zu zeigen, gleich weiter
function neu15(id, { optionen, mehr = [], frage } = {}) {
  const m = M15[id], S = teil15(m.f), r = { sequenz: S.length ? S : LEER15(), film: m.f.join('+') }, f = m.f.length && FILM15[m.f[m.f.length - 1]], d = f && f.d[0]; if (!d || !optionen) return r;
  const alt = (REGIE[id] && REGIE[id].wahl ? REGIE[id].wahl.optionen : []), L = optionen.concat(mehr), letzt = [...S].reverse().find(e => e.b) || { b: 'key_nebelwall', k: [50, 45, 1.1] };
  r.frage = frage || d.text;
  r.wahl = d.optionen.map((o, i) => [o, m.w[i]]).filter(([o]) => gilt15(o.wenn)).map(([o, i]) => { const q = L[i], a = alt[i] || {}, bild = n => { const e = (a.folge || [])[Math.min(n, (a.folge || []).length - 1)]; return e && e.b ? { b: e.b, k: e.k } : a.b ? { b: a.b, k: a.k } : { b: letzt.b, k: letzt.k }; };
    const meta = (m.meta || {})[o.wert] || o.meta || (/[−+]\d/.test(q.meta || '') ? q.meta : ''), w = { ...q, text: o.text, meta }; if (a.b) { w.b = a.b; w.k = a.k; } else { delete w.b; delete w.k; }
    w.folge = (m.ohneFolge || []).includes(o.wert) ? [] : o.folge.map(([wer, t], n) => ({ ...bild(n), ...(wer ? { wer: schoen15(wer), text: `„${t}“` } : { text: t }) })); if (/[−+]\d/.test(meta)) w.folge.push({ ...(w.folge.length ? bild(9) : bild(0)), wirkung: (meta.match(/[−+]\d[^·]*/g) || []).join('· ').trim(), still: 2400 });
    if (m.nach) { const act = q.act; w.act = los => { const x = act(los); Array.prototype.push.apply(w.folge, teil15(m.nach)); return x; }; }   // der Film danach hängt oft an dieser Wahl, also erst nach der Wirkung zusammensetzen
    return w; });
  return r;
}
{ const alt = regie; regie = function (id, o) { return v14() && M15[id] ? neu15(id, o) : alt.apply(this, arguments); }; }
// Einmal zeigen, dann weiter: wie zeig2, aber mit neuen Filmen
const zeig15 = (k, ids, danach) => { const S = teil15(ids); return { sequenz: S.length ? S : LEER15(), film: ids.join('+'), ende: () => { film2Aus(k); saveGame(); danach ? danach() : renderScene(); } }; };
// Wahl aus einem neuen Film, der kein altes Gegenstück hat. W: je Antwort { meta, act, nach }
function wahl15(id, W, nach = []) { const f = FILM15[id], d = f.d[0], S = teil15([id]), l = [...S].reverse().find(e => e.b);
  return { sequenz: S, film: id, frage: d.text, wahl: d.optionen.filter(o => gilt15(o.wenn)).map(o => { const x = (typeof W === 'function' ? W(o.wert, o) : W[o.wert]) || {}, meta = x.meta || o.meta, folge = (x.ohneFolge ? [] : o.folge).map(([wer, t]) => ({ b: l.b, k: l.k, ...(wer ? { wer: schoen15(wer), text: `„${t}“` } : { text: t }) }));
    return { text: o.text, meta, folge, act: () => { G.flags[d.flagge] = o.wert === 'ja' ? true : o.wert === 'nein' ? false : o.wert; if (x.act) x.act(); folge.push(...teil15(nach)); }, nach: x.nach || (() => renderScene()) }; }) }; }
// ---------- Freiwillige Gespräche: als Knopf oder Ort mit Film, sonst an der Rast ----------
const schon15 = id => !!((G.flags.frei15 || {})[id]) || !!(G.banter && G.banter.some(i => BANTER[i] && BANTER[i].tief === id));   // auch an der Rast gehört zählt
function gespraech15(id) { (G.flags.frei15 = G.flags.frei15 || {})[id] = true; if (id === 'a2_32') G.flags.gespraech_striche = true; }
SCENES.frei15 = () => { const id = G.flags.frei15_id; return { sequenz: teil15([id]), film: id, ende: () => { gespraech15(id); go(G.flags.frei15_zurueck || 'weg'); } }; };
const film15 = id => { G.flags.frei15_id = id; G.flags.frei15_zurueck = G.scene; saveGame(); go('frei15'); };
const titel15 = f => /^Am Feuer/.test(f.titel) ? 'Am Feuer sitzen bleiben' : f.titel;
const knopf15 = (...ids) => ids.filter(id => gilt15(FILM15[id].nur) && !schon15(id)).slice(0, 2).map(id => ({ text: titel15(FILM15[id]), meta: 'Ein Gespräch, freiwillig', action: () => film15(id) }));
const ort15 = (id, x, y, label) => ({ x, y, label: schon15(id) ? label + ' ✓' : label, done: schon15(id), action: () => schon15(id) ? toast('Das habt ihr schon gehört.') : film15(id) });
BANTER.forEach(b => { if (b.tief) { const w = b.when; b.when = () => !!G.figur && (!w || w()); } });   // die alten Gespräche ersetzt das neue Drehbuch
const REDE15 = (id, st, bis, wenn) => BANTER.push({ need: [], tief: id, get lines() { return FILM15[id].s.filter(e => !G || gilt15(e.wenn)).map(e => [e.wer || '', String(e.text || '').replace(/^„([\s\S]*)“$/, '$1')]); }, when: () => v14() && !G.figur && !schon15(id) && G.station >= st && G.station <= bis && (!wenn || wenn()) });
[['a1_19', 1, 2, () => film2('steg15')], ['a1_11', 0, 1], ['a1_20', 1, 2], ['a1_25', 2, 3, lebt('bror')], ['a1_29', 3, 4, lebt('odr')], ['a2_08', 6, 7, lebt('runa')], ['a2_09', 6, 7, lebt('runa')], ['a2_10', 6, 7, lebt('runa')], ['a2_17', 7, 8], ['a2_18', 7, 8], ['a2_19', 7, 8], ['a2_21', 8, 9], ['a2_22', 8, 9], ['a2_31', 9, 10], ['a2_32', 9, 10], ['a2_35', 10, 10], ['a2_36', 10, 10], ['a2_43', 10, 11], ['a2_50', 11, 12], ['a2_54', 11, 12], ['a2_55', 11, 12], ['a2_56', 11, 12]].forEach(x => REDE15(...x));

// ---------- Namen im neuen Drehbuch: der Händler (früher Soren), Ubbe (Jesper), Ylvas Mutter (Tove). IDs bleiben ----------
function namen15(t) { if (typeof t !== 'string' || !v14() || !/Soren|Jesper|Tove|Herz-Kuppel|Webnebel/.test(t)) return t;
  return t.replace(/Herz-Kuppel/g, 'Kuppel').replace(/Weißer Webnebel/g, 'Weißer Nebel').replace(/Webnebel/g, 'Nebel').replace(/Jesper/g, 'Ubbe').replace(/„Tove\. /g, '„').replace(/\bTove\b/g, 'Ylvas Mutter').replace(/Händler Soren/g, 'Der Händler').replace(/vor Sorens Tür/g, 'vor der Tür des Händlers').replace(/Dank Sorens Route/g, 'Dank der Route des Händlers').replace(/Sorens Kerben/g, 'Die Kerben des Händlers').replace(/Sorens ([\wÄÖÜäöüß-]+)/g, '$1 des Händlers')
    .replace(/\b(hast|habt|hat|klagt|man|erst) Soren\b(?! dir)/g, '$1 den Händler').replace(/\b(mit|nach|von|Von|zu) Soren\b/g, '$1 dem Händler').replace(/(^|[>„.!?] ?|· )Soren\b/g, '$1Der Händler').replace(/\bSoren\b/g, 'der Händler'); }
{ const alt = szene14; szene14 = sc => { alt(sc); if (sc && v14()) { ['title', 'html', 'kicker'].forEach(k => { sc[k] = namen15(sc[k]); }); [...(sc.choices || []), ...(sc.pins || [])].forEach(c => { if (c) ['text', 'meta', 'label'].forEach(k => { if (c[k]) c[k] = namen15(c[k]); }); }); } return sc; };
  const oi = openInfo; openInfo = (t, h, ...r) => oi(namen15(t), namen15(h), ...r); const to = toast; toast = (t, ...r) => to(namen15(t), ...r); const nt = note14; note14 = h => namen15(nt(h)); const ac = addChronik; addChronik = (t, ...r) => ac(namen15(t), ...r); }

// ==================== Akt I ====================
v14An('skjoldvik_flucht', () => ({ ...regie('03_flucht'), ende: () => { if (!G.flags.zk) { G.flags.zk = true; addChronik('Tag 1: Ein Stoßtrupp aus Niflheim überfällt Grünfjord. Torvald fällt am Tor. Astrid löst eine Lawine aus und deckt die Flucht.'); } startRoute(0); } }));
v14An('zs_ylva0', () => G.flags.ylva_ketill !== undefined ? { sequenz: LEER15(), ende: () => G.scene === 'zs_ylva0' ? zsWeiter(0) : go(G.scene) } : wahl15('a1_12', (wert, o) => ({ act: () => { if (/^Eine Decke/.test(o.text)) G.flags.ylva_decke = true; }, nach: () => renderScene() })));
// Ylvas erste Szene kommt nach „Wer führt?“, nicht davor
{ const alt = startRoute; startRoute = i => { if (v14() && i === 0) G.flags.zs0 = G.flags.zs0 || true; return alt(i); }; }
const ylva1Faellig = () => G.flags.ylva && G.flags.ylva_ketill === undefined && G.flags.totenwache !== undefined && !G.flags.rabenbucht;
v14An('weg', alt => ylva1Faellig() && !G.leg ? SCENES.zs_ylva0() : alt());
// Rabenbucht: anklopfen oder nachts vorbei. [Wert] Hunger kostet 4 LP, dafür wartet an der Brücke nur einer
const VORBEI15 = { lp: 4 };
v14An('hrafnvik_hub', alt => { const F = G.flags; if (ylva1Faellig()) return SCENES.zs_ylva0();
  if (!F.rabenbucht && (F.rest_h || F.soren || F.kufen)) F.rabenbucht = 'besucht';   // Läufe, die schon hier waren
  if (!F.rabenbucht) return wahl15('a1_13', { besucht: { meta: 'Es gibt Fisch, Rast und Händler · dann wissen sie, wer ihr seid' }, vorbei: { meta: `Drei Tage Hunger: −${VORBEI15.lp} LP · die Jäger verlieren eure Spur`, act: () => { G.hp = Math.max(1, G.hp - VORBEI15.lp); F.kufen = true; F.kluft = 'umweg'; addChronik(`Tag ${G.day} · Rabenbucht: Kari zieht nachts vorbei. Auf dem Eis hat jemand gerufen.`); } } });
  if (F.rabenbucht === 'vorbei') return zeig15('vorbei15', ['a1_14'], () => { introWar('hrafnvik'); G.day += 3; startRoute(1); });
  if (!introDa('hrafnvik')) { introWar('hrafnvik'); if (!film2('rb15')) return zeig15('rb15', ['a1_15']); }
  const sc = alt(); if (!sc.pins) return sc; sc.title = 'Rabenbucht'; sc.html = ''; sc.portrait = null;
  sc.pins = sc.pins.filter(p => !/Nebelsteg|Sorens Lager/.test(p.label) && !(F.soren && /Bootsschuppen/.test(p.label))).map(p => /Bootsschuppen/.test(p.label) ? { ...p, label: 'Ein Schuppen mit Licht', done: false } : p); return sc; });
v14An('hrafnvik_kufen', () => { const F = G.flags;
  if (!film2('eis15')) return zeig15('eis15', ['a1_17'], () => { F.span = true; addChronik(`Tag ${G.day} · Rabenbucht: Eine Frau ohne Namen gibt Kari einen Span aus ihrem Ruder.`); saveGame(); renderScene(); });
  const weiter = () => { F.kufen = true; saveGame(); startRoute(1); }; if (F.took_loki !== undefined || G.visited.loki) return { sequenz: LEER15(), ende: weiter };
  return wahl15('a1_18', { ja: { meta: 'Karte „Seidr-Schlupfloch“ · Loki fordert später einen Preis', nach: weiter, act: () => { film2Aus('steg15'); G.visited.loki = true; addKnowledge('loki_pakt'); gainCard('schlupfloch', false, { where: 'Rabenbucht, Lokis Pakt' }); if (!G.factions.includes('loki')) G.factions.push('loki'); addChronik('Rabenbucht: Pakt mit Loki, einem gebrochenen Riesen.'); } }, nein: { nach: weiter, act: () => { film2Aus('steg15'); G.visited.loki = true; addKnowledge('loki_pakt'); } } }); });
{ const alt = startFight; startFight = function (c) { if (v14() && c && G.flags.rabenbucht === 'vorbei') { if (c.title === 'Gefecht an der Kluft-Brücke') c.enemies = ['schuetze']; if (c.title === 'Die Mauer aus Booten' && !c.vorbei15) { c.vorbei15 = true; c.enemies = c.enemies.concat('pluenderer'); } } return alt.apply(this, arguments); }; }
v14An('marsch2', alt => G.flags.rabenbucht === 'vorbei' && !(G.leg && G.leg.step === 'night') ? { sequenz: LEER15(), ende: () => legDone() } : alt());   // Sie haben eure Spur schon verloren: keine Frage mehr nach dem Weg
v14An('kluft_ambush', alt => { const sc = alt(); if (G.flags.rabenbucht === 'vorbei') sc.html += EFF('Die Jäger haben eure Spur verloren: Es ist nur einer da'); return sc; });
// Unterwegs: Ylvas alte Zwischenspiele (Namen, Mutter) gibt es im neuen Drehbuch nicht mehr. Jons Boote sind jetzt freiwillig, an der Rast
v14An('weg', alt => { film2Aus('boote'); if (G.flags.ylva_brief && G.flags.ylva_namen === undefined) G.flags.ylva_namen = false; if (G.flags.loki_preis && !G.flags.loki_zinsen) G.flags.loki_zinsen = G.flags.loki_preis === 'karte' ? 'selbst' : 'vorraete'; return alt(); });
{ const alt = startRoute; startRoute = i => { if (v14()) { const F = G.flags; if (schon15('a2_32')) F.gespraech_striche = true; if (i === 3) { F.zs3 = F.zs3 || true; if (!F.rodeln && F.pfaehle) return go('hang15'); } if (i === 4) F.zs4 = F.zs4 || true; } return alt(i); }; }
SCENES.zs_ylva2 = (alt => () => v14() ? { sequenz: LEER15(), ende: () => { G.flags.ylva_namen = false; go('weg'); } } : alt())(SCENES.zs_ylva2);
SCENES.hang15 = () => G.flags.rodeln ? { sequenz: LEER15(), ende: () => startRoute(3) } : wahl15('a1_30', { nochmal: { meta: '+6 LP · hinten friert ein Schlitten durch', act: () => { G.hp = Math.min(maxHpEff(), G.hp + 6); }, nach: () => startRoute(3) }, zurueck: { nach: () => startRoute(3) } });
// Windheim: Wer die Pfähle verbrennt, trägt die Nummern als Last. In Zwergenhall ritzt Nils sie in die Säule
CARDS.nummern15 = { name: 'Vierhundert Nummern', cost: null, type: 'Ballast', faction: 'reise', rarity: 'ballast', unplayable: true, text: () => 'Nicht spielbar. Bleibt ihr in Zwergenhall für die Namen, ist sie fort.', fl: 'Drei warme Nächte.' };
v14An('vindheimr_hub', alt => { const r = alt(); if (r.wahl && !G.flags.pfaehle) r.wahl.forEach(w => { if (w.text === 'Verbrennen') { const act = w.act; w.act = los => { const x = act(los); addBallast('nummern15', 'Windheim'); return x; }; } }); if (r.pins) r.html = ''; return r; });
v14An('nida_andvari', alt => { const r = alt(); if (r.wahl) r.wahl.forEach(w => { if (w.text === 'Einen Tag bleiben') { const act = w.act; w.act = los => { const x = act(los); G.deck = G.deck.filter(c => c.id !== 'nummern15'); return x; }; } }); return r; });
// Zwergenhall: nach den Lichtern ein Kampf gegen drei Automaten, dann der Steg
const NIDA15 = { enemies: ['sonde', 'sonde', 'laeuterer'], hpBonus: .55 };   // [Wert] gemessen 28.12.2026: mit .75 starb hier jeder Zehnte
v14An('nida_licht', alt => { const F = G.flags, fertig = () => { F.nida14 = 'hub'; introWar('nida'); saveGame(); go('nida_hub'); };
  if (!film2('lichter15')) return zeig15('lichter15', ['a1_39']);
  if (!F.nida_kampf15) return { bg: 'kampf_nida_fern', img: 'kampf_nida_fern', portrait: null, kicker: `ZWERGENHALL · TAG ${G.day}`, title: 'Drei Automaten', html: '', choices: [{ text: 'Kämpfen', meta: 'Kampf', red: true, action: () => startFight({ title: 'Drei Automaten', ...NIDA15, rewards: 'normal', onWin: () => { G.flags.nida_kampf15 = true; go('nida_licht'); } }) }] };
  return { film: 'a1_40', sequenz: teil15(['a1_40']), ende: fertig }; });
v14An('nida_hub', alt => { const sc = alt(); if (!sc.pins) return sc; sc.title = 'Zwergenhall'; sc.html = ''; sc.pins = sc.pins.filter(p => !/Halle der tausend|Runenarchiv/.test(p.label) && !(G.flags.andvari && /Steg/.test(p.label))).concat(G.flags.andvari && ort15('a1_43', 12, 45, 'An einer Säule'), G.flags.andvari && ort15('a1_44', 34, 36, 'Die Bücher der Zwerge'), G.flags.andvari && ort15('a1_45', 60, 72, 'Eine Tür')).filter(Boolean); return sc; });
SCENES.nida_dreitage = (alt => () => v14() ? { sequenz: LEER15(), ende: () => startRoute(4) } : alt())(SCENES.nida_dreitage);
// Spiegel-See: Ankunft und eine warme Nacht, der Morgen, das Angebot in zwei Teilen, der Abend, Runa
v14An('spiegelsee_hub', alt => { if (!see14() || G.flags.see14 !== 'da') { const sc = alt(); if (sc.pins && G.flags.see14) { sc.html = ''; sc.pins = sc.pins.filter(p => !/^Der Baum/.test(p.label)).concat(ort15('a1_55', 47, 52, 'Kari fragt nach')); } return sc; }
  return { bg: 'sp_ankunft', img: 'sp_ankunft', portrait: 'verdandi', kicker: `SPIEGEL-SEE · MORGEN · TAG ${G.day}`, title: 'Der Morgen am See', pins: [ort15('a1_51', 61, 40, 'Odd an der Tür'), ort15('a1_52', 80, 66, 'Andvari vor der Kuppel')], html: '<p>Es ist so warm, dass die Kinder ihre Mäntel ausziehen.</p>', choices: [{ text: 'Zu Verdandi gehen', red: true, action: () => { film2Aus('morgen15'); go('see14_angebot'); } }] }; });
v14An('see14_angebot', () => { if (!film2('morgen15')) { G.scene = 'spiegelsee_hub'; return SCENES.spiegelsee_hub(); } if (!film2('angebot15')) return zeig15('angebot15', ['a1_53']);
  if (!film2('eisweg15')) return { bg: 'sp_ankunft', img: 'sp_ankunft', portrait: 'kaelen', kicker: 'SPIEGEL-SEE · DRAUSSEN', title: 'Auf dem Eis', html: '<p>Kari geht hinaus aufs Eis.</p>', choices: [{ text: 'Zurück zu Verdandi', red: true, action: () => { film2Aus('eisweg15'); saveGame(); renderScene(); } }] };
  return { film: 'a1_54', sequenz: teil15(['a1_54']), ende: () => { G.flags.see14 = 'abend'; addKnowledge('quote_eins_von_vier'); addChronik(`Tag ${G.day} · Spiegel-See: Verdandi will den Keim für ihren eigenen Baum. Karis Baum braucht hundert Jahre. Astrid und Torvald wussten es.`); go('spiegelsee_hub'); } }; });
v14An('see14_schlaf', () => ({ sequenz: LEER15(), ende: () => go('spiegelsee_hub') }));
v14An('see14_warum', () => ({ sequenz: LEER15(), ende: () => { G.flags.zeitluege_haltung = 'wuetend'; saveGame(); go('see14_wahl'); } }));
v14An('see14_wahl', () => regie('15_see_treppe', { optionen: [{ act: () => { G.flags.see_flucht = 'nacht'; }, nach: () => go('see14_treppe') }, { act: () => { G.flags.see_flucht = 'morgen'; }, nach: () => go('see14_wache') }] }));
v14An('see14_aufbruch', () => { if (G.flags.astrid_see) return SCENES.see14_zieh(); const w = v => ({ act: () => { G.flags.astrid_see = v; }, nach: () => go('see14_zieh') }); return regie('15_see_aufbruch', { optionen: [w('gehoert'), w('zieh')] }); });

// ==================== Akt II ====================
// Erste Nacht: der Film mit der Wahl am Rohr, danach „Mitten in der Nacht“
v14An('a2_nacht1', alt => { if (G.leg && G.leg.step === 'night') return alt(); const F = G.flags, ende = () => { if (!F.a2_nacht1_seq) { F.a2_nacht1_seq = true; addChronik(`Tag ${G.day}: Die erste Nacht am warmen Rohr.`); } legDone(); };
  if (F.a2_rohrplatz) return { film: 'a2_05', sequenz: teil15(['a2_05']), ende }; const w = k => ({ act: () => { F.a2_rohrplatz = k; } , nach: () => { G.scene = 'a2_nacht1'; saveGame(); renderScene(); } }); return wahl15('a2_04', { kinder: w('kinder'), kranke: w('kranke'), alte: w('alte') }); });
// Runa auf dem Steg. Ivar lebt: Im neuen Drehbuch stirbt hier keiner (T-81)
v14An('a2_aquaedukt', alt => { G.a2 = G.a2 || {}; let s = a2Step('aq'); if (s < 2) { G.a2.aq = 2; s = 2; } if (G.flags.see14) G.flags.runa_trust = true; G.flags.a2_brand_gehoert = true;
  const sc = alt();
  if (s === 2) { const c = sc.choices; return wahl15('a2_06', { ja: { meta: '−2 Max-LP bis zum Ende des Akts · kein Kampf · +6 Brising', nach: () => c[0].action() }, nein: { ohneFolge: true, meta: 'Kampf · Hitze zählt doppelt, über 3 platzt ein Rohr', nach: () => c[1].action() } }); }
  if (s === 4) return { film: 'a2_07', sequenz: teil15(['a2_07']), ende: () => { const go0 = go; go = z => go0(z === 'zs_verdandi1' ? 'a2_aquaedukt' : z); try { sc.choices[0].action(); } finally { go = go0; } } };
  if (s > 4) { sc.html = ''; sc.choices = sc.choices.filter(c => c.kind !== 'ask'); sc.choices.splice(1, 0, ...knopf15('a2_08', 'a2_09', 'a2_10')); } return sc; });
// Asen-Wacht: Die Saft-Kammer gibt es nicht mehr. Kein Volk trinkt Saft, der Baum wurde für die Götter alt
v14An('a2_asenwacht', alt => { const sc = alt(); if (!sc.pins) return sc; sc.html = ''; sc.pins = sc.pins.filter(p => !/Saft-Kammer/.test(p.label)); return sc; });
v14An('a2_geiselhalle', alt => { const sc = alt(); sc.html = String(sc.html).slice(String(sc.html).lastIndexOf('<div class="quote')); return sc; });
SCENES.a2_aw_aufbruch = (alt => () => !v14() ? alt() : film2('aw2') ? { bg: 'a2_wachturm', portrait: 'odr', kicker: `ASEN-WACHT · TAG ${G.day}`, title: 'Aufbruch', html: '', choices: [{ text: 'Weiter nach dem Schwerterfeld', red: true, action: () => startRoute(7) }, ...knopf15('a2_14', 'a2_15')] } : zeig2('aw2', '25b_aufbruch'))(SCENES.a2_aw_aufbruch);
v14An('zs_a2_geisel', () => { const w = v => ({ act: () => { G.flags.ylva_tafel = v; }, nach: () => zsWeiter(7) }); return regie('26_geisel', { optionen: [w('genommen'), w('haengt')] }); });
// Schwerterfeld
v14An('a2_vigridr', alt => { if (a2Step('vg') === 3) { G.a2.vg = 4; G.flags.a2_toke_name = true; } const s = a2Step('vg'), sc = alt();
  if (sc.sequenz) { const L = sc.sequenz[sc.sequenz.length - 1]; if (s === 9 && L && /neben den Span der Seefrau/.test(L.text || '') && L.k[1] === 41) sc.sequenz.pop(); return sc; }
  if (s === 8) return { ...sc, title: 'Das Duell ist vorbei', html: '' }; if (s >= 10) sc.html = '<p>Die Lücke bleibt. Ihr müsst über den Fluss.</p>'; return sc; });
// Moor, Sturm
v14An('a2_moor', alt => { const s = a2Step('mo'); if (s === 2 || s === 3) { if (s === 2 && G.flags.a2_sigrun !== 'loki') { G.a2.mo = 3; saveGame(); } }
  if (s >= 4 && G.flags.a2_sturm) film2Aus('nachsturm'); const sc = alt();
  if (sc.wahl && !KLEINE_LEBT()) sc.wahl.forEach(w => { const i = (w.folge || []).findIndex(e => /die Kleine/.test(e.text || '')); if (i >= 0) w.folge = w.folge.slice(0, i); });   // sie ist schon am See geblieben
  if (s <= 1 && sc.wahl) { const c = sc.sequenz; while (c.length && c[c.length - 1].wer === 'Loki' && /Kerbholz|Isst er genug/.test(c[c.length - 1].text)) c.pop(); }
  if (s >= 4 && !sc.sequenz) return { sequenz: LEER15(), ende: () => go('a2_pelle14') }; return sc; });
// Basalthöhle: drei Nächte, dazwischen die freiwilligen Gespräche, danach die Gabel an Viggos Spur
v14An('a2_hoehle', alt => { if (!G.flags.p2 || G.flags.p2 === 'kampf') return alt(); const s = a2Step('hh'), F = G.flags;
  if (s === 2 && !film2('hh2')) return { bg: 'a2_hoehle', portrait: 'halfdan', kicker: `BASALTHÖHLE · TAG ${G.day}`, title: 'Nach der ersten Nacht', html: '', choices: [{ text: 'Die zweite Nacht', red: true, action: () => { film2Aus('hh2'); saveGame(); renderScene(); } }, ...knopf15('a2_36')] };
  if (s === 3) return { sequenz: LEER15(), ende: () => a2Next('hh', 4) };   // T-112: was mit Pelle geschah, steht am Anfang von Nacht drei
  // Ein Feuer zum Herumgehen (Entwickler, 01.01.2027: ein Ort, mehrere Leute). Erst danach kommt der Morgen
  if (s === 5 && !film2('herum15')) return { bg: 'a2_hoehle_alle', img: 'a2_hoehle_alle', portrait: null, kicker: `BASALTHÖHLE · DRITTE NACHT · TAG ${G.day}`, title: 'Am Feuer', html: '<p>Mit wem willst du reden?</p>',
    pins: [ort15('a2_35', 12, 52, 'Jon und Pelle'), ort15('a2_41', 88, 66, 'Nils und Pelle'), ...(lebt('runa')() ? [ort15('a2_38', 70, 46, 'Runa und Ylva')] : []), ...(F.andvari ? [ort15('a2_43', 34, 58, 'Andvari')] : [])],
    choices: [{ text: 'Schlafen', red: true, action: () => { film2Aus('herum15'); saveGame(); renderScene(); } }] };
  const sc = alt(); if (sc.sequenz || s < 7) return sc;
  const los = sc.choices[0].action; if (!F.viggo_spur) sc.choices = [{ text: 'Weiter zur Küste', red: true, action: () => go('spur15') }]; else sc.choices[0].action = los; return sc; });
const SPUR15 = { zorn: 2, kaempfe: 2, brising: 4 };   // [Wert] selbst gegangen: mehr Zorn, aber zwei Tage verloren
SCENES.spur15 = () => { const F = G.flags; if (F.viggo_spur) return { film: 'a2_45+a2_46', sequenz: teil15(['a2_45', 'a2_46']), ende: () => go('a2_hoehle_fort15') };
  return wahl15('a2_44', { leif: { nach: () => renderScene() }, selbst: { meta: `Zwei Tage zu spät: −${SPUR15.brising} Brising · in den nächsten zwei Kämpfen +${SPUR15.zorn} Zorn`, act: () => { G.day += 2; G.supplies = Math.max(0, G.supplies - SPUR15.brising); F.spur_zorn = SPUR15.kaempfe; addChronik(`Tag ${G.day} · Küste: Kari geht Viggos Spur nach, bis sie auf dem Eis endet.`); } } }); };
SCENES.a2_hoehle_fort15 = () => ({ sequenz: LEER15(), ende: () => { if (!G.flags.hoehle_notiert && (G.flags.hoehle_notiert = true)) addChronik(`Tag ${G.day} · Basalthöhle: Drei Nächte mit Ylva, Pelle und Maren.`); departOrWarn(10, () => startRoute(10)); } });
{ const alt = combatStart; combatStart = function (cfg) { const r = alt.apply(this, arguments); if (v14() && G.flags.spur_zorn > 0 && C && !G.figur) { C.mut += SPUR15.zorn; C.spur15 = true; clog(`Viggos Spur: +${SPUR15.zorn} Zorn.`); KAMPF_HOOKS.changed(); } return r; }; }
{ const alt = startFight; startFight = function (cfg) { if (v14() && cfg && G.flags.spur_zorn > 0 && !cfg.spur15) { cfg.spur15 = true; const f = cfg.onWin; cfg.onWin = function () { G.flags.spur_zorn = Math.max(0, (G.flags.spur_zorn || 0) - 1); return f && f.apply(this, arguments); }; } return alt.apply(this, arguments); }; }
// Kliff: nach dem Eis der Film, dann Freyas Halle
// Als geteiltes Bild wie am Südhang (A-82), links der Weg über Land, rechts der über das Eis
v14An('c2_plan', alt => { const sc = alt(); if (sc.sequenz || !film2('kl') || G.flags.a2_kliff_weg) return sc; const B = [[22, 30, 1.5], [86, 52, 1.5]];
  return { sequenz: [{ b: 'a2_kliff_kamm', k: [50, 45, 1.05], dauer: 900 }], frage: 'Wie kommt ihr hinein?', wahl: sc.choices.map((c, i) => ({ text: c.text + ' <small class="waage">⚖</small>', meta: i ? 'länger, leiser' : 'kürzer, lauter, der Alarm beginnt bei 1', b: 'a2_kliff', k: B[i], folge: [], act: () => { G.flags.a2_kliff_weg = i ? 'eis' : 'land'; }, ziel: 'c2_ring' })) }; });
v14An('c2_hauptmann', alt => { const sc = alt(); sc.html = sc.html.replace(/Vorne der Hauptmann\. /, ''); return sc; });
SCENES.c2_danach = (alt => () => v14() ? zeig15('eis49', ['a2_49'], () => go('a2_kliff')) : alt())(SCENES.c2_danach);
v14An('a2_kliff', alt => { const sc = alt(); if (!sc.pins) return sc; sc.html = G.flags.a2_freja ? '' : '<p>Freya wartet in ihrer Halle. Ohne ihre Leute geht es nicht weiter.</p>'; sc.pins = sc.pins.filter(p => !/^Der Hammer/.test(p.label)); if (G.flags.a2_freja) sc.choices.push(...knopf15('a2_54', 'a2_55', 'a2_56', 'a2_50')); return sc; });
v14An('a2_frejahalle', alt => { const sc = alt(); if (sc.sequenz) return sc; sc.html = G.flags.a2_freja ? '' : G.flags.soren === 'angeklagt' && sc.title === 'Was Kari gibt' ? EFF('Freyas Leute verlangen zusätzlich 3 Brising') : ''; return sc; });
// Das Lager, der letzte Abend, die Tür unter der Wurzel
v14An('a2_lager', alt => { const F = G.flags; let s = a2Step('lg');
  if (s <= 1) { if (s === 0 && !F.a2_streit) { G.a2 = G.a2 || {}; F.a2_streit = 'topf'; } G.a2.lg = 1; film2Aus('lg0'); const c = alt().choices; return regie('32_lager', { optionen: [0, 1, 2].map(i => ({ meta: '', act: () => { F.a2_geisel = ['astrid', 'halfdan', 'wagen'][i]; F.hrimnir_4 = true; if (i === 2) G.hp = Math.max(1, G.hp - klein(6)); a2Nacht(); G.a2.lg = 2; }, nach: () => renderScene() })) }); }
  if (s === 2) { alt(); return { sequenz: LEER15(), ende: () => a2Next('lg', 3) }; }
  if (s === 3 && film2('befehl') && F.lg_rast !== 'offen') { film2Aus('lg3'); const opt = k => ({ act: () => { F.a2_plan = k; a2Nacht(); G.a2.lg = 4; }, nach: () => renderScene() }); return regie('32b_bote', { optionen: [opt('alle'), opt('wenige'), opt('keiner')] }); }
  const sc = alt(); if (s === 4 && !sc.sequenz && sc.choices) sc.choices.push(...knopf15('a2_62', 'a2_63')); return sc; });
v14An('a2_schrein', alt => a2Step('ws') >= 8 ? { sequenz: LEER15(), ende: () => go('akt2_ende') } : a2Step('ws') === 0 && gilt15(FILM15.a2_64.nur) && !film2('tuer15') ? zeig15('tuer15', ['a2_64']) : alt());
schreinFilm = function () { const S = teil15(['a2_65']); if ((G.flags.a2_geisel || 'wagen') === 'wagen') S.forEach(x => { if (x.b === 'key_wurzelschrein') x.b = 'key_wurzelschrein_wagen'; }); return S; };
const WELLEN15 = STAND14.wellen;   // alle sechs: startFight und combatStart kürzen beide, manchmal ineinander
// Tor am Nebel-Kamm offen: Die alte Frau holt die Geiseln durch den Spalt, die erste Welle entfällt und zählt trotzdem für Ylva
{ const alt = startFight; startFight = function (cfg) { const neu = v14() && cfg && cfg.scripted === 'schrein' && !cfg.stand && G.flags.kamm_tor === 'offen', r = STAND14.wellen; if (!neu) return alt.apply(this, arguments); cfg.tuer15 = true; STAND14.wellen = r.slice(1); try { return alt.apply(this, arguments); } finally { STAND14.wellen = r; } }; }
{ const alt = combatStart; combatStart = function (cfg) { const r = STAND14.wellen, neu = cfg && cfg.tuer15; if (neu) STAND14.wellen = WELLEN15.slice(1); try { const x = alt.apply(this, arguments); if (neu) G.flags.a2_wellen = 1; return x; } finally { STAND14.wellen = r; } }; }

// ---------- Weiterspielen mit Gedächtnis (T-94, E-150): drei Sätze nach mehr als einer Stunde Pause, sonst über das Menü ----------
const ab34 = id => { const m = /^(a[34])_(\d+)/.exec((G.a34 && G.a34.weit) || ''); return !!m && m[0] >= id; };
const ORT15 = [['a4_stumpf', () => ab34('a4_26')], ['a4_weiss', () => ab34('a4_21')], ['a4', () => ab34('a4_01')], ['a3_pass', () => ab34('a3_70')], ['a3_fluss', () => ab34('a3_54')], ['a3_dunkelwald', () => ab34('a3_41')], ['a3_grube2', () => ab34('a3_28')], ['a3_kessel', () => ab34('a3_16')], ['a3', () => G.figur === 'ylva'],
  ['a2_schrein', () => G.flags.a2_freja && a2Step('lg') >= 2], ['a2_kliff', () => G.flags.viggo_spur], ['a2_hoehle', () => film2('pelle')], ['a2_moor', () => a2Step('vg') >= 9 && G.flags.a2_zweig], ['a2_schwerterfeld', () => film2('aw2')], ['a2_asenwacht', () => G.companions.includes('runa')], ['a2_rohr', () => G.flags.akt2],
  ['a1_see_abend2', () => G.flags.see14 === 'abend'], ['a1_see', () => G.flags.see14 && !G.flags.astrid_see], ['a1_zwergenhall', () => G.flags.nida14], ['a1_nebelkamm', () => G.companions.includes('odr')], ['a1_windheim', () => G.flags.saved_bror], ['a1_kluft', () => G.flags.kufen], ['a1_rabenbucht', () => G.flags.totenwache !== undefined], ['a1_suedhang', () => G.flags.zk]];
const bisher15 = () => { if (!G || !v14()) return null; const o = ORT15.find(([k, f]) => WEITER15[k] && f()); return o ? WEITER15[o[0]] : null; };
const bisherZeigen = danach => { const S = bisher15(); if (!S) return danach && danach(); openInfo('Was bisher geschah', S.map(t => `<p>${t}</p>`).join(''), 'Weiter', danach || (() => {})); };
{ const alt = go; go = id => { if (/^a[34]_\d\d/.test(id) && G && G.a34 && !(G.a34.weit >= id)) G.a34.weit = id.slice(0, 5); return alt(id); }; }
{ const alt = saveGame; saveGame = function () { if (G) G.zuletzt = Date.now(); return alt.apply(this, arguments); }; }
{ const alt = continueGame; continueGame = function () { const g = loadSave(), lang = g && g.zuletzt && Date.now() - g.zuletzt > 3600e3; alt.apply(this, arguments); if (lang && G && G.scene !== 'prolog' && !SEQ) bisherZeigen(() => { if (typeof deckZuVoll === 'function') deckZuVoll(); }); }; }
{ const alt = openMenu; openMenu = function () { alt.apply(this, arguments); if (!bisher15() || (C && !C.over)) return; const L = document.querySelector('#ov-menu .menu-list'); if (!L) return; const b = document.createElement('button'); b.className = 'btn'; b.textContent = 'Was bisher geschah'; b.onclick = () => { closeOverlay('ov-menu'); bisherZeigen(); }; L.prepend(b); }; }

// ---------- Alte Seiten, die das neue Drehbuch schon erzählt hat oder denen es widerspricht (Leserunde 29.12.2026). Nur Streichungen ----------
v14An('marsch4', alt => G.leg && G.leg.step === 'night' ? alt() : { sequenz: LEER15(), ende: () => { G.flags.zurueckgelassen = 0; legDone(); } });   // die Kranken kommen am Nebel-Kamm (a1_34)
{ const alt = startRoute; startRoute = i => { if (v14()) G.flags.lernszene3 = G.flags.lernszene3 || true; return alt(i); }; }   // zweite Totenwache: steht in „Wer führt?“, und Karis Geständnis gehört Leif (a2_61)
v14An('kluft_ambush', alt => { const sc = alt(); sc.html = G.flags.rabenbucht === 'vorbei' ? EFF('Die Jäger haben eure Spur verloren: Es ist nur einer da') : ''; sc.title = 'Der Hinterhalt'; return sc; });
v14An('kluft_spaeher', alt => { const sc = alt(); sc.html = String(sc.html).replace(/\s*<p>[^<]*Darunter[\s\S]*$/, ''); return sc; });
v14An('a2_titel', alt => { const sc = alt(); if (sc.html) { sc.html = '<p class="zs-intro">Euer Ziel ist der Stumpf im Osten. Auf dem Weg dorthin liegt der Wurzelschrein. Da kommt eine Wurzel des alten Baums aus dem Eis.</p>'; } return sc; });
v14An('c2_eis', alt => { const sc = alt(); if (sc.html) sc.html = Q('Bror', 'Du brennst ja wieder. Bist du nicht mehr wütend?') + Q('Kari', 'Nein. Jetzt habe ich Angst.') + '<p><b>Der Keim antwortet wieder. In diesem Kampf spielst du dein Glut-Deck aus Akt I. Dein Zorn-Deck wartet am Schlitten.</b></p>'; return sc; });
v14An('a2_moor', alt => { const sc = alt(); if (sc.html) sc.html = String(sc.html).replace(' Keiner fehlt.', ''); return sc; });
v14An('akt2_ende', alt => { const sc = alt(), n = G.flags.a2_wellen || 0; if (!sc.html) return sc; sc.html = n ? `<p>Wellen aufgehalten: <b>${n}</b>. ${[1, 2, 3, 4].filter(k => k <= n).map(standGabe).filter(Boolean).join(' · ')}</p>` : ''; return sc; });
v14An('akt1_ende', alt => { const W = G.treck && G.treck.weg, k = W && W.filter(w => w.i === 4), sc = alt(); if (!W || !k.length || !sc.html) return sc;   // die Kranken vom Nebel-Kamm sind nicht „die Alten“
  const alle = W.slice(); G.treck.weg = alle.filter(w => w.i !== 4); try { sc.html = (k.some(w => w.wer === 'alte') ? '<p><b>Die Kranken</b> sind am Nebel-Kamm geblieben.</p>' : '') + (G.treck.weg.length || !k.some(w => w.wer === 'alte') ? opferZeilen() : ''); } finally { G.treck.weg = alle; } return sc; });
{ const alt = szene14; szene14 = sc => { alt(sc); if (sc && v14() && typeof sc.html === 'string') sc.html = sc.html.replace(/\s*<i>\((?:Pause|Er denkt nach|Lange Pause)\.\)<\/i>/g, ''); return sc; }; }
v14An('knoten', alt => { const sc = alt(), r = G.route, h = sc && typeof sc.html === 'string' ? sc.html.replace(/<[^>]+>/g, '').trim().slice(0, 60) : ''; if (!r || h.length < 30) return sc;   // derselbe Mensch am Weg erzählt nicht zweimal dasselbe
  const M = G.flags.weg_text = G.flags.weg_text || {}, ort = r.i + '_' + r.n; if (M[h] && M[h] !== ort) sc.html = ''; else M[h] = ort; return sc; });
v14An('skjoldvik_hub', alt => { const sc = alt(); if (sc.pins) { if (G.flags.hub_satz) sc.html = ''; G.flags.hub_satz = true; } return sc; });
// Merkkasten: jeder Ort nur einmal, und nicht, was der Film gerade erzählt hat
['kluft_hub', 'nida_hub', 'nebelkamm_hub', 'vindheimr_hub', 'hrafnvik_hub', 'skjoldvik_hub'].forEach(k => v14An(k, alt => { const sc = alt(); if (!sc || !sc.pins) return sc; const M = G.flags.merk15 = G.flags.merk15 || {}; if (k !== 'hrafnvik_hub' && k !== 'skjoldvik_hub' || M[k]) sc.html = String(sc.html || '').replace(/<p class="merk14">[\s\S]*?<\/p>/, ''); if (k === 'kluft_hub' || k === 'nida_hub' || M[k]) sc.html = ''; M[k] = true; return sc; }));
// Spielstände aus Akt III und IV von vor 1.5: Die Filmnummern bedeuten jetzt etwas anderes. Deck und Entscheidungen bleiben, der Akt beginnt noch einmal
{ const alt = loadSave; loadSave = function () { const g = alt.apply(this, arguments); if (g && g.v14 && g.figur === 'ylva' && g.a34 && (!g.a34.weit || (g.day || 0) < 93 && !g.a34.e157) && /^a[34]/.test(g.scene || '')) { const vier = (g.day || 0) >= 93; g.a34 = { umgezogen: true, e157: true }; const F = g.flags || {}, zurueck = (F.a3_kreis === 'offen' ? 3 : 0) + (F.a3_hrimnir === 'gezeigt' ? 1 : 0) + (F.a3_menge === 'stehen' ? 1 : 0); if (!vier) { g.maxHp += zurueck; ['a3_kreis', 'a3_hrimnir', 'a3_menge'].forEach(k => delete F[k]); } delete F.ende34;   /* der Preis ist schon bezahlt */ g.scene = vier ? 'a4_01' : 'a3_01'; g.note = {}; g.answer = null; } return g; }; }
{ const alt = continueGame; continueGame = function () { alt.apply(this, arguments); if (G && G.a34 && G.a34.umgezogen) { delete G.a34.umgezogen; G.a34.weit = G.scene; saveGame(); toast('Neue Fassung: Dieser Akt beginnt noch einmal. Dein Deck und deine Entscheidungen bleiben.'); } }; }

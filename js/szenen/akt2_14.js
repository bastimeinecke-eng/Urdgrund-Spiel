// T-60, T-61 (E-83, Akt II; freigegeben 26.12.2026): Akt II als Sequenzen, danach kurze Seiten mit Merkkasten. Nur neue Läufe (v14), alte Spielstände spielen die alten Seiten.
// Sätze: werkzeuge/gemini/regie/szenen.js (23 bis 35). Wirkungen kommen unverändert aus akt2.js: Jede Wahl ruft die alte Aktion auf (alte Optionen in ihrer Reihenfolge).
const film2 = k => !!(G.flags.film2 && G.flags.film2[k]), film2Aus = k => { (G.flags.film2 = G.flags.film2 || {})[k] = true; };
// Einmal zeigen, merken, weiter. danach fehlt = dieselbe Szene neu zeichnen
const zeig2 = (k, id, danach, extra) => { const r = regie(id); if (extra) r.sequenz = extra(r.sequenz) || r.sequenz; return { ...r, ende: () => { film2Aus(k); saveGame(); danach ? danach() : renderScene(); } }; };
const v14An = (name, neu) => { const alt = SCENES[name]; SCENES[name] = () => v14() ? neu(alt) : alt(); };
// Optionen einer alten Seite als Folge einer Sequenz
const altWahl = (sc, i) => ({ act: () => {}, nach: () => sc.choices[i].action() });
const merk2 = t => `<p class="merk14">${t}</p>`;
const satz2 = (S, muster, neu) => S.map(e => e.text && muster.test(e.text) ? { ...e, ...(typeof neu === 'string' ? { text: neu } : neu) } : e);

// ---------- Rabenbucht: Die Kufen, für alle ----------
v14An('hrafnvik_kufen', () => ({ ...regie('23_kufen'), ende: () => { G.flags.kufen = true; G.flags.span = true; addChronik(`Tag ${G.day} · Rabenbucht: Eine Frau ohne Namen gibt Kari einen Span aus ihrem Ruder.`); saveGame(); startRoute(1); } }));
// ---------- Ylva 1 und 2, die Asen-Wacht ----------
v14An('zs_a2_drill', () => ({ ...regie('24_puppen'), ende: () => zsWeiter(6) }));
// T-75: die Tafel mit den Kindernamen. Mitgenommen fehlt Hrimnir am Schrein ein Mann (stand14.js), sie kommt am Totenfluss und im Epilog wieder
v14An('zs_a2_geisel', () => { const w = (wert, meta) => ({ meta, act: () => { G.flags.ylva_tafel = wert; }, nach: () => zsWeiter(7) }); return regie('26_geisel', { optionen: [w('genommen', 'Am Schrein steht ein Gegner weniger'), w('haengt', 'Hrimnirs Reihe bleibt voll')] }); });
v14An('a2_asenwacht', alt => {
  if (!film2('aw')) { addKnowledge('torvald_bruder'); addKnowledge('asen_saft'); return zeig2('aw', '25_asenwacht'); }
  const sc = alt(); sc.html = merk2('Die Götter tranken den Weltenbaum leer. Aus jedem Volk nahmen sie Kinder als Geiseln, auch Viggo, Torvalds großen Bruder.') + String(sc.html).replace(/^\s*<p>[\s\S]*?<\/p>/, '');
  sc.choices[0].action = () => departOrWarn(7, () => G.companions.includes('runa') && G.flags.andvari && !film2('aw2') ? go('a2_aw_aufbruch') : startRoute(7), 'rest_aw'); return sc; });
SCENES.a2_aw_aufbruch = () => !film2('aw2') ? zeig2('aw2', '25b_aufbruch') : { bg: 'a2_saftkammer', portrait: 'odr', title: 'Odd', html: merk2('Odd drehte vor vierzig Jahren die Kurbel, die Zwergenhall überflutet hat. Er wusste nicht, was dahinter ist.'),
  choices: [{ text: 'Weiter', action: () => startRoute(7) }] };
// ---------- Schwerterfeld ----------
v14An('a2_vigridr', alt => { const s = a2Step('vg');
  if (s <= 2) return zeig2('vg1', '27_schwerterfeld', () => a2Next('vg', 3));   // Ylvas Satz zum Südhang: folgen14.js
  const sc = s === 4 && !film2('vg2') ? null : alt();
  if (s === 3) { const N = [`<p>Ylva bleibt stehen. Sie dreht sich nicht um.</p>${Q('Ylva', 'Pelle.')}`, '<p>Egil grinst. Ylva sagt nichts.</p>', '<p>Die Reiter verschwinden im Nebel.</p>'];   // E-105: erst die Antwort, dann der Film mit dem Alten
    sc.choices.forEach((c, k) => { c.action = () => { if (k === 0) G.flags.a2_toke_name = true; if (k === 1) G.flags.a2_trotz = true; saveGame(); openInfo(k ? 'Auf dem Eis' : 'Ylva', N[k], 'Weiter', () => a2Next('vg', 4)); }; }); }
  if (s === 3) return Object.assign(sc, { portrait: 'runa', title: 'Ylva zieht ab', html: `${SZ('Runa sieht Ylva nach.')}${Q('Runa', 'Zwanzig Schützen, und sie zieht ab. Das rechnet sich nicht.')}` });
  if (s === 4) return sc ? Object.assign(sc, { bg: 'seq_viggo_eis', img: 'seq_viggo_eis', portrait: null, html: '' }) : zeig2('vg2', '27b_alter');
  if (s === 8) sc.html = sc.html.replace('schlägt den ersten seiner eigenen Männer nieder', 'schlägt den ersten von Hrimnirs Kriegern nieder');
  if (s >= 10) { sc.html = (film2('spur') ? '' : `<p>Die Spur im Schnee endet im Weiß.</p>${G.flags.saved_bror ? Q('Bror', 'Er hat drei Schwerter mitgenommen.') : ''}`) + sc.html;
    G.flags.brief_ylva = true; }
  return sc; });
// ---------- Moor, Ylva 3, die Warnung ----------
v14An('a2_moor', alt => { const s = a2Step('mo');
  if (s === 0 && G.flags.a2_trotz && !G.flags.a2_trotz_kampf) return alt();
  if (s <= 1) { G.a2 = G.a2 || {}; G.a2.mo = 1; const c = alt(), r = regie('28_moor', { optionen: [{ meta: 'Alle kommen durch. Im letzten Kampf dieses Aktes fehlt dir ein Zug.', ...altWahl(c, 0) }, { meta: 'Kampf im Nebel. Einige gehen trotzdem verloren.', ...altWahl(c, 1) }], mehr: [{ text: 'Weitergehen', meta: 'Die Weberin und sechs andere bleiben im Moor.', ...altWahl(c, 2) }] });
    const L = r.sequenz[r.sequenz.length - 1], z = []; if (G.flags.took_loki) z.push('„Du stehst schon auf meinem Kerbholz. Ich schneide gern zweimal in dieselbe Kerbe. Es spart Holz.“'); if (G.companions.includes('odr')) z.push('„Der Alte mit dem Vogel. Isst er genug? Egal. Vergiss, dass ich gefragt habe.“');
    r.sequenz = r.sequenz.concat(z.map(text => ({ b: L.b, k: L.k, wer: 'Loki', text }))); return r; }
  const sc = alt(); if (s === 4) { sc.html = merk2('Kari glaubt jetzt: Den Keim verliert er nur, wenn er stirbt. Vor euch zieht ein Sturm auf.') + sc.html; sc.choices[0].action = () => go('a2_pelle14'); } return sc; });
SCENES.a2_pelle14 = () => zeig2('pelle', '29_pelle', () => a2Move(9, 'a2_hoehle'));
// ---------- Basalthöhle: drei Nächte ----------
v14An('a2_hoehle', alt => { if (!G.flags.p2 || G.flags.p2 === 'kampf') return alt(); const s = a2Step('hh'), fieber = G.flags.a2_toke === 'fieber'; G.flags.a2_toke_name = true;
  if (s <= 1) { G.a2 = G.a2 || {}; G.a2.hh = 1; return { ...regie('30_hoehle'), ende: () => { a2Nacht(); G.a2.hh = 2; saveGame(); renderScene(); } }; }   // T-75: Die Wahl kommt erst in der zweiten Nacht
  if (s === 2) { const c = alt(); return regie('30b_nacht2', { optionen: [{ meta: 'Kari trägt eine Brandnarbe davon. Pelle weiß wieder, wer Ylva ist.', ...altWahl(c, 0) }, { meta: 'Kari behält seine Kraft. Pelle fiebert und vergisst Ylva.', ...altWahl(c, 2) }] }); }
  if (s === 3) { const sc = alt(); sc.html = sc.html.replace(Q('Pelle', 'Ylva? Du hast im Schlaf geredet. Du hast gesagt: Sommer.'), ''); return sc; }
  if (s === 4) return zeig2('hh4', '30c_nacht3', () => a2Next('hh', 5), S => fieber ? satz2(S, /^Ylva lacht, vor Wut/, 'Keiner sagt mehr etwas. Keiner rückt weg.') : S);
  if (s === 5) return zeig2('hh5', '30d_morgen', () => { film2Aus('hh7'); a2Next('hh', 7); }, S => morgen2(S, fieber));
  if (!film2('hh7')) return zeig2('hh7', '30d_morgen', null, S => morgen2(S, fieber));
  if (!film2('warnung')) return zeig2('warnung', '35_warnung');
  const sc = alt(); return Object.assign(sc, { bg: 'kampf_hoehle', portrait: 'astrid', title: 'Der Sturm ist vorbei', html: '' }); });
const morgen2 = (S, fieber) => fieber && !FILM15 ? satz2(S, /Pelle dreht sich um und winkt/, 'Sie geht, ohne sich umzudrehen. Maren trägt Pelle.') : S;
// ---------- Kliff ----------
v14An('a2_kliff_ankunft', () => film2('kl') ? SCENES.c2_plan() : zeig2('kl', '31_kliff', () => go('c2_plan')));
v14An('c2_plan', alt => { const sc = alt(); if (film2('kl')) sc.html = `<p>Durch den Ring der Plünderer müsst ihr durch.</p>${G.companions.includes('runa') ? Q('Runa', 'Zwölf Schlitten aus Brising auf Küsteneis. Salz macht es mürbe. Ich rechne das Gewicht.') : ''}`; return sc; });
v14An('c2_freya', alt => { if (!film2('mauer')) return zeig2('mauer', '31b_mauer'); const sc = alt(); sc.html = (String(sc.html).match(/<p class="note boss-note">[\s\S]*<\/p>/) || [''])[0]; return sc; });
v14An('a2_kliff', alt => { if (G.flags.a2_freja && !film2('schritte')) return zeig2('schritte', '31c_schritte'); const sc = alt();
  if (G.flags.a2_freja) sc.html = merk2('Astrid hat damals die Fackel gehalten, nicht Torvald. Freya und vierzig ihrer Leute ziehen mit euch. Ihr Bruder Jesper bleibt mit den anderen am Kliff.'); return sc; });
// T-73: „Sorens Schatten“ entfällt, seine Folge ist eine Zeile über der Wahl. Die Seite „Freyas Halle“ am Kliffrand ersetzt der Film „Zwanzig Schritt“
v14An('a2_frejahalle', alt => { if (!G.flags.a2_freja && a2Step('fr') === 2) { G.a2 = G.a2 || {}; G.a2.fr = 3; saveGame(); }
  const sc = alt(), so = G.flags.soren; if (sc.title === 'Was Kari gibt') sc.html = `${so === 'gestaendnis' ? Q('Freya', 'Soren hat dir die Wahrheit gesagt, und du hast ihn gehen lassen. Dann bist du nicht ganz wie Grünfjord.') : so === 'angeklagt' ? Q('Freya', 'Du hast Soren vor allen angeklagt und nicht gefragt, warum. So macht das euer Rat.') : ''}${Q('Freya', 'Wer mit uns fährt, kriegt ein Ruder.')}${so === 'angeklagt' ? EFF('Freyas Leute verlangen zusätzlich 3 Brising') : ''}`; if (!G.flags.a2_freja || sc.sequenz) return sc; return Object.assign(sc, { bg: 'a2_kliff_halle', html: Q('Freya', 'Jesper führt die Leute, die hier am Kliff bleiben.') }); });
v14An('a2_hammer', alt => { const sc = alt(); if (G.flags.saved_bror) sc.html = Q('Bror', 'Der gehört einem von uns. Am Griff steht sein Name. Er ist lang. Unsere Namen sind lang.'); return sc; });
// ---------- Lager der vier Völker ----------
// T-65: Egils Befehl hängt davon ab, was am Südhang war
const befehlFassung = () => ({ belogen: '33_befehl_belogen', treu: '33_befehl_treu' })[G.flags.ylva_ketill] || (G.flags.ylva_decke ? '33_befehl_decke' : '33_befehl');
// Die Rast merkt sich, dass sie offen ist: Neuladen verlor sie sonst (T-72). Geheilt wird trotzdem nur einmal
function befehlRast(schon) { if (document.getElementById('ov-rest')) return; G.flags.lg_rast = 'offen'; openRest({ heal: 18, upgrade: true, schon, onDone: () => { G.flags.lg_rast = 'fertig'; saveGame(); renderScene(); } }); saveGame(); }
v14An('a2_lager', alt => { const s = a2Step('lg'), g = G.flags.a2_geisel;
  if (s === 3 && G.flags.lg_rast === 'offen') { const sc = alt(); setTimeout(() => { if (G && G.scene === 'a2_lager' && G.flags.lg_rast === 'offen' && !document.querySelector('#stage [id^="ov-"]')) befehlRast(true); }, 60); return Object.assign(sc, { html: '', choices: [{ text: 'Zur Rast', red: true, action: () => befehlRast(true) }] }); }
  if (s === 0 && !film2('lg0')) return zeig2('lg0', '32_lager');
  if (s === 3 && !film2('befehl')) return zeig2('befehl', befehlFassung(), () => { G.flags.hrimnir_5 = true; befehlRast(); });   // T-64: der Befehl vor dem Boten, dazwischen eine Rast
  if (s === 3 && G.flags.a2_toke === 'gerettet' && G.companions.includes('runa')) return zeig2('lg3', '32b_bote', () => a2Next('lg', 4));
  if (s === 4 && G.flags.a2_plan && !film2('abend')) return zeig2('abend', '32c_abend', null, S => S.filter(e => !(g === 'halfdan' && e.wer === 'Jon')));
  const sc = alt();
  if (s === 2) sc.html = `<p>${g === 'astrid' ? 'Am Morgen liegt Astrids Schild im Schnee. Sie und zwölf andere sind fort.' : 'Kari steht am Morgen noch. Auf dem hintersten Schlitten sind zwei erfroren. Zwölf andere sind fort.'}</p><p>Hrimnirs Leute haben Geiseln geholt. Sie wussten genau, wo sie suchen müssen. Jemand muss es ihnen gesagt haben.</p>${Q('Runa', 'Die Spuren führen zum Wurzelschrein. Da wartet Hrimnir mit den Geiseln.')}`;
  if (s === 4 && !G.flags.a2_plan && film2('lg3')) sc.html = '<p><b>Wem sagst du vom Plan?</b></p>';
  if (s === 4 && G.flags.a2_plan) { sc.html = '<p>Bei wem bleibst du bis zum Morgen?</p>'; const r = sc.choices.find(c => c.text === 'Runa');
    if (r) r.action = () => { G.flags.a2_letzte_nacht = 'runa'; addChronik(`Tag ${G.day} · Lager der vier Völker: Kari verbringt die letzte Nacht vor dem Schrein bei Runa.`); openInfo('Runa', '<p>Sie fragt, ob er die Zahl jetzt hören will. Er sagt noch einmal Nein. Sie nickt und bleibt trotzdem sitzen.</p>', 'Aufbruch', () => { G.flags.zs_schrein = true; film2('befehl') ? a2Move(12, 'a2_schrein') : go('zs_a2_zelt'); }); }; }
  return sc; });
v14An('zs_a2_zelt', alt => { const c = alt().choices[0]; return { ...regie(befehlFassung()), ende: () => c.action() }; });
// ---------- Wurzelschrein (T-64): 12 Einstellungen, Kampf, Befreiung im dritten Zug, Kampf ----------
function schreinFilm() { const S = regie('34_schrein').sequenz, g = G.flags.a2_geisel || 'wagen', i = S.findIndex(e => /Einer von deinen Leuten/.test(e.text || '')), e = S[i];
  if (g === 'wagen') S.forEach(x => { if (x.b === 'key_wurzelschrein') x.b = 'key_wurzelschrein_wagen'; });
  const z = g === 'astrid' ? { b: 'key_wurzelschrein', k: [78, 56, 2], wer: 'Astrid', text: '„Es waren neun. Ich habe acht geschafft.“' }
    : g === 'halfdan' ? { b: 'key_wurzelschrein', k: [78, 56, 2], wer: 'Jon', text: '„Mein Leder ist in meiner Tasche, Junge. Wenn das hier schiefgeht, nimm es.“' }
    : { ...e, text: '„Er hat sich geirrt. Du kennst nicht einmal ihre Namen. Du bist trotzdem da.“' };
  const sig = g === 'wagen' && G.flags.a2_sigrun === 'gerettet' ? [{ b: 'seq_kari_hoert', k: [33, 28, 1.7], ein: 'ueber', wer: 'Kari', seite: 'l', text: '„Eine heißt Sigrun. Die anderen frage ich heute Abend.“' }] : [];
  return S.slice(0, i + 1).concat(g === 'astrid' ? { b: 'key_wurzelschrein', k: [78, 56, 2], text: 'Vorn an der Wurzel steht Astrid, die Hände gebunden.' } : [], z, sig, S.slice(i + 1)); }
const geiselnFrei = () => { if ((G.flags.a2_geisel || 'wagen') === 'wagen' && !G.flags.a2_wagen_frei) { G.flags.a2_wagen_frei = true; G.survivors += 12; } };
function schreinKampf() { G.a2.schreinStart = G.survivors; if (G.flags.a2_geisel === 'astrid') G.deck = G.deck.filter(c => c.id !== 'gef_astrid');   // als Geisel fehlt sie im Kampf
 
  startFight({ title: 'Am Wurzelschrein', enemies: ['hrimnirs_garde', 'hrimnirs_garde'], rewards: 'none', scripted: 'schrein', onWin: () => { geiselnFrei(); addChronik(`Tag ${G.day} · Wurzelschrein: Das Eis bricht. Acht Schlitten Kohle liegen im Schreinsee.`); a2Next('ws', 4); } }); }
const EGIL_FREI = { belogen: ['Egil senkt die Armbrust und geht.', 'Am Südhang ging kein Wind, und ich habe es trotzdem keinem gesagt. Ich decke dich nicht noch einmal.'], treu: ['Egil zielt auf sie. Er schießt nicht.', 'Drei Nächte habe ich dich im Sturm gesucht. Ich dachte, du erfrierst.'], misstrauisch: ['Egil zielt auf sie. Er schießt nicht.', 'Seit dem Südhang wusste ich, dass du das einmal tust.'] };
v14An('a2_schrein', alt => { const s = a2Step('ws');
  if (s <= 3) { G.a2 = G.a2 || {}; const S = schreinFilm(), wahl = [{ text: 'Durchhalten', meta: 'Du musst nicht gewinnen. Jede Welle, die du aufhältst, zählt.', act: () => { film2Aus('ws'); G.a2.ws = 3; }, nach: schreinKampf }];
    return { sequenz: film2('ws') ? S.slice(-1) : S, wahl }; }
  if (s === 8 && !film2('danach')) return zeig2('danach', '34d_danach'); return alt(); });
// Im Kampf: vor „Dazwischengehen“ der Pfeil, vor „Funkengabe“ der Abschied. Der Kampf wartet so lange
function standFilm(ids) { const K = C, id = ids[0]; if (!K || typeof sequenzSpielen !== 'function') return; if (typeof stopAuto === 'function') stopAuto();
  const [egil_tat, egil_satz] = EGIL_FREI[G.flags.ylva_ketill] || EGIL_FREI.misstrauisch, r = regie(id, { werte: { egil_tat, egil_satz } });
  if (id === '13_falle' && (G.flags.a2_geisel || 'wagen') === 'wagen') r.sequenz.forEach(e => { if (e.b === 'key_wurzelschrein') e.b = 'key_wurzelschrein_wagen'; });
  if (id === '34b_pfeil' && G.flags.a2_toke === 'fieber') r.sequenz = satz2(r.sequenz, /^„Ylva!“/, '„Ich suche meine Schwester.“');
  sequenzSpielen({ ...r, ende: () => { SEQ = null; C = K; if (id === '13_falle') geiselnFrei(); renderCombat(); if (ids.length > 1) return standFilm(ids.slice(1)); if (id === '13_falle') KAMPF_HOOKS.fx({ type: 'stand', text: 'Die Geiseln sind frei. Halte durch, bis alle vom Eis sind.' }); } }); }
{ const fx = KAMPF_HOOKS.fx; KAMPF_HOOKS.fx = ev => { if (ev.type !== 'standfilm') return fx(ev); FILM_WART = true; setTimeout(() => { FILM_WART = false; if (C && !C.over && C.cfg && C.cfg.stand) standFilm(ev.ids); }, 900); }; }

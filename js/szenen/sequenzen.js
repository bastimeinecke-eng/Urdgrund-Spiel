// Zwischensequenzen (E-57, E-59; neu inszeniert 25.12.2026, A-33 und A-35).
// Bilder, Kameras und Sätze: js/daten/regie_plan.js (erzeugt, siehe dort). Abspieler: js/engine/regie.js. Hier steht, was die Szenen im Spiel bewirken.
// Texte wörtlich aus docs/story/texte_fuer_bau/. Vor Änderungen: docs/story/das_bleibt.md. Optionen und Sätze überarbeitet der Story-Chat (E-67).
// Optionen stehen in derselben Reihenfolge wie im Plan, `mehr` sind weitere Optionen ohne eigenes Bild.

// ---------- 1 · Torvald am Tor, der Südhang, die Lawine (E-57) ----------
Object.assign(SCENES, {
  skjoldvik_tor: () => ({ ...regie('01_tor'), ende: () => go('skjoldvik_ylva') }),
  skjoldvik_ylva: () => regie('02_suedhang', { optionen: [
    { meta: '−3 LP · alle kommen mit', ziel: 'skjoldvik_flucht',
      act: () => { G.hp = Math.max(1, G.hp - klein(8)); G.flags.ylva = 'verschont'; addChronik('Südhang: Kari stellt sich vor den letzten Schlitten. Die Bannerträgerin senkt die Armbrust. Niemand weiß, warum.'); G.note = {}; } },
    { meta: v14() ? 'Acht Menschen sterben' : 'Die Heilstube friert durch', ziel: 'skjoldvik_flucht',
      act: () => { G.flags.ylva = 'geschossen'; loseSurvivors(8, 'Der letzte Schlitten bleibt am Südhang unter der Lawine'); friert('heil', 'Südhang'); } }
  ] }),
  skjoldvik_flucht: () => { const r = regie('03_flucht'), S = r.sequenz;
    if (G.flags.ylva !== 'verschont') { S[0].text = 'Astrid löst die Lawine aus, trotz des Schlittens.'; S[1].text = 'Sie begräbt acht von uns. Nur Jon lebt.'; S[1].b = ''; S[1].ein = 'schwarz'; S[1].dunkel = 300; delete S[1].k; }   // im rechten Bildteil zieht der gerettete Zug
    return { ...r, ende: () => { if (!G.flags.zk) { G.flags.zk = true; addChronik('Tag 1: Ein Stoßtrupp aus Niflheim überfällt Grünfjord. Torvald fällt am Tor. Astrid löst eine Lawine aus und deckt die Flucht.'); } startRoute(0); } }; }
});

// ---------- 2 · Bror (E-57) ----------
Object.assign(SCENES, {
  kluft_arrival: () => regie('04_bror', { werte: { n: half(8) }, optionen: [
    { meta: v14() ? `−4 LP · ${half(8)} Leute erfrieren` : `Ein Schlitten friert durch · ${half(8)} Leute erfrieren`, ziel: 'kluft_frei',
      act: los => { if (v14()) G.hp = Math.max(1, G.hp - 4); waehleSchlitten('Welcher Schlitten wartet im Sturm?', 'friert', id => { G.flags.bror_preis = 'menschen'; loseSurvivors(half(8), 'Bror wird an der Kluft freigegraben, der Sturm fordert seinen Preis'); friert(id, 'Kluft-Brücke'); los(); }); return 'wartet'; } },
    { meta: '−2 Max-LP', ziel: 'kluft_frei',
      act: () => { G.flags.bror_preis = 'waerme'; G.maxHp = Math.max(10, G.maxHp - 2); G.hp = Math.min(G.hp, maxHpEff()); } }
  ], mehr: [
    { text: 'Schlitten und Vorräte als Hebel opfern', meta: '−4 Vorräte', disabled: G.supplies < 4, ziel: 'kluft_frei',
      folge: [{ b: 'kl_verschuettet', k: [50, 45, 1.1], stoss: true, still: 500, text: 'Ein Schlitten voll Essen bricht, dann ist Bror frei.' }, { b: 'kl_verschuettet', k: [50, 45, 1.1], wirkung: '−4 Vorräte', still: 2600 }],
      act: () => { G.flags.bror_preis = 'vorraete'; G.supplies = Math.max(0, G.supplies - 4); } }
  ] }),
  kluft_frei: () => ({ ...regie('05_bror_frei'), ende: () => brorDabei() })
});

// ---------- 3 · Die Zeit-Lüge (E-57). Der Coup (c1_plan) bleibt zwischen Wahl und Nacht, sein Morgen (c1_wall) kommt nach Gunnar ----------
const _zeitLuege = nurWahl => {
  const haltung = (wert, text, meta, mehr) => ({ meta, ziel: G.flags.runa_trust && G.knowledge.grosser_daempfer && !G.flags.c1 ? 'c1_plan' : 'spiegelsee_nacht',
    act: () => { G.flags.zeitluege_haltung = wert; addChronik(`Tag ${G.day} · Spiegel-See: Der neue Baum braucht hundert Jahre. Astrid und Torvald wussten es. Kari sagt: ${text}`); }, ...mehr });
  const mehr = [haltung('zweifelnd', '„Wer hierbleiben will, darf bleiben.“', 'Jeder entscheidet selbst', { text: '„Wer hierbleiben will, darf bleiben.“',
    folge: [{ b: 'folge_sie_gehen', k: [70, 60, 1.6], still: 700, text: 'Einer packt sofort. Er hatte wohl schon gepackt.' }, { b: 'folge_sie_gehen', k: [70, 60, 1.6], wirkung: 'Jeder entscheidet selbst', still: 2600 }] })];
  if (G.knowledge.gesetz_der_brache && !G.flags.astrid_rede) mehr.unshift({ text: 'Astrid mit ihnen reden lassen', meta: 'Deutlich mehr kommen mit', act: () => { G.flags.astrid_rede = true; }, bleibt: true,
    folge: [{ b: 'seq_astrid_blick_auf', k: [76, 34, 1.7], wer: 'Astrid', text: '„Ich habe zu lange geschwiegen. Fragt mich, was ihr wollt.“' }, { b: 'seq_astrid_blick_auf', k: [76, 34, 1.7], wirkung: 'Deutlich mehr kommen mit', still: 2200 }] });
  const r = regie('07_zeitluege', { optionen: [haltung('ehrlich', '„Dann machen wir es für die Kinder.“', 'Einige mehr kommen mit'), haltung('wuetend', '„Torvald hätte es mir sagen müssen!“', 'Einige mehr bleiben hier')], mehr });
  if (nurWahl) r.sequenz = r.sequenz.slice(-3);
  return r;
};
const APFEL14 = [{ b: 'sp_gunnar', k: [58, 45, 1.2], text: 'Gunnar holt ihn aus der Tasche und sieht ihn an. Dann steckt er ihn wieder ein.' }, { b: 'sp_gunnar', k: [58, 45, 1.2], wer: 'Gunnar', text: '„Noch nicht.“' }];
const _zlNacht = nurGunnar => {
  const s = G.flags.gunnar_saecke, gunnar = s === 'blossgestellt' ? '„Du hast mich vor allen als Dieb hingestellt. Hier kennt mich keiner.“' : s === 'schuldet' ? '„Zwei Säcke schulde ich dir, also hör zu.“' : '„Ich bleibe auch. Hier ist es warm.“';
  let S = regie('08_nacht_am_see', { werte: { n: ueberlaeufer(), gunnar } }).sequenz;
  if (G.flags.astrid_rede) { const i = S.findIndex(e => /^Die anderen/.test(e.text)); S.splice(i + 1, 0, { ...S[i], k: [66, 46, 1.7], text: 'Einige bleiben doch bei euch, weil Astrid endlich geredet hat.' }); }
  if (G.flags.apfel) S.push({ b: 'sp_gunnar', k: [58, 45, 1.2], wer: 'Kari', seite: 'l', text: '„Iss den Apfel, Gunnar. Das ist der Notfall.“' }, ...APFEL14);
  if (nurGunnar) S = S.slice(S.findIndex(e => e.b === 'sp_gunnar'));
  return S;
};
function _zlEnde() {
  const coup = G.flags.a1_liste && !G.flags.c1, mit = karawane().speicher < 2; ueberlaufen(); karawane(); saveGame();
  const los = () => coup ? go('c1_wall') : seeKampf({ onWin: () => go('zs_ylva5') });
  if (!mit) return los();
  openInfo('Der Speicher ist fort', `<p>Gunnar nimmt seinen Schlitten mit. ${EFF('Händler verlangen wieder den vollen Preis')}</p>`, 'Weiter', los);
}
Object.assign(SCENES, {
  spiegelsee_verdandi: () => _zeitLuege(false),
  spiegelsee_wahrheit: () => SCENES.spiegelsee_verdandi(),   // alte Spielstände mitten in der Szene
  spiegelsee_antwort: () => _zeitLuege(true),
  spiegelsee_nacht: () => ({ sequenz: _zlNacht(false), ende: _zlEnde }),
  spiegelsee_gunnar: () => ({ sequenz: _zlNacht(true), ende: _zlEnde })
});

// ---------- 4 · Ylvas Bruder und Hrimnir (E-59) ----------
Object.assign(SCENES, {
  zs_ylva1: () => regie('06_ylva_brief', { optionen: [
    { meta: 'Ehrlich', act: () => { G.flags.ylva_brief = 'ehrlich'; }, nach: () => zsWeiter(1) },
    { meta: 'Ein Versprechen', act: () => { G.flags.ylva_brief = 'versprochen'; }, nach: () => zsWeiter(1) }
  ] }),
  zs_ylva5: () => ({ ...regie('09_hrimnir'), ende: () => go('zs_verdandi1') })
});

// ---------- 5 · Erste Nacht in Akt II (E-59, Teil 1). Nur das Ereignis des Abends, danach Lagernacht und Wärmeblase wie bisher ----------
const _nacht1Alt = SCENES.a2_nacht1;
SCENES.a2_nacht1 = () => G.leg && G.leg.step === 'night' ? _nacht1Alt() : { ...regie('10_erste_nacht'),
  ende: () => { if (!G.flags.a2_nacht1_seq) { G.flags.a2_nacht1_seq = true; addChronik(`Tag ${G.day}: Nils fragt, wie der Keim aus Kari herauskommt. Die Antwort schreibt er nicht auf.`); } legDone(); } };

// ---------- 6 · Akt II (E-59): Viggo, der Zweig, die Fackel, die Falle, die Übergabe. Aufgerufen aus akt2.js ----------
// Duell unterbrochen: Auf Viggos Händen folgt der eine Knopf in den letzten Zug
const seqViggo = () => ({ ...regie('11_viggo'), ende: () => a2Next('vg', 7) });
const seqLetzterZug = nach => ({ sequenz: [{ b: 'seq_viggo_haende', k: [48, 42, 1.7], ein: 'schwarz', still: 400 }], frage: 'Auf der Hand liegt nur noch eine Karte.', wahl: [{ text: 'Der letzte Zug', act: () => {}, nach }] });
// Die Nacht danach. Neu geladen nach der Wahl zeigt akt2.js nur noch die Spur, die Wirkung kommt also nie doppelt.
const seqZweig = () => {
  const reif = () => maxHpLoss(4, 'Schwerterfeld: Reif in Karis Brust, nach Viggos Galdr'), nach = () => a2Next('vg', 10), S = `Tag ${G.day} · Schwerterfeld: `;
  const r = regie('11b_zweig', { frage: 'Es ist das Einzige, was du von ihm hast. Was machst du damit?', optionen: [
    { meta: v14() ? 'Max-LP −1 (Reif)' : 'Kari trägt ihn am Speer · Max-LP −1 (Reif)', nach, act: () => { G.flags.a2_zweig = 'zweig'; reif(); addChronik(S + 'Viggo geht hinaus. Kari behält den grünen Zweig.'); } },
    { meta: 'Max-LP −1 (Reif)', nach, act: () => { G.flags.a2_zweig = 'spur'; changeMorale(4); reif(); addChronik(S + 'Kari legt den Zweig in Viggos Spur. Runa hat die Runen vorher abgeschrieben.'); } }
  ], mehr: [{ text: 'Jon bitten, den Namen aufzuschreiben', meta: 'Chronik · Max-LP −1 (Reif)', nach, act: () => { G.flags.a2_zweig = 'name'; G.flags.namen = true; reif(); addChronik(S + 'Viggo, Sohn des Ulf, ging hinaus.'); },
    folge: [{ b: 'key_hallvard_spur', k: [60, 59, 1], still: 700, text: 'Viggo, Sohn des Ulf, ging hinaus.' }, { b: 'key_hallvard_spur', k: [60, 59, 1], wirkung: 'Chronik · Max-LP −1 (Reif)', still: 2600 }] }] });
  if (G.flags.a2_nacht_viggo) r.sequenz = r.sequenz.slice(r.sequenz.findIndex(e => e.b === 'key_hallvard_spur'));   // alte Spielstände: die Nacht ist schon erzählt
  if (v14()) return { sequenz: r.sequenz.concat({ b: 'wahl_zweig_behalten', k: [50, 41, 1], ein: 'ueber', still: 700, text: 'Kari steckt den Zweig in sein Bündel, neben den Span der Seefrau.' }), ende: () => { G.flags.a2_zweig = 'zweig'; addChronik(S + 'Viggo ist fort. Er hätte den Keim herausnehmen können.'); nach(); } };   // T-75: keine Wahl mehr, kein Reif
  return r;
};
const seqFackel = ab => {
  const nach = () => a2Next('fr', 2), S = `Tag ${G.day} · Kliff: `;
  const r = regie('12_fackel', { optionen: [
    { nach, act: () => { G.flags.a2_astrid = 'geschuetzt'; addChronik(S + 'Astrid behält den Buckel an ihrem Schild. Die Küstenleute murren.'); } },
    { meta: 'Freya nimmt Astrids Schildbuckel', nach, act: () => { G.flags.a2_astrid = 'freja'; addChronik(S + 'Kari gibt Freya den Buckel von Astrids Schild zurück.'); } }
  ], mehr: [{ text: 'Astrid vor allen verurteilen', meta: 'Astrid geht ans Ende der Karawane', nach, act: () => { G.flags.a2_astrid = 'verurteilt'; changeMorale(-4); addChronik(S + 'Kari spricht das Urteil, das Torvald nie sprach. Astrid geht ans Ende der Karawane.'); },
    folge: [{ b: 'seq_astrid_halle', k: [32, 29, 1.7], still: 700, text: 'Kari spricht das Urteil, das Torvald nie sprach.' }, { b: 'seq_astrid_halle', k: [50, 43, 1], wirkung: 'Astrid geht ans Ende der Karawane', still: 2800 }] }] });
  if (ab === 1) r.sequenz = r.sequenz.slice(r.sequenz.findIndex(e => /^„Das Kind war mein Bruder/.test(e.text)));   // alte Spielstände mitten in der Szene
  return r;
};
const seqFalle = (g, ende) => {
  const S = regie('13_falle').sequenz.slice(0, 7);   // alte Läufe: die Befreiung vor dem Kampf, Egil steht dort auf der Seite danach
  if (g === 'wagen') S.forEach(e => { if (e.b === 'key_wurzelschrein') e.b = 'key_wurzelschrein_wagen'; });
  return { sequenz: S, ende };
};
const seqUebergabe = (ab, ende) => { const S = regie('14_bolzen_uebergabe').sequenz; return { sequenz: ab ? S.slice(S.findIndex(e => e.b === 'key_uebergabe_' + ab)) : S, ende }; };

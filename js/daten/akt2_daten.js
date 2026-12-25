// Akt II – Der Bruch des Fadens: Daten (Karten, Relikte, Gegner, Gefährten, Weltkarte, Etappen, Wege)
// Wird nach route.js geladen, damit LEGS, ROUTES und ROUTE_SEGMENTS schon da sind.

// ==================== Karten ====================
Object.assign(CARDS, {
  // ---------- Runa (Gefährtin ab dem Aquädukt) ----------
  gegenrechnung: { name: 'Gegenrechnung', cost: 0, type: 'Fertigkeit', faction: 'nornen', rarity: 'common', comp: 'runa',
    heat: -2, draw: 1, up: { draw: 2 }, text: c => `Hitze −2. Ziehe ${c.draw}.`, fl: '„Du rechnest mit dem Feuer. Ich rechne dagegen.“' },
  messing_lot: { name: 'Brising-Lot', cost: 1, type: 'Block', faction: 'nornen', rarity: 'common', comp: 'runa',
    block: 7, hotBlock: 6, up: { block: 10 }, text: c => `${c.block} Block. Glühend: +${c.hotBlock} Block.`, fl: 'Das Lot hängt gerade, auch wenn der Berg schief steht.' },
  runas_tafel: { name: 'Runas Tafel', cost: 1, type: 'Kraft', faction: 'nornen', rarity: 'rare', comp: 'runa', power: 'runas_tafel', amount: 1,
    up: { cost: 0 }, text: () => `Immer wenn deine Hitze sinkt: ziehe 1 (höchstens zweimal pro Zug).`, fl: 'Verdandi warf sie ins Wasser. Runa hat sie neu geritzt.' },

  // ---------- Freya (Gefährtin ab dem Kliff) und die Küsten-Sippen ----------
  ruderschlag: { name: 'Ruderschlag', cost: 1, type: 'Angriff', faction: 'kueste', rarity: 'common', comp: 'freja',
    dmg: 7, block: 5, up: { dmg: 10, block: 6 }, text: c => `${c.dmg} Schaden. ${c.block} Block.`, fl: 'Jedes Ruder in Freyas Halle trägt einen Namen.' },
  sturmtoechter_gesang: { name: 'Sturmtöchter-Gesang', cost: 1, type: 'Kraft', faction: 'kueste', rarity: 'uncommon', comp: 'freja', power: 'sturmgesang', amount: 1,
    up: { cost: 0 }, text: () => `Zu Beginn jedes Zuges: 2 Block für jeden Gefährten an deiner Seite.`, fl: 'Sie singen gegen den Wind, damit die Boote heimfinden.' },
  netzwurf: { name: 'Netzwurf', cost: 1, type: 'Fertigkeit', faction: 'kueste', rarity: 'common',
    weak: 2, draw: 1, up: { weak: 3 }, text: c => `${c.weak} Schwäche. Ziehe ${c.draw}.` },
  robbenspeer: { name: 'Robbenspeer', cost: 1, type: 'Angriff', faction: 'kueste', rarity: 'common',
    dmg: 9, frost: 2, up: { dmg: 12, frost: 3 }, text: c => `${c.dmg} Schaden. ${c.frost} Frost.` },
  brandung: { name: 'Brandung', cost: 2, type: 'Angriff', faction: 'kueste', rarity: 'uncommon', aoe: true,
    dmg: 10, vuln: 2, up: { dmg: 13 }, text: c => `${c.dmg} Schaden an alle Gegner, ${c.vuln} Verwundbar.` },
  tranlampe: { name: 'Tranlampe', cost: 0, type: 'Fertigkeit', faction: 'kueste', rarity: 'common',
    heat: 1, block: 5, up: { block: 8 }, text: c => `Hitze +1. ${c.block} Block.`, fl: 'Robbenfett brennt schwarz und stinkt. Es brennt.' },
  kieloben: { name: 'Kieloben', cost: 2, type: 'Block', faction: 'kueste', rarity: 'uncommon',
    block: 16, retain: true, up: { block: 21 }, text: c => `${c.block} Block. Behalten.`, fl: 'Ein umgedrehtes Boot ist ein Dach. Ein Dach ist ein Schild.' },
  sturmflut: { name: 'Sturmflut', cost: 2, type: 'Angriff', faction: 'kueste', rarity: 'rare', key: true, aoe: true,
    dmg: 6, hits: 3, weak: 1, weakAll: true, up: { dmg: 8 }, text: c => `${c.dmg} Schaden an alle Gegner, dreimal. Alle Gegner ${c.weak} Schwäche.`, fl: 'Die Küste hat lange gewartet.' },

  // ---------- Story-Karten aus Akt II ----------
  harz_siegel: { name: 'Harz-Siegel', cost: 1, type: 'Fertigkeit', faction: 'reise', rarity: 'story', retain: true,
    heat: -3, block: 8, heal: 3, up: { block: 12 }, text: c => `Hitze −3. ${c.block} Block. Heile ${c.heal} LP. Behalten.`, fl: 'Runa: „Das Harz kühlt ihn. Der Baum wusste, was er tut.“' },
  zweite_rechnung: { name: 'Zweite Rechnung', cost: 1, type: 'Fertigkeit', faction: 'reise', rarity: 'story', exhaust: true,
    draw: 3, heat: -1, up: { cost: 0 }, text: c => `Ziehe ${c.draw}. Hitze −1. Einmalig.`, fl: 'Odd und Runa, zum ersten Mal an einem Tisch.' },
  halfdans_leder: { name: 'Jons Leder', cost: 0, type: 'Fertigkeit', faction: 'reise', rarity: 'story', exhaust: true,
    block: 6, draw: 1, up: { block: 9 }, text: c => `${c.block} Block. Ziehe ${c.draw}. Einmalig.`, fl: 'Das Moor kann die Chronik fressen. Sein Leder nicht.' },
  hallvards_pfand: { name: 'Viggos Pfand', cost: 1, type: 'Angriff', faction: 'reise', rarity: 'story', speer: true, wurf: true,
    dmg: 13, up: { dmg: 17 }, text: c => `${c.dmg} Schaden. Werfen.`, fl: 'Pfand für den Saat-Eid. Er kam nie zurück.' },

  // ---------- Ballast ----------
  brandnarbe: { name: 'Brandnarbe', cost: null, type: 'Ballast', faction: 'reise', rarity: 'ballast', unplayable: true,
    endInHand: 1, text: () => `Nicht spielbar. Am Zugende auf der Hand: 1 Schaden.`, fl: 'Die Haut über dem Keim heilt nicht mehr.' },
  namenlos: { name: 'Namenlos', cost: 1, type: 'Ballast', faction: 'reise', rarity: 'ballast', ethereal: true,
    text: () => `Bewirkt nichts. Verfällt.`, fl: 'Wer war das noch?' },

  // ---------- Der Wurzelschrein (nur im Finale) ----------
  dazwischenwerfen: { name: 'Dazwischenwerfen', cost: 0, type: 'Fertigkeit', faction: 'reise', rarity: 'story', special: 'dazwischen',
    text: () => `Wirf dich vor Pelles Schlitten.`, fl: 'Es gibt keinen anderen Knopf.' },
  // ---------- Schwerterfeld: der letzte Zug im Duell mit Viggo (nur in diesem Kampf) ----------
  speer_senken: { name: 'Den Speer senken', cost: 0, type: 'Fertigkeit', faction: 'reise', rarity: 'story', special: 'speer_senken', key: true,
    text: () => `Senke den Speer. Der Kampf endet.`, fl: 'Derselbe Speer. Dieselbe Geste.' },
  funkengabe: { name: 'Funkengabe', cost: 0, type: 'Fertigkeit', faction: 'reise', rarity: 'story', special: 'funkengabe', key: true,
    text: () => `Gib Ylva den Funken.` }
});
FACTION_LABEL.kueste = 'Küste';

// ==================== Relikte ====================
Object.assign(RELICS, {
  runas_rechenstab: { name: 'Runas Rechenstab', tier: 'start', story: true, text: 'Du überhitzt erst bei Hitze 6 statt bei 5.' },
  hallvards_ring: { name: 'Viggos Ring', tier: 'start', story: true, text: 'Jede Speer-Karte gibt dir 2 Block.',
    play: c => { if (c && c.speer) gainBlock(2); } },
  thryms_hammer: { name: 'Ein Hammer, zu groß', tier: 'start', story: true, text: 'Zu groß für einen Menschen. Jemand wird ihn erkennen.' },
  frejas_ruder: { name: 'Freyas Ruder', tier: 'start', story: true, text: 'Jeder Kampf beginnt mit 6 Block und Abwehr 1.',
    turn: first => { if (first) C.block += 6; }, start: () => { C.ruhe += 1; } },
  einherjar_gold: { name: 'Ringgold der Gruft', tier: 'uncommon', text: 'Nach jedem Sieg: +1 Tag Vorräte.', win: () => { G.supplies += 1; } },
  nebelstein: { name: 'Nebelstein', tier: 'uncommon', text: 'Gegner mit Heil-Absicht verlieren zu Kampfbeginn 10 % ihrer Lebenskraft.',
    start: () => C.enemies.forEach(e => { if (e.pattern.some(p => p.t === 'heal')) { e.hp = Math.max(1, Math.round(e.hp * 0.9)); } }) }
});

// ==================== Gegner ====================
Object.assign(ENEMIES, {
  messingwaechter: { name: 'Brising-Wächter', sprite: 'waechter', hp: 56, trait: 'schuppen', traitText: 'Schuppen: Jeder Angriffstreffer macht 3 weniger Schaden. Wenige große Schläge sind besser als viele kleine.',
    pattern: [{ t: 'atk', v: 12, n: 'Lampenblick', fa: 1 }, { t: 'blk', v: 12, n: 'Rohr schützen', vu: 1 }, { t: 'ember', v: 10, n: 'Dampfstoß (Hitze +1)' }] },
  einherjar: { name: 'Ringwächter', sprite: 'waechter', hp: 118, elite: true, trait: 'gold',
    traitText: 'Gold: Er heilt sich an den Goldringen in der Mauer.',
    pattern: [{ t: 'atk', v: 18, n: 'Ewiger Hieb', w: 1 }, { t: 'atk', v: 9, hits: 2, n: 'Goldener Doppelschlag', vu: 1 }, { t: 'heal', v: 12, n: 'Am Gold genesen', blk: 10 }, { t: 'buff', v: 3, blk: 12, n: 'Schildgruß der Asen' }] },
  nebelgaenger: { name: 'Nebelgänger', sprite: 'raider', hp: 34, trait: 'namen',
    traitText: 'Namen: Er heilt sich mit den Namen der Verlorenen.',
    pattern: [{ t: 'atk', v: 9, n: 'Namenlos greifen', fa: 1 }, { t: 'heal', v: 35, n: 'Einen Namen trinken' }, { t: 'atk', v: 12, n: 'Kälte der Toten', fr: 1 }] },
  kampfhund: { name: 'Kampfhund', sprite: 'wolf', hp: 28, trait: 'blutspur', traitText: 'Blutspur: Kostet dich sein Biss LP, bekommt er Zorn +1.',
    pattern: [{ t: 'atk', v: 6, hits: 2, n: 'Schnappen' }, { t: 'atk', v: 9, n: 'Reißen', fr: 1 }] },
  // Nachhut in Akt III (P3): zu viert, darum weniger LP als die Jäger im Moor
  nachhut_jaeger: { name: 'Jäger der Nachhut', sprite: 'schuetze', bild: 'hrimnirs_jaeger', hp: 26,
    pattern: [{ t: 'atk', v: 5, n: 'Bolzen auf Maren' }, { t: 'aim', v: 0, n: 'Anlegen' }, { t: 'blk', v: 5, n: 'Hinter den Schlitten' }] },
  hrimnirs_jaeger: { name: 'Hrimnirs Jäger', sprite: 'schuetze', hp: 38,
    pattern: [{ t: 'aim', v: 0, n: 'Fährte lesen' }, { t: 'atk', v: 11, n: 'Jagdbolzen', w: 1 }, { t: 'atk', v: 7, hits: 2, n: 'Hetzschuss' }] },
  messing_brille: { name: 'Brising-Brille', sprite: 'schuetze', hp: 40,
    pattern: [{ t: 'slice', v: 9, n: 'Taschengriff (stiehlt 1 Karte)' }, { t: 'blk', v: 9, n: 'Hinter die Brille' }, { t: 'atk', v: 12, n: 'Messerwurf', w: 1 }] },
  pluenderer_hauptmann: { name: 'Plünderer-Hauptmann', sprite: 'raider', hp: 96, trait: 'hammer',
    traitText: 'Der Hammer: Der Riesenhammer ignoriert jeden Block, auch festen Block.',
    pattern: [{ t: 'atk', v: 12, n: 'Ringbrecher', w: 1 }, { t: 'blk', v: 14, n: 'Brillenwall' }, { t: 'pierce', v: 11, n: 'Riesenhammer (ignoriert Block)' }],
    phase2: { at: 0.5, mut: 0, text: 'Der Hauptmann reißt die Brille vom Gesicht und nimmt den Hammer in beide Hände.',
      pattern: [{ t: 'atk', v: 8, hits: 2, n: 'Kettenwirbel', vu: 1 }, { t: 'pierce', v: 10, n: 'Riesenhammer (ignoriert Block)' }, { t: 'buff', v: 2, blk: 12, n: 'Brüllen' }] } },
  boss_ringwaechter: { name: 'Ringwächter der Gruft', sprite: 'waechter', bild: 'einherjar', hp: 128, trait: 'siegel', traitText: 'Siegel: Er verliert höchstens 45 LP pro Runde. Alles darüber verpufft.',
    pattern: [{ t: 'atk', v: 14, n: 'Ewiger Hieb', w: 1 }, { t: 'atk', v: 8, hits: 2, n: 'Goldener Doppelschlag' }, { t: 'buff', v: 2, blk: 14, n: 'Schildgruß der Asen' }],
    phase2: { at: 0.5, mut: 1, text: 'Die Ringe an seinen Armen beginnen zu glühen. Er zählt nicht mehr mit.', pattern: [{ t: 'atk', v: 7, hits: 3, n: 'Dreifacher Ring' }, { t: 'atk', v: 18, n: 'Gruftschlag', vu: 1 }, { t: 'buff', v: 3, n: 'Goldglut' }] } },
  boss_leitwolf: { name: 'Leitwolf der großen Meute', sprite: 'wolf', bild: 'leitwolf', hp: 98, trait: 'blutspur', traitText: 'Blutspur: Kostet dich sein Biss LP, bekommt er Zorn +1.',
    pattern: [{ t: 'atk', v: 10, n: 'Heulen und Reißen', fr: 2 }, { t: 'atk', v: 5, hits: 3, n: 'Hetzjagd' }, { t: 'blk', v: 14, n: 'Umkreisen' }],
    phase2: { at: 0.5, mut: 2, text: 'Er blutet. Die Meute riecht es, und er weiß es.', pattern: [{ t: 'atk', v: 6, hits: 3, n: 'Raserei' }, { t: 'atk', v: 15, n: 'An die Kehle', vu: 1 }] } },
  // Schwerterfeld (Akt II, Mini-Boss): Viggo, bis zum Abbruch für Kari nur „der Alte“. Frage an den Spieler: Was tust du, wenn deine
  // beste Karte nicht kommt? Galdr legt die teuerste Handkarte unter den Stapel; ab der Hälfte trinkt er Saft (heilt) und liest jeden Zug.
  // Unter einem Viertel hält der Kampf an (haltAt): Er stirbt nicht, der Kampf zählt als gewonnen. Danach der letzte Zug (scripted 'senken').
  // Gemessen 22.12.2026 mit zwei Eisgängern (tests/akt2_balance.js): Speer 72 %, Hitze 93 %, Stein 97 %, schwaches Deck 69 %.
  hallvard: { name: 'Der Alte', nameNach: 'Viggo', sprite: 'raider', hp: 100, elite: true, trait: 'galdr',
    traitText: 'Galdr: Liest deine teuerste Handkarte und legt sie unter deinen Stapel.',
    haltAt: 0.25, haltText: 'Der Alte lässt die Klinge sinken. Kari summt, ohne es zu merken.',
    pattern: [{ t: 'atk', v: 10, n: 'Galdr: Hand lesen', rd: 1 }, { t: 'atk', v: 14, n: 'Speer der Geisel', w: 1 }, { t: 'buff', v: 2, blk: 12, n: 'Runen ritzen' }],
    phase2: { at: 0.5, mut: 0, heal: 15, text: 'Er trinkt aus einer Phiole. Der Saft schließt die Wunden. Jetzt liest er jeden Zug.',
      pattern: [{ t: 'atk', v: 7, hits: 2, n: 'Saftrausch', rd: 1 }, { t: 'blk', v: 12, n: 'Galdr-Wall', rd: 1 }, { t: 'atk', v: 15, n: 'Runenstoß', rd: 1 }] } },
  // Viggos Männer auf dem Eis. Sie sind nicht das Ziel: Hält der Alte an, endet der Kampf, egal wer noch steht.
  eisgaenger: { name: 'Eisgänger', sprite: 'raider', bild: 'aschenwanderer', hp: 24, herkunft: 'Sie gehen dort, wo der Alte geht. Keinen Schritt daneben.',
    pattern: [{ t: 'atk', v: 7, n: 'Eispickel' }, { t: 'atk', v: 4, hits: 2, n: 'Hakenstöße', fr: 1 }, { t: 'blk', v: 8, n: 'Hinter den Alten' }] },
  hrimnirs_garde: { name: 'Hrimnirs Garde', sprite: 'raider', hp: 999, trait: 'unbesiegbar',
    traitText: 'Es sind zu viele. Du kannst sie aufhalten, nicht besiegen.',
    pattern: [{ t: 'atk', v: 12, n: 'Auf die Schlitten' }, { t: 'atk', v: 8, hits: 2, n: 'Speere' }] }
});

// ==================== Gefährten ====================
Object.assign(COMPANIONS, {
  runa: { name: 'Runa', title: 'Zweiflerin', portrait: 'runa',
    charges: c => (c.heat || 0) < 0 || c.faction === 'nornen' || c.special === 'abkuehlen',
    hint: 'Lädt bei Nornen-Karten und Karten, die Hitze senken.',
    duo: 'Gegenrechnung', duoText: 'Hitze auf 0. Je gesenkter Hitze 6 Block und 6 Schaden an alle.' },
  freja: { name: 'Freya', title: 'Sturmtochter', portrait: 'freja',
    charges: c => c.faction === 'kueste' || c.type === 'Angriff',
    hint: 'Lädt bei Küsten-Karten und Angriffen.',
    duo: 'Ruder der Sippen', duoText: '16 Schaden an alle, 2 Schwäche an alle, 16 Block.' }
});

// ==================== Porträts für neue Figuren (bis Bilder kommen) ====================
if (typeof PORTRAITS !== 'undefined') ['freja', 'maren', 'ketill', 'sigrun', 'thorgest'].forEach(k => {
  if (!PORTRAITS[k]) PORTRAITS[k] = PORTRAITS.ragna;
});

// ==================== Ortsbilder: Ersatz, bis die Akt-II-Stiche da sind ====================
// bgFor nimmt das eigene Bild, sobald es geladen ist; sonst den Ersatz.
const A2_BG = {
  a2_aquaedukt: 'ne_nadeln', a2_vigridr: 'kluft', key_vigridr_duell: 'kluft', a2_asenwacht: 'nordmauer', a2_geiselhalle: 'ni_archiv', a2_saftkammer: 'ni_esse',
  a2_wachturm: 'ne_rand', a2_moor: 'ne_rand', a2_hoehle: 'ni_halle', key_hoehle_nacht2: 'ni_halle', key_hoehle_nacht3: 'ni_halle',
  a2_kliff: 'hrafnvik', a2_kliff_halle: 'hr_steg', a2_lager_voelker: 'zs_lager', key_wurzelschrein: 'skj_tempel',
  key_uebergabe_1: 'skj_tempel', key_uebergabe_2: 'skj_tempel', key_uebergabe_3: 'ne_rand', key_uebergabe_4: 'ne_rand',
  zs_a2_drill: 'zs_lager', zs_a2_zelt: 'zs_lager', zs_a2_webstuhl: 'ne_kuppel', a2_marsch: 'kampf_schneefeld',
  a2_kliff_kamm: 'a2_kliff', a2_kliff_mauer: 'a2_kliff', key_kliff_eisbruch: 'a2_kliff', key_kliff_nacht: 'a2_kliff_halle', key_hallvard_spur: 'zs_lager',
  key_wurzelschrein_wagen: 'key_wurzelschrein', key_kesselzug_horizont: 'key_uebergabe_4', zs_a2_geisel: 'a2_geiselhalle', zs_a2_morgen_alte: 'zs_lager', zs_a2_morgen_grauhuf: 'zs_lager'
};

// ==================== Weltkarte: Orte von Akt II ====================
if (typeof MAP_NODES !== 'undefined') (function () {
  const v = MAP_NODES.find(n => n.id === 'vigridr');
  if (v) Object.assign(v, { name: 'Schwerterfeld-Brücke', x: 718, y: 398, actOrder: 8, day: 'Tag 42', dist: '550 km', region: 'Niemandsland · Feld des Endes',
    dossierVisited: 'Das Feld, auf dem Ragnarök hätte stattfinden sollen. Verrostete Schwerter in Reihen, als hätte jemand die Schlacht aufgestellt und vergessen. Die Asen-Brücke über den gefrorenen Fluss ist in der Mitte eingestürzt.' });
  const add = [
    { id: 'gletschertal', name: 'Gletschertal', x: 612, y: 310, actOrder: 6, day: 'Tag 36', dist: '465 km', region: 'Aquädukt der Nornen',
      dossierVisited: 'Ein Brising-Aquädukt auf Basaltpfeilern quer über ein Gletschertal. Die Rohre tragen Wärme zu Kammer neun, fünfhundert Menschen hängen daran.',
      dossierUnknown: 'Ein Tal mit einem summenden Brisingrohr darüber.' },
    { id: 'asenwacht', name: 'Alte Asen-Wacht', x: 808, y: 352, actOrder: 7, day: 'Tag 37', dist: '485 km', region: 'Grenzfeste der Asen',
      dossierVisited: 'Eine Festung aus grauem Stein mit goldenen Ringen in den Mauern, halb im Eis. In der Geisel-Halle stehen die Namen der Pfänder, in der Saft-Kammer die Wahrheit über Ragnarök.',
      dossierUnknown: 'Eine Festung der Asen, älter als der Wurzelkrieg.' },
    { id: 'moore', name: 'Fensalir-Moore', x: 800, y: 505, actOrder: 9, day: 'Tag 44', dist: '615 km', region: 'Gefrorenes Moor',
      dossierVisited: 'Grasbulten wie Köpfe unter Reif, dazwischen schwarze Wasserlöcher. Wer stehen bleibt, versinkt. Wer weitergeht, hört Namen aus dem Nebel.',
      dossierUnknown: 'Ein Moor, über dem der Nebel flach liegt.' },
    { id: 'hoehle', name: 'Basalthöhle', x: 737, y: 462, actOrder: 10, day: 'Tag 48', dist: '635 km', region: 'Zuflucht im Sturm',
      dossierVisited: 'Eine Höhle aus sechseckigen Säulen. Drei Nächte, zwei Feuer, die sich erst am Ende berühren.',
      dossierUnknown: 'Auf Hrimnirs Jagdkarten und auf Astrids alter Pässekarte: eine Höhle.' },
    { id: 'kliff', name: 'Kliff der Sturmtöchter', x: 700, y: 608, actOrder: 11, day: 'Tag 52', dist: '660 km', region: 'Küste am Eismeer',
      dossierVisited: 'Eine Siedlung aus kieloben liegenden Booten auf einem Kliff über dem Eismeer. Das alte Kliff im Westen brannte vor vierzehn Jahren. In Grünfjord sagt man, Torvald habe die Fackel gehalten.',
      dossierUnknown: 'Die Küsten-Sippen, die man in Grünfjord nur „die Verbannten“ nennt.' },
    { id: 'senke', name: 'Lager der vier Völker', x: 872, y: 522, actOrder: 12, day: 'Tag 57', dist: '680 km', region: 'Senke vor dem Schrein',
      dossierVisited: 'Vanen-Schlitten, umgedrehte Küstenboote als Windschutz, ein Jotunn am Rand wie ein dunkler Fels, eine Brisinglampe bei Runa.',
      dossierUnknown: 'Eine geschützte Senke.' },
    { id: 'wurzelschrein', name: 'Der Wurzelschrein', x: 778, y: 580, actOrder: 13, day: 'Tag 61', dist: '700 km', region: 'Heiligtum der Vanen',
      dossierVisited: 'Eine einzige, riesige Wurzel, die aus dem Eis bricht wie ein erstarrter Wal. Hier legten die Vanen einst ihren Saat-Eid ab. Hier gab Kari den Funken weiter.',
      dossierUnknown: 'Hier legten die Vanen einst ihren Saat-Eid ab. Auf Hrimnirs Karte ist der Ort eingekreist.' }
  ];
  add.forEach(n => { if (!MAP_NODES.some(m => m.id === n.id)) MAP_NODES.push(n); });
  ROUTE_SEGMENTS.push(
    { from: 'spiegelsee', to: 'gletschertal', path: 'M 520 446 Q 546 364 612 310' },
    { from: 'gletschertal', to: 'vigridr', path: 'M 612 310 Q 678 338 718 398' },
    { from: 'vigridr', to: 'asenwacht', path: 'M 718 398 Q 756 362 808 352' },
    { from: 'asenwacht', to: 'moore', path: 'M 808 352 Q 827 430 800 505' },
    { from: 'moore', to: 'hoehle', path: 'M 800 505 Q 762 493 737 462' },
    { from: 'hoehle', to: 'kliff', path: 'M 737 462 Q 740 541 700 608' },
    { from: 'kliff', to: 'senke', path: 'M 700 608 Q 773 539 872 522' },
    { from: 'senke', to: 'wurzelschrein', path: 'M 872 522 Q 834 565 778 580' }
  );
})();

// ==================== Etappen von Akt II ====================
// Tag 33 → 62, ca. 320 km (Drehbuch b2). Tage nach Drehbuch (Tolkien-2, 21.12.2026): Gletschertal 36, Asen-Wacht 37, Schwerterfeld 42, Moore 44–47, Höhle 48, Kliff 52, Senke 57, Schrein 61. Index 5–12 schließt an Akt I an (G.station = Index + 1).
// Kilometer (Spieldesigner, 22.12.2026): rund 20 km je Marschtag wie in Akt I, mit den Nächten an den Stationen im Schnitt 11–12 km am Tag.
// rast an Index 5 = Aufenthalt am Spiegel-See (Tag 30–32), verbucht beim Aufbruch in a2_titel.
if (typeof LEGS !== 'undefined') LEGS.push(
  { from: 'spiegelsee', to: 'gletschertal', days: 4, rast: 2, km: 85, scene: 'a2_nacht1' },
  { from: 'gletschertal', to: 'asenwacht', days: 1, km: 20, scene: 'a2_nacht3' },
  { from: 'asenwacht', to: 'vigridr', days: 3, km: 65, scene: 'a2_nacht2' },
  { from: 'vigridr', to: 'moore', days: 3, km: 65, scene: 'a2_nacht4' },
  { from: 'moore', to: 'hoehle', days: 1, km: 20, scene: null },
  { from: 'hoehle', to: 'kliff', days: 1, km: 25, scene: 'a2_nacht5' },
  { from: 'kliff', to: 'senke', days: 1, km: 20, scene: null },
  { from: 'senke', to: 'wurzelschrein', days: 1, km: 20, scene: null }
);

// Wege zwischen den Stationen (je zwei, wie in Akt I)
if (typeof ROUTES !== 'undefined') {
ROUTES[5] = [
  { name: 'Wächtertreppe', days: 4, text: 'Steil hinunter vom Hochland, an Verdandis letzten Wachen vorbei.', nodes: [{ t: 'kampf', id: 'a2_restwache' }, { t: '?' }] },
  { name: 'Schmelzrinne', days: 4, text: 'Länger, in einer Rinne, in der warmes Wasser aus dem Krater läuft.', nodes: [{ t: 'ereignis', id: 'a2_rinne' }, { t: 'haendler', id: 'a2_ueberlaeufer' }] }
];
ROUTES[6] = [
  { name: 'Rohrweg', days: 1, text: 'Am Aquädukt entlang. Warm, aber Hrimnirs Jäger kennen den Weg auch.', nodes: [{ t: 'kampf', id: 'a2_jaeger' }, { t: '?' }] },
  { name: 'Pfahlwald', days: 1, text: 'Am Rohr entlang zu den Pfählen vor der Asen-Wacht. Es klirrt, wenn der Wind geht.', nodes: [{ t: '?' }, { t: 'kampf', id: 'a2_nebelvorhut' }] }
];
ROUTES[7] = [
  { name: 'Schwertreihen', days: 3, text: 'Quer über das Schwerterfeld, zwischen den verrosteten Reihen hindurch.', nodes: [{ t: 'ereignis', id: 'a2_schwerter' }, { t: '?' }] },
  { name: 'Wolfsgrund', days: 4, text: 'Durch einen Talgrund voller Spuren. Ein Rudel zieht hier, größer als alle, die ihr kennt.', nodes: [{ t: '?' }, { t: 'elite', id: 'a2_rudel' }] }
];
ROUTES[8] = [
  { name: 'Bohlenweg', days: 3, text: 'Der alte Weg über Holzbohlen. Schnell, aber offen.', nodes: [{ t: 'kampf', id: 'a2_moorjaeger' }, { t: '?' }] },
  { name: 'Torfstiche', days: 3, text: 'Durch die alten Torfstiche. Langsam, aber dort sitzt jemand, der handelt.', nodes: [{ t: 'ereignis', id: 'a2_torf' }, { t: 'haendler', id: 'a2_torfhaendler' }] }
];
ROUTES[10] = [
  { name: 'Küstenpfad', days: 1, text: 'Hoch über dem Eismeer. Brising-Schlitten haben hier Spuren hinterlassen.', nodes: [{ t: '?' }, { t: 'kampf', id: 'a2_brillen' }] },
  { name: 'Walstrand', days: 1, text: 'Unten am Eis, länger. Ein Walgerippe liegt dort, sagen die Späher.', nodes: [{ t: 'ereignis', id: 'a2_wal' }, { t: 'rast', id: 'a2_bootshaus' }] }
];
}

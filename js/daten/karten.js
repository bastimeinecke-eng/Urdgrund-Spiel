// Im Kampf mit steckendem Speer steht der echte Bonus dabei
const reissJetzt = c => typeof C !== 'undefined' && C && !C.over && C.speer ? ` (jetzt +${reissBonus(c)})` : '';
// Kartenpool 2.0 – siehe Doc-Tab „Kartensystem 2.0“.
// Felder: cost (null = unspielbar), type (Angriff | Block | Fertigkeit | Kraft | Ballast), faction, rarity (basis | common | uncommon | rare | ballast | story),
// Effektwerte: dmg, hits, aoe, block, stone, stoneGain, vuln, weak, weakAll, frost, mut, ruhe, heat, hotDmg, hotMult, hotBlock, hotDraw, hotEnergy,
// debt, oath, draw, energy, heal, cut, vorschau, seidr; Schlüsselwörter: exhaust (Einmalig), ethereal (Flüchtig), retain (Bewahren), schwur, wache.
// Kräfte: type 'Kraft', power (Name im Kampf), amount. key = Schlüsselkarte (dreht das Deck). comp = Gefährtenkarte. fl = Flavortext.
// up = Werte der verbesserten Karte. text(c) bekommt die fertigen Werte.

const CARDS = {
  // ================= Startdeck =================
  speerhieb: { name: 'Eschen-Speerhieb', cost: 1, type: 'Angriff', faction: 'vanen', rarity: 'basis',
    dmg: 8, up: { dmg: 11 }, text: c => `${c.dmg} Schaden.` },
  schildwall: { name: 'Schildwall', cost: 1, type: 'Block', faction: 'vanen', rarity: 'basis',
    block: 7, up: { block: 10 }, text: c => `${c.block} Block.` },
  urdfunke: { name: 'Urd-Funke entfachen', cost: 1, type: 'Angriff', faction: 'funke', rarity: 'basis',
    dmg: 9, vuln: 1, heat: 2, hotDmg: 6, up: { dmg: 12, vuln: 2 }, text: c => `${c.dmg} Schaden, ${c.vuln} Verwundbar. Glühend: +${c.hotDmg}. Hitze +${c.heat}.` },
  waermeblase: { name: 'Wärmeblase', cost: 1, type: 'Block', faction: 'funke', rarity: 'basis',
    block: 8, heal: 3, heat: -1, up: { block: 11, heal: 4 }, text: c => `${c.block} Block, heile ${c.heal} LP. Hitze −1.` },
  torvalds_wurf: { name: 'Torvalds Wurf', cost: 1, type: 'Angriff', faction: 'vanen', rarity: 'basis', speer: true, wurf: true,
    dmg: 6, up: { dmg: 10 }, text: c => `${c.dmg} Schaden. Werfen.`, fl: 'Er hatte nur den einen. Also musste er treffen.' },
  herausreissen: { name: 'Herausreißen', cost: 1, type: 'Angriff', faction: 'vanen', rarity: 'basis', speer: true,
    dmg: 4, reiss: 8, up: { dmg: 6, reiss: 12 }, text: c => `${c.dmg} Schaden. Herausreißen: +${c.reiss}${reissJetzt(c)}, 8 Block.`, fl: 'Der zweite Schmerz ist der ehrlichere.' },

  // ================= Gefährten: je einer genau eine starke Karte (Entwickler, 23.12.2026). Kommt mit ihm ins Deck, geht mit ihm. Wächst mit der Geschichte (up). =================
  gef_astrid: { name: 'Astrid', cost: 1, type: 'Block', faction: 'vanen', rarity: 'story', gefaehrte: 'astrid', retain: true,
    block: 14, up: { block: 20 }, text: c => `${c.block} Block. Behalten.` },
  gef_bror: { name: 'Bror', cost: 2, type: 'Angriff', faction: 'jotunn', rarity: 'story', gefaehrte: 'bror',
    dmg: 14, stone: 14, stoneGain: 0, up: { dmg: 20, stone: 20 }, text: c => `${c.dmg} Schaden. ${c.stone} festen Block.` },
  gef_odr: { name: 'Odd', cost: 0, type: 'Fertigkeit', faction: 'nornen', rarity: 'story', gefaehrte: 'odr', exhaust: true,
    draw: 2, energy: 1, up: { draw: 3 }, text: c => `Ziehe ${c.draw}. +${c.energy} Energie. Einmalig.` },
  gef_runa: { name: 'Runa', cost: 1, type: 'Block', faction: 'nornen', rarity: 'story', gefaehrte: 'runa',
    block: 12, heat: -6, up: { block: 17 }, text: c => `${c.block} Block. Deine Hitze fällt auf 0.` },
  gef_freja: { name: 'Freya', cost: 1, type: 'Angriff', faction: 'kueste', rarity: 'story', gefaehrte: 'freja', aoe: true,
    dmg: 12, up: { dmg: 17 }, text: c => `${c.dmg} Schaden an alle Gegner.` },

  // ================= Vanen · Torvalds Speer (ersetzt Schwur und Schuld, Entwickler 21.12.2026) =================
  // wurf: Speer bleibt im Ziel stecken. reiss: Bonus, wenn er steckt (dazu jeZug, Standard 5, je Zug im Gegner). steck…: Wirkung nur, solange er steckt.
  bohren: { name: 'Tiefer', cost: 0, type: 'Fertigkeit', faction: 'vanen', rarity: 'uncommon', speer: true,
    special: 'bohren', n: 1, up: { n: 2 }, text: c => `Steckt der Speer: Er zählt ${c.n} ${c.n > 1 ? 'Züge' : 'Zug'} länger. Ziehe 1.`, fl: 'Nicht loslassen. Noch nicht.' },
  torvalds_griff: { name: 'Torvalds Griff', cost: 0, type: 'Fertigkeit', faction: 'vanen', rarity: 'common', speer: true,
    draw: 1, steckDraw: 1, up: { steckDraw: 2 }, text: c => `Ziehe ${c.draw}. Steckt der Speer: ziehe ${c.steckDraw} mehr.`, fl: 'Jeden Morgen schob er Karis Hand einen Finger höher.' },
  schildmutter: { name: 'Astrids Lehre', cost: 2, type: 'Block', faction: 'vanen', rarity: 'common',
    block: 18, up: { block: 24 }, text: c => `${c.block} Block.` },
  kein_zurueck: { name: 'Kein Zurück', cost: 1, type: 'Fertigkeit', faction: 'vanen', rarity: 'rare', speer: true,
    special: 'kein_zurueck', draw: 2, exhaust: true, up: { cost: 0 },
    text: c => `Speer-Karten kosten in diesem Zug 0. Ziehe ${c.draw}. Einmalig.` },
  fjordklinge: { name: 'Fjord-Klinge', cost: 1, type: 'Angriff', faction: 'vanen', rarity: 'common',
    dmg: 8, aoe: true, up: { dmg: 11 }, text: c => `${c.dmg} Schaden an alle Gegner.` },
  speerwurf: { name: 'Weiter Wurf', cost: 1, type: 'Angriff', faction: 'vanen', rarity: 'common', speer: true, wurf: true,
    dmg: 11, vuln: 1, up: { dmg: 15, vuln: 2 }, text: c => `${c.dmg} Schaden, ${c.vuln} Verwundbar. Werfen.` },
  eschenwall: { name: 'Eschenwall', cost: 1, type: 'Block', faction: 'vanen', rarity: 'common', retain: true,
    block: 10, up: { block: 14 }, text: c => `${c.block} Block. Behalten.` },
  doppelstoss: { name: 'Doppelstoß', cost: 1, type: 'Angriff', faction: 'vanen', rarity: 'common',
    dmg: 6, hits: 2, up: { dmg: 8 }, text: c => `${c.dmg} Schaden, zweimal.` },
  durchbohren: { name: 'Durch die Reihe', cost: 2, type: 'Angriff', faction: 'vanen', rarity: 'uncommon', speer: true, wurf: true, aoe: true,
    dmg: 16, up: { dmg: 22 }, text: c => `${c.dmg} Schaden an alle Gegner. Werfen.`, fl: 'Einer fing ihn. Die anderen auch.' },
  sippentreue: { name: 'Sippentreue', cost: 1, type: 'Fertigkeit', faction: 'vanen', rarity: 'common',
    mut: 1, steckMut: 1, draw: 1, exhaust: true, up: { draw: 2 }, text: c => `Zorn +${c.mut}. Ziehe ${c.draw}. Steckt der Speer: Zorn +${c.steckMut} mehr. Einmalig.`, fl: 'Wer allein friert, friert schneller.' },
  blosse_haende: { name: 'Mit bloßen Händen', cost: 1, type: 'Block', faction: 'vanen', rarity: 'uncommon', speer: true,
    block: 7, steckBlock: 13, up: { block: 10, steckBlock: 16 }, text: c => `${c.block} Block. Steckt der Speer: +${c.steckBlock} Block.`, fl: 'Der Speer war weg. Der Junge nicht.' },
  bannerruf: { name: 'Bannerruf', cost: 1, type: 'Fertigkeit', faction: 'vanen', rarity: 'uncommon',
    oath: 5, weak: 1, weakAll: true, up: { oath: 7 }, text: c => `Deine Angriffe in diesem Zug: +${c.oath} Schaden. Alle Gegner ${c.weak} Schwäche.` },
  nachsetzen: { name: 'Nachsetzen', cost: 1, type: 'Angriff', faction: 'vanen', rarity: 'uncommon', speer: true,
    dmg: 9, steckDraw: 1, up: { dmg: 12 }, text: c => `${c.dmg} Schaden. Steckt der Speer: ziehe 1.`, fl: 'Wer blutet, sieht nur den Speer. Nicht das Messer.' },
  gluehender_speer: { name: 'Glühender Speer', cost: 1, type: 'Angriff', faction: 'vanen', rarity: 'uncommon', speer: true, wurf: true,
    dmg: 8, heat: 1, hotDmg: 9, up: { dmg: 11, hotDmg: 11 }, text: c => `${c.dmg} Schaden. Glühend: +${c.hotDmg}. Werfen. Hitze +${c.heat}.`, fl: 'Das Eisen merkte sich seine Hand.' },
  speerbruder: { name: 'Speerbruder', cost: 1, type: 'Kraft', faction: 'vanen', rarity: 'uncommon', power: 'speerbruder', amount: 2,
    up: { brBlock: 6 }, text: c => `Immer wenn du den Speer herausreißt: Zorn +2${c.brBlock ? ` und ${c.brBlock} Block` : ''}.`, fl: 'Nils trägt den Schaft. Kari die Spitze.' },
  torvalds_schule: { name: 'Zehn Jahre Übung', cost: 2, type: 'Kraft', faction: 'vanen', rarity: 'rare', key: true, power: 'torvalds_schule', amount: 1, mut: 1,
    up: { cost: 1 }, text: c => `Die erste Speer-Karte in jedem Zug, die Energie kostet, kostet 1 weniger. Zorn +${c.mut}.`, fl: 'Der Griff stimmte längst. Torvald richtete ihn trotzdem.' },
  offene_wunde: { name: 'Offene Wunde', cost: 1, type: 'Kraft', faction: 'vanen', rarity: 'rare', key: true, power: 'offene_wunde', amount: 8,
    up: { amount: 11 }, text: c => `Zu Beginn jedes Zuges, in dem der Speer steckt: ${c.amount} Schaden an den Gegner.`, fl: 'Man muss nichts mehr tun. Nur warten.' },
  letzter_stoss: { name: 'Bis ans Heft', cost: 1, type: 'Angriff', faction: 'vanen', rarity: 'rare', key: true, speer: true,
    dmg: 10, reiss: 14, jeZug: 9, up: { dmg: 14, jeZug: 12 }, text: c => `${c.dmg} Schaden. Herausreißen: +${c.reiss} und +${c.jeZug} je Zug${reissJetzt(c)}.`, fl: 'Torvald legte den Speer hin. Kari nicht.' },

  // ================= Urd-Funke · Hitze =================
  glutatem: { name: 'Glutatem', cost: 1, type: 'Angriff', faction: 'funke', rarity: 'common',
    dmg: 8, aoe: true, heat: 2, hotMult: 2, up: { dmg: 11 }, text: c => `${c.dmg} Schaden an alle Gegner. Glühend: doppelt. Hitze +${c.heat}.` },
  entfesseln: { name: 'Funke entfesseln', cost: 2, type: 'Angriff', faction: 'funke', rarity: 'uncommon',
    special: 'entfesseln', mult: 12, up: { mult: 16 }, text: c => `Verbraucht alle Hitze: ${c.mult} Schaden je Hitze.` },
  herzofen: { name: 'Herzofen', cost: 1, type: 'Block', faction: 'funke', rarity: 'common',
    special: 'herzofen', mult: 4, up: { mult: 5 }, text: c => `Block = ${c.mult} × Hitze.` },
  daempfen: { name: 'Funke dämpfen', cost: 0, type: 'Block', faction: 'funke', rarity: 'common',
    heat: -2, block: 4, up: { block: 6 }, text: c => `Hitze −2, ${c.block} Block.` },
  funkenregen: { name: 'Funkenregen', cost: 1, type: 'Angriff', faction: 'funke', rarity: 'uncommon',
    special: 'regen', hit: 4, heat: 1, up: { hit: 5 }, text: c => `${c.hit} Schaden, dreimal. Glühend: viermal. Hitze +${c.heat}.` },
  glutstoss: { name: 'Glutstoß', cost: 1, type: 'Angriff', faction: 'funke', rarity: 'common',
    dmg: 8, heat: 1, hotDmg: 12, hotDraw: 1, up: { dmg: 11 }, text: c => `${c.dmg} Schaden. Glühend: +${c.hotDmg}, ziehe ${c.hotDraw}. Hitze +${c.heat}.` },
  aschewind: { name: 'Aschewind', cost: 1, type: 'Angriff', faction: 'funke', rarity: 'common',
    dmg: 7, aoe: true, weak: 1, heat: 1, up: { dmg: 9 }, text: c => `${c.dmg} Schaden an alle Gegner, ${c.weak} Schwäche. Hitze +${c.heat}.` },
  funkenschild: { name: 'Funkenschild', cost: 1, type: 'Block', faction: 'funke', rarity: 'common',
    block: 7, heat: 1, hotBlock: 13, up: { block: 10, hotBlock: 15 }, text: c => `${c.block} Block. Glühend: +${c.hotBlock} Block. Hitze +${c.heat}.` },
  kohlenatem: { name: 'Kohlenatem', cost: 0, type: 'Fertigkeit', faction: 'funke', rarity: 'common',
    heat: 2, draw: 1, up: { draw: 2 }, text: c => `Hitze +${c.heat}. Ziehe ${c.draw}.`, fl: 'Der Händler schwor, es sei nur Torf.' },
  funkenmesser: { name: 'Funkenmesser', cost: 0, type: 'Angriff', faction: 'funke', rarity: 'common',
    dmg: 5, heat: 1, up: { dmg: 7 }, text: c => `${c.dmg} Schaden. Hitze +${c.heat}.` },
  funkenflug: { name: 'Funkenflug', cost: 1, type: 'Angriff', faction: 'funke', rarity: 'common',
    dmg: 6, hits: 2, heat: 1, up: { dmg: 8 }, text: c => `${c.dmg} Schaden, zweimal. Hitze +${c.heat}.` },
  abkuehlen: { name: 'Glut in Eis', cost: 1, type: 'Block', faction: 'funke', rarity: 'uncommon',
    special: 'abkuehlen', mult: 9, up: { mult: 11 }, text: c => `Senke Hitze auf 0. Block = ${c.mult} × gesenkte Hitze.` },
  schmiedeglut: { name: 'Schmiedeglut', cost: 2, type: 'Angriff', faction: 'funke', rarity: 'uncommon',
    dmg: 12, vuln: 2, heat: 2, hotDmg: 12, up: { dmg: 16, hotDmg: 15 }, text: c => `${c.dmg} Schaden, ${c.vuln} Verwundbar. Glühend: +${c.hotDmg}. Hitze +${c.heat}.` },
  hitzeflimmern: { name: 'Hitzeflimmern', cost: 1, type: 'Fertigkeit', faction: 'funke', rarity: 'uncommon', exhaust: true,
    energy: 1, hotEnergy: 1, heat: 1, up: { cost: 0 }, text: c => `+${c.energy} Energie. Glühend: +${c.hotEnergy} mehr. Hitze +${c.heat}. Einmalig.` },
  kesselatem: { name: 'Kesselatem', cost: 2, type: 'Block', faction: 'funke', rarity: 'uncommon',
    block: 18, heat: -3, up: { block: 24 }, text: c => `${c.block} Block. Hitze −3.` },
  saatfeuer: { name: 'Saatfeuer', cost: 1, type: 'Kraft', faction: 'funke', rarity: 'uncommon', power: 'saatfeuer', amount: 1,
    up: { cost: 0 }, text: () => `Immer wenn deine Hitze sinkt: 6 Block.`, fl: 'Jon sagt, Glut, die man zähmt, wärmt am längsten.' },
  glutkern: { name: 'Glutkern', cost: 1, type: 'Kraft', faction: 'funke', rarity: 'rare', key: true, power: 'glutkern', amount: 1, heat: 1,
    up: { kernDraw: 1 }, text: c => `Hitze +1. Zu Beginn jedes Zuges: Hitze +1. Glühend: Zorn +1${c.kernDraw ? `, ziehe ${c.kernDraw}` : ''}.`, fl: 'Seine Mutter trug ihn einundzwanzig Jahre. Er wurde nie kalt.' },
  brennendes_herz: { name: 'Brennendes Herz', cost: 1, type: 'Kraft', faction: 'funke', rarity: 'rare', key: true, power: 'brennendes_herz', amount: 1, heat: 2,
    up: { cost: 0 }, text: c => `Hitze +${c.heat}. Überhitzung kostet dich nichts: 15 Schaden an alle, Hitze fällt auf 2.`, fl: 'Was dich verbrennt, kann auch andere verbrennen.' },
  weltenbrand: { name: 'Weltenbrand', cost: 2, type: 'Angriff', faction: 'funke', rarity: 'rare', key: true, aoe: true,
    special: 'weltenbrand', dmg: 12, heatMult: 4, up: { dmg: 16 }, text: c => `${c.dmg} + ${c.heatMult} × Hitze Schaden an alle Gegner. Danach Hitze 0.`, fl: 'Drei Nächte brannte die Krone. Das hier ist ein Funke davon.' },

  // ================= Jotunn · Stein und Wache =================
  basaltwache: { name: 'Basalt-Wache', cost: 1, type: 'Block', faction: 'jotunn', rarity: 'common', wache: true,
    stone: 8, up: { stone: 11 }, text: c => `${c.stone} festen Block. Starre +1.` },
  steinhaut: { name: 'Steinhaut', cost: 2, type: 'Block', faction: 'jotunn', rarity: 'uncommon', wache: true, stoneGain: 2,
    stone: 18, up: { stone: 24 }, text: c => `${c.stone} festen Block. Starre +${c.stoneGain}.` },
  basaltbeben: { name: 'Basalt-Beben', cost: 2, type: 'Angriff', faction: 'jotunn', rarity: 'uncommon',
    special: 'beben', up: { cost: 1 }, text: () => `Schaden = dein Block + fester Block. Danach halbiert sich dein fester Block.` },
  geduld: { name: 'Geduld des Berges', cost: 1, type: 'Block', faction: 'jotunn', rarity: 'common', wache: true,
    special: 'geduld', stone: 11, block: 6, up: { stone: 14 },
    text: c => `Als erste Karte im Zug: ${c.stone} festen Block, Starre +1. Sonst ${c.block} Block.` },
  ahnengeduld: { name: 'Geduld der Ahnen', cost: 2, type: 'Kraft', faction: 'jotunn', rarity: 'rare', power: 'ahnen', amount: 5,
    up: { amount: 7 }, text: c => `Sofort und zu Beginn jedes Zuges: ${c.amount} festen Block.` },
  felswurf: { name: 'Felswurf', cost: 1, type: 'Angriff', faction: 'jotunn', rarity: 'common',
    dmg: 6, stone: 4, felsDmg: 9, stoneGain: 0, up: { dmg: 9 }, text: c => `${c.dmg} Schaden, 4 festen Block. Ab 10 festem Block: +${c.felsDmg} Schaden.` },
  steinfaust: { name: 'Steinfaust', cost: 1, type: 'Angriff', faction: 'jotunn', rarity: 'uncommon',
    special: 'steinfaust', dmg: 8, mult: 0.5, up: { dmg: 12 }, text: c => `${c.dmg} Schaden + die Hälfte deines festen Blocks.` },
  kieselhagel: { name: 'Kieselhagel', cost: 1, type: 'Angriff', faction: 'jotunn', rarity: 'common',
    dmg: 3, hits: 3, up: { dmg: 4 }, text: c => `${c.dmg} Schaden, dreimal.`, fl: 'Bror nennt es Spielen.' },
  bergruhe: { name: 'Ruhe des Berges', cost: 1, type: 'Block', faction: 'jotunn', rarity: 'common', wache: true,
    ruhe: 1, stone: 4, up: { ruhe: 2 }, text: c => `Abwehr +${c.ruhe}. ${c.stone} festen Block. Starre +1.` },
  steinruf: { name: 'Steinruf', cost: 0, type: 'Fertigkeit', faction: 'jotunn', rarity: 'common', wache: true,
    special: 'steinruf', n: 2, up: { n: 3 }, text: c => `Starre +1. Hast du danach Starre 2 oder mehr: ziehe ${c.n}.` },
  steinbruch: { name: 'Steinbruch', cost: 0, type: 'Fertigkeit', faction: 'jotunn', rarity: 'uncommon',
    special: 'steinbruch', up: { retain: true }, text: c => `Setze Starre auf 0. Ziehe 1 je Starre. Ab 2 Starre: +1 Energie.${c.retain ? ' Behalten.' : ''}` },
  wachstein: { name: 'Wachstein', cost: 1, type: 'Block', faction: 'jotunn', rarity: 'common',
    block: 5, stone: 3, felsStone: 6, stoneGain: 0, up: { block: 8 }, text: c => `${c.block} Block, ${c.stone} festen Block. Ab 10 festem Block: +${c.felsStone} festen Block.` },
  riesenschritt: { name: 'Riesenschritt', cost: 2, type: 'Angriff', faction: 'jotunn', rarity: 'uncommon',
    dmg: 19, weak: 2, up: { dmg: 24 }, text: c => `${c.dmg} Schaden, ${c.weak} Schwäche.` },
  frostbasalt: { name: 'Frostbasalt', cost: 1, type: 'Angriff', faction: 'jotunn', rarity: 'common',
    dmg: 7, frost: 4, up: { frost: 6 }, text: c => `${c.dmg} Schaden, ${c.frost} Frost.` },
  grabstein: { name: 'Grabstein', cost: 1, type: 'Block', faction: 'jotunn', rarity: 'uncommon', wache: true, retain: true,
    stone: 10, up: { stone: 14 }, text: c => `${c.stone} festen Block. Starre +1. Behalten.`, fl: 'Die Jotunn setzen keine Grabsteine. Sie werden welche.' },
  eiserne_ruhe: { name: 'Eiserne Ruhe', cost: 2, type: 'Kraft', faction: 'jotunn', rarity: 'uncommon', power: 'eiserne_ruhe', amount: 1,
    up: { cost: 1 }, text: () => `Dein Block verfällt zu Beginn des Zuges nur zur Hälfte.` },
  lawine: { name: 'Lawine', cost: 1, type: 'Kraft', faction: 'jotunn', rarity: 'rare', key: true, power: 'lawine', amount: 1, stone: 6, stoneGain: 0,
    up: { lawineZiel: 1 }, text: c => `Jetzt ${c.stone} festen Block. Immer wenn du festen Block erhältst: 5 Schaden an ${c.lawineZiel ? 'den schwächsten' : 'zufälligen'} Gegner.`, fl: 'Astrid rief sie einmal. Einmal reichte.' },
  berg_ohne_zeit: { name: 'Berg ohne Zeit', cost: 1, type: 'Kraft', faction: 'jotunn', rarity: 'rare', key: true, power: 'berg_ohne_zeit', amount: 1, ruhe: 1, stone: 8, stoneGain: 0,
    up: { cost: 0 }, text: c => `${c.stone} festen Block, Abwehr +${c.ruhe}. Versteinert darfst du angreifen: 15 festen Block, Zorn +2.`, fl: 'Die Knienden warten nicht. Sie sind.' },
  ymirs_knochen: { name: 'Ymirs Knochen', cost: 1, type: 'Fertigkeit', faction: 'jotunn', rarity: 'rare', key: true, exhaust: true,
    special: 'ymir', base: 8, up: { base: 12 }, text: c => `${c.base} festen Block, dann verdopple deinen festen Block (höchstens +15). Einmalig.`, fl: 'Aus seinen Knochen machten sie die Berge. Die Berge erinnern sich.' },

  // ================= Brückenkarten =================
  steinspitze: { name: 'Steinspitze', cost: 1, type: 'Block', faction: 'jotunn', rarity: 'common', speer: true, wache: true,
    stone: 6, steckStone: 5, up: { stone: 8, steckStone: 7 }, text: c => `${c.stone} festen Block. Starre +1. Steckt der Speer: +${c.steckStone} festen Block.` },
  glutbasalt: { name: 'Glühender Basalt', cost: 1, type: 'Block', faction: 'jotunn', rarity: 'common', wache: true,
    special: 'glutbasalt', base: 5, mult: 3, heat: -1, up: { base: 8 }, text: c => `Fester Block = ${c.base} + ${c.mult} × Hitze. Starre +1. Hitze −1.` },
  glutriss: { name: 'Glutriss', cost: 1, type: 'Angriff', faction: 'vanen', rarity: 'uncommon', speer: true,
    dmg: 6, reiss: 10, heat: 1, hotDmg: 9, up: { dmg: 9 }, text: c => `${c.dmg} Schaden. Herausreißen: +${c.reiss}${reissJetzt(c)}, 8 Block. Glühend: +${c.hotDmg}. Hitze +${c.heat}.` },
  glutschwur: { name: 'Glutzorn', cost: 1, type: 'Fertigkeit', faction: 'funke', rarity: 'common',
    oath: 4, heat: 2, up: { oath: 6 }, text: c => `Deine Angriffe in diesem Zug: +${c.oath} Schaden. Hitze +${c.heat}.` },
  lavafaust: { name: 'Lavafaust', cost: 1, type: 'Angriff', faction: 'jotunn', rarity: 'uncommon',
    special: 'lavafaust', dmg: 6, mult: 3, heat: -1, up: { mult: 4 }, text: c => `${c.dmg} Schaden + ${c.mult} × Hitze. Hitze −1.` },

  // ================= Nornen · Weben =================
  uhrwerk: { name: 'Uhrwerk-Takt', cost: 0, type: 'Fertigkeit', faction: 'nornen', rarity: 'common',
    energy: 1, draw: 1, exhaust: true, up: { draw: 2 }, text: c => `+${c.energy} Energie, ziehe ${c.draw}. Einmalig.` },
  eulenblick: { name: 'Eulen-Blick', cost: 0, type: 'Fertigkeit', faction: 'nornen', rarity: 'common',
    vorschau: 3, draw: 1, up: { vorschau: 5 }, text: c => `Vorschau ${c.vorschau}. Ziehe ${c.draw}.` },
  fadenschnitt: { name: 'Faden-Schnitt', cost: 1, type: 'Fertigkeit', faction: 'nornen', rarity: 'uncommon',
    cut: true, exhaust: true, selbstMalus: 2, up: { selbstMalus: 1 }, text: c => `Der Gegner setzt einmal aus (ein Boss nur einmal im Kampf, danach halber Schaden). Du ziehst im nächsten Zug ${c.selbstMalus} weniger. Einmalig.` },
  zahnrad: { name: 'Zahnrad-Riegel', cost: 1, type: 'Block', faction: 'nornen', rarity: 'common',
    special: 'riegel', block: 7, up: { block: 10 }, text: c => `${c.block} Block. Will ein Gegner angreifen: ziehe 1.` },
  eidesfaden: { name: 'Faden am Speer', cost: 0, type: 'Fertigkeit', faction: 'nornen', rarity: 'common',
    vorschau: 2, special: 'eidesfaden', up: { vorschau: 3 }, text: c => `Vorschau ${c.vorschau}. Steckt der Speer: ziehe 1.` },
  webtakt: { name: 'Webstuhl-Takt', cost: 1, type: 'Fertigkeit', faction: 'nornen', rarity: 'uncommon',
    special: 'webtakt', draw: 1, up: { cost: 0 }, text: c => `Dein nächster Angriff in diesem Zug trifft alle Gegner. Ziehe ${c.draw}.` },
  // [Story] Autoren prüfen: Name und Flavor sind Platzhalter des Spieldesigners (Design-8).
  schicksalsfaden: { name: 'Der Schicksalsfaden', cost: 1, type: 'Kraft', faction: 'nornen', rarity: 'rare', key: true, power: 'schicksalsfaden', amount: 4,
    up: { amount: 6 }, text: c => `Immer wenn du mit Vorschau eine Karte ablegst: ${c.amount} Schaden an das Ziel.`,
    fl: 'Ein verworfener Faden reißt nie ganz lautlos.' },
  // [Story] Autoren prüfen: Name und Flavor sind Platzhalter des Spieldesigners (Design-8).
  scherenschnitt: { name: 'Scherenschnitt', cost: 2, type: 'Angriff', faction: 'nornen', rarity: 'uncommon',
    dmg: 14, special: 'schnitt_bonus', bonus: 10, up: { dmg: 18 }, text: c => `${c.dmg} Schaden. Setzt der Gegner aus: +${c.bonus}.`,
    fl: 'Wer stillsteht, dem weicht die Schere nicht aus.' },

  // ================= Loki · Seidr =================
  schlupfloch: { name: 'Seidr-Schlupfloch', cost: 0, type: 'Angriff', faction: 'loki', rarity: 'uncommon',
    dmg: 12, block: 6, seidr: 1, up: { dmg: 16 }, text: c => `${c.dmg} Schaden, ${c.block} Block. Mische 1 Fluch in deinen Stapel.` },
  wechselbalg: { name: 'Wechselbalg', cost: 0, type: 'Fertigkeit', faction: 'loki', rarity: 'uncommon',
    special: 'wechselbalg', seidr: 1, up: { extra: 3 }, extra: 2,
    text: c => `Lege deine Hand ab, ziehe ${c.extra} mehr als abgelegt. Mische 1 Fluch in deinen Stapel.` },
  // Designrunde 22.12.2026: kaltes Gift der erstarrten Schlange (Edda: Eitr), nutzt die Frost-Mechanik. Erst ab der Küstenetappe in Akt II.
  schlangengift: { name: 'Schlangengift', cost: 1, type: 'Angriff', faction: 'loki', rarity: 'uncommon', abStation: 10,
    dmg: 3, frost: 7, selfFrost: 2, up: { giftDoppel: true },
    text: c => `${c.dmg} Schaden${c.giftDoppel ? ', verdopple Frost' : ''}, ${c.frost} Frost. Du erhältst ${c.selfFrost} Frost, außer Glühend.`,
    fl: 'Neun Schritte hätte Thor gehabt. Du hast weniger.' },
  wuerfel: { name: 'Lokis Würfel', cost: 0, type: 'Fertigkeit', faction: 'loki', rarity: 'uncommon',
    special: 'wuerfel', seidr: 1, up: { seidr: 0 }, text: c => `Wurf: gerade +2 Energie, ungerade ziehe 3.${c.seidr ? ' Mische 1 Fluch in deinen Stapel.' : ''}` },

  // ================= Zwerge (nach Zwergenhall) =================
  ambossschlag: { name: 'Ambossschlag', cost: 2, type: 'Angriff', faction: 'zwerge', rarity: 'uncommon',
    dmg: 18, block: 8, up: { dmg: 24 }, text: c => `${c.dmg} Schaden, ${c.block} Block.` },
  schleusenbruch: { name: 'Schleusenbruch', cost: 1, type: 'Angriff', faction: 'zwerge', rarity: 'common',
    dmg: 8, aoe: true, heat: -2, up: { dmg: 11 }, text: c => `${c.dmg} Schaden an alle Gegner. Hitze −2.` },
  esseglut: { name: 'Esseglut', cost: 0, type: 'Fertigkeit', faction: 'zwerge', rarity: 'rare',
    heat: 2, energy: 1, draw: 1, exhaust: true, up: { draw: 2 }, text: c => `Hitze +2, +1 Energie, ziehe ${c.draw}. Einmalig.` },

  // ================= Gefährtenkarten (nur, wenn der Gefährte dabei ist) =================
  astrid_schildstoss: { name: 'Astrids Schildstoß', cost: 1, type: 'Angriff', faction: 'vanen', rarity: 'common', comp: 'astrid',
    special: 'schildstoss', block: 5, up: { block: 8 }, text: c => `${c.block} Block. Dann Schaden = dein Block (ohne festen Block).`, fl: '„Ein Schild ist nur ein Brett, bis man zuschlägt.“' },
  astrid_wacht: { name: 'Astrids Wacht', cost: 1, type: 'Block', faction: 'vanen', rarity: 'uncommon', comp: 'astrid',
    block: 11, steckBlock: 7, up: { block: 15 }, text: c => `${c.block} Block. Steckt der Speer: +${c.steckBlock} Block.` },
  astrid_mauer: { name: 'Die Nordmauer', cost: 1, type: 'Kraft', faction: 'vanen', rarity: 'rare', comp: 'astrid', power: 'schildmauer', amount: 1,
    up: { cost: 0 }, text: () => `Am Ende jedes Zuges, wenn der Speer nicht steckt: 6 Block.`, fl: 'Vierzig Winter hielt sie die Mauer. Gegen Fremde.' },
  bror_felswurf: { name: 'Brors Felswurf', cost: 2, type: 'Angriff', faction: 'jotunn', rarity: 'uncommon', comp: 'bror',
    dmg: 18, stone: 3, up: { dmg: 24 }, text: c => `${c.dmg} Schaden. ${c.stone} festen Block, Starre +1.`, fl: '„Ich habe nur ein bisschen geworfen.“' },
  bror_schulter: { name: 'Brors Schulter', cost: 1, type: 'Block', faction: 'jotunn', rarity: 'common', comp: 'bror', wache: true,
    stone: 7, weak: 1, weakAll: true, up: { stone: 10 }, text: c => `${c.stone} festen Block, Starre +1. Alle Gegner ${c.weak} Schwäche.` },
  bror_brotkanten: { name: 'Brors Brotkanten', cost: 0, type: 'Fertigkeit', faction: 'jotunn', rarity: 'common', comp: 'bror',
    draw: 1, heal: 2, up: { draw: 2 }, text: c => `Ziehe ${c.draw}. Heile ${c.heal} LP.`, fl: 'Er isst jeden Tag. Er schämt sich dafür.' },
  odr_zahnwerk: { name: 'Odds Zahnwerk', cost: 0, type: 'Fertigkeit', faction: 'nornen', rarity: 'common', comp: 'odr', ethereal: true,
    energy: 1, up: { draw: 1 }, text: c => `+${c.energy} Energie.${c.draw ? ` Ziehe ${c.draw}.` : ''} Verfällt.` },
  odr_eulensturz: { name: 'Eulensturz', cost: 1, type: 'Angriff', faction: 'nornen', rarity: 'uncommon', comp: 'odr',
    dmg: 5, hits: 2, vorschau: 2, up: { dmg: 7 }, text: c => `${c.dmg} Schaden, zweimal. Vorschau ${c.vorschau}.` },
  odr_feinmechanik: { name: 'Feinmechanik', cost: 1, type: 'Kraft', faction: 'nornen', rarity: 'rare', comp: 'odr', power: 'feinmechanik', amount: 1,
    up: { cost: 0 }, text: () => `Immer wenn du eine Einmalig-Karte spielst: ziehe 1.`, fl: 'Vierzig Jahre lang hat die Eule nicht gelogen.' },

  // ================= Story- und Vermächtniskarten (nie als Belohnung) =================
  grauhuf: { name: 'Das Pferd', cost: 0, type: 'Fertigkeit', faction: 'reise', rarity: 'story', retain: true,
    draw: 2, block: 4, up: { draw: 3 }, text: c => `Ziehe ${c.draw}. ${c.block} Block. Behalten.`, fl: 'Seine Fahrerin fiel an der Kluft. Es hat keiner gesagt, dass es anhalten soll.' },
  saatlied: { name: 'Das Saat-Lied', cost: 1, type: 'Kraft', faction: 'reise', rarity: 'story', power: 'saatlied', amount: 1,
    up: { cost: 0 }, text: () => `Zu Beginn jedes Zuges: heile 1 LP.`, fl: 'Gesungen bei der Totenwache für Torvald.' },
  verm_astrid: { name: 'Astrids Schild', cost: 0, type: 'Block', faction: 'reise', rarity: 'story', retain: true,
    block: 10, up: { block: 14 }, text: c => `${c.block} Block. Behalten.`, fl: 'Ein Schild ohne Buckel. Er hielt trotzdem.' },
  verm_bror: { name: 'Brors Fußstapfen', cost: 0, type: 'Angriff', faction: 'reise', rarity: 'story',
    special: 'beben', exhaust: true, up: { retain: true }, text: c => `Schaden = Block + fester Block. Einmalig.${c.retain ? ' Behalten.' : ''}` },
  verm_odr: { name: 'Odds letzte Feder', cost: 0, type: 'Fertigkeit', faction: 'reise', rarity: 'story', exhaust: true,
    energy: 2, up: { draw: 2 }, text: c => `+${c.energy} Energie.${c.draw ? ` Ziehe ${c.draw}.` : ''} Einmalig.` },
  verm_andvari: { name: 'Andvaris Chronik', cost: 0, type: 'Fertigkeit', faction: 'reise', rarity: 'story', exhaust: true,
    draw: 3, up: { draw: 4 }, text: c => `Ziehe ${c.draw}. Einmalig.`, fl: 'Die erste Seite ist seine Warnung.' },
  // Akt III · Karis Echo (b3 „Ylvas Spielweise“): einmal pro Kampf „Kari fragen“. Liegt nie im Deck, das Relikt „Karis Echo“ legt sie auf die Hand.
  // Wirkung im Relikt (js/daten/relikte.js, play-Hook), damit kampf-logik.js unberührt bleibt. [Story] Flavor: Satz des Echos am Ende von Akt II.
  kari_fragen: { name: 'Kari fragen', cost: 0, type: 'Fertigkeit', faction: 'reise', rarity: 'story', special: 'kari_fragen', exhaust: true, retain: true, echoN: 1, up: { echoN: 2 },
    text: c => `Lege ${c.echoN} zufällige Karte${c.echoN > 1 ? 'n' : ''} aus Karis Deck auf die Hand. Einmalig. Behalten.`, fl: 'Hüte es besser als ich.' },

  // ================= Ballast und Flüche =================
  hunger: { name: 'Hunger', cost: null, type: 'Ballast', faction: 'reise', rarity: 'ballast', unplayable: true,
    text: () => `Nicht spielbar.` },
  frostfinger: { name: 'Frostfinger', cost: null, type: 'Ballast', faction: 'reise', rarity: 'ballast', unplayable: true,
    endInHand: 2, text: () => `Nicht spielbar. Am Zugende auf der Hand: 2 Schaden.` },
  zweifel: { name: 'Zweifel', cost: 1, type: 'Ballast', faction: 'reise', rarity: 'ballast', exhaust: true,
    text: () => `Bewirkt nichts. Einmalig.` },
  seidr_schuld: { name: 'Lokis Fluch', cost: null, type: 'Ballast', faction: 'reise', rarity: 'ballast', unplayable: true,
    text: () => `Nicht spielbar. Verschwindet erst am Kampfende.` },
  hintere_wagen: { name: 'Die hinteren Schlitten', cost: null, type: 'Ballast', faction: 'reise', rarity: 'ballast', unplayable: true,
    endInHand: 3, text: () => `Nicht spielbar. Am Zugende auf der Hand: 3 Schaden.`, fl: 'Man hört sie noch, wenn der Wind dreht.' }
};

// Eigene Chronik-Zeilen für Story-Karten (Kartensystem 3.0, 8.1). Schlüssel aus CARDS[id].chr, Wert: Text oder g => Text.
// Leer, bis die Autoren schreiben. Ohne Eintrag schreibt das Spiel die sachliche Zeile („Neue Karte: …“).
// [Story] Autoren prüfen
const CHRONIK_TEXTE = {};

const START_DECK = ['speerhieb', 'speerhieb', 'speerhieb', 'schildwall', 'schildwall', 'schildwall',
  'urdfunke', 'waermeblase', 'torvalds_wurf', 'herausreissen'];

// Sichtbarer Name des Kartentyps (Entwickler 22.12.2026: „Kraft“ heißt im Spiel „Saga“, intern bleibt 'Kraft')
const typName = t => t === 'Kraft' ? 'Saga' : t;
const FACTION_LABEL = { vanen: 'Vanen', funke: 'Urd-Funke', jotunn: 'Jotunn', nornen: 'Nornen', loki: 'Loki', zwerge: 'Zwerge', reise: 'Reise', niflheim: 'Niflheim' };

// Schlüsselwörter mit Erklärung (Tooltip auf der Karte)
const KEYWORDS = {
  Wunde: 'Wunde: Jedes Mal, wenn du im Kampf LP verlierst, durch Gegner oder eigene Karten.',
  Ballast: 'Ballast: Schlechte Karten wie Hunger oder Zweifel, die dein Deck verstopfen.',
  Einmalig: 'Einmalig: Nach dem Ausspielen ist die Karte für den Rest des Kampfes weg.',
  Verfällt: 'Verfällt: Ist die Karte am Zugende noch auf der Hand, ist sie für den Rest des Kampfes weg.',
  Behalten: 'Behalten: Die Karte bleibt am Zugende auf der Hand.',
  Werfen: 'Werfen: Der Speer bleibt im Gegner stecken. Deine Angriffe auf ihn machen +5 Schaden. Deine Block-Karten geben 5 weniger Block.',
  Herausreißen: 'Herausreißen: Zieht den Speer heraus, gibt den Bonus und 8 Block. +5 Schaden je Zug, den er steckte.',
  Hitze: 'Hitze: Ab 4 bist du glühend. Endet dein Zug bei 5 oder mehr, überhitzt du: −5 LP (im selben Kampf jedes Mal 3 mehr) und −2 Max-LP bis zur Rast. Ylva: ab 3 glühend, −7 LP und im nächsten Zug 1 Energie weniger.',
  Glühend: 'Glühend: Du bist glühend, solange deine Hitze 4 oder mehr ist (mit Surts letzter Glut ab 3).',
  'Fester Block': 'Fester Block: Bleibt nach deinem Zug liegen, statt zu verfallen. Was über 30 liegt, bröckelt jede Runde zur Hälfte.',
  Starre: 'Starre: Viele Steinkarten machen dich starrer. Bei Starre 4 bist du im nächsten Zug versteinert: keine Angriffe, dafür 6 festen Block.',
  Verwundbar: 'Verwundbar: Nimmt 25 % mehr Schaden aus Angriffen. Sinkt jede Runde um 1.',
  Schwäche: 'Schwäche: Macht 25 % weniger Schaden mit Angriffen. Sinkt jede Runde um 1.',
  Frost: 'Frost: Am Ende des Zuges so viel Schaden, danach sinkt Frost um 1.',
  Zorn: 'Zorn: Jeder Angriff macht so viel mehr Schaden. Hält den ganzen Kampf.',
  Abwehr: 'Abwehr: Jede Karte, die Block gibt, gibt so viel mehr. Hält den ganzen Kampf.',
  Verheddert: 'Verheddert: Du ziehst im nächsten Zug weniger Karten.',
  Vorschau: 'Vorschau: Sieh dir die obersten Karten des Stapels an und lege beliebige davon ab.',
  Fluch: 'Fluch: Unspielbare Karte. Sie bleibt bis zum Kampfende in deinem Stapel.',
  Saga: 'Saga: Einmal gespielt, wirkt sie den ganzen Kampf. Mehrere gleiche Sagas verstärken sich.'
};
// Begriffe auf einer Karte. Ein kurzer Begriff, der nur als Teil eines längeren vorkommt
// („Schuld“ in „Seidr-Schuld“, „Faden“ in „Faden-Schnitt“), bekommt keinen eigenen Tooltip.
function cardKeywords(c) {
  const t = c.text(c).replace(/feste[rmn] Blocks?/g, 'Fester Block') + ' ' + (c.type === 'Kraft' ? 'Saga' : '');
  const treffer = Object.keys(KEYWORDS).filter(k => t.includes(k));
  return treffer.filter(k => {
    const laenger = treffer.filter(x => x !== k && x.includes(k));
    if (!laenger.length) return true;
    let rest = t; laenger.forEach(x => { rest = rest.split(x).join(' '); });
    return rest.includes(k);
  });
}

// Karte mit (optional verbesserten) Werten
function cardDef(inst) {
  const base = typeof einfach === 'function' && typeof kleineKarte === 'function' && einfach() ? kleineKarte(inst.id) : CARDS[inst.id];
  const c = inst.up && base.up ? Object.assign({}, base, base.up) : Object.assign({}, base);
  if (c.heat > 0 && inst.id === 'urdfunke' && typeof kann === 'function' && !kann('hitze')) HITZE_FELDER.forEach(f => delete c[f]);   // Der Funke wird erst heiß, wenn Jon es zeigt
  c.id = inst.id; c.isUp = !!inst.up; c.rune = !!inst.rune;
  if (inst.frei) c.frei = true;
  if (typeof G !== 'undefined' && G && G.klasse === 'bror' && typeof brorKarte === 'function') brorKarte(c);
  if (inst.mensch) {   // Hungertote: Der Name steht auf der Karte
    c.name = c.kurz = `Hunger · ${inst.mensch}`;
    const t = typeof HUNGERTOTE !== 'undefined' && HUNGERTOTE.find(x => x[0] === inst.mensch); if (t) c.fl = t[1];
  }
  return c;
}

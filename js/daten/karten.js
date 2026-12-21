// Kartenpool 2.0 – siehe Doc-Tab „Kartensystem 2.0“.
// Felder: cost (null = unspielbar), type (Angriff | Block | Fertigkeit | Kraft | Ballast), faction, rarity (basis | common | uncommon | rare | ballast | story),
// Effektwerte: dmg, hits, aoe, block, stone, stoneGain, vuln, weak, weakAll, frost, mut, ruhe, heat, hotDmg, hotMult, hotBlock, hotDraw, hotEnergy,
// debt, oath, draw, energy, heal, cut, vorschau, seidr; Schlüsselwörter: exhaust (Einmalig), ethereal (Flüchtig), retain (Bewahren), schwur, wache.
// Kräfte: type 'Kraft', power (Name im Kampf), amount. key = Schlüsselkarte (dreht das Deck). comp = Gefährtenkarte. fl = Flavortext.
// up = Werte der verbesserten Karte. text(c) bekommt die fertigen Werte.

const CARDS = {
  // ================= Startdeck =================
  speerhieb: { name: 'Eschen-Speerhieb', cost: 1, type: 'Angriff', faction: 'vanen', rarity: 'basis',
    dmg: 11, up: { dmg: 15 }, text: c => `${c.dmg} Schaden.` },
  schildwall: { name: 'Schildwall', cost: 1, type: 'Block', faction: 'vanen', rarity: 'basis',
    block: 10, up: { block: 14 }, text: c => `${c.block} Block.` },
  urdfunke: { name: 'Urd-Funke entfachen', cost: 1, type: 'Angriff', faction: 'funke', rarity: 'basis',
    dmg: 9, vuln: 1, heat: 2, hotDmg: 6, up: { dmg: 12, vuln: 2 }, text: c => `${c.dmg} Schaden, ${c.vuln} Verwundbar. Glühend: +${c.hotDmg}. Hitze +${c.heat}.` },
  waermeblase: { name: 'Wärmeblase', cost: 1, type: 'Block', faction: 'funke', rarity: 'basis',
    block: 8, heal: 3, heat: -1, up: { block: 11, heal: 4 }, text: c => `${c.block} Block, heile ${c.heal} LP. Hitze −1.` },
  blutschwur: { name: 'Schwur der Wacht', cost: 1, type: 'Angriff', faction: 'vanen', rarity: 'basis', schwur: true,
    dmg: 20, debt: 5, up: { dmg: 26 }, text: c => `${c.dmg} Schaden. Schuld +${c.debt}.` },
  saateid: { name: 'Saat-Eid', cost: 1, type: 'Fertigkeit', faction: 'vanen', rarity: 'basis', schwur: true,
    oath: 5, draw: 1, debt: 3, up: { oath: 7 }, text: c => `Deine Angriffe in diesem Zug: +${c.oath} Schaden. Ziehe ${c.draw}. Schuld +${c.debt}.` },

  // ================= Vanen · Schwur und Schuld =================
  blutpreis: { name: 'Blutpreis', cost: 1, type: 'Angriff', faction: 'vanen', rarity: 'uncommon', schwur: true,
    special: 'blutpreis', mult: 4, exhaust: true, up: { mult: 5 },
    text: c => `Schaden = ${c.mult} × deine Schuld. Tilgt alle Schuld. Einmalig.` },
  eid_torvald: { name: 'Eid auf Torvald', cost: 0, type: 'Fertigkeit', faction: 'vanen', rarity: 'common', schwur: true,
    draw: 2, debt: 2, up: { draw: 3 }, text: c => `Ziehe ${c.draw}. Schuld +${c.debt}.` },
  schildmutter: { name: 'Schildmutters Schwur', cost: 2, type: 'Block', faction: 'vanen', rarity: 'common', schwur: true,
    block: 22, debt: 3, up: { block: 28 }, text: c => `${c.block} Block. Schuld +${c.debt}.` },
  kein_zurueck: { name: 'Kein Zurück', cost: 1, type: 'Fertigkeit', faction: 'vanen', rarity: 'rare', schwur: true,
    special: 'kein_zurueck', draw: 2, debt: 2, exhaust: true, up: { cost: 0 },
    text: c => `Schwur-Karten kosten in diesem Zug 0. Ziehe ${c.draw}. Schuld +${c.debt}. Einmalig.` },
  fjordklinge: { name: 'Fjord-Klinge', cost: 1, type: 'Angriff', faction: 'vanen', rarity: 'common',
    dmg: 8, aoe: true, up: { dmg: 11 }, text: c => `${c.dmg} Schaden an alle Gegner.` },
  speerwurf: { name: 'Speerwurf', cost: 1, type: 'Angriff', faction: 'vanen', rarity: 'common',
    dmg: 9, vuln: 2, up: { dmg: 12, vuln: 3 }, text: c => `${c.dmg} Schaden, ${c.vuln} Verwundbar.` },
  eschenwall: { name: 'Eschenwall', cost: 1, type: 'Block', faction: 'vanen', rarity: 'common', retain: true,
    block: 10, up: { block: 14 }, text: c => `${c.block} Block. Bewahren.` },
  schwurhieb: { name: 'Doppelter Schwur', cost: 1, type: 'Angriff', faction: 'vanen', rarity: 'common', schwur: true,
    dmg: 9, hits: 2, debt: 2, up: { dmg: 11 }, text: c => `${c.dmg} Schaden, zweimal. Schuld +${c.debt}.` },
  thingurteil: { name: 'Urteil des Things', cost: 2, type: 'Angriff', faction: 'vanen', rarity: 'uncommon', schwur: true, aoe: true,
    dmg: 11, debt: 2, up: { dmg: 15 }, text: c => `${c.dmg} Schaden an alle Gegner. Schuld +${c.debt}.`, fl: 'Das Thing spricht für alle. Es bestraft auch alle.' },
  sippentreue: { name: 'Sippentreue', cost: 1, type: 'Fertigkeit', faction: 'vanen', rarity: 'common',
    mut: 2, draw: 1, up: { mut: 3 }, text: c => `Mut +${c.mut}. Ziehe ${c.draw}.`, fl: 'Wer allein friert, friert schneller.' },
  thingrecht: { name: 'Thing-Recht', cost: 1, type: 'Fertigkeit', faction: 'vanen', rarity: 'uncommon',
    special: 'tilgen', amount: 8, blockPer: 3, draw: 1, up: { amount: 12 }, text: c => `Tilge bis zu ${c.amount} Schuld. ${c.blockPer} Block je getilgter Schuld. Ziehe ${c.draw}.` },
  bannerruf: { name: 'Bannerruf', cost: 1, type: 'Fertigkeit', faction: 'vanen', rarity: 'uncommon', schwur: true,
    oath: 6, weak: 1, weakAll: true, debt: 1, up: { oath: 8 }, text: c => `Deine Angriffe in diesem Zug: +${c.oath} Schaden. Alle Gegner ${c.weak} Schwäche. Schuld +${c.debt}.` },
  schuldwandel: { name: 'Schuld in Eisen', cost: 1, type: 'Block', faction: 'vanen', rarity: 'uncommon',
    special: 'schuldwandel', mult: 4, up: { mult: 5 }, text: c => `Tilge alle Schuld. Block = ${c.mult} × getilgte Schuld.` },
  schuldglut: { name: 'Schuld in Glut', cost: 1, type: 'Block', faction: 'vanen', rarity: 'uncommon', schwur: true,
    special: 'schuldglut', mult: 3, debt: 2, up: { mult: 4 }, text: c => `Block = ${c.mult} × deine Schuld. Danach Schuld +${c.debt}.` },
  schwurbruder: { name: 'Schwurbruder', cost: 1, type: 'Kraft', faction: 'vanen', rarity: 'uncommon', power: 'schwurbruder', amount: 1,
    up: { brBlock: 3 }, text: c => `Immer wenn Schuld fällig wird: Mut +1${c.brBlock ? ` und ${c.brBlock} Block` : ''}.`, fl: 'Hallvard schwor für zwei. Die Asen nahmen beide Eide.' },
  ewiger_eid: { name: 'Der Ewige Eid', cost: 2, type: 'Kraft', faction: 'vanen', rarity: 'rare', key: true, power: 'ewiger_eid', amount: 1, mut: 2,
    up: { cost: 1 }, text: c => `Schwur-Karten kosten 1 weniger. Mut +${c.mut}.`, fl: 'Am Schrein schwor man nicht für ein Leben. Man schwor für die Saat.' }, // [Story] Autoren prüfen (Flavor gekürzt)
  blutgeld: { name: 'Blutgeld', cost: 1, type: 'Kraft', faction: 'vanen', rarity: 'rare', key: true, power: 'blutgeld', amount: 2, draw: 1,
    up: { cost: 0 }, text: () => `Immer wenn du Schuld erhältst, erhältst du doppelt so viel Block. Ziehe 1.`, fl: 'Gunnar zahlte immer. Nur nie mit eigenem Blut.' },
  totenschuld: { name: 'Totenschuld', cost: 2, type: 'Angriff', faction: 'vanen', rarity: 'rare', key: true, schwur: true,
    special: 'totenschuld', dmg: 12, mult: 3, up: { mult: 4 }, text: c => `${c.dmg} Schaden + ${c.mult} × alle Schuld dieses Kampfes, bezahlt und offen.`, fl: 'Wer genug gezahlt hat, darf einmal einfordern.' },

  // ================= Urd-Funke · Hitze =================
  glutatem: { name: 'Glutatem', cost: 1, type: 'Angriff', faction: 'funke', rarity: 'common',
    dmg: 6, aoe: true, heat: 2, hotMult: 2, up: { dmg: 9 }, text: c => `${c.dmg} Schaden an alle Gegner. Glühend: doppelt. Hitze +${c.heat}.` },
  entfesseln: { name: 'Funke entfesseln', cost: 2, type: 'Angriff', faction: 'funke', rarity: 'uncommon',
    special: 'entfesseln', mult: 8, up: { mult: 10 }, text: c => `Verbraucht alle Hitze: ${c.mult} Schaden je Hitze.` },
  herzofen: { name: 'Herzofen', cost: 1, type: 'Block', faction: 'funke', rarity: 'common',
    special: 'herzofen', mult: 4, up: { mult: 5 }, text: c => `Block = ${c.mult} × Hitze.` },
  daempfen: { name: 'Funke dämpfen', cost: 0, type: 'Block', faction: 'funke', rarity: 'common',
    heat: -2, block: 4, up: { block: 6 }, text: c => `Hitze −2, ${c.block} Block.` },
  funkenregen: { name: 'Funkenregen', cost: 1, type: 'Angriff', faction: 'funke', rarity: 'uncommon',
    special: 'regen', hit: 4, heat: 1, up: { hit: 5 }, text: c => `${c.hit} Schaden, dreimal. Glühend: viermal. Hitze +${c.heat}.` },
  glutstoss: { name: 'Glutstoß', cost: 1, type: 'Angriff', faction: 'funke', rarity: 'common',
    dmg: 10, heat: 1, hotDraw: 1, up: { dmg: 13 }, text: c => `${c.dmg} Schaden. Glühend: ziehe ${c.hotDraw}. Hitze +${c.heat}.` },
  aschewind: { name: 'Aschewind', cost: 1, type: 'Angriff', faction: 'funke', rarity: 'common',
    dmg: 7, aoe: true, weak: 1, heat: 1, up: { dmg: 9 }, text: c => `${c.dmg} Schaden an alle Gegner, ${c.weak} Schwäche. Hitze +${c.heat}.` },
  funkenschild: { name: 'Funkenschild', cost: 1, type: 'Block', faction: 'funke', rarity: 'common',
    block: 8, heat: 1, hotBlock: 6, up: { block: 11, hotBlock: 8 }, text: c => `${c.block} Block. Glühend: +${c.hotBlock} Block. Hitze +${c.heat}.` },
  kohlenatem: { name: 'Kohlenatem', cost: 0, type: 'Fertigkeit', faction: 'funke', rarity: 'common',
    heat: 2, draw: 1, up: { draw: 2 }, text: c => `Hitze +${c.heat}. Ziehe ${c.draw}.`, fl: 'Soren schwor, es sei nur Torf.' },
  funkenmesser: { name: 'Funkenmesser', cost: 0, type: 'Angriff', faction: 'funke', rarity: 'common',
    dmg: 5, heat: 1, up: { dmg: 7 }, text: c => `${c.dmg} Schaden. Hitze +${c.heat}.` },
  funkenflug: { name: 'Funkenflug', cost: 1, type: 'Angriff', faction: 'funke', rarity: 'common',
    dmg: 6, hits: 2, heat: 1, up: { dmg: 8 }, text: c => `${c.dmg} Schaden, zweimal. Hitze +${c.heat}.` },
  abkuehlen: { name: 'Glut in Eis', cost: 1, type: 'Block', faction: 'funke', rarity: 'uncommon',
    special: 'abkuehlen', mult: 5, up: { mult: 6 }, text: c => `Senke Hitze auf 0. Block = ${c.mult} × gesenkte Hitze.` },
  schmiedeglut: { name: 'Schmiedeglut', cost: 2, type: 'Angriff', faction: 'funke', rarity: 'uncommon',
    dmg: 17, vuln: 2, heat: 2, up: { dmg: 22 }, text: c => `${c.dmg} Schaden, ${c.vuln} Verwundbar. Hitze +${c.heat}.` },
  hitzeflimmern: { name: 'Hitzeflimmern', cost: 1, type: 'Fertigkeit', faction: 'funke', rarity: 'uncommon', exhaust: true,
    energy: 1, hotEnergy: 1, heat: 1, up: { cost: 0 }, text: c => `+${c.energy} Energie. Glühend: +${c.hotEnergy} mehr. Hitze +${c.heat}. Einmalig.` },
  kesselatem: { name: 'Kesselatem', cost: 2, type: 'Block', faction: 'funke', rarity: 'uncommon',
    block: 18, heat: -3, up: { block: 24 }, text: c => `${c.block} Block. Hitze −3.` },
  saatfeuer: { name: 'Saatfeuer', cost: 1, type: 'Kraft', faction: 'funke', rarity: 'uncommon', power: 'saatfeuer', amount: 1,
    up: { cost: 0 }, text: () => `Immer wenn deine Hitze sinkt: 4 Block.`, fl: 'Jon sagt, Glut, die man zähmt, wärmt am längsten.' },
  glutkern: { name: 'Glutkern', cost: 1, type: 'Kraft', faction: 'funke', rarity: 'rare', key: true, power: 'glutkern', amount: 1, heat: 1,
    up: { kernDraw: 1 }, text: c => `Hitze +1. Zu Beginn jedes Zuges: Hitze +1. Glühend: Mut +1${c.kernDraw ? `, ziehe ${c.kernDraw}` : ''}.`, fl: 'Gyda trug ihn einundzwanzig Jahre. Er wurde nie kalt.' },
  brennendes_herz: { name: 'Brennendes Herz', cost: 1, type: 'Kraft', faction: 'funke', rarity: 'rare', key: true, power: 'brennendes_herz', amount: 1, heat: 2,
    up: { cost: 0 }, text: c => `Hitze +${c.heat}. Überhitzung kostet dich nichts: 15 Schaden an alle, Hitze fällt auf 2.`, fl: 'Was dich verbrennt, kann auch andere verbrennen.' },
  weltenbrand: { name: 'Weltenbrand', cost: 2, type: 'Angriff', faction: 'funke', rarity: 'rare', key: true, aoe: true,
    special: 'weltenbrand', dmg: 12, heatMult: 4, up: { dmg: 16 }, text: c => `${c.dmg} + ${c.heatMult} × Hitze Schaden an alle Gegner. Danach Hitze 0.`, fl: 'Drei Nächte brannte die Krone. Das hier ist ein Funke davon.' },

  // ================= Jotunn · Stein und Wache =================
  basaltwache: { name: 'Basalt-Wache', cost: 1, type: 'Block', faction: 'jotunn', rarity: 'common', wache: true,
    stone: 9, up: { stone: 12 }, text: c => `${c.stone} Stein-Block. Starre +1.` },
  steinhaut: { name: 'Steinhaut', cost: 2, type: 'Block', faction: 'jotunn', rarity: 'uncommon', wache: true, stoneGain: 2,
    stone: 20, up: { stone: 26 }, text: c => `${c.stone} Stein-Block. Starre +${c.stoneGain}.` },
  basaltbeben: { name: 'Basalt-Beben', cost: 2, type: 'Angriff', faction: 'jotunn', rarity: 'uncommon',
    special: 'beben', up: { cost: 1 }, text: () => `Schaden = dein Block + Stein-Block. Danach halbiert sich dein Stein-Block.` },
  geduld: { name: 'Geduld des Berges', cost: 1, type: 'Block', faction: 'jotunn', rarity: 'common', wache: true,
    special: 'geduld', stone: 12, block: 6, up: { stone: 16 },
    text: c => `Als erste Karte im Zug: ${c.stone} Stein-Block, Starre +1. Sonst ${c.block} Block.` },
  ahnengeduld: { name: 'Geduld der Ahnen', cost: 2, type: 'Kraft', faction: 'jotunn', rarity: 'rare', power: 'ahnen', amount: 5,
    up: { amount: 7 }, text: c => `Sofort und zu Beginn jedes Zuges: ${c.amount} Stein-Block.` },
  felswurf: { name: 'Felswurf', cost: 1, type: 'Angriff', faction: 'jotunn', rarity: 'common',
    dmg: 10, stone: 6, stoneGain: 0, up: { dmg: 13 }, text: c => `${c.dmg} Schaden. ${c.stone} Stein-Block.` },
  steinfaust: { name: 'Steinfaust', cost: 1, type: 'Angriff', faction: 'jotunn', rarity: 'uncommon',
    special: 'steinfaust', dmg: 8, mult: 0.5, up: { dmg: 12 }, text: c => `${c.dmg} Schaden + die Hälfte deines Stein-Blocks.` },
  kieselhagel: { name: 'Kieselhagel', cost: 1, type: 'Angriff', faction: 'jotunn', rarity: 'common',
    dmg: 4, hits: 3, up: { dmg: 5 }, text: c => `${c.dmg} Schaden, dreimal.`, fl: 'Bror nennt es Spielen.' },
  bergruhe: { name: 'Ruhe des Berges', cost: 1, type: 'Block', faction: 'jotunn', rarity: 'common', wache: true,
    ruhe: 1, stone: 4, up: { ruhe: 2 }, text: c => `Ruhe +${c.ruhe}. ${c.stone} Stein-Block. Starre +1.` },
  steinruf: { name: 'Steinruf', cost: 0, type: 'Fertigkeit', faction: 'jotunn', rarity: 'common', wache: true,
    special: 'steinruf', n: 2, up: { n: 3 }, text: c => `Starre +1. Hast du danach Starre 2 oder mehr: ziehe ${c.n}.` },
  steinbruch: { name: 'Steinbruch', cost: 0, type: 'Fertigkeit', faction: 'jotunn', rarity: 'uncommon',
    special: 'steinbruch', up: { retain: true }, text: c => `Setze Starre auf 0. Ziehe 1 je Starre, +1 Energie je 2 Starre.${c.retain ? ' Bewahren.' : ''}` },
  wachstein: { name: 'Wachstein', cost: 1, type: 'Block', faction: 'jotunn', rarity: 'common',
    block: 8, stone: 4, stoneGain: 0, up: { block: 10, stone: 6 }, text: c => `${c.block} Block, ${c.stone} Stein-Block.` },
  riesenschritt: { name: 'Riesenschritt', cost: 2, type: 'Angriff', faction: 'jotunn', rarity: 'uncommon',
    dmg: 19, weak: 2, up: { dmg: 24 }, text: c => `${c.dmg} Schaden, ${c.weak} Schwäche.` },
  frostbasalt: { name: 'Frostbasalt', cost: 1, type: 'Angriff', faction: 'jotunn', rarity: 'common',
    dmg: 7, frost: 4, up: { frost: 6 }, text: c => `${c.dmg} Schaden, ${c.frost} Frost.` },
  grabstein: { name: 'Grabstein', cost: 1, type: 'Block', faction: 'jotunn', rarity: 'uncommon', wache: true, retain: true,
    stone: 10, up: { stone: 14 }, text: c => `${c.stone} Stein-Block. Starre +1. Bewahren.`, fl: 'Die Jotunn setzen keine Grabsteine. Sie werden welche.' },
  eiserne_ruhe: { name: 'Eiserne Ruhe', cost: 2, type: 'Kraft', faction: 'jotunn', rarity: 'uncommon', power: 'eiserne_ruhe', amount: 1,
    up: { cost: 1 }, text: () => `Dein Block verfällt zu Beginn des Zuges nur zur Hälfte.` },
  lawine: { name: 'Lawine', cost: 1, type: 'Kraft', faction: 'jotunn', rarity: 'rare', key: true, power: 'lawine', amount: 1, stone: 6, stoneGain: 0,
    up: { lawineZiel: 1 }, text: c => `Jetzt ${c.stone} Stein-Block. Immer wenn du Stein-Block erhältst: 5 Schaden an ${c.lawineZiel ? 'den schwächsten' : 'zufälligen'} Gegner.`, fl: 'Torvald rief sie einmal. Einmal reichte.' },
  berg_ohne_zeit: { name: 'Berg ohne Zeit', cost: 1, type: 'Kraft', faction: 'jotunn', rarity: 'rare', key: true, power: 'berg_ohne_zeit', amount: 1, ruhe: 1, stone: 8, stoneGain: 0,
    up: { cost: 0 }, text: c => `${c.stone} Stein-Block, Ruhe +${c.ruhe}. Versteinert darfst du angreifen: 15 Stein-Block, Mut +2.`, fl: 'Die Knienden warten nicht. Sie sind.' },
  ymirs_knochen: { name: 'Ymirs Knochen', cost: 1, type: 'Fertigkeit', faction: 'jotunn', rarity: 'rare', key: true, exhaust: true,
    special: 'ymir', base: 8, up: { base: 14 }, text: c => `${c.base} Stein-Block, dann verdopple deinen Stein-Block. Einmalig.`, fl: 'Aus seinen Knochen machten sie die Berge. Die Berge erinnern sich.' },

  // ================= Brückenkarten =================
  steinschwur: { name: 'Steinerner Schwur', cost: 1, type: 'Block', faction: 'vanen', rarity: 'common', schwur: true,
    stone: 14, debt: 4, up: { stone: 19 }, text: c => `${c.stone} Stein-Block. Starre +1. Schuld +${c.debt}.` },
  glutbasalt: { name: 'Glühender Basalt', cost: 1, type: 'Block', faction: 'jotunn', rarity: 'common', wache: true,
    special: 'glutbasalt', base: 5, mult: 3, heat: -1, up: { base: 8 }, text: c => `Stein-Block = ${c.base} + ${c.mult} × Hitze. Starre +1. Hitze −1.` },
  gluehender_eid: { name: 'Glühender Eid', cost: 1, type: 'Angriff', faction: 'vanen', rarity: 'uncommon', schwur: true,
    dmg: 13, heat: 1, hotDmg: 6, debt: 3, up: { dmg: 17 }, text: c => `${c.dmg} Schaden. Glühend: +${c.hotDmg}. Hitze +${c.heat}. Schuld +${c.debt}.` },
  glutschwur: { name: 'Glutschwur', cost: 1, type: 'Fertigkeit', faction: 'funke', rarity: 'common', schwur: true,
    oath: 4, heat: 2, up: { oath: 6 }, text: c => `Deine Angriffe in diesem Zug: +${c.oath} Schaden. Hitze +${c.heat}.` },
  lavafaust: { name: 'Lavafaust', cost: 1, type: 'Angriff', faction: 'jotunn', rarity: 'uncommon',
    special: 'lavafaust', dmg: 6, mult: 3, heat: -1, up: { mult: 4 }, text: c => `${c.dmg} Schaden + ${c.mult} × Hitze. Hitze −1.` },

  // ================= Nornen · Weben =================
  uhrwerk: { name: 'Uhrwerk-Takt', cost: 0, type: 'Fertigkeit', faction: 'nornen', rarity: 'common',
    energy: 1, draw: 1, exhaust: true, up: { draw: 2 }, text: c => `+${c.energy} Energie, ziehe ${c.draw}. Einmalig.` },
  eulenblick: { name: 'Eulen-Blick', cost: 0, type: 'Fertigkeit', faction: 'nornen', rarity: 'common',
    vorschau: 3, draw: 1, up: { vorschau: 5 }, text: c => `Vorschau ${c.vorschau}. Ziehe ${c.draw}.` },
  fadenschnitt: { name: 'Faden-Schnitt', cost: 1, type: 'Fertigkeit', faction: 'nornen', rarity: 'uncommon',
    cut: true, exhaust: true, up: { exhaust: false }, text: c => `Die nächste Absicht des Ziels verfällt.${c.exhaust ? ' Einmalig.' : ''}` },
  zahnrad: { name: 'Zahnrad-Riegel', cost: 1, type: 'Block', faction: 'nornen', rarity: 'common',
    special: 'riegel', block: 7, up: { block: 10 }, text: c => `${c.block} Block. Will ein Gegner angreifen: ziehe 1.` },
  eidesfaden: { name: 'Eidesfaden', cost: 0, type: 'Fertigkeit', faction: 'nornen', rarity: 'common',
    vorschau: 2, special: 'eidesfaden', up: { vorschau: 3 }, text: c => `Vorschau ${c.vorschau}. Hast du Schuld: ziehe 1.` },
  webtakt: { name: 'Webstuhl-Takt', cost: 1, type: 'Fertigkeit', faction: 'nornen', rarity: 'uncommon',
    special: 'webtakt', draw: 1, up: { cost: 0 }, text: c => `Dein nächster Angriff in diesem Zug trifft alle Gegner. Ziehe ${c.draw}.` },
  // [Story] Autoren prüfen: Name und Flavor sind Platzhalter des Spieldesigners (Design-8).
  schicksalsfaden: { name: 'Der Schicksalsfaden', cost: 1, type: 'Kraft', faction: 'nornen', rarity: 'rare', key: true, power: 'schicksalsfaden', amount: 4,
    up: { amount: 6 }, text: c => `Immer wenn du mit Vorschau eine Karte ablegst: ${c.amount} Schaden an das Ziel.`,
    fl: 'Ein verworfener Faden reißt nie ganz lautlos.' },
  // [Story] Autoren prüfen: Name und Flavor sind Platzhalter des Spieldesigners (Design-8).
  scherenschnitt: { name: 'Scherenschnitt', cost: 2, type: 'Angriff', faction: 'nornen', rarity: 'uncommon',
    dmg: 14, special: 'schnitt_bonus', bonus: 10, up: { dmg: 18 }, text: c => `${c.dmg} Schaden. Setzt das Ziel aus (Faden-Schnitt): +${c.bonus}.`,
    fl: 'Wer stillsteht, dem weicht die Schere nicht aus.' },

  // ================= Loki · Seidr =================
  schlupfloch: { name: 'Seidr-Schlupfloch', cost: 0, type: 'Angriff', faction: 'loki', rarity: 'uncommon',
    dmg: 12, block: 6, seidr: 1, up: { dmg: 16 }, text: c => `${c.dmg} Schaden, ${c.block} Block. Mische 1 Seidr-Schuld in deinen Stapel.` },
  wechselbalg: { name: 'Wechselbalg', cost: 0, type: 'Fertigkeit', faction: 'loki', rarity: 'uncommon',
    special: 'wechselbalg', seidr: 1, up: { extra: 2 }, extra: 1,
    text: c => `Lege deine Hand ab, ziehe ${c.extra} mehr als abgelegt. Mische 1 Seidr-Schuld in deinen Stapel.` },
  wuerfel: { name: 'Lokis Würfel', cost: 0, type: 'Fertigkeit', faction: 'loki', rarity: 'uncommon',
    special: 'wuerfel', seidr: 1, up: { seidr: 0 }, text: c => `Wurf: gerade +2 Energie, ungerade ziehe 2.${c.seidr ? ' Mische 1 Seidr-Schuld in deinen Stapel.' : ''}` },

  // ================= Zwerge (nach Nidavellir) =================
  ambossschlag: { name: 'Ambossschlag', cost: 2, type: 'Angriff', faction: 'zwerge', rarity: 'uncommon',
    dmg: 18, block: 8, up: { dmg: 24 }, text: c => `${c.dmg} Schaden, ${c.block} Block.` },
  schleusenbruch: { name: 'Schleusenbruch', cost: 1, type: 'Angriff', faction: 'zwerge', rarity: 'common',
    dmg: 8, aoe: true, heat: -2, up: { dmg: 11 }, text: c => `${c.dmg} Schaden an alle Gegner. Hitze −2.` },
  esseglut: { name: 'Esseglut', cost: 0, type: 'Fertigkeit', faction: 'zwerge', rarity: 'rare',
    heat: 2, energy: 1, draw: 1, exhaust: true, up: { draw: 2 }, text: c => `Hitze +2, +1 Energie, ziehe ${c.draw}. Einmalig.` },

  // ================= Gefährtenkarten (nur, wenn der Gefährte dabei ist) =================
  astrid_schildstoss: { name: 'Astrids Schildstoß', cost: 1, type: 'Angriff', faction: 'vanen', rarity: 'common', comp: 'astrid',
    special: 'schildstoss', block: 5, up: { block: 8 }, text: c => `${c.block} Block. Dann Schaden = dein Block.`, fl: '„Ein Schild ist nur ein Brett, bis man zuschlägt.“' },
  astrid_wacht: { name: 'Astrids Wacht', cost: 1, type: 'Block', faction: 'vanen', rarity: 'uncommon', comp: 'astrid',
    block: 12, special: 'tilgen', amount: 3, blockPer: 0, up: { block: 16 }, text: c => `${c.block} Block. Tilge ${c.amount} Schuld.` },
  astrid_mauer: { name: 'Die Nordmauer', cost: 1, type: 'Kraft', faction: 'vanen', rarity: 'rare', comp: 'astrid', power: 'schildmauer', amount: 1,
    up: { cost: 0 }, text: () => `Am Ende jedes Zuges ohne Schuld: 6 Block.`, fl: 'Zweiundzwanzig Winter hielt sie die Mauer. Gegen Fremde.' },
  bror_felswurf: { name: 'Brors Felswurf', cost: 2, type: 'Angriff', faction: 'jotunn', rarity: 'uncommon', comp: 'bror',
    dmg: 18, stone: 3, up: { dmg: 24 }, text: c => `${c.dmg} Schaden. ${c.stone} Stein-Block, Starre +1.`, fl: '„Ich habe nur ein bisschen geworfen.“' },
  bror_schulter: { name: 'Brors Schulter', cost: 1, type: 'Block', faction: 'jotunn', rarity: 'common', comp: 'bror', wache: true,
    stone: 8, weak: 1, weakAll: true, up: { stone: 11 }, text: c => `${c.stone} Stein-Block, Starre +1. Alle Gegner ${c.weak} Schwäche.` },
  bror_brotkanten: { name: 'Brors Brotkanten', cost: 0, type: 'Fertigkeit', faction: 'jotunn', rarity: 'common', comp: 'bror',
    draw: 1, heal: 2, up: { draw: 2 }, text: c => `Ziehe ${c.draw}. Heile ${c.heal} LP.`, fl: 'Er isst jeden Tag. Er schämt sich dafür.' },
  odr_zahnwerk: { name: 'Odds Zahnwerk', cost: 0, type: 'Fertigkeit', faction: 'nornen', rarity: 'common', comp: 'odr', ethereal: true,
    energy: 1, up: { draw: 1 }, text: c => `+${c.energy} Energie.${c.draw ? ` Ziehe ${c.draw}.` : ''} Flüchtig.` },
  odr_eulensturz: { name: 'Eulensturz', cost: 1, type: 'Angriff', faction: 'nornen', rarity: 'uncommon', comp: 'odr',
    dmg: 5, hits: 2, vorschau: 2, up: { dmg: 7 }, text: c => `${c.dmg} Schaden, zweimal. Vorschau ${c.vorschau}.` },
  odr_feinmechanik: { name: 'Feinmechanik', cost: 1, type: 'Kraft', faction: 'nornen', rarity: 'rare', comp: 'odr', power: 'feinmechanik', amount: 1,
    up: { cost: 0 }, text: () => `Immer wenn du eine Einmalig-Karte spielst: ziehe 1.`, fl: 'Vierzig Jahre lang hat die Eule nicht gelogen.' },

  // ================= Story- und Vermächtniskarten (nie als Belohnung) =================
  grauhuf: { name: 'Grauhuf', cost: 0, type: 'Fertigkeit', faction: 'reise', rarity: 'story', retain: true,
    draw: 2, block: 4, up: { draw: 3 }, text: c => `Ziehe ${c.draw}. ${c.block} Block. Bewahren.`, fl: 'Dagny fiel an der Kluft. Die Stute zieht weiter.' },
  saatlied: { name: 'Das Saat-Lied', cost: 1, type: 'Kraft', faction: 'reise', rarity: 'story', power: 'saatlied', amount: 1,
    up: { cost: 0 }, text: () => `Zu Beginn jedes Zuges: heile 1 LP.`, fl: 'Gesungen bei der Totenwache für Torvald.' },
  verm_astrid: { name: 'Astrids Schild', cost: 0, type: 'Block', faction: 'reise', rarity: 'story', retain: true,
    block: 10, up: { block: 14 }, text: c => `${c.block} Block. Bewahren.`, fl: 'Ein Schild ohne Buckel. Er hielt trotzdem.' },
  verm_bror: { name: 'Brors Fußstapfen', cost: 0, type: 'Angriff', faction: 'reise', rarity: 'story',
    special: 'beben', exhaust: true, up: { retain: true }, text: c => `Schaden = Block + Stein-Block. Einmalig.${c.retain ? ' Bewahren.' : ''}` },
  verm_odr: { name: 'Odds letzte Feder', cost: 0, type: 'Fertigkeit', faction: 'reise', rarity: 'story', exhaust: true,
    energy: 2, up: { draw: 2 }, text: c => `+${c.energy} Energie.${c.draw ? ` Ziehe ${c.draw}.` : ''} Einmalig.` },
  verm_andvari: { name: 'Andvaris Chronik', cost: 0, type: 'Fertigkeit', faction: 'reise', rarity: 'story', exhaust: true,
    draw: 3, up: { draw: 4 }, text: c => `Ziehe ${c.draw}. Einmalig.`, fl: 'Die erste Seite ist seine Warnung.' },

  // ================= Ballast und Flüche =================
  hunger: { name: 'Hunger', cost: null, type: 'Ballast', faction: 'reise', rarity: 'ballast', unplayable: true,
    text: () => `Nicht spielbar.` },
  frostfinger: { name: 'Frostfinger', cost: null, type: 'Ballast', faction: 'reise', rarity: 'ballast', unplayable: true,
    endInHand: 2, text: () => `Nicht spielbar. Am Zugende auf der Hand: 2 Schaden.` },
  zweifel: { name: 'Zweifel', cost: 1, type: 'Ballast', faction: 'reise', rarity: 'ballast', exhaust: true,
    text: () => `Bewirkt nichts. Einmalig.` },
  seidr_schuld: { name: 'Seidr-Schuld', cost: null, type: 'Ballast', faction: 'reise', rarity: 'ballast', unplayable: true,
    text: () => `Nicht spielbar. Verschwindet erst am Kampfende.` },
  hintere_wagen: { name: 'Die hinteren Schlitten', cost: null, type: 'Ballast', faction: 'reise', rarity: 'ballast', unplayable: true,
    endDebt: 3, text: () => `Nicht spielbar. Am Zugende auf der Hand: Schuld +3.`, fl: 'Man hört sie noch, wenn der Wind dreht.' }
};

// Eigene Chronik-Zeilen für Story-Karten (Kartensystem 3.0, 8.1). Schlüssel aus CARDS[id].chr, Wert: Text oder g => Text.
// Leer, bis die Autoren schreiben. Ohne Eintrag schreibt das Spiel die sachliche Zeile („Neue Karte: …“).
// [Story] Autoren prüfen
const CHRONIK_TEXTE = {};

const START_DECK = ['speerhieb', 'speerhieb', 'speerhieb', 'schildwall', 'schildwall', 'schildwall',
  'urdfunke', 'waermeblase', 'blutschwur', 'saateid'];

const FACTION_LABEL = { vanen: 'Vanen', funke: 'Urd-Funke', jotunn: 'Jotunn', nornen: 'Nornen', loki: 'Loki', zwerge: 'Zwerge', reise: 'Reise' };

// Schlüsselwörter mit Erklärung (Tooltip auf der Karte)
const KEYWORDS = {
  Einmalig: 'Einmalig: Nach dem Ausspielen ist die Karte für den Rest des Kampfes weg.',
  Flüchtig: 'Flüchtig: Ist die Karte am Zugende noch auf der Hand, verfliegt sie für den Rest des Kampfes.',
  Bewahren: 'Bewahren: Die Karte bleibt am Zugende auf der Hand.',
  Schwur: 'Schwur: Starke Vanen-Karten, die oft Schuld kosten.',
  Wache: 'Wache: Jotunn-Karten, die Stein-Block geben und Starre aufbauen.',
  Schuld: 'Schuld: Zu Beginn deines nächsten Zuges verlierst du so viele LP. Block schützt nicht.',
  Hitze: 'Hitze: Ab 4 bist du glühend. Endet dein Zug bei 5 oder mehr, überhitzt du: −2 Max-LP bis zur Rast.',
  Glühend: 'Glühend: Du bist glühend, solange deine Hitze 4 oder mehr ist (mit Surts letzter Glut ab 3).',
  'Stein-Block': 'Stein-Block: Block, der nicht verfällt.',
  Starre: 'Starre: Wache-Karten geben Starre. Bei Starre 4 bist du im nächsten Zug versteinert: keine Angriffe, dafür 10 Stein-Block.',
  Verwundbar: 'Verwundbar: Nimmt 25 % mehr Schaden aus Angriffen. Sinkt jede Runde um 1.',
  Schwäche: 'Schwäche: Macht 25 % weniger Schaden mit Angriffen. Sinkt jede Runde um 1.',
  Frost: 'Frost: Am Ende des Zuges so viel Schaden, danach sinkt Frost um 1.',
  Mut: 'Mut: Jeder Angriff macht so viel mehr Schaden. Hält den ganzen Kampf.',
  Ruhe: 'Ruhe: Jede Karte, die Block oder Stein-Block gibt, gibt so viel mehr. Hält den ganzen Kampf.',
  Faden: 'Faden: Du ziehst im nächsten Zug weniger Karten.',
  'Faden-Schnitt': 'Faden-Schnitt: Die nächste Absicht des Ziels fällt aus. Es setzt aus.',
  Vorschau: 'Vorschau: Sieh dir die obersten Karten des Stapels an und lege beliebige davon ab.',
  'Seidr-Schuld': 'Seidr-Schuld: Unspielbare Karte. Sie bleibt bis zum Kampfende in deinem Stapel.',
  Kraft: 'Kraft: Wirkt für den Rest des Kampfes. Kräfte lassen sich stapeln.'
};
// Begriffe auf einer Karte. Ein kurzer Begriff, der nur als Teil eines längeren vorkommt
// („Schuld“ in „Seidr-Schuld“, „Faden“ in „Faden-Schnitt“), bekommt keinen eigenen Tooltip.
function cardKeywords(c) {
  const t = c.text(c) + ' ' + (c.type === 'Kraft' ? 'Kraft' : '') + (c.schwur ? ' Schwur' : '') + (c.wache ? ' Wache' : '');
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
  const base = CARDS[inst.id];
  const c = inst.up && base.up ? Object.assign({}, base, base.up) : Object.assign({}, base);
  c.id = inst.id; c.isUp = !!inst.up; c.rune = !!inst.rune;
  return c;
}

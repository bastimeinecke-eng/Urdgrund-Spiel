// Kartenpool Akt I (Version 1.0) – siehe Dokument „Kartenpool Akt I“.
// Felder: cost, type (Angriff | Block | Fertigkeit | Ballast), faction, rarity (basis | common | uncommon | rare | ballast),
// Effektwerte (dmg, aoe, block, stone, vuln, heat, debt, draw, energy, heal, exhaust, cut, vorschau, seidr) und
// optional special für Sonderregeln. up = Werte der verbesserten Karte.
// text(c) bekommt die fertigen Werte (mit oder ohne Verbesserung).

const CARDS = {
  // ---------- Startdeck ----------
  speerhieb: { name: 'Eschen-Speerhieb', cost: 1, type: 'Angriff', faction: 'vanen', rarity: 'basis',
    dmg: 11, up: { dmg: 15 }, text: c => `${c.dmg} Schaden.` },
  schildwall: { name: 'Schildwall', cost: 1, type: 'Block', faction: 'vanen', rarity: 'basis',
    block: 10, up: { block: 14 }, text: c => `${c.block} Block.` },
  urdfunke: { name: 'Urð-Funke entfachen', cost: 1, type: 'Angriff', faction: 'funke', rarity: 'basis',
    dmg: 9, vuln: 1, heat: 2, hotDmg: 6, up: { dmg: 12, vuln: 2 }, text: c => `${c.dmg} Schaden, ${c.vuln} Verwundbar. Ab Hitze 4: +${c.hotDmg}. Hitze +${c.heat}.` },
  waermeblase: { name: 'Wärmeblase', cost: 1, type: 'Block', faction: 'funke', rarity: 'basis',
    block: 8, heal: 3, heat: -1, up: { block: 11, heal: 4 }, text: c => `${c.block} Block, heile ${c.heal} LP. Hitze −1.` },
  blutschwur: { name: 'Schwur der Wacht', cost: 1, type: 'Angriff', faction: 'vanen', rarity: 'basis', schwur: true,
    dmg: 20, debt: 5, up: { dmg: 26 }, text: c => `${c.dmg} Schaden. Schuld ${c.debt}.` },
  saateid: { name: 'Saat-Eid', cost: 1, type: 'Fertigkeit', faction: 'vanen', rarity: 'basis', schwur: true,
    oath: 5, draw: 1, debt: 3, up: { oath: 7 }, text: c => `Angriffe in diesem Zug +${c.oath} Schaden. Ziehe ${c.draw}. Schuld ${c.debt}.` },

  // ---------- Vanen (Schwur) ----------
  blutpreis: { name: 'Blutpreis', cost: 1, type: 'Angriff', faction: 'vanen', rarity: 'uncommon', schwur: true,
    special: 'blutpreis', mult: 4, exhaust: true, up: { mult: 5 },
    text: c => `Schaden = ${c.mult} × deine Schuld. Tilgt alle Schuld. Einmalig.` },
  eid_torvald: { name: 'Eid auf Torvald', cost: 0, type: 'Fertigkeit', faction: 'vanen', rarity: 'common', schwur: true,
    draw: 2, debt: 3, up: { draw: 3 }, text: c => `Ziehe ${c.draw}. Schuld ${c.debt}.` },
  schildmutter: { name: 'Schildmutters Schwur', cost: 2, type: 'Block', faction: 'vanen', rarity: 'common', schwur: true,
    block: 22, debt: 4, up: { block: 28 }, text: c => `${c.block} Block. Schuld ${c.debt}.` },
  kein_zurueck: { name: 'Kein Zurück', cost: 1, type: 'Fertigkeit', faction: 'vanen', rarity: 'rare', schwur: true,
    special: 'kein_zurueck', debt: 2, exhaust: true, up: { cost: 0 },
    text: c => `Schwur-Karten kosten in diesem Zug 0. Schuld ${c.debt}. Einmalig.` },
  fjordklinge: { name: 'Fjord-Klinge', cost: 1, type: 'Angriff', faction: 'vanen', rarity: 'common',
    dmg: 8, aoe: true, up: { dmg: 11 }, text: c => `${c.dmg} Schaden an alle Gegner.` },

  // ---------- Urð-Funke (Hitze) ----------
  glutatem: { name: 'Glutatem', cost: 1, type: 'Angriff', faction: 'funke', rarity: 'common',
    dmg: 6, aoe: true, heat: 2, hotMult: 2, up: { dmg: 9 }, text: c => `${c.dmg} Schaden an alle Gegner, ab Hitze 4 doppelt. Hitze +${c.heat}.` },
  entfesseln: { name: 'Funke entfesseln', cost: 2, type: 'Angriff', faction: 'funke', rarity: 'uncommon',
    special: 'entfesseln', mult: 8, up: { mult: 10 }, text: c => `Verbraucht alle Hitze: ${c.mult} Schaden je Hitze.` },
  herzofen: { name: 'Herzofen', cost: 1, type: 'Block', faction: 'funke', rarity: 'common',
    special: 'herzofen', mult: 4, up: { mult: 5 }, text: c => `Block = ${c.mult} × Hitze.` },
  daempfen: { name: 'Funke dämpfen', cost: 0, type: 'Block', faction: 'funke', rarity: 'common',
    heat: -2, block: 6, up: { block: 9 }, text: c => `Hitze −2, ${c.block} Block.` },

  // ---------- Jötunn (Wache) ----------
  basaltwache: { name: 'Basalt-Wache', cost: 1, type: 'Block', faction: 'jotunn', rarity: 'common', wache: true,
    stone: 12, up: { stone: 16 }, text: c => `${c.stone} Stein-Block. Stein +1.` },
  steinhaut: { name: 'Steinhaut', cost: 2, type: 'Block', faction: 'jotunn', rarity: 'uncommon', wache: true, stoneGain: 2,
    stone: 20, up: { stone: 26 }, text: c => `${c.stone} Stein-Block. Stein +2.` },
  basaltbeben: { name: 'Basalt-Beben', cost: 2, type: 'Angriff', faction: 'jotunn', rarity: 'uncommon',
    special: 'beben', up: { cost: 1 }, text: () => `Schaden = dein Block + Stein-Block. Danach halbiert sich dein Stein-Block.` },
  geduld: { name: 'Geduld des Berges', cost: 1, type: 'Block', faction: 'jotunn', rarity: 'common', wache: true,
    special: 'geduld', stone: 15, block: 6, up: { stone: 19 },
    text: c => `Als erste Karte im Zug: ${c.stone} Stein-Block, Stein +1. Sonst ${c.block} Block.` },

  // ---------- Nornen (Weben) ----------
  uhrwerk: { name: 'Uhrwerk-Takt', cost: 0, type: 'Fertigkeit', faction: 'nornen', rarity: 'common',
    energy: 1, draw: 1, exhaust: true, up: { draw: 2 }, text: c => `+${c.energy} Energie, ziehe ${c.draw}. Einmalig.` },
  eulenblick: { name: 'Eulen-Blick', cost: 0, type: 'Fertigkeit', faction: 'nornen', rarity: 'common',
    vorschau: 3, up: { vorschau: 4, draw: 1 }, text: c => `Vorschau ${c.vorschau}.${c.draw ? ` Ziehe ${c.draw}.` : ''}` },
  fadenschnitt: { name: 'Faden-Schnitt', cost: 1, type: 'Fertigkeit', faction: 'nornen', rarity: 'uncommon',
    cut: true, exhaust: true, up: { exhaust: false }, text: c => `Die nächste Absicht des Ziels verfällt.${c.exhaust ? ' Einmalig.' : ''}` },
  zahnrad: { name: 'Zahnrad-Riegel', cost: 1, type: 'Block', faction: 'nornen', rarity: 'common',
    special: 'riegel', block: 7, up: { block: 10 }, text: c => `${c.block} Block. Will ein Gegner angreifen: ziehe 1.` },

  // ---------- Loki (Seiðr) ----------
  schlupfloch: { name: 'Seiðr-Schlupfloch', cost: 0, type: 'Angriff', faction: 'loki', rarity: 'uncommon',
    dmg: 12, block: 6, seidr: 1, up: { dmg: 16 }, text: c => `${c.dmg} Schaden, ${c.block} Block. Mische 1 Seiðr-Schuld ins Deck.` },
  wechselbalg: { name: 'Wechselbalg', cost: 0, type: 'Fertigkeit', faction: 'loki', rarity: 'uncommon',
    special: 'wechselbalg', seidr: 1, up: { extra: 2 }, extra: 1,
    text: c => `Lege deine Hand ab, ziehe ${c.extra} mehr als abgelegt. Mische 1 Seiðr-Schuld ins Deck.` },

  // ---------- Kombokarten zwischen Fraktionen (1.1) ----------
  glutbasalt: { name: 'Glühender Basalt', cost: 1, type: 'Block', faction: 'jotunn', rarity: 'common', wache: true,
    special: 'glutbasalt', base: 5, mult: 3, heat: -1, up: { base: 8 }, text: c => `Stein-Block = ${c.base} + ${c.mult} × Hitze. Stein +1. Hitze −1.` },
  eidesfaden: { name: 'Eidesfaden', cost: 0, type: 'Fertigkeit', faction: 'nornen', rarity: 'common',
    vorschau: 2, special: 'eidesfaden', up: { vorschau: 3 }, text: c => `Vorschau ${c.vorschau}. Hast du Schuld: ziehe 1.` },
  steinschwur: { name: 'Steinerner Schwur', cost: 1, type: 'Block', faction: 'vanen', rarity: 'common', schwur: true,
    stone: 14, debt: 4, up: { stone: 19 }, text: c => `${c.stone} Stein-Block. Stein +1. Schuld ${c.debt}.` },
  funkenregen: { name: 'Funkenregen', cost: 1, type: 'Angriff', faction: 'funke', rarity: 'uncommon',
    special: 'regen', hit: 4, heat: 1, up: { hit: 5 }, text: c => `${c.hit} Schaden, dreimal. Ab Hitze 4: viermal. Hitze +1.` },
  webtakt: { name: 'Webstuhl-Takt', cost: 1, type: 'Fertigkeit', faction: 'nornen', rarity: 'uncommon',
    special: 'webtakt', draw: 1, up: { cost: 0 }, text: c => `Dein nächster Angriff in diesem Zug trifft alle Gegner. Ziehe ${c.draw}.` },
  ahnengeduld: { name: 'Geduld der Ahnen', cost: 2, type: 'Fertigkeit', faction: 'jotunn', rarity: 'rare',
    special: 'ahnengeduld', amount: 5, exhaust: true, up: { amount: 7 }, text: c => `Für den Rest des Kampfes: Zu Beginn jedes Zuges ${c.amount} Stein-Block. Einmalig.` },
  schuldglut: { name: 'Schuld in Glut', cost: 1, type: 'Block', faction: 'vanen', rarity: 'uncommon', schwur: true,
    special: 'schuldglut', mult: 3, debt: 2, up: { mult: 4 }, text: c => `Block = ${c.mult} × deine Schuld. Danach Schuld +${c.debt}.` },
  wuerfel: { name: 'Lokis Würfel', cost: 0, type: 'Fertigkeit', faction: 'loki', rarity: 'uncommon',
    special: 'wuerfel', seidr: 1, up: { seidr: 0 }, text: c => `Wurf: gerade +2 Energie, ungerade ziehe 2.${c.seidr ? ' Mische 1 Seiðr-Schuld ins Deck.' : ''}` },

  // ---------- Zwerge (nach Niðavellir) ----------
  ambossschlag: { name: 'Ambossschlag', cost: 2, type: 'Angriff', faction: 'zwerge', rarity: 'uncommon',
    dmg: 18, block: 8, up: { dmg: 24 }, text: c => `${c.dmg} Schaden, ${c.block} Block.` },
  schleusenbruch: { name: 'Schleusenbruch', cost: 1, type: 'Angriff', faction: 'zwerge', rarity: 'common',
    dmg: 8, aoe: true, heat: -2, up: { dmg: 11 }, text: c => `${c.dmg} Schaden an alle Gegner. Hitze −2.` },
  esseglut: { name: 'Esseglut', cost: 0, type: 'Fertigkeit', faction: 'zwerge', rarity: 'rare',
    heat: 2, energy: 1, draw: 1, exhaust: true, up: { draw: 2 }, text: c => `Hitze +2, +1 Energie, ziehe ${c.draw}. Einmalig.` },

  // ---------- Ballast ----------
  hunger: { name: 'Hunger', cost: null, type: 'Ballast', faction: 'reise', rarity: 'ballast', unplayable: true,
    text: () => `Nicht spielbar.` },
  frostfinger: { name: 'Frostfinger', cost: null, type: 'Ballast', faction: 'reise', rarity: 'ballast', unplayable: true,
    endInHand: 2, text: () => `Nicht spielbar. Am Zugende auf der Hand: 2 Schaden.` },
  zweifel: { name: 'Zweifel', cost: 1, type: 'Ballast', faction: 'reise', rarity: 'ballast', exhaust: true,
    text: () => `Bewirkt nichts. Einmalig.` },
  seidr_schuld: { name: 'Seiðr-Schuld', cost: null, type: 'Ballast', faction: 'reise', rarity: 'ballast', unplayable: true,
    text: () => `Nicht spielbar. Verschwindet erst am Kampfende.` }
};

const START_DECK = ['speerhieb', 'speerhieb', 'speerhieb', 'schildwall', 'schildwall', 'schildwall',
  'urdfunke', 'waermeblase', 'blutschwur', 'saateid'];

// Welche Fraktionen nach Kämpfen angeboten werden (Freischaltung über Entscheidungen)
const FACTION_LABEL = { vanen: 'Vanen', funke: 'Urð-Funke', jotunn: 'Jötunn', nornen: 'Nornen', loki: 'Loki', zwerge: 'Zwerge', reise: 'Reise' };

// Karte mit (optional verbesserten) Werten
function cardDef(inst) {
  const base = CARDS[inst.id];
  const c = inst.up && base.up ? Object.assign({}, base, base.up) : Object.assign({}, base);
  c.id = inst.id; c.isUp = !!inst.up;
  return c;
}

// Relikte
const RELICS = {
  torvalds_speer: { name: 'Torvalds Speer', text: 'Dein erster Angriff in jedem Kampf macht +6 Schaden.' },
  odrs_eule: { name: 'Odrs Messing-Eule', text: 'Im ersten Zug jedes Kampfes ziehst du 1 Karte mehr.' },
  baerenzahn: { name: 'Bärenzahn', text: 'Jeder Kampf beginnt mit 6 Stein-Block.' },
  schildbuckel: { name: 'Astrids Schildbuckel', text: 'Astrid beginnt jeden Kampf mit 1 Resonanz.' },
  brors_kiesel: { name: 'Brors Kiesel', text: 'Du versteinerst erst bei 5 Stein statt bei 4.' },
  andvaranaut: { name: 'Andvaranaut', text: 'Im ersten Zug jedes Kampfes +1 Energie. Der Ring zieht Gier an: nach jedem Sieg −1 Tag Vorräte.' }
};

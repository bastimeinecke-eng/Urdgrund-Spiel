// Gegner Akt I. pattern = Absichten im Wechsel.
// Absicht-Typen: atk (Schaden), blk (Block), aim (nächster Angriff doppelt), purge (dein normaler Block verfällt, dann Schaden),
// net (Schaden, du ziehst im nächsten Zug 1 weniger), ember (Schaden, deine Hitze +1),
// slice (Schaden, zu Beginn deines Zuges wird 1 zufällige Handkarte abgeworfen).
// trait: Sonderregel des Gegners (Text erscheint im Kampf).

const ENEMIES = {
  torvald: { name: 'Torvald (Übungsspeer)', sprite: 'raider', hp: 36,
    pattern: [{ t: 'atk', v: 8, n: 'Speer-Stoß' }, { t: 'blk', v: 8, n: 'Parieren' }, { t: 'atk', v: 11, n: 'Feger' }] },
  pluenderer: { name: 'Schlittenplünderer', sprite: 'raider', hp: 38, trait: 'raub',
    traitText: 'Raub: Lebt er nach seiner 3. Aktion noch, stiehlt er 2 Tage Vorräte.',
    pattern: [{ t: 'atk', v: 9, n: 'Asche-Beil' }, { t: 'atk', v: 11, n: 'Kettenhieb', w: 1 }, { t: 'blk', v: 8, n: 'Eisenschild' }] },
  fackel: { name: 'Ruß-Fackelträger', sprite: 'raider', hp: 30,
    pattern: [{ t: 'blk', v: 7, n: 'Schlacken-Deckung' }, { t: 'ember', v: 10, n: 'Kessel-Brand (Hitze +1)' }, { t: 'buff', v: 2, blk: 5, n: 'Kohle nachlegen' }] },
  schuetze: { name: 'Niflheim-Armbrustschütze', sprite: 'schuetze', hp: 36,
    pattern: [{ t: 'atk', v: 9, n: 'Eisbolzen' }, { t: 'aim', v: 0, n: 'Zielen' }, { t: 'atk', v: 9, n: 'Gezielter Schuss' }] },
  hundemeister: { name: 'Kessel-Hundemeister', sprite: 'wolf', hp: 44,
    pattern: [{ t: 'blk', v: 9, n: 'Ketten-Deckung' }, { t: 'net', v: 10, n: 'Fangnetz' }, { t: 'atk', v: 13, n: 'Ansturm' }] },
  baer: { name: 'Frost-Bär (Elite)', sprite: 'bear', hp: 88, elite: true,
    trait: 'wut', traitText: 'Wut: Unter halber Lebenskraft erhält er Stärke +3.',
    pattern: [{ t: 'atk', v: 15, n: 'Prankenhieb' }, { t: 'blk', v: 14, n: 'Eispanzer', vu: 1 }, { t: 'atk', v: 20, n: 'Zermalmen' }] },
  laeuterer: { name: 'Brising-Läuterer', sprite: 'automat', hp: 46,
    pattern: [{ t: 'blk', v: 12, n: 'Kupfer-Platten' }, { t: 'purge', v: 8, n: 'Läutern (Block verfällt)' }, { t: 'atk', v: 13, n: 'Dampf-Stoß' }] },
  sonde: { name: 'Faden-Sonde', sprite: 'automat', hp: 34, trait: 'fadenbeisser', traitText: 'Fadenbeißer: Kostet dich ihr Treffer LP, ziehst du 1 Karte weniger, zusätzlich zu „Verheddert“. Bei Runa reißt stattdessen der älteste Faden.',
    pattern: [{ t: 'atk', v: 9, n: 'Schneide-Faden', fa: 1 }, { t: 'atk', v: 12, n: 'Spannungs-Entladung' }] },
  frostwolf: { name: 'Frostwolf', sprite: 'wolf', hp: 22,
    pattern: [{ t: 'atk', v: 6, n: 'Biss', fr: 2 }, { t: 'atk', v: 9, n: 'Sprung an die Kehle' }] },
  // Späherhund der Hundeführer (Kanon: keine verwilderte Meute, Gegner-Chronik). Werte wie der Frostwolf, damit die Balance bleibt.
  kesselhund: { name: 'Kesselhund', sprite: 'wolf', hp: 22,
    pattern: [{ t: 'atk', v: 6, n: 'Biss', fr: 2 }, { t: 'atk', v: 9, n: 'An die Kehle' }] },
  schleusenwaechter: { name: 'Schleusenwächter', sprite: 'automat', hp: 44, trait: 'druck', traitText: 'Überdruck: Ab der 6. Karte in einem Zug gibt ihm jede weitere Karte Stärke +1.',
    pattern: [{ t: 'blk', v: 10, n: 'Brisingriegel' }, { t: 'purge', v: 9, n: 'Druckwelle (Block weg)' }, { t: 'atk', v: 12, n: 'Kolbenstoß' }] },
  schmiedeautomat: { name: 'Ertrunkener Schmiedeautomat', sprite: 'automat', hp: 36,
    pattern: [{ t: 'ember', v: 9, n: 'Glutzange (Hitze +1)' }, { t: 'atk', v: 11, n: 'Hammerarm' }] },
  schildwaechter: { name: 'Nornen-Schildwächter', sprite: 'waechter', hp: 64,
    pattern: [{ t: 'blk', v: 14, n: 'Brising-Phalanx' }, { t: 'atk', v: 13, n: 'Hellebarden-Stoß', w: 1 }, { t: 'atk', v: 16, n: 'Eiserner Durchstoß' }],
    phase2: { at: 0.5, mut: 2, text: 'Die Brisingplatten fallen ab. Der Wächter kämpft ohne Deckung, schneller und härter.',
      pattern: [{ t: 'atk', v: 9, hits: 2, n: 'Doppelstoß' }, { t: 'atk', v: 12, n: 'Kettenschwung', vu: 1 }, { t: 'buff', v: 2, blk: 8, n: 'Dampf ablassen' }] } },
  klingenautomat: { name: 'Klingen-Automat', sprite: 'automat', hp: 48,
    pattern: [{ t: 'slice', v: 11, n: 'Faden-Klinge (schneidet 1 Karte)' }, { t: 'atk', v: 14, n: 'Rotations-Schnitt' }, { t: 'blk', v: 10, n: 'Dampf-Schleier' }] },
  // ---------- Neu 2.0: Elite-Gegner und Winterlauf ----------
  ketill: { name: 'Egil, Waffenmeister', sprite: 'schuetze', hp: 86, elite: true, trait: 'auge',
    traitText: 'Adlerauge: Sein erster Schuss trifft immer doppelt.', startMut: 0,
    pattern: [{ t: 'aim', v: 0, n: 'Anlegen' }, { t: 'atk', v: 11, n: 'Bolzen ins Knie', w: 2 }, { t: 'atk', v: 7, hits: 2, n: 'Doppelschuss' }, { t: 'buff', v: 2, blk: 10, n: 'Deckung suchen' }] },
  // ---------- Weitere Bosse für den Winterlauf (22.12.2026): jeder stellt eine andere Frage. bild = Bild einer vorhandenen Figur ----------
  boss_laeuterin: { name: 'Eis-Läuterin', sprite: 'automat', bild: 'laeuterin', hp: 84, startBlock: 10, trait: 'frass', traitText: 'Frostfraß: Zu Beginn deines Zuges zerfällt ein Viertel deines festen Blocks.',
    pattern: [{ t: 'atk', v: 10, n: 'Eisnebel', fr: 2 }, { t: 'purge', v: 13, n: 'Läutern (Block weg)' }, { t: 'blk', v: 14, n: 'Brisinghaut' }],
    phase2: { at: 0.5, mut: 1, text: 'Das Glas über ihrem Kessel springt. Jetzt läutert sie alles.', pattern: [{ t: 'atk', v: 8, hits: 2, n: 'Splitterregen' }, { t: 'purge', v: 15, n: 'Große Läuterung (Block weg)' }, { t: 'buff', v: 2, blk: 10, n: 'Kessel nachheizen' }] } },
  boss_egil: { name: 'Egil, Waffenmeister', sprite: 'schuetze', bild: 'ketill', hp: 62, trait: 'druck', traitText: 'Er zählt mit: Ab der 6. Karte in einem Zug gibt ihm jede weitere Karte Stärke +1.',
    pattern: [{ t: 'atk', v: 12, n: 'Bolzen ins Knie', w: 1 }, { t: 'blk', v: 12, n: 'Deckung suchen' }, { t: 'atk', v: 8, hits: 2, n: 'Doppelschuss' }],
    phase2: { at: 0.5, mut: 1, text: 'Egil legt die Armbrust weg und zieht das Messer. Er wirkt fast erleichtert.', pattern: [{ t: 'aim', v: 0, n: 'Anlegen' }, { t: 'atk', v: 11, n: 'Der Schuss, der zählt', vu: 1 }, { t: 'atk', v: 6, hits: 3, n: 'Messer' }] } },
  leitwolf: { name: 'Leitwolf', sprite: 'wolf', hp: 68, elite: true, trait: 'wut', traitText: 'Wut: Unter halber Lebenskraft erhält er Stärke +3.',
    pattern: [{ t: 'atk', v: 8, n: 'Heulen und Reißen', fr: 2 }, { t: 'buff', v: 3, n: 'Rudelruf' }, { t: 'atk', v: 6, hits: 3, n: 'Hetzjagd' }] },
  laeuterin: { name: 'Frost-Läuterin', sprite: 'automat', hp: 82, elite: true, startBlock: 12, trait: 'frass', traitText: 'Frostfraß: Zu Beginn deines Zuges zerfällt ein Viertel deines festen Blocks.',
    pattern: [{ t: 'atk', v: 10, n: 'Eisnebel', fr: 3 }, { t: 'purge', v: 12, n: 'Läutern (Block weg)' }, { t: 'blk', v: 16, n: 'Brisinghaut', fa: 1 }, { t: 'heal', v: 21, n: 'Kühlkreislauf' }] },
  aschenwanderer: { name: 'Aschewanderer', sprite: 'raider', hp: 32, herkunft: 'Gestrichene aus abgerissenen Kesseln. Sie flüstern die Namen ihrer verheizten Häuser. Und einen Namen, den Kari nicht kennt.',
    pattern: [{ t: 'atk', v: 7, n: 'Aschefaust', w: 1 }, { t: 'atk', v: 10, n: 'Glutwurf' }, { t: 'curse', v: 0, card: 'zweifel', n: 'Flüstern' }] }
};

// Globale Stellschrauben (per Simulation eingestellt, siehe tests/)
// dmg 1.4 → 1.3 (Kartensystem 3.0): Duos gibt es nur noch einmal pro Kampf, ohne Ausgleich war die Abnutzung über einen Lauf zu hart.
// Ausgewogen und Gnadenlos (Entwickler 21.12.2026): Elites und Bosse prüfen, ob du ein Deck gebaut hast. In der Erzählung gelten diese Aufschläge nicht.
// Gemessen mit tests/schwierigkeit.js. hart = zusätzlicher Faktor bei „Gnadenlos“.
const AKT2_GEGNER = ['pluenderer_hauptmann', 'einherjar', 'messing_brille', 'hrimnirs_jaeger', 'nebelgaenger', 'kampfhund', 'messingwaechter'];
// Brising glüht mit (Entwickler, 23.12.2026, S-23): Ist Kari glühend, schmilzt der Block dieser Gegner und sie sind verwundbar, dafür schlagen sie härter zu.
const BRISING_GEGNER = ['laeuterer', 'schleusenwaechter', 'schmiedeautomat', 'schildwaechter', 'klingenautomat', 'messingwaechter', 'einherjar'], BRISING_GLUT = 1.2;
const PRUEFUNG = { elite: { hp: 1, dmg: .9 }, boss1: { hp: 1.15, dmg: 1 }, boss2: { hp: .95, dmg: .95 },
  winter1: { hp: 1.2, dmg: 1.03 }, winter2: { hp: 1.14, dmg: 1 },   // Winterlauf behält seine eigenen Bosswerte (23.12.2026)
  hart: { hp: 1.12, dmg: 1.08 }, hartBoss: { hp: 1.1, dmg: 1.06 } };
const BALANCE = { hp: 1.6, dmg: 1.3 };
// Story-Modus (nur dort wirksam, Taktik bleibt unberührt): Gegner haben weniger Lebenskraft und treffen schwächer.
// Ziel: Wer die Geschichte erleben will, verliert selten, knappe Momente bleiben.
const STORY_BALANCE = { hp: 0.95, dmg: 0.8, pruefung: 0.85 };

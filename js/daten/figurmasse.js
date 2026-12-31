// Figurenmaße für die Kampfbühne (Entwickler, 21.12.2026): Alle Figuren stehen im selben Maßstab.
// m = sichtbare Höhe der Figur im Bild in Metern (mit Haltung: kniend, geduckt, auf vier Beinen).
// a = Seitenverhältnis Breite/Höhe des freigestellten Bildes (gemessen aus assets/gegner/*.png).
// Wer größer ist als die Bühne erlaubt, verkleinert alle anderen mit: dann wirkt ein Bär oder Riese wirklich groß.
// Quelle der Höhen: docs/story/welt/Gegner_Chronik.md (Tabelle, Spalte „sichtbare Höhe Kampf“).
const FIGUR_MASSE = {
  kaelen:            { m: 1.78, a: 0.775 },  // Kari, 19 Jahre
  torvald:           { m: 1.80, a: 0.83 },   // alter Krieger, aufrecht
  pluenderer:        { m: 1.85, a: 0.64 },   // geduckt mit Axt
  fackel:            { m: 1.90, a: 0.75 },
  schuetze:          { m: 1.30, a: 0.86 },   // kniet mit Armbrust
  ketill:            { m: 1.82, a: 0.68 },   // Egil, Waffenmeister
  hundemeister:      { m: 1.86, a: 0.78 },   // Mann mit Hund
  frostwolf:         { m: 1.15, a: 1.50 },   // Wolf im Sprung, Kopf auf Brusthöhe eines Mannes
  baer:              { m: 2.90, a: 0.74 },   // Frost-Bär, aufgerichtet
  laeuterer:         { m: 2.50, a: 0.64 },   // Brising-Automat
  sonde:             { m: 1.70, a: 0.48 },   // schmale Faden-Sonde
  schleusenwaechter: { m: 3.00, a: 0.77 },
  schmiedeautomat:   { m: 2.40, a: 0.80 },
  schildwaechter:    { m: 2.60, m2: 3.60, a: 0.71 },   // Nornen-Schildwächter
  klingenautomat:    { m: 2.60, a: 0.71 }
};
// Ohne eigenes Bild: Maße nach Sprite-Art
// Gegner ohne eigenes Bild (Werte aus der Gegner-Chronik)
Object.assign(FIGUR_MASSE, { hallvard_ruestung: { m: 1.78, a: 0.72 }, leitwolf: { m: 1.50, a: 1.5 }, laeuterin: { m: 3.20, a: 0.7 }, aschenwanderer: { m: 1.55, a: 0.62 },
  messingwaechter: { m: 2.50, a: 0.72 }, einherjar: { m: 3.20, a: 0.7 }, nebelgaenger: { m: 1.65, a: 0.6 }, kampfhund: { m: 0.90, a: 1.4 }, kesselhund: { m: 0.85, a: 1.4 },
  hrimnirs_jaeger: { m: 1.72, a: 0.6 }, nachhut_jaeger: { m: 1.72, a: 0.6 }, messing_brille: { m: 1.50, a: 0.65 }, pluenderer_hauptmann: { m: 3.70, a: 0.6 }, hrimnir: { m: 2.45, a: 0.65 }, hrimnirs_garde: { m: 2.60, a: 0.55 }, eisgaenger: { m: 1.55, a: 0.62 }, hallvard: { m: 1.62, a: 0.56 } });
const SPRITE_MASSE = { raider: { m: 1.80, a: 0.62 }, schuetze: { m: 1.80, a: 0.62 }, wolf: { m: 1.10, a: 1.45 }, bear: { m: 2.70, a: 0.80 }, automat: { m: 2.20, a: 0.65 }, waechter: { m: 2.40, a: 0.70 } };
// m2: Höhe ab Phase 2 (Boss richtet sich auf, Brown-2)
function figurMass(key, sprite, phase) {
  const f = FIGUR_MASSE[key]; if (f && phase >= 2 && f.m2) return { m: f.m2, a: f.a * f.m / f.m2 * 1.1 };
  return FIGUR_MASSE[key] || SPRITE_MASSE[sprite] || { m: 1.80, a: 0.65 };
}

// Neue Figuren (T-102): Höhe in Metern, Seitenverhältnis des freigestellten Bildes
Object.assign(FIGUR_MASSE, {'frostwolf': {'m': 1.15, 'a': 1.78}, 'kesselhund': {'m': 0.95, 'a': 2.14}, 'schuetze': {'m': 1.55, 'a': 1.08}, 'hundemeister': {'m': 1.75, 'a': 0.68}, 'torvald': {'m': 1.95, 'a': 0.74}, 'laeuterer': {'m': 2.1, 'a': 0.41}, 'klingenautomat': {'m': 1.7, 'a': 0.71}, 'baer': {'m': 1.5, 'a': 1.4}, 'schildwaechter': {'m': 2.3, 'a': 0.57}, 'schleusenwaechter': {'m': 2.4, 'a': 0.81}, 'kaelen': {'m': 1.78, 'a': 0.95}, 'kaelen_speer': {'m': 1.78, 'a': 0.95}, 'pluenderer': {'m': 1.72, 'a': 0.82}, 'fackel': {'m': 1.72, 'a': 0.72}});

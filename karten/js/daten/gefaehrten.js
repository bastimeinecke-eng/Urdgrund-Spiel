// Gefährten: laden Resonanz (0–RES_MAX) bei passenden Karten und lösen dann ihre Duo-Kombo aus.
// Jedes Duo gibt es einmal pro Kampf (Kartensystem 3.0: seltener, dafür ein Höhepunkt). duoText muss zu triggerDuo() passen.
const COMPANIONS = {
  astrid: { name: 'Astrid', title: 'Schildmutter', portrait: 'astrid',
    charges: c => !!c.speer || c.type === 'Block',
    hint: 'Lädt bei Speer- und Block-Karten.',
    duo: 'Schildwall von Skjoldvik', duoText: '12 Block. 10 Schaden an alle. Steckt der Speer: 15.' },
  bror: { name: 'Bror', title: 'Steinbrecher', portrait: 'bror',
    charges: c => !!c.wache,
    hint: 'Lädt bei Karten mit Starre.',
    duo: 'Erdstoß der Erstgeborenen', duoText: '15 festen Block, dann Schaden = dein Block + fester Block (höchstens 60). Starre +2.' },
  odr: { name: 'Odd', title: 'Räder-Schmied', portrait: 'odr',
    charges: c => !C.klasse && (c.faction === 'funke' || c.faction === 'nornen'),
    hint: 'Lädt bei Funke- und Nornen-Karten.',
    duo: 'Uhrwerk-Faden', duoText: 'Ziehe 2. Das Ziel setzt einmal aus.' }
};

// Der Held an Karis Seite (Entwickler 21.12.2026: „Einen Helden mitnehmen“). Vor jedem Kampf wählt man einen.
// Er hat eine eigene Tat: einmal pro Zug, 1 Energie. Wirkung in heldTat() (kampf-logik.js), text muss dazu passen.
// Namen der Taten: Tolkien. Am Wurzelschrein geht Kari allein (Drehbuch b2, Szene 8).
const HELDEN_TATEN = {
  astrid: { name: 'Mit dem Schlag', text: 'Halbiert den stärksten Treffer dieses Zuges (höchstens −9).', art: 'Schutz' },
  bror:   { name: 'Ich knie nicht', text: '9 festen Block. Starre +1.', art: 'Stein' },
  odr:    { name: 'Die Eule sieht', text: '+1 Energie. Vorschau 2, dann ziehe 1.', art: 'Karten' },
  runa:   { name: 'Es geht trotzdem', text: 'Hitze −2. 12 Block.', art: 'Kühlen' },
  freja:  { name: 'Ruderschlag', text: '8 Schaden, 1 Schwäche.', art: 'Angriff' }
};

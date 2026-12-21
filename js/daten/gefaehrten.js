// Gefährten: laden Resonanz (0–RES_MAX) bei passenden Karten und lösen dann ihre Duo-Kombo aus.
// Jedes Duo gibt es einmal pro Kampf (Kartensystem 3.0: seltener, dafür ein Höhepunkt). duoText muss zu triggerDuo() passen.
const COMPANIONS = {
  astrid: { name: 'Astrid', title: 'Schildmutter', portrait: 'astrid',
    charges: c => !!c.schwur || c.type === 'Block',
    hint: 'Lädt bei Schwur- und Block-Karten.',
    duo: 'Schildwall von Skjoldvik', duoText: '30 Block. Tilgt alle Schuld: 20 + 2 × getilgte Schuld Schaden an alle.' },
  bror: { name: 'Bror', title: 'Steinbrecher', portrait: 'bror',
    charges: c => !!c.wache,
    hint: 'Lädt bei Wache-Karten.',
    duo: 'Erdstoß der Erstgeborenen', duoText: '15 Stein-Block, dann Schaden = dein Block + Stein-Block. Starre +2.' },
  odr: { name: 'Odd', title: 'Räder-Schmied', portrait: 'odr',
    charges: c => c.faction === 'funke' || c.faction === 'nornen',
    hint: 'Lädt bei Funke- und Nornen-Karten.',
    duo: 'Uhrwerk-Faden', duoText: '+2 Energie, ziehe 3. Faden-Schnitt auf alle Gegner.' }
};

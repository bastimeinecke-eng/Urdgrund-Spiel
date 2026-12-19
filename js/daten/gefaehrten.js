// Gefährten: laden Resonanz (0–3) bei passenden Karten und lösen dann ihre Duo-Kombo aus.
const COMPANIONS = {
  astrid: { name: 'Astrid', title: 'Schildmutter', portrait: 'astrid',
    charges: c => !!c.schwur || c.type === 'Block',
    hint: 'Lädt bei Schwur- und Block-Karten.',
    duo: 'Schildwall von Skjoldvik', duoText: '16 Block, 10 Schaden an alle, tilgt 3 Schuld.' },
  bror: { name: 'Bror', title: 'Steinbrecher', portrait: 'bror',
    charges: c => !!c.wache,
    hint: 'Lädt bei Wache-Karten.',
    duo: 'Erdstoß der Erstgeborenen', duoText: 'Stein +2, Schaden = dein Block (ohne ihn zu halbieren).' },
  odr: { name: 'Odr', title: 'Räder-Schmied', portrait: 'odr',
    charges: c => c.faction === 'funke' || c.faction === 'nornen',
    hint: 'Lädt bei Funke- und Nornen-Karten.',
    duo: 'Uhrwerk-Faden', duoText: '+1 Energie, ziehe 2, Faden-Schnitt auf das Ziel.' }
};

// Relikte und Tränke 2.0
// tier: start (Story), common, uncommon, rare, boss. Hooks: start(), turn(first), play(card), kill(enemy), end(); pickup() beim Erhalt, win() nach jedem Sieg.
// story: true = nur über die Geschichte. lock: true = im Winterlauf erst nach Freischaltung.

const RELICS = {
  // ---------- Aus der Geschichte ----------
  torvalds_speer: { name: 'Torvalds Speer', tier: 'start', story: true, text: 'Dein erster Angriff in jedem Kampf macht +6 Schaden.' },
  odrs_eule: { name: 'Odds Brising-Eule', tier: 'start', story: true, text: 'Im ersten Zug jedes Kampfes ziehst du 1 Karte mehr.' },
  schildbuckel: { name: 'Astrids Schildbuckel', tier: 'start', story: true, text: 'Astrid beginnt jeden Kampf mit 1 Resonanz.' },
  baerenzahn: { name: 'Bärenzahn', tier: 'common', text: 'Jeder Kampf beginnt mit 4 festem Block.' },
  brors_kiesel: { name: 'Brors Kiesel', tier: 'uncommon', text: 'Du versteinerst erst bei Starre 5 statt bei 4.' },
  andvaranaut: { name: 'Andvaranaut', tier: 'rare', story: true, text: 'Im ersten Zug jedes Kampfes +1 Energie. Der Ring zieht Gier an: nach jedem Sieg −1 Tag Vorräte.' },
  hundepfeife: { name: 'Hundepfeife', tier: 'uncommon', story: true, text: 'Einmal pro Kampf: Das erste Tier unter den Gegnern verliert seine nächste Aktion.',
    start: () => { const t = C.enemies.find(e => /wolf|hund|baer/.test(e.key)); if (t) { t.skip = true; clog(`Hundepfeife: ${t.name} setzt aus.`); } } },
  gerstenkorn: { name: 'Gerste von den Terrassen', tier: 'common', story: true, text: 'Die Wärme der Terrassen im Beutel: Zu Beginn jedes Kampfes heilst du 3 LP.',
    start: () => heal(klein(3)) },
  // Akt III (b3): Ylva trägt Karis Echo. Jeder Kampf beginnt mit „Kari fragen“ auf der Hand; die Karte holt eine Karte aus Karis letztem Deck (G.kariDeck).
  karis_echo: { name: 'Karis Echo', tier: 'start', story: true, text: 'Jeder Kampf beginnt mit „Kari fragen“ auf der Hand.',
    start: () => { C.hand.push({ id: 'kari_fragen', up: (G.flags.a2_wellen || 0) >= 2 }); },
    play: c => {
      if (c.id !== 'kari_fragen') return;
      const quelle = (G.kariDeck && G.kariDeck.length ? G.kariDeck : G.deck)
        .filter(k => CARDS[k.id] && k.id !== 'kari_fragen' && CARDS[k.id].type !== 'Ballast' && CARDS[k.id].cost !== null && !CARDS[k.id].unplayable);
      for (let n = 0; n < (c.echoN || 1) && quelle.length && C.hand.length < HAND_MAX; n++) {
        const k = quelle[Math.floor(rnd() * quelle.length)];
        C.hand.push({ id: k.id, up: !!k.up }); clog(`Kari fragen: „${cardDef(k).name}“ kommt auf die Hand.`);
      }
    } },

  // ---------- Gewöhnlich ----------
  rabenfeder: { name: 'Rabenfeder', tier: 'common', text: 'Nach jeder 10. gespielten Karte im Kampf: ziehe 1.',
    play: () => { if (C.cardsTotal % 10 === 0) drawCards(1); } },
  robbenfett: { name: 'Robbenfett', tier: 'common', text: 'Nach jedem Sieg heilst du 5 LP.', win: () => { G.hp = Math.min(maxHpEff(), G.hp + klein(5)); } },
  eschenzweig: { name: 'Eschenzweig', tier: 'common', text: 'Jeder Kampf beginnt mit Zorn 1.', start: () => { C.mut += 1; } },
  flintstein: { name: 'Feuerstein', tier: 'common', text: 'Jeder Kampf beginnt mit Hitze 2.', start: () => { C.heat = Math.min(heatMax(), C.heat + 2); } },
  treibholz: { name: 'Treibholzschild', tier: 'common', text: 'Jeder Kampf beginnt mit 8 Block.', turn: first => { if (first) C.block += klein(8); } },
  salzbeutel: { name: 'Salzbeutel', tier: 'common', text: 'Zu Kampfbeginn erhalten alle Gegner 1 Verwundbar.',
    start: () => C.enemies.forEach(e => { e.vuln += 1; }) },
  wollmantel: { name: 'Wollmantel der Mutter', tier: 'common', text: 'Jeder Kampf beginnt mit Abwehr 1.', start: () => { C.ruhe += 1; } },
  trockenfisch: { name: 'Trockenfisch-Bündel', tier: 'common', text: 'Beim Finden: +6 Max-LP.', pickup: () => { G.maxHp += klein(6); G.hp += klein(6); } },

  // ---------- Ungewöhnlich ----------
  kesselring: { name: 'Kesselring', tier: 'uncommon', text: 'Überhitzung kostet keine Max-LP mehr, sondern 6 LP.' },
  hrimnirs_talisman: { name: 'Kinder-Talisman', tier: 'uncommon', text: 'Fällst du im Kampf unter die Hälfte deiner LP: Zorn +2 (einmal pro Kampf).' },
  kupferplatte: { name: 'Zwergische Kupferplatte', tier: 'uncommon', text: 'Hast du am Zugende keinen Block: 6 Block.',
    end: () => { if (C.block === 0) C.block += klein(6); } },
  nornenwaage: { name: 'Nornen-Waage', tier: 'uncommon', text: 'Immer wenn du den Speer herausreißt: 5 Block.' },
  basaltring: { name: 'Basaltring', tier: 'uncommon', text: 'Jedes Mal, wenn du festen Block erhältst: +1 mehr.' },
  frostsplitter: { name: 'Frostsplitter', tier: 'uncommon', text: 'Gibst du einem Gegner Verwundbar, erhält er auch 2 Frost.' },
  runenstab: { name: 'Rechenstab der Spinnerei', tier: 'uncommon', text: 'In jedem ungeraden Zug (1, 3, 5 …) kostet die erste Fertigkeit, die Energie kostet, 1 weniger.' },
  wolfspelz: { name: 'Wolfspelz', tier: 'uncommon', text: 'Tötest du einen Gegner: 6 Block und ziehe 1.',
    kill: () => { C.block += klein(6); drawCards(1); } },

  // ---------- Selten ----------
  gungnir_splitter: { name: 'Splitter von Gungnir', tier: 'rare', lock: true, text: 'Nach jedem 5. Angriff im Kampf: +1 Energie.' },
  idunns_kern: { name: 'Idunns Apfelkern', tier: 'rare', lock: true, text: 'Jedes Mal, wenn du eine Saga spielst: heile 3 LP.' },
  surts_glut: { name: 'Surts letzte Glut', tier: 'rare', lock: true, text: 'Du bist schon ab Hitze 3 glühend.' },
  hammerstiel: { name: 'Pflugschar der Riesen', tier: 'rare', lock: true, text: 'Angriffe, auf denen Kosten 2 oder mehr steht, machen +6 Schaden (bei mehreren Treffern verteilt).' },
  helvegs_obolus: { name: 'Kerbholz der Fährleute', tier: 'rare', lock: true, text: 'Tötest du einen Gegner: +1 Energie.',
    kill: () => { C.energy += 1; } },
  mimirs_auge: { name: 'Mimirs Auge', tier: 'rare', lock: true, text: 'Im ersten Zug jedes Kampfes ziehst du 2 Karten mehr.',
    turn: first => { if (first) { drawCards(2); } } },

  // ---------- Boss ----------
  fimbulherz: { name: 'Fimbulherz', tier: 'boss', text: '+1 Energie in jedem Zug. Rasten heilt nur noch halb so viel.',
    start: () => { if (einfach()) C.enemies.forEach(e => { e.mut = (e.mut || 0) + 1; }); }, turn: () => { C.energy += 1; } },
  verdandis_band: { name: 'Verdandis Brisingband', tier: 'boss', text: '+1 Energie in jedem Zug. Im ersten Zug ziehst du 2 Karten weniger.',
    turn: () => { C.energy += 1; } },
  lokis_fessel: { name: 'Lokis Fessel', tier: 'boss', text: '+1 Energie in jedem Zug. Nach jedem Sieg kommt 1 Zweifel ins Deck.',
    turn: () => { C.energy += 1; }, win: () => { addBallast('zweifel'); } },
  zahltag: { name: 'Wer zahlt, bekommt', tier: 'boss', story: true, text: 'Hast du in einem Zug mindestens 2 Hitze oder 1 LP gezahlt, bekommst du im nächsten Zug +1 Energie.' },   // [Story] Arbeitstitel, E-54. Wirkung in kari-regeln.js
  ymirs_zahn: { name: 'Ymirs Zahn', tier: 'boss', text: 'Jeder Kampf beginnt mit 14 festem Block und Zorn 1.',
    start: () => { C.stoneBlock += klein(14); C.mut += 1; } }
};

// Tränke: drei Plätze. use(target) wirkt sofort im Kampf.
const POTIONS = {
  heilkraut: { name: 'Jons Heilkraut', icon: '❦', text: 'Heile 15 LP.', use: () => heal(15) },
  bernstein: { name: 'Bernstein-Amulett', icon: '◈', text: '14 Block.', use: () => { C.block += 14; } },
  kohle: { name: 'Glühende Kohle', icon: '✹', text: '+2 Energie. Hitze +2.', use: () => { C.energy += 2; addHeat(2); } },
  thurisaz: { name: 'Runenstein Thurisaz', icon: 'ᚦ', text: '20 Schaden an das Ziel.', use: t => { if (t) hitEnemy(t, 20); } },
  frostsalz: { name: 'Frostsalz', icon: '❄', text: 'Das Ziel erhält 5 Frost.', use: t => applyEnemyStatus(t, 'frost', 5) },
  eisenhut: { name: 'Pilzstaub', icon: '☘', text: 'Alle Gegner erhalten 2 Schwäche.', use: () => livingEnemies().forEach(e => applyEnemyStatus(e, 'weak', 2)) },
  met: { name: 'Met der Sippe', icon: '⚱', text: 'Zorn +2.', use: () => { C.mut += 2; } },
  eulenfeder: { name: 'Eulenfeder', icon: '⚚', text: 'Ziehe 3.', use: () => drawCards(3) },
  apfel: { name: 'Gunnars Apfel', icon: '●', story: true, text: 'Heile 25 LP. Ein Apfel vom Baum an der Mulde.', use: () => heal(25) }
};
const POTION_SLOTS = 3;

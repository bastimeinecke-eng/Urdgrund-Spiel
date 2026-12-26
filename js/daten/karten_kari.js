// S-39 (Entwickler, 23.12.2026): Karis 45 Karten in zwei Builds (Trotz, Glut) und die neun Karten, die Bror als Partner leiht.
// Gilt nur für die Geschichte (einfach()), der Winterlauf behält die alten Karten. Entwurf und Messwerte: docs/design/karten_s39/regelwerk.md, Simulator aller vier Völker: tests/s39/.
// Text und Wirkung stehen an einer Stelle: K(id, Name, Kosten, Typ, Text mit {feld}, Felder, Verbesserung, Spruch, Marken)
// Typ: A Angriff, B Block, F Fertigkeit, S Saga · Marken: k Schlüssel, s selten, 1 Startkarte, u ungewöhnlich (baut auf), 2 erst ab Akt II, x für Expertenkombis, h knifflig: nur auf Gnadenlos, z wird nicht mehr angeboten
// vor/nach = Wirkung vor und nach dem Schaden, wert = berechneter Schaden, treffer = Zahl der Treffer. Regeln (Stoß und Schild, Wunden, Hitze und LP als Währung): js/engine/kari-regeln.js
// Hitze und LP sind Währungen, wie Brors fester Block (Entwickler, 24.12.2026): sammeln, dann halten oder ausgeben. „Zahle“ heißt: Wer es nicht hat, kann die Karte nicht spielen (zahlt: { h | lp }).
// Akt I hat nur gewöhnliche Karten, die sich gegenseitig verstärken. Seltene gibt es ab dem Boss von Akt I, sie kosten 2 bis 3 Energie. Messung: tests/s39/waehrung.js, akt2_plan.js.
const KARI39 = {};   // id -> { g: '' Standard | trotz | hitze | stein, m: Marken }
(() => {
  const TYP = { A: 'Angriff', B: 'Block', F: 'Fertigkeit', S: 'Kraft' }, BILD = { k_wieder: 'steinhaut', k_rundum: 'herausreissen', k_loesch: 'gluehender_speer', k_pusten: 'glutatem', b_brocken: 'steinbruch', k_schule: 'torvalds_schule', k_ausholen: 'robbenspeer', k_gabel: 'doppelstoss', k_lehre: 'schildmutter',  k_stoss: 'astrid_schildstoss', k_reihe: 'durchbohren', k_tspeer: 'speerwurf', k_hieb: 'torvalds_wurf',
    k_kern: 'glutkern', k_entf: 'entfesseln', k_welt: 'weltenbrand', k_brand: 'brennendes_herz', k_hammer: 'schmiedeglut', k_dampf: 'tranlampe', k_gschild: 'abkuehlen',
    k_zhieb: 'bohren', k_zaehne: 'eiserne_ruhe', k_blut: 'torvalds_griff', k_anlauf: 'letzter_stoss', k_aua: 'offene_wunde', k_bruell: 'glutschwur', k_lohn: 'halfdans_leder', k_dick: 'torvalds_schule', k_alles: 'kein_zurueck', k_heute: 'brandung', k_weiter: 'aschewind', k_nochda: 'wachstein', k_kraft: 'blosse_haende', k_dreimal: 'lavafaust', k_atemzug: 'geduld', k_stich: 'funkenregen', k_wall: 'glutbasalt', k_schmelz: 'frostbasalt', k_nachglut: 'saatfeuer', k_lauf: 'funkenflug', k_doppelt: 'ambossschlag', k_glutwand: 'harz_siegel', k_ueberkoch: 'sturmflut', k_druck: 'uhrwerk', k_ausbruch: 'schleusenbruch', k_anfassen: 'funkenflug', k_vorschuss: 'zweite_rechnung', b_nein: 'basaltwache', b_grab: 'grabstein', b_fels: 'felswurf', b_sfaust: 'steinfaust', b_beben: 'basaltbeben', b_locker: 'kieselhagel', b_ymir: 'ymirs_knochen', b_drauf: 'bror_schulter' };
  const KURZ = { k_wieder: 'Kriegst du wieder', k_wand: 'Kopf vor Wand', k_zaehne: 'Zähne zusammen', k_lohn: 'Schon wieder', k_alles: 'Alles auf eine', k_erst: 'Jetzt erst recht', k_weh: 'Wehgetan', k_dreimal: 'Links, rechts', k_schule: 'Zehn Jahre', k_entf: 'Entfesseln', k_brand: 'Brandherz', k_schmelz: 'Eisen biegen', k_stich: 'Stichflamme', b_locker: 'War locker', b_drauf: 'Draufgesetzt', b_brocken: 'Ganzer Tisch', k_dann: 'Der, dann der', k_schaufel: 'Schaufel' };
  const NAMEN = ['Astrid', 'Odd', 'Jon', 'Nils', 'Inga', 'Leif', 'Loki', 'Die Frau mit den Kufen'];
  let gruppe = '';
  const zeig = (f, a) => { if (a && f.dmg === undefined) { const d = f.d !== undefined ? f.d : f.b !== undefined ? f.b : f.n; if (d !== undefined && f.dx === undefined && f.a === undefined) f.dmg = d; } if (f.dmg === undefined) { const d = f.dx !== undefined ? f.dx : f.a !== undefined ? f.a : undefined; if (d !== undefined) f.dmg = d; } return f; };
  function K(id, name, cost, typ, text, f, up, spruch, m) {
    m = m || ''; f = f || {}; up = up || {};
    const wer = NAMEN.find(n => spruch && spruch.startsWith(n + ': '));
    const c = Object.assign({ name, cost, type: TYP[typ], faction: gruppe === 'hitze' ? 'funke' : gruppe === 'stein' ? 'jotunn' : 'vanen', rarity: m.includes('s') ? 'rare' : m.includes('u') ? 'uncommon' : m.includes('1') ? 'basis' : 'common', geschichte: true, key: m.includes('k'), bild: BILD[id],
      fl: wer ? '' : spruch || '', zitat: wer ? { wer, text: spruch.slice(wer.length + 2) } : undefined, up: zeig(up, f.wert), text: typeof text === 'function' ? text : c => text.replace(/\{(\w+)\}/g, (_, x) => c[x]) }, zeig(f, f.wert));
    if (typ === 'S') c.power = c.power || id;
    EK_FERTIG[id] = c; if (!CARDS[id]) CARDS[id] = c;   // gleiche IDs wie früher bleiben im Winterlauf, wie sie sind
    KARI39[id] = { g: gruppe, m };
    if (KURZ[id]) c.kurz = KURZ[id];
  }
  const ziel = () => getTarget(), halb = () => G.hp <= maxHpEff() / 2, stein = n => gainStone(n, 0);
  const jeH = n => C ? (n + (C.powers.k_kern || 0)) * C.heat : 0;   // Hitze ist Währung: jede einzelne zählt, mit dem Glutkern eine mehr
  const selbst = n => { const h = G.hp; G.hp = Math.max(1, G.hp - n); C.stats.dmgTaken += h - G.hp; KAMPF_HOOKS.fx({ type: 'selfdmg', v: n }); if (h > G.hp) wunde(); };

  gruppe = '';
  K('speerhieb', 'Speerhieb', 1, 'A', '{dmg} Schaden.', { dmg: 3 }, { dmg: 5 }, 'Erst der Fuß, dann die Esche, dann du.', '1');
  K('schildwall', 'Schildwall', 1, 'B', '{block} Block.', { block: 3 }, { block: 5 }, 'Schild hoch, Kopf runter. Der Rest ist Glück und Holz.', '1');
  K('k_gabel', 'Mistgabel', 1, 'A', '{dmg} Schaden, zweimal. Direkt nach einer Block-Karte: dreimal.', { dmg: 2, treffer: () => C.zuletzt === 'B' ? 3 : 2 }, { dmg: 3 }, 'Früher Mist, heute Plünderer. Kaum ein Unterschied.', '2');
  K('eschenwall', 'Eschenwall', 1, 'B', '{block} Block.', { block: 4 }, { block: 7 }, 'Astrid: Esche splittert nicht. Sie biegt sich und wartet. Wie ich.');
  K('fjordklinge', 'Fjord-Klinge', 1, 'A', '{dmg} Schaden.', { dmg: 4 }, { dmg: 7 }, 'Im Fjord liegen drei davon. Diese hier hat einer wiedergeholt.');
  K('sippentreue', 'Sippentreue', 1, 'F', 'Ziehe {draw}.', { draw: 2 }, { draw: 3 }, 'Nils: Ich schreib alle Namen auf. Dann friert keiner allein.', '2');
  K('k_lehre', 'Astrids Lehre', 2, 'B', '{block} Block. Dein nächster Angriff: +{n} Schaden.', { block: 6, n: 3, nach: c => { C.firstAtkBonus = (C.firstAtkBonus || 0) + c.n; } }, { block: 8, n: 4 }, 'Erst überleben. Dann beleidigt sein.', 'u');
  K('k_wand', 'Kopf durch die Wand', 2, 'A', '{dmg} Schaden. Verliere 1 LP.', { dmg: 9, vor: () => selbst(1) }, { dmg: 12 }, 'Die Wand war auch überrascht.', '2');
  K('k_aufb', 'Aufbäumen', 1, 'B', '{block} Block. Unter halben LP: +{n} Block.', { block: 3, n: 4, nach: c => { if (halb()) gainBlock(c.n); } }, { block: 4, n: 5 }, 'Noch steht er. Schief, aber er steht.', 'z');
  K('k_stoss', 'Schildstoß', 1, 'A', '{b} Block. Dann Schaden = dein Block (ohne festen).', { b: 2, vor: c => gainBlock(c.b), wert: c => C.block + (C.imSpiel ? 0 : c.b) }, { b: 3 }, 'Jon: Astrid schlägt mit dem Schild. Ich nähe hinterher.', 'u');
  K('bannerruf', 'Bannerruf', 1, 'F', 'Deine Angriffe in diesem Zug: +{oath} Schaden. Ziehe 1.', { oath: 2, draw: 1 }, { oath: 3 }, 'Der Stoff ist neu. Die Löcher sind alt.', 'u');
  K('k_ball', 'Schneeball', 0, 'A', '{dmg} Schaden. Will das Ziel angreifen: 1 Schwäche.', { dmg: 1, nach: (c, t) => { if (t && t.hp > 0 && intentDamage(t) > 0) applyEnemyStatus(t, 'weak', 1); } }, { dmg: 3 }, 'Mit Stein drin. Torvald hat es verboten. Torvald hat es gezeigt.', '2');
  K('k_brot', 'Jons Suppe', 1, 'F', 'Heile {heal} LP. Ziehe 1. Einmalig.', { heal: 4, draw: 1, exhaust: true }, { heal: 7 }, 'Jon: Frag nicht, was drin ist. Iss, bevor es fragt.', '2');
  K('k_dann', 'Erst der, dann der', 1, 'A', '{dmg} Schaden. Besiegst du ihn: +1 Energie, ziehe 1.', { dmg: 5, nach: (c, t) => { if (t && t.hp <= 0) { C.energy++; drawCards(1); } } }, { dmg: 7 }, 'Der Plan ist einfach. Der Junge auch.', '2');
  K('nachsetzen', 'Nachsetzen', 1, 'A', '{dmg} Schaden. War schon ein Angriff davor: ziehe 1.', { dmg: 4, nach: () => { if (C.angr > 0) drawCards(1); } }, { dmg: 6 }, 'Wer blutet, sieht nur den Speer. Nicht das Messer.', 'u');
  K('k_reihe', 'Leifs Wurf', 2, 'A', '{dmg} Schaden an alle Gegner. Steht nur einer da: +4.', { dmg: 6, aoe: true, nach: (c, t) => { const l = livingEnemies(); if (l.length === 1) hitEnemy(l[0], 4, true); } }, { dmg: 9 }, 'Leif: Einer fing ihn. Die anderen auch. Schreib das auf, Nils.', '2u');
  K('k_tuer', 'Tür zu!', 2, 'B', '{block} Block. Verlierst du bis zum nächsten Zug keine LP: ziehe dann 2 mehr.', { block: 7, nach: () => { C.tuer = true; } }, { block: 10 }, 'Inga: Es zieht. Und es schießt. In der Reihenfolge ärgert es mich.', '2u');
  K('k_tspeer', 'Torvalds Speer', 2, 'A', '{a} Schaden. Direkt nach einer Block-Karte: {b}.', { a: 10, b: 15, wert: c => C.zuletzt === 'B' ? c.b : c.a }, { a: 13, b: 19 }, 'Er hatte nur den einen. Also musste er treffen.', 's');
  K('k_hieb', 'Erster Hieb', 2, 'S', 'Dein erster Angriff in jedem Zug: +{amount} Schaden.', { amount: 9, nach: c => { C.firstAtkBonus = (C.firstAtkBonus || 0) + c.amount; } }, { amount: 12 }, 'Wer zuerst haut, muss weniger erklären.', 's');
  K('k_atemzug', 'Zweiter Atem', 3, 'S', '+{energy} Energie. Danach in jedem Zug +1 Energie.', { energy: 2 }, { cost: 2 }, '', 's');
  gruppe = 'trotz';
  K('k_dick', 'Dickkopf', 2, 'S', 'Zorn +{mut}. Jedes Mal, wenn du LP verlierst: Zorn +{amount}.', { mut: 2, amount: 1 }, { cost: 1 }, 'Man kann ihn hauen. Man kann ihn nur nicht überzeugen.', 's');
  K('k_erst', 'Jetzt erst recht', 1, 'F', 'Verdopple deinen Zorn (höchstens +{n}). Einmalig.', { n: 4, exhaust: true, nach: c => { C.mut += Math.min(c.n, Math.max(0, C.mut)); } }, { cost: 0 }, 'Sagte er. Dann fragte er, worum es ging.', 'xhu');
  K('k_aua', 'Aua. Noch mal.', 1, 'B', '{block} Block, +1 je Zorn.', { block: 3, blockF: c => c.block + Math.max(0, C.mut) }, { block: 5 }, 'Aua. Gut. Noch mal.', 'u');
  // Zorn (Entwickler, 24.12.2026, vorher Trotz): Karis Zorn heißt Zorn. Gewöhnliche Karten sind Hieb und Schild mit einem Zusatz, aufbauende sind ungewöhnlich. Messung: tests/s39/durchgang.js, zorn_tunen.js
  K('k_zhieb', 'Mit aller Kraft', 1, 'A', 'Zahle 1 LP: {dmg} Schaden.', { dmg: 5, zahlt: { lp: 1 }, vor: () => zahlLP(1) }, { dmg: 8 }, 'Danach musste er sich kurz setzen.');
  K('k_zaehne', 'Zähne zusammenbeißen', 1, 'B', 'Zahle 1 LP: {block} Block.', { block: 7, zahlt: { lp: 1 }, vor: () => zahlLP(1) }, { block: 10 }, 'Man hört es bis zum dritten Schlitten.');
  K('k_anlauf', 'Mit Anlauf', 1, 'A', '{dx} Schaden. Dein Zorn zählt doppelt.', { dx: 3, wert: c => c.dx + Math.max(0, C.mut) }, { dx: 6 }, 'Bremsen hat ihm keiner beigebracht.', 'u');
  K('k_weh', 'Das hat wehgetan', 1, 'A', '{dx} Schaden, +{n} je Wunde.', { dx: 3, n: 2, wert: c => c.dx + c.n * (C.wunden || 0) }, { dx: 5 }, 'Eine Feststellung. Und eine Ankündigung.', 'z');

  K('k_ausholen', 'Weit ausholen', 2, 'A', '{dx} Schaden. Zorn zählt vierfach.', { dx: 5, wert: c => c.dx + 3 * C.mut }, { dx: 8 }, 'Man sah es kommen. Das half nicht.', 'z');   // raus (24.12.2026), bleibt nur für alte Spielstände
  K('k_dreimal', 'Links, rechts, links', 2, 'A', '{dmg} Schaden, dreimal.', { dmg: 2, hits: 3 }, { dmg: 3 }, 'Er wollte noch mal rechts. War keiner mehr da.', '2u');
  K('k_narben', 'Alte Narben', 1, 'S', 'Jedes Mal, wenn du LP verlierst: {amount} Block.', { amount: 3 }, { amount: 4 }, 'Jede hat eine Geschichte. Die meisten sind kurz.', 'z');
  K('k_nochda', 'Bin noch da', 0, 'F', 'Zahle 1 LP: ziehe {draw}.', { draw: 2, zahlt: { lp: 1 }, vor: () => zahlLP(1) }, { draw: 3 }, 'Leider, sagt der Plünderer.', '2u');
  // [Story] Arbeitstitel, die endgültigen Namen und Sprüche kommen mit E-54
  K('k_kraft', 'Ärmel hoch', 1, 'F', 'Zorn +{mut}. Einmalig.', { mut: 2, exhaust: true }, { mut: 3 }, '', '2u');
  K('k_blut', 'Blut und Wille', 0, 'F', 'Zahle 3 LP: Zorn +{mut}. Einmalig.', { mut: 2, exhaust: true, zahlt: { lp: 3 }, vor: () => zahlLP(3) }, { mut: 3 }, '', 'u');
  K('k_weiter', 'Weiter, weiter', 0, 'F', c => `Zahle 1 LP: +1 Energie${c.draw ? ', ziehe 1' : ''}.`, { energy: 1, zahlt: { lp: 1 }, vor: () => zahlLP(1) }, { draw: 1 }, '', '2u');
  K('k_lohn', 'Wird schon wieder', 1, 'S', 'Nach dem Sieg heilst du bis zu {amount} LP, die du in diesem Kampf gezahlt hast.', { amount: 4 }, { amount: 7 }, '', 'u');
  K('k_alles', 'Alles auf eine Karte', 2, 'A', '{dx} Schaden. Dein Zorn zählt dreifach. Danach ist er weg.', { dx: 7, wert: c => c.dx + 2 * Math.max(0, C.mut), nach: () => { C.mut = Math.min(0, C.mut); } }, { dx: 11 }, '', 's');
  K('k_fell', 'Dickes Fell', 1, 'S', 'Dein Zorn zählt auch für alle Block-Karten.{s}', { mut: 0, s: '' }, { mut: 1, s: ' Zorn +1.' }, 'Es ist kein Fell. Es sind drei Mäntel und ein Vorsatz.', 'hu');
  K('k_bruell', 'Brüllen', 1, 'F', 'Zorn +1. Alle Gegner {weak} Schwäche. Ziehe 1.', { mut: 1, weak: 1, weakAll: true, draw: 1 }, { weak: 2 }, 'Kein Wort. Trotzdem hat es jeder verstanden.', 'u');
  K('k_heute', 'Nicht heute', 2, 'F', 'Bis zu deinem nächsten Zug fällst du nicht unter 1 LP. Zorn +{mut}. Einmalig.', { mut: 5, exhaust: true, nach: () => { C.heute = true; } }, { cost: 1 }, 'Der Tod war da. Er kommt später wieder.', 's');
  K('k_schule', 'Zehn Jahre Übung', 2, 'S', 'Sofort und zu Beginn jedes Zuges: Zorn +1.', { mut: 1 }, { cost: 1 }, 'Der Griff stimmte längst.', 'sh');
  // Vier schlichte Karten mehr (Entwickler, 24.12.2026: Heißes Eis kam in jeder zweiten Glut-Belohnung). Werte: Spieldesigner. [Story] Namen und Sprüche sind Arbeitstexte
  K('k_wieder', 'Das kriegst du wieder', 1, 'A', '{dx} Schaden. Hat dich zuletzt ein Gegner verletzt: +{n}.', { dx: 4, n: 3, wert: c => c.dx + (C.lpweg ? c.n : 0) }, { dx: 6, n: 4 }, 'Er vergisst viel. Das nicht.');
  K('k_rundum', 'Um sich schlagen', 1, 'A', 'Zahle 1 LP: {dmg} Schaden an alle Gegner.', { dmg: 4, aoe: true, zahlt: { lp: 1 }, vor: () => zahlLP(1) }, { dmg: 6 }, 'Einer davon war der Zaun.');
  gruppe = 'hitze';
  K('k_kern', 'Glutkern', 2, 'S', 'Hitze +{heat}. Bei deinen Glut-Karten zählt jede Hitze 1 mehr.', { heat: 3 }, { cost: 1 }, 'Er schläft nie. Er wartet nur leiser.', 's');
  K('urdfunke', 'Urd-Funke', 2, 'A', c => `${c.dmg} Schaden, ignoriert Block.${c.heat ? ` Hitze +${c.heat}.` : ''}`, { dmg: 8, durchBlock: true, heat: 2 }, { dmg: 11 }, 'Loki hat ihn geklaut. Kari hat ihn geerbt.', 'z');
  K('k_hammer', 'Hammer und Amboss', 2, 'S', 'Ziehe 1. Dein erster Angriff in jedem Zug: Hitze +1. Jeder Block zahlt 1 Hitze für {n} Block mehr.', { draw: 1, n: 6 }, { cost: 1 }, 'Odd: Heiß machen, draufhauen, abkühlen. Mehr ist Schmieden nicht.', 's');
  K('glutstoss', 'Glutstoß', 1, 'A', '{dx} Schaden, +1 je Hitze.', { dx: 5, wert: c => c.dx + jeH(1) }, { dx: 8 }, 'Der Schnee ging zuerst.', 'u');
  K('funkenmesser', 'Funkenmesser', 1, 'A', '{dmg} Schaden. Hitze +1.', { dmg: 3, heat: 1 }, { dmg: 6 }, 'Zum Brotschneiden zu heiß. Haben wir probiert.');
  K('k_gschild', 'Heißes Eis', 1, 'B', '{block} Block. Hitze +1.', { block: 3, heizt: 1, nach: () => addHeat(1) }, { block: 6 }, 'Es tropft, aber es hält.');
  K('funkenschild', 'Funkenschild', 1, 'B', '{block} Block, +1 je Hitze (höchstens 8).', { block: 5, blockF: c => c.block + Math.min(8, jeH(1)) }, { block: 8 }, 'Wer ihn anfasst, lässt schnell wieder los.', 'u');
  K('waermeblase', 'Wärmeblase', 0, 'B', 'Zahle 2 Hitze: {block} Block.', { block: 7, zahlt: { h: 2 }, vor: () => zahlHitze(2) }, { block: 10 }, 'Jon: So war Frühling. Nur größer.');
  K('daempfen', 'Funke dämpfen', 0, 'F', c => `Zahle 2 Hitze: +1 Energie${c.draw ? ', ziehe 1' : ''}.`, { energy: 1, zahlt: { h: 2 }, vor: () => zahlHitze(2) }, { draw: 1 }, 'Tief atmen. An Schnee denken. Davon gibt es genug.', 'u');
  K('k_loesch', 'Abschrecken', 1, 'B', 'Zahle 1 Hitze: {block} Block.', { block: 7, zahlt: { h: 1 }, vor: () => zahlHitze(1) }, { block: 10 }, 'Es zischt. Dann ist es hart. Er auch.');
  K('k_pusten', 'Pusten', 0, 'F', 'Hitze +{heat}. Dein nächster Angriff: +{n} Schaden.', { heat: 1, n: 2, nach: c => { C.firstAtkBonus = (C.firstAtkBonus || 0) + c.n; } }, { n: 4 }, 'Jon: So hab ich dir die Suppe gekühlt. Bei dir geht es andersrum.');
  K('k_dampf', 'Dampf ablassen', 0, 'F', 'Zahle 1 Hitze: ziehe {draw}.', { draw: 2, zahlt: { h: 1 }, vor: () => zahlHitze(1) }, { draw: 3 }, '', 'u');
  K('herzofen', 'Herzofen', 1, 'B', '{g} Block, +2 je Hitze (höchstens {h}).', { g: 3, h: 8, blockF: c => c.g + Math.min(c.h, jeH(2)) }, { g: 5, h: 10 }, 'Andere haben ein Herz. Er heizt.', 'u');
  K('k_entf', 'Funke entfesseln', 1, 'A', 'Zahle 3 Hitze: {dmg} Schaden.', { dmg: 14, zahlt: { h: 3 }, vor: () => zahlHitze(3) }, { dmg: 19 }, 'Danach lag im ganzen Tal kein Schnee. Und kein Feind.', 'u');
  K('kohlenatem', 'Kohlenatem', 1, 'F', 'Hitze +{heat}. Ziehe 1.', { heat: 2, draw: 1 }, { heat: 3 }, 'Einatmen. Ausatmen. Bitte nicht in Richtung der Zelte.', 'u');
  K('k_welt', 'Weltenbrand', 2, 'A', 'Zahle 5 Hitze: {dmg} Schaden an alle Gegner.', { dmg: 30, aoe: true, zahlt: { h: 5 }, vor: () => zahlHitze(5) }, { dmg: 40 }, 'So hat es angefangen. So hört es auf.', 's');
  K('k_brand', 'Brennendes Herz', 2, 'S', 'Hitze +{heat}. Jedes Mal, wenn du Hitze zahlst: {amount} Schaden an alle Gegner.', { heat: 2, amount: 4 }, { amount: 6 }, 'Es tut nicht mehr weh. Das ist das Beunruhigende.', 's');
  // Umbau 1.4 (Entwickler, 25.12.2026): Hitze ist knapp und wird gezahlt, wie die Sterne des Regenten in Slay the Spire 2. [Story] Namen und Sprüche sind Arbeitstexte
  K('k_stich', 'Stichflamme', 0, 'A', 'Zahle 2 Hitze: {dmg} Schaden.', { dmg: 9, zahlt: { h: 2 }, vor: () => zahlHitze(2) }, { dmg: 13 }, 'Kurz. Hell. Vorbei.');
  K('k_wall', 'Schildglut', 1, 'A', 'Schaden = dein Block. Zahlt bis zu 2 Hitze: je +{n} Schaden.', { n: 4, wert: c => C.block + C.stoneBlock + c.n * Math.min(2, C.heat), nach: () => zahlHitze(Math.min(2, C.heat)) }, { n: 6 }, 'Astrid: Der Schild ist heiß. Gut. Dann behalten sie ihn nicht.', 'u');
  K('k_schmelz', 'Eisen biegen', 1, 'F', 'Zahle 2 Hitze: verdopple deinen Block.{z}', { z: '', zahlt: { h: 2 }, vor: () => zahlHitze(2), nach: c => { gainBlock(C.block); if (c.draw) drawCards(c.draw); } }, { z: ' Ziehe 1.' }, 'Odd: Kalt bricht es. Heiß macht es, was du willst.', 'u');
  K('k_nachglut', 'Nachglühen', 1, 'S', 'Zu Beginn jedes Zuges: Hitze +{amount}.', { amount: 1 }, { cost: 0 }, 'Das Feuer ist aus. Sagt das Feuer.', 'u');
  K('k_doppelt', 'Heißes Eisen', 1, 'A', '{dmg} Schaden. Direkt nach einer Block-Karte: Hitze +2.', { dmg: 5, nach: () => { if (C.zuletzt === 'B') addHeat(2); } }, { dmg: 8 }, 'Schmiede, solange es zischt.');
  // Halten: Diese Karten belohnen, wer Hitze liegen lässt. Risiko: Diese Karten borgen Hitze und nehmen etwas dafür
  K('k_glutwand', 'Glutwand', 1, 'B', '{block} Block. Hast du mindestens 4 Hitze: {n} mehr.', { block: 5, n: 5, blockF: c => c.block + (C && C.heat >= 4 ? c.n : 0) }, { block: 7, n: 7 }, 'Wer friert, stellt sich dahinter. Wer angreift, davor.');
  K('k_ueberkoch', 'Überkochen', 1, 'A', '{dmg} Schaden an alle Gegner. Hast du mindestens 4 Hitze: doppelt.', { dmg: 5, aoe: true, wert: c => c.dmg * (C && C.heat >= 4 ? 2 : 1) }, { dmg: 7 }, 'Jon: Deckel drauf, hab ich gesagt.', 'u');
  K('k_druck', 'Unter Druck', 1, 'S', 'Endet dein Zug mit mindestens 4 Hitze: {amount} Schaden an alle Gegner.', { amount: 5 }, { amount: 7 }, 'Odd: Wenn es pfeift, geht man weg.', 'u');
  K('k_ausbruch', 'Alles raus', 1, 'A', 'Zahle alle Hitze: je {n} Schaden.', { n: 5, zahlt: { h: 1 }, wert: c => c.n * (C ? C.heat : 0), nach: () => zahlHitze(C.heat) }, { n: 7 }, 'Danach war es still. Und sehr dunkel.', 's');
  K('k_anfassen', 'Nicht anfassen', 0, 'F', 'Verliere 2 LP. Hitze +{heat}.', { heat: 3, vor: () => selbst(2) }, { heat: 4 }, 'Er hat es angefasst.');
  K('k_vorschuss', 'Geborgte Glut', 0, 'F', 'Hitze +{heat}. Im nächsten Zug ziehst du 1 Karte weniger.', { heat: 2, nach: () => { C.drawMalus += 1; } }, { heat: 3 }, 'Loki: Zahl es zurück, wann du willst. Morgen, zum Beispiel.', 'u');
  gruppe = 'stein';
  K('b_nein', 'Nein.', 1, 'B', '{n} festen Block. In diesem Zug keine Angriffe mehr.', { n: 6, nach: c => { stein(c.n); C.ruhig = true; } }, { n: 9 }, 'Nein.', '');
  K('b_grab', 'Grabstein', 1, 'B', '{n} festen Block. Er bleibt auch im nächsten Zug liegen.', { n: 4, nach: c => stein(c.n) }, { n: 6 }, 'Der Name fehlt noch. Nur Geduld.');
  K('b_ymir', 'Ymirs Knochen', 1, 'B', '{n} festen Block, dann verdopple ihn. Einmalig.', { n: 3, exhaust: true, nach: c => { stein(c.n); stein(C.stoneBlock); } }, { n: 5 }, 'Aus so etwas ist die Welt gemacht. Man merkt es.', 's');
  K('b_drauf', 'Aus Versehen draufgesetzt', 1, 'A', 'Zahle allen Block. Schaden = bezahlter Block + {n}.', { n: 3, wert: c => C.stoneBlock + C.block + c.n, nach: () => { C.stoneBlock = 0; C.block = 0; } }, { n: 6 }, 'Oh.', 'u');
  K('b_fels', 'Felswurf', 1, 'A', '{dmg} Schaden. {n} festen Block.', { dmg: 3, n: 2, nach: c => stein(c.n) }, { dmg: 5, n: 3 }, 'Hinter dem Loch, wo der Fels war, sitzt er jetzt.');
  K('b_sfaust', 'Steinfaust', 1, 'A', '{dmg} Schaden. Du bekommst so viel festen Block, wie sie beim Ziel zerschlägt (mindestens {n}).', { dmg: 4, n: 1, vor: (c, t) => { C.faust = t ? t.block : 0; }, nach: (c, t) => stein(Math.max(c.n, C.faust - (t ? t.block : 0))) }, { dmg: 6, n: 2 }, 'Er hat sie nicht geballt. Die ist so.', 'u');
  K('b_beben', 'Basalt-Beben', 1, 'A', '{d} Schaden, + dein fester Block. Danach verlierst du die Hälfte davon.', { d: 3, wert: c => c.d + C.stoneBlock, nach: () => { C.stoneBlock = Math.ceil(C.stoneBlock / 2); } }, { d: 5 }, 'Er hat aufgestampft, weil ihm kalt war.', 'u');
  K('b_brocken', 'Der ganze Tisch', 2, 'A', '{dx} Schaden. Zahle bis zu 5 Block: je +2 Schaden.', { dx: 7, wert: c => c.dx + 2 * Math.min(5, C.stoneBlock + C.block), nach: () => { const n = Math.min(5, C.stoneBlock + C.block), a = Math.min(C.block, n); C.block -= a; C.stoneBlock -= n - a; } }, { dx: 10 }, 'Mit Geschirr. Inga redet seitdem nicht mit ihm.', 'u');
  K('b_locker', 'Der hier war locker', 1, 'B', '{n} festen Block. {d} Schaden an das Ziel.', { n: 3, d: 2, nach: c => { stein(c.n); const t = ziel(); if (t) hitEnemy(t, c.d, true); } }, { n: 5, d: 3 }, 'Stand vierzig Jahre. Bis Bror sich anlehnte.', '');
  // Runas Karte passt zu beiden Decks: Sie nimmt Zorn oder Hitze heraus und macht Block daraus. So hält man Kari unter 8 Zorn
  const rz = () => C ? Math.min(2, Math.max(0, C.mut) || C.heat) : 0;
  for (const id of ['gef_runa']) EK_FERTIG[id] = Object.assign({}, CARDS[id], { heat: undefined, block: 4, n: 4, blockF: c => c.block + c.n * rz(), nach: () => { const n = rz(); if (C.mut > 0) C.mut -= n; else C.heat -= n; }, up: { block: 6, n: 5 }, text: c => `${c.block} Block. Nimmt bis zu 2 Zorn (oder Hitze): je ${c.n} Block mehr.` });
})();

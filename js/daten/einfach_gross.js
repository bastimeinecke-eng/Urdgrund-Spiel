// Große Kartenansicht der Geschichte (Entwickler, 23.12.2026: „Wenn ich die Karten groß mache, steht das Gleiche drauf, da müssen mehr Infos drauf“).
// tut = was passiert, in ganzen Sätzen · wann = wofür die Karte gut ist · passt = womit sie zusammen stark wird. Zahlen kommen immer aus c, nie fest.
// Karten ohne Eintrag zeigen weiter den Kartentext und die Begriffe.
const nochHeiss = () => typeof kann === 'function' && kann('hitze');
const EG_GROSS = {
  speerhieb: { tut: c => `Du stichst einmal zu und machst ${c.dmg} Schaden.`, wann: 'Dein Grundangriff. Schwache Karten wie diese kannst du später abgeben oder verbessern.' },
  schildwall: { tut: c => `Du bekommst ${c.block} Block. Er fängt Schaden ab und verfällt, wenn dein nächster Zug beginnt.`, wann: 'Wenn der Gegner gleich angreift (⚔ über ihm). Block auf Vorrat bringt nichts.' },
  torvalds_wurf: { tut: c => `Du machst ${c.dmg} Schaden, und der Speer bleibt stecken. Ab dann trifft jeder deiner Angriffe diesen Gegner für 2 mehr.`, wann: 'Früh im Zug, vor deinen anderen Angriffen. Am besten auf den zähesten Gegner.', passt: 'Herausreißen und Doppelstoß.' },
  herausreissen: { tut: c => `Du machst ${c.dmg} Schaden. Steckt der Speer, ziehst du ihn heraus: ${c.reiss} Schaden mehr, dazu 2 für jeden Zug, den er steckte, und 3 Block.`, wann: 'Lass den Speer erst zwei, drei Züge stecken. Je länger du wartest, desto härter der Treffer.', passt: 'Torvalds Wurf, Weiter Wurf und Tiefer.' },
  gef_astrid: { tut: c => `Astrid stellt sich vor dich: ${c.block} Block. Spielst du sie nicht, bleibt sie auf deiner Hand.`, wann: 'Heb sie auf, bis der große Treffer kommt.' },
  gef_bror: { tut: c => `Bror schlägt für ${c.dmg} zu und gibt dir ${c.stone} festen Block, der liegen bleibt.`, wann: 'Fast immer gut. Er greift an und schützt dich zugleich.', passt: 'Steinfaust und Basalt-Beben.' },
  gef_odr: { tut: c => `Odd zieht dir ${c.draw} Karten und gibt dir ${c.energy} Energie zurück. Danach ist er für diesen Kampf fertig.`, wann: 'In dem Zug, in dem du viel auf einmal spielen willst.' },
  gef_runa: { tut: c => `Runa gibt dir ${c.block} Block. Für jeden Zorn, den sie dir nimmt (höchstens 2), noch einmal ${c.n || 4}. Hast du keinen Zorn, nimmt sie Hitze.`, wann: 'Wenn du deinen Zorn nicht zum Loslassen brauchst und ein schwerer Schlag kommt.' },
  gef_freja: { tut: c => `Freya trifft alle Gegner für ${c.dmg}.`, wann: 'Gegen zwei oder mehr Gegner.' },
  doppelstoss: { tut: c => `Du triffst zweimal für je ${c.dmg}, zusammen ${c.dmg * 2}.`, wann: 'Alles, was deine Angriffe stärker macht, zählt hier doppelt.', passt: 'Einem steckenden Speer: Dann sind es zweimal 2 mehr.' },
  schildmutter: { tut: c => `Du bekommst ${c.block} Block auf einmal.`, wann: 'Gegen schwere Schläge. Gegen kleine Treffer reicht ein Schildwall.' },
  speerwurf: { tut: c => `Du machst ${c.dmg} Schaden, und der Speer bleibt stecken.`, wann: 'Wie Torvalds Wurf, nur stärker.', passt: 'Herausreißen und Nachsetzen.' },
  blosse_haende: { tut: c => `Du bekommst ${c.block} Block. Solange der Speer steckt, sind es ${c.block + c.steckBlock}.`, wann: 'Damit du den Speer in Ruhe stecken lassen kannst.', passt: 'Jedem Speerwurf.' },
  bohren: { tut: c => `Der steckende Speer zählt sofort ${c.n} ${c.n > 1 ? 'Züge' : 'Zug'} länger, und du ziehst 1 Karte.`, wann: 'Direkt vor dem Herausreißen. Ohne steckenden Speer ziehst du nur eine Karte.', passt: 'Herausreißen und Bis ans Heft.' },
  durchbohren: { tut: c => `Du triffst alle Gegner für ${c.dmg}, und der Speer bleibt in deinem Ziel stecken.`, wann: 'Als Auftakt gegen mehrere Gegner.', passt: 'Herausreißen.' },
  letzter_stoss: { tut: c => `Du machst ${c.dmg} Schaden. Steckt der Speer, kommen ${c.reiss} dazu und ${c.jeZug} für jeden Zug, den er steckte.`, wann: 'Der Schlusspunkt deines Speer-Decks. Geduld zahlt sich hier am meisten aus.', passt: 'Tiefer und Offene Wunde.' },
  offene_wunde: { tut: c => `Ab jetzt verliert der Gegner, in dem der Speer steckt, zu Beginn jedes deiner Züge ${c.amount} LP.`, wann: 'Früh spielen und den Speer stecken lassen.' },
  entfesseln: { tut: c => `Du gibst deine ganze Hitze auf einmal ab: ${c.mult} Schaden für jeden Punkt.`, wann: 'Kurz bevor du verbrennst. So wird die Gefahr zum Angriff.', passt: 'Funkenmesser und Glutstoß.' },
  weltenbrand: { tut: c => `Alle Gegner bekommen ${c.dmg} Schaden und ${c.heatMult} mehr für jeden Punkt Hitze. Danach bist du kalt.`, wann: 'Gegen Gruppen, so heiß wie möglich.' },
  glutkern: { tut: () => 'Ab jetzt wirst du in jedem Zug um 1 heißer. Glühst du dabei, machen alle deine Angriffe dauerhaft 1 Schaden mehr.', wann: 'Früh in langen Kämpfen. Du brauchst Karten, die dich kühlen.', passt: 'Funke dämpfen und Wärmeblase.' },
  basaltwache: { tut: c => `Du bekommst ${c.stone} festen Block. Er bleibt liegen, bis ihn jemand wegschlägt.`, wann: 'Auch in ruhigen Zügen. Anders als normaler Block geht hier nichts verloren.', passt: 'Steinfaust und Basalt-Beben.' },
  felswurf: { tut: c => `Du machst ${c.dmg} Schaden und bekommst ${c.stone} festen Block.`, wann: 'Fast immer. Du greifst an und baust dabei deinen Wall.' },
  steinfaust: { tut: c => `Du machst ${c.dmg} Schaden und dazu so viel wie die Hälfte deines festen Blocks. Der Block bleibt dir erhalten.`, wann: 'Sobald ein paar Punkte fester Block liegen.', passt: 'Basalt-Wache und Steinhaut.' },
  steinhaut: { tut: c => `Du bekommst auf einmal ${c.stone} festen Block.`, wann: 'In einem ruhigen Zug, bevor es ernst wird.', passt: 'Basalt-Beben.' },
  basaltbeben: { tut: () => 'Dein ganzer Block und dein fester Block werden zu Schaden. Danach ist die Hälfte deines festen Blocks weg.', wann: 'Erst aufbauen, dann zuschlagen. Je mehr Block liegt, desto härter.', passt: 'Steinhaut und Schildwall.' },
  ahnengeduld: { tut: c => `Du bekommst sofort und ab jetzt in jedem Zug ${c.amount} festen Block.`, wann: 'So früh wie möglich. Die Karte wirkt den ganzen Kampf.', passt: 'Steinfaust.' },
  gluehender_speer: { tut: c => `Du machst ${c.dmg} Schaden, wirst um ${c.heat} heißer, und der Speer bleibt stecken. Glühst du, trifft er für ${c.dmg + c.hotDmg}.`, wann: 'Verbindet Speer und Hitze.' },
  glutbasalt: { tut: c => `Du bekommst ${c.base} festen Block und für jeden Punkt Hitze 1 dazu. Danach kühlst du um 1 ab.`, wann: 'Verbindet Hitze und Stein. Heiß ist sie doppelt so gut.' },
  steinspitze: { tut: c => `Du bekommst ${c.stone} festen Block. Steckt der Speer, sind es ${c.stone + c.steckStone}.`, wann: 'Verbindet Speer und Stein.' },
  uhrwerk: { tut: c => `Du bekommst ${c.energy} Energie und ziehst ${c.draw} ${c.draw > 1 ? 'Karten' : 'Karte'}. Danach ist die Karte für diesen Kampf weg.`, wann: 'Immer. Sie kostet nichts und macht deinen Zug größer.' },
  grauhuf: { tut: c => `Du ziehst ${c.draw} Karten und bekommst ${c.block} Block. Die Karte bleibt auf der Hand, bis du sie brauchst.`, wann: 'Heb sie für den Zug auf, in dem dir die richtige Karte fehlt.' },
  schlupfloch: { tut: c => `Du machst ${c.dmg} Schaden und bekommst ${c.block} Block. Es kostet keine Energie.`, wann: 'Immer, wenn sie auf der Hand liegt. Den Preis fordert Loki später.' }
};

// S-39: Zu Karis neuen Karten steht oben der Kartentext selbst, darunter wann sie sich lohnt und was dazu passt.
Object.entries({
  k_gabel: ['Gleich nach einer Block-Karte: Dann macht der erste Stich 2 mehr. Jeder Zorn zählt zweimal.', 'Schildstoß und Schildwall'],
  eschenwall: ['Wenn mehr Schaden droht, als ein Schildwall hält.', 'Schildstoß'],
  fjordklinge: ['Immer besser als ein Speerhieb.', 'Rundschlag'],
  sippentreue: ['Zuerst spielen, dann entscheiden.', 'Jedem Deck'],
  k_lehre: ['Zuerst im Zug: Der Bonus wartet auf deinen nächsten Angriff.', 'Torvalds Speer und Links, rechts, links'],
  k_wand: ['Wenn der Gegner sich hinter viel Block versteckt.', 'Zorn'],
  k_wieder: ['Zuletzt im Zug, wenn du vorher LP bezahlt hast. Die Wunden zählen trotzdem.', 'Aufgekratzt und Strichliste'],
  k_aufb: ['Wenn es eng wird: Unter halben LP hält sie mehr als doppelt so viel.', 'Trotz'],
  k_stoss: ['Erst Block sammeln, dann stoßen. Danach ist der Block weg: am besten, wenn der Gegner gerade nicht zuschlägt.', 'Funkenschild und Grabstein'],
  k_rund: ['Direkt vor deinem stärksten Angriff auf einen Gegner, wenn mehrere stehen. Trifft der Angriff schon alle, gibt es nur den Bonus.', 'Funke entfesseln, Alles raus und Mit Anlauf'],
  k_wette: ['Wenn der Block den ganzen Angriff abfängt. Sonst sind die 2 LP weg.', 'Alte Narben und Schildstoß'],
  k_faust: ['Als letzte Karte, nachdem du schon LP bezahlt hast.', 'Bin noch da, Aufgekratzt und Ärmel hoch'],
  k_gluehend: ['Früh. Danach ist zu viel Block nie verschenkt.', 'Heißes Eis, Glutwand und Herzofen'],
  bannerruf: ['Vor zwei oder drei Angriffen im selben Zug.', 'Funkenmesser und Links, rechts, links'],
  k_ball: ['Immer. Sie kostet nichts, und wer angreifen will, trifft danach schwächer.', 'Allem'],
  k_brot: ['In einem ruhigen Zug, wenn dir LP fehlen.', 'Zorn'],
  k_dann: ['Auf den Gegner, der gleich fällt. Dann geht dein Zug weiter.', 'Fjord-Klinge'],
  nachsetzen: ['Als zweiter Angriff im Zug.', 'Funkenmesser und Schneeball'],
  k_reihe: ['Gegen zwei oder mehr Gegner, aber auch allein ein harter Wurf.', 'Bannerruf'],
  k_tuer: ['Wenn sie den ganzen Angriff abfängt. Dann ziehst du im nächsten Zug 2 mehr.', 'Schildstoß'],
  k_tspeer: ['Immer direkt nach einer Block-Karte.', 'Allen Block-Karten'],
  k_hieb: ['So früh wie möglich, sie wirkt den ganzen Kampf.', 'Links, rechts, links und Funkenmesser'],
  k_fell: ['Früh. Danach wird jeder Schildwall mit deinem Zorn dicker.', 'Dickkopf, Brüllen und allen Block-Karten.'],
  k_flug: ['Früh. Danach lohnt sich jede Karte, die nichts kostet.', 'Dampf ablassen, Pusten und Lauffeuer'],
  k_lauf: ['Als letzte Karte im Zug.', 'Funkenflug und allen Karten, die nichts kosten'],
  k_decke: ['In einem Zug, in dem du nicht angreifen musst. Ab 3 Hitze lohnt es sich.', 'Alles raus und Weltenbrand'],
  k_durch: ['Direkt vor deiner teuersten Glut-Karte.', 'Weltenbrand, Alles raus und Funke entfesseln'],
  k_hammer: ['Früh. Danach heizen auch Speerhieb und Mistgabel, und jeder Block kühlt mit Gewinn.', 'Allen einfachen Karten.'],
  k_dick: ['So früh wie möglich. Danach macht dich jede Wunde zorniger.', 'Mit aller Kraft und Zähne zusammenbeißen.'],
  k_erst: ['Wenn du schon ein paar Punkte Zorn hast.', 'Dickkopf und Brüllen.'],
  k_aua: ['Mit Zorn wird sie zu einer Mauer.', 'Blut und Wille und Brüllen.'],
  k_zaehne: ['Viel Block für einen Tropfen Blut.', 'Aua. Noch mal. und Wird schon wieder.'],
  k_weh: ['Spät im Kampf, wenn du viele Wunden hast.', 'Weiter, weiter und Bin noch da.'],
  k_ausholen: ['Wenn dein Zorn hoch ist. Er zählt hier vierfach.', 'Dickkopf und Jetzt erst recht.'],
  k_dreimal: ['Sobald du Zorn hast: Er zählt bei jedem der drei Schläge.', 'Blut und Wille und Ärmel hoch.'],
  k_narben: ['Früh. Danach bringt jede Wunde auch Schutz.', 'Weiter, weiter und Bin noch da.'],
  k_schorf: ['Mitten im Kampf, wenn du schon ein paar Wunden hast.', 'Bin noch da und Aufgekratzt.'],
  k_kratz: ['Immer. Sie kostet keine Energie und bringt eine Wunde.', 'Alte Narben und Wundfieber.'],
  k_fieber: ['So früh wie möglich. Danach trifft jede Wunde alle Gegner.', 'Aufgekratzt, Bin noch da und Mit aller Kraft.'],
  k_liste: ['Als Abschluss, ab fünf Wunden.', 'Allen Karten, die LP kosten.'],
  k_nochda: ['Zuerst im Zug: neue Karten und gleich eine Wunde.', 'Alte Narben und Das hat wehgetan.'],
  k_bruell: ['Früh im Kampf, oder wenn gleich mehrere Gegner angreifen.', 'Mit Anlauf'],
  k_heute: ['In dem Zug, den du sonst nicht überlebst.', 'Dickkopf'],
  k_schule: ['So früh wie möglich, sie wächst jeden Zug.', 'Links, rechts, links'],
  k_kraft: ['Früh. Zorn gilt für den ganzen Kampf.', 'Links, rechts, links und Aua. Noch mal.'],
  k_zhieb: ['Wenn der Gegner fallen muss. Einen LP bist du los.', 'Wird schon wieder.'],
  k_anlauf: ['Sobald du Zorn hast. Er zählt hier doppelt.', 'Blut und Wille und Brüllen.'],
  k_gschild: ['Wenn du blocken und trotzdem wärmer werden willst.', 'Glutstoß und Herzofen.'],
  k_blut: ['Früh, solange du genug LP hast.', 'Mit Anlauf und Aua. Noch mal.'],
  k_weiter: ['Wenn dir für den großen Zug eine Energie fehlt.', 'Alte Narben und Das hat wehgetan.'],
  k_lohn: ['Gleich zu Beginn. Danach ist alles, was du zahlst, nur geliehen.', 'Allen Karten, die mit LP zahlen.'],
  k_alles: ['Als Schlusspunkt, nach vielen Wunden.', 'Allen Karten, die mit LP zahlen.'],
  k_atemzug: ['So früh wie möglich in langen Kämpfen.', 'Teuren Karten.'],
  k_dampf: ['Wenn du heiß bist und die richtige Karte fehlt.', 'Kohlenatem und Funkenmesser.'],
  k_kern: ['So früh wie möglich. Danach zählt jede Flamme doppelt so viel oder mehr.', 'Glutstoß, Herzofen und Weltenbrand.'],
  urdfunke: ['Wenn ein Gegner sich hinter Block versteckt.', 'Funke entfesseln.'],
  glutstoss: ['Erst aufheizen, dann zustoßen.', 'Kohlenatem und Funkenmesser.'],
  funkenmesser: ['Fast immer: Schaden, und du wirst wärmer.', 'Glutstoß und Funke entfesseln.'],
  funkenschild: ['Wenn du heiß bleiben und trotzdem blocken willst.', 'Kohlenatem.'],
  waermeblase: ['Wenn du zu heiß bist: Du kühlst ab und bekommst Block dafür.', 'Kohlenatem.'],
  daempfen: ['Macht aus zwei Flammen einen längeren Zug.', 'Kohlenatem und Funkenmesser.'],
  herzofen: ['Bei Hitze 4 sind das 11 Block. Kalt bringt sie wenig.', 'Kohlenatem.'],
  k_entf: ['Wenn du drei Hitze übrig hast und einer fallen soll.', 'Kohlenatem und Funkenmesser'],
  kohlenatem: ['Zu Beginn eines Zuges, damit die Karten danach stärker sind.', 'Glutstoß, Herzofen und Funke entfesseln.'],
  k_welt: ['Gegen Gruppen, so heiß wie möglich.', 'Kohlenatem'],
  k_brand: ['Danach darfst du dich verbrennen, so oft du willst.', 'Kohlenatem und Funkenmesser'],
  b_nein: ['Als letzte Karte im Zug: Danach kannst du nicht mehr angreifen.', 'Basalt-Beben im nächsten Zug'],
  b_grab: ['Auch in ruhigen Zügen. Er bleibt liegen, bis ihn jemand wegschlägt.', 'Basalt-Beben'],
  b_fels: ['Fast immer. Du greifst an und baust dabei deinen Wall.', 'Allem'],
  b_sfaust: ['Auf einen Gegner, der sich hinter Block versteckt. Sein Block wird deiner.', 'Der ganze Tisch'],
  b_beben: ['Erst aufbauen, dann zuschlagen.', 'Nein. und Grabstein'],
  b_locker: ['Fast immer, sie macht beides.', 'Basalt-Beben'],
  b_drauf: ['Wenn dir gerade kein Angriff droht. Dein ganzer Block ist danach weg.', 'Tür zu! und Nein.'],
  b_brocken: ['Wenn du mindestens 5 Block hast.', 'Grabstein und Felswurf'],
  b_ymir: ['Wenn schon etwas fester Block liegt.', 'Basalt-Beben'],
}).forEach(([id, x]) => { EG_GROSS[id] = { tut: c => kwMark(c.text(c)), wann: x[0], passt: x[1] + (/[.!]$/.test(x[1]) ? '' : '.') }; });

// ---------- „Gerade jetzt“: was die Karte in diesem Augenblick bewirken würde ----------
function geradeJetzt(c) {
  if (typeof C === 'undefined' || !C || C.over || c.unplayable) return '';
  const S = [], t = getTarget(), fehlt = cardCost(c) - C.energy;
  if (fehlt > 0) S.push(`Dir ${fehlt === 1 ? 'fehlt' : 'fehlen'} ${fehlt} Energie.`);
  if (c.type === 'Angriff' && t) {
    const liste = c.aoe || C.nextAoe ? livingEnemies() : [t];
    S.push(liste.map(e => { const roh = previewDamage(c, e), blk = vorschauBlock(c, e), d = Math.max(0, roh - blk); return `${e.name}: ${d >= e.hp ? `${d} Schaden, <b>das besiegt ihn</b>` : `${d} Schaden, bleiben ${e.hp - d} LP`}${blk > 0 && roh > 0 ? ` (${Math.min(blk, roh)} fängt sein Block ab)` : ''}`; }).join('. ') + '.');
  }
  const pb = previewBlock(c), b = pb.block + pb.stone;
  if (b > 0) { const droht = netIncoming(), hilft = (purgeComing() ? 0 : pb.block) + pb.stone, rest = Math.max(Math.min(droht, pierceDamage()), droht - hilft);
    S.push(droht > 0 ? `Dir drohen ${droht} Schaden, danach noch ${Math.max(0, rest)}.` : pb.stone ? 'Es droht kein Schaden, aber fester Block bleibt liegen.' : 'Es droht kein Schaden, der Block wäre verschenkt.'); }
  const hz = (c.heat || 0) + (c.heizt || 0) - (c.zahlt && c.zahlt.h || 0);
  if (hz && kann('hitze')) { const n = Math.max(0, Math.min(heatMax(), C.heat + hz)); S.push(`Hitze ${C.heat} → ${n}${n >= overheatAt() ? ', <b>am Zugende verbrennst du dich</b>' : ''}.`); }
  if (typeof kannZahlen === 'function' && !kannZahlen(c)) S.push(c.zahlt.h ? `Dafür brauchst du ${c.zahlt.h} Hitze.` : 'Dafür hast du zu wenig LP.');
  if (c.reiss && !C.speer) S.push('Der Speer steckt gerade nicht, der Bonus fehlt.');
  return S.join(' ');
}

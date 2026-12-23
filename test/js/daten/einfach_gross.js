// Große Kartenansicht der Geschichte (Entwickler, 23.12.2026: „Wenn ich die Karten groß mache, steht das Gleiche drauf, da müssen mehr Infos drauf“).
// tut = was passiert, in ganzen Sätzen · wann = wofür die Karte gut ist · passt = womit sie zusammen stark wird. Zahlen kommen immer aus c, nie fest.
// Karten ohne Eintrag zeigen weiter den Kartentext und die Begriffe.
const nochHeiss = () => typeof kann === 'function' && kann('hitze');
const EG_GROSS = {
  speerhieb: { tut: c => `Du stichst einmal zu und machst ${c.dmg} Schaden.`, wann: 'Dein Grundangriff. Schwache Karten wie diese kannst du später abgeben oder schleifen.' },
  schildwall: { tut: c => `Du bekommst ${c.block} Block. Er fängt Schaden ab und verfällt, wenn dein nächster Zug beginnt.`, wann: 'Wenn der Gegner gleich angreift (⚔ über ihm). Block auf Vorrat bringt nichts.' },
  urdfunke: { tut: c => `Ein Treffer für ${c.dmg} Schaden, der durch jeden Block geht.${nochHeiss() ? ` Er macht dich um ${c.heat} heißer. Glühst du schon, trifft er für ${c.hotDmg} mehr.` : ''}`, wann: 'Wenn ein Gegner sich hinter Block versteckt. Normale Angriffe müssen den Block erst wegschlagen.' },
  waermeblase: { tut: c => `Du bekommst ${c.block} Block, heilst ${c.heal} LP und kühlst um 1 ab.`, wann: 'Kurz bevor du verbrennst, oder wenn du sicher blocken willst.', passt: 'Allen Funke-Karten, die dich heiß machen.' },
  torvalds_wurf: { tut: c => `Du machst ${c.dmg} Schaden, und der Speer bleibt stecken. Ab dann trifft jeder deiner Angriffe diesen Gegner für 2 mehr.`, wann: 'Früh im Zug, vor deinen anderen Angriffen. Am besten auf den zähesten Gegner.', passt: 'Herausreißen und Doppelstoß.' },
  herausreissen: { tut: c => `Du machst ${c.dmg} Schaden. Steckt der Speer, ziehst du ihn heraus: ${c.reiss} Schaden mehr, dazu 2 für jeden Zug, den er steckte, und 3 Block.`, wann: 'Lass den Speer erst zwei, drei Züge stecken. Je länger du wartest, desto härter der Treffer.', passt: 'Torvalds Wurf, Weiter Wurf und Tiefer.' },
  gef_astrid: { tut: c => `Astrid stellt sich vor dich: ${c.block} Block. Spielst du sie nicht, bleibt sie auf deiner Hand.`, wann: 'Heb sie auf, bis der große Treffer kommt.' },
  gef_bror: { tut: c => `Bror schlägt für ${c.dmg} zu und gibt dir ${c.stone} festen Block, der liegen bleibt.`, wann: 'Fast immer gut. Er greift an und schützt dich zugleich.', passt: 'Steinfaust und Basalt-Beben.' },
  gef_odr: { tut: c => `Odd zieht dir ${c.draw} Karten und gibt dir ${c.energy} Energie zurück. Danach ist er für diesen Kampf fertig.`, wann: 'In dem Zug, in dem du viel auf einmal spielen willst.' },
  gef_runa: { tut: c => `Runa gibt dir ${c.block} Block und nimmt dir die ganze Hitze.`, wann: 'Wenn du über 5 stehst und dein Zug zu Ende geht.' },
  gef_freja: { tut: c => `Freya trifft alle Gegner für ${c.dmg}.`, wann: 'Gegen zwei oder mehr Gegner.' },
  doppelstoss: { tut: c => `Du triffst zweimal für je ${c.dmg}, zusammen ${c.dmg * 2}.`, wann: 'Alles, was deine Angriffe stärker macht, zählt hier doppelt.', passt: 'Einem steckenden Speer: Dann sind es zweimal 2 mehr.' },
  fjordklinge: { tut: c => `Du triffst jeden Gegner für ${c.dmg}.`, wann: 'Ab zwei Gegnern besser als ein Speerhieb, gegen einen nicht.' },
  eschenwall: { tut: c => `Du bekommst ${c.block} Block. Spielst du die Karte nicht, bleibt sie auf der Hand.`, wann: 'Behalte sie in ruhigen Zügen und spiel sie, wenn der große Angriff kommt.' },
  schildmutter: { tut: c => `Du bekommst ${c.block} Block auf einmal.`, wann: 'Gegen schwere Schläge. Gegen kleine Treffer reicht ein Schildwall.' },
  sippentreue: { tut: c => `Du ziehst ${c.draw} Karten nach.`, wann: 'Zuerst spielen, dann entscheiden. So findest du die Karten, die zusammengehören.' },
  speerwurf: { tut: c => `Du machst ${c.dmg} Schaden, und der Speer bleibt stecken.`, wann: 'Wie Torvalds Wurf, nur stärker.', passt: 'Herausreißen und Nachsetzen.' },
  nachsetzen: { tut: c => `Du machst ${c.dmg} Schaden. Steckt der Speer, ziehst du außerdem ${c.steckDraw} Karte.`, wann: 'Erst werfen, dann nachsetzen.', passt: 'Torvalds Wurf und Weiter Wurf.' },
  blosse_haende: { tut: c => `Du bekommst ${c.block} Block. Solange der Speer steckt, sind es ${c.block + c.steckBlock}.`, wann: 'Damit du den Speer in Ruhe stecken lassen kannst.', passt: 'Jedem Speerwurf.' },
  bohren: { tut: c => `Der steckende Speer zählt sofort ${c.n} ${c.n > 1 ? 'Züge' : 'Zug'} länger, und du ziehst 1 Karte.`, wann: 'Direkt vor dem Herausreißen. Ohne steckenden Speer ziehst du nur eine Karte.', passt: 'Herausreißen und Bis ans Heft.' },
  durchbohren: { tut: c => `Du triffst alle Gegner für ${c.dmg}, und der Speer bleibt in deinem Ziel stecken.`, wann: 'Als Auftakt gegen mehrere Gegner.', passt: 'Herausreißen.' },
  letzter_stoss: { tut: c => `Du machst ${c.dmg} Schaden. Steckt der Speer, kommen ${c.reiss} dazu und ${c.jeZug} für jeden Zug, den er steckte.`, wann: 'Der Schlusspunkt deines Speer-Decks. Geduld zahlt sich hier am meisten aus.', passt: 'Tiefer und Offene Wunde.' },
  offene_wunde: { tut: c => `Ab jetzt verliert der Gegner, in dem der Speer steckt, zu Beginn jedes deiner Züge ${c.amount} LP.`, wann: 'Früh spielen und den Speer stecken lassen.' },
  funkenmesser: { tut: c => `Du machst ${c.dmg} Schaden und wirst um ${c.heat} heißer. Es kostet keine Energie.`, wann: 'Um schnell auf Hitze 3 zu kommen.', passt: 'Glutstoß und Funke entfesseln.' },
  glutstoss: { tut: c => `Du machst ${c.dmg} Schaden und wirst um ${c.heat} heißer. Glühst du vorher schon, trifft er für ${c.dmg + c.hotDmg}.`, wann: 'Ab Hitze 3 einer deiner besten Angriffe. Vorher nur ein guter Speerhieb.', passt: 'Funkenmesser zum Aufheizen, Wärmeblase zum Abkühlen.' },
  funkenschild: { tut: c => `Du bekommst ${c.block} Block und wirst um ${c.heat} heißer. Glühst du vorher schon, sind es ${c.block + c.hotBlock} Block.`, wann: 'Wenn du heiß bleiben und trotzdem blocken willst.' },
  daempfen: { tut: c => `Du kühlst um ${-c.heat} ab und bekommst ${c.block} Block. Es kostet keine Energie.`, wann: 'Am Ende eines heißen Zuges, damit du dich nicht verbrennst.', passt: 'Glutstoß und Funkenmesser.' },
  herzofen: { tut: c => `Du bekommst für jeden Punkt Hitze ${c.mult} Block.`, wann: c => `Bei Hitze 4 sind das ${4 * c.mult} Block. Kalt bringt die Karte nichts.`, passt: 'Allem, was dich aufheizt.' },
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
  if (c.heat && kann('hitze')) { const n = Math.max(0, Math.min(HEAT_MAX, C.heat + c.heat)); S.push(`Hitze ${C.heat} → ${n}${n >= overheatAt() ? ', <b>du würdest dich verbrennen</b>' : n >= hotAt() ? ', du glühst' : ''}.`); }
  if (c.reiss && !C.speer) S.push('Der Speer steckt gerade nicht, der Bonus fehlt.');
  return S.join(' ');
}

// Akt I einfacher erzählt, nur neue Läufe (v14). Wortlaut: docs/story/texte_fuer_bau/ (E-77, E-78, E-81), freigegeben 26.12.2026.
// Filme stehen in werkzeuge/gemini/regie/szenen.js, die alten Seiten in akt1_teil1.js und akt1_teil2.js.

// ---------- T-67: das Schneehuhn vor der Übung, der Knoten danach, der Überfall ----------
v14An('skjoldvik_torvald', alt => {
  const geuebt = !!G.visited.torvald_train;
  if (geuebt && !film2('knoten')) return zeig2('knoten', '17c_knoten');
  const sc = alt(), kampf = sc.choices.find(c => /^Übungskampf gegen/.test(c.text));
  if (!geuebt && !film2('huhn')) return { ...regie('17b_schneehuhn'), ende: () => { film2Aus('huhn'); saveGame(); kampf.action(); } };   // auch beim Überspringen geht es in die Übung
  if (geuebt) { if (G.answer && /doppelten Knoten/.test(G.answer.html || '')) { G.answer = null; const n = alt(); sc.choices = n.choices; sc.img = n.img; }
    sc.choices.unshift(ask('„Was macht das Bein?“', 'q_t2', 0, () => setNote('torvald', '„Es hinkt.“ Das tut es seit vierzehn Jahren, seit die Küsten-Sippen den Keim holen wollten und der Rat sie verbannt hat. „Mehr gibt es nicht zu bereden.“ Er reibt sich das Knie und sieht hinauf zur Nordmauer, wo Astrid steht.'))); }
  else { sc.html = ''; sc.choices = sc.choices.filter(c => c.kind !== 'ask'); }
  return sc; });
v14An('skjoldvik_abend', alt => ({ ...regie('17d_ueberfall'), ende: () => alt().choices[0].action() }));

// ---------- T-66 (E-81): Akt I einfacher ----------
// Antworten auf Fragen: Wer den alten Satz erkennt, setzt den neuen ein. setNote fragt hier nach.
const NOTE14 = [
  [/^„Es hinkt\.“/, () => '„Es hinkt.“ Das tut es seit vierzehn Jahren, seit der Nacht, in der unten am Hafen die Boote brannten. „Mehr gibt es nicht zu bereden.“ Er reibt sich das Knie und sieht hinauf zur Nordmauer, wo Astrid steht.'],
  [/^„Soren\? Der hat vor vierzehn/, () => '„Soren? Der hat früher hier gewohnt. Dann haben wir ihn hinausgeworfen, und sein Boot ist verbrannt. Er ist arm, und er ist noch wütend. Das ist eine schlechte Mischung.“'],
  [/wie riecht eigentlich Grün\?/, t => t.replace('eigentlich Grün?', 'eigentlich Sommer?')],
  [/^„Im ersten Winter fehlte Brot/, () => '„Im ersten Winter reichte das Brot nicht, da machte der Rat das <em>Gesetz der Brache</em>: Niemand hinein, nichts hinaus. Ein Acker ruht ein Jahr, dann sät man. So lange sollte es gelten. Es wurden vierzig Jahre.“<br>Sie reibt ihren Schildbuckel, bis er blitzt, und sieht nie hin.'],
  // Kluft
  [/^„Die Welt ist aus Ymir gemacht/, () => '„Die Alten knien und warten. Sie sagen, die ganze Welt ist aus einem toten Riesen gemacht. Jetzt friert er wieder zu, und dabei darf man ihn nicht stören.“ Er zögert. „Ich glaube, sie haben nur Angst, sich zu bewegen. Das verstehe ich. Bei mir geht dann immer etwas kaputt.“'],
  [/^„Maden\.“/, () => '„Maden, sagen die Alten, weil sie in der Erde graben. Aber der Sohn von unserem Häuptling hatte einen Hammer von ihnen, den schönsten, den ich kenne. Menschen haben ihn dafür erschlagen.“'],
  [/^„Sie haben unseren Vater erschlagen/, () => '„Aus dem toten Riesen haben sie die Welt gebaut. Gefragt hat uns keiner.“ Er zuckt mit den Schultern, und vom Fels rieselt Schnee. „Aber sie sind tot. Wen soll man hassen, wenn alle tot sind?“'],
  // Windheim
  [/^„Die Schmieden der Zwerge liefen heiß/, () => '„In der Nacht, als der Baum brannte, ist dort etwas Schlimmes passiert. Befohlen hat es eine. Die Kurbel hat einer gedreht.“ Er wischt sich die Hände ab, obwohl sie sauber sind. „Frag mich nicht, wer.“'],
  [/^„Der Kühlvertrag/, () => '„Dreihundert Jahre lang haben wir ihnen Wasser gegeben, und sie uns Metall. Ihre Uhren gehen heute noch. Auf die Minute.“'],
  [/^„Wir haben das Schicksal gewoben/, () => '„Die Götter haben gesagt, wie das Schicksal auszusehen hat, und wir haben es aufgeschrieben. Dann waren sie tot.“ Seine Eule dreht den Kopf. „Verdandi schreibt weiter. Jetzt sagt sie, wie es auszusehen hat.“'],
  // Zwergenhall
  [/^„Verdandi schickte eine Warnung/, () => '„Kühlt die Schmieden, oder ich öffne die Schleuse. Ich dachte, sie blufft.“ Lange Stille. „Dreitausend. Ich kannte jeden zweiten Namen.“'],
  [/^„Sie sagen, wir hätten in Ymirs/, t => '„Sie sagen, wir haben im Leib ihres Ahnen gegraben. Stimmt. Wo sonst? Gedankt haben sie uns nie. Doch, einmal hat es einer in den Stein gekratzt, an der Kluft. Ich bin hingelaufen, um es zu sehen.“' + (t.match(/ <em>Du hast die Rune.*$/) || [''])[0]]
];
function note14(html) { if (!v14()) return html; const n = NOTE14.find(([m]) => m.test(html)); return goetter(n ? n[1](html) : html); }
// „Die Asen“ heißen in neuen Läufen „die Götter“, nur die Asen-Wacht behält ihren Namen
function goetter(t) { return typeof t !== 'string' || !/Asen/.test(t) ? t : t.replace(/Asen-(?!Wacht)/g, 'Götter-').replace(/\b(den|widerspricht) Asen\b(?!-)/gi, '$1 Göttern').replace(/\bAsen\b(?!-Wacht)/g, 'Götter'); }
function szene14(sc) { if (!v14() || !sc) return sc; ['title', 'html'].forEach(k => { sc[k] = goetter(sc[k]); }); (sc.choices || []).forEach(c => { if (!c) return; c.text = goetter(c.text); if (c.meta) c.meta = goetter(c.meta); }); return sc; }
// Fragen heißen anders
const FRAGE14 = { '„Warum knien die Jotunn an den Wurzeln?“': '„Was tut dein Volk gegen den Winter?“', '„Was denkt ihr über die Asen?“': '„Was denkt ihr über die Götter?“', '„Und die Asen?“': '„Und die Götter?“', '„Was geschah beim Großen Dämpfer?“': '„Was stand in dem Brief?“' };
['kluft_bror', 'vindheimr_odr', 'nida_andvari'].forEach(k => v14An(k, alt => { const sc = alt(); sc.choices.forEach(c => { if (FRAGE14[c.text]) c.text = FRAGE14[c.text]; }); return sc; }));
// Seiten mit neuem Text
v14An('skjoldvik_mulde', alt => Object.assign(alt(), { html: '<p>Hier lag der Keim, als er vor vierzig Wintern in dieses Tal kam. Der Fels ist davon geschmolzen. Alle liefen weg, nur deine Mutter lief hin. Der Stein ist noch warm wie ein schlafendes Tier.</p>' }));
v14An('skjoldvik_nordmauer', alt => { const sc = alt(); sc.choices.forEach(c => { if (c.meta === 'Kreuz-Wissen: Heilstube') { c.meta = 'Jon hat dir davon erzählt'; c.wissen = true; } }); return sc; });
v14An('zs_ylva0', alt => Object.assign(alt(), { html: G.flags.ylva === 'verschont'
  ? `<p>Zur selben Zeit, oben am Südhang. Das ist Ylva. Sie hat auf euren letzten Schlitten gezielt. Der Mann neben ihr ist Egil, ihr Hauptmann.</p>${EGIL('Du triffst einen Hasen auf zweihundert Schritt. Heute stand ein ganzer Schlitten vor dir. Und dein Pfeil liegt noch auf der Armbrust. Warum?')}`
  : `<p>Das ist Ylva. Am Südhang hat sie auf euren letzten Schlitten geschossen. Ihr Hauptmann Egil lobt sie.</p>${EGIL('Sauberer Schuss. Hrimnir wird zufrieden sein.')}<p>Unten im Schnee bewegt sich noch einer. Er kann nicht mehr aufstehen. <b>Was tut Ylva?</b></p>` }));
v14An('zs_ylva3', alt => { const sc = alt(); sc.html = String(sc.html).replace(/<p class="regie">Egils Hand liegt[\s\S]*$/, `${EGIL('Deine Mutter hatte einen Namen.')}${YLVA('Tove. Auf der Liste stand nur ihr Gewicht.')}<p class="regie">Hrimnir hat sie hinausgeschickt, und Egil musste sie zur Tür bringen. Darüber reden die beiden nie.</p>`); return sc; });
v14An('kluft_spaeher', alt => { const sc = alt(), v = G.flags.ylva === 'verschont'; sc.html = `<p>Bei einem der Toten steckt ein Leder, mit Ruß beschrieben.</p>
        <div class="quote"><span class="who">Hrimnir an seine Späher</span>„Bringt mir den Keim, und den Jungen lebend, wenn es geht. Zündet keine Schlitten an, da sind Kinder drin. Unsere Kohle reicht noch einen Winter, vielleicht zwei.“</div>
        <p>${v ? 'Darunter steht in einer anderen Schrift: „Nicht auf den Jungen schießen. Y.“ Astrid kennt das Zeichen. „<strong>Ylva</strong>. Die Schützin vom Südhang.“' : 'Darunter ein rotes Siegel: das Banner vom Südhang. Astrid kennt das Zeichen. „<strong>Ylva</strong>. Hrimnirs Bannerträgerin.“'}</p>`; return sc; });
v14An('marsch4', alt => { const sc = alt(); sc.html = String(sc.html).replace(/In Niflheim nennen sie das die Kälte-Waage\..*?zu erfinden\./, 'In Niflheim stellen sie die Leute dafür auf eine Waage. Wir haben Gunnar.'); return sc; });
v14An('nida_archiv', alt => Object.assign(alt(), { html: `<p>Tausend Kupfertafeln. Zwei liegen noch auf dem Pult. Auf der ersten steht: „Die Nornen geben Wasser, die Zwerge geben Brising.“</p>
        <p>Auf der zweiten ist das Siegel der Götter: „Zehntausend Klingen und ein Heer aus Metall, für die letzte Schlacht. Wer zu spät liefert, ist ein Verräter.“</p>
        ${G.companions.includes('odr') ? Q('Odd', 'Darum liefen die Schmieden heiß. Die Zwerge haben getan, was die Götter wollten, und wir auch. Als dann alles brannte, haben wir uns gegenseitig die Schuld gegeben.') : ''}` }));
v14An('a2_frejahalle', alt => { const sc = alt(); if (sc.title === 'Sorens Schatten') { sc.html = String(sc.html).replace('Du hast Soren vor allen angeklagt, ohne ihn anzuhören. Du machst es wie euer Rat.', 'Du hast Soren vor allen in Ketten gelegt. So macht es euer Rat auch.'); sc.choices.forEach(c => { c.text = c.text.replace('den Küsten-Sippen', 'den Leuten von der Küste'); }); } return sc; });

// B1 · Soren: ein Film mit Wahl, danach zwei freiwillige Fragen. Die Kornsäcke gehören jetzt Gunnar (B2)
v14An('hrafnvik_soren', alt => {
  if (!G.flags.soren) { addKnowledge('soren_kohle');
    const r = regie('18b_soren', { optionen: [
      { meta: 'Deine Leute wollen das · danach handelt hier keiner mehr mit euch', ziel: 'hrafnvik_hub', act: () => { G.flags.soren = 'angeklagt'; changeMorale(10); addChronik('Rabenbucht: Kari klagt Soren öffentlich an. Die Familien schließen ihre Speicher.'); } },
      { meta: 'Er verrät euch, wo Hrimnirs Späher warten', ziel: 'hrafnvik_soren', act: () => { G.flags.soren = 'gestaendnis'; addChronik('Rabenbucht: Soren gesteht. Für Kohle hat er Niflheim den Pass nach Grünfjord gezeigt. Er verrät, wo die Späher lauern.'); } } ] });
    ['Kein Handel mehr in Rabenbucht', 'Ihr könnt den Spähern eine Falle stellen'].forEach((t, i) => { const F = r.wahl[i].folge; F[F.length - 1].wirkung = t; }); return r; }
  const sc = alt(); if (G.flags.soren === 'angeklagt') return Object.assign(sc, { html: '', choices: [back(null, 'hrafnvik_hub')] });
  return Object.assign(sc, { html: '', choices: [
    ask('„Wie steht es um den Pass zur Kluft?“', 'q_s2', 0, () => setNote('soren', '„An der Kluft-Brücke ist vor zwei Tagen der Hang abgerutscht. Haltet dort nicht an, auch wenn unter den Steinen etwas stöhnt. Ich habe auch nicht angehalten.“')),
    ask('„Was ist dir vor vierzehn Jahren passiert?“', 'q_s3', 0, () => setNote('soren', '„Ich habe im Rat gefragt, ob wir den Keim teilen. Einen Winter bei euch, einen bei uns. In der Nacht brannte mein Boot, und am Morgen war euer Tor zu. Dein Torvald hat die Fackel gehalten, so erzählt man es.“ Er sieht zu seiner Tochter. „Sie kennt nur draußen.“')),
    back(null, 'hrafnvik_hub') ] }); });
v14An('hrafnvik_hub', alt => { const sc = alt(); if (!sc.pins) return sc; if (G.flags.soren === 'angeklagt') sc.pins = sc.pins.filter(p => !/Soren$/.test(p.label)); else sc.pins.forEach(p => { if (/Soren$/.test(p.label)) p.done = !!G.flags.soren; }); return sc; });
// B2 · Gunnar und das Fass: am ersten Abend nach Rabenbucht. Jons Bootsgeschichte (36) kommt einen Halt später
v14An('weg', alt => { const r = G.route;
  if (r && r.i === 1 && r.p !== null && r.p !== undefined && r.n >= 1 && !film2('gunnar')) { const r1 = regie('18c_gunnar', { optionen: [
    { meta: 'Gunnar wird sich das merken', ziel: 'weg', act: () => { film2Aus('gunnar'); G.flags.gunnar_saecke = 'blossgestellt'; changeMorale(4); addChronik('Hinter Rabenbucht: Kari stellt Gunnar bloß. Er hatte Korn der Karawane gegen Robbenfett für seinen eigenen Schlitten getauscht.'); } },
    { meta: '+3 Vorräte · Gunnar schuldet dir etwas', ziel: 'weg', act: () => { film2Aus('gunnar'); G.flags.gunnar_saecke = 'schuldet'; G.supplies += 3; } } ] }); r1.sequenz = regie('23a_alle').sequenz.concat(r1.sequenz); return r1; }   // T-73: erst der Zug mit den dreien, dann das Fass
  if (r && r.i === 1 && r.n < 2 && !film2('boote')) { film2Aus('boote'); const sc = alt(); G.flags.film2.boote = false; return sc; }
  return alt(); });

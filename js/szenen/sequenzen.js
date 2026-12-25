// Zwischensequenzen wie der Prolog (E-57, E-59; Entwickler 24.12.2026: „denke da bleibt mehr hängen als nur Text“).
// Eine Szene wird zur Sequenz, wenn sie { sequenz: [Bilder], … } liefert. Tippen = nächste Zeile, Überspringen führt immer zur Wahl oder zum Ende, nie daran vorbei.
// Bild: { bild, f: 'x% y%' (Kamera), z: Vergrößerung, links: 'Name' (wer links im Bild steht), ruhe, lines: [[wer, Text], …] } – wer '' = Erzähler
// Dazu entweder  ende: fn   oder   wahl: [{ text, meta, antwort, act, ziel }]: act wirkt sofort, bleibt = Antwort ohne Ende der Wahl. nach = Funktion statt ziel. ziel ist die nächste Szene (wird vor der Antwort gespeichert, Neuladen bringt nichts doppelt).
// Texte wörtlich aus docs/story/texte_fuer_bau/. Vor Änderungen: docs/story/das_bleibt.md
let SEQ = null;
const SEQ_BILDER = new Set(['seq_rat', 'seq_pelle_kessel', 'seq_holzfiguren', 'seq_viggo_erkennt', 'seq_viggo_keim', 'seq_fackelnacht', 'seq_bror_schild', 'seq_astrid_blick', 'seq_bolzen', 'seq_schrein', 'seq_bror_kind', 'seq_schneehuhn']);
function sequenzSpielen(sc) {
  if (SEQ) clearTimeout(SEQ.timer);
  C = null; closeOverlay('ov-info'); const s = stage(); s.className = s.className.replace(/\b(town-view|gespraech|imgfirst|peek|zwischenspiel|entscheidung|p[123])\b/g, ' ');
  s.innerHTML = `<div class="cine seq"><div class="cine-bg" id="cinebg"></div><div class="cine-bar top"></div><div class="cine-bar bot"></div>
    <div class="cine-text" id="cinetext"></div><div class="seq-wahl" id="seqwahl"></div><button class="cine-skip" id="cineskip">Überspringen ›</button><div class="cine-tap">Tippen zum Fortfahren</div></div>`;
  SEQ = { sc, shot: 0, line: -1, timer: null };
  s.querySelector('.cine').onclick = e => { if (e.target.closest('#cineskip, .seq-wahl')) return; seqTap(); };
  $('cineskip').onclick = () => { if (!SEQ) return; clearTimeout(SEQ.timer); if (SEQ.antwort) return seqEnde(); if (!sc.wahl) return seqEnde(); SEQ.shot = sc.sequenz.length - 1; seqBild(true); $('cinetext').innerHTML = '';
    if (!sc.frage) { const l = sc.sequenz[SEQ.shot].lines, z = l[l.length - 1]; if (z) l.filter((x, i) => i >= l.length - 2 && x[0] === z[0]).forEach(seqZeile); }   // übersprungen: Worauf geantwortet wird, steht trotzdem da
    seqWahl(); };
  seqBild();
}
function seqBild(still) {
  const L = SEQ.sc.sequenz, sh = L[SEQ.shot], z = sh.z || 1, bg = $('cinebg');
  const alt = bg.querySelector('img'), gleich = alt && alt.dataset.bild === sh.bild;   // gleiches Bild: Die Kamera fährt, statt zu blenden
  if (!gleich) bg.innerHTML = `<div class="kb-seq"><img class="bg-img" data-bild="${sh.bild}" src="assets/szenen/${sh.bild}.jpg" alt=""></div>`;
  const k = bg.querySelector('.kb-seq'), i = k.querySelector('img'), setz = v => { i.style.objectPosition = sh.f; k.style.transformOrigin = sh.f; k.style.transform = `scale(${v})`; };
  if (gleich) setz(z * 1.05); else { k.style.transition = 'none'; setz(z); void k.offsetWidth; k.style.transition = ''; setz(z * 1.06); }
  const nx = L[SEQ.shot + 1]; if (nx) new Image().src = `assets/szenen/${nx.bild}.jpg`;
  $('cinetext').innerHTML = ''; delete $('cinetext').dataset.wer; SEQ.line = -1;
  if (!still) seqWeiter();
}
function seqZeile([wer, text]) {
  const t = $('cinetext'), sh = SEQ.sc.sequenz[SEQ.shot] || {};
  if (t.dataset.wer !== wer) {   // Sprecherwechsel: die alte Rede verschwindet ganz
    t.innerHTML = ''; t.dataset.wer = wer; t.className = 'cine-text wer-' + (!wer ? 'e' : (sh.links ? wer === sh.links : wer === 'Kari') ? 'k' : 't');
    if (wer) t.insertAdjacentHTML('beforeend', `<span class="cine-wer">${wer}</span>`);
  }
  t.insertAdjacentHTML('beforeend', `<p>${text}</p>`);
}
const seqDauer = t => 2600 + t.replace(/<[^>]+>/g, '').length * 55;   // etwas ruhiger als der Prolog: Der Bruder las langsamer, der Vater auch
function seqWeiter() {
  if (!SEQ) return;
  if (!$('cinetext') || !document.querySelector('.cine.seq')) { clearTimeout(SEQ.timer); SEQ = null; return; }   // Szene wurde verlassen
  clearTimeout(SEQ.timer);
  const L = SEQ.sc.sequenz, sh = L[SEQ.shot];
  if (++SEQ.line >= sh.lines.length) {
    if (SEQ.shot >= L.length - 1) return SEQ.sc.wahl ? seqWahl() : seqEnde();
    SEQ.shot++; SEQ.line = -1;
    if (L[SEQ.shot].bild === sh.bild) return seqBild();
    const bg = $('cinebg'); bg.classList.add('out'); SEQ.wechsel = true;
    SEQ.timer = setTimeout(() => { if (!SEQ || !$('cinebg')) return; SEQ.wechsel = false; $('cinebg').classList.remove('out'); seqBild(); }, 700);
    return;
  }
  seqZeile(sh.lines[SEQ.line]);
  SEQ.timer = setTimeout(seqWeiter, seqDauer(sh.lines[SEQ.line][1]) + (sh.ruhe || 0));
}
function seqTap() {
  if (!SEQ || SEQ.wechsel || SEQ.wahl) return;
  if (SEQ.antwort) return seqEnde();
  const L = SEQ.sc.sequenz[SEQ.shot].lines, z = L[SEQ.line], n = L[SEQ.line + 1];
  if (z && n && n[0] === z[0]) { clearTimeout(SEQ.timer); SEQ.line++; seqZeile(n); SEQ.timer = setTimeout(seqWeiter, seqDauer(n[1])); } else seqWeiter();
}
// Die Wahl steht auf dem letzten Bild, der Text davor bleibt stehen
function seqWahl() {
  clearTimeout(SEQ.timer); SEQ.wahl = true;
  const sc = SEQ.sc, c = document.querySelector('.cine.seq'); c.classList.add('mit-wahl'); $('cineskip').hidden = true;
  if (sc.frage) { const t = $('cinetext'); t.innerHTML = ''; delete t.dataset.wer; seqZeile(Array.isArray(sc.frage) ? sc.frage : ['', sc.frage]); }
  $('seqwahl').innerHTML = sc.wahl.map((w, i) => `<button class="btn seq-k" data-i="${i}" ${w.disabled ? 'disabled' : ''}><b>${w.text}</b>${w.meta ? `<span class="meta">${lohnMarken(w.meta)}</span>` : ''}</button>`).join('');
  $('seqwahl').querySelectorAll('.seq-k').forEach(b => { b.onclick = e => { e.stopPropagation();
    const w = sc.wahl[+b.dataset.i], vor = folgeStand();
    const los = () => {   // Wirkung und Ziel zuerst speichern, dann antworten
      if (w.bleibt) { saveGame(); sc.wahl = sc.wahl.filter(x => x !== w); sc.frage = w.bleibt; return seqWahl(); }   // Antwort, aber die Wahl bleibt offen
      G.lastQ = w.text; if (w.ziel) G.scene = w.ziel; saveGame();
      if (!SEQ) return w.nach ? w.nach() : go(w.ziel);
      SEQ.wahl = false; SEQ.antwort = w; $('seqwahl').innerHTML = ''; c.classList.remove('mit-wahl');
      if (!w.antwort) return seqEnde();
      const t = $('cinetext'); t.innerHTML = ''; delete t.dataset.wer; [].concat(w.antwort).forEach(a => seqZeile(Array.isArray(a) ? a : ['', a]));
      zeigFolge(vor, { text: w.text });
      SEQ.timer = setTimeout(seqEnde, 2600 + seqDauer([].concat(w.antwort).flat().join(' ')));
    };
    if (w.act(los) !== 'wartet') los();
  }; });
}
function seqEnde() {
  if (!SEQ) return; clearTimeout(SEQ.timer);
  const { sc, antwort } = SEQ; SEQ = null;
  if (antwort) return antwort.nach ? antwort.nach() : go(antwort.ziel);
  sc.ende();
}

// ---------- 1 · Torvald am Tor, der Südhang, die Lawine (E-57) ----------
Object.assign(SCENES, {
  skjoldvik_tor: () => ({ sequenz: [
    { bild: 'skjoldvik_tor', f: '55% 24%', links: 'Torvald', lines: [['Torvald', '„Hrimnirs Krieger. Ihr Volk erfriert.“'], ['Torvald', '„Sie wollen den Keim, die Wärme in dir.“']] },
    { bild: 'skjoldvik_tor', f: '62% 42%', z: 1.2, links: 'Torvald', lines: [['Torvald', '„Der Speer tut, was du willst. Der Funke, was er will.“'], ['Torvald', '„Entscheide dich bald. Halb kannst du beides nicht.“']] },
    { bild: 'skjoldvik_tor', f: '62% 26%', z: 1.12, links: 'Torvald', lines: [['Kari', '„Du hast gesagt, du bist dann bei mir.“'], ['Torvald', '„Ich habe auch gesagt, du bist dann groß.“']] },
    { ...seqBild2('seq_schneehuhn', { f: '50% 14%' }, 'skjoldvik_tor', { f: '50% 18%' }), links: 'Torvald', lines: [['Torvald', '„Sieh mal, hinter dir. Ein Schneehuhn.“'], ['', 'Kari dreht sich um. Da macht Torvald das Tor zu.']] }
  ], ende: () => go('skjoldvik_ylva') }),
  skjoldvik_ylva: () => ({ sequenz: [
    { bild: 'skj_suedhang', f: '50% 40%', lines: [['Jon', '„Kari! Die da oben zielt auf unser Rind!“'], ['Jon', '„Trifft sie es, kommen wir hier nicht weg!“']] }
  ], wahl: [
    { text: 'Vor das Rind stellen', meta: '−3 LP · alle kommen mit', ziel: 'skjoldvik_flucht', antwort: 'Sie schießt nicht auf dich. Ein anderer trifft deine Schulter. Der Schlitten kommt frei.',
      act: () => { G.hp = Math.max(1, G.hp - klein(8)); G.flags.ylva = 'verschont'; addChronik('Südhang: Kari stellt sich vor den letzten Schlitten. Die Bannerträgerin senkt die Armbrust. Niemand weiß, warum.'); G.note = {}; } },
    { text: 'Weiterlaufen', meta: 'Die Heilstube friert durch', ziel: 'skjoldvik_flucht', antwort: 'Sie trifft das Rind. Der Schlitten steht, und Jon ruft deinen Namen.',
      act: () => { G.flags.ylva = 'geschossen'; loseSurvivors(8, 'Der letzte Schlitten bleibt am Südhang unter der Lawine'); friert('heil', 'Südhang'); } }
  ] }),
  skjoldvik_flucht: () => ({ sequenz: [
    G.flags.ylva === 'verschont' ? { bild: 'skj_flucht', f: '50% 45%', lines: [['', 'Astrid löst eine Lawine aus.'], ['', 'Die Verfolger sind weg. Jons Schlitten ist durch.']] }
      : { bild: 'skj_flucht', f: '32% 45%', z: 1.35, lines: [['', 'Astrid löst die Lawine aus, trotz des Schlittens.'], ['', 'Sie begräbt acht von uns. Nur Jon lebt.']] },
    { bild: 'zs_totenwache', f: '2% 40%', z: 1.6, links: 'Astrid', lines: [['Astrid', '„Torvald ist tot. Er ist für dich gestorben.“'], ['Kari', '„Da war gar kein Schneehuhn.“']] }
  ], ende: () => { if (!G.flags.zk) { G.flags.zk = true; addChronik('Tag 1: Ein Stoßtrupp aus Niflheim überfällt Grünfjord. Torvald fällt am Tor. Astrid löst eine Lawine aus und deckt die Flucht.'); } zielKarte(() => startRoute(0)); } })
});
// Neue Bilder (B-26) erscheinen von selbst, sobald sie in SEQ_BILDER stehen. Bis dahin das Ersatzbild aus der Vorlage.
const seqBild2 = (neu, kamera, ersatz, kameraErsatz) => SEQ_BILDER.has(neu) ? { bild: neu, ...kamera } : { bild: ersatz, ...kameraErsatz };   // eigene Kamera je Bild
function seqBildOder(neu, ersatz) { return SEQ_BILDER.has(neu) ? neu : ersatz; }

// ---------- 2 · Bror (E-57) ----------
const _brorFrei = preis => ({ text: preis.text, meta: preis.meta, disabled: preis.zu, ziel: 'kluft_frei', antwort: preis.antwort, act: preis.act });
Object.assign(SCENES, {
  kluft_arrival: () => ({ sequenz: [
    { bild: 'kl_verschuettet', f: '30% 45%', lines: [['', 'Unter dem Fels liegt ein junger Riese.'], ['Bror', '„Ich heiße Bror. Ich störe hoffentlich nicht.“']], links: 'Bror' },
    { ...seqBild2('seq_bror_kind', { f: '35% 32%' }, 'kl_verschuettet', { f: '20% 50%', z: 1.6 }), links: 'Bror', lines: [['Bror', '„Ein Menschenkind hat gefroren. Ich habe es gewärmt.“'], ['Bror', '„Dafür haben mich die Riesen fortgejagt.“']] },
    { bild: 'kl_verschuettet', f: '40% 45%', lines: [] }
  ], frage: 'Wir holen ihn raus, sagt Astrid. Aber der Sturm wird schlimmer. Was gibst du dafür her?', wahl: [
    _brorFrei({ text: 'Alle graben, mitten im Sturm', meta: `Ein Schlitten friert durch · ${half(8)} Leute erfrieren`, antwort: `${half(8)} Leute erfrieren, bis Bror frei ist.`,
      act: los => { waehleSchlitten('Welcher Schlitten wartet im Sturm?', 'friert', id => { G.flags.bror_preis = 'menschen'; loseSurvivors(half(8), 'Bror wird an der Kluft freigegraben, der Sturm fordert seinen Preis'); friert(id, 'Kluft-Brücke'); los(); }); return 'wartet'; } }),
    _brorFrei({ text: 'Kari wärmt den Fels, bis er springt', meta: '−2 Max-LP', antwort: 'Der Fels springt. Zum ersten Mal ist dir kalt.',
      act: () => { G.flags.bror_preis = 'waerme'; G.maxHp = Math.max(10, G.maxHp - 2); G.hp = Math.min(G.hp, maxHpEff()); } }),
    _brorFrei({ text: 'Schlitten und Vorräte als Hebel opfern', meta: '−4 Vorräte', zu: G.supplies < 4, antwort: 'Ein Schlitten voll Essen bricht, dann ist Bror frei.',
      act: () => { G.flags.bror_preis = 'vorraete'; G.supplies = Math.max(0, G.supplies - 4); } })
  ] }),
  kluft_frei: () => ({ sequenz: [
    { bild: 'kl_verschuettet', f: '22% 50%', z: 1.9, links: 'Bror', lines: [['Kari', '„Komm mit uns. Hier schickt dich keiner fort.“']] },
    { ...seqBild2('seq_bror_schild', { f: '45% 4%' }, 'kluft', { f: '45% 60%' }), links: 'Bror', lines: [['', 'Hrimnirs Leute schießen auf die Schlitten.'], ['Bror', '„Hinter mich. Ich bin breit genug.“']] }
  ], ende: () => brorDabei() })
});

// ---------- 3 · Die Zeit-Lüge (E-57). Der Coup (c1_plan) bleibt zwischen Wahl und Nacht, sein Morgen (c1_wall) kommt nach Gunnar ----------
const _zlWahl = () => {
  const haltung = (wert, text, meta, antwort) => ({ text, meta, antwort, ziel: G.flags.runa_trust && G.knowledge.grosser_daempfer && !G.flags.c1 ? 'c1_plan' : 'spiegelsee_nacht',
    act: () => { G.flags.zeitluege_haltung = wert; addChronik(`Tag ${G.day} · Spiegel-See: Der neue Baum braucht hundert Jahre. Astrid und Torvald wussten es. Kari sagt: ${text}`); } });
  const L = [
    haltung('ehrlich', '„Dann machen wir es für die Kinder.“', '5 Leute mehr kommen mit', 'Jon sagt: Ich hätte ihn eh nicht erlebt. Da nicken auch andere.'),
    haltung('wuetend', '„Torvald hätte es mir sagen müssen!“', '5 Leute mehr bleiben hier', 'Du reißt Torvalds Knoten an deinem Stiefel auf. Viele sehen weg.'),
    haltung('zweifelnd', '„Wer hierbleiben will, darf bleiben.“', 'Jeder entscheidet selbst', 'Einer packt sofort. Er hatte wohl schon gepackt.')];
  if (G.knowledge.gesetz_der_brache && !G.flags.astrid_rede) L.unshift({ text: 'Astrid mit ihnen reden lassen', meta: '10 Leute mehr kommen mit', act: () => { G.flags.astrid_rede = true; }, bleibt: ['Astrid', '„Ich habe zu lange geschwiegen. Fragt mich, was ihr wollt.“'] });
  return L;
};
const _zlFrage = ['Astrid', '„Torvald hoffte, dass am Stumpf der Boden taut. Mehr haben wir nicht.“ <small>Was sagst du den Leuten?</small>'];
const _zlNacht = nurGunnar => {
  const S = G.flags.gunnar_saecke, warnt = '„Morgen will Verdandi den Keim holen. Passt auf.“', n = ueberlaeufer();
  const gunnar = { bild: 'sp_gunnar', f: '72% 45%', lines: [['Gunnar', S === 'blossgestellt' ? '„Du hast mich vor allen als Dieb hingestellt. Hier kennt mich keiner.“' : S === 'schuldet' ? '„Zwei Säcke schulde ich dir, also hör zu.“' : '„Ich bleibe auch. Hier ist es warm.“'], ['Gunnar', warnt]].concat(G.flags.apfel ? [['Kari', '„Iss den Apfel, Gunnar. Das ist der Notfall.“']] : []) };
  return (nurGunnar ? [] : [
    { bild: 'sp_nacht', f: '35% 55%', lines: [['', `${n} Leute bleiben hier in der warmen Kuppel.`], ['Mädchen', '„Die Puppe ist für meine Enkel. Nicht verlieren.“']] },
    { bild: 'zs_lager', f: '50% 50%', lines: [['', 'Die anderen wollen mit Kari weiter.']].concat(G.flags.astrid_rede ? [['', 'Einige bleiben doch bei euch, weil Astrid endlich geredet hat.']] : [], [['Nils', '„Einer muss den Baum ja gießen.“']]) }]).concat(gunnar);
};
function _zlEnde() {
  const coup = G.flags.a1_liste && !G.flags.c1, mit = karawane().speicher < 2; ueberlaufen(); karawane(); saveGame();
  const los = () => coup ? go('c1_wall') : seeKampf({ onWin: () => go('zs_ylva5') });
  if (!mit) return los();
  openInfo('Der Speicher ist fort', `<p>Gunnar nimmt seinen Schlitten mit. ${EFF('Händler verlangen wieder den vollen Preis')}</p>`, 'Weiter', los);
}
Object.assign(SCENES, {
  spiegelsee_verdandi: () => ({ sequenz: [
    { bild: 'sp_verdandi', f: '40% 40%', links: 'Verdandi', lines: [['Verdandi', '„Gib mir den Keim. Er wärmt fünfhundert Leute.“'], ['Kari', '„Nein. Wir pflanzen ihn. Dann ist überall Frühling.“']] },
    { bild: 'sp_zeitluege', f: '40% 40%', links: 'Verdandi', lines: [['Verdandi', '„Wenn er angeht, dauert es hundert Jahre.“'], ['Nils', '„Ich bin neun. Dann bin ich hundertneun.“']] },
    { ...seqBild2('seq_astrid_blick', { f: '55% 22%', z: 1.08 }, 'sp_zeitluege', { f: '45% 25%', z: 1.35 }), lines: [['Kari', '„Astrid? Hast du das gewusst?“'], ['Astrid', '„Ja. Torvald auch. Keiner hier erlebt ihn.“']] }
  ], frage: _zlFrage, wahl: _zlWahl() }),
  spiegelsee_wahrheit: () => SCENES.spiegelsee_verdandi(),   // alte Spielstände mitten in der Szene
  spiegelsee_antwort: () => ({ sequenz: [{ bild: 'sp_zeitluege', f: '45% 25%', z: 1.35, lines: [] }], frage: _zlFrage, wahl: _zlWahl() }),
  spiegelsee_nacht: () => ({ sequenz: _zlNacht(false), ende: _zlEnde }),
  spiegelsee_gunnar: () => ({ sequenz: _zlNacht(true), ende: _zlEnde })
});

// ---------- 4 · Ylvas Bruder und Hrimnir (E-59) ----------
Object.assign(SCENES, {
  zs_ylva1: () => ({ sequenz: [
    { bild: 'zs_rabe', f: '65% 35%', lines: [['', 'Das ist Ylva, die Schützin vom Südhang. Sie jagt Kari.'], ['', 'Ihr kleiner Bruder ist krank. Ein Rabe bringt Nachricht.']] },
    { ...seqBild2('seq_pelle_kessel', { f: '50% 35%' }, 'zs_rabe', { f: '48% 92%', z: 2.3 }), lines: [['Brief aus Kessel drei', '„Heute hat er ein Wort gesucht und nicht gefunden.“'], ['Brief aus Kessel drei', '„Ich glaube, es war Sommer.“']] },
    { bild: 'zs_rabe', f: '66% 22%', z: 1.3, lines: [['', 'Die Kälte nimmt ihm die Worte. Nur Karis Wärme hilft.'], ['', 'Er fragt jeden Tag nach ihr. Was schreibt Ylva?']] }
  ], wahl: [
    { text: '„Ich weiß nicht, ob ich etwas mitbringe. Aber ich komme.“', meta: 'Ehrlich', antwort: 'Der Rabe fliegt los, und Ylva hat nichts versprochen.', act: () => { G.flags.ylva_brief = 'ehrlich'; }, nach: () => zsWeiter(1) },
    { text: '„Ich bringe Wärme mit. Bald.“', meta: 'Ein Versprechen', antwort: 'Der Rabe fliegt los, und jetzt muss Ylva Wärme mitbringen.', act: () => { G.flags.ylva_brief = 'versprochen'; }, nach: () => zsWeiter(1) }
  ] }),
  zs_ylva5: () => ({ sequenz: [
    { ...seqBild2('seq_holzfiguren', { f: '35% 65%', z: 1.3 }, 'key_hrimnir', { f: '78% 18%', z: 1.8 }), lines: [['', 'Hrimnir ist selbst gekommen, der Herr der Angreifer.'], ['', 'An seinem Gürtel klappern Holzfiguren mit Kindernamen.']] },
    { bild: 'key_hrimnir', f: '45% 20%', links: 'Ylva', lines: [['Hrimnir', '„Bring ihn lebend, Ylva.“'], ['Ylva', '„Und wenn das nicht geht?“'], ['Hrimnir', '„Dann frag mich nicht. Dann tu es.“']] },
    { bild: 'sp_ende', f: '96% 55%', z: 1.7, lines: [['', 'Am Kraterrand findet Kari einen Bolzen mit Ylvas Tuch.'], ['', 'Daran hängt eine Karte. Darauf steht euer ganzer Weg.']] }
  ], ende: () => go('zs_verdandi1') })
});

// ---------- 5 · Erste Nacht in Akt II (E-59, Teil 1). Nur das Ereignis des Abends, danach Lagernacht und Wärmeblase wie bisher ----------
const _nacht1Alt = SCENES.a2_nacht1;
SCENES.a2_nacht1 = () => G.leg && G.leg.step === 'night' ? _nacht1Alt() : { sequenz: [
  { ...seqBild2('seq_rat', { f: '50% 20%' }, 'zs_totenwache', { f: '2% 40%', z: 1.6 }), lines: [['Nils', '„Astrid, warum habt ihr den Keim nie gepflanzt?“'], ['Astrid', '„Der Rat sagte jedes Jahr: nächstes Jahr.“']] },
  { ...seqBild2('seq_rat', { f: '70% 35%', z: 1.6 }, 'zs_totenwache', { f: '14% 30%', z: 2 }), links: 'Astrid', lines: [['Astrid', '„Vierzehnmal habe ich die Hand gehoben.“'], ['Astrid', '„Bei uns war es ja warm.“']] },
  { bild: 'zs_totenwache', f: '38% 60%', z: 1.9, lines: [['Nils', '„Und wie kommt der Keim aus Kari heraus?“'], ['', 'Da sehen alle ins Feuer.']] },
  { bild: 'prolog5', f: '45% 45%', links: 'Astrid', lines: [['Astrid', '„Der Keim ließ seine Mutter erst los, als sie starb.“'], ['Astrid', '„Torvald suchte einen anderen Weg.“']] },
  { bild: 'zs_totenwache', f: '72% 45%', z: 1.3, links: 'Nils', lines: [['Kari', '„Dann sterbe ich dort. Schreibst du mich auf?“'], ['Nils', '„Nein. Dich nicht.“']] }
], ende: () => { if (!G.flags.a2_nacht1_seq) { G.flags.a2_nacht1_seq = true; addChronik(`Tag ${G.day}: Nils fragt, wie der Keim aus Kari herauskommt. Die Antwort schreibt er nicht auf.`); } legDone(); } };

// ---------- 6 · Akt II (E-59): Viggo, die Fackel, die Falle, vor der Übergabe. Aufgerufen aus akt2.js ----------
const SEQ_VIGGO = () => [
  { ...seqBild2('seq_viggo_erkennt', { f: '50% 0%' }, 'key_vigridr_duell', { f: '45% 40%' }), links: 'Kari', lines: [['', 'Kari summt, ohne es zu merken.'], ['Der Alte', '„Das Lied. Das hat deine Mutter gesungen.“']] },
  { ...seqBild2('seq_viggo_erkennt', { f: '68% 6%', z: 1.5 }, 'key_vigridr_duell', { f: '78% 34%', z: 1.8 }), links: 'Kari', lines: [['Viggo', '„Ich bin Viggo, Torvalds Bruder. Und dein Vater.“'], ['Viggo', '„Ich wollte tot sein. Es war einfacher, als dein Vater zu sein.“']] },
  { bild: 'raid', f: '62% 50%', links: 'Kari', lines: [['Kari', '„Torvald ist tot. Du hast ihn am Tor getötet.“'], ['', 'Viggo sieht auf seine Hände.']] },
  { ...seqBild2('seq_viggo_erkennt', { f: '68% 9%', z: 2 }, 'key_vigridr_duell', { f: '78% 26%', z: 2.3 }), links: 'Kari', lines: [['Viggo', '„Der Saft vom Weltenbaum nimmt mir die Gesichter.“'], ['Viggo', '„Ich habe ihn nicht erkannt. Er mich schon.“']] }
];
const SEQ_FACKEL = () => [
  { bild: 'a2_kliff_halle', f: '78% 45%', z: 1.35, links: 'Kari', lines: [['Freya, Anführerin der Küste', '„Vor vierzehn Jahren brannten hier unsere Boote.“'], ['Freya, Anführerin der Küste', '„Bei euch heißt es, Torvald hielt die Fackel.“']] },
  { ...seqBild2('seq_fackelnacht', { f: '0% 10%', z: 2.05 }, 'a2_kliff_halle', { f: '26% 62%', z: 1.8 }), links: 'Astrid', lines: [['Astrid', '„Nein. Das war ich.“'], ['Astrid', '„Ihr wolltet Kari holen. Er war fünf.“']] },
  { ...seqBild2('seq_fackelnacht', { f: '100% 50%', z: 2.05 }, 'a2_kliff_halle', { f: '75% 55%', z: 1.4 }), links: 'Astrid', lines: [['Astrid', '„Torvald ist ins Feuer gerannt und trug ein Kind heraus.“'], ['Astrid', '„Seitdem hinkte er. Und ich habe geschwiegen.“']] }
];
const SEQ_FALLE = g => { const schrein = g === 'wagen' ? 'key_wurzelschrein_wagen' : 'key_wurzelschrein'; return [
  { bild: schrein, f: '50% 50%', lines: [['', 'Kari geht allein vor. Alle sehen nur auf ihn.'], ['', 'Bei den Geiseln stehen nur noch zwei Wachen.']] },
  { ...seqBild2('seq_schrein', { f: '12% 88%', z: 1.4 }, schrein, { f: '20% 45%', z: 1.5 }), links: 'Ylva', lines: [['', G.flags.ylva === 'verschont' ? 'Ylva schießt zweimal. Diesmal trifft sie.' : 'Ylva schießt zweimal. Sie trifft beide Male.'], ['Ylva', '„Du hast mir beigebracht, nur die zu retten, die genug wiegen. Ich habe nachgewogen.“']] },
  { ...seqBild2('seq_schrein', { f: '100% 62%', z: 1.6 }, schrein, { f: '80% 60%', z: 1.6 }), links: 'Ylva', lines: [['Hrimnir', '„Du warst meine Tochter, als ich keine mehr hatte.“'], ['Ylva', '„Ich weiß.“']] },
  { bild: seqBildOder('seq_schrein', schrein), f: '50% 50%', ruhe: 1300, lines: [['', '']] }
]; };
const SEQ_BOLZEN = () => [{ bild: seqBildOder('seq_bolzen', 'key_uebergabe_1'), f: '50% 40%', links: 'Kari', lines: [['', 'Der Bolzen galt Pelle, Ylvas kleinem Bruder.'], ['Kari', '„Wenn ich sterbe, lässt der Keim mich los. Nimm ihn.“']] }];

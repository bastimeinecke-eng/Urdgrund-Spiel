// Die Rast mit Bild (Entwickler, 25.12.2026: „man braucht immer ein Bild bei einer Rast und kann auf die Person zugehen“). Nur neue Läufe.
// Wer dabei ist, sitzt am Feuer. Antippen: ein Gespräch aus BANTER, jedes nur einmal. Sitzende Figuren statt der Gesichter kommen später (B-17).
const RAST_PLATZ = [[13, 42], [31, 32], [56, 32], [76, 42], [92, 26]], RAST_LEUTE = [['astrid', 'Astrid'], ['bror', 'Bror'], ['runa', 'Runa'], ['odr', 'Odd'], ['freja', 'Freya'], ['halfdan', 'Jon'], ['eyvind', 'Nils'], ['andvari', 'Andvari'], ['gunnar', 'Gunnar']];
// [Story] Arbeitstexte, wenn jemand gerade nichts zu erzählen hat (E-85)
const RAST_STILL = { astrid: 'Astrid schärft ein Schwert, das schon scharf ist.', bror: 'Bror hält beide Hände über das Feuer. Darunter wird es dunkel.', runa: 'Runa zählt die Funken. Sie ist bei zweihundert.', odr: 'Odd ölt seine Eule. Sie sieht dabei weg.', freja: 'Freya schnitzt an einem Ruder. Es gibt hier kein Wasser.', halfdan: 'Jon schläft mit offenen Augen. Das behauptet er jedenfalls.', eyvind: 'Nils schreibt und hält die Hand davor.', andvari: 'Andvari rechnet nach, was das Feuer früher gekostet hätte.', gunnar: 'Gunnar zählt die Decken und sieht dann dich an.' };
function rastDabei() {
  const fort = G.flags.a2_geisel && a2Step('lg') >= 2 ? G.flags.a2_geisel : '';   // Wer Hrimnirs Geisel ist, sitzt nicht am Feuer
  const da = { astrid: G.flags.a2_astrid !== 'verurteilt' && fort !== 'astrid', bror: has('bror') && !G.flags.akt2, runa: has('runa'), odr: has('odr'), freja: has('freja'), halfdan: fort !== 'halfdan', eyvind: true, andvari: has('andvari'), gunnar: !G.flags.gunnar_weg };
  const L = RAST_LEUTE.filter(([k]) => da[k]), neu = ([k, n]) => rastGespraech(k, n) >= 0;
  return L.filter(neu).concat(L.filter(x => !neu(x))).slice(0, RAST_PLATZ.length);
}
function rastGespraech(k, n) { G.banter = G.banter || []; const ok = (b, i) => !G.banter.includes(i) && b.need.every(has) && (!b.when || b.when()) && b.lines.some(([w]) => w === n), t = BANTER.findIndex((b, i) => b.tief && ok(b, i)); return t >= 0 ? t : BANTER.findIndex(ok); }   // erst die Gespräche, die die Geschichte erklären (neufassung14.js)
function rastReden(k, n) {
  const el = document.querySelector('#ov-rest .rast14-wort'); if (!el) return; const i = rastGespraech(k, n);
  if (i >= 0) { G.banter.push(i); saveGame(); }
  // Längere Gespräche in Häppchen: Tippen blättert weiter, am Ende schließt es
  const T = []; let z = 0; (i >= 0 ? BANTER[i].lines : [['', RAST_STILL[k]]]).forEach(([w, t]) => { if (!T.length || T[T.length - 1].length >= 3 || z + t.length > 210) { T.push([]); z = 0; } z += t.length; T[T.length - 1].push(w ? `<p><b>${w}:</b> ${t}</p>` : `<p><i>${t}</i></p>`); });
  const seite = n => { el.dataset.rest = T.length - 1 - n; el.innerHTML = T[n].join('') + (n < T.length - 1 ? '<span class="rast14-weiter">Weiter ›</span>' : ''); }; let s = 0; seite(0); el.classList.add('da');
  el.onclick = () => { if (++s < T.length) seite(s); else el.classList.remove('da'); };
  const b = document.querySelector(`#ov-rest [data-wer="${k}"]`); if (b) b.classList.toggle('neu', rastGespraech(k, n) >= 0);
}
function rast14(T, btns, voll) {
  const L = rastDabei(), hin = bossHinweis();
  const ov = overlay('ov-rest', 'Rast am Lagerfeuer', `<div class="rast14-leute">${L.map(([k, n], i) => `<button data-wer="${k}" class="rast14-p${rastGespraech(k, n) >= 0 ? ' neu' : ''}" style="left:${RAST_PLATZ[i][0]}%;top:${RAST_PLATZ[i][1]}%" onclick="rastReden('${k}','${n}')"><img src="assets/portraits/${k}.jpg" alt=""><b>${n}</b></button>`).join('')}</div>
    <div class="rast14-wort"></div><div class="rast14-unten"><div class="rast14-frage">${hin ? `<span class="rast14-hin">${hin.replace(/<[^>]+>/g, '')}</span>` : ''}Wofür nutzt du die Nacht?</div><div class="rast-wahl">${T.map(([z, t, u], i) => `<button class="rast-k${i === 0 && !voll ? ' an' : ''}" ${btns[i].disabled ? 'disabled' : ''} onclick="window._rast(${i})">${RAST_ZEICHEN[z]}<span><b>${t}</b><small>${u}</small></span></button>`).join('')}</div></div>`, [], true);
  ov.classList.add('rast14'); ov.querySelector('.ov-head').insertAdjacentHTML('beforeend', `<span class="lp-kopf">${zeichen('lp')} ${G.hp}/${maxHpEff()}</span>`); if (voll) ov.querySelector('.rast-k').classList.add('blass');
}

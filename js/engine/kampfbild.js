// Kampfanimation „Lebender Holzschnitt“ (A-83, Entwickler 02.01.2027: B mit A als Übergang). Vorlage: werkzeuge/animationsprobe/
// B = harter Wechsel auf ein Angriffsbild, Stillstand beim Treffer, Kamera. Figuren ohne eigenes Bild bewegen sich nur ruhig vor (A).
// Neues Bild: nach assets/gegner/posen/ legen und unten in POSEN eintragen, mehr nicht. Leuchten darf nur Karis Glut.
// h = Höhe des Bildes gegen das Grundbild, fx = Standfuß von links (0 bis 1), gx = Standfuß im Grundbild. Alles am Bild gemessen.
const POSEN = {
  kaelen: { gx: .353, angriff: { h: .894, fx: .22, v: 638 / 480 }, schild: { h: .931, fx: .36, v: 444 / 500 }, getroffen: { h: .931, fx: .372, v: 457 / 500 } },
  pluenderer: { gx: .53, angriff: { h: .957, fx: .673, v: 490 / 471 } },
  fackel: { gx: .504, angriff: { h: .946, fx: .648, v: 509 / 521 } },
};
let SCHLAG_MS = 320, SCHLAG_ART = 'hieb';   // wann die gespielte Karte trifft und wie, liest flushFx
const KB = (() => {
  let gen = 0, cv = null, cx = null, S = [], P = [], tw = [], F = {}, cam = { s: 1, x: 0, y: 0 }, lief = false, alt = 0;
  const bild = {}; for (const k in POSEN) for (const p in POSEN[k]) if (p !== 'gx') { const i = new Image(); i.src = `assets/gegner/posen/${k}_${p}.webp`; bild[k + '_' + p] = i; }
  const Z = (a, b) => a + Math.random() * (b - a), W = () => stage().clientWidth, H = () => stage().clientHeight, px = (x, y) => [x * W() / 100, y * H() / 100], warte = (ms, g) => new Promise((ja, nein) => setTimeout(() => g === gen ? ja() : nein(0), ms));
  // Zeichenfläche liegt über den Figuren und unter Zahlen und Karten
  function flaeche() { const st = stage(); if (cv && cv.parentNode === st) return; cv = document.createElement('canvas'); cv.className = 'kb-flaeche'; const r = Math.min(2, window.devicePixelRatio || 1); cv.width = W() * r; cv.height = H() * r; cx = cv.getContext('2d'); cx.scale(r, r); st.appendChild(cv); }
  const zahl = (s, n) => { const v = Math.sin(n * 12.9 + s) * 43758.5; return v - Math.floor(v) - .5; };
  function malStrich(s) {
    const q = s.t / s.ms, ein = Math.min(1, s.t / 50), aus = q > .6 ? 1 - (q - .6) / .4 : 1, dx = s.x2 - s.x1, dy = s.y2 - s.y1, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, O = [], U = [];
    for (let i = 0; i <= 14; i++) { const p = i / 14 * ein, b = Math.sin(Math.PI * Math.min(1, i / 14 * .94 + .03)) * s.d * aus * (.75 + zahl(s.saat, i) * .5); O.push([s.x1 + dx * p + nx * b, s.y1 + dy * p + ny * b]); U.unshift([s.x1 + dx * p - nx * b, s.y1 + dy * p - ny * b]); }
    cx.beginPath(); O.concat(U).forEach(([x, y], i) => i ? cx.lineTo(x, y) : cx.moveTo(x, y)); cx.closePath(); cx.fillStyle = '#14100c'; cx.fill(); if (s.rand) { cx.lineWidth = 1.3; cx.strokeStyle = 'rgba(246,240,226,.95)'; cx.stroke(); }
  }
  const strich = (x1, y1, x2, y2, d, ms, rand) => S.push({ x1, y1, x2, y2, d, ms, rand, t: 0, saat: Math.random() * 99 });
  const teile = (n, f) => { for (let i = 0; i < n; i++) P.push(Object.assign({ t: 0 }, f())); };
  const boden = () => H() * FUSS / 100;
  const schnee = (x, n, w) => teile(n, () => ({ x: x + Z(-34, 34), y: boden() - 2, vx: Z(-170, 170) * w, vy: Z(-330, -90) * w, g: 760, r: Z(2, 6.5), ms: Z(380, 760), f: Math.random() < .25 ? '#8e9aa3' : '#f4f2ec', rand: 1 }));
  const splitter = (x, y, n, ri) => teile(n, () => ({ x, y, vx: Z(60, 420) * ri, vy: Z(-260, 120), g: 600, r: Z(1, 2), ms: Z(180, 420), f: '#17110c', lin: 1 }));
  const glut = (x, y, n, vx) => teile(n, () => ({ x: x + Z(-9, 9), y: y + Z(-9, 9), vx: (vx || 0) + Z(-60, 60), vy: Z(-130, 30), g: -90, r: Z(3, 10), ms: Z(260, 620), f: ['#ffd08a', '#ff8a2e', '#e0531c', '#3a130a'][Math.floor(Z(0, 4))] }));
  function malen(dt) {
    cx.clearRect(0, 0, W(), H()); S = S.filter(s => (s.t += dt) < s.ms); S.forEach(malStrich); P = P.filter(p => (p.t += dt) < p.ms);
    for (const p of P) { const d = dt / 1000, q = 1 - p.t / p.ms; p.vy += p.g * d; p.x += p.vx * d; p.y += p.vy * d; cx.fillStyle = cx.strokeStyle = p.f;
      if (p.lin) { cx.lineWidth = p.r; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - p.vx * .045, p.y - p.vy * .045); cx.stroke(); continue; }
      const r = p.r * (.4 + .6 * q); cx.beginPath(); for (let i = 0; i < 5; i++) { const w = i * 1.257 + p.r; cx.lineTo(p.x + Math.cos(w) * r * (i % 2 ? .7 : 1), p.y + Math.sin(w) * r); } cx.fill(); if (p.rand) { cx.lineWidth = .8; cx.strokeStyle = 'rgba(30,22,16,.55)'; cx.stroke(); } }
  }
  // Ein Takt für alles: Bewegungen, Kamera, Tusche (14 Bilder je Sekunde wie gedruckt)
  function takt(z) {
    if (!stage() || !C) { lief = false; return; }
    tw = tw.filter(t => { const q = t.ms ? Math.max(0, Math.min(1, (z - t.von) / t.ms)) : 1, e = t.stufen ? Math.ceil(q * t.stufen) / t.stufen : 1 - (1 - q) * (1 - q); for (const k in t.ziel) t.o[k] = t.start[k] + (t.ziel[k] - t.start[k]) * e; if (q >= 1) t.ja(); return q < 1; });
    setzen(); if (z - alt > 70) { if (cv) malen(Math.min(90, z - alt)); alt = z; }
    if (tw.length || S.length || P.length || Object.keys(F).length || cam.s !== 1) requestAnimationFrame(takt); else { lief = false; if (cv) cx.clearRect(0, 0, W(), H()); }
  }
  const los = () => { if (!lief) { lief = true; alt = performance.now(); requestAnimationFrame(takt); } };
  const zu = (o, ziel, ms, stufen) => new Promise((ja, nein) => { const g = gen, start = {}; for (const k in ziel) start[k] = o[k]; tw = tw.filter(t => t.o !== o); tw.push({ o, ziel, start, ms, stufen, von: performance.now(), ja: () => g === gen ? ja() : nein(0) }); los(); });
  // Kamera und Figurbewegung in einem Schritt, weil beide dieselbe CSS-Eigenschaft brauchen. Hand, Leiste und Knöpfe bleiben stehen.
  function setzen() {
    const w = W(), h = H(), s = cam.s, tx = s === 1 ? 0 : Math.min(0, Math.max(w - w * s, w / 2 - cam.x * s)), ty = s === 1 ? 0 : Math.min(0, Math.max(h - h * s, h * .5 - cam.y * s));
    stage().querySelectorAll('.combat-layer, .actor, .kb-pose, .hpbox, .intent, .kb-flaeche, .speer-steckt').forEach(e => {
      const f = e._kb, ox = e.offsetLeft === undefined ? 0 : e.offsetLeft + e.offsetWidth / 2, oy = e.offsetTop === undefined ? 0 : e.offsetTop + e.offsetHeight / 2;
      let x = s === 1 ? 0 : tx + ox * (s - 1), y = s === 1 ? 0 : ty + oy * (s - 1), r = 0;
      if (f && e === f.a) e.classList.toggle('luft', f.dy < -3 || Math.abs(f.r) > 5);
      if (f) { const fx = f.x - ox, fy = f.y - oy, a = f.r * Math.PI / 180, c = Math.cos(a), n = Math.sin(a); r = f.r; x += (f.dx + fx - (fx * c - fy * n)) * s; y += (f.dy + fy - (fx * n + fy * c)) * s; }
      e.style.translate = x || y ? `${x.toFixed(1)}px ${y.toFixed(1)}px` : ''; e.style.rotate = r ? r.toFixed(2) + 'deg' : ''; e.style.scale = f && f.sx < 0 && e === f.pose ? `${-s} ${s}` : s === 1 ? '' : s.toFixed(3);
    });
  }
  const kamera = (x, y, s, ms) => { if (s > 1) { cam.x = x; cam.y = y; } return zu(cam, { s }, ms).catch(() => {}); };
  function beben(w) { stage().animate([{ translate: '0 0' }, { translate: `${-w}px ${w / 2}px` }, { translate: `${w * .8}px ${-w * .4}px` }, { translate: `${-w * .4}px 0` }, { translate: '0 0' }], { duration: 240, easing: 'steps(5)' }); }
  // Figur: i = -1 Kari (oder Ylva), sonst Gegner
  function figur(i) {
    if (F[i]) return F[i]; const a = stage().querySelector(i < 0 ? '.actor.hero' : `.actor.enemy[data-enemy="${i}"]`); if (!a) return null;
    const lay = enemyLayout(), L = i < 0 ? Object.assign({ x: PLAYER_X }, lay.held) : lay[i]; if (!L) return null;
    const key = i < 0 ? (a.querySelector('.ylva-kniet, .klassen-held') ? '' : 'kaelen') : figurKey(C.enemies[i]), [x, y] = px(L.x, FUSS);
    const f = F[i] = { a, i, key, x, y, dx: 0, dy: 0, r: 0, sx: 1, ri: i < 0 ? 1 : -1, w: L.w * W() / 100, h: L.h * H() / 100, L }; a._kb = f; return f;
  }
  const hat = (f, p) => POSEN[f.key] && POSEN[f.key][p] && bild[f.key + '_' + p].naturalWidth > 0;
  function pose(f, p) {
    if (f.pose) { f.pose.remove(); f.pose = null; } f.a.classList.remove('kb-weg'); if (!p || !hat(f, p)) return false;
    const q = POSEN[f.key][p], im = f.a.querySelector('.gegner-fig'); if (!im) return false; const hoch = im.offsetHeight, breit = im.offsetWidth;
    const fuss = f.x + (POSEN[f.key].gx - .5) * breit, h = hoch * q.h, b = h * q.v, d = document.createElement('img'); d.src = bild[f.key + '_' + p].src; d.className = 'kb-pose'; d.alt = '';
    d.style.cssText = `left:${fuss - b * q.fx}px;top:${f.y - h}px;width:${b}px;height:${h}px;z-index:${getComputedStyle(f.a).zIndex}`; d._kb = f; f.a.after(d); f.pose = d; f.a.classList.add('kb-weg'); setzen(); return true;
  }
  const fertig = f => { pose(f, null); f.dx = f.dy = f.r = 0; setzen(); f.a.classList.remove('luft'); delete f.a._kb; delete F[f.i]; };
  const spiel = fn => { const g = gen; fn(g).catch(e => { if (e) console.warn('Kampfbild:', e); }); };
  const brust = f => [f.x - f.ri * f.w * (f.i < 0 ? -.1 : .06), f.y - f.h * .58];
  // ---------- Kari greift an. Der Treffer selbst kommt mit dem Ereignis „hit“ (treffer) ----------
  const ZEIT = { hieb: 290, stoss: 290, rund: 250, schwer: 480, faust: 270, ramme: 300, wurf: 300, ball: 300, pfeil: 240, glut: 400, helfer: 260 };
  function artVon(c, id) {
    if (G.volk === 'ylva' || G.figur === 'ylva') return /^(vy|gef)_/.test(id) ? 'helfer' : 'pfeil';
    if (/^gef_/.test(id)) return 'helfer'; if (c.faction === 'funke') return 'glut'; if (id === 'k_ball') return 'ball'; if (c.wurf || id === 'k_reihe') return 'wurf';
    if (c.aoe) return 'rund'; if (['k_ausholen', 'k_zhieb'].includes(id) || id !== 'k_wand' && (c.cost >= 2 && !(c.hits > 1) || c.dmg >= 10)) return 'schwer';
    if (['k_stoss', 'k_wand', 'k_wall'].includes(id)) return 'ramme'; if (['k_faust', 'k_dreimal', 'k_kratz', 'k_weh', 'k_wieder'].includes(id)) return 'faust';
    return ['speerhieb', 'k_gabel', 'k_anlauf', 'k_dann', 'k_tspeer'].includes(id) ? 'stoss' : 'hieb';
  }
  function angriff(c, id, ziel, anzahl) {
    anzahl = Math.max(1, anzahl || 1);
    const art = artVon(c, id), lebt = C.enemies.findIndex(e => e.hp > 0), i = ziel != null ? ziel : C.target != null && C.enemies[C.target] ? C.target : Math.max(0, lebt); SCHLAG_ART = art; SCHLAG_MS = ZEIT[art];
    flaeche(); los(); const f = figur(-1), z = figur(i); if (!f || !z) return; const tot = C.enemies[i].hp <= 0, [bx, by] = brust(z), g0 = z.i; if (!tot) fertig(z); else delete F[g0];
    f.nr = (f.nr || 0) + 1; f.dx = f.r = 0; pose(f, null);
    const st = stage().querySelector('.speer-steckt'); if (st && art === 'wurf') { st.style.visibility = 'hidden'; setTimeout(() => { st.style.visibility = ''; }, SCHLAG_MS); }   // der Speer steckt erst, wenn er da ist
    spiel(async g => {
      const [hx, hy] = brust(f);
      if (art === 'helfer') { helfer(id); return fertig(f); }
      if (art === 'pfeil') { await warte(90, g); for (let k = 0; k < Math.min(3, anzahl); k++) setTimeout(() => g === gen && fliegt(hx + f.w * .3, hy - 4 + k * 9, bx, by + k * 12, 140, 'pfeil'), k * 110); await zu(f, { dx: -14, r: -3 }, 40, 1); if (anzahl > 1) await warte(110 * (anzahl - 1), g); await zu(f, { dx: 0, r: 0 }, 200, 3); return fertig(f); }
      if (art === 'wurf' || art === 'ball') { await zu(f, { dx: -14, r: -6 }, 90, 3); await warte(60, g); fliegt(hx + 20, hy - 10, bx, by, 140, art, art === 'wurf' ? 22 : 0); await zu(f, { dx: 12, r: 4 }, 50, 1); await warte(150, g); await zu(f, { dx: 0, r: 0 }, 130, 3); return fertig(f); }
      if (art === 'glut') { const bg = stage().querySelector('.combat-layer'); bg && bg.animate([{ filter: 'none' }, { filter: 'brightness(.5)', offset: .12 }, { filter: 'brightness(.5)', offset: .7 }, { filter: 'none' }], { duration: 760 }); glut(hx, hy, 24); await zu(f, { dx: -10, r: -3 }, 60); await warte(170, g); pose(f, 'angriff'); zu(f, { dx: 20, r: 0 }, 50, 1).catch(() => {});
        for (let k = 1; k <= 5; k++) { glut(hx + 30 + (bx - hx - 30) * k / 5, hy + (by - hy) * k / 5, 12, 130); await warte(22, g); } glut(bx, by, 46); await warte(170, g); pose(f, null); await zu(f, { dx: 0 }, 130, 3); return fertig(f); }
      // Jeder Nahkampf bewegt sich anders: Stich gerade, Hieb von unten, Faust dicht dran und mehrfach, Schildstoß, Sprung von oben, Drehung quer durch alle
      const mit = art === 'ramme' ? 'schild' : 'angriff', b = art !== 'faust' && hat(f, mit), lanze = art === 'faust' || art === 'ramme' ? f.w * .62 : b ? f.h * .92 : f.w * .5, ruhig = f.key !== 'kaelen', weg = Math.max(30, (bx - f.x - lanze) * (ruhig ? .35 : 1)), spaet = (anzahl - 1) * 110;
      if (art === 'schwer') { kamera(f.x, by, 1.08, 200); await zu(f, { dx: -20, r: -10 }, 150, 3); await warte(70, g); pose(f, mit); f.r = -24; await zu(f, { dx: weg * .55, dy: -Math.min(f.h * .2, Math.max(0, f.y - f.h - 34)), r: -12 }, 130, 4); await warte(40, g); await zu(f, { dx: weg, dy: 0, r: 20 }, 60, 2); await warte(300, g); }
      else if (art === 'rund') { await zu(f, { dx: -16, r: -6 }, 80, 2); await warte(60, g); const ende = Math.max(30, Math.min(weg, figurX(0) - f.x - f.w * 1.05)); pose(f, mit); bogen(f, ende); for (let k = 1; k <= 4; k++) { f.dx = ende * k / 4; f.sx = k % 2 ? -1 : 1; f.r = k % 2 ? 6 : -6; setzen(); await warte(42, g); } f.sx = 1; f.r = 8; setzen(); await warte(170, g); }
      else if (art === 'faust') { await zu(f, { dx: -10, r: -4 }, 80, 2); await warte(90, g); await zu(f, { dx: weg, r: 7 }, 70, 2); for (let k = 0; k < anzahl; k++) { f.dx = weg + 12; f.r = k % 2 ? 3 : 12; setzen(); await warte(60, g); f.dx = weg - 6; f.r = k % 2 ? 9 : 2; setzen(); await warte(50, g); } await warte(60, g); }
      else if (art === 'ramme') { pose(f, mit); await zu(f, { dx: -18, r: -5 }, 120, 3); await warte(80, g); await zu(f, { dx: weg, r: 8 }, 70, 3); await warte(180, g); }
      else if (art === 'hieb') { await zu(f, { dx: -12, r: 9 }, 90, 2); await warte(110, g); pose(f, mit); f.r = 24; await zu(f, { dx: weg, r: -20 }, 70, 3); await warte(150 + spaet, g); }
      else { await zu(f, { dx: -14, r: -2 }, 90, 2); await warte(110, g); pose(f, mit); for (let k = 0; k < 4; k++) strich(f.x - 20, f.y - f.h * (.85 - k * .17), f.x + weg + 30, f.y - f.h * (.85 - k * .17), 1.2, 150); await zu(f, { dx: weg }, 60, 2); await warte((tot ? 300 : 150) + spaet, g); }
      pose(f, null); f.r = 0; f.sx = 1; f.dy = 0; f.dx = weg * .5; await zu(f, { dx: 0 }, 120, 3); fertig(f);
    });
  }
  const figurX = i => (enemyLayout()[i] || { x: 70 }).x * W() / 100;
  // Ein langer waagrechter Zug durch alle Gegner, leicht gebogen aus drei Strichen
  function bogen(f, ende) { const y = f.y - f.h * .5, a = f.x + f.w * .2, b = f.x + ende + f.w * 1.1 + Math.max(0, figurX(C.enemies.length - 1) - f.x - ende - f.w * .6); setTimeout(() => { if (!C) return; strich(a, y + 26, (a + b) / 2, y - 6, 5, 420, 1); strich((a + b) / 2 - 20, y - 6, b, y + 18, 6, 420, 1); }, 90); }
  // Gefährten schlagen sichtbar zu: Sie treten hinter Kari ins Bild, hart geschnitten, und sind gleich wieder weg
  function helfer(id, zx) { const k = id.replace(/^(gef|vy)_/, ''), cp = COMPANIONS[k] || { portrait: k }; const d = document.createElement('img'); d.className = 'kb-helfer'; d.alt = ''; d.src = `assets/portraits/frei/${cp.portrait}.webp`; d.onerror = () => d.remove(); d.style.cssText = `left:${W() * .34}px;top:${H() * .14}px;height:${H() * FUSS / 100 - H() * .14}px`; stage().appendChild(d); d.animate([{ translate: '-60px 0', rotate: '-4deg' }, { translate: '0 0', rotate: '0deg', offset: .3 }, { translate: '34px 0', rotate: '5deg', offset: .42 }, { translate: '34px 0', rotate: '5deg', offset: .8 }, { translate: '0 0', rotate: '0deg' }], { duration: 620, easing: 'steps(4)' }); setTimeout(() => d.remove(), 620); for (let k = 0; k < 4; k++) setTimeout(() => C && schnee(W() * .34 + 26 + k * 24, 12, .7), 60 + k * 90); }
  function fliegt(x1, y1, x2, y2, ms, was, endw) {
    const d = document.createElement('div'), w = { ball: 18, pfeil: 60, wurf: 118 }[was]; d.className = 'kb-flug'; d.style.cssText = `left:${x1}px;top:${y1}px;width:${w}px;transform:rotate(${Math.atan2(y2 - y1, x2 - x1)}rad)`;
    d.innerHTML = was === 'ball' ? '<svg viewBox="0 0 20 20"><path d="M10 1l6 3 3 6-3 6-6 3-6-2-3-7 3-6z" fill="#f4f2ec" stroke="#1d1712" stroke-width="1.6"/></svg>' : `<svg viewBox="0 0 120 14"><path d="M4 7H104" stroke="#f0e9da" stroke-width="7"/><path d="M4 7H104" stroke="#1d1712" stroke-width="4"/><path d="M100 1 120 7 100 13Z" fill="#e9e4d8" stroke="#1d1712" stroke-width="1.6"/>${was === 'pfeil' ? '<path d="M2 1 16 7 2 13M12 1 26 7 12 13" stroke="#1d1712" stroke-width="2.4" fill="none"/>' : ''}</svg>`;
    stage().appendChild(d); d.animate([{ translate: '0 -50%', rotate: endw ? '-10deg' : '0deg' }, { translate: `${x2 - x1 - w * .7}px ${y2 - y1 - (endw ? 14 : 0)}px`, rotate: endw ? endw + 'deg' : '0deg' }], { duration: ms, easing: 'steps(4)', fill: 'forwards' }); setTimeout(() => d.remove(), ms + 20);
  }
  // ---------- Getroffen: Tusche, Stillstand, Rückstoß ----------
  function treffer(i, v, n, eigen) {
    const art = eigen ? SCHLAG_ART : 'still', e = C.enemies[i]; flaeche(); los(); const f = figur(i); if (!f || !e) return; const [x, y] = brust(f), tot = e.hp <= 0, gross = tot || v >= 12 || art === 'schwer';
    if (v <= 0) { strich(x - 26, y - 20, x - 20, y + 22, 2, 220, 1); return fertig(f); }
    if (art === 'faust' || art === 'ramme') { const ox = x + (n % 2 ? 10 : -8), oy = y + (n % 3 - 1) * 26, l = art === 'ramme' ? 62 : 40; for (let k = 0; k < 9; k++) { const w = k * .698 + n, a = l * (k % 2 ? .6 : 1); strich(ox + Math.cos(w) * a * .32, oy + Math.sin(w) * a * .32, ox + Math.cos(w) * a, oy + Math.sin(w) * a, art === 'ramme' ? 4 : 3, 240, 1); } splitter(ox, oy, 8, 1); if (art === 'ramme') { schnee(x, 14, .8); beben(4); } }
    if (art === 'hieb' || art === 'helfer') { const u = n % 2 ? 1 : -1, d = 6; strich(x - 62, y - 56 * u, x + 56, y + 46 * u, d, 330, 1); strich(x - 44, y - 60 * u, x + 62, y + 26 * u, 2, 290); splitter(x, y, 8, 1); }
    if (art === 'stoss' || art === 'wurf') { const o = n * 16; strich(x - 70, y + o + 1, x + 74, y + o - 5, 5, 280, 1); splitter(x + 10, y, 16, 1); schnee(x, 10, .7); }
    if (art === 'pfeil') { const o = n * 12; strich(x - 46, y + o + 2, x + 40, y + o - 4, 4, 280, 1); strich(x - 6, y + o - 22, x + 8, y + o + 22, 2.4, 240); splitter(x, y + o, 15, 1); beben(2); }
    if (art === 'ball') teile(18, () => ({ x, y, vx: Z(-150, 150), vy: Z(-200, 40), g: 700, r: Z(2, 6), ms: Z(260, 520), f: '#f4f2ec', rand: 1 }));
    if (art === 'schwer') { strich(x - 62, y - 84, x + 44, y + 78, 7, 430, 1); strich(x - 38, y - 88, x + 62, y + 60, 2.4, 380); splitter(x, y, 20, 1); schnee(x + 10, 36, 1.15); beben(8); }
    if (art === 'glut') glut(x, y, 14); if (art === 'still') strich(x - 22, y - 18, x + 20, y + 16, 2.2, 240);
    if (gross && eigen) kamera(x - 30, y + 20, art === 'schwer' || tot ? 1.2 : 1.07, 60).then(() => setTimeout(() => kamera(0, 0, 1, 190), 260));
    if (tot) { delete f.a._kb; delete F[i]; if (eigen) schnee(x + 40, 18, .9); return; }
    const w = { hieb: 14, rund: 22, faust: 9, ramme: 42, stoss: 34, wurf: 30, pfeil: 16, schwer: 46, glut: 18, helfer: 20, ball: 5, still: 5 }[art], dreh = { schwer: 8, stoss: 3, still: 1, ramme: 9, pfeil: 6, faust: n % 2 ? -3 : 5 }[art] || 4;
    spiel(async g => { pose(f, 'getroffen'); if (art !== 'ball' && art !== 'still') f.a.classList.add('kb-tusche'); setTimeout(() => f.a.classList.remove('kb-tusche'), 50); await warte({ schwer: 130, stoss: 70, glut: 70 }[art] || 45, g); await zu(f, { dx: w, r: dreh }, 60, 1); await warte(90, g); pose(f, null); await zu(f, { dx: 0, r: 0 }, 150, 3); fertig(f); });
  }
  // ---------- Gegner greift an, Kari wird rund 275 ms später getroffen ----------
  const ART_G = { frostwolf: 'kralle', leitwolf: 'kralle', kampfhund: 'kralle', kesselhund: 'kralle', baer: 'pranke', schuetze: 'pfeil', hrimnirs_jaeger: 'pfeil', nachhut_jaeger: 'pfeil', ketill: 'pfeil', pluenderer_hauptmann: 'schwer', schmiedeautomat: 'schwer', schildwaechter: 'stoss', hallvard: 'stoss', hrimnirs_garde: 'stoss' };
  let VON = 'hieb';
  function gegner(i) {
    flaeche(); los(); const f = figur(i), e = C.enemies[i]; if (!f || !e) return; const it = stage().querySelector(`.intent[data-enemy="${i}"]`), schlaegt = C.zuletzt ? C.zuletzt[i] !== false : true; VON = ART_G[f.key] || 'hieb'; const k = figur(-1); if (!k) return;
    spiel(async g => {
      const [hx, hy] = brust(k), [x, y] = brust(f); if (!schlaegt) { await zu(f, { dx: 8, r: 2 }, 120, 3); await warte(120, g); await zu(f, { dx: 0, r: 0 }, 130, 3); return fertig(f); }
      if (VON === 'pfeil') { await zu(f, { r: 1, dx: 4 }, 110, 2); await warte(20, g); fliegt(x - f.w * .4, y, hx, hy, 130, 'pfeil'); await zu(f, { dx: 12, r: 2 }, 40, 1); await warte(150, g); await zu(f, { dx: 0, r: 0 }, 130, 3); return fertig(f); }
      const tier = VON === 'kralle' || VON === 'pranke', b = hat(f, 'angriff'), nah = -(f.x - k.x - f.w * .5 - k.w * (b ? .55 : .3)), weg = b || tier ? nah : Math.max(nah, -f.w * .55);
      await zu(f, { dx: 16, r: tier ? 0 : 6 }, 120, 3); await warte(80, g); pose(f, 'angriff'); f.r = 7; if (tier) { f.r = 0; await zu(f, { dx: weg * .55, dy: VON === 'pranke' ? -14 : -f.h * .5, r: 10 }, 45, 1); await zu(f, { dx: weg, dy: VON === 'pranke' ? 0 : -f.h * .12, r: -12 }, 45, 1); } else await zu(f, { dx: weg, r: -4 }, 65, 2);
      await warte(190, g); pose(f, null); f.r = f.dy = 0; f.dx = weg * .5; await zu(f, { dx: 0 }, 130, 3); fertig(f);
    });
  }
  function kariGetroffen(v, fremd) {
    flaeche(); los(); const f = figur(-1); if (!f) return; const [x, y] = brust(f), art = fremd ? VON : 'still', gross = v >= 8 || art === 'schwer';
    if (art === 'hieb') { strich(x + 58, y - 60, x - 46, y + 48, 7, 340, 1); splitter(x, y, 12, -1); } if (art === 'stoss') { strich(x + 74, y - 4, x - 60, y + 4, 5, 300, 1); splitter(x, y, 12, -1); } if (art === 'pfeil') { strich(x + 34, y - 2, x - 22, y + 3, 3, 260, 1); splitter(x, y, 8, -1); }
    if (art === 'kralle' || art === 'pranke') for (let k = 0; k < 3; k++) strich(x + 44 - k * 20, y - 46 + k * 4, x + 4 - k * 20, y + 40 + k * 4, art === 'pranke' ? 7 : 4, 340, 1);
    if (art === 'schwer') { strich(x + 10, y - 104, x - 14, y + 92, 12, 460, 1); schnee(x, 30, 1.1); } if (art === 'still') strich(x - 16, y - 14, x + 16, y + 12, 2.2, 240);
    if (art !== 'still') { beben(gross ? 7 : 4); kamera(x + 20, y + 20, gross ? 1.14 : 1.05, 50).then(() => setTimeout(() => kamera(0, 0, 1, 180), 190)); }
    spiel(async g => { pose(f, 'getroffen'); const el = f.pose || f.a; el.classList.add('kb-tusche'); setTimeout(() => el.classList.remove('kb-tusche'), 50); await warte(50, g); await zu(f, { dx: art === 'still' ? -5 : gross ? -34 : -20, r: -3 }, 60, 1); await warte(130, g); pose(f, null); await zu(f, { dx: 0, r: 0 }, 150, 3); fertig(f); });
  }
  function schild(stoss) {
    flaeche(); los(); const f = figur(-1); if (!f) return; const [x, y] = brust(f); if (stoss) { strich(x + f.w * .42, y - 30, x + f.w * .5, y + 34, 3.5, 260, 1); splitter(x + f.w * .45, y, 12, 1); }
    spiel(async g => { pose(f, 'schild'); await zu(f, { dx: stoss ? -8 : 6 }, 50, 1); await warte(stoss ? 220 : 330, g); pose(f, null); await zu(f, { dx: 0 }, 110, 2); fertig(f); });
  }
  // Das Leben sinkt erst mit dem Schlag: Die Bühne ist schon neu gezeichnet, darum den Balken auf den alten Stand heben und je Treffer senken
  function balken(i, um) { const b = stage().querySelector(i < 0 ? '.hero-hp .bar' : `.hpbox[data-enemy="${i}"] .bar`); if (!b) return; const max = i < 0 ? maxHpEff() : C.enemies[i].maxHp, hp = i < 0 ? G.hp : C.enemies[i].hp, f = b.querySelector('.fillr'), l = b.querySelector('.lbl'), T = i < 0 ? document.querySelector('#topbar .stat.hp b') : null;
    b._rest = (b._rest || 0) + um; const w = Math.max(0, Math.min(max, hp + b._rest)); f.style.width = w / max * 100 + '%'; if (l) { const t = l.textContent; l.textContent = t.replace(/^\s*\d+/, w); } if (T) T.textContent = w + '/' + max; }
  const neu = () => { gen++; tw = []; S = []; P = []; F = {}; cam.s = 1; cv = null; SCHLAG_MS = 320; };
  return { balken, angriff, treffer, gegner, kariGetroffen, schild, neu, artVon };
})();
{
  const ka = kartenAktion; kartenAktion = function (c, id, ziel, anzahl) {
    if (!fxAn()) return; if (c.type === 'Angriff') return KB.angriff(c, id || '', ziel, anzahl); SCHLAG_MS = 320; SCHLAG_ART = 'still';
    if (aktionsArt(c) === 'schild' || c.block) return KB.schild(false); ka(c);
  };
  const rc = renderCombat; renderCombat = function () { KB.neu(); return rc.apply(this, arguments); };
}

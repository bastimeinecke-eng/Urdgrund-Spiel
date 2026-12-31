// Ton ohne Dateien: kleine Klänge werden mit WebAudio erzeugt (Wind, Schläge, Karten, Glocke).
// Ton ist standardmäßig AUS (Prototyp: erzeugte Klänge sind noch Platzhalter), Schalter im Menü. Startet erst nach dem ersten Tippen (Browser-Regel).
let AC = null, WIND = null;
let SOUND_ON = (() => { try { return localStorage.getItem('urd_ton') === 'an'; } catch (e) { return false; } })();
function audio() {
  if (!SOUND_ON) return null;
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
  if (AC.state === 'suspended') AC.resume();
  return AC;
}
function noiseBuf(ac, sec) {
  const b = ac.createBuffer(1, ac.sampleRate * sec, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}
function env(ac, node, a, peak, dec) {
  const g = ac.createGain(), t = ac.currentTime;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec);
  node.connect(g); g.connect(ac.destination); return g;
}
function sfx(kind) {
  const ac = audio(); if (!ac) return;
  const t = ac.currentTime;
  if (kind === 'hit' || kind === 'hitBig') {
    const n = ac.createBufferSource(); n.buffer = noiseBuf(ac, .3);
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = kind === 'hitBig' ? 900 : 1600; n.connect(f);
    env(ac, f, .005, kind === 'hitBig' ? .7 : .45, .22); n.start();
    const o = ac.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(kind === 'hitBig' ? 90 : 140, t); o.frequency.exponentialRampToValueAtTime(40, t + .2);
    env(ac, o, .005, .5, .2); o.start(); o.stop(t + .3);
  } else if (kind === 'hurt') {
    const o = ac.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(55, t + .3);
    env(ac, o, .01, .5, .3); o.start(); o.stop(t + .4);
  } else if (kind === 'card') {
    const n = ac.createBufferSource(); n.buffer = noiseBuf(ac, .15);
    const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(1800, t); f.frequency.linearRampToValueAtTime(4000, t + .1); n.connect(f);
    env(ac, f, .01, .25, .1); n.start();
  } else if (kind === 'fire') {
    const n = ac.createBufferSource(); n.buffer = noiseBuf(ac, .6);
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700; n.connect(f);
    env(ac, f, .05, .4, .5); n.start();
  } else if (kind === 'chime' || kind === 'reward') {
    (kind === 'reward' ? [523, 659, 784, 1046] : [659, 988]).forEach((fq, i) => {
      const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = fq;
      const g = ac.createGain(), s = t + i * .09;
      g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(.18, s + .02); g.gain.exponentialRampToValueAtTime(0.0001, s + 1.2);
      o.connect(g); g.connect(ac.destination); o.start(s); o.stop(s + 1.3);
    });
  } else if (kind === 'horn') {   // das Horn auf der Nordmauer (E-78)
    [98, 147, 196].forEach((fq, i) => { const o = ac.createOscillator(), f = ac.createBiquadFilter(); o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 520; o.frequency.setValueAtTime(fq * .94, t); o.frequency.linearRampToValueAtTime(fq, t + .25); o.connect(f); env(ac, f, .3, [.3, .16, .07][i], 1.5); o.start(); o.stop(t + 1.9); });
  } else if (kind === 'page') {
    const n = ac.createBufferSource(); n.buffer = noiseBuf(ac, .12);
    const f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 2500; n.connect(f);
    env(ac, f, .02, .12, .08); n.start();
  }
}
// Leiser Wind als Hintergrund
function windOn() {
  const ac = audio(); if (!ac || WIND) return;
  const n = ac.createBufferSource(); n.buffer = noiseBuf(ac, 4); n.loop = true;
  const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = .7;
  const lfo = ac.createOscillator(); lfo.frequency.value = .08; const lg = ac.createGain(); lg.gain.value = 220; lfo.connect(lg); lg.connect(f.frequency); lfo.start();
  const g = ac.createGain(); g.gain.value = .045;
  n.connect(f); f.connect(g); g.connect(ac.destination); n.start();
  WIND = { n, g, lfo };
}
function windOff() { if (WIND) { try { WIND.n.stop(); WIND.lfo.stop(); } catch (e) {} WIND = null; } }
function toggleSound() {
  SOUND_ON = !SOUND_ON;
  try { localStorage.setItem('urd_ton', SOUND_ON ? 'an' : 'aus'); } catch (e) {}
  if (SOUND_ON) windOn(); else windOff();
  document.querySelectorAll('.soundbtn').forEach(b => { b.textContent = SOUND_ON ? '♪' : '♪̸'; });
}
function soundButton() { return `<button class="btn small soundbtn" onclick="toggleSound()" aria-label="Ton an/aus">${SOUND_ON ? '♪' : '♪̸'}</button>`; }
addEventListener('pointerdown', () => { if (SOUND_ON) windOn(); }, { once: true });

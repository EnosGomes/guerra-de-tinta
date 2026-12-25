/* SOM: tudo feito na hora, sem arquivos. pan de -1 (esquerda) a 1 (direita). */
let ac, saida, ruido, amb = null, mudo = false;
export const som = {
  liga() { if (ac) { ac.resume?.(); return; } try { ac = new (window.AudioContext || window.webkitAudioContext)(); saida = ac.createGain(); saida.gain.value = mudo ? 0 : .7; saida.connect(ac.destination); ruido = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch { ac = null; } },
  mudo(v) { mudo = v; if (ac) saida.gain.value = v ? 0 : .7; },
  nota(f0, f1, dur, vol = .2, tipo = 'sine', pan = 0, em = 0) { if (!ac) return; const t = ac.currentTime + em, o = ac.createOscillator(), g = ac.createGain(), p = ac.createStereoPanner(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur); p.pan.value = pan; o.connect(g).connect(p).connect(saida); o.start(t); o.stop(t + dur + .02); },
  chiado(freq, dur, vol, pan = 0, em = 0) { if (!ac) return; const t = ac.currentTime + em, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), p = ac.createStereoPanner(); s.buffer = ruido; f.type = 'bandpass'; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); p.pan.value = pan; s.connect(f).connect(g).connect(p).connect(saida); s.start(t, Math.random() * .7); s.stop(t + dur); },
  passo(vol, pan) { this.chiado(300 + Math.random() * 150, .08, vol, pan); },
  risada(vol, pan) { const b = 620 + Math.random() * 260; for (let i = 0; i < 4; i++) this.nota(b * (1.15 - i * .06), b * .85, .1, vol, 'triangle', pan, i * .12); },
  pulo() { this.nota(240, 470, .16, .13, 'triangle'); },
  cai(f) { this.chiado(190, .14, .25 + f * .3, 0); this.nota(130, 60, .1, .1 + f * .25); },
  porta(abre, vol = .3, pan = 0) { this.nota(abre ? 180 : 260, abre ? 330 : 150, .22, vol * .35, 'sawtooth', pan); this.chiado(abre ? 700 : 260, .12, vol, pan, abre ? .05 : .2); },
  galinha(vol, pan) { for (let i = 0; i < 3; i++) this.nota(620 + i * 90, 480, .09, vol, 'square', pan, .1 + i * .13); },
  vento() { this.chiado(1500, .16, .18); this.nota(500, 190, .15, .05); },
  plaft(pan = 0) { this.chiado(2400, .09, .7, pan); this.chiado(700, .14, .5, pan, .02); this.nota(700, 1100, .12, .14, 'triangle', pan, .08); },
  folha(pan = 0) { for (let i = 0; i < 4; i++) this.chiado(2600 + i * 400, .09, .25, pan, i * .06); },
  conta(n) { this.nota(n === 1 ? 660 : 440, n === 1 ? 660 : 440, .14, .16, 'triangle'); },
  viu() { this.nota(520, 1040, .13, .2, 'square'); this.nota(1040, 1040, .16, .14, 'square', 0, .13); },
  bate() { this.nota(190, 80, .14, .5); this.nota(190, 80, .14, .5, 'sine', 0, .16); this.nota(240, 80, .2, .6, 'sine', 0, .32); [523, 659, 784].forEach((f, i) => this.nota(f, f, .2, .14, 'triangle', 0, .42 + i * .09)); },
  salvou() { [784, 587, 440].forEach((f, i) => this.nota(f, f * .97, .18, .16, 'triangle', 0, i * .13)); },
  ganhou() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.nota(f, f, .24, .17, 'triangle', 0, i * .14)); },
  /* bola */
  chute(f = .5, pan = 0) { this.nota(210 + f * 60, 70, .12, .3 + f * .35, 'sine', pan); this.chiado(900 + f * 900, .06, .2 + f * .3, pan); },
  toque(pan = 0) { this.nota(190, 110, .06, .12, 'sine', pan); },
  quica(f, pan = 0) { this.nota(170, 90, .08, Math.min(.35, f * .05), 'sine', pan); },
  quina(pan = 0) { this.nota(330, 150, .09, .4, 'triangle', pan); this.chiado(1800, .05, .4, pan); },
  trave(pan = 0) { this.nota(880, 820, .5, .3, 'triangle', pan); this.nota(1330, 1290, .35, .14, 'sine', pan); this.chiado(1200, .06, .5, pan); },
  apito(n = 1) { for (let i = 0; i < n; i++) { const e = i * .28, d = i === n - 1 ? .5 : .18; this.nota(2350, 2300, d, .1, 'square', 0, e); this.nota(2480, 2420, d, .08, 'square', 0, e); } },
  torcida(f = 1) { for (let i = 0; i < 7; i++) { this.chiado(600 + Math.random() * 900, .5 + Math.random() * .7, .16 * f, Math.random() * 1.4 - .7, i * .09); this.nota(330 + Math.random() * 260, 420 + Math.random() * 200, .5, .035 * f, 'sawtooth', Math.random() * 1.4 - .7, i * .07); } },
  eita() { for (let i = 0; i < 4; i++) this.nota(300 + i * 45, 520 + i * 40, .32, .06, 'sawtooth', i * .4 - .6, i * .03); },
  uuh() { for (let i = 0; i < 4; i++) this.nota(430 + i * 40, 210 + i * 25, .55, .06, 'sawtooth', i * .4 - .6, i * .03); },
  /* ginásio: um murmúrio contínuo que sobe quando a jogada esquenta */
  ambiente(liga) { if (!ac) return; if (!liga) { amb?.s.stop(); amb = null; return; } if (amb) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido; s.loop = true; f.type = 'bandpass'; f.frequency.value = 620; f.Q.value = .6; g.gain.value = .035; s.connect(f).connect(g).connect(saida); s.start(); amb = { s, g }; },
  sobe(v = .12, dur = 1.4) { if (!amb) return; const t = ac.currentTime, p = amb.g.gain; p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(v, t + .12); p.exponentialRampToValueAtTime(.035, t + dur); },
  bolada(f, pan = 0) { this.chiado(1500, .07, .6 + f * .3, pan); this.nota(240, 70, .16, .5, 'sine', pan); this.chiado(420, .12, .4, pan, .015); },
  agarrou(pan = 0) { this.chiado(800, .06, .5, pan); this.nota(180, 120, .08, .35, 'sine', pan); this.nota(620, 930, .12, .13, 'triangle', pan, .05); },
  mae() { this.nota(700, 880, .3, .16, 'triangle'); this.nota(880, 560, .6, .16, 'triangle', 0, .32); }
};
/* tinta e música: um baiãozinho inventado na hora, com zabumba, triângulo e sanfona */
let mus = null, volM = 1;
Object.assign(som, {
  jato(v, pan = 0) { this.chiado(1500 + Math.random() * 700, .07, .2 * v, pan); this.nota(260 + Math.random() * 60, 150, .05, .05 * v, 'sine', pan); },
  ploc(v, pan = 0) { this.nota(420 + Math.random() * 260, 130, .08, .11 * v, 'sine', pan); this.chiado(700, .06, .13 * v, pan); },
  splash(v, pan = 0) { this.chiado(520, .32, .8 * v, pan); this.chiado(1900, .2, .35 * v, pan, .03); this.nota(190, 60, .22, .35 * v, 'sine', pan); },
  jorro(v) { this.chiado(1250 + Math.random() * 250, .16, .17 * v); this.chiado(420, .16, .12 * v); }, bipe(v) { this.nota(1250, 1250, .06, .16 * v, 'square'); }, toc(v) { this.nota(240, 150, .07, .25 * v, 'triangle'); },
  gelo(v) { [1900, 2500, 3100].forEach((f, i) => this.nota(f, f * .8, .16, .08 * v, 'triangle', 0, i * .04)); this.chiado(5200, .2, .3 * v); }, glub(v) { this.nota(220, 480, .12, .16 * v, 'sine'); this.nota(260, 560, .12, .14 * v, 'sine', 0, .13); },
  tirao(v) { this.chiado(1800, .22, .9 * v); this.nota(520, 70, .2, .4 * v, 'triangle'); }, tampa(v) { this.nota(740, 690, .16, .14 * v, 'triangle'); this.nota(1130, 1080, .12, .07 * v, 'triangle'); },
  cura(v) { this.nota(620, 930, .12, .07 * v, 'sine'); }, asa(v) { this.chiado(700, .3, .3 * v); this.nota(280, 520, .25, .06 * v, 'sine'); }, moeda(i = 0) { this.nota(1180, 1180, .07, .13, 'square', 0, i * .09); this.nota(1580, 1580, .16, .11, 'square', 0, i * .09 + .07); }, caixa() { [784, 988, 1318].forEach((f, i) => this.nota(f, f, .13, .13, 'triangle', 0, i * .08)); },
  agua(v) { this.chiado(900, .2, .3 * v); this.nota(300, 620, .16, .08 * v); },
  estalo(v, pan = 0) { this.nota(900, 200, .07, .22 * v, 'triangle', pan); this.chiado(2600, .06, .4 * v, pan); }, boing(v) { this.nota(170, 640, .28, .2 * v, 'triangle'); },
  dor() { this.chiado(650, .12, .5); this.nota(230, 120, .1, .2, 'triangle'); }, banhou() { [660, 880, 1175].forEach((f, i) => this.nota(f, f, .13, .13, 'triangle', 0, i * .07)); }, seco() { this.nota(210, 150, .1, .12, 'square'); },
  musica(liga, rapido = 1) { if (mus) { clearInterval(mus); mus = null; } if (!liga) return; let k = 0, prox = 0; const E = [0, 3, 5, 7, 10, 12, 15], frase = []; let g = 3; for (let i = 0; i < 32; i++) { g = Math.max(0, Math.min(6, g + [-2, -1, 1, 1, 2, -1, 0][Math.random() * 7 | 0])); frase.push(i % 8 === 7 || Math.random() < .28 ? -1 : g); }
    mus = setInterval(() => { if (!ac || mudo || !volM) return; const s = .142 / rapido; if (prox < ac.currentTime) prox = ac.currentTime + .05; while (prox < ac.currentTime + .25) { const em = prox - ac.currentTime, c = k % 16, ac2 = [0, 0, -4, -2][(k >> 4) % 4], v = volM; if (c === 0 || c === 6 || c === 8 || c === 14) this.nota(c === 6 || c === 14 ? 92 : 74, 44, .2, .22 * v, 'sine', 0, em); if (c === 4 || c === 12) this.chiado(1100, .05, .1 * v, 0, em); this.chiado(7200, c % 4 === 2 ? .13 : .035, (c % 4 === 2 ? .06 : .035) * v, .3, em); if (c % 8 === 0 || c % 8 === 3) this.nota(110 * 2 ** (ac2 / 12), 110 * 2 ** (ac2 / 12), .19, .09 * v, 'triangle', 0, em); if (!(k & 1)) { const n = frase[(k >> 1) % 32]; if (n >= 0 && (k >> 6) % 3 !== 2) { const f = 440 * 2 ** ((E[n] + (ac2 === -4 ? 0 : 0)) / 12); this.nota(f, f, .2, .026 * v, 'sawtooth', -.25, em); this.nota(f * 1.006, f * 1.006, .2, .02 * v, 'square', -.2, em); } } k++; prox += s; } }, 90); },
  volMusica(v) { volM = v; }
});

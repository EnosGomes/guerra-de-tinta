/* ARENA: monta o mapa (o mesmo formato do Esconde-Esconde) e responde: onde piso? bate em quê? qual o caminho? */
import * as THREE from 'three';
import { Molde, PECAS, semear, sorte } from './pecas.js';
import { RUA, JEITO } from './casas.js';
import { cachoFolhas, letreiro } from './texturas.js';
import { capim, U } from './tinta.js';
import { Chao, RAIO, bl } from './chao.js';
export { RAIO }; export const vento = { value: 0 };
/* peças novas, só desta brincadeira */
const NOVAS = {
  /* tonel de tinta: chegue perto e o garrafão enche */
  tonel(m, o, k) { m.tp('madeira'); m.cil('#9a6a3e', 0, .5, 0, .5, 1, .5); m.cil('#a87646', 0, .5, 0, .56, .62, .56); m.tp('lata'); for (const y of [.12, .34, .66, .9]) m.add(new THREE.TorusGeometry(y > .2 && y < .8 ? .565 : .515, .024, 8, 34), '#565d68', 0, y, 0, Math.PI / 2); m.add(new THREE.TorusGeometry(.47, .05, 10, 34), '#c98f55', 0, 1.01, 0, Math.PI / 2); m.tp('vidro').cil('#eafcff', 0, .985, 0, .45, .03, .45); m.tp('lata'); m.cil('#e0b13c', 0, .3, .62, .04, .2, .04, Math.PI / 2); m.cil('#e0b13c', 0, .25, .71, .03, .1, .035); m.caixa('#d9432f', 0, .37, .64, .15, .03, .04); m.tp('liso').add(new THREE.RingGeometry(1.86, 2.02, 56).rotateX(-Math.PI / 2), '#ffffff', 0, .03, 0); k.bloco({ w: .9, d: .9, h: 1.03 }); },
  /* no modo neve, o tonel vira um monte de neve com pá: enche as mãos bem rápido */
  monteNeve(m, o, k) { m.tp('pano'); m.bola('#e6edf6', 0, .1, 0, 1.05, .8, 1, 3); m.bola('#f2f6fb', .5, .08, .4, .62, .5, .6, 3); m.bola('#dfe8f3', -.55, .06, .3, .55, .42, .55, 3); m.tp('madeira').cil('#a8703e', .1, 1.15, .1, .03, 1.1, .03, .2, 0, .25); m.tp('lata').caixa('#d9432f', .22, .72, 0, .3, .36, .03, .2, 0, .25); m.tp('liso').add(new THREE.RingGeometry(1.86, 2.02, 56).rotateX(-Math.PI / 2), '#4bb4ff', 0, .04, 0); k.bloco({ w: 1.3, d: 1.3, h: .8 }); },
  pulaPula(m, o, k) { m.tp('lata'); m.add(new THREE.TorusGeometry(1.15, .07, 10, 36), '#1f5fd0', 0, .3, 0, Math.PI / 2); m.tp('pano'); m.add(new THREE.TorusGeometry(1.02, .11, 8, 36), '#ffc93c', 0, .31, 0, Math.PI / 2, 0, 0, 1, 1, .45); m.cil('#23202c', 0, .3, 0, .95, .03, .95, 0, 0, 32); m.tp('lata'); for (let i = 0; i < 6; i++) { const a = i * 1.047; m.cil('#c9c4ba', Math.cos(a) * 1.12, .14, Math.sin(a) * 1.12, .04, .28); } k.bloco({ w: 1.7, d: 1.7, h: .32 }); }
};
export class Arena extends Chao {
  constructor(mapa, cena, mat, leve, matSolto, neve = false) { super(); this.neve = neve; this.casas = [];
    this.matSolto = matSolto; this.portas = [];
    semear(1234); this.mapa = mapa; [this.W, this.D] = mapa.tamanho; this.blocos = []; this.pulos = []; this.toneis = []; this.grupo = new THREE.Group(); cena.add(this.grupo);
    const geral = new Molde(), copas = []; for (const q of mapa.pecas) this.por(geral, q, copas);
    for (const c of mapa.chao) if (c[0] === 'agua') this.blocos.push(bl(c[1], c[2], c[3] * .82, c[4] * .82, 0, .1, false, true, { topo: Infinity }));
    this.borda(geral, copas); geral.m.identity(); this.chao(geral, mat); const g = geral.malha(mat); this.grupo.add(g); this.fundo(mat, copas); this.folhas(copas, mat); this.poeMantas();
    this.mato(leve); this.malhaCaminho(); this.sorteiaPortas();
  }
  por(m, [nome, x, z, giro = 0, op = {}], copas) { const tonel = nome === 'tonel'; if (tonel && this.neve) nome = 'monteNeve';
    const rot = giro * Math.PI / 180, co = Math.cos(rot), si = Math.sin(rot), nada = () => {}, f = NOVAS[nome] || PECAS[nome]; if (!f) throw new Error('Peça desconhecida: ' + nome);
    m.m.makeRotationY(rot).setPosition(x, 0, z); m.t = 0; m.fixo = false; if (nome === 'casa' || nome === 'muro' || nome === 'venda') m.tp('reboco', false); else if (JEITO[nome]) m.tp(JEITO[nome], nome === 'tijolos');
    f(m, op, { solta: nada, esconde: nada, porta: o => this.abertura(o, x, z, rot, false), janela: o => this.abertura(o, x, z, rot, true), copa: () => copas.push(nome === 'mangueira' ? [x, 4.9, z, 3, '#4f8f3c', '#f2a02c'] : [x, 4, z, 1.9, '#6fae4a', '#e6d256']),
      bloco: b => { const a = b.x || 0, c = b.z || 0; this.blocos.push(bl(x + a * co + c * si, z - a * si + c * co, b.w, b.d, rot, b.h, !!b.anda, !!b.ve, b)); } });
    if (nome === 'pulaPula') this.pulos.push({ x, z }); if (tonel) this.toneis.push({ x, z }); if (nome === 'casa') this.casas.push({ x, z, co, si, rot, w: op.w, d: op.d, telhado: !!op.telhado, hw: op.w / 2 - .12, hd: op.d / 2 - .12 }); m.fixo = false;
  }
  /* porta (uma folha) ou janela (duas folhas) que gira de verdade e, fechada, barra gente e tinta */
  abertura(o, px, pz, rot, janela) {
    const co = Math.cos(rot), si = Math.sin(rot), poe = (x, z) => [px + x * co + z * si, pz - x * si + z * co], [x, z] = poe(o.x, o.z), y0 = janela ? o.de : 0, h = janela ? o.ate : o.h, b = bl(x, z, o.w, .16, rot, h, false, !janela && !!o.ripas, { y0, topo: Infinity }), folhas = []; b.off = true; this.blocos.push(b);
    for (const s of janela ? [-1, 1] : [-1]) { const g = new THREE.Group(), m = new Molde(), w = janela ? o.w / 2 - .01 : o.w, alt = h - y0 - .03, d = -s; m.tp('madeira');
      if (janela) { m.caixa(o.cor, d * w / 2, alt / 2, 0, w, alt, .05); for (let l = 0; l < 5; l++) m.caixa(o.faixa, d * w / 2, .17 + l * (alt - .3) / 4, 0, w - .13, .05, .075); m.tp('lata').bola('#d8b45a', d * (w - .07), alt / 2, o.s * .045, .022); }
      else if (o.ripas) { for (let l = 0; l < 6; l++) m.caixa(o.cor, d * (.06 + l * (w - .12) / 5), alt / 2, 0, .09, alt, .04); for (const y of [.25, alt - .3]) m.caixa('#a8743f', d * w / 2, y, .03, w, .09, .04); }
      else { m.caixa(o.cor, d * w / 2, alt / 2, 0, w, alt, .07); for (const y of [.55, 1.45]) for (const q of [-.045, .045]) m.caixa('#a5683c', d * w / 2, y, q, w - .32, .68, .02); m.tp('lata'); for (const q of [-.075, .075]) { m.bola('#e8c15a', d * (w - .13), 1.02, q, .042, .042, .042, 2); m.cil('#c79a35', d * (w - .13), 1.02, q * .7, .018, .05, .018, Math.PI / 2); } }
      const [hx, hz] = poe(o.x + s * o.w / 2, o.z + (janela ? o.s * .13 : 0)); g.position.set(hx, y0 + .02, hz); g.rotation.y = rot; g.add(m.malha(this.matSolto)); this.grupo.add(g); folhas.push({ g, gira: janela ? s * o.s * 2.9 : 1.75 }); }
    this.portas.push({ x, z, rot, b, folhas, janela, aberta: true, v: 1, w: o.w });
  }
  anima(dt) { this.animaNeve(dt); for (const p of this.portas) { if (!p.mexe) continue; const a = p.aberta ? 1 : 0; p.v += (a - p.v) * Math.min(1, dt * 9); if (Math.abs(a - p.v) < .004) { p.v = a; p.mexe = false; } for (const f of p.folhas) f.g.rotation.y = p.rot + f.gira * p.v; } }
  borda(m, copas) {
    const { W, D } = this, mato = this.mapa.fundo === 'mato'; let mk = 0;
    const fila = (x, z, w, r) => { m.m.makeRotationY(r).setPosition(x, 0, z); if (mato) { m.tp('madeira'); for (let i = 0; i <= w; i += 2) m.cil('#8c6239', i - w / 2, .6, 0, .09, 1.2, .08); for (const y of [.4, .75, 1.05]) m.caixa('#a87a4b', 0, y, 0, w, .07, .05); } else { m.tp('reboco'); m.caixa(['#d9b792', '#cfa07a', '#c9b48a', '#d8a890'][mk++ % 4], 0, 1.1, 0, w, 2.2, .3); m.tp('concreto').caixa('#9c6f52', 0, 2.24, 0, w, .12, .45); } };
    fila(0, D / 2, W, 0); fila(0, -D / 2, W, 0); fila(W / 2, 0, D, Math.PI / 2); fila(-W / 2, 0, D, Math.PI / 2);
    if (mato) for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283, ex = Math.cos(a), ez = Math.sin(a), r = 4 + (i % 3) * 5 + sorte() * 3, f = Math.min((W / 2 + r) / Math.abs(ex || 1e-6), (D / 2 + r) / Math.abs(ez || 1e-6)); copas.push([ex * f, 4.4 + sorte() * 1.5, ez * f, 2.4 + sorte() * 1, ['#4f8f3c', '#5c9a45', '#6fae4a'][i % 3], i % 4 ? null : '#f2a02c', true]); }
  }
  /* cada trecho do chão com seu material: asfalto, terra, ladrilho, capim */
  chao(m, mat) {
    const p = (w, d, x, y, z, cor, tipo) => { m.tp(tipo).add(new THREE.PlaneGeometry(w, d, Math.ceil(w / 4), Math.ceil(d / 4)).rotateX(-Math.PI / 2), cor, x, y, z, 0, 0, 0, 1, 1, 1, 0); }, { W, D } = this, verde = this.mapa.fundo === 'mato';
    p(340, 340, 0, -.05, 0, verde ? '#7f9a4c' : '#a97f55', 'terra'); p(W, D, 0, 0, 0, verde ? '#86a04e' : '#b98a5c', 'terra'); let y = 0;
    for (const [t, x, z, w, d] of this.mapa.chao) { y += .003; if (t === 'rua') { p(w, d, x, y, z, '#8b8982', 'asfalto'); for (let i = -w / 2 + 1.5; i < w / 2; i += 4) p(1.8, .13, x + i, y + .003, z, '#f4edda', 'concreto'); } else if (t === 'calcada') { p(w, d, x, y, z, '#d9ccb6', 'ladrilho'); for (const s of [-1, 1]) if (Math.abs(z + s * d / 2) < 4.2) p(w, .16, x, y + .004, z + s * (d / 2 - .06), '#ffd23f', 'concreto'); } else if (t === 'grama') p(w, d, x, y, z, '#7d9a48', 'terra'); else if (t === 'terra') p(w, d, x, y, z, '#c4925f', 'terra'); else if (t === 'roca') p(w, d, x, y, z, '#8a5f3c', 'terra'); else if (t === 'agua') { m.tp('vidro').add(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), '#3f8fae', x, y + .01, z, 0, 0, 0, w * .47, 1, d * .47, 0); m.tp('concreto'); for (let i = 0; i < 26; i++) { const a = i * .2417; m.bola('#b7aa98', x + Math.cos(a) * w * .47, .05, z + Math.sin(a) * d * .47, .28 + sorte() * .16, .2, .28); } } else if (t === 'amarelinha') for (let i = 0; i < 7; i++) for (const s of i % 2 ? [-.36, .36] : [0]) p(.6, .6, x - w / 2 + .5 + i * .78, y, z + s, ['#fff6e2', '#ffd23f', '#f58fa8'][i % 3], 'concreto'); }
  }
  fundo(mat, copas) {
    const m = new Molde(), { W, D } = this, nada = () => {}, k = { solta: nada, bloco: nada, esconde: nada, copa: nada, porta: nada }, cores = ['#e8788a', '#f0b63c', '#3f9fb5', '#f3ead6', '#8fbf6a', '#e06a3a', '#7d8fd0'], topo = ['platibanda', 'telhado', 'laje'];
    if (this.mapa.fundo === 'cidade') {
      let i = 0; const poe = (x, z, r) => { m.m.makeRotationY(r).setPosition(x, 0, z); m.t = 0; m.fixo = false; RUA.casa(m, { w: 9, d: 7, and: 1 + (i * 7 % 3 ? 1 : 0), cor: cores[i % 7], faixa: i % 2 ? '#fff1da' : '#ffe6b8', topo: topo[i % 3], esq: ['#2f6b4a', '#2c5f8a', '#c4452f', '#8a5230'][i % 4], varanda: i % 3 === 1, flor: i % 2 === 0, ar: i % 4 === 1 }, k); i++; };
      for (let x = -W / 2 - 4; x <= W / 2 + 5; x += 9.3) { poe(x, -D / 2 - 5, 0); poe(x, D / 2 + 5, Math.PI); } for (let z = -D / 2 + 4; z < D / 2; z += 9.3) { poe(-W / 2 - 5, z, Math.PI / 2); poe(W / 2 + 5, z, -Math.PI / 2); }
      const alto = (x, z) => { const q = Math.max(0, 1 - Math.hypot(x / 100, (z + 125) / 74)); return 40 * q * q * (3 - 2 * q); }; for (let i = 0; i < 150; i++) { const x = (sorte() - .5) * 180, z = -58 - sorte() * 66, y = alto(x, z); m.m.makeRotationY((sorte() - .5) * .5).setPosition(x, y, z); RUA.barraco(m, { w: 4 + sorte() * 3, d: 4 + sorte() * 2, h: 2.9 * (1 + (sorte() * 3 | 0)), cor: cores[i % 7], tij: i % 9 > 6 }); }
      m.m.identity(); const g = new THREE.PlaneGeometry(260, 150, 50, 34).rotateX(-Math.PI / 2).translate(0, 0, -118), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, alto(P.getX(i), P.getZ(i)) - .4); g.computeVertexNormals(); m.tp('terra').add(g, '#7f9a55', 0, 0, 0, 0, 0, 0, 1, 1, 1, .2);
      for (let i = 0; i < 16; i++) copas.push([(i % 2 ? 1 : -1) * (W / 2 + 13 + sorte() * 6), 5.4, -26 + i * 3.6, 2.8, '#5c9a45', null, true]);
    } else { m.tp('folha'); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; m.bola(i % 2 ? '#6f9a5a' : '#7fa868', Math.cos(a) * 125, -8, Math.sin(a) * 125, 42, 18 + sorte() * 12, 32, 2); } }
    m.m.identity(); if (m.p.length) { const q = m.malha(mat); q.castShadow = false; this.grupo.add(q); }
    if (this.mapa.placa) { const [t, s, x, y, z, r, w] = this.mapa.placa, q = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 7), new THREE.MeshStandardMaterial({ map: letreiro(t, '#fff6e2', '#c4452f', w, w / 7, s), roughness: .7 })); q.position.set(x, y, z); q.rotation.y = r; this.grupo.add(q); }
  }
  /* copa de folhas viradas para fora, que balança com o vento */
  /* mantas de neve: uma de cada lado do telhado; com pancada elas escorregam, caem e voltam a juntar */
  poeMantas() { this.mantas = []; if (!this.neve) return; const M = new THREE.MeshStandardMaterial({ color: '#eaf1f9', roughness: .85, envMapIntensity: .55, side: THREE.DoubleSide });
    this.casas.forEach((c, n) => { const g = new THREE.Group(); g.position.set(c.x, 0, c.z); g.rotation.y = c.rot; this.grupo.add(g); this.mantas.push([0, 1].map(s => { const lado = new THREE.Group(); lado.rotation.y = s ? Math.PI : 0; g.add(lado); const inc = c.telhado ? Math.atan2(1.7, c.d / 2 + .55) : 0, L = c.telhado ? Math.hypot(1.7, c.d / 2 + .55) - .1 : s ? c.d / 2 : .62, w = c.w + (c.telhado ? .8 : .3), base = new THREE.Group(); if (c.telhado) { base.position.set(0, 4.82, .06); base.rotation.x = inc; } else base.position.set(0, s ? 3.19 : 4.06, s ? 0 : c.d / 2 - .53); lado.add(base); const m = new THREE.Mesh(manta(w, L, c.telhado ? .27 : s ? .24 : .2, n * 2 + s), M); m.castShadow = m.receiveShadow = true; base.add(m);
      const monte = new THREE.Mesh(manta(w * .96, 1.5, .34, n * 2 + s + 50), M); monte.position.set(0, .02, c.d / 2 + .45); monte.receiveShadow = true; monte.visible = false; lado.add(monte); return { c, n, s, L, m, monte, inc, t: -1, treme: 0 }; })); }); }
  derruba(n, s) { const a = this.mantas?.[n]?.[s]; if (a && a.t < 0) { a.t = 0; a.nua = a.caiu = false; } }
  balanca(n, s) { const a = this.mantas?.[n]?.[s]; if (a && a.t < 0) a.treme = .35; }
  limpaNeve() { for (const l of this.mantas || []) for (const a of l) { if (a.t >= 0) this.aoCair?.descobre(a.c, a.s, false); a.t = -1; a.treme = 0; a.m.position.set(0, 0, 0); a.m.rotation.x = 0; a.m.scale.setScalar(1); a.m.visible = true; a.monte.visible = false; } }
  /* entrou no meio: telhados que já estão descobertos */
  poeNeve(l) { this.limpaNeve(); for (const [n, s, t] of l) { const a = this.mantas?.[n]?.[s]; if (!a) continue; a.t = t; a.caiu = t > .7; a.nua = t < 17 && t > .3; if (a.nua) this.aoCair?.descobre(a.c, s, true); } }
  animaNeve(dt) { for (const l of this.mantas || []) for (const a of l) { const { m, monte, c } = a; if (a.treme > 0) { a.treme -= dt; m.position.set(Math.sin(a.treme * 70) * .035, 0, (.35 - Math.max(0, a.treme)) * .16); } if (a.t < 0) continue; a.t += dt; const t = a.t, f = this.aoCair;
      if (t < 1.1) { const q = Math.max(0, t - .1), z = 11 * q * q, solta = Math.max(0, z - a.L * .45); m.position.set(0, 0, Math.min(z, a.L * 1.1)); m.rotation.x = Math.min(1.1, solta * .5); if (solta > 0) { m.position.y -= solta * 1.5; m.scale.set(1, 1, Math.max(.05, 1 - solta * .16)); } if (z > .3 && !a.nua) { a.nua = true; f?.descobre(c, a.s, true); } if (f && Math.random() < dt * 55) f.po(...this.beirada(c, a.s, 3.1), 3); if (t > .6 && !a.caiu) { a.caiu = true; monte.visible = true; for (let i = 0; i < 26; i++) f?.po(...this.beirada(c, a.s, Math.random() * 1.6), 3); f?.baque(c, a.s); } }
      else m.visible = t > 17; if (a.caiu) { const q = Math.min(1, (t - .6) * 7) * Math.max(0, 1 - Math.max(0, t - 7) / 9); monte.scale.set(1, Math.max(.01, q), 1); monte.visible = q > .01; }
      if (t > 17) { const q = Math.min(1, (t - 17) / 7); m.position.set(0, 0, 0); m.rotation.x = 0; m.scale.set(1, Math.max(.02, q), 1); if (a.nua) { a.nua = false; f?.descobre(c, a.s, false); } if (q >= 1) a.t = -1; } } }
  beirada(c, s, y) { const lx = (Math.random() - .5) * c.w, lz = (c.d / 2 + .5 + Math.random() * .8) * (s ? -1 : 1); return [c.x + lx * c.co + lz * c.si, y, c.z - lx * c.si + lz * c.co]; }
  folhas(copas, mat) {
    const tr = new Molde(), p = [], n = [], u = [], c = [], cor = new THREE.Color(), v = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (const [x, y, z, r, tom, fruta, longe] of copas) { if (longe) { tr.tp('madeira').cil('#7a5538', x, y / 2, z, .3, y, .2); }
      cor.set(tom); const bol = [[0, 0, 0, 1]]; for (let i = 0; i < 5; i++) { const a = i * 1.257 + x; bol.push([Math.cos(a) * r * .58, sorte() * r * .3 - r * .12, Math.sin(a) * r * .58, .62]); }
      for (const [bx, by, bz, k] of bol) { const N = (longe ? 26 : 56) * k * k + 9; for (let i = 0; i < N; i++) { const h = 1 - (i + .5) / N * 1.75, w = Math.sqrt(Math.max(0, 1 - h * h)), a = i * 2.399, R = r * .68 * k, X = x + bx + Math.cos(a) * w * R, Y = y + by + h * R * .82, Z = z + bz + Math.sin(a) * w * R, s = (longe ? .8 : .5) + sorte() * .24, l = (.62 + (h + .75) * .24) * (.9 + sorte() * .24), nx = X - x, ny = Y - y + .5, nz = Z - z, L = Math.hypot(nx, ny, nz) || 1; q.setFromEuler(e.set(sorte() * 6, sorte() * 6, sorte() * 6)); for (const [A, B] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { v.set(A * s, B * s, 0).applyQuaternion(q); p.push(X + v.x, Y + v.y, Z + v.z); n.push(nx / L, ny / L, nz / L); u.push((A + 1) / 2, (B + 1) / 2); c.push(cor.r * l, cor.g * l, cor.b * l); } } }
      if (fruta && !longe) { tr.tp('pele'); for (let i = 0; i < 16; i++) { const a = i * 2.4; tr.bola(fruta, x + Math.cos(a) * r * (.75 + sorte() * .3), y - r * .4 + sorte() * r * .5, z + Math.sin(a) * r * (.75 + sorte() * .3), .1, .13, .1); } } }
    if (tr.p.length) this.grupo.add(tr.malha(mat)); if (!p.length) return; const g = new THREE.BufferGeometry(); for (const [k, a, t] of [['position', p, 3], ['normal', n, 3], ['uv', u, 2], ['color', c, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, t));
    const mf = new THREE.MeshStandardMaterial({ map: cachoFolhas(), vertexColors: true, alphaTest: .42, side: THREE.DoubleSide, roughness: .85, envMapIntensity: .5, emissive: '#2c4a12', emissiveIntensity: .18 });
    mf.onBeforeCompile = s => { s.uniforms.vento = vento; s.uniforms.modo = U.modo; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float vento;varying float vCima;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCima=normal.y;transformed.x+=sin(vento*1.3+position.x*.7+position.y)*.06;transformed.y+=sin(vento*2.1+position.z*2.)*.02;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float modo;varying float vCima;').replace('#include <color_fragment>', '#include <color_fragment>\nif(modo>1.5)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.84,.89,.96),smoothstep(-.1,.55,vCima)*.92);').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);'); };
    const f = new THREE.Mesh(g, mf); f.castShadow = f.receiveShadow = true; this.grupo.add(f);
  }
  mato(leve) {
    const { W, D } = this, l = [], tudo = this.mapa.fundo === 'mato', n = Math.round(W * D * (tudo ? 4.5 : 9) * (leve ? .4 : 1) * Math.min(1, 2600 / (W * D)) ** .5), dentro = ([, x, z, w, d], X, Z) => Math.abs(X - x) < w / 2 && Math.abs(Z - z) < d / 2;
    for (let i = 0; i < n; i++) { const x = (sorte() - .5) * (W - .8), z = (sorte() - .5) * (D - .8); let t = tudo ? 'grama' : ''; for (const c of this.mapa.chao) if (dentro(c, x, z)) t = c[0]; if (t === 'grama' && !this.solido(x, z)) l.push([x, z, .01]); } if (l.length) { this.capim = capim(l, vento); this.capim.total = l.length; this.grupo.add(this.capim); }
  }
  fim() { this.grupo.traverse(o => { o.geometry?.dispose(); if (o.isInstancedMesh) o.dispose(); }); this.grupo.removeFromParent(); }
}
/* placa de neve fofa: borda arredondada, por cima cheia de ondinhas, mais gorda na ponta de baixo */
function manta(w, L, e, semente) { const nx = 30, nz = 12, P = [], I = [], o = semente * 3.7; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, v = j / nz, a = Math.min(u, 1 - u) * w, b = v * L, c = (1 - v) * L, r = q => Math.sqrt(1 - (1 - Math.min(1, q / .22)) ** 2), h = e * r(a) * Math.min(1, .35 + b * 2.5) * r(c) * (.8 + .25 * v + .13 * Math.sin(u * w * 2.1 + o) + .1 * Math.sin(v * L * 3 + u * w * 1.3 + o * 2)); P.push((u - .5) * w, h, v * L + r(a) * .1 * Math.sin(u * w * 3 + o) * v); if (i < nx && j < nz) { const k = j * (nx + 1) + i; I.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }

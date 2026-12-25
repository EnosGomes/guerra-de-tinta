/* TURMA: as crianças em jogo. Andar, escorregar, atirar, levar banho e voltar. Não sabe nada de tela. */
import { RAIO } from './arena.js';
const { sin, cos, hypot, atan2, sqrt, min, max, random, PI } = Math, G = 17;
export const giro = (a, b) => atan2(sin(b - a), cos(b - a)), acaso = (a, b) => a + random() * (b - a);
/* ================= AJUSTES FÁCEIS =================
   gasto: parte do garrafão por tiro. dano: sobre 100 de vida. cad: segundos entre tiros.
   jato: depois de SEGURA segundos com o botão apertado, vira jato contínuo.
         dps = dano por segundo, esp = grossura, reto = até onde vai antes de cair. */
export const SEGURA = 2, VIDA = 100, VOLTA = 4;
export const ARMAS = {
  esguicho: { nome: 'Esguicho', txt: 'Equilibrado. Bom para tudo.', cad: .1, gasto: .0048, dano: 5.5, r: .78, v: 23, reto: .3, tam: .1, erro: .028, alc: 9.5, anda: 4.3, pose: 'arma', jato: { dps: 62, r: .72, v: 24, reto: .32, esp: .075 } },
  canhao: { nome: 'Canhão', txt: 'Dano alto, tiro lento e pesado.', cad: .5, gasto: .026, dano: 25, r: 1.25, v: 21, reto: .34, tam: .2, erro: .012, alc: 10, anda: 3.4, pose: 'arma', jato: { dps: 66, r: 1.05, v: 22, reto: .34, esp: .13 } },
  borrifador: { nome: 'Borrifador', txt: 'Dano baixo, jato muito rápido e leve.', cad: .05, gasto: .0021, dano: 2.5, r: .55, v: 23, reto: .22, tam: .065, erro: .045, alc: 7.6, anda: 5.1, pose: 'arma', jato: { dps: 56, r: .56, v: 24, reto: .24, esp: .05 } },
  metralhadora: { nome: 'Metralhadora', txt: 'Rajada longa e sem dó. Você anda devagar.', cad: .065, gasto: .0036, dano: 4.2, r: .62, v: 25, reto: .37, tam: .075, erro: .05, alc: 11, anda: 3.2, pose: 'arma', jato: { dps: 74, r: .68, v: 26, reto: .36, esp: .085 } },
  sniper: { nome: 'Sniper', txt: 'Mira com zoom. Na cabeça, um tiro resolve.', cad: 1.1, gasto: .07, dano: 72, r: .8, v: 75, reto: .62, tam: .1, erro: .02, alc: 30, anda: 3, pose: 'arma', cabeca: 1.5 },
  pistola: { nome: 'Pistola e escudo', txt: 'O escudo segura 70% do dano que vem de frente.', cad: .24, gasto: .011, dano: 13, r: .82, v: 24, reto: .31, tam: .11, erro: .012, alc: 10, anda: 4.7, pose: 'arma', escudo: .3, jato: { dps: 50, r: .64, v: 24, reto: .31, esp: .062 } },
  escopeta: { nome: 'Escopeta', preco: 250, txt: 'Oito bolotas de uma vez. Terrível de perto.', cad: .9, gasto: .05, dano: 8, max: 52, pelotas: 8, r: .62, v: 24, reto: .17, tam: .085, erro: .1, alc: 7, anda: 4, pose: 'arma' },
  duplas: { nome: 'Pistolas duplas', preco: 350, txt: 'Uma em cada mão, tiro rápido e pé ligeiro.', cad: .085, gasto: .0042, dano: 5, lado: .17, r: .66, v: 24, reto: .3, tam: .085, erro: .035, alc: 9.5, anda: 5.2, pose: 'arma', jato: { dps: 64, r: .68, v: 24, reto: .31, esp: .07 } },
  bazuca: { nome: 'Bazuca', preco: 500, txt: 'Bolha gigante que explode onde bate.', cad: 1.25, gasto: .09, dano: 0, explode: { r: 2, perto: 62, longe: 30 }, r: 1.6, v: 26, reto: .55, tam: .2, erro: .01, alc: 17, anda: 3.2, pose: 'arma' },
  rodo: { nome: 'Rodo', txt: 'Segure e corra: faixa larga, sem parar.', cad: .55, gasto: .003, dano: 13, r: .62, alc: 4, anda: 6, pose: 'rodo' },
  estilingue: { nome: 'Estilingue', txt: 'Segure para esticar, solte para acertar de longe.', cad: .28, gasto: .07, dano: 60, r: .95, alc: 21, anda: 3.2, pose: 'estica' },
  balde: { nome: 'Balde', txt: 'De perto e por cima de muro. Segure e ele derrama.', cad: .85, gasto: .045, dano: 15, r: 1.05, alc: 6.5, anda: 4.3, pose: 'balde', jato: { dps: 54, r: .95, v: 13, reto: .2, esp: .14 } }
};
/* um acessório por pessoa */
export const ACESSORIOS = {
  gelinho: { nome: 'Gelinho', txt: 'Granada que congela por 1 segundo.' },
  mochila: { nome: 'Mochilão', txt: 'Cabe 50% mais tinta.' },
  capa: { nome: 'Capa de chuva', txt: 'Leva 25% menos dano.' },
  chinelo: { nome: 'Chinelo turbo', txt: 'Anda e escorrega 12% mais rápido.' }
};
export const BOMBA = { pavio: 3, r: 2.7, perto: 70, longe: 35, espera: 8 }, GELO = { tempo: 1, r: 2.3, quantos: 2, espera: 10, folga: 4 };
export const ANDA = 5.3, DESLIZA = 9.4, ALTURA = 6.7, PULAPULA = 11.6, TONEL = { r: 2.1, enche: .8 }, MERGULHO = .55 /* parte do garrafão que enche por segundo dentro da tinta */;
/* atirar em colega cura pouco: uma parte do dano, com limite por segundo */
export const CURA = { parte: .25, porSegundo: 6 }, PLANA = { cai: 1.5, anda: 7.4 };
/* moedas da partida: derrubar, ajudar, pintar e vencer; bots difíceis pagam mais */
export const moedasDe = (e, venceu, nivel) => { const k = { facil: .7, medio: 1, dificil: 1.4 }[nivel] || 1; return Math.round((e.banhos * 10 + e.assist * 4 + e.area / 10 + (venceu ? 50 : 20)) * k); };
/* pontos do ranking: banho dado vale 100, assistência vale 10 */
export const pontos = e => e.banhos * 100 + e.assist * 10, ranking = l => [...l].sort((a, b) => pontos(b) - pontos(a) || a.levou - b.levou || b.area - a.area);

const PARADO = { mx: 0, mz: 0, tiro: false, desl: false, pulo: false, bomba: false, gel: false, agacha: false };
export class Jogo {
  constructor(arena, tinta, ev) { this.a = arena; this.t = tinta; this.ev = ev; this.gente = []; this.gotas = []; this.bombas = []; this.t0 = 0; }
  entra(o) { const e = { id: this.gente.length, eq: 1, arma: 'esguicho', nome: '', humano: null, x: 0, y: 0, z: 0, vx: 0, vz: 0, vy: 0, chao: true, r: 0, hp: VIDA, tq: 1, acc: '', gelo: 0, semGelo: 0, bt: 0, gels: GELO.quantos, gt: 0, seg: 0, jn: 0, enche: false, area: 0, banhos: 0, levou: 0, assist: 0, cura: 0, cota: 4, plana: false, asa: false, baixo: false, fer: new Map(), fundo: false, noTonel: false, zoom: 0, morto: 0, inv: 0, dor: 0, cd: 0, carga: 0, segurou: false, desl: false, minha: false, golpe: 0, sujo: 0, mirar: { x: 0, y: 0, z: 0 }, inp: { mx: 0, mz: 0, tiro: false, desl: false, pulo: false, bomba: false, gel: false }, ...o }; this.gente.push(e); this.nasce(e, true); return e; }
  nasce(e, comeco) { const [bx, bz] = this.a.mapa.bases[e.eq - 1], n = this.gente.filter(o => o.eq === e.eq).indexOf(e), s = -Math.sign(bx), a = (n - 1.5) * 1.25; Object.assign(e, { x: bx + s * (comeco ? 3.4 : 0), z: bz + a * (comeco ? 1 : .5), y: comeco ? 0 : .1, vy: comeco ? 0 : 5, chao: comeco, vx: 0, vz: 0, r: s * PI / 2, hp: VIDA, tq: 1, gelo: 0, seg: 0, morto: 0, fundo: false, inv: comeco ? 0 : 2, carga: 0, cd: .2, sujo: 0 }); e.inp.tiro = e.segurou = false; this.a.empurra(e); this.ev.nasce?.(e, comeco); }
  pinta(x, y, z, r, e) { const m = this.t.mancha(x, y, z, r, e.eq); e.area += m; }
  passo(dt) { this.t0 += dt; for (const e of this.gente) this.anda(e, dt); this.voa(dt); this.pavios(dt); }
  anda(e, dt) {
    let i = e.inp; const A = ARMAS[e.arma], a = this.a; e.golpe = max(0, e.golpe - dt); e.sujo = max(0, e.sujo - dt * .3);
    if (e.morto > 0) { if ((e.morto -= dt) <= 0) this.nasce(e); return; }
    e.inv = max(0, e.inv - dt); e.dor -= dt; e.cota = min(5, e.cota + CURA.porSegundo * dt); e.cd = max(-dt, e.cd - dt); e.bt = max(0, e.bt - dt); e.semGelo -= dt; if (e.acc === 'gelinho' && e.gels < GELO.quantos && (e.gt += dt) >= GELO.espera) { e.gt = 0; e.gels++; }
    if (e.gelo > 0) { i = PARADO; e.vx = e.vz = 0; e.carga = 0; e.segurou = false; if ((e.gelo -= dt) <= 0) { e.gelo = 0; this.ev.descongela?.(e); } } const de = e.y > a.piso(e.x, e.z, e.y) + .3 ? 0 : this.t.em(e.x, e.y, e.z), minha = de === e.eq, ruim = de && !minha; e.minha = minha; e.ruim = !!ruim;
    /* escorregar */
    const antes = e.desl; e.desl = i.desl && !(i.tiro && e.arma !== 'estilingue'); if (e.desl && !antes) { e.carga = 0; e.segurou = false; if (minha) this.ev.mergulha?.(e); }
    let v = e.desl ? minha ? DESLIZA : e.chao ? 2.5 : 6 : i.tiro && e.tq > .01 ? A.anda : ANDA; e.baixo = !!i.agacha && e.chao && !e.desl; if (e.asa) v = PLANA.anda; if (e.baixo) v *= .5; if (e.zoom) v = min(v, 1.9); if (e.acc === 'chinelo') v *= 1.12; if (ruim) v *= .55; const l = hypot(i.mx, i.mz), mx = l > 1 ? i.mx / l : i.mx, mz = l > 1 ? i.mz / l : i.mz, k = 1 - Math.exp(-dt * (e.chao ? e.desl ? 7 : 14 : 4.5)); e.vx += (mx * v - e.vx) * k; e.vz += (mz * v - e.vz) * k;
    /* pulo */
    if (i.pulo && !e.pAntes) e.querP = .13; e.pAntes = i.pulo; if ((e.querP -= dt) > 0 && (e.chao || e.noAr < .1)) { e.vy = e.desl && minha ? ALTURA + 1.2 : ALTURA; e.chao = false; e.noAr = 1; e.querP = 0; this.ev.pulo?.(e); }
    e.x += e.vx * dt; e.z += e.vz * dt; const b = a.empurra(e, RAIO);
    if (b && !e.chao && e.vy < 5) { const h = b.topo - e.y; if (h > .3 && h < 1.05 && (b.x - e.x) * mx + (b.z - e.z) * mz > .1) e.vy = sqrt(2 * G * (h + .14)); }
    /* base dos outros: ninguém entra */
    const [ox, oz] = a.mapa.bases[2 - e.eq], q = hypot(e.x - ox, e.z - oz); if (q < 3.4) { e.x = ox + (e.x - ox) / (q || 1) * 3.4; e.z = oz + (e.z - oz) / (q || 1) * 3.4; }
    const p = a.piso(e.x, e.z, e.y, e.chao ? .45 : .12); if (e.chao && e.y - p < .3) { e.y += (p - e.y) * min(1, dt * 22); e.vy = 0; e.noAr = 0; } else { e.chao = false; e.noAr = (e.noAr || 0) + dt; e.vy -= G * dt; const asa = e.plana && i.pulo && !e.desl && e.vy < 0 && (e.asa || e.y - p > .7); if (asa && !e.asa) this.ev.abreAsa?.(e); e.asa = asa; if (asa) e.vy = max(e.vy, -PLANA.cai); e.y += e.vy * dt; if (e.y <= p && e.vy <= 0) { if (e.vy < -4) this.ev.cai?.(e, -e.vy); e.y = p; e.vy = 0; e.chao = true; e.noAr = 0; } }
    if (e.chao && e.y < .5) for (const u of a.pulos) if (hypot(u.x - e.x, u.z - e.z) < .85) { e.vy = PULAPULA; e.chao = false; e.noAr = 1; e.y += .05; this.ev.pulaPula?.(e); break; }
    if (e.chao) e.asa = false;
    /* corpo */
    const fr = atan2(e.mirar.x - e.x, e.mirar.z - e.z), an = hypot(e.vx, e.vz); if (!e.gelo) e.r += giro(e.r, e.desl && an > .5 ? atan2(e.vx, e.vz) : fr) * min(1, dt * 16);
    /* mergulhou na própria tinta: some, enche o garrafão e ninguém acerta */
    e.fundo = e.desl && minha && e.chao && !(e.gelo > 0); if (e.fundo) e.tq = min(1, e.tq + dt * MERGULHO);
    const antesE = e.noTonel; e.noTonel = !!(e.tq < 1 && e.y < 1.6 && this.tonel(e, TONEL.r)); e.enche = e.noTonel || e.fundo && e.tq < 1; if (e.noTonel) { e.tq = min(1, e.tq + dt * TONEL.enche); if (!antesE) this.ev.enche?.(e); if (e.tq >= 1) this.ev.cheio?.(e); }
    if (ruim) { if (e.hp > 60) e.hp = max(60, e.hp - dt * 8); e.dor = max(e.dor, .5); } else if (e.dor < 0) e.hp = min(VIDA, e.hp + dt * (e.desl && minha ? 45 : 18));
    if (!e.desl) this.usa(e, A, dt, an, i); else e.seg = 0;
    if (i.bomba && !e.bAntes && e.bt > 0) this.ev.espera?.(e); if (i.bomba && !e.bAntes && e.bt <= 0) { e.bt = BOMBA.espera; this.joga(e); } e.bAntes = i.bomba; if (i.gel && !e.gAntes && e.acc === 'gelinho' && e.gels > 0) { e.gels--; this.jogaGelo(e); } e.gAntes = i.gel;
  }
  /* o tonel mais perto (ou a piscininha da própria base), se estiver dentro de r */
  tonel(e, r = 1e9) { let m = null, md = r; for (const t of this.a.toneis) { const d = hypot(t.x - e.x, t.z - e.z); if (d < md) { md = d; m = t; } } const [bx, bz] = this.a.mapa.bases[e.eq - 1], d = hypot(bx - e.x, bz - e.z) - .7; if (d < md) m = { x: bx, z: bz }; return m; }
  gasta(e, q) { e.tq = max(0, e.tq - (e.acc === 'mochila' ? q / 1.5 : q)); }
  boca(e) { const f = atan2(e.mirar.x - e.x, e.mirar.z - e.z), s = sin(f), c = cos(f); return { x: e.x + s * .5 - c * .14, y: e.y + (e.baixo ? .7 : .92), z: e.z + c * .5 + s * .14, f }; }
  gota(e, o) { this.gotas.push({ eq: e.eq, dono: e, t: 0, g: 24, reto: 0, r: .7, dano: 0, tam: .1, pt: .06, pinga: .4, ...o }); }
  mira(e, v, erro = 0) { const b = this.boca(e), m = e.mirar; let dx = m.x - b.x, dy = m.y - b.y, dz = m.z - b.z; const h = hypot(dx, dz); if (h < .6) { dx = sin(b.f); dz = cos(b.f); dy = min(0, dy); } const l = hypot(dx, dy, dz) || 1; return { x: b.x, y: b.y, z: b.z, vx: dx / l * v + acaso(-erro, erro) * v, vy: dy / l * v + acaso(-erro, erro) * v * .6, vz: dz / l * v + acaso(-erro, erro) * v }; }
  usa(e, A, dt, an, i) {
    const seco = () => { e.seg = 0; if (!(e.seco > this.t0)) { e.seco = this.t0 + .9; this.ev.seco?.(e); } }; e.seg = i.tiro && A.jato ? e.seg + dt : 0;
    /* segurou 2 segundos: jato contínuo */
    if (e.seg >= SEGURA) { const q = A.jato, P = .036; if (e.tq < .004) return seco(); if (e.seg - dt < SEGURA) { e.jn += 5; e.cd = 0; this.ev.jato?.(e); } this.gasta(e, A.gasto / A.cad * dt);
      while (e.cd <= 0) { const o = this.mira(e, q.v), k = -e.cd; e.cd += P; e.jn++; if (e.arma === 'balde') o.vy += 2; o.x += o.vx * k; o.y += o.vy * k; o.z += o.vz * k; this.gota(e, { ...o, jato: true, n: e.jn, t: k, reto: q.reto, r: q.r * acaso(.9, 1.1), dano: q.dps * P, tam: q.esp, pt: acaso(.02, .2), pinga: e.jn % 3 ? 0 : q.r * .5, g: 22 }); } }
    else if (e.arma === 'rodo') {
      if (i.tiro && !e.segurou && e.cd <= 0) { if (e.tq < .04) return seco(); e.cd = A.cad; this.gasta(e, .04); e.golpe = .32; const f = this.boca(e).f, lote = { max: 30 }; for (let k = -3; k <= 3; k++) this.gota(e, { x: e.x + sin(f) * .5, y: e.y + 1, z: e.z + cos(f) * .5, vx: sin(f + k * .15) * acaso(7, 9.5), vy: 2.6, vz: cos(f + k * .15) * acaso(7, 9.5), r: .62, dano: A.dano, lote, pinga: 0 }); this.ev.tiro?.(e); }
      else if (i.tiro && e.cd < .15 && an > 1 && e.chao) { if (e.tq < .01) return seco(); if ((e.tR = (e.tR || 0) - dt) <= 0) { e.tR = .055; this.gasta(e, A.gasto); const s = sin(e.r), c = cos(e.r); for (const w of [-.78, 0, .78]) this.pinta(e.x + s * .75 - c * w, e.y + .05, e.z + c * .75 + s * w, A.r, e); this.ev.rodo?.(e);
          for (const o of this.gente) if (o.eq !== e.eq && !o.morto && Math.abs(o.y - e.y) < 1 && hypot(o.x - e.x - s * .8, o.z - e.z - c * .8) < 1 && !(o.atropelo > this.t0)) { o.atropelo = this.t0 + .5; this.machuca(o, 30, e); } } }
    } else if (e.arma === 'estilingue') { if (i.tiro && e.cd <= 0) { if (e.tq < .02) return seco(); if (!e.carga) this.ev.estica?.(e); e.carga = min(1, e.carga + dt / .8, e.tq / A.gasto); } else if (!i.tiro && e.carga > 0) { const c = e.carga; e.carga = 0; e.cd = A.cad; this.gasta(e, A.gasto * c); this.gota(e, { ...this.mira(e, 30 + 26 * c), reto: .1 + .26 * c, r: .55 + .55 * c, dano: c > .97 ? A.dano : 12 + 26 * c, tam: .15, pt: 0, pinga: .3 + .25 * c, passoP: .022 }); this.ev.tiro?.(e, c); } }
    else if (e.arma === 'balde') { if (i.tiro && e.cd <= 0) { if (e.tq < .02) return seco(); e.cd = A.cad; this.gasta(e, A.gasto); e.golpe = .32; const b = this.boca(e), up = max(-1, min(5, (e.mirar.y - b.y) * .5 + 1.5)), lote = { max: 45 }; for (let k = 0; k < 9; k++) { const f = b.f + acaso(-.2, .2), v = 4.5 + k * .95; this.gota(e, { x: b.x, y: b.y + .2, z: b.z, vx: sin(f) * v, vy: up + acaso(1, 2.4), vz: cos(f) * v, g: 15, r: A.r * acaso(.75, 1.1), dano: A.dano, lote, tam: acaso(.12, .2), pinga: 0 }); } this.ev.tiro?.(e); } }
    else if (i.tiro && e.cd <= 0) { if (e.tq < (A.gasto > .05 ? .03 : .004)) return seco(); e.cd += A.cad; this.gasta(e, A.gasto); const lote = A.max ? { max: A.max } : undefined, er = e.zoom ? 0 : A.erro * (e.chao ? e.baixo && !A.pelotas ? .4 : 1 : e.asa ? 1.3 : 2); if (A.lado) e.mao = -(e.mao || 1); for (let n = A.pelotas || 1; n--;) { const o = this.mira(e, A.v, er); if (A.lado) { const f = this.boca(e).f; o.x += -cos(f) * A.lado * (e.mao - 1); o.z += sin(f) * A.lado * (e.mao - 1); } this.gota(e, { ...o, lote, explode: A.explode, cabeca: A.cabeca, ...(A.cabeca ? { passoP: .011, g: 12 } : null), reto: A.reto, tam: A.tam, r: A.r * acaso(.85, 1.15), dano: A.dano, pt: acaso(.03, .1), pinga: A.pelotas ? .22 : A.r * (A.explode ? .3 : .43) }); } this.ev.tiro?.(e); }
    e.segurou = i.tiro;
  }
  lanca(e, v, sobe) { const m = this.mira(e, 1), h = hypot(m.vx, m.vz) || 1; return { ...m, vx: m.vx / h * v, vy: sobe + max(-1, min(1, m.vy)) * 7, vz: m.vz / h * v }; }
  joga(e) { this.bombas.push({ ...this.lanca(e, 10, 4.4), eq: e.eq, dono: e, t: BOMBA.pavio }); e.golpe = .32; this.ev.joga?.(e); }
  jogaGelo(e) { this.gota(e, { ...this.lanca(e, 13, 3.6), g: 15, gelo: true, tam: .13, pinga: 0 }); e.golpe = .32; this.ev.joga?.(e); }
  /* a bomba quica, rola e estoura quando o pavio de 3 segundos acaba */
  pavios(dt) { for (const b of [...this.bombas]) { const s = Math.ceil(b.t); b.t -= dt; if (Math.ceil(b.t) !== s || b.t < .6 && random() < dt * 9) this.ev.bipe?.(b);
      b.vy -= G * dt; const x = b.x + b.vx * dt, z = b.z + b.vz * dt, q = { x, y: b.y - .2, z }; this.a.empurra(q, .2); const dx = q.x - x, dz = q.z - z, l = hypot(dx, dz); if (l > .004) { const n = (b.vx * dx + b.vz * dz) / l; if (n < 0) { b.vx -= 1.5 * n * dx / l; b.vz -= 1.5 * n * dz / l; } } b.x = q.x; b.z = q.z; b.y += b.vy * dt;
      const p = this.a.piso(b.x, b.z, b.y, .2) + .2; if (b.y < p) { b.y = p; if (b.vy < -1.5) this.ev.quica?.(b); b.vy = b.vy < -1.2 ? -b.vy * .42 : 0; const f = 1 - min(1, dt * 5); b.vx *= b.vy ? .72 : f; b.vz *= b.vy ? .72 : f; } if (b.t <= 0) { this.bombas.splice(this.bombas.indexOf(b), 1); this.estoura(b); } } }
  estoura({ x, y, z, dono: e }) { const R = BOMBA.r, salvos = new Set(this.gente.filter(o => o.fundo)); y = max(0, y - .2); this.pinta(x, y, z, R, e); for (let k = 0; k < 9; k++) { const a = k * .7, d = R * acaso(.85, 1.35); this.pinta(x + sin(a) * d, y, z + cos(a) * d, acaso(.35, .8), e); } for (const o of this.gente) if (o.eq !== e.eq && !o.morto && !salvos.has(o)) { const d = hypot(o.x - x, o.y + .5 - y, o.z - z); if (d < R + .7) this.machuca(o, d < 1.6 ? BOMBA.perto : BOMBA.longe, e, { x, z }); } this.ev.estoura?.(x, y, z, e); }
  explode(g, x, y, z) { const q = g.explode, e = g.dono, salvos = new Set(this.gente.filter(o => o.fundo)); this.pinta(x, y, z, q.r, e); for (let k = 0; k < 6; k++) { const a = k * 1.05, d = q.r * acaso(.85, 1.3); this.pinta(x + sin(a) * d, y, z + cos(a) * d, acaso(.3, .6), e); } for (const o of this.gente) if (o.eq !== e.eq && !o.morto && !salvos.has(o)) { const d = hypot(o.x - x, o.y + .5 - y, o.z - z); if (d < q.r + .5) this.machuca(o, d < 1.2 ? q.perto : q.longe, e, { x: x - g.vx, z: z - g.vz }); } this.ev.estoura?.(x, y, z, e); }
  esfria(g, x, y, z) { for (const o of this.gente) if (o.eq !== g.eq && !o.morto && !o.inv && !o.fundo && !(o.semGelo > 0) && hypot(o.x - x, o.y + .5 - y, o.z - z) < GELO.r) { o.gelo = GELO.tempo; o.semGelo = GELO.tempo + GELO.folga; o.desl = false; o.fer.set(g.dono, this.t0); this.ev.congela?.(o, g.dono); } this.ev.gelo?.(x, y, z, g); }
  voa(dt) {
    const l = this.gotas; for (let n = l.length - 1; n >= 0; n--) { const g = l[n]; g.t += dt; if (g.t > g.reto) { g.vy -= g.g * dt; const k = 1 - min(.9, dt * (g.reto ? 2.6 : .5)); g.vx *= k; g.vz *= k; } const nx = g.x + g.vx * dt, ny = g.y + g.vy * dt, nz = g.z + g.vz * dt; let morre = false;
      for (const o of this.gente) { if (o === g.dono || o.morto || o.fundo) continue; const amigo = o.eq === g.eq; if (amigo && (o.hp >= VIDA - .5 || g.gelo || !g.dano && !g.explode)) continue; const sx = nx - g.x, sz = nz - g.z, sy = ny - g.y, hy = o.y + (o.desl ? .3 : o.baixo ? .5 : .72), L = sx * sx + sy * sy + sz * sz || 1, k = max(0, min(1, ((o.x - g.x) * sx + (hy - g.y) * sy + (o.z - g.z) * sz) / L)), dx = g.x + sx * k - o.x, dy = g.y + sy * k - hy, dz = g.z + sz * k - o.z; if (hypot(dx, dz) < (o.desl ? .52 : .46) && Math.abs(dy) < (o.desl ? .4 : o.baixo ? .55 : .75)) { if (amigo) { const c = min((g.dano || 12) * CURA.parte, o.cota, VIDA - o.hp); o.cota -= c; o.hp += c; g.dono.cura += c; if (c > 0) this.ev.cura?.(o, g.dono); morre = true; break; } if (g.explode) this.explode(g, o.x, o.y + .3, o.z); else if (g.gelo) this.esfria(g, o.x, o.y + .5, o.z); else { let d = g.dano; if (g.lote) { const m = g.lote.m ||= new Map(), ja = m.get(o) || 0; d = min(d, max(0, g.lote.max - ja)); m.set(o, ja + d); } if (g.cabeca && !o.desl && dy > .22) { d *= g.cabeca; this.ev.cabeca?.(o, g.dono); } if (d) this.machuca(o, d, g.dono, { x: g.x - g.vx, z: g.z - g.vz }); this.pinta(o.x, o.y, o.z, g.r * .7, g.dono); } morre = true; break; } }
      if (!morre) { const t = this.a.raio(g.x, g.y, g.z, nx, ny, nz), chaoY = this.a.piso(nx, nz, g.y, .1), bate = t < 1 || ny <= chaoY; if (bate) { const k = t < 1 ? t : 1, x = g.x + (nx - g.x) * k, z = g.z + (nz - g.z) * k, y = t < 1 ? max(0, g.y + (ny - g.y) * k) : chaoY; if (g.explode) this.explode(g, x, y, z); else if (g.gelo) this.esfria(g, x, y, z); else { this.pinta(x, y, z, g.r, g.dono); this.ev.bate?.(x, y, z, g); } morre = true; } }
      if (!morre && g.pinga && (g.pt -= dt) <= 0) { g.pt = g.passoP || .085; const y = this.a.piso(nx, nz, ny); if (ny - y < 4) this.pinta(nx, y, nz, g.pinga * acaso(.8, 1.25), g.dono); }
      if (morre || g.t > 4 || Math.abs(nx) > this.a.W || Math.abs(nz) > this.a.D) { l[n] = l[l.length - 1]; l.pop(); } else { g.x = nx; g.y = ny; g.z = nz; } }
  }
  machuca(o, d, por, de = por) { if (o.inv > 0 || o.morto > 0 || o.fundo || d <= 0) return; if (o.acc === 'capa') d *= .75; const es = ARMAS[o.arma].escudo; if (es && !o.desl && !o.gelo && Math.abs(giro(o.r, atan2(de.x - o.x, de.z - o.z))) < 1.05) { d *= es; this.ev.escudo?.(o); } o.fer.set(por, this.t0); o.hp -= d; o.dor = 3; o.sujo = min(1, o.sujo + d / 90); this.ev.acerta?.(o, por, d); if (o.hp > 0) return;
    o.hp = 0; o.morto = VOLTA; o.levou++; o.gelo = 0; o.desl = false; por.banhos++; for (const [q, t] of o.fer) if (q !== por && this.t0 - t < 8) { q.assist++; this.ev.assist?.(q, o); } o.fer.clear(); this.pinta(o.x, o.y, o.z, 1.9, por); for (let k = 0; k < 6; k++) { const a = random() * 6.28; this.pinta(o.x + sin(a) * 2.1, o.y, o.z + cos(a) * 2.1, acaso(.3, .6), por); } this.ev.banho?.(o, por); }
}

/* ================= BOTS: só enxergam o que está à vista e erram conforme o nível ================= */
export const NIVEIS = { facil: { nome: 'Fácil', erro: 1.5, reage: .75, olho: 9, pausa: .5 }, medio: { nome: 'Médio', erro: .75, reage: .38, olho: 13, pausa: .22 }, dificil: { nome: 'Difícil', erro: .32, reage: .16, olho: 17, pausa: .06 } };
export function pensa(j, e, dt, N) {
  const b = e.bot ||= { rota: [], tr: 0, t: random() * .4, viu: 0, alvo: null, s: random() < .5 ? -1 : 1, f: random() * 9, px: 0, pz: 0, tp: 1 }, i = e.inp, a = j.a, A = ARMAS[e.arma]; i.pulo = i.bomba = i.gel = i.agacha = false; if (e.morto > 0) { b.rota = []; b.alvo = null; i.tiro = false; return; } b.f += dt; b.tr -= dt;
  if ((b.t -= dt) <= 0) { b.t = acaso(.18, .34); let m = null, md = N.olho; for (const o of j.gente) { if (o.eq === e.eq || o.morto || o.inv) continue; const d = hypot(o.x - e.x, o.z - e.z); if (d > md || (o.desl && o.minha && d > 4.5)) continue; if (a.raio(e.x, e.y + 1.1, e.z, o.x, o.y + .8, o.z, 'ver') < 1) continue; md = d; m = o; } if (m !== b.alvo) { b.alvo = m; b.viu = 0; } if (random() < .25) b.s = -b.s; b.ex = acaso(-1, 1); b.ez = acaso(-1, 1); }
  if (e.tq < .1 && !b.seco) { b.seco = true; b.rota = []; } if (e.tq > .96) b.seco = false; const naAgua = b.seco && e.enche;
  if (naAgua) b.rota = []; else if (b.seco && (!b.rota.length || b.tr <= 0)) { const t = j.tonel(e); b.rota = a.caminho(e, t.x, t.z); b.tr = 6; } else if (!b.rota.length || b.tr <= 0) { let m = null, mv = -9; for (let k = 0; k < 16; k++) { const c = random() * a.livre.length | 0; if (!a.livre[c] || !isFinite(a.geral[c])) continue; const p = a.centro(c), d = hypot(p.x - e.x, p.z - e.z); let v = 0; for (const [x, z] of [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]]) { const q = j.t.em(p.x + x, 0, p.z + z); v += q === e.eq ? 0 : q ? .25 : .2; } const lado = p.x * -Math.sign(a.mapa.bases[e.eq - 1][0]) / a.W; v -= d / 34 + (lado > .32 ? .3 : 0) - random() * .3; if (v > mv) { mv = v; m = p; } } if (m) { b.rota = a.caminho(e, m.x, m.z); b.tr = 9; } }
  let mx = 0, mz = 0; while (b.rota.length && hypot(b.rota[0].x - e.x, b.rota[0].z - e.z) < .55) b.rota.shift(); if (b.rota.length) { const p = b.rota[0], d = hypot(p.x - e.x, p.z - e.z) || 1; mx = (p.x - e.x) / d; mz = (p.z - e.z) / d; }
  const o = b.alvo; i.desl = false; let quer = false;
  if (o && !b.seco) { b.viu += dt; const dx = o.x - e.x, dz = o.z - e.z, d = hypot(dx, dz) || 1, bom = A.alc * .62, k = d > bom * 1.2 ? 1 : d < bom * .7 ? -.7 : 0, er = N.erro * (.35 + d * .05); mx = dx / d * k - dz / d * b.s * .8; mz = dz / d * k + dx / d * b.s * .8; if (e.arma === 'rodo') { mx = dx / d; mz = dz / d; }
    e.mirar.x += (o.x + o.vx * d * .035 + b.ex * er - e.mirar.x) * min(1, dt * 9); e.mirar.z += (o.z + o.vz * d * .035 + b.ez * er - e.mirar.z) * min(1, dt * 9); e.mirar.y = o.y + (o.fundo ? 0 : o.desl ? .3 : .8); quer = b.viu > N.reage && d < A.alc * 1.08; if (d > 3.5 && d < 9 && random() < dt * .4) i.bomba = true; if (d > 3 && d < 10 && e.gels && random() < dt * .5) i.gel = true; if (random() < dt * .25) i.pulo = true;
  } else { const g = atan2(mx, mz) + sin(b.f * 2.6) * .55, L = A.alc > 15 ? 9 : e.arma === 'balde' ? 4 : 5.2; e.mirar.x = e.x + sin(g) * L; e.mirar.z = e.z + cos(g) * L; e.mirar.y = e.y; let n = 0; for (const q of [1.5, 3, 4.5]) if (j.t.em(e.x + mx * q, e.y, e.z + mz * q) === e.eq) n++; quer = !b.seco && (n < 3 || sin(b.f * 1.3) > .3); if (e.minha && (b.seco || (n === 3 && !quer && b.rota.length))) i.desl = true; if (naAgua) mx = mz = 0; }
  if (e.ruim && !o) quer = !b.seco; if (quer && sin(b.f * 1.2 + e.id) < -1 + N.pausa * 2) quer = false; if (e.arma === 'estilingue') quer = quer ? e.carga < .98 : false; i.tiro = quer; if (quer && e.arma !== 'estilingue') i.desl = false; i.mx = mx; i.mz = mz;
  if ((b.tp -= dt) <= 0) { if (hypot(e.x - b.px, e.z - b.pz) < .35 && hypot(mx, mz) > .5) { i.pulo = true; b.rota = []; b.s = -b.s; } b.px = e.x; b.pz = e.z; b.tp = .9; }
}

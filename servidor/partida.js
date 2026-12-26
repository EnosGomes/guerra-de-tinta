/* PARTIDA: roda o jogo de verdade no servidor. Usa as mesmas regras do navegador (js/turma.js) e manda retratos para cada pessoa.
   Quem manda no resultado é este arquivo: o navegador só avisa o que a pessoa apertou. */
import { readFileSync } from 'node:fs';
import { promisify } from 'node:util';
import { deflateRaw } from 'node:zlib';
import { Chao } from '../js/chao.js';
import { Camada } from '../js/camada.js';
import { Jogo, ARMAS, ACESSORIOS, NIVEIS, pensa, armasDe, TELHADO } from '../js/turma.js';
import { TURMA } from '../js/criancas.js';
import { TIQUE, Escreve, escreveComum, escreveMeu, aplica, arredondaMancha } from '../js/online/rede.js';
const aperta = promisify(deflateRaw), CRIANCAS = TURMA.flat(), AC = Object.keys(ACESSORIOS), { min, max, random, round, hypot } = Math;
export const MAPAS = JSON.parse(readFileSync(new URL('./mapas.json', import.meta.url)));
const pronto = new Map();
/* chão da partida: as medidas e o caminho dos bots são feitos uma vez; as portas são de cada sala */
function chaoDe(i, neve) { const ch = i + (neve ? 'n' : 's'), m = MAPAS[i][neve ? 'neve' : 'sol'], bl = () => m.blocos.map(([x, z, hw, hd, co, si, h, y0, topo, agua, R, anda, ve]) => ({ x, z, hw, hd, co, si, h, y0, topo: topo < 0 ? Infinity : topo, agua, R, anda: !!anda, ve: !!ve })); 
  const blocos = bl(), a = new Chao({ W: m.W, D: m.D, mapa: { bases: m.bases }, casas: m.casas, pulos: m.pulos, toneis: m.toneis, blocos, portas: m.portas.map(p => ({ ...p, b: blocos[p.b], aberta: true })) }); for (const p of a.portas) p.b.off = true;
  if (!pronto.has(ch)) { a.malhaCaminho(); pronto.set(ch, { nx: a.nx, nz: a.nz, livre: a.livre, geral: a.geral }); } return Object.assign(a, pronto.get(ch)); }
export const aquece = () => MAPAS.forEach((_, i) => chaoDe(i, false));
class CamadaRede extends Camada { mancha(x, y, z, r, eq, so, s = random() * 256 | 0) { const m = arredondaMancha({ x, y, z, r, eq, so: !!so, s }); this.novas?.push(m); return super.mancha(m.x, m.y, m.z, m.r, eq, so, s); } }
/* o que os outros navegadores precisam saber; o resto cada um descobre sozinho */
const ev = P => { const manda = (...a) => P.eventos.push(a), vez = (o, k, ms) => { if ((o['_' + k] || 0) > P.agora) return false; o['_' + k] = P.agora + ms; return true; }, cc = v => round(v * 100) / 100, simples = k => e => manda(k, e.id);
  const o = { cura: (a, b) => vez(a, 'cu', 300) && manda('cura', a.id, b.id), coracao: (e, c) => manda('coracao', e.id, P.J.coracoes.indexOf(c)), cabeca: (a, b) => manda('cabeca', a.id, b.id), assist: (a, b) => manda('assist', a.id, b.id), escudo: a => vez(a, 'es', 120) && manda('escudo', a.id), congela: (a, b) => manda('congela', a.id, b.id), gelo: (x, y, z) => manda('gelo', cc(x), cc(y), cc(z)), estoura: (x, y, z, e) => manda('estoura', cc(x), cc(y), cc(z), e.id), acerta: (a, b, d) => vez(a, 'ac' + b.id, 90) && manda('acerta', a.id, b.id, cc(d)), banho: (a, b) => manda('banho', a.id, b.id), nasce: (e, c) => !c && manda('nasce', e.id), porta: p => manda('porta', P.J.a.portas.indexOf(p), +p.aberta), quica: b => vez(b, 'q', 120) && manda('quica', cc(b.x), cc(b.z)),
    bolona: B => { B.n = P.n++; manda('bolona', B.dono.id, B.n); }, solta: B => manda('solta', B.dono.id, B.n), desfaz: B => manda('desfazB', B.dono.id), telhado: (c, s) => manda('telhado', c, s), treme: (c, s) => vez(P.J.tetos[c][s], 'tr', 150) && manda('treme', c, s), nevada: e => manda('nevada', e.id), engole: (a, B) => manda('engole', a.id, B.dono.id, B.n), arrebenta: (B, d) => manda('arrebenta', B.dono.id, cc(B.x), cc(B.y), cc(B.z), cc(B.r), round(d), B.dentro.map(x => x.id)) };
  for (const k of ['mergulha', 'abreAsa', 'pulaPula', 'descongela', 'espera2', 'semEspaco', 'raiva']) o[k] = simples(k); return o; };
class JogoServidor extends Jogo {
  gota(e, o) { super.gota(e, o); const g = this.gotas[this.gotas.length - 1]; g.em = this.P.agora; g.atraso = e.humano?.atraso || 0; g.novo = !g.jato && this.ultG !== e.id + ':' + this.P.agora; this.ultG = e.id + ':' + this.P.agora; this.P.gotas.push({ ...g }); }
  joga(e) { super.joga(e); this.bombas[this.bombas.length - 1].n = this.P.n++; }
  mudaCoracao(c) { super.mudaCoracao(c); const i = this.coracoes.indexOf(c); if (i >= 0) this.P.eventos.push(['coracaoVem', i, round(c.x * 100) / 100, round(c.z * 100) / 100]); }
  /* o atirador vê os outros com um pequeno atraso: o acerto vale para onde eles estavam na tela dele */
  antes(o, s) { const h = o.passado, k = s / (TIQUE / 1000), i = k | 0; if (!h?.length || o.preso) return o; const a = i ? h[min(h.length, i) - 1] : o, b = h[min(h.length - 1, i)], f = k - i; if (hypot(a.x - b.x, a.z - b.z) > 3) return a; return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, z: a.z + (b.z - a.z) * f }; }
  passo(dt) { this.t0 += dt; if (this.coracoes.length) this.pegaCoracoes(dt); for (const e of this.gente) (e.passado ||= []).unshift({ x: e.x, y: e.y, z: e.z }), e.passado.length > 9 && e.passado.pop();
    for (const e of this.gente) { const h = e.humano; if (!h) { pensa(this, e, dt, this.P.nivel); this.anda(e, dt); continue; }
      /* cada pessoa anda o tempo que ela mesma contou, sem passar do relógio do servidor */
      h.deve = min(1.2, h.deve + dt); while (h.fila.length && h.fila[0].ms / 1000 <= h.deve + .12) { const c = h.fila.shift(), d = aplica(e, c); this.anda(e, d); h.deve -= d; h.ack = c.seq; h.mudo = 0; } if (h.fila.length > 90) h.fila.splice(0, h.fila.length - 30);
      h.mudo = (h.mudo || 0) + dt; if (h.deve > .4) { const i = e.inp; Object.assign(i, { mx: 0, mz: 0, tiro: false, desl: false, pulo: false, bomba: false, gel: false, agacha: false, usa: false, zoa: false, mega: !!e.mega && i.mega && h.mudo < 1.6 }); /* engasgo de internet não derruba a bolona */ while (h.deve > .1) { this.anda(e, .05); h.deve -= .05; } } }
    if (this.neve) { this.rola(dt); this.cai(dt); } for (let k = 0; k < 3; k++) this.voa(dt / 3); this.pavios(dt); if (this.modo !== 'tinta') this.t.seca(dt, this.neve ? 40 : 24); }
}
export class Partida {
  /* gente: [{ id, nome, eq, d, arma, acc, roupa }] vindos da sala; regras: { modo, mapa, tempo, nivel, vida, bots } */
  constructor(gente, regras) { this.regras = regras; this.nivel = NIVEIS[regras.nivel]; this.agora = 0; this.n = 1; this.eventos = []; this.gotas = []; const neve = regras.modo === 'neve', a = chaoDe(regras.mapa, neve), t = new CamadaRede(a.W, a.D, a, regras.modo); t.novas = [];
    const J = this.J = new JogoServidor(a, t, null, regras.modo); J.P = this; J.ev = ev(this); this.relogio = regras.tempo * 60; this.fase = 'carrega'; this.tFase = 0; this.w = new Escreve(8192);
    const l = gente.map(p => ({ pid: p.id, eq: p.eq, d: p.d, nome: p.nome, arma: p.arma, acc: p.acc, roupa: p.roupa })); if (regras.bots) this.completa(l);
    this.lista = l; for (const o of l) { const e = J.entra({ eq: o.eq, arma: o.arma, acc: o.acc, nome: o.nome }); e.plana = !!CRIANCAS[o.d].plana; e.pid = o.pid; o.id = e.id; }
    if (!neve) for (const e of J.gente) for (let k = 0; k < 2; k++) J.pinta(e.x + random() * 1.2 - .6, 0, e.z + random() * 1.2 - .6, 1.5, e); for (const e of J.gente) e.area = 0; a.sorteiaPortas(); if (regras.vida === 'mapa') J.poeCoracoes(); this.eventos.length = 0; }
  completa(l) { const usados = new Set(l.map(o => o.d)), ar = armasDe(this.regras.modo).map(a => [random(), a]).sort((a, b) => a[0] - b[0]).map(a => a[1]); for (const q of [1, 2]) { let k = 0; while (l.filter(o => o.eq === q).length < 4) { const livres = CRIANCAS.map((_, i) => i).filter(i => !usados.has(i)), d = livres[random() * livres.length | 0]; usados.add(d); const ja = l.filter(o => o.eq === q).map(o => o.arma), a = ar.filter(x => !ja.includes(x)); l.push({ pid: 0, eq: q, d, nome: CRIANCAS[d].nome, arma: a[0] || ar[0], roupa: null, acc: AC[(k++ * 3 + q - 1) % 4] }); } } }
  /* tudo que alguém precisa para montar a partida na própria tela */
  convite(pid) { const J = this.J, eu = J.gente.find(e => e.pid === pid); return { eu: eu ? eu.id : -1, lista: this.lista, portas: J.a.portas.map(p => +p.aberta), coracoes: J.coracoes.map(c => [c.eq, +c.x.toFixed(2), +c.z.toFixed(2), c.t > 0 ? 1 : 0]), tetos: J.tetos.flatMap((l, n) => l.flatMap((t, s) => t.t > 0 ? [[n, s, +(TELHADO.volta - t.t).toFixed(1)]] : [])), stats: this.stats() }; }
  liga(p) { const e = this.J.gente.find(e => e.pid === p.id); if (!e) return; e.humano = p.jogo = { fila: [], deve: 0, ack: 0, atraso: 0 }; e.bot = null; }
  desliga(p) { const e = this.J.gente.find(e => e.pid === p.id); p.jogo = null; if (e) { e.humano = null; if (e.mega) this.J.soltaBola(e); } }
  larga(p) { this.desliga(p); const e = this.J.gente.find(e => e.pid === p.id); if (e) e.pid = 0; }
  stats() { return this.J.gente.map(e => [e.banhos, e.levou, e.assist, round(e.area), round(e.dano), round(e.cura)]); }
  /* a tinta inteira, para quem volta no meio */
  async dump() { const t = this.J.t, b = Buffer.concat([Buffer.from(t.a), Buffer.from(t.v)]), z = await aperta(b, { level: 1 }); return Buffer.concat([Buffer.from([2]), z]); }
  passo(dt) { this.agora += round(dt * 1000); this.tFase += dt; if (this.fase === 'conta' && this.tFase >= 3) { this.fase = 'joga'; this.tFase = 0; } if (this.fase === 'joga') { this.J.passo(dt); if ((this.relogio -= dt) <= 0) { this.relogio = 0; this.fase = 'fim'; } } else for (const e of this.J.gente) if (e.humano) { const f = e.humano.fila; if (f.length) e.humano.ack = f[f.length - 1].seq; f.length = 0; } }
  /* devolve função que faz o retrato de cada pessoa */
  retrato() { const w = this.w, t = this.J.t; w.p = 0; escreveComum(w, this.J, { t: this.agora, relogio: this.relogio, manchas: t.novas, gotas: this.gotas }); const comum = Buffer.from(w.b.subarray(0, w.p)); t.novas = []; this.gotas = []; const evs = this.eventos; this.eventos = [];
    return { eventos: evs, de: p => { const m = new Escreve(200); escreveMeu(m, p.jogo?.ack || 0, p.jogo && this.J.gente.find(e => e.pid === p.id)); return Buffer.concat([Buffer.from(m.b.buffer, 0, m.p), comum]); } }; }
}
export const armaVale = (modo, a) => armasDe(modo).includes(a), criancaVale = d => Number.isInteger(d) && !!CRIANCAS[d], accVale = a => AC.includes(a);

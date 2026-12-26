/* PARTIDA ONLINE no navegador. A própria criança anda na hora (previsão) e é conferida com o servidor;
   as outras aparecem 110 ms no passado, para o movimento sair liso mesmo com a internet variando. */
import { Jogo, giro, SEGURA, BOLONA, longeBola } from '../turma.js';
import { CAMPOS, Le, leComum, leMeu, comando, aplica, mandaComandos } from './rede.js';
const { min, max, sin, cos, hypot, abs, exp, ceil, random } = Math, lerp = (a, b, t) => a + (b - a) * t, ATRASO = 110, NADA = {};
export class JogoRemoto extends Jogo {
  constructor(arena, tinta, ev, modo, manda) { super(arena, { em: (x, y, z) => tinta.em(x, y, z), mancha: () => 0, parte: () => 0, seca: (a, b) => tinta.seca(a, b) }, ev, modo);
    this.tinta = tinta; this.manda = manda; this.p = [0, 0, 0]; this.relogio = 0; this.quadros = []; this.chegou = []; this.voando = []; this.pend = []; this.envio = []; this.seq = 0; this.tEnvio = 0; this.off = { x: 0, y: 0, z: 0 }; this.posto = { x: 0, y: 0, z: 0 }; this.sobra = 0; this.acabou = false; this.aceita = false; }
  get eu() { return this.gente.find(e => e.humano); }
  /* aqui ninguém pinta, machuca ou congela: isso vem do servidor */
  placar(q) { return this.p[q]; } pinta() {} machuca() {} explode() {} esfria() {} rola() {} pavios() {} abala() {} cai() {}
  gota(e, o) { if (!this.mudo) super.gota(e, o); }
  joga(e) { e.golpe = .32; this.ev.joga?.(e); }
  nasce(e, c) { const v = this.ev; this.ev = NADA; super.nasce(e, c); this.ev = v; }
  provoca() {}
  voa(dt) { const v = this.ev; this.ev = { bate: v.bate }; super.voa(dt); this.ev = v; }
  empurraBola(e, dt) { if (this.mudo) return; const f = Math.atan2(e.mirar.x - e.x, e.mirar.z - e.z); if (e.mega) e.mf = (e.mf ?? f) + giro(e.mf ?? f, f) * min(1, dt * 7); else e.mf = f; }

  /* ---- o que chega ---- */
  bytes(b) { this.chegou.push(b); }
  /* tinta inteira, para quem voltou no meio: espera abrir antes de seguir */
  async abre(b) { const s = new Blob([new Uint8Array(b, 1)]).stream().pipeThrough(new DecompressionStream('deflate-raw')), u = new Uint8Array(await new Response(s).arrayBuffer()), t = this.tinta; t.a.set(u.subarray(0, t.a.length)); t.v.set(u.subarray(t.a.length)); for (let k = 0; k < t.dono.length; k++) { const a = t.a[k * 2], c = t.a[k * 2 + 1]; t.dono[k] = max(a, c) < 128 ? 0 : a > c ? 1 : 2; } t.sujoA = t.sujoV = true; }
  processa() { while (this.chegou.length && !this.abrindo) { const b = this.chegou.shift(), tipo = new Uint8Array(b, 0, 1)[0]; if (tipo === 2) { this.abrindo = true; this.abre(b).catch(e => console.warn('tinta', e)).then(() => { this.abrindo = false; }); return; } if (tipo === 1) { const r = new Le(b, 1), m = leMeu(r), f = leComum(r, this.modo); f.ack = m.ack; f.eu = m.eu; this.recebe(f); } } }
  recebe(f) { const d = performance.now() - f.t; this.dif = this.dif === undefined || d < this.dif || d - this.dif > 1500 ? d : this.dif + (d - this.dif) * .015; this.p = f.p; this.relogio = f.relogio; for (const m of f.manchas) this.tinta.mancha(m.x, m.y, m.z, m.r, m.eq, m.so, m.s); const eu = this.eu; for (const g of f.gotas) if (g.dono !== eu?.id) this.voando.push(g); this.quadros.push(f); if (this.quadros.length > 60) this.quadros.shift(); if (f.eu && eu && !this.acabou) this.confere(eu, f); }
  /* o servidor disse onde eu estava; refaço os comandos que ele ainda não viu e escondo a diferença aos poucos */
  confere(e, f) { const { x, y, z } = e, antes = { hp: e.hp }; for (const k of CAMPOS) e[k] = f.eu[k]; const eu = f.e[e.id]; if (eu) { e.molhado = eu.molhado; e.nevado = eu.nevado; }
    this.pend = this.pend.filter(c => { const d = (c.seq - f.ack) & 65535; return d > 0 && d < 32768; }); const v = this.ev, i = { ...e.inp }, m = { ...e.mirar }, zoom = e.zoom; this.ev = NADA; this.mudo = true; for (const c of this.pend) { aplica(e, c); const usa = e.inp.usa; e.inp.usa = false; this.anda(e, c.ms / 1000); e.uAntes = usa; } this.mudo = false; this.ev = v; Object.assign(e.inp, i); Object.assign(e.mirar, m); e.zoom = zoom;
    const o = this.off; o.x += x - e.x; o.y += y - e.y; o.z += z - e.z; if (hypot(o.x, o.y, o.z) > 3.5 || f.eu.morto > 0 || antes.hp <= 0) o.x = o.y = o.z = 0; }

  /* ---- a posição desenhada = posição certa + diferença que está sumindo ---- */
  tira() { const e = this.eu, p = this.posto; if (e) { e.x -= p.x; e.y -= p.y; e.z -= p.z; } p.x = p.y = p.z = 0; }
  poe() { const e = this.eu, p = this.posto, o = this.off; if (!e || e.preso || e.morto > 0) return; p.x = o.x + e.vx * this.sobra; p.y = o.y; p.z = o.z + e.vz * this.sobra; e.x += p.x; e.y += p.y; e.z += p.z; }
  /* transforma o tempo que passou em comandos curtos, anda na hora e manda */
  comanda(ms) { const e = this.eu; this.sobra += ms / 1000; if (this.pend.length > 140) { this.sobra = 0; return; } while (this.sobra >= .0135) { const t = min(50, Math.floor(this.sobra * 1000)), c = comando(this.seq = (this.seq + 1) & 65535, t, e.inp, e.mirar, e.zoom || 0); this.sobra -= t / 1000; const real = { ...e.mirar }; aplica(e, c); this.pend.push(c); this.envio.push(c); this.anda(e, t / 1000); Object.assign(e.mirar, real); }
    const n = performance.now(); if (this.envio.length && (n - this.tEnvio > 30 || this.envio.length > 6)) { while (this.envio.length) this.manda(mandaComandos(this.envio.splice(0, 30))); this.tEnvio = n; } }

  passo(dt) { this.t0 += dt; const o = this.off, k = exp(-dt * 11); o.x *= k; o.y *= k; o.z *= k; if (this.dif === undefined) return; const Q = this.quadros, agora = performance.now() - this.dif, t = agora - ATRASO; while (Q.length > 2 && Q[1].t <= t) Q.shift(); const a = Q[0], b = Q[1] || a; if (!a) return; const f = b === a ? 0 : max(0, min(1, (t - a.t) / (b.t - a.t))), extra = b === a ? min(.12, max(0, (t - a.t) / 1000)) : 0, novo = Q[Q.length - 1], eu = this.eu;
    for (const e of this.gente) { const p = a.e[e.id], q = b.e[e.id]; if (e.raiva > 0) e.raiva -= dt; if (!p || !q || e === eu) continue; const longe = hypot(p.x - q.x, p.z - q.z) > 3.5, w = longe ? (f > .5 ? 1 : 0) : f, c = w < .5 ? p : q; e.vx = lerp(p.vx, q.vx, w); e.vy = lerp(p.vy, q.vy, w); e.vz = lerp(p.vz, q.vz, w); e.x = lerp(p.x, q.x, w) + e.vx * extra; e.y = lerp(p.y, q.y, w); e.z = lerp(p.z, q.z, w) + e.vz * extra; e.r = p.r + giro(p.r, q.r) * w; for (const [i, n] of [[0, 'x'], [1, 'y'], [2, 'z']]) e.mirar[n] = lerp(p.mira[i], q.mira[i], w); Object.assign(e, c.m); for (const n of ['hp', 'tq', 'morto', 'gelo', 'inv', 'golpe', 'carga', 'voo', 'molhado', 'nevado', 'zoa']) e[n] = c[n]; e.seg = c.seg; e.inp.tiro = c.tiro; e.sujo = 0; if (e.arma === 'rodo' && c.tiro && e.chao && hypot(e.vx, e.vz) > 1 && !(e.morto > 0)) this.ev.rodo?.(e); }
    /* tiros dos outros, na hora em que aparecem na mão deles */
    if (this.voando.length) this.voando = this.voando.filter(g => { if (g.em > t) return true; const e = this.gente[g.dono]; if (!e || t - g.em > 350) return false; if (g.jato) e.jn = g.n; super.gota(e, { x: g.x, y: g.y, z: g.z, vx: g.vx, vy: g.vy, vz: g.vz, reto: g.reto, tam: g.tam, g: g.g, jato: g.jato, n: g.n, gelo: g.gelo, explode: g.explode ? { r: 1 } : undefined, pinga: 0 }); if (g.novo && !g.gelo && !(e.tTiro > this.t0)) { e.tTiro = this.t0 + .05; this.ev.tiro?.(e); } return false; });
    /* bombas */
    this.bombas = a.bombas.map(p => { const q = b.bombas.find(x => x.n === p.n) || p, v = this.bombas.find(x => x.n === p.n) || { n: p.n, dono: this.gente[p.dono], eq: this.gente[p.dono].eq, t: p.t }, antes = v.t; v.x = lerp(p.x, q.x, f); v.y = lerp(p.y, q.y, f); v.z = lerp(p.z, q.z, f); v.t = lerp(p.t, q.t, f); if (ceil(antes) !== ceil(v.t) || v.t < .6 && random() < dt * 9) this.ev.bipe?.(v); return v; });
    /* bolonas: a minha vai colada em mim; as outras seguem o servidor */
    for (const e of this.gente) { e.mega = null; e.preso = null; } const lista = novo.megas.map(n => { const meu = n.dono === eu?.id; return meu ? [n, n, 0] : (p => { const p1 = a.megas.find(x => x.n === n.n), q1 = b.megas.find(x => x.n === n.n); return p1 && q1 ? [p1, q1, f] : q1 ? [q1, q1, 0] : null; })(); }).filter(Boolean);
    this.megas = lista.map(([p, q, w]) => { const dono = this.gente[p.dono], v = this.megas.find(x => x.n === p.n) || { n: p.n, dono, eq: dono.eq, x: p.x, y: p.y, z: p.z, r: p.r, gx: 0, gz: 1, gira: 0 }, x0 = v.x, z0 = v.z; v.livre = q.livre; v.r = lerp(v.r, lerp(p.r, q.r, w), min(1, dt * 14)); v.d = max(0, (q.r - BOLONA.nasce) / BOLONA.cresce); v.v = q.v; v.t = q.faz ? BOLONA.faz * max(0, min(.99, (v.r - .07) / (BOLONA.nasce - .07))) : BOLONA.faz + 1; let x = lerp(p.x, q.x, w), y = lerp(p.y, q.y, w), z = lerp(p.z, q.z, w); if (dono === eu) { if (!v.livre) { const mf = eu.mf ?? eu.r; x = eu.x + sin(mf) * longeBola(v); z = eu.z + cos(mf) * longeBola(v); } else { const s = min(.25, (agora - novo.t) / 1000 + .05), u = p.v; x = lerp(v.x + p.gx * u * dt, p.x + p.gx * u * s, min(1, dt * 6)); z = lerp(v.z + p.gz * u * dt, p.z + p.gz * u * s, min(1, dt * 6)); y = lerp(v.y, p.y, min(1, dt * 12)); } } v.x = x; v.y = y; v.z = z; const m = hypot(x - x0, z - z0); if (m > .0005) { v.gx = (x - x0) / m; v.gz = (z - z0) / m; v.gira += m / v.r; } if (!v.livre) dono.mega = v; v.dentro = q.dentro.map(i => this.gente[i]); v.dentro.forEach((o, i) => { o.preso = v; o.anP = i * 2.2 + .6; o.x = v.x; o.z = v.z; o.y = max(0, v.y + v.r - .6); o.vx = o.vz = 0; }); return v; });
    this.voa(dt); if (this.modo !== 'tinta' && (this.tSeca += dt) > .06) { this.t.seca(this.tSeca, this.neve ? 40 : 24); this.tSeca = 0; } }

  /* ---- avisos: quem levou banho, porta que abriu, coração que apareceu ---- */
  aviso([k, ...a]) { const G = this.gente, ev = this.ev, e = G[a[0]], o = G[a[1]], eu = this.eu; switch (k) {
    case 'cura': case 'cabeca': case 'assist': case 'congela': case 'banho': if (k === 'congela' && e === eu) e.gelo = max(e.gelo, .9); return ev[k]?.(e, o); case 'acerta': return ev.acerta?.(e, o, a[2]); case 'escudo': return ev.escudo?.(e); case 'raiva': e.raiva = 2.4; return ev.raiva?.(e); case 'nasce': return ev.nasce?.(e, false);
    case 'gelo': return ev.gelo?.(a[0], a[1], a[2]); case 'estoura': return ev.estoura?.(a[0], a[1], a[2], G[a[3]]); case 'quica': return ev.quica?.({ x: a[0], z: a[1] });
    case 'porta': { const p = this.a.portas[a[0]]; if (p && p.aberta !== !!a[1]) { this.a.poePorta(p, !!a[1]); ev.porta?.(p); } return; }
    case 'coracao': { const c = this.coracoes[a[1]]; if (c) { c.t = 1; ev.coracao?.(e, c); } return; } case 'coracaoVem': { const c = this.coracoes[a[0]]; if (c) { c.x = a[1]; c.z = a[2]; c.t = 0; } return; }
    case 'bolona': case 'solta': return ev[k]?.({ dono: e }); case 'engole': return ev.engole?.(e, { dono: o, eq: o.eq }); case 'arrebenta': return ev.arrebenta?.({ dono: e, eq: e.eq, x: a[1], y: a[2], z: a[3], r: a[4], dentro: a[6].map(i => G[i]) }, a[5]);
    case 'telhado': case 'treme': return ev[k]?.(a[0], a[1]); case 'nevada': case 'desfazB': return ev[k === 'desfazB' ? 'desfaz' : k]?.(k === 'desfazB' ? { dono: e } : e);
    case 'espera2': case 'semEspaco': return e === eu && ev[k]?.(e); case 'mergulha': case 'abreAsa': case 'pulaPula': case 'descongela': return e !== eu && ev[k]?.(e); } }
  stats(s) { s.forEach((v, i) => { const e = this.gente[i]; if (e) [e.banhos, e.levou, e.assist, e.area, e.dano, e.cura] = v; }); }
}

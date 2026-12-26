/* REPLAY: uma fita com os últimos segundos da partida, em números. Não é vídeo: guarda onde cada coisa estava e põe de volta.
   Cada banho vira um lance. Sobram dois: o último e o melhor da partida. A tinta do chão também volta no tempo.
   Aqui não tem tela nem câmera; quem desenha é o jogo.js. */
const { min, max, floor, hypot, atan2, sin, cos } = Math;
export const HZ = 30; const GUARDA = 8.5 * HZ, BASE = 2 * HZ /* de quanto em quanto tempo copia a tinta inteira */;
const NUM = ['x', 'y', 'z', 'r', 'vx', 'vy', 'vz', 'morto', 'gelo', 'inv', 'golpe', 'hp', 'tq', 'molhado', 'nevado', 'fundo', 'desl', 'minha', 'baixo', 'asa', 'enche', 'junta', 'chao', 'carga', 'seg', 'jn', 'zoa', 'anP', 'zoom', 'tSolta', 'sujo'];
const mistura = (a, b, k) => a + (b - a) * k, gira = (a, b, k) => a + atan2(sin(b - a), cos(b - a)) * k; let uid = 1;
export class Fita {
  constructor(J, tinta, ligada = true) { this.ligada = ligada; /* no menu os bots brincam à toa: não grava nada */ this.J = J; this.t = tinta; this.n = 0; /* número da próxima foto */ this.fotos = []; this.marcas = []; this.manchas = []; this.bases = []; this.sobra = 0; this.espera = []; this.ultimo = this.melhor = null; this.toca = null;
    /* toda mancha passa por aqui, para o chão poder ser pintado de novo no replay */
    const pinta = tinta.mancha, seca = tinta.seca; tinta.mancha = (x, y, z, r, eq, so, s = Math.random() * 256 | 0) => { if (this.ligada && !this.toca) this.manchas.push([this.n, x, y, z, r, eq, so, s]); return pinta.call(tinta, x, y, z, r, eq, so, s); }; tinta.seca = (dt, s) => { if (this.ligada && !this.toca) this.manchas.push([this.n, dt, s]); return seca.call(tinta, dt, s); }; }
  foto() { const J = this.J, m = J.megas; for (const l of [m, J.bombas]) for (const b of l) b.uid ||= uid++;
    return { e: J.gente.map(e => { const r = {}; for (const k of NUM) r[k] = e[k]; r.mira = [e.mirar.x, e.mirar.y, e.mirar.z]; r.tiro = e.inp.tiro; r.preso = e.preso ? e.preso.uid : 0; r.mega = e.mega ? e.mega.uid : 0; return r; }),
      g: J.gotas.map(g => ({ x: g.x, y: g.y, z: g.z, vx: g.vx, vy: g.vy, vz: g.vz, tam: g.tam, eq: g.eq, dono: g.dono, jato: g.jato, gelo: g.gelo, n: g.n, t: g.t })), b: J.bombas.map(b => ({ uid: b.uid, x: b.x, y: b.y, z: b.z, t: b.t, eq: b.eq, dono: b.dono, pisca: b.pisca })),
      m: m.map(b => ({ uid: b.uid, x: b.x, y: b.y, z: b.z, r: b.r, t: b.t, livre: b.livre, eq: b.eq, dono: b.dono, d: b.d, gx: b.gx, gz: b.gz })), c: J.coracoes.map(c => [c.x, c.z, c.t]), p: J.a.portas.map(p => p.aberta) }; }
  copiaTinta() { const t = this.t; return { k: this.n, a: t.a.slice(), v: t.v.slice(), dono: t.dono.slice(), conta: t.conta.slice(), fa: t.fa, fv: t.fv }; }
  poeTinta(c) { const t = this.t; t.a.set(c.a); t.v.set(c.v); t.dono.set(c.dono); t.conta = c.conta.slice(); t.fa = c.fa; t.fv = c.fv; t.sujoA = t.sujoV = true; }
  /* depois de cada passo das regras, com a partida andando */
  grava(dt) { if (this.toca || !this.ligada) return; this.sobra += dt; if (this.sobra < 1 / HZ) return; this.sobra %= 1 / HZ; if (this.n % BASE === 0) this.bases.push(this.copiaTinta()); this.fotos.push(this.foto()); this.n++;
    if (this.fotos.length > GUARDA) { this.fotos.shift(); const de = this.n - this.fotos.length; while (this.bases.length > 1 && this.bases[1].k <= de) this.bases.shift(); const b0 = this.bases[0].k; if (this.n % HZ === 0) { this.manchas = this.manchas.filter(m => m[0] >= b0); this.marcas = this.marcas.filter(m => m.k >= de); } }
    for (const l of [...this.espera]) if (this.n > l.bate + HZ) this.corta(l); }
  /* som ou respingo da jogada, para acontecer de novo na hora certa */
  marca(faz) { if (this.ligada && !this.toca) this.marcas.push({ k: this.n, faz }); }
  /* derrubou alguém: vira lance. Dois ou mais seguidos da mesma pessoa contam como uma jogada só */
  lance(por, o, extra = 0, atraso = 0) { if (this.toca || !this.fotos.length) return; const k = this.n - 1 + atraso, junto = this.espera.find(l => l.por === por) || (this.ultimo?.por === por && k - this.ultimo.bate < 4 * HZ ? this.ultimo : null), quem = [...new Set([...(junto?.quem || []), o])], d = hypot(por.x - o.x, por.z - o.z), l = { por, o, quem, bate: k, de: max(junto ? junto.de : 0, k - 6 * HZ, 0), nota: quem.length * 10 + min(8, d * .4) + (por.humano ? 7 : 0) + extra }; if (!junto) l.de = max(0, k - 2.5 * HZ | 0); this.espera = this.espera.filter(x => x.por !== por); this.espera.push(l); }
  corta(l) { this.espera = this.espera.filter(x => x !== l); const p = this.n - this.fotos.length; l.de = max(l.de, p); l.bate = min(l.bate, this.n - 1); if (l.bate - l.de < HZ * .8) return; let b = this.bases[0]; for (const q of this.bases) if (q.k <= l.de) b = q; Object.assign(l, { p, fotos: this.fotos.slice(), marcas: this.marcas.filter(m => m.k >= l.de), base: b, manchas: this.manchas.filter(m => m[0] >= b.k) }); this.ultimo = l; if (!this.melhor || l.nota >= this.melhor.nota) this.melhor = l; }
  /* a partida acabou: o que ainda esperava a festa vira lance do jeito que está */
  fecha() { for (const l of [...this.espera]) this.corta(l); }
  em(l, k) { return l.fotos[max(0, min(l.fotos.length - 1, floor(k) - l.p))]; }

  /* ---- tocar ---- */
  comeca(l) { const J = this.J; this.toca = { l, k: l.de, fim: min(l.p + l.fotos.length - 1.01, l.bate + HZ), dura: 0, vel: 1, m: 0, q: 0, bolas: new Map(), tinta: this.copiaTinta(), e: J.gente.map(e => ({ ...e, mirar: { ...e.mirar }, inp: { ...e.inp } })), g: J.gotas, b: J.bombas, megas: J.megas, c: J.coracoes.map(c => ({ ...c })), portas: J.a.portas.map(p => p.aberta) }; this.poeTinta(l.base); this.poe(0); }
  passa(dt) { const T = this.toca, l = T.l, falta = (l.bate - T.k) / HZ; T.dura += dt; T.vel = falta > .8 ? 1 : falta > -.2 ? .35 : .8; T.k += dt * HZ * T.vel; if (T.k >= T.fim) return false; this.poe(dt * T.vel); return true; }
  poe(dt) { const T = this.toca, J = this.J, l = T.l, i = floor(T.k), k = T.k - i, a = this.em(l, i), b = this.em(l, i + 1); while (l.manchas[T.q] && l.manchas[T.q][0] <= i) { const m = l.manchas[T.q++]; m.length > 3 ? this.t.mancha(...m.slice(1)) : this.t.seca(m[1], m[2]); }
    J.gente.forEach((e, n) => { const p = a.e[n], q = b.e[n], longe = hypot(p.x - q.x, p.z - q.z) > 3; for (const c of NUM) e[c] = p[c]; if (!longe) { for (const c of ['x', 'y', 'z']) e[c] = mistura(p[c], q[c], k); e.r = gira(p.r, q.r, k); ['x', 'y', 'z'].forEach((c, j) => { e.mirar[c] = mistura(p.mira[j], q.mira[j], k); }); } e.inp.tiro = p.tiro; e.mega = e.preso = null; });
    J.gotas = a.g.map(g => ({ ...g, x: g.x + g.vx * k / HZ, y: g.y + g.vy * k / HZ, z: g.z + g.vz * k / HZ }));
    const bola = (p, l2) => { const q = l2.find(x => x.uid === p.uid) || p; let o = T.bolas.get(p.uid); const x0 = o?.x, z0 = o?.z; if (!o) T.bolas.set(p.uid, o = {}); for (const c in p) o[c] = p[c]; for (const c of ['x', 'y', 'z', 'r']) if (c in p) o[c] = mistura(p[c], q[c], k); if (o.r) { const m = x0 === undefined ? 0 : hypot(o.x - x0, o.z - z0); o.gira = m / o.r; if (m > .0005) { o.gx = (o.x - x0) / m; o.gz = (o.z - z0) / m; } } return o; };
    J.bombas = a.b.map(p => bola(p, b.b)); J.megas = a.m.map(p => Object.assign(bola(p, b.m), { dentro: [] })); J.gente.forEach((e, n) => { const p = a.e[n]; if (p.mega) e.mega = T.bolas.get(p.mega) || null; if (p.preso) { e.preso = T.bolas.get(p.preso) || null; e.preso?.dentro?.push(e); } });
    J.coracoes.forEach((c, n) => { const p = a.c[n]; if (p) [c.x, c.z, c.t] = p; }); J.a.portas.forEach((p, n) => { if (p.aberta !== a.p[n]) J.a.poePorta(p, a.p[n]); });
    while (l.marcas[T.m] && l.marcas[T.m].k <= T.k) l.marcas[T.m++].faz(); }
  /* tudo volta a ser como estava antes do replay */
  acaba() { const T = this.toca, J = this.J; if (!T) return; J.gente.forEach((e, n) => { const { mirar, inp, b, ...r } = T.e[n]; Object.assign(e, r); Object.assign(e.mirar, mirar); Object.assign(e.inp, inp); }); J.gotas = T.g; J.bombas = T.b; J.megas = T.megas; J.coracoes.forEach((c, n) => Object.assign(c, T.c[n])); J.a.portas.forEach((p, n) => { if (p.aberta !== T.portas[n]) J.a.poePorta(p, T.portas[n], true); }); this.poeTinta(T.tinta); this.toca = null; }
}

/* REDE: como cada coisa vira bytes. O navegador e o servidor usam este mesmo arquivo, então mude só aqui.
   Textos (JSON) levam sala e avisos; bytes levam o que muda 20 vezes por segundo. */
import { BOLONA } from '../turma.js';
export const VERSAO = 6, TIQUE = 50 /* ms entre um retrato e outro */, MAX = 8 /* pessoas por sala */;
/* o que a pessoa aperta */
const BOTOES = ['tiro', 'desl', 'pulo', 'bomba', 'corre', 'agacha', 'usa', 'mega', 'zoa'];
/* estado completo da própria criança: serve para o navegador conferir o que adivinhou */
export const CAMPOS = ['x', 'y', 'z', 'vx', 'vy', 'vz', 'chao', 'noAr', 'querP', 'pAntes', 'presa', 'asa', 'voo', 'desl', 'baixo', 'esc', 'escX', 'escZ', 'escE', 'cAntes', 'folego', 'cansado', 'corre', 'fb', 'lado', 'pulou', 'morto', 'inv', 'hp', 'tq', 'cd', 'seg', 'segurou', 'carga', 'golpe', 'bt', 'bAntes', 'mt', 'autoJ', 'querT', 'tSolta', 'junta', 'jn', 'r', 'dor', 'cota', 'uAntes', 'mSolta', 'zoa'];
const SIM = new Set(['chao', 'cAntes', 'pulou', 'pAntes', 'presa', 'asa', 'desl', 'baixo', 'segurou', 'bAntes', 'cansado', 'corre', 'querT', 'junta', 'uAntes', 'mSolta']);
/* marcas de sim ou não de cada criança */
const MARCAS = ['chao', 'desl', 'minha', 'ruim', 'asa', 'baixo', 'junta', 'fundo', 'enche', 'noTonel'];
const lim = (v, a, b) => v < a ? a : v > b ? b : v, cm = v => lim(Math.round((v || 0) * 100), -32767, 32767), u8 = (v, k = 255) => lim(Math.round((v || 0) * k), 0, 255), PI2 = Math.PI * 2;
export class Escreve { constructor(n = 4096) { this.b = new Uint8Array(n); this.d = new DataView(this.b.buffer); this.p = 0; }
  cabe(n) { if (this.p + n <= this.b.length) return; const b = new Uint8Array((this.p + n) * 2); b.set(this.b); this.b = b; this.d = new DataView(b.buffer); }
  u8(v) { this.d.setUint8(this.p, v & 255); this.p++; } i8(v) { this.d.setInt8(this.p, lim(Math.round(v), -127, 127)); this.p++; } u16(v) { this.d.setUint16(this.p, v & 65535, true); this.p += 2; } i16(v) { this.d.setInt16(this.p, v, true); this.p += 2; } u32(v) { this.d.setUint32(this.p, v >>> 0, true); this.p += 4; } f32(v) { this.d.setFloat32(this.p, +v || 0, true); this.p += 4; }
  bytes() { return this.b.slice(0, this.p); } }
export class Le { constructor(buf, p = 0) { const a = buf instanceof ArrayBuffer ? new Uint8Array(buf) : buf; this.d = new DataView(a.buffer, a.byteOffset, a.byteLength); this.p = p; }
  u8() { return this.d.getUint8(this.p++); } i8() { return this.d.getInt8(this.p++); } u16() { const v = this.d.getUint16(this.p, true); this.p += 2; return v; } i16() { const v = this.d.getInt16(this.p, true); this.p += 2; return v; } u32() { const v = this.d.getUint32(this.p, true); this.p += 4; return v; } f32() { const v = this.d.getFloat32(this.p, true); this.p += 4; return v; }
  get resta() { return this.d.byteLength - this.p; } }

/* ---- navegador para servidor: comandos ---- */
export function comando(seq, ms, i, mirar, zoom) { let b = zoom << 9; BOTOES.forEach((k, n) => { if (i[k]) b |= 1 << n; }); return { seq, ms, mx: lim(Math.round(i.mx * 127), -127, 127), mz: lim(Math.round(i.mz * 127), -127, 127), b, x: cm(mirar.x), y: cm(mirar.y), z: cm(mirar.z) }; }
/* põe o comando na criança: os dois lados passam por aqui, com os números já arredondados */
export function aplica(e, c) { const i = e.inp; i.mx = c.mx / 127; i.mz = c.mz / 127; BOTOES.forEach((k, n) => { i[k] = !!(c.b >> n & 1); }); e.zoom = c.b >> 9 & 3; e.mirar.x = c.x / 100; e.mirar.y = c.y / 100; e.mirar.z = c.z / 100; return c.ms / 1000; }
export function mandaComandos(l) { const w = new Escreve(2 + l.length * 13); w.u8(1); w.u8(l.length); for (const c of l) { w.u16(c.seq); w.u8(c.ms); w.i8(c.mx); w.i8(c.mz); w.u16(c.b); w.i16(c.x); w.i16(c.y); w.i16(c.z); } return w.bytes(); }
export function leComandos(b) { const r = new Le(b, 1), n = Math.min(r.u8(), 40), l = []; for (let k = 0; k < n && r.resta >= 13; k++) l.push({ seq: r.u16(), ms: lim(r.u8(), 1, 50), mx: r.i8(), mz: r.i8(), b: r.u16(), x: r.i16(), y: r.i16(), z: r.i16() }); return l; }

/* ---- servidor para navegador: retrato da partida ---- */
export const arredondaMancha = m => { m.x = cm(m.x) / 100; m.y = u8(Math.max(0, m.y), 50) / 50; m.z = cm(m.z) / 100; m.r = Math.max(1, u8(m.r, 90)) / 90; return m; };
export function escreveComum(w, J, f) { w.u32(f.t); w.u16(Math.round(f.relogio * 100)); const k = J.modo === 'tinta' ? 1e4 : 1; w.u16(J.placar(1) * k); w.u16(J.placar(2) * k); w.u8(J.gente.length);
  for (const e of J.gente) { let m = 0; MARCAS.forEach((q, n) => { if (e[q]) m |= 1 << n; }); m |= (e.zoom & 3) << 10 | (e.inp.tiro ? 1 << 12 : 0) | (e.preso ? 1 << 13 : 0) | (e.esc > 0 ? 1 << 14 : 0); w.u16(m); w.i16(cm(e.x)); w.i16(cm(e.y)); w.i16(cm(e.z)); w.i8(e.vx * 10); w.i8(e.vy * 6); w.i8(e.vz * 10); w.u8(Math.round((e.r % PI2 + PI2) % PI2 / PI2 * 256)); w.i16(cm(e.mirar.x)); w.i16(cm(e.mirar.y)); w.i16(cm(e.mirar.z)); w.u8(Math.ceil(Math.max(0, e.hp) * 2)); w.u8(u8(e.tq)); w.u8(u8(e.morto, 50)); w.u8(u8(e.fb)); w.u8(u8(e.inv, 100)); w.u8(u8(e.golpe, 700)); w.u8(u8(e.carga)); w.u8(u8(Math.min(2.5, e.seg), 100)); w.u8(u8(e.voo)); w.u8(u8(e.molhado)); w.u8(u8(e.nevado)); w.u8(e.zoa > 0 ? Math.max(1, u8(e.zoa % 10.2, 25)) : 0); }
  w.u8(J.bombas.length); for (const b of J.bombas) { w.u16(b.n); w.u8(b.dono.id); w.i16(cm(b.x)); w.i16(cm(b.y)); w.i16(cm(b.z)); w.u8(u8(b.t, 80)); }
  w.u8(J.megas.length); for (const b of J.megas) { w.u16(b.n); w.u8(b.dono.id | (b.livre ? 128 : 0) | (b.t < BOLONA.faz ? 64 : 0)); w.i16(cm(b.x)); w.i16(cm(b.y)); w.i16(cm(b.z)); w.u8(u8(b.r, 100)); w.u8(u8(b.v, 20)); w.i8((b.gx || 0) * 100); w.i8((b.gz || 0) * 100); w.u8(b.dentro.length); for (const o of b.dentro) w.u8(o.id); }
  w.u16(f.manchas.length); w.cabe(f.manchas.length * 8 + f.gotas.length * 20 + 8); for (const m of f.manchas) { w.i16(cm(m.x)); w.i16(cm(m.z)); w.u8(u8(m.y, 50)); w.u8(u8(m.r, 90)); w.u8(m.eq | (m.so ? 4 : 0)); w.u8(m.s); }
  w.u16(f.gotas.length); for (const g of f.gotas) { w.u8(g.dono.id | (g.jato ? 16 : 0) | (g.explode ? 64 : 0) | (g.novo ? 128 : 0)); w.u8(lim(f.t - g.em, 0, 255)); w.i16(cm(g.x)); w.i16(cm(g.y)); w.i16(cm(g.z)); w.i16(lim(Math.round(g.vx * 200), -32767, 32767)); w.i16(lim(Math.round(g.vy * 200), -32767, 32767)); w.i16(lim(Math.round(g.vz * 200), -32767, 32767)); w.u8(u8(g.reto, 200)); w.u8(u8(g.tam, 400)); w.u8(u8(g.g, 8)); w.u16(g.n || 0); } }
export function leComum(r, modo) { const f = { t: r.u32(), relogio: r.u16() / 100, p: [0, r.u16(), r.u16()], e: [], bombas: [], megas: [], manchas: [], gotas: [] }; if (modo === 'tinta') { f.p[1] /= 1e4; f.p[2] /= 1e4; }
  for (let n = r.u8(); n--;) { const m = r.u16(), e = { x: r.i16() / 100, y: r.i16() / 100, z: r.i16() / 100, vx: r.i8() / 10, vy: r.i8() / 6, vz: r.i8() / 10, r: r.u8() / 256 * PI2, mira: [r.i16() / 100, r.i16() / 100, r.i16() / 100], hp: r.u8() / 2, tq: r.u8() / 255, morto: r.u8() / 50, fb: r.u8() / 255, inv: r.u8() / 100, golpe: r.u8() / 700, carga: r.u8() / 255, seg: r.u8() / 100, voo: r.u8() / 255, molhado: r.u8() / 255, nevado: r.u8() / 255, zoa: r.u8() / 25 }; e.m = {}; MARCAS.forEach((q, k) => { e.m[q] = !!(m >> k & 1); }); e.m.zoom = m >> 10 & 3; e.m.esc = m >> 14 & 1; e.tiro = !!(m >> 12 & 1); f.e.push(e); }
  for (let n = r.u8(); n--;) f.bombas.push({ n: r.u16(), dono: r.u8(), x: r.i16() / 100, y: r.i16() / 100, z: r.i16() / 100, t: r.u8() / 80 });
  for (let n = r.u8(); n--;) { const b = { n: r.u16(), dono: r.u8(), x: r.i16() / 100, y: r.i16() / 100, z: r.i16() / 100, r: r.u8() / 100, v: r.u8() / 20, gx: r.i8() / 100, gz: r.i8() / 100, dentro: [] }; b.livre = !!(b.dono & 128); b.faz = !!(b.dono & 64); b.dono &= 15; for (let k = r.u8(); k--;) b.dentro.push(r.u8()); f.megas.push(b); }
  for (let n = r.u16(); n--;) { const x = r.i16() / 100, z = r.i16() / 100, y = r.u8() / 50, rr = r.u8() / 90, q = r.u8(); f.manchas.push({ x, y, z, r: rr, eq: q & 3, so: !!(q & 4), s: r.u8() }); }
  for (let n = r.u16(); n--;) { const q = r.u8(), idade = r.u8(); f.gotas.push({ dono: q & 15, jato: !!(q & 16), explode: !!(q & 64), novo: !!(q & 128), em: f.t - idade, x: r.i16() / 100, y: r.i16() / 100, z: r.i16() / 100, vx: r.i16() / 200, vy: r.i16() / 200, vz: r.i16() / 200, reto: r.u8() / 200, tam: r.u8() / 400, g: r.u8() / 8, n: r.u16() }); } return f; }
/* cabeçalho de cada pessoa: último comando que o servidor já usou e o estado exato dela */
export function escreveMeu(w, ack, e) { w.u8(1); w.u16(ack); w.u8(e ? 1 : 0); if (e) for (const k of CAMPOS) w.f32(e[k]); }
export function leMeu(r) { const f = { ack: r.u16(), eu: null }; if (r.u8()) { f.eu = {}; for (const k of CAMPOS) { const v = r.f32(); f.eu[k] = SIM.has(k) ? !!v : v; } } return f; }

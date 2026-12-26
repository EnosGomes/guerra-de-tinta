/* Lê os mapas de js/mapas e grava só as medidas que o servidor precisa em servidor/mapas.json.
   Roda sozinho no Render a cada publicação. No computador: npm run mapas */
import { register } from 'node:module';
import { writeFileSync } from 'node:fs';
const tres = new URL('../lib/three.module.min.js', import.meta.url).href;
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(n, c, d) { return n === 'three' ? { url: ${JSON.stringify(tres)}, shortCircuit: true } : d(n, c); }`));
/* desenho de mentira: aqui ninguém vê nada, só interessam as medidas */
const nada = () => new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => 0 : k === 'data' ? new Uint8ClampedArray(4) : nada(), apply: () => nada(), set: () => true });
globalThis.document = { createElement: () => ({ width: 1, height: 1, style: {}, getContext: () => nada() }), createElementNS: () => ({ style: {} }) };
const { Arena } = await import('../js/arena.js'), { MAPAS } = await import('../js/mapas/lista.js');
class So extends Arena { chao() {} fundo() {} folhas() {} mato() {} sorteiaPortas() {} borda() {} }
const cena = { add() {} }, n = v => Math.round(v * 1e5) / 1e5, monta = (m, neve) => { const a = new So(m, cena, null, false, null, neve); return { W: a.W, D: a.D, bases: m.bases, casas: a.casas.map(c => ({ x: n(c.x), z: n(c.z), co: n(c.co), si: n(c.si), hw: n(c.hw), hd: n(c.hd) })), pulos: a.pulos, toneis: a.toneis, blocos: a.blocos.map(b => [b.x, b.z, b.hw, b.hd, b.co, b.si, b.h, b.y0, b.topo === Infinity ? -1 : b.topo, b.agua, b.R].map(n).concat(+b.anda, +b.ve)), portas: a.portas.map(p => ({ x: n(p.x), z: n(p.z), janela: p.janela, b: a.blocos.indexOf(p.b) })) }; };
const r = MAPAS.map(m => ({ id: m.id, nome: m.nome, sol: monta(m, false), neve: monta(m, true) }));
writeFileSync(new URL('./mapas.json', import.meta.url), JSON.stringify(r)); console.log('mapas:', r.map(m => `${m.nome} (${m.sol.blocos.length} blocos, ${m.sol.portas.length} portas)`).join(', '));

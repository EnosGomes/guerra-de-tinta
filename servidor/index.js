/* SERVIDOR: entrega a página do jogo e cuida do online no mesmo endereço. Rode com: npm start */
import { createServer } from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { WebSocketServer } from 'ws';
import { conecta, salas, pessoas } from './salas.js';
import { aquece } from './partida.js';
const RAIZ = fileURLToPath(new URL('..', import.meta.url)), PORTA = process.env.PORT || 3000, PASTAS = ['css', 'js', 'lib', 'fontes'];
const TIPO = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8' }, guardado = new Map();
const http = createServer((q, r) => {
  const u = (() => { try { return decodeURIComponent(q.url.split('?')[0]); } catch { return '/'; } })();
  if (u === '/saude') { r.writeHead(200, { 'content-type': 'application/json', 'access-control-allow-origin': '*', 'cache-control': 'no-store' }); return r.end(JSON.stringify({ online: true, salas: salas.size, pessoas: pessoas.size })); }
  if (q.method !== 'GET' && q.method !== 'HEAD') { r.writeHead(405); return r.end(); }
  const c = normalize(u === '/' ? 'index.html' : u.slice(1)); if (c !== 'index.html' && c !== 'controle.html' && !PASTAS.includes(c.split(sep)[0]) || c.includes('..') || c.includes('\0')) { r.writeHead(404); return r.end('Não encontrado'); }
  const f = join(RAIZ, c); let s; try { s = statSync(f); if (!s.isFile()) throw 0; } catch { r.writeHead(404); return r.end('Não encontrado'); }
  const e = extname(f), tag = `"${s.size.toString(36)}-${s.mtimeMs.toString(36)}"`, h = { 'content-type': TIPO[e] || 'application/octet-stream', etag: tag, 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff' };
  if (q.headers['if-none-match'] === tag) { r.writeHead(304, h); return r.end(); }
  if (/\.(html|js|css|json|svg|txt)$/.test(f) && /gzip/.test(q.headers['accept-encoding'] || '')) { let g = guardado.get(f); if (g?.tag !== tag) guardado.set(f, g = { tag, b: gzipSync(readFileSync(f)) }); r.writeHead(200, { ...h, 'content-encoding': 'gzip', vary: 'accept-encoding', 'content-length': g.b.length }); return r.end(q.method === 'HEAD' ? undefined : g.b); }
  r.writeHead(200, { ...h, 'content-length': s.size }); q.method === 'HEAD' ? r.end() : createReadStream(f).pipe(r);
});
new WebSocketServer({ server: http, path: '/online', maxPayload: 8192, perMessageDeflate: false }).on('connection', conecta);
aquece(); http.listen(PORTA, () => console.log(`Guerra de Tinta em http://localhost:${PORTA}`));
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => process.exit(0));

/* COFRE: moedas e compras. Guarda o total ganho e a lista do que foi comprado; o saldo é a diferença.
   Fica no navegador e, quando a página roda no Claude, também na conta de quem joga. */
import { ARMAS } from './turma.js';
import { TURMA } from './boneco.js';
import { ROUPAS } from './roupas.js';
const LUGAR = 'guerra-de-tinta-cofre', PRESENTE = 200;
export const preco = id => { const [t, k] = id.split(':'); return (t === 'a' ? ARMAS[k] : t === 'r' ? ROUPAS[k] : TURMA.flat().find(d => d.nome === k))?.preco || 0; };
export const cofre = { ganho: PRESENTE, tem: [], roupa: {}, quando: 0, mudou: () => {} };
const limpo = c => ({ ganho: Number.isFinite(c?.ganho) ? Math.max(PRESENTE, Math.floor(c.ganho)) : PRESENTE, tem: Array.isArray(c?.tem) ? [...new Set(c.tem.filter(i => typeof i === 'string' && preco(i) > 0))] : [], roupa: c?.roupa && typeof c.roupa === 'object' ? c.roupa : {}, quando: Number(c?.quando) || 0 });
/* junta duas cópias sem perder nada: o maior ganho e todas as compras; a roupa vestida é a mais recente */
function junta(o) { const a = limpo(o), novo = a.quando > cofre.quando; cofre.ganho = Math.max(cofre.ganho, a.ganho); cofre.tem = [...new Set([...cofre.tem, ...a.tem])]; if (novo) { cofre.roupa = a.roupa; cofre.quando = a.quando; } }
try { junta(JSON.parse(localStorage.getItem(LUGAR) || '{}')); } catch {}
export const saldo = () => Math.max(0, cofre.ganho - cofre.tem.reduce((s, i) => s + preco(i), 0)), tem = id => !preco(id) || cofre.tem.includes(id);
let doc = null, timer = 0; const copia = () => ({ ganho: cofre.ganho, tem: [...cofre.tem], roupa: JSON.parse(JSON.stringify(cofre.roupa)), quando: cofre.quando }), sobe = () => { clearTimeout(timer); timer = setTimeout(() => doc?.set(copia()).catch(() => {}), 700); };
export function guardaCofre() { cofre.quando = Date.now(); try { localStorage.setItem(LUGAR, JSON.stringify(copia())); } catch {} if (doc) sobe(); }
export const ganha = n => { cofre.ganho += Math.max(0, Math.round(n)); guardaCofre(); };
export const compra = id => { if (tem(id) || saldo() < preco(id)) return false; cofre.tem.push(id); guardaCofre(); return true; };
export const roupaDe = nome => { const r = {}, v = cofre.roupa[nome] || {}; for (const s in v) if (ROUPAS[v[s]]?.slot === s && tem('r:' + v[s])) r[s] = v[s]; return r; };
export function vesteEm(nome, id) { const r = cofre.roupa[nome] ||= {}, s = ROUPAS[id].slot; r[s] = r[s] === id ? '' : id; guardaCofre(); }
(async () => { try { const c = window.claude; if (!c?.use) return; const [db, user] = await Promise.all([c.use('db'), c.use('user')]), id = await user?.id?.(); if (!db || !id) return; const d = db.doc(`data/users/${id}/cofre`), s = await d.get(); if (s.metadata?.fromCache && !s.exists) return; const antes = JSON.stringify(copia()); if (s.exists) junta(s.data()); doc = d; try { localStorage.setItem(LUGAR, JSON.stringify(copia())); } catch {} if (!s.exists || JSON.stringify(copia()) !== JSON.stringify(limpo(s.data()))) sobe(); if (JSON.stringify(copia()) !== antes) cofre.mudou(); } catch (e) { console.warn('cofre só neste navegador', e?.message); } })();

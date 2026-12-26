/* SALAS: o mesmo jeito para qualquer jogo. Criar ou entrar, pública ou com senha, todos prontos, anfitrião começa.
   Se o anfitrião sai, a segunda pessoa que entrou assume. Se todo mundo cai, a sala fecha sozinha em 30 segundos.
   O que é deste jogo (regras, personagens, partida) fica em partida.js. */
import { randomBytes, timingSafeEqual, createHash } from 'node:crypto';
import { Partida, MAPAS, armaVale, criancaVale, accVale } from './partida.js';
import { VERSAO, TIQUE, MAX, leComandos } from '../js/online/rede.js';
const LIMITE = { salas: +process.env.MAX_SALAS || 12, vazia: 30e3, sumiu: 12e3, parada: 20 * 60e3, carrega: 40e3 }, agora = () => Date.now();
export const salas = new Map(), pessoas = new Set(); let proximo = 1;
const resumo = s => createHash('sha256').update(s).digest(), igual = (a, b) => timingSafeEqual(resumo(a), resumo(b));
const texto = (v, n) => String(v ?? '').normalize('NFC').replace(/[\p{C}<>&"'`\\]/gu, '').replace(/\s+/g, ' ').trim().slice(0, n), um = (v, l, p) => l.includes(v) ? v : p;
const regrasDe = (r = {}) => ({ modo: um(r.modo, ['tinta', 'agua', 'neve'], 'tinta'), mapa: Number.isInteger(r.mapa) && MAPAS[r.mapa] ? r.mapa : 0, tempo: um(r.tempo, [2, 3, 5], 3), nivel: um(r.nivel, ['facil', 'medio', 'dificil'], 'medio'), vida: um(r.vida, ['sozinha', 'mapa'], 'sozinha'), bots: r.bots !== false, cor: Number.isInteger(r.cor) && r.cor >= 0 && r.cor < 12 ? r.cor : 0, times: Array.isArray(r.times) && r.times.length === 2 && r.times[0] !== r.times[1] ? r.times.map(t => texto(t, 14) || 'Equipe') : ['Titonios', 'Xabruscos'] });
const manda = (p, o) => { if (p.ws?.readyState === 1) p.ws.send(typeof o === 'string' ? o : JSON.stringify(o)); }, erro = (p, t, c) => manda(p, { k: 'erro', t, c });

class Sala {
  constructor(o) { this.id = proximo++; this.nome = o.nome; this.senha = o.senha; this.regras = o.regras; this.gente = []; this.jogo = null; this.fase = 'sala'; this.vaziaEm = 0; this.mexeu = agora(); this.sobra = 0; salas.set(this.id, this); }
  get anfitriao() { return this.gente.find(p => p.on) || this.gente[0]; }
  get on() { return this.gente.filter(p => p.on); }
  cartao() { const l = this.on; return { id: this.id, nome: this.nome, senha: !!this.senha, modo: this.regras.modo, mapa: MAPAS[this.regras.mapa].nome, tempo: this.regras.tempo, n: this.gente.length, max: MAX, jogando: this.fase !== 'sala' }; }
  todos(o) { const t = JSON.stringify(o); for (const p of this.gente) if (p.on) manda(p, t); }
  estado() { const a = this.anfitriao; return { k: 'sala', id: this.id, nome: this.nome, senha: !!this.senha, regras: this.regras, fase: this.fase, falta: this.jogo ? Math.ceil(this.jogo.relogio) : 0, chefe: a?.id, podeComecar: this.podeComecar(), gente: this.gente.map(p => ({ id: p.id, nome: p.nome, pronto: p.pronto, on: p.on, eq: p.eq, d: p.d, arma: p.arma, acc: p.acc, roupa: p.roupa, ping: p.ping, jogando: !!p.noJogo })) }; }
  avisa() { const t = this.estado(); for (const p of this.gente) if (p.on) manda(p, { ...t, voce: p.id }); }
  podeComecar() { const a = this.anfitriao; return this.fase === 'sala' && !!a?.on && this.gente.every(p => p === a || p.pronto && p.on); }
  entra(p) { const n = q => this.gente.filter(o => o.eq === q).length; p.sala = this; p.eq = n(1) <= n(2) ? 1 : 2; p.pronto = false; p.noJogo = false; this.gente.push(p); this.mexeu = agora(); this.vaziaEm = 0; p.chave = randomBytes(12).toString('hex'); manda(p, { k: 'chave', sala: this.id, chave: p.chave }); this.confere(p); this.avisa(); }
  /* a arma precisa existir no modo da sala */
  confere(p) { const e = p.escolha || {}, neve = this.regras.modo === 'neve', a = neve ? e.armaN : e.arma; p.arma = armaVale(this.regras.modo, a) ? a : neve ? 'mao' : 'esguicho'; p.acc = accVale(e.acc) ? e.acc : 'gelinho'; p.d = criancaVale(e.d) ? e.d : 0; p.roupa = e.roupa || {}; }
  sai(p, por) { const i = this.gente.indexOf(p); if (i < 0) return; const era = this.anfitriao; if (p.noJogo) this.jogo?.larga(p); this.gente.splice(i, 1); p.sala = null; p.noJogo = false; p.jogo = null; manda(p, { k: 'saiu', t: por || '' }); if (!this.gente.length) return this.fecha(); this.trocouChefe(era); this.avisa(); this.recado(`${p.nome} saiu`); this.talvezComece(); }
  caiu(p) { const era = this.anfitriao; p.on = false; p.ws = null; p.pronto = false; p.caiuEm = agora(); if (p.noJogo) this.jogo?.desliga(p); this.trocouChefe(era); if (!this.on.length) this.vaziaEm = agora(); else { this.recado(`A conexão de ${p.nome} caiu`); this.avisa(); this.talvezComece(); } }
  volta(p, ws) { p.ws = ws; p.on = true; p.pt = 0; this.vaziaEm = 0; manda(p, { k: 'chave', sala: this.id, chave: p.chave }); this.avisa(); if (p.noJogo && this.jogo) this.convida(p, true); this.recado(`${p.nome} voltou`); }
  trocouChefe(era) { const a = this.anfitriao; if (a && a !== era) { a.pronto = false; this.recado(`${a.nome} agora é o anfitrião`); } }
  recado(t) { this.todos({ k: 'recado', t }); }
  comeca() { if (!this.podeComecar()) return; for (const p of this.gente) { this.confere(p); p.noJogo = true; p.carregou = false; } this.mexeu = agora(); this.jogo = new Partida(this.gente, this.regras); this.fase = 'jogo'; this.carregaEm = agora(); for (const p of this.gente) this.convida(p); this.avisa(); }
  convida(p, noMeio) { p.carregou = false; p.noMeio = !!noMeio; manda(p, { k: 'partida', n: this.jogo.id ||= randomBytes(4).toString('hex'), regras: this.regras, ...this.jogo.convite(p.id), fase: this.jogo.fase }); }
  async carregou(p) { if (!this.jogo || p.carregou || !p.noJogo) return; if (this.jogo.fase === 'fim') return; if (!p.noMeio) { p.carregou = true; this.jogo.liga(p); return this.talvezComece(); }
    /* quem volta recebe a tinta inteira e, depois, o que mudou enquanto ela viajava */
    if (p.espera) return; const jogo = this.jogo, ws = p.ws; p.espera = []; const d = await jogo.dump(); const l = p.espera; p.espera = null; if (p.ws !== ws || this.jogo !== jogo || !p.on) return; ws.send(d); manda(p, { k: 'jogo', fase: jogo.fase, portas: jogo.J.a.portas.map(q => +q.aberta) }); for (const x of l) ws.send(x); p.carregou = true; jogo.liga(p); }
  talvezComece() { const j = this.jogo; if (!j || j.fase !== 'carrega' || !this.on.length) return; if (this.gente.every(p => !p.noJogo || p.carregou || !p.on) || agora() - this.carregaEm > LIMITE.carrega) { j.fase = 'conta'; j.tFase = 0; this.todos({ k: 'jogo', fase: 'conta' }); } }
  acaba() { const j = this.jogo, t = { k: 'fim', p: [0, j.J.placar(1), j.J.placar(2)], stats: j.stats() }; for (const p of this.gente) { if (p.noJogo) manda(p, t); p.noJogo = false; p.jogo = null; p.pronto = false; p.espera = null; } this.jogo = null; this.fase = 'sala'; this.mexeu = agora(); this.avisa(); }
  tique(dt) { const t = agora();
    if (!this.on.length) { if (t - this.vaziaEm > LIMITE.vazia) this.fecha(); return; } /* sem ninguém: jogo parado, não gasta nada */
    if (this.fase === 'sala') { for (const p of [...this.gente]) if (!p.on && t - p.caiuEm > LIMITE.sumiu) this.sai(p); if (t - this.mexeu > LIMITE.parada) { for (const p of [...this.gente]) this.sai(p, 'A sala ficou 20 minutos parada e fechou.'); } return; }
    const j = this.jogo; if (j.fase === 'carrega') return this.talvezComece(); const antes = j.fase; for (const p of this.gente) if (p.jogo) p.jogo.atraso = Math.min(.36, ((p.ping || 60) + 110) / 1000); j.passo(dt); if (j.fase !== antes && j.fase === 'joga') this.todos({ k: 'jogo', fase: 'joga' });
    const r = j.retrato(), ev = r.eventos.length ? JSON.stringify({ k: 'e', e: r.eventos }) : ''; for (const p of this.gente) { if (!p.noJogo || !p.on || p.ws?.readyState !== 1) continue; const b = r.de(p); if (p.espera) { p.espera.push(b); if (ev) p.espera.push(ev); } else if (p.carregou && p.ws.bufferedAmount < 6e5) { p.ws.send(b); if (ev) p.ws.send(ev); } else if (p.carregou) { p.ws.close(4001, 'lento'); } }
    if ((this.tS = (this.tS || 0) + dt) > 1) { this.tS = 0; this.todos({ k: 'stats', s: j.stats() }); } if (j.fase === 'fim') this.acaba(); }
  fecha() { salas.delete(this.id); for (const p of this.gente) { p.sala = null; manda(p, { k: 'saiu', t: 'A sala fechou.' }); } this.gente = []; this.jogo = null; }
}

const lista = () => ({ k: 'salas', l: [...salas.values()].filter(s => s.on.length).map(s => s.cartao()) });
const PEDE = {
  oi(p, m) { if (m.v !== VERSAO) return erro(p, 'O jogo foi atualizado. Recarregue a página.', 'versao'); p.nome = texto(m.nome, 14) || 'Jogador'; },
  salas(p) { p.vendo = true; manda(p, lista()); }, naoVe(p) { p.vendo = false; },
  cria(p, m) { if (p.sala) return; if (salas.size >= LIMITE.salas) return erro(p, 'O servidor está cheio agora. Entre em uma sala ou tente daqui a pouco.'); const senha = m.privada ? texto(m.senha, 20) : ''; if (m.privada && senha.length < 3) return erro(p, 'A senha precisa ter pelo menos 3 letras ou números.', 'senha'); p.nome = texto(m.eu, 14) || p.nome; p.escolha = escolha(m.escolha); p.vendo = false; new Sala({ nome: texto(m.nome, 22) || 'Sala de ' + p.nome, senha, regras: regrasDe(m.regras) }).entra(p); },
  entra(p, m) { if (p.sala) return; const s = salas.get(m.id); if (!s) return erro(p, 'Essa sala não existe mais.', 'sumiu'); if (s.senha) { const t = agora(); p.erros = (p.erros || []).filter(x => t - x < 60e3); if (p.erros.length >= 6) return erro(p, 'Muitas senhas erradas. Espere um minuto.', 'senha'); if (!igual(texto(m.senha, 20), s.senha)) { p.erros.push(t); return erro(p, 'Senha errada.', 'senha'); } } if (s.gente.length >= MAX) return erro(p, 'A sala está cheia.'); p.nome = texto(m.eu, 14) || p.nome; while (s.gente.some(o => o.nome === p.nome)) p.nome = p.nome.slice(0, 11) + ' ' + (2 + Math.random() * 97 | 0); p.escolha = escolha(m.escolha); p.vendo = false; s.recado(`${p.nome} entrou`); s.entra(p); },
  sai(p) { p.sala?.sai(p); },
  pronto(p, m) { const s = p.sala; if (!s || s.fase !== 'sala') return; p.pronto = !!m.v; s.mexeu = agora(); s.avisa(); },
  escolha(p, m) { const s = p.sala; if (!s) return; p.escolha = escolha(m.v); if (!p.noJogo) s.confere(p); s.mexeu = agora(); s.avisa(); },
  time(p) { const s = p.sala; if (!s || p.noJogo) return; const q = 3 - p.eq; if (s.gente.filter(o => o.eq === q).length >= MAX / 2) return erro(p, 'Essa equipe já tem 4 pessoas.'); p.eq = q; s.mexeu = agora(); s.avisa(); },
  regras(p, m) { const s = p.sala; if (!s || s.anfitriao !== p || s.fase !== 'sala') return; s.regras = regrasDe({ ...s.regras, ...m.v }); for (const o of s.gente) { s.confere(o); o.pronto = false; } s.mexeu = agora(); s.recado('O anfitrião mudou as regras'); s.avisa(); },
  tira(p, m) { const s = p.sala; if (!s || s.anfitriao !== p) return; const o = s.gente.find(x => x.id === m.id); if (o && o !== p) s.sai(o, 'O anfitrião tirou você da sala.'); },
  comeca(p) { const s = p.sala; if (s && s.anfitriao === p) s.comeca(); },
  carregou(p) { p.sala?.carregou(p); }
};
/* personagem, armas e roupas que a pessoa escolheu; só formatos conhecidos passam */
function escolha(e = {}) { const r = {}; if (e?.roupa && typeof e.roupa === 'object') for (const k of ['cabeca', 'rosto', 'corpo', 'maos', 'pes']) if (/^[a-zA-Z]{2,20}$/.test(e.roupa[k] || '')) r[k] = e.roupa[k]; return { d: e?.d, arma: String(e?.arma || ''), armaN: String(e?.armaN || ''), acc: String(e?.acc || ''), roupa: r }; }

export function conecta(ws) {
  let p = { id: proximo++, ws, on: true, nome: 'Jogador', ping: 0, sala: null }; pessoas.add(p); let conta = 0, zera = agora(); p.volta = 0;
  ws.on('message', (dado, bin) => { const t = agora(); if (t - zera > 1000) { zera = t; conta = 0; } if (++conta > 150) return ws.close(4002, 'muitas mensagens');
    if (bin) { if (dado[0] === 1 && p.jogo) p.jogo.fila.push(...leComandos(dado)); return; } let m; try { m = JSON.parse(dado); } catch { return; } if (!m || typeof m.k !== 'string') return;
    if (m.k === 'q') { if (m.n === p.pn && p.pt) { const v = t - p.pt; p.pt = 0; p.ping = Math.round(p.ping ? p.ping * .6 + v * .4 : v); } return; }
    if (m.k === 'volta') { const s = salas.get(m.sala), o = s?.gente.find(x => x.chave === m.chave && typeof m.chave === 'string'); if (!o) return manda(p, { k: 'naoVoltou' }); if (o.ws && o.ws !== ws) { const velho = o.ws; o.ws = null; velho.close(4003, 'outra janela'); if (o.noJogo) s.jogo?.desliga(o); } pessoas.delete(p); pessoas.add(o); p = o; o.espera = null; s.volta(o, ws); return; }
    if (Object.hasOwn(PEDE, m.k)) try { PEDE[m.k](p, m); } catch (e) { console.error('pedido', m.k, e); } });
  ws.on('close', () => { if (p.ws !== ws) return; pessoas.delete(p); if (p.sala) p.sala.caiu(p); }); ws.on('error', () => {});
}
/* ---- relógio único: 20 vezes por segundo quando há partida, parado quando não há ninguém ---- */
let ult = performance.now(), sobra = 0, tPing = 0, tLista = 0, ch = '', nPing = 0;
const relogio = () => { const n = performance.now(); setTimeout(relogio, [...salas.values()].some(s => s.jogo && s.on.length) ? 10 : 200); sobra = Math.min(sobra + n - ult, 400); ult = n; if (!salas.size && !pessoas.size) { sobra = 0; return; }
  while (sobra >= TIQUE) { sobra -= TIQUE; for (const s of [...salas.values()]) try { s.tique(TIQUE / 1000); } catch (e) { console.error('sala', s.id, e); s.fecha(); } }
  if (n - tPing > 2000) { tPing = n; nPing++; for (const s of salas.values()) s.todos({ k: 'pings', p: Object.fromEntries(s.gente.map(p => [p.id, p.on ? p.ping : -1])) }); for (const p of pessoas) { if (p.pt && agora() - p.pt > 20e3) { p.ws?.terminate(); continue; } if (!p.sala) manda(p, { k: 'ping', v: p.ping }); if (!p.pt) { p.pn = nPing; p.pt = agora(); manda(p, { k: 'p', n: nPing }); } } }
  if (n - tLista > 700) { tLista = n; const t = JSON.stringify(lista()); for (const p of pessoas) if (p.vendo && p.viu !== t) { p.viu = t; manda(p, t); } } }; relogio();

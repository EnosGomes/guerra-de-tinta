/* CONEXÃO: fala com o servidor, tenta de novo quando cai e volta para o mesmo lugar na sala. Serve para qualquer jogo. */
import { SERVIDOR } from './servidor.js';
import { VERSAO } from './rede.js';
const espera = ms => new Promise(r => setTimeout(r, ms)), CHAVE = 'guerra-de-tinta-sala', base = (SERVIDOR || location.origin).replace(/\/$/, '');
export class Conexao {
  constructor(ouve) { this.ouve = ouve; this.ws = null; this.quer = false; this.ping = 0; try { this.vaga = JSON.parse(sessionStorage.getItem(CHAVE) || 'null'); } catch { this.vaga = null; } }
  get ligada() { return this.ws?.readyState === 1; }
  guarda(v) { this.vaga = v; try { v ? sessionStorage.setItem(CHAVE, JSON.stringify(v)) : sessionStorage.removeItem(CHAVE); } catch {} }
  /* o servidor existe? No plano grátis do Render ele pode levar um minuto para acordar */
  async procura(diz) { const t = performance.now(); for (let n = 0; ; n++) { try { const c = new AbortController(), k = setTimeout(() => c.abort(), 9000), r = await fetch(base + '/saude', { cache: 'no-store', signal: c.signal }); clearTimeout(k); if (r.ok) { const j = await r.json().catch(() => null); if (j?.online) return true; } if (!SERVIDOR) return false; } catch (e) { if (!SERVIDOR && e.name !== 'AbortError') return false; } if (!this.quer || performance.now() - t > 100e3) return false; diz?.('Acordando o servidor. Pode levar até um minuto.'); await espera(2500); } }
  async liga(nome, diz) { this.quer = true; this.nome = nome; if (this.ligada) return true; diz?.('Procurando o servidor...'); if (!await this.procura(diz) || !this.quer) return false; return this.abre(); }
  abre() { return new Promise(ok => { let w; try { w = new WebSocket(base.replace(/^http/, 'ws') + '/online'); } catch { return ok(false); } w.binaryType = 'arraybuffer'; const limite = setTimeout(() => w.close(), 12000);
    w.onopen = () => { clearTimeout(limite); this.ws = w; this.manda({ k: 'oi', v: VERSAO, nome: this.nome }); if (this.vaga) this.manda({ k: 'volta', ...this.vaga }); ok(true); };
    w.onmessage = m => { if (typeof m.data !== 'string') return this.ouve.bytes(m.data); let o; try { o = JSON.parse(m.data); } catch { return; } if (o.k === 'p') return this.manda({ k: 'q', n: o.n }); if (o.k === 'ping') this.ping = o.v; if (o.k === 'chave') this.guarda({ sala: o.sala, chave: o.chave }); if (o.k === 'saiu' || o.k === 'naoVoltou') this.guarda(null); this.ouve.texto(o); };
    w.onclose = e => { clearTimeout(limite); const era = this.ws === w; if (era) this.ws = null; ok(false); if (era && this.quer) e.code === 4003 ? (this.quer = false, this.guarda(null), this.ouve.caiu(false, 'O jogo foi aberto em outra janela.')) : this.refaz(); }; w.onerror = () => {}; }); }
  /* caiu: tenta por 30 segundos, que é o tempo que o servidor guarda a sala vazia */
  async refaz() { if (this.refazendo) return; this.refazendo = true; const t = performance.now(); this.ouve.caiu(true); while (this.quer && performance.now() - t < 30e3) { if (await this.abre()) { this.refazendo = false; return this.ouve.voltou(); } await espera(1200); } this.refazendo = false; if (this.quer) { this.guarda(null); this.quer = false; this.ouve.caiu(false, 'Não deu para voltar. Veja sua internet e entre de novo.'); } }
  manda(o) { if (this.ligada) this.ws.send(o instanceof Uint8Array ? o : JSON.stringify(o)); }
  desliga() { this.quer = false; this.guarda(null); const w = this.ws; this.ws = null; w?.close(); }
}
/* símbolo do sinal: 3 traços verdes = ótimo, 2 amarelos = médio, 1 vermelho = ruim */
export const nivelPing = v => !(v >= 0) || v === 0 ? 0 : v <= 100 ? 3 : v <= 200 ? 2 : 1, NOME_PING = ['sem sinal', 'ruim', 'médio', 'ótimo'];
export const sinal = (v, texto = true) => { const n = nivelPing(v), t = n ? `${Math.round(v)} ms` : '...'; return `<span class="sinal s${n}" title="Ping ${t}, sinal ${NOME_PING[n]}"><svg viewBox="0 0 24 18" role="img" aria-label="Sinal ${NOME_PING[n]}">${['M8.300 14.800a5.200 5.200 0 0 1 7.400 0', 'M4.800 10.600a10.200 10.200 0 0 1 14.400 0', 'M1.600 6.200a14.800 14.800 0 0 1 20.800 0'].map((d, i) => `<path d="${d}"${i < n ? ' class="on"' : ''}/>`).join('')}</svg>${texto ? `<b>${t}</b>` : ''}</span>`; };

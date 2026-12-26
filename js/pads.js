/* PADS: acha os controles de videogame, traduz os diferentes para o mesmo desenho e deixa a pessoa ensinar os botões.
   Depois de traduzido, todo controle fica igual ao padrão: 0 A, 1 B, 2 X, 3 Y, 4 LB, 5 RB, 6 LT, 7 RT, 8 Select, 9 Start, 10 L3, 11 R3, 12 a 15 direcional. */
const LUGAR = 'guerra-de-tinta-controles'; let ensinados = {}; try { ensinados = JSON.parse(localStorage.getItem(LUGAR) || '{}') || {}; } catch {}
/* cada peça do perfil: número = botão; [eixo, sinal] = alavanca ou gatilho */
const SONY = { b: { 0: 1, 1: 2, 2: 0, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8, 9: 9, 10: 10, 11: 11 }, a: [0, 1, 2, 5], cruz: 9 }, COMUM = { b: { 0: 2, 1: 1, 2: 3, 3: 0, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8, 9: 9, 10: 10, 11: 11 }, a: [0, 1, 2, 5], cruz: 9 };
const perfil = p => ensinados[p.id] || (p.mapping === 'standard' || p.buttons.length >= 16 ? null : /054c|sony|dualshock|dualsense|playstation/i.test(p.id) ? SONY : COMUM);
const val = b => typeof b === 'number' ? b : b ? Math.max(b.value || 0, b.pressed ? 1 : 0) : 0, le = (p, r) => r === undefined ? 0 : Array.isArray(r) ? Math.max(0, (p.axes[r[0]] || 0) * r[1]) : val(p.buttons[r]);
function traduz(p) { const f = perfil(p), botoes = [], cruz = i => { const v = f?.cruz !== undefined ? p.axes[f.cruz] : undefined; if (v === undefined || Math.abs(v) > 1.05 || p.axes.length <= 9) return 0; const k = Math.round((v + 1) * 3.5); return +({ 12: [7, 0, 1], 15: [1, 2, 3], 13: [3, 4, 5], 14: [5, 6, 7] }[i].includes(k)); };
  for (let i = 0; i < 17; i++) { const v = !f ? val(p.buttons[i]) : i > 11 && i < 16 && f.b[i] === undefined ? Math.max(cruz(i), 0) : i === 8 && f.b[8] === undefined ? val(p.buttons[8]) : le(p, f.b[i]); botoes.push({ value: v, pressed: v > .5 }); }
  const eixo = r => Array.isArray(r) ? (p.axes[r[0]] || 0) * r[1] : p.axes[r] ?? 0; let a = f ? f.a.map(eixo) : [0, 1, 2, 3].map(i => p.axes[i] || 0); if (f && !ensinados[p.id] && p.axes.length <= 4) a = [0, 1, 2, 3].map(i => p.axes[i] || 0);
  return { index: p.index, id: p.id, connected: true, axes: a, buttons: botoes, cru: p, ensinado: !!ensinados[p.id] }; }
let falhou = '';
const crus = () => { try { if (!navigator.getGamepads) { falhou = 'sem'; return []; } const l = [...navigator.getGamepads()].filter(p => p && p.connected !== false && p.buttons.length > 1); falhou = ''; return l; } catch { falhou = 'bloqueado'; return []; } };
/* celulares virando controle: entram aqui com o índice de 101 a 104, já no desenho padrão */
export const virtuais = new Map();
export const pads = () => [...crus().map(traduz), ...virtuais.values()];
/* a marca sai do nome que o navegador dá; o desenho dos botões na tela segue ela */
export const marca = p => p?.virtual ? 'celular' : /xbox|045e|xinput/i.test(p?.id) ? 'xbox' /* primeiro: o da Xbox também se chama "Wireless Controller" */ : /054c|sony|playstation|dualshock|dualsense|wireless controller/i.test(p?.id) ? 'ps' : /057e|nintendo|switch|joy-?con|pro controller/i.test(p?.id) ? 'nintendo' : 'generico';
const MARCAS = { ps: 'PlayStation', nintendo: 'Nintendo', xbox: 'Xbox' }, FACE = { xbox: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'L3', 'R3'], ps: ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'Share', 'Options', 'L3', 'R3'], nintendo: ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', '−', '+', 'L3', 'R3'], generico: ['A ✕', 'B ○', 'X □', 'Y △', 'L1', 'R1', 'L2', 'R2', 'Select', 'Start', 'L3', 'R3'] }, CRUZ = ['↑', '↓', '←', '→'];
/* quem ensinou os botões vê o número do botão dele */
export function nomeBotao(p, i) { const e = p && ensinados[p.id]?.b?.[i]; if (typeof e === 'number') return `botão ${e + 1}`; return i > 11 ? 'Direcional ' + CRUZ[i - 12] : (FACE[marca(p)] || FACE.generico)[i]; }
/* por que nenhum aparece? 'sem' = navegador antigo, 'bloqueado' = a página que abriu o jogo não deixa, 'foco' = falta clicar aqui, 'botao' = falta apertar um botão */
export function motivo() { crus(); if (falhou) return falhou; try { if ((document.permissionsPolicy || document.featurePolicy)?.allowsFeature?.('gamepad') === false) return 'bloqueado'; } catch {} return document.hasFocus() ? 'botao' : 'foco'; }
export const MOTIVOS = { sem: 'Este navegador não lê controles. Tente no Chrome ou no Edge.', bloqueado: 'Esta janela não deixa a página ler controles. Abra o jogo em uma aba só dele, ou use a versão do zip no seu computador.', foco: 'Clique em qualquer lugar desta tela e depois aperte um botão do controle.', botao: 'Vai usar controle? Conecte e aperte qualquer botão dele.' };
export const nomePad = p => p.virtual ? p.id : `${MARCAS[marca(p)] || nomeCru(p)} ${p.index + 1}`; const nomeCru = p => (p.id || 'Controle').replace(/\(.*?\)/g, '').replace(/^[0-9a-f]{4}-[0-9a-f]{4}-/i, '').trim().slice(0, 26) || 'Controle';
/* ---- ensinar os botões, um por um ---- */
export const LICOES = [['Atirar', 7], ['Pular', 0], ['Mergulhar ou juntar neve', 4], ['Bomba', 5], ['Abaixar', 1], ['Abrir porta e bolona de neve', 2], ['Gelinho', 3], ['Zoar', 6], ['Ranking', 8], ['Zoom do sniper', 11], ['Pausar', 9], ['Direcional para cima', 12], ['Direcional para baixo', 13], ['Direcional para a esquerda', 14], ['Direcional para a direita', 15], ['Alavanca esquerda para a direita', 'a0'], ['Alavanca esquerda para baixo', 'a1'], ['Alavanca direita para a direita', 'a2'], ['Alavanca direita para baixo', 'a3']];
export class Ensina {
  constructor(index) { this.index = index; this.n = 0; this.r = { b: {}, a: [undefined, undefined, undefined, undefined] }; this.solto = false; const p = this.p(); this.id = p?.id; this.repouso = p ? [...p.axes] : []; }
  p() { return crus().find(p => p.index === this.index); }
  /* devolve true quando acabou */
  olha() { const p = this.p(); if (!p) return false; const b = p.buttons.findIndex(x => val(x) > .6), a = p.axes.findIndex((v, i) => Math.abs(v - (this.repouso[i] || 0)) > .6); if (!this.solto) { this.solto = b < 0 && a < 0; return false; } const k = LICOES[this.n][1], eixo = typeof k === 'string'; if (eixo ? a < 0 : b < 0 && a < 0) return false; if (eixo) this.r.a[+k[1]] = [a, Math.sign(p.axes[a] - (this.repouso[a] || 0))]; else this.r.b[k] = b >= 0 ? b : [a, Math.sign(p.axes[a] - (this.repouso[a] || 0))]; return this.pula(); }
  pula() { this.solto = false; if (++this.n < LICOES.length) return false; ensinados[this.id] = { b: this.r.b, a: this.r.a.map((x, i) => x || [i, 1]) }; salva(); return true; }
}
const salva = () => { try { localStorage.setItem(LUGAR, JSON.stringify(ensinados)); } catch {} }; export const esquece = id => { delete ensinados[id]; salva(); };

/* CONTROLES: cada pessoa tem um: teclado e mouse, só o teclado (W A S D ou setas), controle de videogame, celular por QR code ou toque.
   As teclas e os botões moram só nas tabelas TECLAS e BOTAO: o jogo lê daqui, e a ajuda na tela e o "Como se joga" também. */
import { pads, nomeBotao } from './pads.js'; export * from './pads.js';
const { sin, cos, max, min, hypot, sign, abs } = Math;
/* batidas: o que foi apertado desde a última leitura. Um toque rápido, que abre e fecha entre dois quadros, também vale */
export const teclas = new Set(); const batidas = new Set(), mouse = { dx: 0, dy: 0, b: 0, w: 0, clique: 0, solto: false, bx: 0, by: 0, fora: false }; export const toque = { x: 0, y: 0, cx: 0, cy: 0, b: {} };
export const NOMES = { teclado: 'Teclado e mouse', teclado1: 'Teclado W A S D', teclado2: 'Teclado setas', controle: 'Controle', toque: 'Toque na tela' };
const LETRAS = { cima: ['KeyW'], baixo: ['KeyS'], esq: ['KeyA'], dir: ['KeyD'], corre: ['ShiftLeft'], pulo: ['Space'], bomba: ['KeyG'], usa: ['KeyE'], mega: ['KeyX'], agacha: ['KeyC'], zoa: ['KeyR', 'KeyT'], zoom: ['KeyZ'], tab: ['Tab'], cam: ['KeyV'] };
export const TECLAS = {
  teclado: { ...LETRAS, tiro: ['KeyJ'] }, teclado1: { ...LETRAS, tiro: ['KeyF', 'KeyJ'] },
  teclado2: { cima: ['ArrowUp'], baixo: ['ArrowDown'], esq: ['ArrowLeft'], dir: ['ArrowRight'], tiro: ['Enter', 'NumpadEnter', 'Numpad0'], corre: ['ShiftRight', 'NumpadDecimal', 'NumpadComma'], pulo: ['ControlRight', 'Numpad1', 'Slash', 'IntlRo'], bomba: ['Period', 'Numpad2'], usa: ['KeyO', 'Numpad7'], mega: ['KeyI', 'Numpad8'], agacha: ['KeyL', 'Comma', 'Numpad4'], zoa: ['KeyK', 'Numpad9'], zoom: ['KeyM', 'Numpad5'], tab: ['Backspace', 'NumpadAdd'], cam: ['KeyN', 'Numpad6'] }
};
/* corre: clique na alavanca esquerda, fica ligado até parar. C, B e LB são o mesmo: abaixa, mergulha ou escorrega */
export const BOTAO = { pulo: 0, agacha: 4, agacha2: 1, usa: 2, mega: 2, corre: 10, bomba: 5, zoa: 6, tiro: 7, tab: 8, pausa: 9, zoom: 11, cam: 12 };
const ACOES = ['tiro', 'corre', 'pulo', 'bomba', 'agacha', 'usa', 'mega', 'zoa'];
const NOMET = { Space: 'Espaço', ShiftLeft: 'Shift', ShiftRight: 'Shift dir.', ControlRight: 'Ctrl dir.', Enter: 'Enter', Period: '. (ponto)', Comma: ', (vírgula)', Tab: 'Tab', Backspace: 'Backspace' }, nomeTecla = c => NOMET[c] || c.replace(/^Key/, '');
/* sem mouse nem alavanca: as setas de lado viram a câmera, e a mira ajuda mais */
export const soTecla = h => h.tipo === 'teclado1' || h.tipo === 'teclado2', LETRA = t => t === 'teclado' || t === 'teclado1';
/* o nome de cada botão no aparelho da pessoa: { pulo: 'Espaço', tiro: 'Clique' }. Nulo no toque e no celular, que já têm o nome escrito */
export function legenda(j) {
  if (TECLAS[j.tipo]) { const r = Object.fromEntries(Object.entries(TECLAS[j.tipo]).map(([k, v]) => [k, nomeTecla(v[0])])); r.pausa = 'Esc'; if (j.tipo === 'teclado') { r.tiro = 'Clique'; r.zoom = 'Clique direito'; } return r; }
  if (j.tipo !== 'controle') return null; const p = pads().find(q => q.index === j.idx); if (p?.virtual) return null; return Object.fromEntries(Object.entries(BOTAO).map(([k, i]) => [k, nomeBotao(p, i)]));
}
const JOGO = new Set(['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', 'Quote', 'Slash', 'Backspace']);
export function liga(tela, jogando) {
  addEventListener('keydown', e => { if (!jogando()) return; if (JOGO.has(e.code)) e.preventDefault(); teclas.add(e.code); if (!e.repeat) batidas.add(e.code); }); addEventListener('keyup', e => teclas.delete(e.code)); addEventListener('blur', () => { teclas.clear(); batidas.clear(); mouse.b = mouse.clique = 0; });
  addEventListener('mousemove', e => { if (!jogando()) return; if (document.pointerLockElement) mouse.bx = mouse.by = 0; else { mouse.bx = borda(e.clientX / innerWidth); mouse.by = borda(e.clientY / innerHeight); if (mouse.fora) { mouse.fora = false; return; } } mouse.dx += max(-500, min(500, e.movementX)); mouse.dy += max(-500, min(500, e.movementY)); });
  /* saiu pela lateral: continua girando para aquele lado, até o mouse voltar */
  document.documentElement.addEventListener('mouseleave', e => { if (document.pointerLockElement || !jogando()) return; mouse.fora = true; mouse.bx = e.clientX <= 1 ? -1 : e.clientX >= innerWidth - 2 ? 1 : 0; mouse.by = 0; }); addEventListener('blur', () => { mouse.bx = mouse.by = 0; }); tela.addEventListener('mousedown', e => { mouse.b |= 1 << e.button; mouse.clique |= 1 << e.button; }); tela.addEventListener('wheel', e => { mouse.w = sign(e.deltaY); }, { passive: true }); addEventListener('mouseup', e => { mouse.b &= ~(1 << e.button); }); tela.addEventListener('contextmenu', e => e.preventDefault());
}
/* plano B, para navegador que não deixa prender o mouse: perto da borda da tela a câmera continua girando sozinha. Assim nunca existe um limite para mirar */
const borda = v => { const d = v * 2 - 1, a = max(0, (abs(d) - .8) / .2); return sign(d) * min(1, a); };
export const mouseSolto = v => { mouse.solto = v; if (!v) mouse.bx = mouse.by = 0; };
export const zeraMouse = () => { mouse.dx = mouse.dy = 0; }, zeraBatidas = () => { batidas.clear(); mouse.clique = 0; };
const morta = (x, y) => { const l = hypot(x, y); if (l < .16) return [0, 0]; const k = min(1, (l - .16) / .8) / l; return [x * k, y * k]; }, T = (...c) => c.some(x => teclas.has(x) || batidas.has(x));
/* enche j.e.inp e gira a câmera. sens: 0,4 a 2 */
export function le(j, dt, sens, inverte, setasLivres) {
  const i = j.e.inp, c = j.cam, iv = inverte ? -1 : 1, M = TECLAS[j.tipo]; let x = 0, y = 0, gx = 0, gy = 0;
  if (M) { const t = k => T(...M[k]); for (const k of ACOES) i[k] = t(k); j.tab = t('tab'); j.vBt = t('cam'); j.zBt = t('zoom'); y = t('baixo') - t('cima');
    if (j.tipo === 'teclado') { x = t('dir') - t('esq'); if (setasLivres) { gx = (T('ArrowRight') - T('ArrowLeft')) * 2.4 * dt; gy = (T('ArrowDown') - T('ArrowUp')) * 1.5 * dt; } gx += mouse.dx * .0024; gy += mouse.dy * .0021; if (mouse.solto) { gx += mouse.bx * abs(mouse.bx) * 3.2 * dt; gy += mouse.by * abs(mouse.by) * 1.6 * dt; } zeraMouse(); const mb = mouse.b | mouse.clique; mouse.clique = 0; i.tiro ||= !!(mb & 1); const sn = j.e.arma === 'sniper', dir = !!(mb & 4); i.agacha ||= !sn && dir; j.zSegura = sn && dir; if (mouse.w) { j.nivZ = mouse.w < 0 ? 2 : 1; mouse.w = 0; } }
    else { gx = (t('dir') - t('esq')) * 2.5 * dt; gy = (.1 - c.p) * dt * 2 / sens * iv; } for (const l of Object.values(M)) for (const q of l) batidas.delete(q); }
  else if (j.tipo === 'controle') { const p = pads().find(q => q.index === j.idx); j.sumiu = !p; for (const k of ACOES) i[k] = false; j.tab = j.vBt = j.zBt = false; if (p) { const b = k => (p.buttons[BOTAO[k]]?.value || 0) > .35, f = j.gruda ? .55 : 1; [x, y] = morta(p.axes[0], p.axes[1]); if (p.virtual) { gx = p.gx * .0062 * f; gy = p.gy * .005 * f; p.gx = p.gy = 0; } else { const [a, d] = morta(p.axes[2] || 0, p.axes[3] || 0); gx = a * (.4 + .6 * abs(a)) * 3.5 * dt * f; gy = d * (.4 + .6 * abs(d)) * 2.2 * dt * f; } for (const k of ACOES) i[k] = b(k); i.agacha ||= b('agacha2'); { const l = hypot(x, y), a = i.corre; if (a && !j.cA) j.corre = !j.corre; j.cA = a; if (l < .35) j.corre = false; i.corre = !!j.corre || !!p.virtual && l > .97; } j.tab = b('tab'); j.zBt = b('zoom'); j.vBt = b('cam'); } }
  else { x = toque.x; y = toque.y; gx = toque.cx * .0062; gy = toque.cy * .005; toque.cx = toque.cy = 0; const b = toque.b; for (const k of ACOES) i[k] = !!b[k]; i.corre = !!toque.corre; j.zBt = !!b.zoom; j.tab = !!b.tab; }
  /* trocou de aparelho segurando um botão: nada vale até soltar tudo */
  if (j.espera) { if (ACOES.some(k => i[k])) for (const k of ACOES) i[k] = false; else j.espera = false; }
  i.desl = i.agacha; c.r -= gx * sens; c.p = max(-.75, min(1.1, c.p + gy * sens * iv)); const s = sin(c.r), k = cos(c.r); i.mx = -y * s - x * k; i.mz = -y * k + x * s; j.mexeu = abs(gx) + abs(gy) > .0005;
}
/* o controle da pessoa treme, para ela saber qual é o dela */
export function treme(j, f = .5, ms = 150) { if (j.tipo !== 'controle') return; const p = pads().find(q => q.index === j.idx); if (p?.virtual) p.treme?.(ms); else try { p?.cru.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: f, weakMagnitude: f })?.catch?.(() => {}); } catch {} }
export function ligaToque(el) {
  const vara = el.querySelector('.vara'), pino = vara.firstElementChild; let id = null, ox = 0, oy = 0; const cam = new Map();
  el.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; e.preventDefault(); const b = e.target.closest('button')?.dataset.b; el.setPointerCapture?.(e.pointerId); if (b) { toque.b[b] = true; cam.set(e.pointerId, { x: e.clientX, y: e.clientY, b }); } else if (id === null && e.clientX < innerWidth * .42) { id = e.pointerId; ox = e.clientX; oy = e.clientY; vara.style.left = ox + 'px'; vara.style.top = oy + 'px'; vara.style.opacity = 1; } else cam.set(e.pointerId, { x: e.clientX, y: e.clientY }); });
  el.addEventListener('pointermove', e => { if (e.pointerId === id) { let x = (e.clientX - ox) / 52, y = (e.clientY - oy) / 52; const l = hypot(x, y); toque.corre = l > 1.35; if (l > 1) { x /= l; y /= l; } toque.x = abs(x) < .12 ? 0 : x; toque.y = abs(y) < .12 ? 0 : y; pino.style.transform = `translate(${x * 40}px,${y * 40}px)`; } else { const c = cam.get(e.pointerId); if (c) { toque.cx += e.clientX - c.x; toque.cy += e.clientY - c.y; c.x = e.clientX; c.y = e.clientY; } } });
  const fim = e => { if (e.pointerId === id) { id = null; toque.x = toque.y = 0; toque.corre = false; pino.style.transform = ''; vara.style.opacity = ''; } else { const c = cam.get(e.pointerId); if (c?.b) toque.b[c.b] = false; cam.delete(e.pointerId); } }; el.addEventListener('pointerup', fim); el.addEventListener('pointercancel', fim);
}

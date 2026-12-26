/* TITO: o botão do portal Tito Games em todas as telas. Se houver partida ou sala aberta, pergunta antes de sair.
   Todo lugar com data-tito ganha o botão pequeno; data-tito="desenho" ganha só a casinha. */
const PORTAL = 'https://enosgomes.github.io/tito-games/', noApp = /; wv\)/.test(navigator.userAgent);
const DESENHO = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8M6 9v11h12V9M10 20v-6h4v6"/></svg>';
/* estado() devolve 'livre', 'partida' ou 'sala'; antes() pausa e solta o mouse; ficou() volta ao que era; saiu() avisa a sala */
export function ligaTito({ estado, antes, ficou, saiu }) {
  const $ = i => document.getElementById(i), caixa = $('irTito'); let foco = null;
  for (const lugar of document.querySelectorAll('[data-tito]')) { const b = document.createElement('button'), so = lugar.dataset.tito === 'desenho'; b.type = 'button'; b.className = 'tito'; b.innerHTML = DESENHO + (so ? '' : '<span>Tito Games</span>'); if (so) { b.setAttribute('aria-label', 'Ir para o Tito Games'); b.tabIndex = -1; } lugar.append(b); }
  /* na prévia do Claude o jogo roda dentro de um quadro: lá o portal abre em outra aba */
  const vai = () => { if (/(^|\.)(claudeusercontent|claude|claudemcpcontent)\.(com|ai|site)$/.test(location.hostname)) { const a = document.createElement('a'); a.href = PORTAL; a.target = '_blank'; a.rel = 'noopener'; a.click(); return fica(); } location.href = PORTAL; }, fica = () => { if (caixa.hidden) return; caixa.hidden = true; ficou(); if (foco?.isConnected && foco.offsetParent) foco.focus({ preventScroll: true }); };
  for (const b of document.querySelectorAll('.tito')) { b.hidden = noApp; b.onclick = () => { const e = estado(); if (e === 'livre') return vai(); foco = document.activeElement; antes(); $('irTitoP').textContent = (e === 'sala' ? 'Você vai sair da sala. ' : 'A partida atual será perdida. ') + 'Suas moedas e compras continuam guardadas.'; caixa.hidden = false; $('titoFica').focus(); }; }
  $('titoFica').onclick = fica; $('titoVai').onclick = async () => { try { await Promise.race([saiu(), new Promise(ok => setTimeout(ok, 400))]); } catch {} vai(); };
  addEventListener('keydown', e => { if (e.code === 'Escape' && !caixa.hidden) { e.preventDefault(); e.stopImmediatePropagation(); fica(); } }, true);
  /* voltou do portal com a página guardada pelo navegador: a sala já fechou, então recomeça limpo */
  addEventListener('pageshow', e => { if (e.persisted && estado() !== 'livre') location.reload(); });
  return { fica, get aberta() { return !caixa.hidden; } };
}

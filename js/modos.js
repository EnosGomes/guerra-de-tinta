/* MODOS: as três brincadeiras. Aqui ficam os nomes, as frases e as cores de cada uma; as regras moram em turma.js. */
export const MODOS = {
  tinta: { nome: 'Guerra de Tinta', frase: 'Pinte mais chão que o outro time.', mat: 'Tinta', tiro: 'Tinta', desl: 'Mergulha', bomba: 'Bomba', gel: 'Gelinho', derrubou: 'Deu banho em ', caiu: 'Banho de ', de: 'tinta', seco: 'Sem tinta! Mergulhe na sua cor ou vá a um tonel', cheio: 'Garrafão cheio', tonel: 'Tonel a ', coluna: 'Pintou', nota: 'São 4 contra 4. Bots completam as equipes.' },
  agua: { nome: 'Guerra de Água', frase: 'Encharque o outro time. Cada banho vale 1 ponto.', mat: 'Água', tiro: 'Água', desl: 'Escorrega', bomba: 'Bexiga', gel: 'Gelinho', derrubou: 'Encharcou ', caiu: 'Encharcado por ', de: 'água', seco: 'Sem água! Vá a um tonel', cheio: 'Garrafão cheio', tonel: 'Tonel a ', coluna: 'Dano', nota: 'Ganha quem der mais banhos. A água seca sozinha.' },
  neve: { nome: 'Guerra de Neve', frase: 'Bolas feitas com a neve do chão e uma bolona que engole gente.', mat: 'Neve', tiro: 'Joga', desl: 'Junta neve', bomba: 'Bomba', gel: 'Bola de gelo', derrubou: 'Virou boneco de neve: ', caiu: 'Boneco de neve! Foi ', de: 'neve', seco: '', cheio: 'Mãos cheias de neve', tonel: 'Monte de neve a ', coluna: 'Dano', nota: 'Ganha quem derrubar mais. Segure X para rolar a bolona.' }
};
/* os mesmos quatro acessórios, com outra cara em cada brincadeira */
export const ACC_TXT = {
  agua: { gelinho: ['Gelinho', 'Granada que congela por 1 segundo.'], mochila: ['Mochilão', 'Cabe 50% mais água.'], capa: ['Capa de chuva', 'Molha 25% menos.'], chinelo: ['Chinelo turbo', 'Anda e escorrega 12% mais rápido.'] },
  neve: { gelinho: ['Bola de gelo', 'Congela quem estiver perto por 1 segundo.'], mochila: ['Cesto de neve', 'Guarda 50% mais neve.'], capa: ['Casaco grosso', 'Leva 25% menos dano.'], chinelo: ['Bota com trava', 'Corre 12% mais rápido na neve.'] }
};
export const CEU_NEVE = { inicio: { alto: '#8fa9c6', baixo: '#dfe8f2', sol: '#fff3e0', forca: 1.25, ambiente: .95 }, fim: { alto: '#2f3c66', baixo: '#b9a9cf', sol: '#ffc3a6', forca: .8, ambiente: .85 } };

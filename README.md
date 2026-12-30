# Guerra de Tinta

Jogo 3D de tinta no navegador, 4 contra 4, para 1 a 4 pessoas na mesma tela, com bots, e online para até 8 pessoas em salas públicas ou com senha.

## Colocar no ar com o online (Render)

O online precisa de um servidor ligado. Ele já está pronto na pasta `servidor` e entrega a página junto.

1. Envie tudo o que está neste zip para a raiz de um repositório no GitHub.
2. No Render, clique em New > Blueprint e escolha o repositório. O arquivo `render.yaml` já traz tudo configurado.
   Se preferir New > Web Service, use:
   - Region: Virginia (a mais perto do Brasil)
   - Build Command: `npm install && npm run mapas`
   - Start Command: `npm start`
3. Quando terminar, abra o endereço que o Render mostrar. É ele que você manda para os amigos.

No plano grátis o Render desliga o servidor depois de 15 minutos sem ninguém. A primeira pessoa que abrir espera cerca de um minuto.

### Página no GitHub Pages e só o servidor no Render

Também funciona: coloque o endereço do Render em `js/online/servidor.js`. Sem isso, o GitHub Pages roda só o modo local.

## Testar no computador

Com o Node.js 20.6 ou mais novo instalado, rode nesta pasta:

    npm install
    npm start

Depois abra `http://localhost:3000`. Outras pessoas na mesma rede entram com o IP do seu computador no lugar de `localhost`.

## Como funciona o online

- Criar sala: mapa e regras, depois pública ou privada com senha. Entrar: lista de salas.
- Todos apertam Pronto e o anfitrião começa. Se ele sair, a segunda pessoa que entrou assume.
- Quem cai tem o lugar guardado e volta sozinho; enquanto isso um bot joga por ele.
- Todo mundo caiu: a sala fecha em 30 segundos. Sala parada por 20 minutos também fecha.
- `MAX_SALAS` (variável de ambiente, padrão 12) limita quantas salas ficam abertas ao mesmo tempo.
- Mudou um mapa em `js/mapas`? Rode `npm run mapas`. No Render isso acontece sozinho.

## Onde mexer

| Arquivo | O que tem |
| --- | --- |
| `js/turma.js` | Regras, armas, dano, cura, bots e moedas por partida |
| `js/roupas.js` | Roupas da loja e seus preços |
| `js/boneco.js` | O corpo das crianças: ossos, passos, pulo, braços e mãos |
| `js/criancas.js` | Personagens e seus preços |
| `js/soltos.js` | Bolas e latinhas que rolam pelo mapa (só enfeite) |
| `js/mapas/` | Os mapas. A explicação do formato está em `rua-27.js` |
| `js/controles.js` | Teclas, controle e toque |
| `js/pads.js` | Achar os controles de videogame e ensinar os botões |
| `js/morte.js` | Os três segundos que mostram como a pessoa caiu |
| `js/celular.js`, `controle.html` | Celular como controle por QR code, até 4 (só no site publicado, com https) |
| `js/tito.js` | O botão do Tito Games em todas as telas |
| `js/modos.js` | Nomes e frases das guerras de tinta, água e neve |
| `js/online/` | Telas do online, conexão e movimento em rede |
| `servidor/salas.js` | Salas, senha, prontos, anfitrião, ping e tempos de fechamento |
| `servidor/partida.js` | A partida rodando no servidor |
| `js/jogo.js` | Tela, câmera, menus, loja, cores e nomes das equipes |

As moedas e compras ficam salvas no navegador de cada pessoa.

## Zoação, noite e queda

- Zoar: `ZOA`, em `js/turma.js`, tem quanto dura a raiva dos bots, a distância e a chance de um bot zoar. As frases ficam em `FRASES`, em `js/jogo.js`.
- Modo escuro: muda as telas (cores no começo do `css/guerra.css`) e a brincadeira vira noite (`NOITE`, em `js/jogo.js`).
- Quando a pessoa cai, revê a cena das costas de quem acertou (`REVE`, em `js/jogo.js`).
- Mudou algo em `js/online/rede.js`? Aumente a `VERSAO`, para ninguém jogar com a página velha.

A pasta `lib` traz o three.js 0.160.0, o PeerJS e o gerador de QR code, todos com licença MIT (`lib/LICENCAS.txt`).

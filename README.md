# Guerra de Tinta

Jogo 3D de tinta no navegador, 4 contra 4, para 1 a 4 pessoas na mesma tela, com bots. Não precisa instalar nem compilar nada.

## Colocar no ar com o GitHub Pages

1. Crie um repositório público no GitHub, por exemplo `guerra-de-tinta`.
2. Descompacte o zip e envie tudo o que está dentro dele para a raiz do repositório (Add file > Upload files). O `index.html` precisa ficar na raiz, fora de qualquer pasta.
3. Abra Settings > Pages. Em Source, escolha "Deploy from a branch", marque a branch `main` e a pasta `/ (root)` e salve.
4. Espere um ou dois minutos. O endereço será `https://SEU-USUARIO.github.io/guerra-de-tinta/`.

## Testar no computador

Abrir o `index.html` com dois cliques não funciona, porque o navegador bloqueia os módulos. Com Python instalado, rode nesta pasta:

    python -m http.server 8000

Depois abra `http://localhost:8000`.

## Onde mexer

| Arquivo | O que tem |
| --- | --- |
| `js/turma.js` | Regras, armas, dano, cura, bots e moedas por partida |
| `js/roupas.js` | Roupas da loja e seus preços |
| `js/boneco.js` | Personagens e seus preços |
| `js/mapas/` | Os mapas. A explicação do formato está em `rua-27.js` |
| `js/controles.js` | Teclas, controle e toque |
| `js/pads.js` | Achar os controles de videogame e ensinar os botões |
| `js/modos.js` | Nomes e frases das guerras de tinta, água e neve |
| `js/jogo.js` | Tela, câmera, menus, loja, cores e nomes das equipes |

As moedas e compras ficam salvas no navegador de cada pessoa.

A pasta `lib` traz o three.js 0.160.0 (licença MIT, em `lib/three-LICENSE.txt`).

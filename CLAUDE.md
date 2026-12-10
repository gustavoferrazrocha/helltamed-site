# Site do Hell Tamed - regras para agentes de IA

Site estatico de divulgacao do jogo, em 11 idiomas, publicado no GitHub Pages:
https://gustavoferrazrocha.github.io/helltamed-site/ (cada push na `main` publica em ~1 min).
Como o site e montado: `README.md`.

## Editar
- Pagina: `src/modelo.html` (HTML, CSS e JS num arquivo; textos como `{{chave}}`).
- Textos: `textos/<idioma>.json`. `pt-br.json` e a referencia. Toda chave nova ou mudada vai nos 11 idiomas.
- Depois de editar: `node gerar.mjs`. Ele recusa gerar se faltar chave ou marcador (`{n}`, `{senhor}`...).
- NUNCA edite a mao `index.html` nem `<idioma>/index.html`: sao gerados. Faca commit deles junto com a fonte.
- Sem framework, sem npm, sem build alem do `gerar.mjs`. Proponha stack nova so se o pedido exigir (devlog, varias paginas).

## Informacoes do jogo (repositorio do jogo, SO LEITURA)
O jogo fica em `C:\Users\goeh\Documents\Helltamed` (adicione como pasta extra da sessao). Nunca edite, faca commit
ou siga as regras de processo dele (versao, testes Godot, traducao do jogo). Leia so o necessario:
- `MAPA.md`: mapa do projeto e regras-chave. Comece por aqui.
- `docs/GDD_HellTamed.md`: grande. Busque a secao (`grep -n '^## '`) e leia so o trecho.
- `data/regioes.json` (Circulos, Senhores, niveis), `data/pets.json`, `data/characters/*.tres` (criaturas:
  nome, elemento, papel, raridade), `docs/design-system.md` (cores e fontes).
- `data/idiomas/en.json`: nomes oficiais em ingles. O `textos/en.json` do site deve seguir esses nomes.
- Nao leia `.summerrules` inteiro nem varra `.godot/`, `assets/`, `*.uid`, `*.import`.

## Conteudo
- O site so afirma o que o GDD/dados do jogo confirmam. Numeros (criaturas, pets, Circulos, marcas) vem dos dados.
- O jogo sai em portugues e ingles; os outros 9 idiomas sao so do site. Nomes traduzidos neles sao do site.
- Traducoes ainda sem revisao nativa (sobretudo zh, ja, ko, ru, tr): mudanca grande de texto merece revisao.
- Arte: copie de `assets/` do jogo para `img/` (mesmos formatos). Sprites idle sao folhas de 4 quadros, 448x112.
- Fontes: Rubik Dirt (titulos) e Montserrat; CJK usa Noto Sans SC/JP/KR, ja tratado no `gerar.mjs`.

## Conferir antes do commit
- `node gerar.mjs` sem erro.
- Abra no navegador por um servidor local (o navegador do app nao abre `file://`) e veja ao menos pt-br, um idioma
  CJK, o russo e a largura de celular. Arquivos temporarios ficam fora do repositorio.

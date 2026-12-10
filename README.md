# Site do Hell Tamed

Site estático de apresentação, em 11 idiomas. Não tem framework nem dependências: só Node para gerar as páginas.

## Como está organizado

| Caminho | O que é |
|---|---|
| `src/modelo.html` | A página única (HTML, CSS e JS). Textos aparecem como `{{chave}}`. |
| `textos/<idioma>.json` | Os textos de cada idioma. `pt-br.json` é a referência. |
| `site.json` | Lista de idiomas, idioma padrão e URL pública do site. |
| `gerar.mjs` | Gera `/<idioma>/index.html` e a raiz `index.html`. |
| `img/` | Arte do jogo (sprites, fundos, pets). |
| `dados/criaturas.json` | Atributos e habilidades das criaturas. **Gerado** por `importar-do-jogo.mjs`. |
| `importar-do-jogo.mjs` | Lê o jogo e atualiza `dados/criaturas.json`. |
| `index.html`, `pt-br/`, `en/`… | **Gerados.** Não edite à mão; faça commit deles. |

A raiz (`/`) manda o visitante para o idioma do navegador (ou o último escolhido no seletor); sem correspondência, vai para o inglês.

## Mudar um texto

1. Edite a chave em `textos/pt-br.json` **e** nos outros 10 idiomas.
2. Rode `node gerar.mjs` na pasta do site.
3. Faça commit dos JSON e das páginas geradas.

O gerador para sem gerar nada se algum idioma não tiver uma chave, estiver vazio ou mudar os marcadores
(`{n}`, `{senhor}`, `{nivel}`…). Frases com `{n}` em `ui.contagem` usam as formas de plural do idioma
(`one`, `few`, `many`, `other`); o russo usa as quatro.

`lista_circulos` tem um item por Círculo, na ordem I a IX: `[nome, pecado, elemento, condição nova, Senhor]`.

## Redes, Discord e Steam

Os endereços ficam em `site.json` → `"links"` (`steam`, `discord`, `youtube`, `x`, `tiktok`, `instagram`, `email`),
iguais para todos os idiomas. Link vazio é pendente: não aparece no site e o gerador lista os pendentes ao rodar.

- Chamada final: botão da lista de desejos na Steam e botão do Discord. Sem nenhum dos dois, ficam os botões de antes; com só um, o segundo botão leva às criaturas.
- Rodapé: uma fila com cada rede preenchida e o e-mail de contato.
- Textos dos botões: `final.steam`, `final.discord`, `rodape.redes`, `rodape.email`.

## Seção de mídia (capturas e GIFs)

A seção `#midia` em `src/modelo.html` tem 6 quadros (`<figure class="shot" data-src="">`). Com `data-src` vazio,
o quadro mostra um placeholder "Em breve" sobre arte do jogo desfocada. Para pôr a mídia de verdade:

1. Copie o arquivo para `img/midia/` (ex.: `img/midia/hunt.mp4`).
2. No quadro certo, preencha `data-src="hunt.mp4"`. Aceita `.png .jpg .webp .gif .mp4 .webm`.
3. Rode `node gerar.mjs`.

Vídeo (`.mp4`/`.webm`) toca mudo e em loop, e pesa bem menos que GIF: prefira para gravações do jogo.
Quadros com mídia abrem ampliados ao clicar. As legendas ficam em `midia.*` nos textos (as das telas reaproveitam
nomes já traduzidos, como `refugio.titulo`).

## Forja (seção `#forja`)

Mini Forja Abissal + Bigorna, só no navegador. Os números ficam no bloco `forja` do script em `src/modelo.html`
e vêm do jogo: afixos da Espada nível 80 (T6 a T9) de `data/equipamentos/afixos/`, espaços, mínimo e qualidade por
raridade de `data/balance.json > equipamento`, Afixo Abissal (x1,4, 25% no Brasão) e refino (`data/mina.json > refino`:
seguro por raridade, chance acima dele, +3% por nível). Ícones em `img/forja/` (copiados de `assets/currencies/`).
Textos na chave `forja` dos JSON. Se o jogo mudar esses números, atualize as tabelas `AF` e `RAR` à mão.

## Ficha das criaturas (modal)

Clicar num card da seção Criaturas abre a ficha: atributos base (antes de raridade, nível e equipamento)
e as 4 habilidades (Ataque Básico, Passiva, Perseguição, Ultimate, com mana e recarga da Ultimate).
As setas ‹ › e as do teclado passam para a criatura seguinte da lista filtrada.

- Dados: `dados/criaturas.json`, **gerado** a partir do jogo. Não edite à mão. Quando o balanceamento mudar:
  `node importar-do-jogo.mjs "C:\Users\goeh\Documents\Helltamed"` e depois `node gerar.mjs`.
  O script só lê o jogo (`data/characters`, `data/skills`, `data/idiomas/en.json`).
- Texto das habilidades: pt-br e en usam o texto oficial do jogo. Os outros 9 idiomas usam a tradução do site
  em `dados/habilidades/<idioma>.json` (formato `[nome, texto, marca]`, 4 por criatura; ainda sem revisão nativa).
  A `marca` é um resumo do texto em inglês do jogo: se a habilidade mudar no jogo, o `gerar.mjs` avisa
  quais traduções ficaram desatualizadas. Palavras-chave em MAIÚSCULAS (ou 【】 em zh/ja/ko) ficam destacadas.
  Rótulos da ficha ficam em `ficha.*` nos textos.

## Adicionar um idioma

Copie `textos/en.json` para `textos/<codigo>.json`, traduza, preencha `_idioma` e acrescente o código em `site.json`.
Para chinês, japonês e coreano o gerador já carrega a fonte Noto certa.

## Publicar

Quando o site tiver endereço, ponha em `site.json` → `"url"` (ex.: `https://helltamed.com/`) e gere de novo:
isso cria as tags `hreflang` e `canonical` que os buscadores usam para mostrar o idioma certo.

## Nomes

No inglês, nomes de criaturas, pets, regiões e condições seguem o `data/idiomas/en.json` do jogo.
Nos outros idiomas foram traduzidos para o site; o jogo em si sai em português e inglês.

## Árvore da Conta (seção `#arvore`)

Versão de bolso das Marcas do Domador do jogo (Árvore da Conta v2): 54 das ~325 marcas, com os nomes, valores,
escolhas únicas e a curva de custo do jogo (`peso × (100 + 11 × (N − 1)^1,6)`, peso 1 / 1,5 / 3). O visitante começa
com 8.000 Ossos de teste.

- Desenho e regras: bloco `ÁRVORE DA CONTA` no fim de `src/modelo.html` (função `n(...)` = um nó).
- Textos: chave `arvore` em `textos/<idioma>.json` (nomes em `arvore.no`, efeitos em `arvore.ef`).
- Ícones: `img/arvore/`, copiados de `assets/arvore_da_conta/icone_*.png` do jogo (sem o prefixo `icone_`).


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

## Adicionar um idioma

Copie `textos/en.json` para `textos/<codigo>.json`, traduza, preencha `_idioma` e acrescente o código em `site.json`.
Para chinês, japonês e coreano o gerador já carrega a fonte Noto certa.

## Publicar

Quando o site tiver endereço, ponha em `site.json` → `"url"` (ex.: `https://helltamed.com/`) e gere de novo:
isso cria as tags `hreflang` e `canonical` que os buscadores usam para mostrar o idioma certo.

## Nomes

No inglês, nomes de criaturas, pets, regiões e condições seguem o `data/idiomas/en.json` do jogo.
Nos outros idiomas foram traduzidos para o site; o jogo em si sai em português e inglês.

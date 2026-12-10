// Gera o site estático: uma página por idioma em /<codigo>/index.html e a raiz que escolhe o idioma.
// Uso: node gerar.mjs        (sem dependências; rode na pasta do site e faça commit do resultado)
// Textos: textos/<codigo>.json. O pt-br.json é a referência: todo idioma precisa das mesmas chaves
// e dos mesmos marcadores {assim} em cada frase, senão o gerador para e diz o que falta.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const RAIZ = path.dirname(fileURLToPath(import.meta.url));
const ler = (p) => fs.readFileSync(path.join(RAIZ, p), "utf8");
const config = JSON.parse(ler("site.json"));
const REFERENCIA = "pt-br";

const idiomas = config.idiomas.map((codigo) => ({ codigo, j: JSON.parse(ler(`textos/${codigo}.json`)) }));
const ref = idiomas.find((i) => i.codigo === REFERENCIA).j;

// ---------- validação ----------
function folhas(o, prefixo = "", out = new Map()) {
  if (typeof o === "string") out.set(prefixo, o);
  else if (Array.isArray(o)) o.forEach((v, i) => folhas(v, `${prefixo}[${i}]`, out));
  else if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) if (k !== "_idioma") folhas(v, prefixo ? `${prefixo}.${k}` : k, out);
  return out;
}
const marcadores = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");
const folhasRef = folhas(ref);
let erros = 0;
for (const { codigo, j } of idiomas) {
  const f = folhas(j);
  for (const [k, v] of folhasRef) {
    if (!f.has(k)) { console.error(`[${codigo}] falta: ${k}`); erros++; continue; }
    if (!f.get(k).trim()) { console.error(`[${codigo}] vazio: ${k}`); erros++; }
    // contagem.* pode omitir formas de plural que o idioma não usa; o marcador {n} é que não pode faltar
    if (marcadores(f.get(k)) !== marcadores(v)) { console.error(`[${codigo}] marcadores diferentes em ${k}: "${f.get(k)}"`); erros++; }
  }
  for (const k of f.keys()) if (!folhasRef.has(k) && !k.startsWith("ui.contagem.")) console.warn(`[${codigo}] chave a mais (ignorada): ${k}`);
  for (const campo of ["codigo", "html_lang", "nome", "curto", "og_locale"]) if (!j._idioma?.[campo]) { console.error(`[${codigo}] _idioma.${campo} faltando`); erros++; }
}
if (erros) { console.error(`\n${erros} problema(s). Nada foi gerado.`); process.exit(1); }

// ---------- montagem ----------
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const url = (config.url || "").replace(/\/?$/, "/");
const temUrl = Boolean(config.url);
const alternativos = (atual) => !temUrl ? "" : [
  ...idiomas.map(({ codigo, j }) => `<link rel="alternate" hreflang="${j._idioma.html_lang}" href="${url}${codigo}/">`),
  `<link rel="alternate" hreflang="x-default" href="${url}">`,
  atual ? `<link rel="canonical" href="${url}${atual}/">` : "",
].filter(Boolean).join("\n");

const CJK = { "zh-Hans": "Noto Sans SC", ja: "Noto Sans JP", ko: "Noto Sans KR" };
function estiloExtra(lang) {
  const f = CJK[lang];
  if (!f) return "";
  // Rubik Dirt e Montserrat não têm esses caracteres: o navegador cai para a Noto em cada letra que faltar.
  // font-synthesis:none impede negrito falso na Rubik Dirt quando os títulos pedem peso 900 para a Noto.
  return `<style>body,.btn,.chip,.cycle g{font-family:Montserrat,"${f}",sans-serif}h1,h2,h3,.tag,.callout,.rule .ic{font-family:"Rubik Dirt","${f}",sans-serif;font-weight:900;font-synthesis:none}${lang === "ko" ? "body{word-break:keep-all}" : ""}</style>`;
}

// ---------- redes e contato (site.json -> links) ----------
// Link vazio = pendente: o botão ou o ícone dele não aparece e o gerador avisa.
const LINKS = config.links || {};
const REDES = { steam: "Steam", discord: "Discord", youtube: "YouTube", x: "X", tiktok: "TikTok", instagram: "Instagram" };
const pendentes = ["steam", "discord", ...Object.keys(REDES), "email"].filter((k, i, a) => a.indexOf(k) === i && !LINKS[k]);
if (pendentes.length) console.warn(`Links pendentes em site.json (não aparecem no site): ${pendentes.join(", ")}`);
const fora = (href) => `href="${esc(href)}" target="_blank" rel="noopener"`;
function botoesFinais(j) {
  const b = [];
  if (LINKS.steam) b.push(`<a class="btn" ${fora(LINKS.steam)}>${esc(j.final.steam)}</a>`);
  if (LINKS.discord) b.push(`<a class="btn${b.length ? " ghost" : ""}" ${fora(LINKS.discord)}>${esc(j.final.discord)}</a>`);
  // Sem Steam nem Discord, a chamada final fica como antes: criaturas e topo.
  if (!b.length) b.push(`<a class="btn" href="#criaturas">${esc(j.final.cta)}</a>`, `<a class="btn ghost" href="#topo">${esc(j.final.topo)}</a>`);
  // Só um dos dois: o segundo botão volta a ser o das criaturas.
  else if (b.length === 1) b.push(`<a class="btn ghost" href="#criaturas">${esc(j.final.cta)}</a>`);
  return b.join("");
}
function redes(j) {
  const itens = Object.entries(REDES).filter(([k]) => LINKS[k]).map(([k, nome]) => `<li><a ${fora(LINKS[k])}>${nome}</a></li>`);
  if (LINKS.email) itens.push(`<li><a href="mailto:${esc(LINKS.email)}">${esc(j.rodape.email)}</a></li>`);
  if (!itens.length) return "";
  return `<div class="redes"><p id="redes-titulo">${esc(j.rodape.redes)}</p><ul aria-labelledby="redes-titulo">${itens.join("")}</ul></div>`;
}

// ---------- fichas das criaturas (dados/criaturas.json, gerado por importar-do-jogo.mjs) ----------
// pt-br e en usam o texto oficial do jogo. Os outros idiomas usam dados/habilidades/<codigo>.json, traduzido
// a partir do ingles; cada item guarda uma marca do ingles de origem para avisar quando o jogo mudar o texto.
const FICHAS = JSON.parse(ler("dados/criaturas.json")).criaturas;
const marca = (en) => createHash("sha1").update(`${en[0]}\n${en[1]}`).digest("hex").slice(0, 8);
const traducoes = {};
for (const { codigo } of idiomas) {
  if (codigo === "pt-br" || codigo === "en") continue;
  const arq = `dados/habilidades/${codigo}.json`;
  if (!fs.existsSync(path.join(RAIZ, arq))) { console.error(`[${codigo}] falta ${arq}`); erros++; continue; }
  const tr = JSON.parse(ler(arq)).criaturas;
  for (const [id, c] of Object.entries(FICHAS)) c.habilidades.forEach((h, i) => {
    const t = tr[id]?.[i];
    if (!t?.[0]?.trim() || !t?.[1]?.trim()) { console.error(`[${codigo}] falta habilidade ${id} #${i + 1}`); erros++; }
    else if (t[2] !== marca(h.en)) console.warn(`[${codigo}] habilidade desatualizada (o jogo mudou o texto): ${id} #${i + 1} ${h.en[0]}`);
  });
  traducoes[codigo] = tr;
}
if (erros) { console.error(`\n${erros} problema(s). Nada foi gerado.`); process.exit(1); }
const fichas = (codigo) => Object.fromEntries(Object.entries(FICHAS).map(([id, c]) => [id, {
  a: c.atributos, r: c.resistencias,
  h: c.habilidades.map((h, i) => [...(codigo === "pt-br" ? h.pt : codigo === "en" ? h.en : traducoes[codigo][id][i].slice(0, 2)), h.mana ?? null, h.recarga ?? null]),
}]));

const modelo = ler("src/modelo.html");
function pagina({ codigo, j }) {
  const lang = j._idioma.html_lang;
  const lista = idiomas.map((o) => `<li><a href="../${o.codigo}/" hreflang="${o.j._idioma.html_lang}" lang="${o.j._idioma.html_lang}" data-codigo="${o.codigo}"${o.codigo === codigo ? ' aria-current="page"' : ""}>${esc(o.j._idioma.nome)}</a></li>`).join("");
  const dados = JSON.stringify({ el: j.el, raridade: j.raridade, papel: j.papel, criatura: j.criatura, pet: j.pet, circulos: j.lista_circulos, ui: j.ui, ficha: j.ficha, fichas: fichas(codigo), forja: j.forja }).replace(/</g, "\\u003c");
  const especiais = {
    raiz: "../",
    // og:image e twitter:image precisam de endereço absoluto; sem "url" no site.json, caem para relativo
    url_img: temUrl ? url : "../",
    meta_url: temUrl ? `<meta property="og:url" content="${url}${codigo}/">\n` : "",
    html_lang: lang,
    og_locale: j._idioma.og_locale,
    nome_idioma: esc(j._idioma.curto),
    lista_idiomas: lista,
    alternativos: alternativos(codigo),
    fonte_extra: CJK[lang] ? `&family=${CJK[lang].replace(/ /g, "+")}:wght@400;700;900` : "",
    estilo_extra: estiloExtra(lang),
    botoes_finais: botoesFinais(j),
    redes: redes(j),
    dados,
    // árvore da conta: textos dela, nomes dos elementos e os Senhores na ordem dos Círculos
    dados_arvore: JSON.stringify({ a: j.arvore, el: j.el, senhores: j.lista_circulos.map((c) => c[4]) }).replace(/</g, "\\u003c"),
  };
  return modelo.replace(/\{\{([\w.]+)\}\}/g, (_, k) => {
    if (k in especiais) return especiais[k];
    const v = k.split(".").reduce((o, p) => (o == null ? o : o[p]), j);
    if (typeof v !== "string") throw new Error(`[${codigo}] o modelo usa {{${k}}}, que não existe no texto`);
    return esc(v);
  });
}

function raiz() {
  const codigos = idiomas.map((i) => i.codigo);
  const porBase = Object.fromEntries(idiomas.map(({ codigo }) => [codigo.split("-")[0], codigo]));
  const links = idiomas.map(({ codigo, j }) => `<li><a href="${codigo}/" hreflang="${j._idioma.html_lang}" lang="${j._idioma.html_lang}" data-codigo="${codigo}">${esc(j._idioma.nome)}</a></li>`).join("");
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Hell Tamed</title>
<meta property="og:title" content="Hell Tamed">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Hell Tamed">
${temUrl ? `<meta property="og:url" content="${url}">\n` : ""}<meta property="og:image" content="${temUrl ? url : ""}img/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${temUrl ? url : ""}img/og.jpg">
<meta name="theme-color" content="#101012">
<link rel="icon" href="img/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="256x256" href="img/icone-256.png">
<link rel="apple-touch-icon" href="img/apple-touch-icon.png">
${alternativos(null)}
<script>
(function(){var L=${JSON.stringify(codigos)},B=${JSON.stringify(porBase)},s=null;
try{s=localStorage.getItem("ht_idioma")}catch(e){}
if(L.indexOf(s)<0){s=null;var n=navigator.languages||[navigator.language||""];
for(var i=0;i<n.length&&!s;i++){var c=String(n[i]).toLowerCase();if(L.indexOf(c)>=0)s=c;else if(B[c.split("-")[0]])s=B[c.split("-")[0]]}}
location.replace((s||${JSON.stringify(config.padrao)})+"/"+location.hash)})();
</script>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#101012;color:#E3DDDD;font:16px/1.6 "Segoe UI",system-ui,sans-serif}main{text-align:center;padding:24px}img{width:min(320px,80vw)}ul{list-style:none;padding:0;display:flex;flex-wrap:wrap;justify-content:center;gap:8px;max-width:640px}a{display:block;padding:8px 14px;border:1px solid #ffffff30;border-radius:99px;color:inherit;text-decoration:none}a:hover{border-color:#F25D27}</style>
</head>
<body><main><img src="img/logo.png" alt="Hell Tamed"><ul>${links}</ul></main>
<script>document.querySelectorAll("a[data-codigo]").forEach(function(a){a.onclick=function(){try{localStorage.setItem("ht_idioma",a.dataset.codigo)}catch(e){}}})</script>
</body>
</html>
`;
}

for (const i of idiomas) {
  fs.mkdirSync(path.join(RAIZ, i.codigo), { recursive: true });
  fs.writeFileSync(path.join(RAIZ, i.codigo, "index.html"), pagina(i));
}
fs.writeFileSync(path.join(RAIZ, "index.html"), raiz());
console.log(`Gerado: index.html + ${idiomas.map((i) => i.codigo + "/").join(" ")}`);

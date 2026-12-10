// Copia do jogo os atributos base e as 4 habilidades de cada criatura para dados/criaturas.json.
// Uso: node importar-do-jogo.mjs "C:\Users\goeh\Documents\Helltamed"   (depois rode node gerar.mjs)
// So LE o jogo: data/characters/<id>.tres, data/skills/*.tres e data/idiomas/en.json (texto oficial em ingles).
// Criaturas: as que ja estao no site (lista C de src/modelo.html).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = path.dirname(fileURLToPath(import.meta.url));
const JOGO = process.argv[2];
if (!JOGO) { console.error('Uso: node importar-do-jogo.mjs "<pasta do jogo>"'); process.exit(1); }
const ler = (...p) => fs.readFileSync(path.join(JOGO, "data", ...p), "utf8").replace(/\r\n/g, "\n");
const EN = JSON.parse(ler("idiomas", "en.json")).textos;

const modelo = fs.readFileSync(path.join(RAIZ, "src", "modelo.html"), "utf8");
const ids = modelo.split("const C=`")[1].split("`")[0].split("\n").map((l) => l.split("|")[0]);

const texto = (t, k) => { const m = t.match(new RegExp(`^${k} = "((?:[^"\\\\]|\\\\.)*)"`, "m")); return m ? m[1].replace(/\\"/g, '"').replace(/\\n/g, "\n") : null; };
const numero = (t, k) => { const m = t.match(new RegExp(`^${k} = ([-\\d.]+)$`, "m")); return m ? Number(m[1]) : null; };
const recurso = (t) => t.split("\n[resource]\n")[1];
const ingles = (pt, onde) => { if (!EN[pt]) { console.warn(`sem ingles (${onde}): ${pt.slice(0, 60)}`); return pt; } return EN[pt]; };

const ATRIBUTOS = ["hp_max", "power", "speed", "defense", "crit_chance", "crit_damage", "penetration", "heal_power", "resist_efeitos", "lifesteal"];
const SLOTS = ["ataque_basico", "passiva", "perseguicao", "ativa"];
const criaturas = {};
for (const id of ids) {
  const t = ler("characters", `${id}.tres`);
  const r = recurso(t);
  const idStats = r.match(/^stats = SubResource\("([^"]+)"\)/m)[1];
  const bloco = t.split(`[sub_resource type="Resource" id="${idStats}"]`)[1].split("\n[")[0];
  const atributos = Object.fromEntries(ATRIBUTOS.map((k) => [k, numero(bloco, k)]).filter(([, v]) => v));
  const res = bloco.match(/resistencias = \{([^}]*)\}/);
  const resistencias = res ? Object.fromEntries([...res[1].matchAll(/"(\w+)": ([-\d.]+)/g)].map((m) => [m[1], Number(m[2])]).filter(([, v]) => v)) : {};
  const arquivos = Object.fromEntries([...t.matchAll(/path="res:\/\/data\/skills\/([^"]+)" id="([^"]+)"/g)].map((m) => [m[2], m[1]]));
  const habilidades = SLOTS.map((slot) => {
    const ref = r.match(new RegExp(`^${slot} = ExtResource\\("([^"]+)"\\)`, "m"))[1];
    const s = recurso(ler("skills", arquivos[ref]));
    const nome = texto(s, "nome"), desc = texto(s, "descricao");
    const h = { slot, pt: [nome, desc], en: [ingles(nome, id), ingles(desc, id)] };
    if (slot === "ativa") { h.mana = numero(s, "custo_mana"); h.recarga = numero(s, "cooldown"); }
    return h;
  });
  criaturas[id] = { atributos, resistencias, habilidades };
}
const saida = {
  _aviso: "GERADO por importar-do-jogo.mjs a partir dos dados do jogo. Nao edite a mao: rode o script de novo. Atributos sao os base, antes de raridade, nivel e equipamento.",
  criaturas,
};
fs.mkdirSync(path.join(RAIZ, "dados"), { recursive: true });
fs.writeFileSync(path.join(RAIZ, "dados", "criaturas.json"), JSON.stringify(saida, null, 1) + "\n");
console.log(`dados/criaturas.json: ${Object.keys(criaturas).length} criaturas`);

#!/usr/bin/env node
// Importa un write-up desde la bóveda de Obsidian al repo de la web.
//
//   npm run import -- "<ruta a la nota .md>" [--platform HTB|VulnHub|Otros] [--name nombre] [--draft] [--force]
//
// Copia la nota a src/content/ctf/<Plataforma>/<nombre>.md y SOLO las imágenes que la nota usa a
// esa misma carpeta (subcarpeta img/). No reescribe la sintaxis de Obsidian: de eso ya se encarga
// el build (![[img]] -> /ctf-img/..., [[wikilinks]], etc.). Si la nota no trae frontmatter, le
// añade una plantilla para que rellenes tags/dificultad.
//
// Por seguridad NO sobrescribe un .md ya presente en el repo (para no pisar ediciones que hayas
// hecho allí, como las tags): usa --force si quieres reemplazarlo. Las imágenes sí se actualizan.

import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const IMAGE_EXT = /\.(png|jpe?g|gif|webp|svg|avif)$/i;
const PLATFORMS = { htb: "HTB", vulnhub: "VulnHub", otros: "Otros", otras: "Otros" };
const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function fail(message) {
  console.error(`\n✖ ${message}\n`);
  process.exit(1);
}

// ---- argumentos ----------------------------------------------------------
const argv = process.argv.slice(2);
const flags = { draft: false, force: false };
const positional = [];
for (let i = 0; i < argv.length; i++) {
  const arg = argv[i];
  if (arg === "--draft") flags.draft = true;
  else if (arg === "--force") flags.force = true;
  else if (arg === "--platform") flags.platform = argv[++i];
  else if (arg === "--name") flags.name = argv[++i];
  else if (arg.startsWith("--")) fail(`Opción desconocida: ${arg}`);
  else positional.push(arg);
}

const notePath = positional[0] ? resolve(positional[0]) : undefined;
if (!notePath)
  fail('Falta la ruta de la nota. Ej: npm run import -- "E:\\hackking\\...\\Maquina.md"');
if (!existsSync(notePath) || !statSync(notePath).isFile())
  fail(`No existe el archivo: ${notePath}`);
if (!notePath.toLowerCase().endsWith(".md")) fail("La nota debe ser un archivo .md");

const noteDir = dirname(notePath);

// ---- plataforma ----------------------------------------------------------
const rawPlatform = (flags.platform ?? basename(noteDir)).toLowerCase();
const platform = PLATFORMS[rawPlatform];
if (!platform) {
  fail(
    `No sé a qué plataforma va "${flags.platform ?? basename(noteDir)}". ` +
      `Indica una con --platform: ${[...new Set(Object.values(PLATFORMS))].join(", ")}.`,
  );
}

// ---- nombre de salida ----------------------------------------------------
const rawName = flags.name ?? basename(notePath).replace(/\.md$/i, "");
// Quita una pseudo-extensión colgante ("PrisionBreak.py" -> "PrisionBreak").
const outName = (flags.name ? rawName : rawName.replace(/\.[a-z0-9]{1,4}$/i, "")).trim();
if (!outName) fail("El nombre de salida queda vacío; pásalo con --name.");

const contentDir = join(REPO_ROOT, "src", "content", "ctf", platform);
const imgDir = join(contentDir, "img");
const outFile = join(contentDir, `${outName}.md`);

// ---- leer e inspeccionar la nota ----------------------------------------
let body = readFileSync(notePath, "utf8")
  .replace(/^\uFEFF/, "")
  .replace(/\r\n/g, "\n");

// imágenes referenciadas: ![[nombre.png]] (embeds) y ![](ruta/x.png) (markdown)
const referenced = new Set();
for (const m of body.matchAll(/!\[\[([^\]\n|]+?)(?:\|[^\]\n]*)?\]\]/g)) referenced.add(m[1].trim());
for (const m of body.matchAll(/!\[[^\]]*\]\(\s*<?([^)>\s]+)>?/g))
  referenced.add(decodeURIComponent(m[1].trim()));

const images = [...referenced].filter((name) => IMAGE_EXT.test(name));

// ---- frontmatter ---------------------------------------------------------
let addedFrontmatter = false;
if (!/^---\n[\s\S]*?\n---(?:\n|$)/.test(body)) {
  const today = new Date().toISOString().slice(0, 10);
  const title = outName.replace(/[-_]/g, " ");
  const skeleton =
    `---\n` +
    `title: ${title}\n` +
    `date: ${today}\n` +
    `difficulty: \n` +
    `os: \n` +
    `tags: []\n` +
    `draft: ${flags.draft ? "true" : "false"}\n` +
    `---\n\n`;
  body = skeleton + body;
  addedFrontmatter = true;
}

// ---- escribir la nota ----------------------------------------------------
mkdirSync(contentDir, { recursive: true });
let wroteMd = true;
if (existsSync(outFile) && !flags.force) {
  wroteMd = false;
  console.warn(`• La nota ya existe en el repo, NO la sobrescribo (usa --force): ${rel(outFile)}`);
} else {
  writeFileSync(outFile, body, "utf8");
}

// ---- copiar las imágenes usadas -----------------------------------------
const copied = [];
const missing = [];
for (const name of images) {
  const bare = name.split(/[\\/]/).pop();
  const candidate = [join(noteDir, "img", bare), join(noteDir, bare), resolve(noteDir, name)].find(
    (p) => existsSync(p) && statSync(p).isFile(),
  );
  if (!candidate) {
    missing.push(bare);
    continue;
  }
  mkdirSync(imgDir, { recursive: true });
  copyFileSync(candidate, join(imgDir, bare));
  copied.push(bare);
}

// ---- resumen -------------------------------------------------------------
function rel(p) {
  return p.startsWith(REPO_ROOT) ? p.slice(REPO_ROOT.length + 1).replace(/\\/g, "/") : p;
}

console.log(`\n✓ Write-up importado`);
console.log(`  Plataforma : ${platform}`);
console.log(`  Nota       : ${rel(outFile)}${wroteMd ? "" : "  (sin cambios)"}`);
console.log(`  Imágenes   : ${copied.length} copiadas → ${rel(imgDir)}`);
if (missing.length) console.log(`  ⚠ No encontré: ${missing.join(", ")}`);
if (wroteMd && addedFrontmatter) {
  console.log(`\n  Le añadí frontmatter. Abre la nota y rellena: tags, difficulty, os.`);
  if (flags.draft)
    console.log(`  Está como draft: true → no saldrá publicada hasta que lo quites.`);
}
console.log(`\n  Siguiente: git add -A && git commit -m "write-up: ${outName}" && git push\n`);

// Build-time only (imported from vite.config.ts). Reads src/content/ctf, lists the pages to
// prerender and copies the images the published write-ups use to public/ctf-img/.
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { assetFileName, IMAGE_EXTENSIONS, platformId } from "./ctf-paths";
import { parseMarkdownWriteup, type MarkdownWriteup } from "./markdown-writeup";

const CONTENT_DIR = "src/content/ctf";
const OUTPUT_DIR = "public/ctf-img";

function walk(dir: string, prefix = ""): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name.startsWith(".")) return [];
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    return entry.isDirectory() ? walk(join(dir, entry.name), relative) : [relative];
  });
}

export function loadCtfContent(root = process.cwd()) {
  const base = join(root, CONTENT_DIR);
  const output = join(root, OUTPUT_DIR);
  rmSync(output, { recursive: true, force: true });
  if (!existsSync(base))
    return { writeups: [] as MarkdownWriteup[], pages: [] as { path: string }[] };

  const files = walk(base);
  const images = new Map<string, string>(); // "<platform>/<asset-name>" -> source file
  for (const file of files.filter((name) => IMAGE_EXTENSIONS.test(name))) {
    const parts = file.split("/");
    const platform = platformId(parts.length > 1 ? (parts[0] ?? "") : "");
    const key = `${platform}/${assetFileName(file)}`;
    if (images.has(key)) console.warn(`[ctf] imagen repetida (se usa la primera): ${file}`);
    else images.set(key, join(base, file));
  }

  const writeups: MarkdownWriteup[] = [];
  for (const file of files.filter((name) => /\.(md|markdown)$/i.test(name))) {
    const writeup = parseMarkdownWriteup(file, readFileSync(join(base, file), "utf8"));
    if (!writeup || writeup.draft) continue;
    writeups.push(writeup);
    for (const match of writeup.markdown.matchAll(/\]\(\/ctf-img\/([^/]+)\/([^)\s"]+)/g)) {
      const key = `${match[1]}/${match[2]}`;
      const source = images.get(key);
      if (!source) {
        console.warn(`[ctf] ${file}: no encuentro la imagen "${match[2]}"`);
        continue;
      }
      const target = join(output, key);
      mkdirSync(dirname(target), { recursive: true });
      copyFileSync(source, target);
    }
  }

  const pages = writeups.map((writeup) => ({ path: `/ctf/${writeup.platform}/${writeup.slug}/` }));
  return { writeups, pages: [...new Map(pages.map((page) => [page.path, page])).values()] };
}

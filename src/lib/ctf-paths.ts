// Pure helpers shared by the app and by vite.config.ts (no Node APIs, no "@/" imports).

export const IMAGE_EXTENSIONS = /\.(png|jpe?g|gif|webp|svg|avif)$/i;

export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const PLATFORM_LABELS: Record<string, string> = {
  htb: "HTB",
  vulnhub: "VulnHub",
  otros: "Otros",
};
export const PLATFORM_ORDER = ["htb", "vulnhub", "otros"];

/** Folder name -> stable id. "Otras" and "Otros" are the same platform. */
export function platformId(folder: string): string {
  const id = slugify(folder);
  return !id || id === "otras" ? "otros" : id;
}

export function platformLabel(id: string): string {
  return PLATFORM_LABELS[id] ?? id.charAt(0).toUpperCase() + id.slice(1);
}

/** "Pasted image 2026.PNG" -> "pasted-image-2026.png" (safe for URLs). */
export function assetFileName(name: string): string {
  const base = name.split(/[\\/]/).at(-1) ?? name;
  const dot = base.lastIndexOf(".");
  const stem = dot > 0 ? base.slice(0, dot) : base;
  const ext = dot > 0 ? base.slice(dot).toLowerCase() : "";
  return `${slugify(stem) || "imagen"}${ext}`;
}

export function assetUrl(platform: string, name: string): string {
  return `/ctf-img/${platform}/${assetFileName(name)}`;
}

const IMAGE_EMBED = /!\[\[([^\]\n|]+?)(?:\|([^\]\n]*))?\]\]/g;
const MD_IMAGE = /!\[([^\]]*)\]\((<[^>\n]+>|[^)\s]+)((?:\s+"[^"]*")?)\)/g;
const WIKILINK = /\[\[([^\]\n|#]+)(?:#[^\]\n|]*)?(?:\|([^\]\n]+))?\]\]/g;
const EXTERNAL = /^(?:[a-z][a-z0-9+.-]*:|\/|#)/i;

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function transformText(text: string, platform: string): string {
  return text
    .replace(IMAGE_EMBED, (_match, target: string, option?: string) => {
      const name = target.trim();
      if (!IMAGE_EXTENSIONS.test(name)) return "";
      const custom = option?.trim();
      const alt = custom && !/^\d+(?:x\d+)?$/.test(custom) ? custom : "Captura";
      return `![${alt}](${assetUrl(platform, name)})`;
    })
    .replace(MD_IMAGE, (match, alt: string, url: string, title: string) => {
      const raw = url.startsWith("<") ? url.slice(1, -1) : url;
      if (EXTERNAL.test(raw)) return match;
      const name = safeDecode(raw);
      if (!IMAGE_EXTENSIONS.test(name)) return match;
      return `![${alt}](${assetUrl(platform, name)}${title})`;
    })
    .replace(WIKILINK, (_match, target: string, label?: string) => (label ?? target).trim());
}

/**
 * Converts Obsidian syntax to standard Markdown: ![[img.png]] embeds, relative image paths
 * and [[wikilinks]]. Fenced code and `inline code` are left untouched, so bash tests such as
 * `[[ -f file ]]` survive.
 */
export function transformObsidianMarkdown(markdown: string, platform: string): string {
  let fence: string | undefined;
  return markdown
    .split("\n")
    .map((line) => {
      const marker = /^\s*(`{3,}|~{3,})/.exec(line)?.[1];
      if (fence) {
        if (marker && marker[0] === fence[0] && marker.length >= fence.length) fence = undefined;
        return line;
      }
      if (marker) {
        fence = marker;
        return line;
      }
      return line
        .split(/(`[^`]*`)/)
        .map((part, index) => (index % 2 === 1 ? part : transformText(part, platform)))
        .join("");
    })
    .join("\n");
}

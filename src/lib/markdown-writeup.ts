import { parse } from "yaml";
import { platformId, platformLabel, slugify, transformObsidianMarkdown } from "./ctf-paths";

export interface MarkdownWriteup {
  platform: string;
  platformLabel: string;
  slug: string;
  title: string;
  date?: string | undefined;
  difficulty?: string | undefined;
  os?: string | undefined;
  summary?: string | undefined;
  tags: string[];
  draft: boolean;
  markdown: string;
}

/**
 * @param relativePath path inside src/content/ctf, e.g. "HTB/Handler.md". The first folder is
 * the platform; files outside any folder go to "Otros".
 */
export function parseMarkdownWriteup(
  relativePath: string,
  source: string,
): MarkdownWriteup | undefined {
  const normalized = (source.charCodeAt(0) === 0xfeff ? source.slice(1) : source).replace(
    /\r\n/g,
    "\n",
  );
  if (!normalized.trim()) return undefined;

  const segments = relativePath.split("/").filter(Boolean);
  const filename = segments.at(-1) ?? "";
  const platform = platformId(segments.length > 1 ? (segments[0] ?? "") : "");
  const basename = filename.replace(/\.(md|markdown)$/i, "");
  const slug = slugify(basename);
  if (!slug) return undefined;

  const frontmatter = normalized.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
  let metadata: Record<string, unknown> = {};
  let body = normalized;
  if (frontmatter) {
    try {
      const parsed: unknown = parse(frontmatter[1] ?? "");
      if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) {
        metadata = parsed as Record<string, unknown>;
      }
      body = normalized.slice(frontmatter[0].length);
    } catch {
      // Preserve the original document if its optional metadata is malformed.
    }
  }

  const text = (value: unknown) =>
    typeof value === "string" && value.trim()
      ? value.trim()
      : typeof value === "number"
        ? String(value)
        : undefined;
  const rawTags = metadata["tags"];
  const tags = (
    Array.isArray(rawTags) ? rawTags : typeof rawTags === "string" ? rawTags.split(/[,\s]+/) : []
  )
    .map((tag) => String(tag).trim().replace(/^#/, ""))
    .filter(Boolean);
  const date = text(metadata["date"]);

  return {
    platform,
    platformLabel: platformLabel(platform),
    slug,
    title: text(metadata["title"]) ?? basename.replace(/[-_]/g, " "),
    date: date && /^\d{4}-\d{2}-\d{2}/.test(date) ? date.slice(0, 10) : undefined,
    difficulty: text(metadata["difficulty"]),
    os: text(metadata["os"]),
    summary: text(metadata["summary"]),
    tags,
    draft: metadata["draft"] === true,
    markdown: transformObsidianMarkdown(body, platform),
  };
}

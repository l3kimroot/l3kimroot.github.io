import { slugify } from "./ctf-paths";

export interface TocHeading {
  id: string;
  text: string;
  level: number;
}

/**
 * Extracts the ATX headings (`#`, `##`, `###`) of a write-up to build its table of contents.
 * Fenced code blocks are skipped so a `# comment` inside bash never becomes a heading, and the
 * ids are deduplicated in document order so they match the ids assigned while rendering.
 */
export function extractHeadings(markdown: string): TocHeading[] {
  const headings: TocHeading[] = [];
  const used = new Map<string, number>();
  let fence: string | undefined;

  for (const line of markdown.split("\n")) {
    const marker = /^\s*(`{3,}|~{3,})/.exec(line)?.[1];
    if (fence) {
      if (marker && marker[0] === fence[0] && marker.length >= fence.length) fence = undefined;
      continue;
    }
    if (marker) {
      fence = marker;
      continue;
    }

    const heading = /^(#{1,3})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!heading) continue;

    const level = heading[1]?.length ?? 1;
    const text = (heading[2] ?? "")
      .replace(/`([^`]*)`/g, "$1")
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/\*([^*]+)\*/g, "$1")
      .replace(/_([^_]+)_/g, "$1")
      .replace(/==([^=]+)==/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .trim();
    if (!text) continue;

    const base = slugify(text) || "seccion";
    const count = used.get(base) ?? 0;
    used.set(base, count + 1);
    headings.push({ id: count === 0 ? base : `${base}-${count}`, text, level });
  }

  return headings;
}

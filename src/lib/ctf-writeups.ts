import { PLATFORM_ORDER } from "@/lib/ctf-paths";
import { parseMarkdownWriteup, type MarkdownWriteup } from "@/lib/markdown-writeup";

// Content is bundled by Vite, so reading articles never requires a runtime filesystem.
const files = import.meta.glob<string>("/src/content/ctf/**/*.{md,markdown}", {
  query: "?raw",
  import: "default",
  eager: true,
});

const platformRank = (id: string) => {
  const index = PLATFORM_ORDER.indexOf(id);
  return index === -1 ? PLATFORM_ORDER.length : index;
};

export const ctfWriteups: MarkdownWriteup[] = Object.entries(files)
  .map(([path, source]) => parseMarkdownWriteup(path.replace("/src/content/ctf/", ""), source))
  .filter((writeup): writeup is MarkdownWriteup => writeup !== undefined && !writeup.draft)
  .sort(
    (a, b) =>
      platformRank(a.platform) - platformRank(b.platform) ||
      a.platform.localeCompare(b.platform) ||
      (b.date ?? "").localeCompare(a.date ?? "") ||
      a.title.localeCompare(b.title, "es"),
  );

export const ctfPlatforms = ctfWriteups.reduce<{ id: string; label: string; count: number }[]>(
  (list, writeup) => {
    const found = list.find((item) => item.id === writeup.platform);
    if (found) found.count += 1;
    else list.push({ id: writeup.platform, label: writeup.platformLabel, count: 1 });
    return list;
  },
  [],
);

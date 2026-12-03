import { describe, expect, it } from "vitest";
import { assetFileName, transformObsidianMarkdown } from "@/lib/ctf-paths";
import { parseMarkdownWriteup } from "@/lib/markdown-writeup";

describe("Markdown write-ups", () => {
  it("reads a plain Markdown document without requiring metadata", () => {
    const source = "# Reconocimiento\n\n```bash\nnmap -sV 10.10.10.1\n```\n";
    const result = parseMarkdownWriteup("HTB/Maquina Prueba.md", source);
    expect(result?.title).toBe("Maquina Prueba");
    expect(result?.slug).toBe("maquina-prueba");
    expect(result?.platform).toBe("htb");
    expect(result?.platformLabel).toBe("HTB");
    expect(result?.markdown).toBe(source);
  });

  it("reads optional YAML metadata and keeps the Markdown body intact", () => {
    const body = "# Enumeración\n\n| Puerto | Servicio |\n| --- | --- |\n| 22 | SSH |\n";
    const result = parseMarkdownWriteup(
      "VulnHub/Máquina_Prueba.markdown",
      `---\ntitle: Máquina de prueba\nos: Linux\ndifficulty: Fácil\ndate: 2026-12-02\ntags: [web, "#sqli"]\nsummary: Resumen\n---\n${body}`,
    );
    expect(result).toEqual({
      platform: "vulnhub",
      platformLabel: "VulnHub",
      slug: "maquina-prueba",
      title: "Máquina de prueba",
      os: "Linux",
      difficulty: "Fácil",
      date: "2026-12-02",
      summary: "Resumen",
      tags: ["web", "sqli"],
      draft: false,
      markdown: body,
    });
  });

  it("ignores empty Markdown files", () => {
    expect(parseMarkdownWriteup("HTB/empty.md", " \n")).toBeUndefined();
  });

  it("uses the filename when no title is supplied", () => {
    expect(parseMarkdownWriteup("HTB/my-machine.md", "# Reconocimiento")?.title).toBe("my machine");
  });

  it("treats Otras as Otros and loose files as Otros", () => {
    expect(parseMarkdownWriteup("Otras/PrisionBreak.py.md", "texto")?.platform).toBe("otros");
    expect(parseMarkdownWriteup("PrisionBreak.py.md", "texto")?.slug).toBe("prisionbreak-py");
    expect(parseMarkdownWriteup("Otras/x.md", "texto")?.platformLabel).toBe("Otros");
  });

  it("marks drafts", () => {
    expect(parseMarkdownWriteup("HTB/x.md", "---\ndraft: true\n---\ntexto")?.draft).toBe(true);
  });
});

describe("Obsidian syntax", () => {
  it("turns image embeds with spaces into safe URLs", () => {
    expect(assetFileName("Pasted image 20261202015949.PNG")).toBe(
      "pasted-image-20261202015949.png",
    );
    expect(transformObsidianMarkdown("![[Pasted image 20261202015949.png]]", "otros")).toBe(
      "![Captura](/ctf-img/otros/pasted-image-20261202015949.png)",
    );
  });

  it("accepts a width or alt text after the pipe", () => {
    expect(transformObsidianMarkdown("![[a b.png|400]]", "htb")).toBe(
      "![Captura](/ctf-img/htb/a-b.png)",
    );
    expect(transformObsidianMarkdown("![[a b.png|Panel de login]]", "htb")).toBe(
      "![Panel de login](/ctf-img/htb/a-b.png)",
    );
  });

  it("rewrites relative standard image paths but not external ones", () => {
    expect(transformObsidianMarkdown("![x](img/Mi%20foto.png)", "htb")).toBe(
      "![x](/ctf-img/htb/mi-foto.png)",
    );
    expect(transformObsidianMarkdown("![x](https://example.com/a.png)", "htb")).toBe(
      "![x](https://example.com/a.png)",
    );
  });

  it("turns wikilinks into plain text", () => {
    expect(transformObsidianMarkdown("Ver [[Otra nota]] y [[nota#parte|esto]].", "htb")).toBe(
      "Ver Otra nota y esto.",
    );
  });

  it("does not touch code, so bash tests with [[ ]] survive", () => {
    const code = "```bash\nif [[ -f ![[x.png]] ]]; then echo ok; fi\n```\nUsa `[[ -z $a ]]` aquí.";
    expect(transformObsidianMarkdown(code, "htb")).toBe(code);
  });
});

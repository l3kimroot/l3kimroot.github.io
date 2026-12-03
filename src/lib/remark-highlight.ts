// Obsidian-style ==highlight== support: turns the marked text into a <mark> element.
interface MdNode {
  type: string;
  value?: string;
  children?: MdNode[];
  data?: Record<string, unknown>;
}

const HIGHLIGHT = /==(?=\S)([^=\n]+?)(?<=\S)==/g;

function split(node: MdNode): MdNode[] {
  const value = node.value ?? "";
  const parts: MdNode[] = [];
  let last = 0;
  for (const match of value.matchAll(HIGHLIGHT)) {
    const index = match.index ?? 0;
    if (index > last) parts.push({ type: "text", value: value.slice(last, index) });
    parts.push({
      type: "emphasis",
      data: { hName: "mark" },
      children: [{ type: "text", value: match[1] ?? "" }],
    });
    last = index + match[0].length;
  }
  if (parts.length === 0) return [node];
  if (last < value.length) parts.push({ type: "text", value: value.slice(last) });
  return parts;
}

function walk(node: MdNode) {
  if (!node.children) return;
  node.children = node.children.flatMap((child) => {
    if (child.type === "text") return split(child);
    if (child.type !== "code" && child.type !== "inlineCode") walk(child);
    return [child];
  });
}

export function remarkHighlight() {
  return (tree: MdNode) => walk(tree);
}

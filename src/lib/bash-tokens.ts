export type TokenKind = "cmd" | "flag" | "str" | "var" | "num" | "path" | "op" | "com" | "prompt";
export interface Token {
  text: string;
  kind?: TokenKind | undefined;
}

export const SHELL_LANGUAGES = new Set(["bash", "sh", "shell", "zsh", "console", "shellsession"]);

const PATTERN = new RegExp(
  [
    String.raw`(?<com>(?:^|(?<=\s))#.*$)`,
    String.raw`(?<str>"(?:[^"\\]|\\.)*"|'[^']*')`,
    String.raw`(?<var>\$\{?[A-Za-z_]\w*\}?|\$\(|\$\d)`,
    String.raw`(?<op>\|\||&&|[|;&<>]+)`,
    String.raw`(?<flag>(?<=^|\s)--?[A-Za-z][\w-]*)`,
    String.raw`(?<num>\b\d{1,3}(?:\.\d{1,3}){3}(?::\d+)?\b|\b\d+\b)`,
    String.raw`(?<path>(?<=^|\s)(?:~|\.{1,2})?\/[^\s"'|;&<>]*)`,
    String.raw`(?<word>[^\s|;&<>"'$]+)`,
  ].join("|"),
  "g",
);

export function tokenizeShellLine(line: string): Token[] {
  const tokens: Token[] = [];
  let rest = line;
  const prompt = /^(\s*)(\$ )/.exec(line);
  if (prompt) {
    tokens.push({ text: prompt[1] ?? "" }, { text: prompt[2] ?? "", kind: "prompt" });
    rest = line.slice(prompt[0].length);
  }

  let expectCommand = true;
  let last = 0;
  PATTERN.lastIndex = 0;
  for (const match of rest.matchAll(PATTERN)) {
    const index = match.index ?? 0;
    if (index > last) tokens.push({ text: rest.slice(last, index) });
    last = index + match[0].length;
    const groups = match.groups ?? {};
    if (groups["com"]) tokens.push({ text: match[0], kind: "com" });
    else if (groups["str"]) {
      tokens.push({ text: match[0], kind: "str" });
      expectCommand = false;
    } else if (groups["var"]) {
      tokens.push({ text: match[0], kind: "var" });
      expectCommand = match[0] === "$(";
    } else if (groups["op"]) {
      tokens.push({ text: match[0], kind: "op" });
      expectCommand = /[|;&]/.test(match[0]);
    } else if (groups["flag"]) tokens.push({ text: match[0], kind: "flag" });
    else if (groups["num"]) {
      tokens.push({ text: match[0], kind: "num" });
      expectCommand = false;
    } else if (groups["path"] && !expectCommand) tokens.push({ text: match[0], kind: "path" });
    else {
      if (expectCommand) {
        tokens.push({ text: match[0], kind: "cmd" });
        expectCommand = match[0] === "sudo" || match[0] === "time" || /^\w+=/.test(match[0]);
      } else tokens.push({ text: match[0], kind: groups["path"] ? "path" : undefined });
    }
  }
  if (last < rest.length) tokens.push({ text: rest.slice(last) });
  return tokens;
}

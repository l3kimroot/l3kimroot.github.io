import { Check, Copy } from "lucide-react";
import { SHELL_LANGUAGES, tokenizeShellLine } from "@/lib/bash-tokens";
import { Children, isValidElement, useState, type ReactElement, type ReactNode } from "react";

function toText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(toText).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return toText(node.props.children);
  return "";
}

export function CodeBlock({ children }: { children?: ReactNode }) {
  const [copied, setCopied] = useState(false);
  const code = Children.toArray(children)[0] as ReactElement<{ className?: string }> | undefined;
  const language = /language-([\w+-]+)/.exec(code?.props?.className ?? "")?.[1] ?? "text";
  const text = toText(children).replace(/\n$/, "");

  const copy = () => {
    void navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    });
  };

  return (
    <div className="code-block">
      <div className="flex items-center justify-between border-b border-border px-4 py-2 font-mono text-[0.65rem] uppercase tracking-[0.18em] text-faint">
        <span>{language}</span>
        <button
          type="button"
          onClick={copy}
          aria-label="Copiar código"
          className="inline-flex items-center gap-1.5 uppercase transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-neon"
        >
          {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
          {copied ? "Copiado" : "Copiar"}
        </button>
      </div>
      <pre>
        {SHELL_LANGUAGES.has(language) ? (
          <code>
            {text.split("\n").map((line, i) => (
              <span key={i} className="block min-h-[1lh]">
                {tokenizeShellLine(line).map((token, j) => (
                  <span key={j} className={token.kind ? `tok-${token.kind}` : undefined}>
                    {token.text}
                  </span>
                ))}
              </span>
            ))}
          </code>
        ) : (
          children
        )}
      </pre>
    </div>
  );
}

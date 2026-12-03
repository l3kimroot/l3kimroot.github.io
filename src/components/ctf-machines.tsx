import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import type { MarkdownWriteup } from "@/lib/markdown-writeup";
import { tagColor } from "@/lib/tag-color";

function Tag({ label }: { label: string }) {
  const color = tagColor(label);
  return (
    <span
      className="rounded-full border px-2.5 py-0.5 font-mono text-[0.68rem] leading-none"
      style={{ color: color.text, backgroundColor: color.background, borderColor: color.border }}
    >
      {label}
    </span>
  );
}

export function CtfMachines({
  platform,
  machines,
}: {
  platform: string;
  machines: MarkdownWriteup[];
}) {
  if (machines.length === 0) {
    return (
      <div className="border-y border-border py-10">
        <p className="font-mono text-sm text-muted-foreground">
          Todavía no hay máquinas en esta plataforma. Próximamente.
        </p>
      </div>
    );
  }

  return (
    <div className="border-t border-border">
      {machines.map((machine, index) => (
        <Link
          key={machine.slug}
          to="/ctf/$platform/$slug"
          params={{ platform, slug: machine.slug }}
          className="group block border-b border-border py-7 transition-colors hover:border-neon/40 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon"
        >
          <div className="flex items-start gap-5 md:gap-8">
            <span className="mt-1 shrink-0 font-mono text-xs text-faint">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-4">
                <h2 className="break-words text-xl font-light text-foreground transition-colors group-hover:text-neon md:text-2xl">
                  {machine.title}
                </h2>
                <ArrowUpRight
                  aria-hidden="true"
                  className="mt-1 h-5 w-5 shrink-0 text-neon transition-transform motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:translate-x-1"
                />
              </div>
              {[machine.os, machine.difficulty, machine.date].some(Boolean) && (
                <p className="mt-2 font-mono text-xs text-muted-foreground">
                  {[machine.os, machine.difficulty, machine.date].filter(Boolean).join(" / ")}
                </p>
              )}
              {machine.tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {machine.tags.map((tag) => (
                    <Tag key={tag} label={tag} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}

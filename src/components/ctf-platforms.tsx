import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { PLATFORM_ORDER, platformLabel } from "@/lib/ctf-paths";
import { ctfWriteups } from "@/lib/ctf-writeups";

const DESCRIPTIONS: Record<string, string> = {
  htb: "Hack The Box",
  vulnhub: "Máquinas descargables",
  otros: "Otros retos y laboratorios",
};

function count(platform: string) {
  return ctfWriteups.filter((writeup) => writeup.platform === platform).length;
}

export function CtfPlatforms() {
  const platforms = PLATFORM_ORDER.map((id) => ({
    id,
    label: platformLabel(id),
    description: DESCRIPTIONS[id] ?? "",
    total: count(id),
  }));

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="eyebrow mb-5">Laboratorios</p>
          <h1 className="text-3xl font-light text-foreground md:text-4xl">
            <span className="text-neon">CTF</span>
          </h1>
        </div>
        <p className="font-mono text-xs text-faint">
          {String(ctfWriteups.length).padStart(2, "0")} write-ups
        </p>
      </div>

      <p className="mb-9 font-mono text-xs text-faint">
        <span className="ctf-accent">l3kimroot@kali</span>
        <span className="text-muted-foreground">:~/ctf</span>$ ls — elige un objetivo
        <span
          aria-hidden="true"
          className="ctf-caret ml-2 inline-block h-3 w-1.5 translate-y-0.5 animate-pulse align-middle"
        />
      </p>

      <div className="border-t border-border">
        {platforms.map((platform, index) => {
          const meta = (
            <span className="shrink-0 font-mono text-xs text-faint">
              {platform.total === 0
                ? "próximamente"
                : `${platform.total} ${platform.total === 1 ? "máquina" : "máquinas"}`}
            </span>
          );

          if (platform.total === 0) {
            return (
              <div
                key={platform.id}
                aria-disabled="true"
                className="flex items-center gap-5 border-b border-border py-8 opacity-45 md:gap-8"
              >
                <span className="shrink-0 font-mono text-xs text-faint">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-2xl font-light text-foreground md:text-3xl">
                    {platform.label}
                  </h2>
                  <p className="mt-2 font-mono text-xs text-muted-foreground">
                    {platform.description}
                  </p>
                </div>
                {meta}
              </div>
            );
          }

          return (
            <Link
              key={platform.id}
              to="/ctf/$platform"
              params={{ platform: platform.id }}
              className="group flex items-center gap-5 border-b border-border py-8 transition-colors hover:border-neon/40 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon md:gap-8"
            >
              <span className="shrink-0 font-mono text-xs text-faint">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-2xl font-light text-foreground transition-colors group-hover:text-neon md:text-3xl">
                  {platform.label}
                </h2>
                <p className="mt-2 font-mono text-xs text-muted-foreground">
                  {platform.description}
                </p>
              </div>
              {meta}
              <ArrowUpRight
                aria-hidden="true"
                className="h-5 w-5 shrink-0 text-neon transition-transform motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:translate-x-1"
              />
            </Link>
          );
        })}
      </div>
    </div>
  );
}

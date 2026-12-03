import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { CtfMachines } from "@/components/ctf-machines";
import { Button } from "@/components/ui/button";
import { PLATFORM_ORDER, platformLabel } from "@/lib/ctf-paths";
import { ctfWriteups } from "@/lib/ctf-writeups";

export const Route = createFileRoute("/ctf/$platform/")({
  loader: ({ params }) => {
    if (!PLATFORM_ORDER.includes(params.platform)) throw notFound();
    return {
      platform: params.platform,
      label: platformLabel(params.platform),
      machines: ctfWriteups.filter((writeup) => writeup.platform === params.platform),
    };
  },
  head: ({ loaderData }) => {
    const title = `${loaderData?.label ?? "CTF"} — Write-ups de l3kimroot`;
    return {
      meta: [
        { title },
        {
          name: "description",
          content: `Máquinas de ${loaderData?.label ?? "CTF"} resueltas por l3kimroot, con sus técnicas y etiquetas.`,
        },
        { property: "og:title", content: title },
        { property: "og:type", content: "website" },
      ],
    };
  },
  component: PlatformPage,
  notFoundComponent: () => (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-start justify-center gap-6 px-8">
      <p className="eyebrow">CTF</p>
      <h1 className="text-3xl font-light">Plataforma no encontrada</h1>
      <Button variant="link" asChild className="px-0">
        <Link to="/ctf">
          <ArrowLeft />
          Volver a CTF
        </Link>
      </Button>
    </main>
  ),
});

function PlatformPage() {
  const { platform, label, machines } = Route.useLoaderData();

  return (
    <div className="writeup-theme relative isolate flex min-h-screen flex-col">
      <div aria-hidden="true" className="writeup-bg writeup-grain" />
      <header>
        <div className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-8 py-4">
          <Link to="/" className="text-sm">
            Mikel <span className="neon-text">Olabe</span>
          </Link>
          <nav aria-label="Secciones" className="flex items-center gap-6 text-xs">
            <Link to="/" className="text-muted-foreground transition-colors hover:text-foreground">
              Portfolio
            </Link>
            <Link
              to="/ctf"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              CTF
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-8 pb-24 pt-16 md:pt-24">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="eyebrow mb-5">
              <Link to="/ctf" className="transition-colors hover:text-foreground">
                CTF
              </Link>{" "}
              / Plataforma
            </p>
            <h1 className="text-3xl font-light text-foreground md:text-4xl">
              <span className="text-neon">{label}</span>
            </h1>
          </div>
          <p className="font-mono text-xs text-faint">
            {String(machines.length).padStart(2, "0")}{" "}
            {machines.length === 1 ? "máquina" : "máquinas"}
          </p>
        </div>

        <p className="mb-9 font-mono text-xs text-faint">
          <span className="ctf-accent">l3kimroot@kali</span>
          <span className="text-muted-foreground">:~/ctf/{platform}</span>$ ls
          <span
            aria-hidden="true"
            className="ctf-caret ml-2 inline-block h-3 w-1.5 translate-y-0.5 animate-pulse align-middle"
          />
        </p>

        <CtfMachines platform={platform} machines={machines} />

        <div className="mt-10">
          <Button
            variant="ghost"
            asChild
            className="px-0 text-muted-foreground hover:bg-transparent hover:text-foreground"
          >
            <Link to="/ctf">
              <ArrowLeft />
              Todas las plataformas
            </Link>
          </Button>
        </div>
      </main>

      <footer className="mx-auto flex w-full max-w-6xl justify-between px-8 py-10 text-xs text-faint">
        <span>© {new Date().getFullYear()} l3kimroot</span>
        <span>Pamplona</span>
      </footer>
    </div>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { CtfPlatforms } from "@/components/ctf-platforms";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/ctf/")({
  head: () => ({
    meta: [
      { title: "CTF — Write-ups de l3kimroot" },
      {
        name: "description",
        content:
          "Write-ups de CTF de l3kimroot: máquinas de Hack The Box, VulnHub y otros laboratorios, con reconocimiento, explotación y escalada de privilegios.",
      },
      { property: "og:title", content: "CTF — Write-ups de l3kimroot" },
      {
        property: "og:description",
        content: "La colección de write-ups de CTF de l3kimroot.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CtfPage,
});

function CtfPage() {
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
            <Link to="/ctf" aria-current="page" className="text-neon">
              CTF
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-8 pb-24 pt-16 md:pt-24">
        <CtfPlatforms />
        <div className="mt-10">
          <Button
            variant="ghost"
            asChild
            className="px-0 text-muted-foreground hover:bg-transparent hover:text-foreground"
          >
            <Link to="/">
              <ArrowLeft />
              Volver al portfolio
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

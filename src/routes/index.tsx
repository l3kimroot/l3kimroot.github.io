import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "l3kimroot — Seguridad ofensiva" },
      {
        name: "description",
        content:
          "Portfolio de l3kimroot en Pamplona Iruñea. Hallazgos en entornos reales y write-ups de CTF.",
      },
      { property: "og:title", content: "l3kimroot — Seguridad ofensiva" },
      {
        property: "og:description",
        content: "Hallazgos en entornos reales y write-ups de CTF por l3kimroot.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const BANNER = ` ██▓     ██ ▄█▀ ██▓ ███▄ ▄███▓ ██▀███   ▒█████   ▒█████  ▄▄▄█████▓
▓██▒     ██▄█▒ ▓██▒▓██▒▀█▀ ██▒▓██ ▒ ██▒▒██▒  ██▒▒██▒  ██▒▓  ██▒ ▓▒
▒██░    ▓███▄░ ▒██▒▓██    ▓██░▓██ ░▄█ ▒▒██░  ██▒▒██░  ██▒▒ ▓██░ ▒░
▒██░    ▓██ █▄ ░██░▒██    ▒██ ▒██▀▀█▄  ▒██   ██░▒██   ██░░ ▓██▓ ░ 
░██████▒▒██▒ █▄░██░▒██▒   ░██▒░██▓ ▒██▒░ ████▓▒░░ ████▓▒░  ▒██▒ ░ 
░ ▒░▓  ░▒ ▒▒ ▓▒░▓  ░ ▒░   ░  ░░ ▒▓ ░▒▓░░ ▒░▒░▒░ ░ ▒░▒░▒░   ▒ ░░   
░ ░ ▒  ░░ ░▒ ▒░ ▒ ░░  ░      ░  ░▒ ░ ▒░  ░ ▒ ▒░   ░ ▒ ▒░     ░    
  ░ ░   ░ ░░ ░  ▒ ░░      ░     ░░   ░ ░ ░ ░ ▒  ░ ░ ░ ▒    ░      
    ░  ░░  ░    ░         ░      ░         ░ ░      ░ ░`;

const WRITEUPS = "https://two-writers.vercel.app/";
const XSS_WRITEUP = "https://two-writers.vercel.app/writeups/cluttr.skdevonline.in";
const OAUTH_WRITEUP = "https://rootnotes.vercel.app/writeups/Improper%20Authorization";

const CVE_WRITEUP = "https://rootnotes.vercel.app/writeups/peazip-os-command-injection";
const CVE_NVD = "https://nvd.nist.gov/vuln/detail/CVE-2026-105050";
const CVE_COAUTHOR = "https://iraitzaristi.github.io";

const findings = [
  {
    title: "OAuth DCR → Account Takeover",
    full: "OAuth Dynamic Client Registration sin autenticar → Account Takeover",
    desc: "Registro de cliente OAuth malicioso sin autenticación permite capturar el código de autorización una vez la víctima aprueba el consentimiento, obteniendo tokens con PII y rol de usuario.",
    tags: ["OAuth", "Account Takeover"],
    status: "Pendiente",
    href: OAUTH_WRITEUP,
    file: "oauth-dcr-ato.pdf",
    kind: "OAuth DCR sin autenticar",
    impact: "Account Takeover",
    category: "Autenticación",
    headline: "OAuth DCR abierto: cualquiera registra una app y roba tu cuenta",
    cmd: "./report --id 01",
    cmdArg: " --class oauth-dcr",
    lines: [
      ["class", "Dynamic Client Registration"],
      ["auth", "sin autenticar"],
      ["vector", "consentimiento robado → código de autorización"],
      ["tokens", "PII + rol de usuario"],
      ["impact", "Account Takeover"],
    ] as [string, string][],
  },
  {
    title: "Stored XSS → Account Takeover",
    full: "Stored XSS con ejecución automática → Account Takeover",
    desc: "Atributo de imagen sin escapar en un parser de contenido permite inyectar un manejador de evento que se ejecuta sin clic; la cookie de sesión sin HttpOnly filtra el JWT completo.",
    tags: ["Stored XSS", "Account Takeover"],
    status: "Resuelto",
    href: XSS_WRITEUP,
    file: "stored-xss-ato.pdf",
    kind: "Stored XSS sin interacción",
    impact: "Account Takeover",
    category: "Seguridad web",
    headline: "Stored XSS sin un clic: una imagen basta para robar la sesión",
    cmd: "./report --id 02",
    cmdArg: " --class stored-xss",
    lines: [
      ["class", "Stored XSS"],
      ["vector", "atributo de imagen sin escapar"],
      ["trigger", "onerror sin interacción"],
      ["sink", "cookie sin HttpOnly → JWT"],
      ["impact", "Account Takeover"],
    ] as [string, string][],
  },
];

function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e?.isIntersecting && setShown(true), {
      threshold: 0.15,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} data-shown={shown} className={`reveal ${className}`}>
      {children}
    </div>
  );
}

function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={`h-3.5 w-3.5 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
    >
      <path d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  );
}

function RecentAside() {
  const itemClass =
    "group block border-l border-border py-1.5 pl-3 transition-colors hover:border-foreground/50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon";
  const kindClass = "block font-mono text-[0.6rem] uppercase tracking-[0.18em] text-faint";
  const titleClass =
    "mt-1 block font-mono text-xs leading-snug text-muted-foreground transition-colors group-hover:text-foreground";
  return (
    <aside
      aria-label="Reciente"
      className="writeup-theme fixed right-6 top-1/2 z-30 hidden w-44 -translate-y-1/2 2xl:block"
    >
      <p className="eyebrow mb-4">Reciente</p>
      <ul className="space-y-1.5">
        <li>
          <Link
            to="/ctf/$platform/$slug"
            params={{ platform: "vulnhub", slug: "darkhole-2" }}
            className={itemClass}
          >
            <span className={kindClass}>CTF</span>
            <span className={titleClass}>DarkHole 2</span>
          </Link>
        </li>
        <li>
          <Link
            to="/ctf/$platform/$slug"
            params={{ platform: "otros", slug: "prisionbreak" }}
            className={itemClass}
          >
            <span className={kindClass}>CTF</span>
            <span className={titleClass}>PrisionBreak</span>
          </Link>
        </li>
        <li>
          <a href="#cve" className={itemClass}>
            <span className={kindClass}>CVE</span>
            <span className={titleClass}>PeaZip OS Command Injection</span>
          </a>
        </li>
      </ul>
    </aside>
  );
}

function Index() {
  const [tab, setTab] = useState(0);
  const [showTerminal, setShowTerminal] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);
  const f = findings[tab] ?? findings[0];
  if (!f) return null;

  return (
    <div className="grain relative min-h-screen">
      {/* Nav */}
      <header className="fixed inset-x-0 top-0 z-40 bg-background/60 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-8">
          <a href="#" className="text-sm tracking-wide">
            Mikel <span className="neon-text">Olabe</span>
          </a>

          <div className="flex items-center gap-8">
            <nav className="hidden gap-8 md:flex">
              <a
                href="#work"
                className="text-xs uppercase tracking-[0.15em] text-muted-foreground transition-colors hover:text-foreground"
              >
                Hallazgos
              </a>
              <a
                href="#cve"
                className="text-xs uppercase tracking-[0.15em] text-muted-foreground transition-colors hover:text-foreground"
              >
                CVE
              </a>
              <Link
                to="/ctf"
                className="text-xs uppercase tracking-[0.15em] text-muted-foreground transition-colors hover:text-foreground"
              >
                CTF
              </Link>
            </nav>
            <div className="hidden items-center gap-2 text-xs text-muted-foreground md:flex">
              <span className="neon-dot h-1.5 w-1.5 rounded-full" />
              Hunting
            </div>
          </div>
        </div>
      </header>

      <RecentAside />

      {/* Botón de menú: grande, abajo a la izquierda */}
      {!menuOpen && (
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-expanded={menuOpen}
          aria-controls="main-menu"
          aria-label="Abrir menú"
          className="fixed left-5 top-36 z-40 inline-flex h-12 w-12 items-center justify-center rounded-md border border-border bg-background/50 text-foreground backdrop-blur-sm transition-colors hover:border-neon hover:text-neon focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon md:left-8"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-7 w-7"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M3 6h18M3 12h18M3 18h18" />
          </svg>
        </button>
      )}

      {/* Fondo oscuro: cierra al pulsar fuera */}
      {menuOpen && (
        <button
          type="button"
          aria-label="Cerrar menú"
          onClick={() => setMenuOpen(false)}
          className="animate-in fade-in fixed inset-0 z-40 cursor-default bg-background/70 backdrop-blur-sm duration-200"
        />
      )}

      {/* Panel lateral (drawer) que entra desde la izquierda */}
      <div
        id="main-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menú"
        inert={!menuOpen}
        className={`fixed inset-y-0 left-0 z-50 flex w-1/4 min-w-[18rem] max-w-[90vw] flex-col border-r border-border bg-background/95 backdrop-blur-md transition-transform duration-300 ease-out ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-6 py-5">
          <span className="text-sm tracking-wide">
            Mikel <span className="neon-text">Olabe</span>
          </span>
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Cerrar menú"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 6 18 18M18 6 6 18" />
            </svg>
          </button>
        </div>

        <nav aria-label="Menú principal" className="mt-6 flex flex-col px-5">
          <p className="eyebrow mb-4 px-4">Navegación</p>
          <Link
            to="/ctf"
            onClick={() => setMenuOpen(false)}
            className="group flex items-center justify-between rounded px-4 py-3.5 text-sm uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            CTF
            <Arrow className="text-faint transition-transform group-hover:translate-x-1 group-hover:text-neon" />
          </Link>
          <a
            href={WRITEUPS}
            target="_blank"
            rel="noreferrer"
            onClick={() => setMenuOpen(false)}
            className="group flex items-center justify-between rounded px-4 py-3.5 text-sm uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            Write-ups
            <Arrow className="text-faint transition-transform group-hover:translate-x-1 group-hover:text-neon" />
          </a>
        </nav>
      </div>

      {/* Hero */}
      <section className="relative flex min-h-screen flex-col justify-between px-8 pb-12 pt-28 md:px-14">
        <div className="vignette pointer-events-none absolute inset-0 opacity-50" />

        <div className="relative hidden items-center justify-between border-b border-border pb-5 text-[0.68rem] uppercase tracking-[0.22em] text-faint md:flex">
          <span>l3kimroot</span>
          <span>Pamplona Iruñea</span>
          <span>Estudiante ASIR</span>
        </div>

        <div className="relative mx-auto flex w-full flex-1 flex-col justify-center py-10">
          <h1 className="sr-only">l3kimroot — seguridad ofensiva</h1>
          <p className="eyebrow text-center">Seguridad ofensiva</p>
          <pre aria-hidden="true" className="ascii mx-auto mt-12 select-none">
            {BANNER}
          </pre>
          <p className="mx-auto mt-12 max-w-md text-center text-sm leading-relaxed text-muted-foreground">
            Portfolio de seguridad ofensiva y ciberseguridad de{" "}
            <span className="text-foreground">l3kimroot</span>.
          </p>
        </div>

        <div className="relative flex items-end justify-center">
          <div className="flex flex-wrap items-center gap-4 text-[0.68rem] uppercase tracking-[0.18em] text-faint md:gap-6 md:tracking-[0.2em]">
            <span>Web</span>
            <span className="hidden h-px w-8 bg-border md:block" />
            <span>Red Team</span>
            <span className="hidden h-px w-8 bg-border md:block" />
            <span>OSINT</span>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-8">
        {/* CVE */}
        <section id="cve" className="py-28">
          <Reveal>
            <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
              <p className="eyebrow">CVE</p>
              <p className="font-mono text-xs text-faint">Publicado</p>
            </div>

            <article className="border-t border-border pt-10">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-3 font-mono text-xs">
                <span className="rounded-full border border-neon/40 px-3 py-1 text-neon">
                  CVE-2026-105050
                </span>
                <span className="inline-flex items-center gap-2 text-faint">
                  <span className="neon-dot h-1.5 w-1.5 rounded-full" />
                  Severidad alta
                </span>
                <span className="text-faint">PeaZip · &lt; v11.3.0</span>
              </div>

              <h2 className="mt-6 text-2xl font-medium leading-tight text-foreground md:text-[1.7rem]">
                PeaZip OS Command Injection
              </h2>

              <p className="mt-5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                Inyección de comandos en PeaZip (versiones anteriores a la v11.3.0): un nombre de
                archivo manipulado permite ejecutar comandos arbitrarios con los privilegios del
                usuario que ejecuta la aplicación.
              </p>

              <p className="mt-5 text-sm text-muted-foreground">
                Colaboré en el descubrimiento (≈30 %) junto a{" "}
                <a
                  href={CVE_COAUTHOR}
                  target="_blank"
                  rel="noreferrer"
                  className="text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-neon hover:decoration-neon focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon"
                >
                  iraitzaristi
                </a>
                .
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
                <Button asChild>
                  <a href={CVE_WRITEUP} target="_blank" rel="noreferrer">
                    Leer el write-up
                    <Arrow />
                  </a>
                </Button>
                <a
                  href={CVE_NVD}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center gap-2 font-mono text-xs text-muted-foreground transition-colors hover:text-neon focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon"
                >
                  Registro oficial (NVD)
                  <Arrow className="transition-transform group-hover:translate-x-1" />
                </a>
              </div>
            </article>
          </Reveal>
        </section>

        {/* Featured */}
        <section id="featured" className="py-28">
          <Reveal>
            <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
              <p className="eyebrow">Destacado</p>
              <p className="font-mono text-xs text-faint">{findings.length} informes</p>
            </div>

            <div className="grid gap-10 md:grid-cols-2" aria-label="Informes destacados">
              {findings.map((x, i) => (
                <article key={x.file} className="min-w-0">
                  <a
                    href={x.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Leer ${x.title}`}
                    className="group block border-t border-border py-6 transition-colors hover:border-neon focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-neon"
                  >
                    <div className="flex items-center justify-between gap-4 font-mono text-xs text-faint">
                      <span>
                        0{i + 1} / {x.category}
                      </span>
                      <Arrow className="h-5 w-5 shrink-0 -rotate-45 text-neon transition-transform motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:translate-x-1" />
                    </div>
                    <h2 className="mt-5 text-2xl font-medium leading-tight text-neon underline decoration-neon/30 underline-offset-8 transition-colors group-hover:decoration-neon md:text-[1.7rem]">
                      {x.headline}
                    </h2>
                    <p className="mt-5 flex items-center gap-3 text-sm text-muted-foreground">
                      <span aria-hidden="true" className="text-neon">
                        →
                      </span>
                      Account Takeover
                    </p>
                    <span className="mt-6 inline-flex items-center gap-3 text-sm text-foreground transition-colors group-hover:text-neon">
                      {i === 0 ? "Leer informe" : "Leer write-up"}
                      <Arrow className="transition-transform motion-safe:group-hover:translate-x-1" />
                    </span>
                  </a>
                  <Button
                    variant="ghost"
                    aria-expanded={showTerminal && tab === i}
                    aria-controls="featured-terminal"
                    onClick={() => {
                      setTab(i);
                      setShowTerminal(!(showTerminal && tab === i));
                    }}
                    className="mt-3 h-8 px-0 text-xs font-normal text-faint hover:bg-transparent hover:text-foreground"
                  >
                    {showTerminal && tab === i ? "Cerrar detalles" : "Detalles técnicos"}
                  </Button>
                </article>
              ))}
            </div>

            {showTerminal && (
              <article
                id="featured-terminal"
                key={tab}
                aria-label={f.full}
                className="mt-10 min-w-0 animate-in fade-in duration-700 border border-border bg-card/25"
              >
                <div className="flex items-center justify-between gap-4 border-b border-border px-4 py-3 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-faint md:px-8 md:text-[0.62rem] md:tracking-[0.2em]">
                  <span className="truncate">
                    <span className="hidden md:inline">~/writeups/</span>
                    {f.file}
                  </span>
                  <span className="flex shrink-0 items-center gap-2">
                    <span className="neon-dot h-1.5 w-1.5 rounded-full" />
                    critical
                  </span>
                </div>

                <div className="px-4 py-7 font-mono text-[0.72rem] leading-relaxed md:px-8 md:py-10 md:text-[0.82rem]">
                  <p
                    className="animate-in fade-in whitespace-nowrap duration-500"
                    style={{ animationDelay: "200ms", animationFillMode: "backwards" }}
                  >
                    <span className="text-neon">l3kimroot@kali</span>
                    <span className="text-faint">:~$</span>
                    <span className="ml-2 text-foreground">{f.cmd}</span>
                    <span className="hidden text-foreground md:inline">{f.cmdArg}</span>
                  </p>

                  <div className="mt-7 space-y-2.5">
                    {f.lines.map(([k, v], i) => (
                      <p
                        key={k}
                        className="grid animate-in fade-in grid-cols-[1.5rem_4rem_1fr] items-baseline gap-x-2.5 duration-500 md:grid-cols-[1.9rem_6rem_1fr] md:gap-x-3"
                        style={{
                          animationDelay: `${380 + i * 110}ms`,
                          animationFillMode: "backwards",
                        }}
                      >
                        <span className="text-neon">[+]</span>
                        <span className="text-faint">{k}</span>
                        <span
                          className={
                            v === "Account Takeover" ? "text-foreground" : "text-muted-foreground"
                          }
                        >
                          {v}
                        </span>
                      </p>
                    ))}
                  </div>

                  <p
                    className="mt-8 animate-in fade-in font-sans text-lg font-light leading-snug tracking-tight duration-500 md:text-xl"
                    style={{ animationDelay: "1000ms", animationFillMode: "backwards" }}
                  >
                    {f.full}
                  </p>
                  <p
                    className="mt-3 max-w-xl animate-in fade-in font-sans text-sm leading-relaxed text-muted-foreground duration-500"
                    style={{ animationDelay: "1100ms", animationFillMode: "backwards" }}
                  >
                    {f.desc}
                  </p>

                  <a
                    href={f.href}
                    target="_blank"
                    rel="noreferrer"
                    className="group mt-8 inline-flex animate-in fade-in items-center gap-2.5 whitespace-nowrap font-mono text-xs text-muted-foreground transition-colors duration-500 hover:text-neon md:gap-3"
                    style={{ animationDelay: "1240ms", animationFillMode: "backwards" }}
                  >
                    <span className="hidden sm:inline">
                      <span className="text-neon">l3kimroot@kali</span>
                      <span className="text-faint">:~$</span>
                    </span>
                    <span className="underline decoration-border underline-offset-4 transition-colors group-hover:decoration-neon">
                      cat {f.file}
                    </span>
                    <Arrow className="transition-transform group-hover:translate-x-1" />
                    <span
                      aria-hidden="true"
                      className="inline-block h-3 w-1.5 animate-pulse bg-neon"
                    />
                  </a>
                </div>
              </article>
            )}
          </Reveal>
        </section>

        {/* Work */}
        <section id="work" className="py-32">
          <Reveal>
            <div className="mb-12 flex items-center justify-between">
              <p className="eyebrow">Hallazgos</p>
              <p className="text-xs text-muted-foreground">Entornos reales</p>
            </div>
            <a
              href={WRITEUPS}
              target="_blank"
              rel="noreferrer"
              className="group flex flex-wrap items-end justify-between gap-x-10 gap-y-4 border-y border-border py-10 transition-colors hover:border-neon/40 md:py-14"
            >
              <div className="min-w-0">
                <span className="block text-3xl font-light transition-transform duration-500 group-hover:translate-x-2 md:text-4xl">
                  Hallazgos en entornos reales
                </span>
                <span className="mt-3 block text-sm leading-relaxed text-muted-foreground">
                  No son solo míos: aquí están también los de{" "}
                  <span className="text-foreground">iraitzaristi</span>.
                </span>
              </div>
              <span className="flex items-center gap-3 font-mono text-xs text-muted-foreground transition-colors group-hover:text-neon">
                two-writers.vercel.app
                <Arrow className="transition-transform group-hover:translate-x-1" />
              </span>
            </a>
          </Reveal>
        </section>
      </main>

      <footer className="mx-auto flex max-w-6xl justify-between px-8 py-10 text-xs text-faint">
        <span>© {new Date().getFullYear()} l3kimroot</span>
        <span>Pamplona</span>
      </footer>
    </div>
  );
}

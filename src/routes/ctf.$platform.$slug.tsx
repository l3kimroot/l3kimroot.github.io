import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useMemo } from "react";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";
import { CodeBlock } from "@/components/code-block";
import { Button } from "@/components/ui/button";
import { WriteupToc } from "@/components/writeup-toc";
import { ctfWriteups } from "@/lib/ctf-writeups";
import { remarkHighlight } from "@/lib/remark-highlight";
import { extractHeadings } from "@/lib/toc";

export const Route = createFileRoute("/ctf/$platform/$slug")({
  loader: ({ params }) => {
    const writeup = ctfWriteups.find(
      (item) => item.platform === params.platform && item.slug === params.slug,
    );
    if (!writeup) throw notFound();
    return writeup;
  },
  head: ({ loaderData }) => {
    const title = `${loaderData?.title ?? "Write-up"} — ${loaderData?.platformLabel ?? "CTF"} · l3kimroot`;
    const description =
      loaderData?.summary ??
      `Write-up de ${loaderData?.title ?? "CTF"} por l3kimroot: reconocimiento, explotación y escalada de privilegios.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: WriteupPage,
  notFoundComponent: () => (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-start justify-center gap-6 px-8">
      <p className="eyebrow">CTF</p>
      <h1 className="text-3xl font-light">Write-up no encontrado</h1>
      <Button variant="link" asChild className="px-0">
        <Link to="/ctf">
          <ArrowLeft />
          Volver a CTF
        </Link>
      </Button>
    </main>
  ),
});

function WriteupPage() {
  const writeup = Route.useLoaderData();
  const headings = useMemo(() => extractHeadings(writeup.markdown), [writeup.markdown]);

  // The headings render in document order, so handing out ids in sequence keeps them in step with
  // the table of contents (same list, same dedupe) without re-deriving slugs per element.
  let headingIndex = 0;
  const nextHeadingId = () => headings[headingIndex++]?.id;

  // The write-up title is already shown above, so drop the body's leading title heading from the
  // index when it just repeats it (its id stays assigned, so an anchor to the top still works).
  const tocHeadings =
    headings[0]?.text.trim().toLowerCase() === writeup.title.trim().toLowerCase()
      ? headings.slice(1)
      : headings;

  return (
    <div className="writeup-theme relative isolate min-h-screen">
      <div aria-hidden="true" className="writeup-bg writeup-grain" />
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-8 py-6">
        <Link to="/" className="text-sm">
          Mikel <span className="neon-text">Olabe</span>
        </Link>
        <Button variant="ghost" size="sm" asChild className="text-muted-foreground">
          <Link to="/ctf">
            <ArrowLeft />
            CTF
          </Link>
        </Button>
      </header>
      <main className="mx-auto max-w-6xl px-8 pb-24 pt-16 md:pt-24">
        <div className="mb-16 max-w-3xl">
          <p className="eyebrow mb-6">{writeup.platformLabel} / Write-up</p>
          <h1 className="break-words text-3xl font-light leading-tight text-neon md:text-4xl">
            {writeup.title}
          </h1>
          <p className="mt-5 font-mono text-xs text-muted-foreground">
            {["l3kimroot", writeup.os, writeup.difficulty, writeup.date]
              .filter(Boolean)
              .join(" / ")}
          </p>
          {writeup.tags.length > 0 && (
            <p className="mt-3 font-mono text-xs text-faint">
              {writeup.tags.map((tag) => `#${tag}`).join("  ")}
            </p>
          )}
        </div>
        <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-14">
          {tocHeadings.length > 0 && (
            <aside className="mb-14 hidden lg:mb-0 lg:block">
              <div className="lg:sticky lg:top-12">
                <WriteupToc headings={tocHeadings} />
              </div>
            </aside>
          )}
          <div className="min-w-0 max-w-3xl">
            <article className="writeup-markdown">
              <ReactMarkdown
                remarkPlugins={[remarkGfm, remarkHighlight]}
                rehypePlugins={[[rehypeHighlight, { detect: false, ignoreMissing: true }]]}
                components={{
                  h1: ({ children }) => <h2 id={nextHeadingId()}>{children}</h2>,
                  h2: ({ children }) => <h3 id={nextHeadingId()}>{children}</h3>,
                  h3: ({ children }) => <h4 id={nextHeadingId()}>{children}</h4>,
                  pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
                  img: ({ src, alt }) => <img src={src} alt={alt ?? ""} loading="lazy" />,
                  a: ({ href, children }) => (
                    <a
                      href={href}
                      target={
                        href?.startsWith("https://") || href?.startsWith("http://")
                          ? "_blank"
                          : undefined
                      }
                      rel="noreferrer"
                    >
                      {children}
                    </a>
                  ),
                }}
              >
                {writeup.markdown}
              </ReactMarkdown>
            </article>
            <div className="mt-20">
              <Button variant="link" asChild className="px-0">
                <Link to="/ctf">
                  <ArrowLeft />
                  Todos los write-ups de CTF
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

import { useEffect, useState } from "react";
import type { TocHeading } from "@/lib/toc";
import { cn } from "@/lib/utils";

/**
 * Sticky table of contents for a write-up. Renders as plain anchor links (so it works without JS
 * and in the prerendered HTML) and highlights the section currently in view once hydrated.
 */
export function WriteupToc({ headings }: { headings: TocHeading[] }) {
  const [activeId, setActiveId] = useState<string | undefined>(headings[0]?.id);

  useEffect(() => {
    if (headings.length === 0) return;
    const elements = headings
      .map((heading) => document.getElementById(heading.id))
      .filter((element): element is HTMLElement => element !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const onscreen = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (onscreen[0]) setActiveId(onscreen[0].target.id);
      },
      { rootMargin: "0px 0px -70% 0px", threshold: 0 },
    );
    for (const element of elements) observer.observe(element);
    return () => observer.disconnect();
  }, [headings]);

  if (headings.length === 0) return null;

  return (
    <nav aria-label="Índice del write-up">
      <p className="eyebrow mb-4">Índice</p>
      <ul>
        {headings.map((heading) => {
          const active = activeId === heading.id;
          return (
            <li key={heading.id} style={{ paddingLeft: `${(heading.level - 1) * 0.75}rem` }}>
              <a
                href={`#${heading.id}`}
                aria-current={active ? "location" : undefined}
                className={cn(
                  "block border-l py-1 pl-3 font-mono text-xs leading-snug transition-colors",
                  active
                    ? "border-neon text-foreground"
                    : "border-border text-muted-foreground hover:text-foreground",
                )}
              >
                {heading.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

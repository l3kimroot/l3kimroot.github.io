import { useEffect, useRef } from "react";

export function PortfolioCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    if (!cursor) return;

    const media = window.matchMedia("(hover: hover) and (pointer: fine) and (forced-colors: none)");
    const root = document.documentElement;
    const hide = () => root.removeAttribute("data-portfolio-cursor");
    const move = (event: PointerEvent) => {
      const target = event.target;
      if (
        !media.matches ||
        event.pointerType !== "mouse" ||
        !(target instanceof Element) ||
        target.closest("input, textarea, [contenteditable], pre, code, iframe")
      ) {
        hide();
        return;
      }

      cursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      cursor.dataset["interactive"] = String(
        Boolean(target.closest('a, button:not(:disabled), [role="button"]')),
      );
      root.setAttribute("data-portfolio-cursor", "");
    };
    const leave = (event: PointerEvent) => {
      if (event.relatedTarget === null) hide();
    };

    document.addEventListener("pointermove", move);
    document.addEventListener("pointerover", move);
    document.addEventListener("pointerout", leave);
    document.addEventListener("keydown", hide);
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("blur", hide);
    media.addEventListener("change", hide);

    return () => {
      hide();
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", move);
      document.removeEventListener("pointerout", leave);
      document.removeEventListener("keydown", hide);
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("blur", hide);
      media.removeEventListener("change", hide);
    };
  }, []);

  return (
    <div ref={cursorRef} className="portfolio-cursor" aria-hidden="true">
      <svg viewBox="0 0 20 24" width="15" height="18" focusable="false">
        <path d="M1 1h4v2h2v2h2v2h2v2h2v2h2v2h2v4h-4v2h-2v2H7v2H1Z" />
      </svg>
    </div>
  );
}

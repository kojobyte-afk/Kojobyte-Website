"use client";

import { useEffect, useRef } from "react";

/*
 * Subtle fade-and-rise on scroll (CSS transition + one shared IntersectionObserver).
 * Content is never hidden in the server HTML: only blocks that are still below
 * the screen when the page loads are hidden, then revealed as they scroll in.
 * So nothing flashes, the page works without JavaScript, and reduced-motion
 * visitors see no movement (see [data-reveal] in app/globals.css).
 */

let observer: IntersectionObserver | null = null;
const hiddenEls = new Set<HTMLElement>();

function show(el: HTMLElement) {
  if (el.dataset.reveal === "hidden") el.dataset.reveal = "shown";
  hiddenEls.delete(el);
  observer?.unobserve(el);
}

function getObserver() {
  if (!observer) {
    observer = new IntersectionObserver(
      (entries) => {
        // Batched by the browser: no forced layout per element.
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting || entry.boundingClientRect.bottom < 0) {
            show(el);
            // Blocks jumped over by a fast scroll (End key, in-page link) never
            // report a change; reveal every hidden block earlier in the page.
            for (const other of hiddenEls) {
              if (other.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) show(other);
            }
          } else if (!el.dataset.reveal) {
            // First report and still below the screen: hide until it scrolls in.
            el.dataset.reveal = "hidden";
            hiddenEls.add(el);
          }
        }
      },
      { rootMargin: "0px 0px -60px 0px" },
    );
  }
  return observer;
}

export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  /** Seconds, for gentle staggering in grids. */
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = getObserver();
    io.observe(el);
    return () => {
      io.unobserve(el);
      hiddenEls.delete(el);
    };
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={delay ? ({ "--reveal-delay": `${delay}s` } as React.CSSProperties) : undefined}
    >
      {children}
    </div>
  );
}

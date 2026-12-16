"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Container } from "@/components/ui/container";
import { buttonClasses } from "@/components/ui/button";

/** Friendly message if a page fails to load; the header and footer stay usable. */
export default function WebsiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Container className="py-24 text-center sm:py-32">
      <p className="text-sm font-semibold tracking-[0.18em] text-accent uppercase">Something went wrong</p>
      <h1 className="mt-4 font-heading text-3xl font-extrabold text-text sm:text-4xl">This page could not be loaded.</h1>
      <p className="mx-auto mt-4 max-w-md text-muted">Please try again. If the problem continues, contact us and let us know.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className={buttonClasses("primary")}>
          Try again
        </button>
        <Link href="/" className={buttonClasses("outline")}>
          Go to the homepage
        </Link>
      </div>
    </Container>
  );
}

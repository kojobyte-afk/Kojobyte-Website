import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main id="main" className="on-dark flex flex-1 items-center bg-navy py-24 text-white">
      <div className="mx-auto max-w-2xl px-5 text-center">
        <p className="text-xs font-semibold tracking-[0.2em] text-on-dark-muted uppercase">404 · Page not found</p>
        <h1 className="mt-5 font-heading text-4xl font-extrabold sm:text-5xl">We couldn&apos;t find that page.</h1>
        <p className="mt-5 text-lg text-on-dark-muted">The page may have moved, or the link may be incorrect.</p>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className={buttonClasses("on-dark")}>
            Back to home
          </Link>
          <Link href="/contact" className={buttonClasses("on-dark-outline")}>
            Contact us
          </Link>
        </div>
      </div>
    </main>
  );
}

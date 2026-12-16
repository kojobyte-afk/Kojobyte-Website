import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import { ArrowRightIcon, ExternalIcon } from "./icons";

export type ButtonVariant = "primary" | "outline" | "on-dark" | "on-dark-outline";

const base =
  "inline-flex items-center justify-center gap-2 rounded-md px-5 py-3 text-sm font-semibold transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-60";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-primary text-white hover:bg-primary-hover",
  outline: "border border-primary text-primary hover:bg-primary hover:text-white",
  "on-dark": "bg-white text-navy hover:bg-[#e8e9f7]",
  "on-dark-outline": "border border-white/70 text-white hover:bg-white hover:text-navy",
};

export function buttonClasses(variant: ButtonVariant = "primary", className?: string) {
  return cn(base, variants[variant], className);
}

export function ButtonLink({
  href,
  variant = "primary",
  external = false,
  arrow = false,
  className,
  children,
  ...rest
}: {
  href: string;
  variant?: ButtonVariant;
  external?: boolean;
  arrow?: boolean;
  className?: string;
  children: React.ReactNode;
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  const content = (
    <>
      {children}
      {external ? <ExternalIcon /> : arrow ? <ArrowRightIcon /> : null}
    </>
  );
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={buttonClasses(variant, className)} {...rest}>
        {content}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }
  return (
    <Link href={href} className={buttonClasses(variant, className)} {...rest}>
      {content}
    </Link>
  );
}

/** Inline text link with arrow, e.g. "Learn more →". */
export function TextLink({
  href,
  children,
  onDark = false,
  className,
}: {
  href: string;
  children: React.ReactNode;
  onDark?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-1.5 text-sm font-semibold",
        onDark ? "text-white" : "text-primary",
        className,
      )}
    >
      <span className="underline-offset-4 group-hover:underline">{children}</span>
      <ArrowRightIcon className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
    </Link>
  );
}

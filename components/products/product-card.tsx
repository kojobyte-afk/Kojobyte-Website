import type { Product } from "@/types";
import { EARLY_ACCESS_HREF, productDomain, productHref } from "@/lib/data/products";
import { ImageSlot } from "@/components/media/image-slot";
import { StatusBadge } from "@/components/ui/status-badge";
import { TextLink } from "@/components/ui/button";

export function ProductCard({ product, headingLevel = "h3" }: { product: Product; headingLevel?: "h2" | "h3" }) {
  const domain = productDomain(product);
  const underDevelopment = product.status === "Under Development";
  const H = headingLevel;
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface transition-shadow duration-300 hover:shadow-[0_16px_40px_rgba(5,1,74,0.08)]">
      <ImageSlot
        media={product.screenshot}
        slot={`screenshot · ${product.slug}`}
        ratio="16 / 9"
        className="rounded-none border-b border-border"
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
      />
      <div className="flex flex-1 flex-col p-7">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-2 text-xs font-medium text-muted">
          <span className="font-semibold tracking-wider text-accent uppercase">{product.divisionName}</span>
          {domain ? (
            <>
              <span aria-hidden="true">·</span>
              <span>{domain}</span>
            </>
          ) : null}
          {product.status !== "Active" ? <StatusBadge status={product.status} className="ml-auto" /> : null}
        </div>
        <H className="mt-3 font-heading text-xl font-bold text-text">{product.name}</H>
        <p className="mt-3 flex-1 leading-relaxed text-muted">{product.shortDescription}</p>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
          {underDevelopment ? (
            <>
              <TextLink href={EARLY_ACCESS_HREF}>Request early access</TextLink>
              <TextLink href={productHref(product.slug)}>
                Learn more<span className="sr-only"> about {product.name}</span>
              </TextLink>
            </>
          ) : (
            <TextLink href={productHref(product.slug)}>
              Learn more<span className="sr-only"> about {product.name}</span>
            </TextLink>
          )}
        </div>
      </div>
    </article>
  );
}

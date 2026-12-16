import { getProducts } from "@/lib/data/products";
import { ProductCard } from "@/components/products/product-card";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/ui/reveal";

export async function ProductsSection() {
  const products = await getProducts();
  return (
    <Section tone="surface" labelledBy="products-title">
      <Reveal>
        <SectionHeading id="products-title" eyebrow="Featured Products" title="Platforms we build and operate" />
      </Reveal>
      <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {products.map((p, i) => (
          <Reveal key={p.slug} delay={(i % 3) * 0.06}>
            <ProductCard product={p} />
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

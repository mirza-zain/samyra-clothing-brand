import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { products } from "../../(component)/products";
import ProductDetailClient from "../../(component)/ProductDetailClient";
import ProductCard from "../../(component)/ProductCard";

export async function generateStaticParams() {
  return products.map((product) => ({ id: product.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = products.find((item) => item.id === id);

  if (!product) {
    return { title: "Piece not found" };
  }

  return {
    title: product.name,
    description: product.description,
  };
}

export default async function ProductDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = products.find((item) => item.id === id);

  if (!product) {
    notFound();
  }

  const related = products
    .filter((item) => item.category === product.category && item.id !== product.id)
    .slice(0, 4);

  return (
    <div className="mx-auto max-w-[1500px] px-5 sm:px-8 lg:px-10">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 py-6 text-[10px] uppercase tracking-[0.18em] text-clay"
      >
        <Link href="/" className="transition-colors hover:text-burgundy">
          Home
        </Link>
        <span aria-hidden className="text-line">
          /
        </span>
        <Link href="/product" className="transition-colors hover:text-burgundy">
          Collection
        </Link>
        <span aria-hidden className="text-line">
          /
        </span>
        <span className="text-ink">{product.name}</span>
      </nav>

      <section className="border-t border-line pt-10 lg:pt-14">
        <ProductDetailClient product={product} />
      </section>

      {related.length > 0 && (
        <section className="mt-20 border-t border-line pt-12 lg:mt-28 lg:pt-16">
          <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[0.28em] text-clay">
                Continue
              </p>
              <h2 className="mt-3 font-display text-3xl leading-none text-ink lg:text-4xl">
                You may also like
              </h2>
            </div>
            <Link
              href="/product"
              className="link-underline self-start text-[11px] uppercase tracking-[0.2em] text-ink sm:self-auto"
            >
              View all
            </Link>
          </header>

          <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                id={item.id}
                name={item.name}
                price={item.price}
                image={item.image}
                category={item.category}
                isSoldOut={item.isSoldOut}
                isNew={item.isNew}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

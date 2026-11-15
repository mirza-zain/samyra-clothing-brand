import Link from "next/link";
import { products } from "./products";
import ProductCard from "./ProductCard";

export default function FeaturedProducts() {
  const featured = products.slice(0, 8);

  return (
    <section
      id="new-arrivals"
      className="border-t border-line bg-paper py-16 lg:py-24"
    >
      <div className="mx-auto max-w-[1500px] px-5 sm:px-8 lg:px-10">
        <header className="flex flex-col gap-5 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.28em] text-clay">
              New in
            </p>
            <h2 className="mt-3 font-display text-4xl leading-none text-ink lg:text-5xl">
              New arrivals
            </h2>
          </div>
          <Link
            href="/product"
            className="link-underline self-start text-[11px] uppercase tracking-[0.2em] text-ink sm:self-auto"
          >
            Shop all
          </Link>
        </header>

        <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.id} {...product} />
          ))}
        </div>
      </div>
    </section>
  );
}

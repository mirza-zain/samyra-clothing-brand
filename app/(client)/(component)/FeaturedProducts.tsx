import Link from "next/link";
import { connection } from "next/server";
import ProductCard from "./ProductCard";
import { getProducts } from "@/app/lib/products";

export default async function FeaturedProducts() {
  await connection();
  const featured = await getProducts({ limit: 8 });

  return (
    <section id="shop" className="bg-paper py-16 lg:py-24">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-10">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.28em] text-burgundy/80">
              The First Collection
            </p>
            <h2 className="mt-2.5 font-display text-4xl font-normal leading-none text-ink sm:text-5xl">
              Shop the <em className="italic">edit</em>
            </h2>
          </div>
          <Link
            href="/product"
            className="link-underline self-start text-[11px] uppercase tracking-[0.2em] text-ink/80 transition-colors hover:text-burgundy sm:self-auto"
          >
            View all pieces
          </Link>
        </header>

        {featured.length === 0 ? (
          <p className="py-16 text-center text-sm text-clay">
            New pieces are being added — check back shortly.
          </p>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4 lg:gap-y-12">
            {featured.map((product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                name={product.name}
                price={product.price}
                image={product.image}
                category={product.category}
                isSoldOut={product.totalStock <= 0}
                isNew={product.isNew}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

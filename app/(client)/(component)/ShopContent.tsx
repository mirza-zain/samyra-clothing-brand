import Link from "next/link";
import { Search } from "lucide-react";
import { products } from "./products";
import ProductCard from "./ProductCard";

const categories = [
  { id: "all", label: "All Pieces" },
  { id: "clothes", label: "Clothing" },
  { id: "hijabs", label: "Hijabs" },
  { id: "new-arrivals", label: "New Arrivals" },
] as const;

type Param = string | string[] | undefined;

const first = (value: Param) => (Array.isArray(value) ? value[0] : value);

export default async function ShopContent({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: Param }>;
}) {
  const params = await searchParams;
  const category = first(params.category) ?? "all";
  const query = (first(params.q) ?? "").trim().toLowerCase();

  const filtered = products.filter((product) => {
    const matchesCategory =
      category === "all" ||
      (category === "new-arrivals" ? product.isNew : product.category === category);

    const matchesQuery =
      query.length === 0 ||
      product.name.toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query);

    return matchesCategory && matchesQuery;
  });

  const categoryHref = (id: string) =>
    id === "all" ? "/product" : `/product?category=${id}`;

  const activeCategory = categories.some((item) => item.id === category)
    ? category
    : "all";

  return (
    <>
      {/* Controls */}
      <div className="flex flex-col gap-6 py-8 lg:flex-row lg:items-center lg:justify-between">
        <nav
          aria-label="Filter by category"
          className="flex flex-wrap gap-x-7 gap-y-3"
        >
          {categories.map((item) => {
            const active = activeCategory === item.id;
            return (
              <Link
                key={item.id}
                href={categoryHref(item.id)}
                aria-current={active ? "page" : undefined}
                className={`text-[11px] uppercase tracking-[0.18em] transition-colors duration-200 ${
                  active
                    ? "text-burgundy underline decoration-burgundy/40 underline-offset-8"
                    : "text-ink/60 hover:text-burgundy"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-4">
          <form action="/product" method="get" className="flex items-center">
            {activeCategory !== "all" && (
              <input type="hidden" name="category" value={activeCategory} />
            )}
            <label className="relative flex items-center">
              <span className="sr-only">Search pieces</span>
              <Search
                size={15}
                strokeWidth={1.5}
                className="pointer-events-none absolute left-0 text-clay"
              />
              <input
                type="search"
                name="q"
                defaultValue={first(params.q) ?? ""}
                placeholder="Search pieces"
                className="w-48 border-b border-line bg-transparent py-2 pl-6 pr-2 text-sm text-ink placeholder:text-clay/70 focus:border-burgundy focus:outline-none sm:w-56"
              />
            </label>
            <button type="submit" className="sr-only">
              Search
            </button>
          </form>

          {query.length > 0 && (
            <Link
              href={categoryHref(activeCategory)}
              className="whitespace-nowrap text-[10px] uppercase tracking-[0.18em] text-clay underline decoration-line underline-offset-4 transition-colors hover:text-burgundy"
            >
              Clear
            </Link>
          )}

          <span className="whitespace-nowrap text-[10px] uppercase tracking-[0.18em] text-clay">
            {filtered.length} {filtered.length === 1 ? "piece" : "pieces"}
          </span>
        </div>
      </div>

      {/* Grid */}
      <div className="pb-20 lg:pb-28">
        {filtered.length === 0 ? (
          <div className="border border-line px-6 py-24 text-center">
            <p className="font-display text-2xl text-ink">Nothing here yet</p>
            <p className="mt-2 text-sm text-clay">
              Try a different search or category.
            </p>
            <Link
              href="/product"
              className="mt-6 inline-flex bg-burgundy px-7 py-3 text-[11px] uppercase tracking-[0.2em] text-ivory transition-colors hover:bg-burgundy-deep"
            >
              Clear filters
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-4">
            {filtered.map((product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                name={product.name}
                price={product.price}
                image={product.image}
                category={product.category}
                isSoldOut={product.isSoldOut}
                isNew={product.isNew}
              />
            ))}
          </div>
        )}

        <p className="mt-16 border-t border-line pt-6 text-center text-[10px] uppercase tracking-[0.2em] text-clay">
          Free delivery over Rs 5,000 · Nationwide shipping
        </p>
      </div>
    </>
  );
}

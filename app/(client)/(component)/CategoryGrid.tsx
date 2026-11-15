import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const categories = [
  {
    id: "clothes",
    name: "Clothing",
    note: "Ready-to-wear & unstitched",
    image: "/images/category-clothes.jpg",
    position: "object-[50%_30%]",
  },
  {
    id: "hijabs",
    name: "Hijabs",
    note: "Chiffon, satin & jersey",
    image: "/images/category-hijabs.jpg",
    position: "object-[50%_35%]",
  },
  {
    id: "new-arrivals",
    name: "New Arrivals",
    note: "The A/W ’26 drop",
    image: "/images/category-new.jpg",
    position: "object-[50%_25%]",
  },
];

export default function CategoryGrid() {
  return (
    <section className="bg-ivory py-16 lg:py-24">
      <div className="mx-auto max-w-[1500px] px-5 sm:px-8 lg:px-10">
        <header className="flex flex-col gap-5 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.28em] text-clay">
              Explore
            </p>
            <h2 className="mt-3 font-display text-4xl leading-none text-ink lg:text-5xl">
              Shop the edit
            </h2>
          </div>
          <Link
            href="/product"
            className="link-underline self-start text-[11px] uppercase tracking-[0.2em] text-ink sm:self-auto"
          >
            View all pieces
          </Link>
        </header>

        <div className="mt-10 grid gap-5 sm:grid-cols-3">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/product?category=${category.id}`}
              className="group relative block"
            >
              <div className="relative aspect-[3/4] overflow-hidden bg-blush">
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className={`object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04] ${category.position}`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-ivory">
                  <p className="text-[10px] uppercase tracking-[0.26em] text-ivory/75">
                    {category.note}
                  </p>
                  <div className="mt-2 flex items-center justify-between gap-4">
                    <h3 className="font-display text-2xl leading-none">
                      {category.name}
                    </h3>
                    <ArrowUpRight
                      size={18}
                      strokeWidth={1.5}
                      className="-translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
                    />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

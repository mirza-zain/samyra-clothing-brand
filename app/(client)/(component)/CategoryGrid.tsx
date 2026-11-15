import Image from "next/image";
import Link from "next/link";

const categories = [
  {
    id: "clothes",
    name: "Clothing",
    note: "Ready-to-wear pieces, cut from premium fabrics",
    image: "/images/imga2.jpg",
    href: "/product?category=clothes",
  },
  {
    id: "new-arrivals",
    name: "New Arrivals",
    note: "The latest additions to the edit",
    image: "/images/imag3.jpg",
    href: "/product?category=new-arrivals",
  },
  {
    id: "all",
    name: "The Collection",
    note: "Every piece, every silhouette",
    image: "/images/imag1.jpg",
    href: "/product",
  },
];

export default function CategoryGrid() {
  return (
    <section className="bg-ivory py-16 lg:py-24">
      <div className="mx-auto max-w-[1500px] px-5 sm:px-8 lg:px-10">
        <header className="mb-12 flex flex-col gap-4 sm:mb-16 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-clay">
              Explore
            </p>
            <h2 className="mt-3 font-display text-4xl leading-none text-ink lg:text-5xl">
              Shop the edit
            </h2>
          </div>
          <Link
            href="/product"
            className="link-underline text-[11px] uppercase tracking-[0.2em] text-ink"
          >
            View all pieces
          </Link>
        </header>

        {/* Full-width editorial banners */}
        <div className="space-y-6 lg:space-y-8">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={category.href}
              className="group relative block overflow-hidden"
            >
              <div className="relative h-[48vh] min-h-[320px] max-h-[560px] w-full sm:h-[52vh] lg:h-[60vh]">
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  sizes="100vw"
                  className="object-cover object-center transition-transform duration-[1800ms] ease-out group-hover:scale-[1.02]"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-ink/40 via-ink/10 to-transparent" />
                <div className="absolute inset-0 flex items-center">
                  <div className="px-6 sm:px-10 lg:px-16">
                    <p className="text-[10px] uppercase tracking-[0.3em] text-ivory/80">
                      {category.note}
                    </p>
                    <h3 className="mt-3 font-display text-4xl leading-none text-ivory sm:text-5xl lg:text-6xl">
                      {category.name}
                    </h3>
                    <span className="mt-6 inline-flex items-center gap-2 border border-ivory/70 bg-transparent px-6 py-2.5 text-[10px] uppercase tracking-[0.22em] text-ivory transition-colors duration-300 group-hover:bg-ivory group-hover:text-ink">
                      Shop now
                    </span>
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

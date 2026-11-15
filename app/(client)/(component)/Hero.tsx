import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const assurances = [
  { label: "Nationwide delivery", note: "2–4 working days" },
  { label: "Ethically sourced", note: "Premium fabrics" },
  { label: "Easy exchanges", note: "Within 7 days" },
];

export default function Hero() {
  return (
    <section className="border-b border-line bg-ivory">
      <div className="mx-auto max-w-[1500px]">
        <div className="grid lg:grid-cols-2">
          {/* Copy */}
          <div className="order-2 flex items-center px-5 py-16 sm:px-8 lg:order-1 lg:px-14 lg:py-24 xl:px-20">
            <div className="max-w-xl">
              <p className="flex items-center gap-3 text-[10px] uppercase tracking-[0.28em] text-clay">
                <span aria-hidden className="h-px w-10 bg-gold" />
                Autumn / Winter 2026
              </p>

              <h1 className="mt-7 font-display text-[3.1rem] leading-[0.95] text-ink sm:text-7xl lg:text-[5rem] xl:text-[5.5rem]">
                Elegance in
                <br />
                <em className="italic text-burgundy">every detail.</em>
              </h1>

              <p className="mt-7 max-w-md text-[15px] leading-relaxed text-clay">
                Ready-to-wear and hijab collections cut from premium fabrics —
                designed for the modern modest wardrobe, made to be worn for
                years rather than seasons.
              </p>

              <div className="mt-10 flex flex-wrap items-center gap-x-9 gap-y-4">
                <Link
                  href="/product"
                  className="group inline-flex items-center gap-3 bg-burgundy px-9 py-4 text-[11px] uppercase tracking-[0.22em] text-ivory transition-colors duration-300 hover:bg-burgundy-deep"
                >
                  Shop the collection
                  <ArrowRight
                    size={15}
                    strokeWidth={1.5}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </Link>
                <Link
                  href="#story"
                  className="link-underline text-[11px] uppercase tracking-[0.22em] text-ink"
                >
                  Our story
                </Link>
              </div>
            </div>
          </div>

          {/* Image */}
          <div className="relative order-1 min-h-[58vh] bg-blush lg:order-2 lg:min-h-[720px]">
            <Image
              src="/images/hero.jpg"
              alt="Four women wearing pastel hijabs at golden hour"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-[50%_32%]"
            />
            <div className="absolute bottom-0 left-0 hidden items-center gap-3 bg-ivory/90 px-6 py-4 backdrop-blur-sm lg:flex">
              <span aria-hidden className="h-px w-8 bg-gold" />
              <span className="text-[10px] uppercase tracking-[0.24em] text-clay">
                The A/W ’26 Edit
              </span>
            </div>
          </div>
        </div>

        {/* Assurances */}
        <div className="grid divide-y divide-line border-t border-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {assurances.map((item) => (
            <div key={item.label} className="px-6 py-5 sm:px-10">
              <p className="text-[11px] uppercase tracking-[0.18em] text-ink">
                {item.label}
              </p>
              <p className="mt-1 text-xs text-clay">{item.note}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

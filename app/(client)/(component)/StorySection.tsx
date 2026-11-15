import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const principles = [
  { index: "01", label: "Premium fabrics, ethically sourced" },
  { index: "02", label: "Modest silhouettes, contemporary cuts" },
  { index: "03", label: "Inclusive sizing, made to last" },
];

export default function StorySection() {
  return (
    <section id="story" className="border-t border-line bg-ivory py-16 lg:py-24">
      <div className="mx-auto grid max-w-[1500px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:gap-20 lg:px-10">
        <div className="relative order-2 aspect-[4/5] overflow-hidden bg-blush lg:order-1 lg:aspect-[5/6]">
          <Image
            src="/images/story.jpg"
            alt="Three figures in modest dress walking along a shoreline"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover object-[50%_40%]"
          />
        </div>

        <div className="order-1 max-w-xl lg:order-2">
          <p className="text-[10px] uppercase tracking-[0.28em] text-clay">
            Our story
          </p>
          <h2 className="mt-4 font-display text-4xl leading-[1.02] text-ink lg:text-6xl">
            Crafted with care,
            <br />
            <em className="italic text-burgundy">worn with purpose.</em>
          </h2>
          <p className="mt-7 text-[15px] leading-relaxed text-clay">
            Samyra began in Karachi with a simple belief: modest fashion should
            never ask you to choose between comfort and elegance. Every piece is
            cut from fabrics we would wear ourselves, in silhouettes designed to
            move with you — from quiet mornings to the occasions that matter.
          </p>

          <dl className="mt-10 divide-y divide-line border-y border-line">
            {principles.map((item) => (
              <div key={item.index} className="flex items-baseline gap-5 py-4">
                <dt className="text-[10px] tracking-[0.2em] text-gold">
                  {item.index}
                </dt>
                <dd className="text-sm text-ink">{item.label}</dd>
              </div>
            ))}
          </dl>

          <Link
            href="/product"
            className="group mt-10 inline-flex items-center gap-3 text-[11px] uppercase tracking-[0.22em] text-ink transition-colors hover:text-burgundy"
          >
            Explore the collection
            <ArrowRight
              size={15}
              strokeWidth={1.5}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}

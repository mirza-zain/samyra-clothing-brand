"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

const desktopSlides = [
  "/images/desktopImages/desktop1.png",
  "/images/desktopImages/desktop2.png",
  "/images/desktopImages/desktop3.png",
];

const mobileSlides = [
  "/images/mobileImages/mob1.png",
  "/images/mobileImages/mob2.png",
  "/images/mobileImages/mbo3.png",
];

const slideLinks = ["/product?category=new-arrivals", "/product?category=clothes", "/product"];

export default function Hero() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % desktopSlides.length);
    }, 5000);
    return () => window.clearInterval(id);
  }, []);

  const go = (next: number) => {
    setIndex((next + desktopSlides.length) % desktopSlides.length);
  };

  return (
    <section className="bg-paper">
      <div className="relative w-full overflow-hidden bg-blush">
        {/* Full-screen responsive banner */}
        <div className="relative h-[85vh] min-h-[420px] w-full sm:h-[90vh]">
          {desktopSlides.map((src, slideIndex) => (
            <div
              key={src}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                slideIndex === index ? "opacity-100" : "opacity-0"
              }`}
              aria-hidden={slideIndex !== index}
            >
              {/* Desktop image */}
              <Image
                src={src}
                alt={`Samyra collection ${slideIndex + 1}`}
                fill
                priority={slideIndex === 0}
                sizes="100vw"
                className="hidden object-cover object-top md:block"
              />
              {/* Mobile image */}
              <Image
                src={mobileSlides[slideIndex]}
                alt={`Samyra collection ${slideIndex + 1}`}
                fill
                priority={slideIndex === 0}
                sizes="100vw"
                className="object-cover object-top md:hidden"
              />
            </div>
          ))}

          {/* Overlay content */}
          <div className="absolute inset-x-0 bottom-0 flex flex-col items-center px-5 pb-12 text-center text-ivory sm:pb-16 lg:pb-20">
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href={slideLinks[index]}
                className="inline-flex items-center justify-center border border-ivory bg-ivory px-7 py-3 text-[11px] uppercase tracking-[0.22em] text-ink transition-colors duration-300 hover:bg-paper"
              >
                Shop now
              </Link>
              <Link
                href="/product"
                className="inline-flex items-center justify-center border border-ivory/70 bg-transparent px-7 py-3 text-[11px] uppercase tracking-[0.22em] text-ivory transition-colors duration-300 hover:bg-ivory/10"
              >
                View all
              </Link>
            </div>
          </div>

          {/* Prev / Next */}
          <button
            type="button"
            onClick={() => go(index - 1)}
            aria-label="Previous slide"
            className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center border border-ivory/50 bg-ink/20 text-ivory backdrop-blur-sm transition hover:bg-ink/40 sm:left-5 sm:h-10 sm:w-10"
          >
            <ChevronLeft size={18} strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={() => go(index + 1)}
            aria-label="Next slide"
            className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center border border-ivory/50 bg-ink/20 text-ivory backdrop-blur-sm transition hover:bg-ink/40 sm:right-5 sm:h-10 sm:w-10"
          >
            <ChevronRight size={18} strokeWidth={1.5} />
          </button>

          {/* Dots */}
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 sm:bottom-6">
            {desktopSlides.map((_, slideIndex) => (
              <button
                key={slideIndex}
                type="button"
                onClick={() => setIndex(slideIndex)}
                aria-label={`Go to slide ${slideIndex + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  slideIndex === index
                    ? "w-6 bg-ivory"
                    : "w-1.5 bg-ivory/50 hover:bg-ivory/80"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

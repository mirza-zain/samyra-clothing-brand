import Link from "next/link";
import { LotusMark } from "./SamyraLogo";

const highlights = [
  "Ready-to-wear luxury basics",
  "Custom orders available",
  "Advance payment only",
  "Delivering worldwide",
];

export default function Hero() {
  return (
    <>
      <section className="bg-burgundy text-sand">
        <div className="mx-auto flex min-h-[76vh] max-w-[1400px] flex-col items-center justify-center px-5 py-20 text-center sm:px-8 lg:py-28">
          <LotusMark className="h-16 w-auto text-sand sm:h-20 lg:h-24" />

          <h1 className="mt-4 font-display text-5xl font-normal tracking-[0.22em] text-sand sm:text-6xl lg:text-7xl">
            SAMYRA
          </h1>

          <p className="mt-3 text-[11px] uppercase tracking-[0.34em] text-sand/75 sm:text-xs">
            Modern Eastern Wear
          </p>

          <div className="mt-10 flex w-full max-w-xs flex-col gap-3 sm:mt-12 sm:max-w-md sm:flex-row sm:justify-center">
            <Link
              href="/#shop"
              className="inline-flex flex-1 items-center justify-center bg-sand px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.22em] text-burgundy transition-colors hover:bg-ivory"
            >
              Shop the edit
            </Link>
            <Link
              href="/#how-to-order"
              className="inline-flex flex-1 items-center justify-center border border-sand/55 bg-transparent px-7 py-3.5 text-[11px] uppercase tracking-[0.22em] text-sand transition-colors hover:border-sand hover:bg-sand/10"
            >
              How to order
            </Link>
          </div>
        </div>
      </section>

      {/* Value proposition 2x2 / 4-col grid */}
      <section className="border-b border-line bg-ivory">
        <div className="mx-auto grid max-w-[1400px] grid-cols-2 lg:grid-cols-4">
          {highlights.map((item, idx) => (
            <div
              key={item}
              className={`flex items-center justify-center px-4 py-6 text-center sm:py-7 ${
                idx % 2 === 0 ? "border-r border-line" : "lg:border-r lg:border-line"
              } ${idx < 2 ? "border-b border-line lg:border-b-0" : ""} ${
                idx === 3 ? "lg:border-r-0" : ""
              }`}
            >
              <p className="max-w-[18ch] text-[10px] uppercase leading-relaxed tracking-[0.2em] text-ink/85 sm:text-[11px]">
                {item}
              </p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

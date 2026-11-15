import type { Metadata } from "next";
import { Suspense } from "react";
import ShopContent from "../(component)/ShopContent";
import { products } from "../(component)/products";

export const metadata: Metadata = {
  title: "Collection",
  description:
    "Shop Samyra ready-to-wear and hijab collections. Premium fabrics, modest silhouettes, made in small batches.",
};

function ShopSkeleton() {
  return (
    <>
      <div className="flex flex-col gap-6 py-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex gap-7">
          {[64, 72, 56, 88].map((width) => (
            <span
              key={width}
              className="h-3 animate-pulse bg-line/60"
              style={{ width }}
            />
          ))}
        </div>
        <span className="h-3 w-40 animate-pulse bg-line/60" />
      </div>
      <div className="grid grid-cols-2 gap-x-5 gap-y-12 pb-20 lg:grid-cols-4 lg:pb-28">
        {products.slice(0, 8).map((product) => (
          <div key={product.id}>
            <div className="aspect-[3/4] animate-pulse bg-line/40" />
            <div className="mt-4 h-3 w-3/4 animate-pulse bg-line/60" />
            <div className="mt-2 h-3 w-1/3 animate-pulse bg-line/60" />
          </div>
        ))}
      </div>
    </>
  );
}

export default function ShopPage({ searchParams }: PageProps<"/product">) {
  return (
    <div className="mx-auto max-w-[1500px] px-5 sm:px-8 lg:px-10">
      {/* Page header — part of the static shell */}
      <header className="border-b border-line py-12 lg:py-16">
        <p className="text-[10px] uppercase tracking-[0.28em] text-clay">
          Collection
        </p>
        <h1 className="mt-3 font-display text-5xl leading-none text-ink lg:text-6xl">
          All pieces
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-clay">
          Ready-to-wear and hijabs, cut from premium fabrics and made in small
          batches.
        </p>
      </header>

      <Suspense fallback={<ShopSkeleton />}>
        <ShopContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

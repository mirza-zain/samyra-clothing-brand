import { Suspense } from "react";
import Hero from "./(component)/Hero";
import CategoryGrid from "./(component)/CategoryGrid";
import FeaturedProducts from "./(component)/FeaturedProducts";
import StorySection from "./(component)/StorySection";
import Newsletter from "./(component)/Newsletter";

function FeaturedSkeleton() {
  return (
    <section className="border-t border-line bg-paper py-16 lg:py-24">
      <div className="mx-auto max-w-[1500px] px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-5 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="h-3 w-16 animate-pulse bg-line/60" />
            <div className="mt-4 h-9 w-52 animate-pulse bg-line/50" />
          </div>
          <div className="h-3 w-20 animate-pulse bg-line/60" />
        </div>
        <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index}>
              <div className="aspect-[3/4] animate-pulse bg-line/40" />
              <div className="mt-4 h-3 w-3/4 animate-pulse bg-line/60" />
              <div className="mt-2 h-3 w-1/3 animate-pulse bg-line/60" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <CategoryGrid />
      <Suspense fallback={<FeaturedSkeleton />}>
        <FeaturedProducts />
      </Suspense>
      <StorySection />
      <Newsletter />
    </>
  );
}

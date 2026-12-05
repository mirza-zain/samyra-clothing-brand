import { Suspense } from "react";
import Hero from "./(component)/Hero";
import FeaturedProducts from "./(component)/FeaturedProducts";
import StorySection from "./(component)/StorySection";
import HowToOrderSection from "./(component)/HowToOrderSection";
import PoliciesSection from "./(component)/PoliciesSection";

function FeaturedSkeleton() {
  return (
    <section id="shop" className="bg-paper py-16 lg:py-24">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="h-3 w-28 animate-pulse bg-line/60" />
            <div className="mt-3 h-10 w-52 animate-pulse bg-line/50" />
          </div>
          <div className="h-3 w-24 animate-pulse bg-line/60" />
        </div>
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4 lg:gap-y-12">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index}>
              <div className="aspect-[3/4] animate-pulse bg-line/40" />
              <div className="mt-3 h-4 w-3/4 animate-pulse bg-line/60" />
              <div className="mt-2 h-3 w-1/2 animate-pulse bg-line/60" />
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
      <Suspense fallback={<FeaturedSkeleton />}>
        <FeaturedProducts />
      </Suspense>
      <Suspense fallback={null}>
        <StorySection />
      </Suspense>
      <Suspense fallback={null}>
        <HowToOrderSection />
      </Suspense>
      <PoliciesSection />
    </>
  );
}

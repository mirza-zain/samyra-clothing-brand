import Hero from "./(component)/Hero";
import CategoryGrid from "./(component)/CategoryGrid";
import FeaturedProducts from "./(component)/FeaturedProducts";
import StorySection from "./(component)/StorySection";
import Newsletter from "./(component)/Newsletter";

export default function Home() {
  return (
    <>
      <Hero />
      <CategoryGrid />
      <FeaturedProducts />
      <StorySection />
      <Newsletter />
    </>
  );
}

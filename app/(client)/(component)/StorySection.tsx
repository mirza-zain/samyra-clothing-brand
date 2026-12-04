import Image from "next/image";

export default function StorySection() {
  return (
    <section id="story" className="border-t border-line bg-blush py-16 lg:py-24">
      <div className="mx-auto grid max-w-[1400px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-10">
        <div className="max-w-xl lg:col-span-7">
          <p className="text-[10px] uppercase tracking-[0.28em] text-burgundy/80">
            Our Story
          </p>
          <h2 className="mt-3 font-display text-4xl font-normal leading-tight text-ink sm:text-5xl">
            Made with <em className="italic">ease.</em>
          </h2>

          <div className="mt-7 space-y-5 text-[15px] leading-relaxed text-ink/85 sm:text-base">
            <p>
              Samyra is made from two names, Sameer and Yusra. Sameer means a
              gentle breeze, and Yusra means ease. Together they became the
              feeling behind every piece.
            </p>
            <p>
              We make ready-to-wear luxury basics in rich burgundy, chocolate
              brown and ivory, with quiet details and soft, comfortable cuts for
              everyday wear and the occasions that matter.
            </p>
          </div>
        </div>

        <div className="relative aspect-video overflow-hidden rounded-xl border border-line bg-paper lg:col-span-5">
          <Image
            src="/images/story-banner.jpg"
            alt="The Story Behind Samyra"
            fill
            unoptimized
            sizes="(max-width: 1024px) 100vw, 40vw"
            className="object-cover object-center"
          />
        </div>
      </div>
    </section>
  );
}

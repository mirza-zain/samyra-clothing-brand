import Link from "next/link";
import { connection } from "next/server";
import { getStoreContactAndBank } from "@/app/lib/settings";

export default async function HowToOrderSection() {
  await connection();
  const info = await getStoreContactAndBank();

  const steps = [
    {
      number: "1",
      title: "Choose your piece.",
      description: "Pick from the collection or ask for a custom order.",
    },
    {
      number: "2",
      title: "Order on site or Instagram.",
      description: `Place a direct order right here on our website, or send your size and the piece you want to ${info.instagramHandle} on Instagram.`,
    },
    {
      number: "3",
      title: "Pay in advance.",
      description:
        "We confirm your order once your advance payment is verified.",
    },
    {
      number: "4",
      title: "Delivered to you.",
      description:
        "We ship across Pakistan and worldwide with tracking.",
    },
  ];
  return (
    <section
      id="how-to-order"
      className="border-t border-line bg-ivory py-16 lg:py-24"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.28em] text-burgundy/80">
              Ordering
            </p>
            <h2 className="mt-2.5 font-display text-4xl font-normal leading-none text-ink sm:text-5xl">
              How to <em className="italic">order</em>
            </h2>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/product"
              className="inline-flex items-center justify-center bg-burgundy px-5 py-2.5 text-[10px] uppercase tracking-[0.2em] text-ivory transition-colors hover:bg-burgundy-deep"
            >
              Order on site
            </Link>
            <a
              href={info.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center border border-burgundy/40 px-5 py-2.5 text-[10px] uppercase tracking-[0.2em] text-burgundy transition-colors hover:border-burgundy hover:bg-burgundy/5"
            >
              Order on Instagram
            </a>
          </div>
        </div>

        <ol className="mt-10 divide-y divide-line border-t border-line">
          {steps.map((step) => (
            <li
              key={step.number}
              className="grid grid-cols-[2.25rem_1fr] items-baseline gap-4 py-6 sm:grid-cols-[3rem_1fr] sm:py-7"
            >
              <span className="font-display text-xl text-burgundy sm:text-2xl">
                {step.number}
              </span>
              <div>
                <h3 className="text-sm font-semibold text-ink sm:text-base">
                  {step.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-clay">
                  {step.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

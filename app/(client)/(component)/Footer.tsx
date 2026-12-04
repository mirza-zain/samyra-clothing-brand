import Link from "next/link";
import { cacheLife } from "next/cache";
import { connection } from "next/server";
import { LotusMark } from "./SamyraLogo";
import { getStoreContactAndBank } from "@/app/lib/settings";

async function getCopyrightYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export default async function Footer() {
  await connection();
  const [year, info] = await Promise.all([
    getCopyrightYear(),
    getStoreContactAndBank(),
  ]);

  const contactLinks = [
    {
      label: info.contactEmail,
      href: `mailto:${info.contactEmail}`,
      external: false,
    },
    {
      label: `Instagram · ${info.instagramHandle}`,
      href: info.instagramUrl,
      external: true,
    },
    {
      label: `Facebook · ${info.facebookLabel}`,
      href: info.facebookUrl,
      external: true,
    },
  ];

  return (
    <footer id="contact" className="bg-burgundy text-sand">
      <div className="mx-auto max-w-[1400px] px-5 py-16 text-center sm:px-8 lg:py-24">
        <p className="text-[10px] uppercase tracking-[0.3em] text-sand/65">
          Get in touch
        </p>
        <h2 className="mt-3 font-display text-4xl font-normal text-sand sm:text-5xl">
          Contact <em className="italic">us</em>
        </h2>

        <ul className="mt-8 flex flex-col items-center gap-3.5">
          {contactLinks.map((item) => (
            <li key={item.label}>
              <a
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
                className="font-display text-lg text-sand/90 underline decoration-sand/40 underline-offset-4 transition-colors hover:text-ivory hover:decoration-ivory sm:text-xl"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="border-t border-sand/15">
        <div className="mx-auto flex max-w-[1400px] flex-col items-center gap-4 px-5 py-7 sm:px-8">
          <Link
            href="/"
            aria-label="Samyra home"
            className="flex flex-col items-center text-sand/90 transition-opacity hover:opacity-80"
          >
            <LotusMark className="h-6 w-auto" />
            <span className="mt-0.5 font-display text-xs tracking-[0.26em]">
              SAMYRA
            </span>
          </Link>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[10px] uppercase tracking-[0.2em] text-sand/60">
            <Link href="/product" className="transition-colors hover:text-sand">
              Collection
            </Link>
            <Link href="/track" className="transition-colors hover:text-sand">
              Track Order
            </Link>
            <Link href="/contact" className="transition-colors hover:text-sand">
              Enquire
            </Link>
            <span>© {year} Samyra</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

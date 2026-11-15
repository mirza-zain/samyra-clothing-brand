import Image from "next/image";
import Link from "next/link";
import { cacheLife } from "next/cache";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";

async function getCopyrightYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

const columns = [
  {
    title: "Shop",
    links: [
      { name: "New Arrivals", href: "/product" },
      { name: "Clothing", href: "/product?category=clothes" },
      { name: "Hijabs", href: "/product?category=hijabs" },
      { name: "All Pieces", href: "/product" },
    ],
  },
  {
    title: "Support",
    links: [
      { name: "Track Order", href: "/track" },
      { name: "Shipping & Delivery", href: "/contact" },
      { name: "Exchange Policy", href: "/contact" },
      { name: "Contact Us", href: "/contact" },
    ],
  },
  {
    title: "House",
    links: [
      { name: "Our Story", href: "/#story" },
      { name: "Careers", href: "/contact" },
      { name: "Press", href: "/contact" },
      { name: "Stockists", href: "/contact" },
    ],
  },
];

const socials = [
  { name: "Instagram", href: "#" },
  { name: "Facebook", href: "#" },
  { name: "WhatsApp", href: "#" },
];

export default async function Footer() {
  const year = await getCopyrightYear();

  return (
    <footer className="border-t border-line bg-ivory">
      <div className="mx-auto grid max-w-[1500px] gap-12 px-5 py-14 sm:px-8 lg:grid-cols-12 lg:px-10 lg:py-16">
        <div className="lg:col-span-5">
          <Link
            href="/"
            aria-label="Samyra home"
            className="inline-flex items-center gap-3"
          >
            <Image
              src="/logo-mark.png"
              alt=""
              width={608}
              height={779}
              className="h-11 w-auto"
            />
            <span className="font-display text-xl tracking-[0.32em] text-burgundy">
              SAMYRA
            </span>
          </Link>

          <p className="mt-3 text-[10px] uppercase tracking-[0.24em] text-clay">
            Elegance in every detail
          </p>

          <p className="mt-6 max-w-xs text-sm leading-relaxed text-clay">
            Premium clothing and hijabs for the modern modest wardrobe.
            Designed in Lahore, worn everywhere.
          </p>

          <div className="mt-6 flex items-center gap-5">
            {socials.map((social) => (
              <a
                key={social.name}
                href={social.href}
                className="text-[10px] uppercase tracking-[0.18em] text-clay transition-colors hover:text-burgundy"
              >
                {social.name}
              </a>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
          {columns.map((column) => (
            <div key={column.title}>
              <h3 className="text-[10px] uppercase tracking-[0.22em] text-ink">
                {column.title}
              </h3>
              <ul className="mt-5 space-y-3">
                {column.links.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-sm text-clay transition-colors hover:text-burgundy"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[1500px] flex-col gap-6 px-5 py-6 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-10">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-clay">
            <span className="flex items-center gap-2">
              <MapPin size={13} strokeWidth={1.5} className="text-gold" />
              D.H.A, Lahore, Pakistan
            </span>
            <span className="flex items-center gap-2">
              <Phone size={13} strokeWidth={1.5} className="text-gold" />
              +92 300 0000000
            </span>
            <span className="flex items-center gap-2">
              <Mail size={13} strokeWidth={1.5} className="text-gold" />
              hello@samyra.com
            </span>
          </div>

          <div className="flex items-center gap-6 text-[10px] uppercase tracking-[0.18em] text-clay">
            <span>© {year} Samyra</span>
            <a href="#" className="link-underline flex items-center gap-1">
              Privacy
              <ArrowUpRight size={12} strokeWidth={1.5} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

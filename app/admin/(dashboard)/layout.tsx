import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { headers } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import {
  ExternalLink,
  LayoutDashboard,
  Package,
  ShoppingBag,
  SlidersHorizontal,
  Tag,
  Users,
} from "lucide-react";
import { auth } from "@/app/lib/auth";
import SignOutButton from "./(component)/SignOutButton";

export const instant = false;

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

const navItems = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: ShoppingBag },
  { href: "/admin/orders", label: "Orders", icon: Package },
  { href: "/admin/settings", label: "Size Chart & Delivery", icon: SlidersHorizontal },
  { href: "/admin/promo-codes", label: "Promo Codes", icon: Tag },
  { href: "/admin/subscribers", label: "Custom Orders & Messages", icon: Users },
];

function AdminShellSkeleton() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper">
      <p className="text-[10px] uppercase tracking-[0.24em] text-clay">
        Loading admin…
      </p>
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<AdminShellSkeleton />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}

async function AdminShell({ children }: { children: React.ReactNode }) {
  await connection();
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    redirect("/admin/login");
  }

  if (session.user.role !== "admin") {
    redirect("/");
  }

  return (
    <div className="flex min-h-screen flex-col bg-paper md:flex-row print:block print:bg-white">
      <aside className="w-full shrink-0 border-b border-line bg-ivory px-5 py-5 md:flex md:min-h-screen md:w-64 md:flex-col md:border-b-0 md:border-r md:px-6 md:py-8 print:hidden">
        <div className="border-b border-line pb-5">
          <Link
            href="/admin"
            className="font-display text-2xl tracking-[0.18em] text-burgundy"
          >
            SAMYRA
          </Link>
          <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-clay">
            Store Manager
          </p>
        </div>

        <nav className="mt-6 flex gap-4 overflow-x-auto text-xs md:flex-col md:gap-1.5">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex shrink-0 items-center gap-3 rounded-sm px-2.5 py-2 text-ink/80 transition-colors hover:bg-paper hover:text-burgundy"
            >
              <item.icon size={16} strokeWidth={1.5} className="text-clay" />
              <span className="whitespace-nowrap">{item.label}</span>
            </Link>
          ))}

          <Link
            href="/product"
            className="flex shrink-0 items-center gap-3 rounded-sm px-2.5 py-2 text-clay transition-colors hover:bg-paper hover:text-burgundy md:mt-2 md:border-t md:border-line md:pt-4"
          >
            <ExternalLink size={16} strokeWidth={1.5} />
            <span className="whitespace-nowrap">View Store</span>
          </Link>
        </nav>

        <div className="mt-6 space-y-3 border-t border-line pt-5 md:mt-auto">
          <p className="truncate text-xs text-clay">{session.user.email}</p>
          <SignOutButton />
        </div>
      </aside>

      <div className="flex-1 print:w-full">{children}</div>
    </div>
  );
}

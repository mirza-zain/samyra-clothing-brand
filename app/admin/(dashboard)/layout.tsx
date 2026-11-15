import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { headers } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { auth } from "@/app/lib/auth";
import SignOutButton from "./(component)/SignOutButton";

export const instant = false;

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

function AdminShellSkeleton() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper">
      <p className="text-[10px] uppercase tracking-[0.24em] text-clay">
        Checking session…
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
      <aside className="w-full shrink-0 border-b border-line bg-ivory px-5 py-5 md:flex md:min-h-screen md:w-60 md:flex-col md:border-b-0 md:border-r md:px-6 md:py-8 print:hidden">
        <div className="border-b border-line pb-5">
          <Link
            href="/admin"
            className="font-display text-2xl tracking-[0.18em] text-burgundy"
          >
            SAMYRA
          </Link>
          <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-clay">Admin</p>
        </div>

        <nav className="mt-6 flex gap-5 overflow-x-auto text-[11px] uppercase tracking-[0.16em] md:flex-col md:gap-3">
          <Link href="/admin" className="text-ink transition-colors hover:text-burgundy">
            Dashboard
          </Link>
          <Link
            href="/admin/products"
            className="text-clay transition-colors hover:text-burgundy"
          >
            Products
          </Link>
          <Link
            href="/admin/orders"
            className="text-clay transition-colors hover:text-burgundy"
          >
            Orders
          </Link>
          <Link
            href="/admin/subscribers"
            className="whitespace-nowrap text-clay transition-colors hover:text-burgundy"
          >
            Subscribers
          </Link>
          <Link
            href="/admin/promo-codes"
            className="whitespace-nowrap text-clay transition-colors hover:text-burgundy"
          >
            Promo codes
          </Link>
          <Link
            href="/admin/settings"
            className="whitespace-nowrap text-clay transition-colors hover:text-burgundy"
          >
            Settings
          </Link>
          <Link
            href="/product"
            className="whitespace-nowrap text-clay transition-colors hover:text-burgundy"
          >
            View store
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

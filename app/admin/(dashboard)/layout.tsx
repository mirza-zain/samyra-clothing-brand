import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/app/lib/auth";

export const instant = false;

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    redirect("/admin/login");
  }

  if (session.user.role !== "admin") {
    redirect("/");
  }

  return (
    <div className="flex min-h-screen flex-col bg-paper md:flex-row">
      <aside className="w-full shrink-0 border-b border-line bg-ivory px-5 py-5 md:min-h-screen md:w-60 md:border-b-0 md:border-r md:px-6 md:py-8">
        <div className="border-b border-line pb-5">
          <Link href="/admin" className="font-display text-2xl tracking-[0.18em] text-burgundy">
            SAMYRA
          </Link>
          <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-clay">
            Admin
          </p>
        </div>

        <nav className="mt-6 flex gap-4 overflow-x-auto text-[11px] uppercase tracking-[0.16em] md:flex-col md:gap-3">
          <Link href="/admin" className="text-ink transition-colors hover:text-burgundy">
            Dashboard
          </Link>
          <Link href="/product" className="text-clay transition-colors hover:text-burgundy">
            View store
          </Link>
        </nav>

        <div className="mt-6 border-t border-line pt-5 md:mt-auto">
          <p className="text-xs text-clay">{session.user.email}</p>
        </div>
      </aside>

      <div className="flex-1">{children}</div>
    </div>
  );
}

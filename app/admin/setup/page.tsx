import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/app/lib/db";
import { user } from "@/app/db/schema";
import SetupForm from "./setup-form";

export const instant = false;

export const metadata: Metadata = {
  title: "Admin setup · Samyra",
  robots: { index: false, follow: false },
};

export default async function AdminSetupPage() {
  await connection();
  const admins = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.role, "admin"))
    .limit(1);

  if (admins.length > 0) {
    redirect("/admin/login");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-paper px-5 py-16">
      <div className="w-full max-w-md border border-line bg-ivory p-8">
        <p className="text-[10px] uppercase tracking-[0.28em] text-clay">Samyra</p>
        <h1 className="mt-3 font-sans font-semibold text-3xl tracking-tight text-ink">Create admin account</h1>
        <p className="mt-2 text-sm leading-relaxed text-clay">
          This first-run setup creates the owner account. It disappears once an
          admin exists.
        </p>

        <SetupForm />

        <Link
          href="/"
          className="mt-6 block text-center text-[10px] uppercase tracking-[0.16em] text-clay transition-colors hover:text-burgundy"
        >
          Back to store
        </Link>
      </div>
    </main>
  );
}

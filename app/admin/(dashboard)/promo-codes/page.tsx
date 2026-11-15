import type { Metadata } from "next";
import { desc } from "drizzle-orm";
import { connection } from "next/server";
import { db } from "@/app/lib/db";
import { discountCodes } from "@/app/db/schema";
import PromoCodesManager, {
  type PromoCode,
} from "../(component)/PromoCodesManager";

export const instant = false;

export const metadata: Metadata = {
  title: "Promo codes · Admin",
  robots: { index: false, follow: false },
};

export default async function AdminPromoCodesPage() {
  await connection();

  const rows = await db
    .select()
    .from(discountCodes)
    .orderBy(desc(discountCodes.id));

  // eslint-disable-next-line react-hooks/purity -- server-side snapshot for expiry status
  const now = Date.now();

  const codes: PromoCode[] = rows.map((row) => ({
    id: row.id,
    code: row.code,
    type: row.type === "fixed" ? "fixed" : "percentage",
    value: Number(row.value),
    minAmount: Number(row.minAmount),
    maxUses: row.maxUses,
    usedCount: row.usedCount,
    expiresAt: row.expiresAt ? row.expiresAt.toISOString() : null,
    active: row.active,
    expired: row.expiresAt ? row.expiresAt.getTime() < now : false,
  }));

  return (
    <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 lg:px-10">
      <header className="border-b border-line pb-8">
        <p className="text-[10px] uppercase tracking-[0.28em] text-clay">
          Marketing
        </p>
        <h1 className="mt-3 font-sans font-semibold text-4xl leading-none tracking-tight text-ink lg:text-5xl">
          Promo codes
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-clay">
          Create your own discount codes, choose whether they take a percentage
          or a fixed amount off, and limit them by order value, number of uses,
          or expiry date.
        </p>
      </header>

      <PromoCodesManager codes={codes} />
    </main>
  );
}

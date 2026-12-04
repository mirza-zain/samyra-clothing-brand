import type { Metadata } from "next";
import { connection } from "next/server";
import { desc } from "drizzle-orm";
import { db } from "@/app/lib/db";
import { contactInquiries } from "@/app/db/schema";
import { formatDateTime } from "@/app/lib/format";
import InquiriesManager from "../(component)/InquiriesManager";

export const instant = false;

export const metadata: Metadata = {
  title: "Custom Orders & Messages · Admin",
  robots: { index: false, follow: false },
};

export default async function AdminInquiriesPage() {
  await connection();

  const rows = await db
    .select()
    .from(contactInquiries)
    .orderBy(desc(contactInquiries.createdAt));

  const inquiries = rows.map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    inquiryType: row.inquiryType,
    orderNumber: row.orderNumber,
    message: row.message,
    createdAt: formatDateTime(row.createdAt),
  }));

  return (
    <main className="mx-auto max-w-4xl px-5 py-10 sm:px-8 lg:px-10">
      <header className="border-b border-line pb-8">
        <p className="text-[10px] uppercase tracking-[0.28em] text-clay">
          Customer Messages
        </p>
        <h1 className="mt-3 font-sans text-4xl font-semibold leading-none tracking-tight text-ink lg:text-5xl">
          Custom Orders &amp; Messages
        </h1>
        <p className="mt-3 text-sm text-clay">
          {inquiries.length}{" "}
          {inquiries.length === 1 ? "message" : "messages"} from customers
          requesting custom orders or asking about an order.
        </p>
      </header>

      <InquiriesManager initial={inquiries} />
    </main>
  );
}

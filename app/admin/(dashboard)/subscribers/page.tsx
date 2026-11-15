import type { Metadata } from "next";
import { connection } from "next/server";
import { desc } from "drizzle-orm";
import { db } from "@/app/lib/db";
import { newsletterSubscribers } from "@/app/db/schema";
import { formatDateTime } from "@/app/lib/format";

export const instant = false;

export const metadata: Metadata = {
  title: "Subscribers · Admin",
  robots: { index: false, follow: false },
};

export default async function AdminSubscribersPage() {
  await connection();

  const subscribers = await db
    .select()
    .from(newsletterSubscribers)
    .orderBy(desc(newsletterSubscribers.createdAt));

  return (
    <main className="mx-auto max-w-4xl px-5 py-10 sm:px-8 lg:px-10">
      <header className="border-b border-line pb-8">
        <p className="text-[10px] uppercase tracking-[0.28em] text-clay">Audience</p>
        <h1 className="mt-3 font-sans font-semibold text-4xl leading-none tracking-tight text-ink lg:text-5xl">
          Subscribers
        </h1>
        <p className="mt-3 text-sm text-clay">
          {subscribers.length} {subscribers.length === 1 ? "email" : "emails"} on
          the Samyra Circle list.
        </p>
      </header>

      {subscribers.length === 0 ? (
        <div className="mt-10 border border-dashed border-line px-6 py-20 text-center">
          <p className="font-sans font-medium text-2xl text-ink">No subscribers yet</p>
          <p className="mt-2 text-sm text-clay">
            Emails collected from the homepage newsletter appear here.
          </p>
        </div>
      ) : (
        <ul className="mt-8 divide-y divide-line border-y border-line">
          {subscribers.map((subscriber) => (
            <li
              key={subscriber.id}
              className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <span className="text-sm text-ink">{subscriber.email}</span>
              <span className="text-[10px] uppercase tracking-[0.14em] text-clay">
                Joined {formatDateTime(subscriber.createdAt)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

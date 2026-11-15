import type { Metadata } from "next";
import { connection } from "next/server";
import { getDeliveryCities, getDeliverySettings } from "@/app/lib/settings";
import DeliveryCitiesManager from "../(component)/DeliveryCitiesManager";
import DeliverySettingsForm from "../(component)/DeliverySettingsForm";

export const instant = false;

export const metadata: Metadata = {
  title: "Settings · Admin",
  robots: { index: false, follow: false },
};

export default async function AdminSettingsPage() {
  await connection();
  const [delivery, cities] = await Promise.all([
    getDeliverySettings(),
    getDeliveryCities(),
  ]);

  return (
    <main className="mx-auto max-w-3xl px-5 py-10 sm:px-8 lg:px-10">
      <header className="border-b border-line pb-8">
        <p className="text-[10px] uppercase tracking-[0.28em] text-clay">
          Store settings
        </p>
        <h1 className="mt-3 font-sans font-semibold text-4xl leading-none tracking-tight text-ink lg:text-5xl">
          Delivery
        </h1>
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-clay">
          Set delivery charges for Pakistan by city, a default rate for other
          Pakistani locations, and a separate international rate. You can also
          offer free delivery in Pakistan above a chosen order value.
        </p>
      </header>

      <DeliverySettingsForm initial={delivery} />
      <DeliveryCitiesManager cities={cities} />
    </main>
  );
}

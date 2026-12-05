import type { Metadata } from "next";
import { connection } from "next/server";
import {
  getDeliveryCities,
  getDeliverySettings,
  getSizeChartImage,
  getStoryContent,
  getStoreContactAndBank,
} from "@/app/lib/settings";
import BankAndSocialForm from "../(component)/BankAndSocialForm";
import DeliveryCitiesManager from "../(component)/DeliveryCitiesManager";
import DeliverySettingsForm from "../(component)/DeliverySettingsForm";
import SizeChartForm from "../(component)/SizeChartForm";
import StorySettingsForm from "../(component)/StorySettingsForm";

export const instant = false;

export const metadata: Metadata = {
  title: "Settings · Admin",
  robots: { index: false, follow: false },
};

export default async function AdminSettingsPage() {
  await connection();
  const [delivery, cities, sizeChartImage, story, contactAndBank] = await Promise.all([
    getDeliverySettings(),
    getDeliveryCities(),
    getSizeChartImage(),
    getStoryContent(),
    getStoreContactAndBank(),
  ]);

  return (
    <main className="mx-auto max-w-3xl px-5 py-10 sm:px-8 lg:px-10">
      <header className="border-b border-line pb-8">
        <p className="text-[10px] uppercase tracking-[0.28em] text-clay">
          Store settings
        </p>
        <h1 className="mt-3 font-sans text-4xl font-semibold leading-none tracking-tight text-ink lg:text-5xl">
          Store Settings
        </h1>
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-clay">
          Edit your homepage story, update bank &amp; social details, and manage
          delivery settings.
        </p>
      </header>

      <BankAndSocialForm initial={contactAndBank} />
      <SizeChartForm initial={sizeChartImage} />
      <StorySettingsForm initial={story} />
      <DeliverySettingsForm initial={delivery} />
      <DeliveryCitiesManager cities={cities} />
    </main>
  );
}

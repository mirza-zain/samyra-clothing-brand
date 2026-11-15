import type { Metadata } from "next";
import { connection } from "next/server";
import TrackForm from "../(component)/TrackForm";

export const instant = false;

export const metadata: Metadata = {
  title: "Track order",
  description: "Track a Samyra order with your order number.",
};

export default async function TrackPage({ searchParams }: PageProps<"/track">) {
  await connection();
  const params = await searchParams;
  const initialId = typeof params.order === "string" ? params.order : "";

  return <TrackForm initialId={initialId} />;
}

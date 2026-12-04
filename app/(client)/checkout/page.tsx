import { connection } from "next/server";
import CheckoutView from "../(component)/CheckoutView";
import {
  getActiveDeliveryCities,
  getDeliverySettings,
  getStoreContactAndBank,
} from "@/app/lib/settings";

export const instant = false;

export default async function CheckoutPage() {
  await connection();
  const [delivery, cities, contactAndBank] = await Promise.all([
    getDeliverySettings(),
    getActiveDeliveryCities(),
    getStoreContactAndBank(),
  ]);

  return (
    <CheckoutView
      delivery={delivery}
      cities={cities}
      bank={contactAndBank}
    />
  );
}

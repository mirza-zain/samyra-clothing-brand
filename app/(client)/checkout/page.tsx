import { connection } from "next/server";
import CheckoutView from "../(component)/CheckoutView";
import {
  getActiveDeliveryCities,
  getDeliverySettings,
} from "@/app/lib/settings";

export const instant = false;

export default async function CheckoutPage() {
  await connection();
  const [delivery, cities] = await Promise.all([
    getDeliverySettings(),
    getActiveDeliveryCities(),
  ]);

  return <CheckoutView delivery={delivery} cities={cities} />;
}

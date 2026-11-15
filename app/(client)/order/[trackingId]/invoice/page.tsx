import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft } from "lucide-react";
import { getOrderByTrackingId } from "@/app/lib/orders";
import InvoiceDocument from "@/app/(component)/InvoiceDocument";
import PrintButton from "@/app/(component)/PrintButton";

export const instant = false;

export const metadata: Metadata = {
  title: "Invoice",
  robots: { index: false, follow: false },
};

export default async function OrderInvoicePage({
  params,
}: {
  params: Promise<{ trackingId: string }>;
}) {
  await connection();
  const { trackingId } = await params;
  const order = await getOrderByTrackingId(trackingId);

  if (!order) notFound();

  return (
    <main className="mx-auto max-w-[900px] px-5 py-10 sm:px-8 print:max-w-none print:px-0 print:py-0">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href={`/order/${order.trackingId}`}
          className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-clay transition-colors hover:text-burgundy"
        >
          <ArrowLeft size={13} strokeWidth={1.5} />
          Back to order
        </Link>
        <PrintButton />
      </div>

      <div className="border border-line bg-white print:border-0">
        <InvoiceDocument
          order={{
            trackingId: order.trackingId,
            createdAt: order.createdAt,
            status: order.status,
            paymentStatus: order.paymentStatus,
            paymentMethod: order.paymentMethod,
            firstName: order.firstName,
            lastName: order.lastName,
            email: order.email,
            phoneNum: order.phoneNum,
            address: order.address,
            city: order.city,
            country: order.country,
            subTotal: order.subTotal,
            discountAmount: order.discountAmount,
            deliveryAmount: order.deliveryAmount,
            totalAmount: order.totalAmount,
            discountCode: order.discountCode,
            items: order.items.map((item) => ({
              name: item.name,
              variantLabel: item.variantLabel,
              quantity: item.quantity,
              price: item.price,
            })),
          }}
        />
      </div>
    </main>
  );
}

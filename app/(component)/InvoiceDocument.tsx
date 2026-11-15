import { formatDateTime, formatPrice } from "@/app/lib/format";

export interface InvoiceItem {
  name: string;
  variantLabel?: string | null;
  quantity: number;
  price: number;
}

export interface InvoiceOrder {
  trackingId: string;
  createdAt: string | Date;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNum: string;
  address: string;
  city: string;
  country: string;
  subTotal: number;
  discountAmount: number;
  deliveryAmount: number;
  totalAmount: number;
  discountCode?: string | null;
  items: InvoiceItem[];
}

const paymentLabel = (method: string, status: string) => {
  if (method === "cod") return "Cash on delivery";
  if (status === "paid") return "Paid (bank transfer)";
  if (status === "pending_verification") return "Bank transfer — receipt under review";
  if (status === "refunded") return "Refunded";
  return "Bank transfer — payment pending";
};

export default function InvoiceDocument({ order }: { order: InvoiceOrder }) {
  const created =
    typeof order.createdAt === "string"
      ? new Date(order.createdAt)
      : order.createdAt;

  return (
    <article className="mx-auto max-w-[800px] bg-white p-8 text-[#1a1613] print:max-w-none print:p-0">
      <header className="flex flex-col gap-6 border-b border-[#e2d9cb] pb-6 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="font-serif text-3xl tracking-[0.18em] text-[#661013]">
            SAMYRA
          </p>
          <p className="mt-2 text-xs leading-relaxed text-[#63574c]">
            Modest Womenswear
            <br />
            Karachi, Pakistan
            <br />
            hello@samyra.com
          </p>
        </div>
        <div className="text-sm sm:text-right">
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#63574c]">
            Invoice / Packing slip
          </p>
          <p className="mt-1 font-serif text-2xl text-[#1a1613]">
            {order.trackingId}
          </p>
          <p className="mt-1 text-xs text-[#63574c]">
            {formatDateTime(created)}
          </p>
        </div>
      </header>

      <section className="mt-6 grid gap-6 sm:grid-cols-2">
        <div>
          <h2 className="text-[10px] uppercase tracking-[0.18em] text-[#63574c]">
            Deliver to
          </h2>
          <p className="mt-2 text-sm font-medium text-[#1a1613]">
            {order.firstName} {order.lastName}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-[#1a1613]">
            {order.address}
            <br />
            {order.city}, {order.country}
          </p>
          <p className="mt-2 text-sm text-[#1a1613]">{order.phoneNum}</p>
          <p className="text-sm text-[#63574c]">{order.email}</p>
        </div>
        <div>
          <h2 className="text-[10px] uppercase tracking-[0.18em] text-[#63574c]">
            Order details
          </h2>
          <dl className="mt-2 space-y-1.5 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-[#63574c]">Order no.</dt>
              <dd className="font-medium text-[#1a1613]">{order.trackingId}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#63574c]">Payment</dt>
              <dd className="text-right text-[#1a1613]">
                {paymentLabel(order.paymentMethod, order.paymentStatus)}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#63574c]">Status</dt>
              <dd className="capitalize text-[#1a1613]">{order.status}</dd>
            </div>
          </dl>
          {order.paymentMethod === "cod" && (
            <p className="mt-3 border border-[#e2d9cb] bg-[#fbf8f3] px-3 py-2 text-xs text-[#1a1613]">
              <span className="font-medium">Collect on delivery:</span>{" "}
              {formatPrice(order.totalAmount)}
            </p>
          )}
        </div>
      </section>

      <section className="mt-8">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-[#e2d9cb] text-left text-[10px] uppercase tracking-[0.14em] text-[#63574c]">
              <th className="py-2 pr-3 font-normal">Item</th>
              <th className="py-2 pr-3 font-normal">Variant</th>
              <th className="py-2 pr-3 text-center font-normal">Qty</th>
              <th className="py-2 pr-3 text-right font-normal">Price</th>
              <th className="py-2 text-right font-normal">Amount</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item, index) => (
              <tr
                key={`${item.name}-${index}`}
                className="border-b border-[#efe8dc] align-top"
              >
                <td className="py-3 pr-3 text-[#1a1613]">{item.name}</td>
                <td className="py-3 pr-3 text-[#63574c]">
                  {item.variantLabel || "—"}
                </td>
                <td className="py-3 pr-3 text-center text-[#1a1613]">
                  {item.quantity}
                </td>
                <td className="py-3 pr-3 text-right text-[#1a1613]">
                  {formatPrice(item.price)}
                </td>
                <td className="py-3 text-right text-[#1a1613]">
                  {formatPrice(item.price * item.quantity)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="mt-6 flex justify-end">
        <dl className="w-full max-w-xs space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-[#63574c]">Subtotal</dt>
            <dd className="text-[#1a1613]">{formatPrice(order.subTotal)}</dd>
          </div>
          {order.discountAmount > 0 && (
            <div className="flex justify-between">
              <dt className="text-[#63574c]">
                Discount{order.discountCode ? ` (${order.discountCode})` : ""}
              </dt>
              <dd className="text-[#1a1613]">
                − {formatPrice(order.discountAmount)}
              </dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-[#63574c]">Delivery</dt>
            <dd className="text-[#1a1613]">
              {order.deliveryAmount === 0
                ? "Complimentary"
                : formatPrice(order.deliveryAmount)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-[#e2d9cb] pt-2 text-base">
            <dt className="font-medium text-[#1a1613]">Total</dt>
            <dd className="font-medium text-[#1a1613]">
              {formatPrice(order.totalAmount)}
            </dd>
          </div>
        </dl>
      </section>

      <footer className="mt-10 border-t border-[#e2d9cb] pt-4 text-xs leading-relaxed text-[#63574c]">
        <p>
          Thank you for shopping with Samyra. Please keep this slip with the
          parcel for delivery and returns reference.
        </p>
      </footer>
    </article>
  );
}

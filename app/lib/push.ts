import { sendNotification, setVapidDetails } from "web-push";
import { eq } from "drizzle-orm";
import { db } from "@/app/lib/db";
import { pushSubscriptions, user } from "@/app/db/schema";

function configureWebPush() {
  const publicKey =
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? process.env.VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT ?? "mailto:hello@samyra.com";

  if (!publicKey || !privateKey) return false;

  setVapidDetails(subject, publicKey, privateKey);
  return true;
}

export async function sendNewOrderNotification(order: {
  id: number;
  trackingId?: string;
  firstName: string;
  lastName: string;
  totalAmount: string;
}) {
  if (!configureWebPush()) {
    console.warn("Web Push not configured (missing VAPID keys).");
    return;
  }

  const subscriptions = await db
    .select({
      id: pushSubscriptions.id,
      endpoint: pushSubscriptions.endpoint,
      p256dh: pushSubscriptions.p256dh,
      auth: pushSubscriptions.auth,
    })
    .from(pushSubscriptions)
    .innerJoin(user, eq(pushSubscriptions.userId, user.id))
    .where(eq(user.role, "admin"));

  const label = order.trackingId ?? `#${order.id}`;
  const payload = JSON.stringify({
    title: "New order received",
    body: `Order ${label} from ${order.firstName} ${order.lastName} · Rs ${order.totalAmount}`,
    url: "/admin/orders",
  });

  await Promise.allSettled(
    subscriptions.map(async (subscription) => {
      try {
        await sendNotification(
          {
            endpoint: subscription.endpoint,
            keys: { p256dh: subscription.p256dh, auth: subscription.auth },
          },
          payload,
        );
      } catch (error) {
        const statusCode = (error as { statusCode?: number }).statusCode;
        if (statusCode === 404 || statusCode === 410) {
          await db
            .delete(pushSubscriptions)
            .where(eq(pushSubscriptions.id, subscription.id));
        }
      }
    }),
  );
}

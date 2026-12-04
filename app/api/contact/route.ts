import { db } from "@/app/lib/db";
import { contactInquiries } from "@/app/db/schema";

const ALLOWED_TYPES = new Set(["custom_order", "order_enquiry", "general"]);

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const input = body as Record<string, unknown>;
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  const phone = typeof input.phone === "string" ? input.phone.trim() : "";
  const orderNumber = typeof input.orderNumber === "string" ? input.orderNumber.trim() : "";
  const message = typeof input.message === "string" ? input.message.trim() : "";
  const rawType = typeof input.inquiryType === "string" ? input.inquiryType : "general";
  const inquiryType = ALLOWED_TYPES.has(rawType) ? rawType : "general";

  if (!name) {
    return Response.json({ error: "Please enter your name." }, { status: 400 });
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  if (!message || message.length < 5) {
    return Response.json({ error: "Please enter your message." }, { status: 400 });
  }

  const [created] = await db
    .insert(contactInquiries)
    .values({
      name,
      email,
      phone: phone || null,
      inquiryType,
      orderNumber: orderNumber || null,
      message,
    })
    .returning();

  return Response.json({ inquiry: created }, { status: 201 });
}

import { eq } from "drizzle-orm";
import { db } from "@/app/lib/db";
import { contactInquiries } from "@/app/db/schema";
import { getAdminUser } from "@/app/lib/admin";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await getAdminUser(request);
  if (!admin) return Response.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const inquiryId = Number(id);
  if (!Number.isInteger(inquiryId)) {
    return Response.json({ error: "Invalid message." }, { status: 400 });
  }

  const [deleted] = await db
    .delete(contactInquiries)
    .where(eq(contactInquiries.id, inquiryId))
    .returning();

  if (!deleted) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  return Response.json({ deleted: true });
}

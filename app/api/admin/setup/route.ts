import { eq } from "drizzle-orm";
import { db } from "@/app/lib/db";
import { user } from "@/app/db/schema";
import { auth } from "@/app/lib/auth";

/**
 * First-run admin bootstrap. Only works while no admin account exists, so it
 * cannot be used to escalate privileges on a live store.
 */
export async function POST(request: Request) {
  const existing = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.role, "admin"))
    .limit(1);

  if (existing.length > 0) {
    return Response.json(
      { error: "An admin account already exists. Please sign in." },
      { status: 403 },
    );
  }

  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!name || !email || !password) {
    return Response.json(
      { error: "Name, email and password are required." },
      { status: 400 },
    );
  }
  if (password.length < 8) {
    return Response.json(
      { error: "Use a password with at least 8 characters." },
      { status: 400 },
    );
  }

  try {
    await auth.api.signUpEmail({
      body: { name, email, password },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to create the account.";
    return Response.json({ error: message }, { status: 400 });
  }

  const [promoted] = await db
    .update(user)
    .set({ role: "admin" })
    .where(eq(user.email, email))
    .returning({ id: user.id, email: user.email });

  if (!promoted) {
    return Response.json(
      { error: "Account created but could not be promoted. Try signing in." },
      { status: 500 },
    );
  }

  return Response.json({ ok: true });
}

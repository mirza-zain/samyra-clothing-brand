import { headers } from "next/headers";
import { auth } from "@/app/lib/auth";

/**
 * Returns the signed-in admin, or null.
 * Reads the request headers when provided (route handlers), otherwise the
 * ambient headers from a server component.
 */
export async function getAdminUser(request?: Request) {
  const session = await auth.api.getSession({
    headers: request?.headers ?? (await headers()),
  });

  if (!session || session.user.role !== "admin") return null;
  return session.user;
}

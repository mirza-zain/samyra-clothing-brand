import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth";
import { db } from "@/app/lib/db";
import * as schema from "@/app/db/schema";

const appUrl = process.env.NEXT_PUBLIC_APP_URL;

export const auth = betterAuth({
  secret:
    process.env.BETTER_AUTH_SECRET ||
    (process.env.NODE_ENV === "production"
      ? undefined
      : "dev-secret-set-BETTER_AUTH_SECRET-in-env"),
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),

  baseURL: {
    allowedHosts: [
      "localhost:*",
      "127.0.0.1:*",
      "192.168.*:*",
      "10.*:*",
      "*.vercel.app",
    ],
    protocol: "auto",
    fallback: process.env.BETTER_AUTH_URL || appUrl || "http://localhost:3000",
  },

  trustedOrigins: [
    "http://localhost:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:3001",
    "https://*.vercel.app",
    ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
    ...(appUrl ? [appUrl] : []),
    ...(process.env.BETTER_AUTH_TRUSTED_ORIGINS
      ? process.env.BETTER_AUTH_TRUSTED_ORIGINS.split(",").map((s) => s.trim())
      : []),
  ],

  user: {
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "user",
        input: false,
      },
    },
  },

  emailAndPassword: {
    enabled: true,
  },
});

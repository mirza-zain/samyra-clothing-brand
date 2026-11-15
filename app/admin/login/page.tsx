"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/app/lib/auth-client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { error: signInError } = await authClient.signIn.email({
        email,
        password,
      });
      if (signInError) {
        setError(signInError.message || "Unable to sign in.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Unable to sign in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-paper px-5 py-16">
      <div className="w-full max-w-sm border border-line bg-ivory p-8">
        <p className="text-[10px] uppercase tracking-[0.28em] text-clay">
          Samyra
        </p>
        <h1 className="mt-3 font-sans font-semibold text-3xl tracking-tight text-ink">Admin sign in</h1>

        {error && (
          <p className="mt-4 border border-burgundy/20 bg-burgundy/5 px-3 py-2 text-sm text-burgundy">
            {error}
          </p>
        )}

        <form onSubmit={onSubmit} className="mt-8 space-y-5">
          <label className="block">
            <span className="text-[10px] uppercase tracking-[0.18em] text-clay">
              Email
            </span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 w-full border-b border-line bg-transparent py-2 text-sm text-ink focus:border-burgundy focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-[10px] uppercase tracking-[0.18em] text-clay">
              Password
            </span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-2 w-full border-b border-line bg-transparent py-2 text-sm text-ink focus:border-burgundy focus:outline-none"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full bg-burgundy px-6 py-3 text-[11px] uppercase tracking-[0.22em] text-ivory transition-colors hover:bg-burgundy-deep disabled:opacity-50"
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center text-[11px] text-clay">
          First time?{" "}
          <Link
            href="/admin/setup"
            className="text-ink underline decoration-line underline-offset-4 hover:text-burgundy"
          >
            Create the admin account
          </Link>
        </p>
      </div>
    </main>
  );
}

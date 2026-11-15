"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/app/lib/auth-client";

export default function SetupForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/admin/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setError(data?.error ?? "Could not create the admin account.");
        return;
      }

      const { error: signInError } = await authClient.signIn.email({
        email,
        password,
      });

      if (signInError) {
        setError("Account created. Please sign in.");
        router.push("/admin/login");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Could not create the admin account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="mt-8 space-y-5">
      {error && (
        <p className="border border-burgundy/20 bg-burgundy/5 px-3 py-2 text-sm text-burgundy">
          {error}
        </p>
      )}

      <label className="block">
        <span className="text-[10px] uppercase tracking-[0.18em] text-clay">Name</span>
        <input
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="mt-2 w-full border-b border-line bg-transparent py-2 text-sm text-ink focus:border-burgundy focus:outline-none"
        />
      </label>

      <label className="block">
        <span className="text-[10px] uppercase tracking-[0.18em] text-clay">Email</span>
        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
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
          minLength={8}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-2 w-full border-b border-line bg-transparent py-2 text-sm text-ink focus:border-burgundy focus:outline-none"
        />
        <span className="mt-1 block text-[11px] text-clay">At least 8 characters.</span>
      </label>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-burgundy px-6 py-3 text-[11px] uppercase tracking-[0.22em] text-ivory transition-colors hover:bg-burgundy-deep disabled:opacity-50"
      >
        {loading ? "Creating…" : "Create admin account"}
      </button>

      <p className="text-center text-[11px] text-clay">
        Already set up?{" "}
        <Link
          href="/admin/login"
          className="text-ink underline decoration-line underline-offset-4 hover:text-burgundy"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}

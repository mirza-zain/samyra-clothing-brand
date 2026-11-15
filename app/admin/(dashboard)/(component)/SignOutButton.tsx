"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { authClient } from "@/app/lib/auth-client";

export default function SignOutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const signOut = async () => {
    setBusy(true);
    try {
      await authClient.signOut();
      router.push("/admin/login");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={() => void signOut()}
      disabled={busy}
      className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-clay transition-colors hover:text-burgundy disabled:opacity-50"
    >
      <LogOut size={13} strokeWidth={1.5} />
      {busy ? "Signing out…" : "Sign out"}
    </button>
  );
}

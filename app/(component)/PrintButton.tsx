"use client";

import { Printer } from "lucide-react";

export default function PrintButton({ label = "Print invoice" }: { label?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 bg-burgundy px-5 py-2.5 text-[10px] uppercase tracking-[0.18em] text-ivory transition-colors hover:bg-burgundy-deep print:hidden"
    >
      <Printer size={13} strokeWidth={1.5} />
      {label}
    </button>
  );
}

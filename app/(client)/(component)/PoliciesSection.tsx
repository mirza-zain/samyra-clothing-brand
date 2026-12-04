"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";

const policies = [
  {
    id: "shipping",
    title: "Shipping & delivery",
    content:
      "We ship across Pakistan within 2–4 working days and deliver worldwide with tracking. Orders are dispatched once your advance payment is verified.",
  },
  {
    id: "exchange",
    title: "Exchange policy",
    content:
      "Any product bought from Samyra's online store can be exchanged from the Online Store ONLY, provided it is unused and still has the label and tag in their original state. We do not offer exchanges unless we deliver the incorrect order or the product is faulty. Applicable to local orders.",
  },
  {
    id: "privacy",
    title: "Privacy",
    content:
      "Your contact and delivery details are used solely to process, confirm, and deliver your Samyra order. We never share or sell your personal information.",
  },
];

export default function PoliciesSection() {
  const [openId, setOpenId] = useState<string | null>(null);

  const toggle = (id: string) => {
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <section
      id="policies"
      className="border-t border-line bg-paper py-16 lg:py-24"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-10">
        <h2 className="font-display text-4xl font-normal leading-none text-ink sm:text-5xl">
          Our <em className="italic">policies</em>
        </h2>

        <div className="mt-8 divide-y divide-line border-y border-line">
          {policies.map((policy) => {
            const isOpen = openId === policy.id;
            return (
              <div key={policy.id}>
                <button
                  type="button"
                  onClick={() => toggle(policy.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between py-5 text-left transition-colors hover:text-burgundy sm:py-6"
                >
                  <span className="font-display text-xl text-ink sm:text-2xl">
                    {policy.title}
                  </span>
                  <span className="ml-4 shrink-0 text-clay">
                    {isOpen ? (
                      <Minus size={16} strokeWidth={1.5} />
                    ) : (
                      <Plus size={16} strokeWidth={1.5} />
                    )}
                  </span>
                </button>
                {isOpen && (
                  <p className="max-w-2xl pb-6 text-sm leading-relaxed text-clay">
                    {policy.content}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

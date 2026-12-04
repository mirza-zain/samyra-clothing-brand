"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";

type PolicyItem = {
  id: string;
  title: string;
  bullets?: string[];
  paragraph?: string;
};

const policies: PolicyItem[] = [
  {
    id: "shipping",
    title: "Shipping & delivery",
    bullets: [
      "Orders are confirmed once advance payment is received and verified.",
      "Ready-to-wear pieces are dispatched within 2-4 working days. Custom orders take 10-14 working days.",
      "Delivery in Pakistan takes 3-5 working days. International delivery takes 7-14 working days, and customs duties are paid by the customer.",
      "Tracking details are sent once your order ships.",
    ],
  },
  {
    id: "exchange",
    title: "Exchange policy",
    bullets: [
      "If you contact us within 24 hours of delivery, we will review your exchange request to determine whether it is acceptable. No exchange requests will be accepted after 24 hours.",
      "Items must be unworn, unwashed and have their original tags.",
      "Custom and made-to-order pieces cannot be exchanged unless faulty.",
      "Email Samyra.pk@gmail.com or DM @samyraofficial._ with your order number and photos.",
    ],
  },
  {
    id: "privacy",
    title: "Privacy",
    paragraph:
      "We collect your name, contact details, delivery address and order details only to process and deliver your order. We share them only with courier and payment services needed to complete it, and we never sell your information. Questions: Samyra.pk@gmail.com",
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
        <p className="text-[10px] uppercase tracking-[0.28em] text-burgundy/80">
          Good to know
        </p>
        <h2 className="mt-2.5 font-display text-4xl font-normal leading-none text-ink sm:text-5xl">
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
                  <div className="max-w-2xl pb-6 text-sm leading-relaxed text-clay">
                    {policy.bullets ? (
                      <ul className="space-y-2.5">
                        {policy.bullets.map((point) => (
                          <li key={point} className="flex items-start gap-3">
                            <span
                              aria-hidden
                              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-burgundy/60"
                            />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p>{policy.paragraph}</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

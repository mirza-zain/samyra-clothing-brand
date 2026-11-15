export interface DiscountPayload {
  code: string;
  type: "percentage" | "fixed";
  value: number;
  minAmount: number;
  maxUses: number | null;
  expiresAt: Date | null;
  active: boolean;
}

type ParseResult =
  | { ok: true; data: DiscountPayload }
  | { ok: false; error: string };

export function parseDiscountPayload(body: unknown): ParseResult {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Invalid promo code data." };
  }

  const input = body as Record<string, unknown>;

  const code =
    typeof input.code === "string" ? input.code.trim().toUpperCase() : "";
  if (!/^[A-Z0-9][A-Z0-9_-]{1,31}$/.test(code)) {
    return {
      ok: false,
      error:
        "Use 2–32 characters: letters, numbers, hyphens or underscores.",
    };
  }

  const type =
    input.type === "fixed"
      ? "fixed"
      : input.type === "percentage"
        ? "percentage"
        : null;
  if (!type) {
    return { ok: false, error: "Choose a discount type." };
  }

  const value = Number(input.value);
  if (!Number.isFinite(value) || value <= 0) {
    return { ok: false, error: "Enter a discount value above 0." };
  }
  if (type === "percentage" && value > 100) {
    return { ok: false, error: "A percentage discount cannot exceed 100." };
  }

  const minAmount =
    input.minAmount === undefined ||
    input.minAmount === null ||
    input.minAmount === ""
      ? 0
      : Number(input.minAmount);
  if (!Number.isFinite(minAmount) || minAmount < 0) {
    return { ok: false, error: "Enter a valid minimum order amount." };
  }

  let maxUses: number | null = null;
  if (
    input.maxUses !== undefined &&
    input.maxUses !== null &&
    input.maxUses !== ""
  ) {
    const parsed = Number(input.maxUses);
    if (!Number.isInteger(parsed) || parsed < 1) {
      return {
        ok: false,
        error: "Max uses must be a whole number above 0, or blank.",
      };
    }
    maxUses = parsed;
  }

  let expiresAt: Date | null = null;
  if (
    input.expiresAt !== undefined &&
    input.expiresAt !== null &&
    input.expiresAt !== ""
  ) {
    const date =
      input.expiresAt instanceof Date
        ? input.expiresAt
        : new Date(String(input.expiresAt));
    if (Number.isNaN(date.getTime())) {
      return { ok: false, error: "Enter a valid expiry date." };
    }
    expiresAt = date;
  }

  return {
    ok: true,
    data: {
      code,
      type,
      value:
        type === "fixed" ? Math.round(value) : Math.round(value * 100) / 100,
      minAmount: Math.round(minAmount),
      maxUses,
      expiresAt,
      active: input.active === undefined ? true : Boolean(input.active),
    },
  };
}

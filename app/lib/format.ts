export const CURRENCY = new Intl.NumberFormat("en-PK", {
  maximumFractionDigits: 0,
});

export function formatPrice(value: number) {
  return `Rs ${CURRENCY.format(Math.round(value))}`;
}

export function formatDateTime(value: string | Date) {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export const CATEGORY_LABELS: Record<string, string> = {
  clothes: "Clothing",
  hijabs: "Hijabs",
  unstitched: "Unstitched",
  accessories: "Accessories",
};

export function categoryLabel(category: string) {
  return CATEGORY_LABELS[category] ?? category;
}

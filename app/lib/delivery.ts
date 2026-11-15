/**
 * Pure delivery pricing helpers. Safe to import from client components.
 *
 * Delivery is controlled entirely from the admin panel:
 * - City rows (`delivery_charges`) set the fee for named Pakistani cities.
 * - `deliveryFee` is the fallback for any other Pakistani city.
 * - `internationalFee` applies to every order outside Pakistan.
 * - `freeDeliveryThreshold` is optional and applies to Pakistan orders only.
 */
export interface DeliverySettings {
  deliveryFee: number;
  internationalFee: number;
  freeDeliveryThreshold: number | null;
}

export interface DeliveryCity {
  id: number;
  city: string;
  amount: number;
  active: boolean;
}

export const DEFAULT_DELIVERY_SETTINGS: DeliverySettings = {
  deliveryFee: 250,
  internationalFee: 2500,
  freeDeliveryThreshold: null,
};

export function isInternationalCountry(country: string): boolean {
  const value = country.trim().toLowerCase();
  return value.length > 0 && value !== "pakistan" && value !== "pk";
}

export interface DeliveryQuote {
  amount: number;
  label: string;
  international: boolean;
}

export function quoteDelivery(
  settings: DeliverySettings,
  cities: DeliveryCity[],
  city: string,
  country: string,
  subtotal: number,
): DeliveryQuote {
  if (isInternationalCountry(country)) {
    return {
      amount: Math.max(0, settings.internationalFee),
      label: "International delivery",
      international: true,
    };
  }

  if (
    settings.freeDeliveryThreshold !== null &&
    subtotal >= settings.freeDeliveryThreshold
  ) {
    return {
      amount: 0,
      label: "Complimentary delivery",
      international: false,
    };
  }

  const normalizedCity = city.trim().toLowerCase();
  const match = normalizedCity
    ? cities.find(
        (entry) =>
          entry.active && entry.city.trim().toLowerCase() === normalizedCity,
      )
    : undefined;

  if (match) {
    return {
      amount: Math.max(0, match.amount),
      label: `${match.city} delivery`,
      international: false,
    };
  }

  return {
    amount: Math.max(0, settings.deliveryFee),
    label: "Delivery",
    international: false,
  };
}

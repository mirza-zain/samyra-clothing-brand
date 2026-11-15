export interface CountryOption {
  name: string;
  /** ISO-like short code for select value stability */
  code: string;
  dialCode: string;
}

/**
 * Curated country list for checkout. Pakistan is first (default market);
 * includes common international destinations. Dial codes use E.164 prefixes.
 */
export const COUNTRIES: CountryOption[] = [
  { name: "Pakistan", code: "PK", dialCode: "+92" },
  { name: "United Arab Emirates", code: "AE", dialCode: "+971" },
  { name: "Saudi Arabia", code: "SA", dialCode: "+966" },
  { name: "United Kingdom", code: "GB", dialCode: "+44" },
  { name: "United States", code: "US", dialCode: "+1" },
  { name: "Canada", code: "CA", dialCode: "+1" },
  { name: "Australia", code: "AU", dialCode: "+61" },
  { name: "Qatar", code: "QA", dialCode: "+974" },
  { name: "Kuwait", code: "KW", dialCode: "+965" },
  { name: "Bahrain", code: "BH", dialCode: "+973" },
  { name: "Oman", code: "OM", dialCode: "+968" },
  { name: "Malaysia", code: "MY", dialCode: "+60" },
  { name: "Singapore", code: "SG", dialCode: "+65" },
  { name: "Germany", code: "DE", dialCode: "+49" },
  { name: "France", code: "FR", dialCode: "+33" },
  { name: "Italy", code: "IT", dialCode: "+39" },
  { name: "Spain", code: "ES", dialCode: "+34" },
  { name: "Netherlands", code: "NL", dialCode: "+31" },
  { name: "Norway", code: "NO", dialCode: "+47" },
  { name: "Sweden", code: "SE", dialCode: "+46" },
  { name: "Turkey", code: "TR", dialCode: "+90" },
  { name: "South Africa", code: "ZA", dialCode: "+27" },
  { name: "India", code: "IN", dialCode: "+91" },
  { name: "Bangladesh", code: "BD", dialCode: "+880" },
  { name: "Other", code: "OTHER", dialCode: "+" },
];

export function getCountryByCode(code: string): CountryOption | undefined {
  return COUNTRIES.find((country) => country.code === code);
}

export function isPakistanCountry(codeOrName: string): boolean {
  const value = codeOrName.trim().toLowerCase();
  return value === "pk" || value === "pakistan";
}

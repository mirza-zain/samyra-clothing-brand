"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Copy, Loader2, Upload } from "lucide-react";
import { useCart } from "../context/CartContext";
import { bankDetails } from "@/app/lib/bank";
import { formatPrice } from "@/app/lib/format";
import {
  quoteDelivery,
  type DeliveryCity,
  type DeliverySettings,
} from "@/app/lib/delivery";
import { COUNTRIES, isPakistanCountry } from "@/app/lib/countries";

type Promo = { code: string; discount: number; label: string } | null;

const inputClass =
  "w-full border-b border-line bg-transparent py-2.5 text-sm text-ink placeholder:text-clay/60 transition-colors focus:border-burgundy focus:outline-none disabled:opacity-50";

const selectClass =
  "w-full border-b border-line bg-transparent py-2.5 text-sm text-ink transition-colors focus:border-burgundy focus:outline-none";

const OTHER_CITY_VALUE = "__other__";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function digitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

function validateEmail(value: string) {
  const email = value.trim();
  if (!email) return "Email is required.";
  if (!EMAIL_RE.test(email)) return "Enter a valid email address.";
  return "";
}

function validateAddress(value: string) {
  const address = value.trim();
  if (!address) return "Delivery address is required.";
  if (address.length < 10) return "Add a bit more detail to your address.";
  return "";
}

function validatePhone(code: string, number: string) {
  const digits = digitsOnly(number);
  if (!digits) return "Phone number is required.";
  if (digits.length < 7) return "Enter a valid phone number.";
  if (digits.length > 15) return "Phone number can be at most 15 digits.";
  if (code === "+92" && !/^3\d{9}$/.test(digits) && !/^03\d{9}$/.test(digits)) {
    // allow common local formats but keep lenient
  }
  return "";
}

export default function CheckoutView({
  delivery,
  cities,
}: {
  delivery: DeliverySettings;
  cities: DeliveryCity[];
}) {
  const router = useRouter();
  const { items, subtotal, clearCart, hydrated } = useCart();

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    address: "",
  });
  const [countryCode, setCountryCode] = useState("PK");
  const [countryCustom, setCountryCustom] = useState("");
  const [dialCode, setDialCode] = useState("+92");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [citySelection, setCitySelection] = useState("");
  const [cityCustom, setCityCustom] = useState("");

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const [promoInput, setPromoInput] = useState("");
  const [promo, setPromo] = useState<Promo>(null);
  const [promoMessage, setPromoMessage] = useState("");
  const [promoLoading, setPromoLoading] = useState(false);
  const [receipt, setReceipt] = useState("");
  const [receiptUploading, setReceiptUploading] = useState(false);
  const [receiptError, setReceiptError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"bank_transfer" | "cod">(
    "bank_transfer",
  );
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const selectedCountry =
    COUNTRIES.find((country) => country.code === countryCode) ?? COUNTRIES[0];
  const isPakistan = isPakistanCountry(selectedCountry.code) || selectedCountry.name === "Pakistan";
  const countryName = isPakistan
    ? "Pakistan"
    : selectedCountry.code === "OTHER"
      ? countryCustom.trim()
      : selectedCountry.name;

  const effectiveCity = isPakistan
    ? citySelection === OTHER_CITY_VALUE
      ? cityCustom
      : citySelection
    : cityCustom;

  const codAvailable =
    isPakistan && effectiveCity.trim().toLowerCase() === "karachi";
  const activePaymentMethod = codAvailable ? paymentMethod : "bank_transfer";

  const quote = quoteDelivery(
    delivery,
    cities,
    effectiveCity,
    countryName,
    subtotal,
  );
  const discount = promo?.discount ?? 0;
  const total = Math.max(0, subtotal - discount + quote.amount);

  const errors: Record<string, string> = {};
  if (!form.firstName.trim()) errors.firstName = "First name is required.";
  if (!form.lastName.trim()) errors.lastName = "Last name is required.";

  const emailError = validateEmail(form.email);
  if (emailError) errors.email = emailError;

  const phoneError = validatePhone(dialCode, phoneNumber);
  if (phoneError) errors.phone = phoneError;

  const addressError = validateAddress(form.address);
  if (addressError) errors.address = addressError;

  if (!countryCode) errors.country = "Select a country.";
  if (countryCode === "OTHER" && !countryCustom.trim()) {
    errors.country = "Enter your country name.";
  }

  if (isPakistan) {
    if (!citySelection) errors.city = "Select your city.";
    else if (citySelection === OTHER_CITY_VALUE && !cityCustom.trim()) {
      errors.city = "Enter your city name.";
    }
  } else {
    if (!cityCustom.trim()) errors.city = "Enter your city.";
  }

  const showError = (field: string) =>
    (submitAttempted || touched[field]) && errors[field];

  const markTouched = (field: string) =>
    setTouched((current) => ({ ...current, [field]: true }));

  const update = (key: keyof typeof form) => (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
  };

  const onCountryChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const nextCode = event.target.value;
    const nextCountry = COUNTRIES.find((country) => country.code === nextCode);
    setCountryCode(nextCode);
    setDialCode(nextCountry?.dialCode && nextCountry.dialCode !== "+" ? nextCountry.dialCode : dialCode);
    if (nextCode !== "OTHER") setCountryCustom("");
    setCitySelection("");
    setCityCustom("");
    markTouched("country");
  };

  const onPhoneChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const next = digitsOnly(event.target.value).slice(0, 15);
    setPhoneNumber(next);
  };

  const applyPromo = async () => {
    setPromoMessage("");
    setPromoLoading(true);
    try {
      const response = await fetch("/api/discounts/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: promoInput, subtotal }),
      });
      const data = await response.json();
      if (!response.ok || !data.valid) {
        setPromo(null);
        setPromoMessage(data.message ?? "This code is not valid.");
        return;
      }
      setPromo({ code: data.code, discount: data.discount, label: data.label });
      setPromoMessage("");
    } catch {
      setPromo(null);
      setPromoMessage("Unable to check that code.");
    } finally {
      setPromoLoading(false);
    }
  };

  const copyIban = async () => {
    try {
      await navigator.clipboard.writeText(bankDetails.iban.replace(/\s/g, ""));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setSubmitAttempted(true);

    if (Object.keys(errors).length > 0) {
      setError("Please fix the highlighted fields before placing your order.");
      return;
    }
    if (items.length === 0) {
      setError("Your bag is empty.");
      return;
    }
    if (activePaymentMethod === "bank_transfer" && !receipt) {
      setError("Please upload a screenshot of your bank transfer.");
      return;
    }

    const phoneNum = `${dialCode}${digitsOnly(phoneNumber)}`.slice(0, 16);

    setSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email: form.email.trim().toLowerCase(),
          phoneNum,
          address: form.address.trim(),
          city: effectiveCity.trim(),
          country: countryName,
          paymentMethod: activePaymentMethod,
          paymentReceipt:
            activePaymentMethod === "bank_transfer" ? receipt : undefined,
          discountCode: promo?.code,
          items: items.map((item) => ({
            productId: item.productId,
            size: item.size,
            color: item.color,
            quantity: item.quantity,
          })),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "We could not place your order.");
        return;
      }

      clearCart();
      router.push(`/order/${data.trackingId}`);
    } catch {
      setError("We could not place your order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!hydrated) return <div className="min-h-[50vh]" />;

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-[1500px] px-5 py-20 text-center sm:px-8 lg:px-10">
        <h1 className="font-display text-4xl text-ink">Nothing to check out</h1>
        <p className="mt-3 text-sm text-clay">Your bag is empty.</p>
        <Link
          href="/product"
          className="mt-8 inline-flex bg-burgundy px-9 py-4 text-[11px] uppercase tracking-[0.22em] text-ivory transition-colors hover:bg-burgundy-deep"
        >
          Shop the collection
        </Link>
      </div>
    );
  }

  const preset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

  const uploadReceipt = async (file: File) => {
    if (!cloudName || !preset) return;

    setReceiptError("");
    if (!file.type.startsWith("image/")) {
      setReceiptError("Please upload an image file (JPG, PNG, or screenshot).");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setReceiptError("Image is too large. Please upload a file under 10 MB.");
      return;
    }

    setReceiptUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("upload_preset", preset);

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: "POST", body },
      );
      const data = await response.json().catch(() => null);

      if (!response.ok || !data?.secure_url) {
        setReceiptError(
          data?.error?.message || "Could not upload the receipt. Please try again.",
        );
        return;
      }

      setReceipt(data.secure_url as string);
    } catch {
      setReceiptError("Could not upload the receipt. Please try again.");
    } finally {
      setReceiptUploading(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1500px] px-5 sm:px-8 lg:px-10">
      <header className="border-b border-line py-12 lg:py-16">
        <p className="text-[10px] uppercase tracking-[0.28em] text-clay">
          Checkout
        </p>
        <h1 className="mt-3 font-display text-5xl leading-none text-ink lg:text-6xl">
          Complete your order
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-clay">
          Pay by bank transfer and upload the receipt. We confirm every order
          manually — usually within one working day.
        </p>
      </header>

      <form
        noValidate
        onSubmit={submit}
        className="grid gap-14 py-12 lg:grid-cols-12 lg:gap-16 lg:py-16"
      >
        <div className="space-y-10 lg:col-span-7">
          <section>
            <h2 className="text-[11px] uppercase tracking-[0.2em] text-ink">
              1 · Delivery details
            </h2>
            <div className="mt-5 grid gap-6 sm:grid-cols-2">
              <label className="block">
                <span className="text-[10px] uppercase tracking-[0.18em] text-clay">
                  First name <span className="text-burgundy">*</span>
                </span>
                <input
                  required
                  value={form.firstName}
                  onChange={update("firstName")}
                  onBlur={() => markTouched("firstName")}
                  autoComplete="given-name"
                  className={inputClass}
                />
                {showError("firstName") && (
                  <span className="mt-1 block text-[11px] text-burgundy">{errors.firstName}</span>
                )}
              </label>

              <label className="block">
                <span className="text-[10px] uppercase tracking-[0.18em] text-clay">
                  Last name <span className="text-burgundy">*</span>
                </span>
                <input
                  required
                  value={form.lastName}
                  onChange={update("lastName")}
                  onBlur={() => markTouched("lastName")}
                  autoComplete="family-name"
                  className={inputClass}
                />
                {showError("lastName") && (
                  <span className="mt-1 block text-[11px] text-burgundy">{errors.lastName}</span>
                )}
              </label>

              <label className="block">
                <span className="text-[10px] uppercase tracking-[0.18em] text-clay">
                  Email <span className="text-burgundy">*</span>
                </span>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={update("email")}
                  onBlur={() => markTouched("email")}
                  autoComplete="email"
                  placeholder="you@example.com"
                  className={inputClass}
                />
                {showError("email") && (
                  <span className="mt-1 block text-[11px] text-burgundy">{errors.email}</span>
                )}
              </label>

              <div className="block">
                <span className="text-[10px] uppercase tracking-[0.18em] text-clay">
                  Phone <span className="text-burgundy">*</span>
                </span>
                <div className="mt-0 grid grid-cols-[7.5rem_1fr] gap-3">
                  <select
                    value={dialCode}
                    onChange={(event) => {
                      setDialCode(event.target.value);
                      markTouched("phone");
                    }}
                    onBlur={() => markTouched("phone")}
                    aria-label="Country code"
                    className={selectClass}
                  >
                    {COUNTRIES.filter((country) => country.code !== "OTHER").map((country) => (
                      <option key={`${country.code}-${country.dialCode}`} value={country.dialCode}>
                        {country.code} {country.dialCode}
                      </option>
                    ))}
                    <option value="+">Other +</option>
                  </select>
                  <input
                    required
                    inputMode="numeric"
                    value={phoneNumber}
                    onChange={onPhoneChange}
                    onBlur={() => markTouched("phone")}
                    autoComplete="tel-national"
                    placeholder={dialCode === "+92" ? "3001234567" : "Phone number"}
                    className={inputClass}
                    aria-label="Phone number"
                  />
                </div>
                <span className="mt-1 block text-[11px] text-clay">
                  Digits only, up to 15 digits.
                </span>
                {showError("phone") && (
                  <span className="mt-1 block text-[11px] text-burgundy">{errors.phone}</span>
                )}
              </div>

              <label className="block sm:col-span-2">
                <span className="text-[10px] uppercase tracking-[0.18em] text-clay">
                  Address <span className="text-burgundy">*</span>
                </span>
                <input
                  required
                  value={form.address}
                  onChange={update("address")}
                  onBlur={() => markTouched("address")}
                  autoComplete="street-address"
                  placeholder="House, street, area"
                  className={inputClass}
                />
                {showError("address") ? (
                  <span className="mt-1 block text-[11px] text-burgundy">{errors.address}</span>
                ) : (
                  <span className="mt-1 block text-[11px] text-clay">
                    Include house/building, street and area.
                  </span>
                )}
              </label>

              <div className="block">
                <span className="text-[10px] uppercase tracking-[0.18em] text-clay">
                  Country <span className="text-burgundy">*</span>
                </span>
                <select
                  required
                  value={countryCode}
                  onChange={onCountryChange}
                  onBlur={() => markTouched("country")}
                  autoComplete="country-name"
                  className={selectClass}
                >
                  {COUNTRIES.map((country) => (
                    <option key={country.code} value={country.code}>
                      {country.name}
                    </option>
                  ))}
                </select>
                {countryCode === "OTHER" && (
                  <input
                    required
                    value={countryCustom}
                    onChange={(event) => setCountryCustom(event.target.value)}
                    onBlur={() => markTouched("country")}
                    placeholder="Enter your country"
                    className={`${inputClass} mt-3`}
                    autoComplete="country-name"
                  />
                )}
                <span className="mt-1 block text-[11px] text-clay">
                  {isPakistan
                    ? "Pakistan orders use local/city delivery rates."
                    : countryName
                      ? `International delivery · ${formatPrice(quote.amount)}`
                      : "Select or enter your country for international delivery."}
                </span>
                {showError("country") && (
                  <span className="mt-1 block text-[11px] text-burgundy">{errors.country}</span>
                )}
              </div>

              <div className="block">
                <span className="text-[10px] uppercase tracking-[0.18em] text-clay">
                  City <span className="text-burgundy">*</span>
                </span>
                {isPakistan ? (
                  <div className="space-y-3">
                    <select
                      required
                      value={citySelection}
                      onChange={(event) => {
                        setCitySelection(event.target.value);
                        markTouched("city");
                      }}
                      onBlur={() => markTouched("city")}
                      className={selectClass}
                    >
                      <option value="">Select a city</option>
                      {cities.map((option) => (
                        <option key={option.id} value={option.city}>
                          {option.city}
                          {option.amount === 0
                            ? " — Free delivery"
                            : ` — ${formatPrice(option.amount)}`}
                        </option>
                      ))}
                      <option value={OTHER_CITY_VALUE}>Other city (enter manually)</option>
                    </select>
                    {citySelection === OTHER_CITY_VALUE && (
                      <input
                        required
                        value={cityCustom}
                        onChange={(event) => setCityCustom(event.target.value)}
                        onBlur={() => markTouched("city")}
                        placeholder="Enter your city"
                        className={inputClass}
                        autoComplete="address-level2"
                      />
                    )}
                  </div>
                ) : (
                  <input
                    required
                    value={cityCustom}
                    onChange={(event) => setCityCustom(event.target.value)}
                    onBlur={() => markTouched("city")}
                    placeholder="Enter your city"
                    className={inputClass}
                    autoComplete="address-level2"
                  />
                )}
                {!quote.international && effectiveCity.trim() && (
                  <span className="mt-1 block text-[11px] text-clay">
                    {quote.label} ·{" "}
                    {quote.amount === 0 ? "Complimentary" : formatPrice(quote.amount)}
                  </span>
                )}
                {showError("city") && (
                  <span className="mt-1 block text-[11px] text-burgundy">{errors.city}</span>
                )}
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-[11px] uppercase tracking-[0.2em] text-ink">
              2 · Payment
            </h2>

            <div className="mt-5 space-y-3">
              <label
                className={`flex cursor-pointer items-start gap-3 border p-4 transition-colors ${
                  activePaymentMethod === "bank_transfer"
                    ? "border-burgundy bg-burgundy/5"
                    : "border-line hover:border-burgundy/40"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="bank_transfer"
                  checked={activePaymentMethod === "bank_transfer"}
                  onChange={() => setPaymentMethod("bank_transfer")}
                  className="mt-0.5 accent-burgundy"
                />
                <span className="block">
                  <span className="block text-sm text-ink">Bank transfer</span>
                  <span className="mt-0.5 block text-xs text-clay">
                    Transfer the total to our account and upload a screenshot of
                    the receipt for verification.
                  </span>
                </span>
              </label>

              <label
                className={`flex items-start gap-3 border p-4 transition-colors ${
                  codAvailable
                    ? `cursor-pointer ${
                        activePaymentMethod === "cod"
                          ? "border-burgundy bg-burgundy/5"
                          : "border-line hover:border-burgundy/40"
                      }`
                    : "cursor-not-allowed border-line/70 bg-line/20 opacity-60"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cod"
                  checked={activePaymentMethod === "cod"}
                  onChange={() => setPaymentMethod("cod")}
                  disabled={!codAvailable}
                  className="mt-0.5 accent-burgundy"
                />
                <span className="block">
                  <span className="block text-sm text-ink">
                    Cash on delivery
                  </span>
                  <span className="mt-0.5 block text-xs text-clay">
                    {codAvailable
                      ? "Pay in cash when your order is delivered."
                      : "Available for Karachi orders only. Select Karachi as your city to use cash on delivery."}
                  </span>
                </span>
              </label>
            </div>

            {activePaymentMethod === "cod" ? (
              <div className="mt-5 border border-line bg-paper p-5">
                <p className="text-sm text-ink">
                  Cash on delivery selected
                </p>
                <p className="mt-2 text-xs leading-relaxed text-clay">
                  Please keep <span className="text-ink">{formatPrice(total)}</span>{" "}
                  ready at delivery. Our team will confirm your Karachi order
                  before dispatch.
                </p>
              </div>
            ) : (
              <>
                <div className="mt-5 border border-line bg-paper p-5">
                  <dl className="space-y-3 text-sm">
                    <div className="flex justify-between gap-4">
                      <dt className="text-clay">Bank</dt>
                      <dd className="text-right text-ink">{bankDetails.bankName}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-clay">Account title</dt>
                      <dd className="text-right text-ink">{bankDetails.accountTitle}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-clay">Account number</dt>
                      <dd className="text-right text-ink">{bankDetails.accountNumber}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-clay">IBAN</dt>
                      <dd className="flex items-center gap-2 text-right text-ink">
                        <span className="tabular-nums">{bankDetails.iban}</span>
                        <button
                          type="button"
                          onClick={copyIban}
                          aria-label="Copy IBAN"
                          className="text-clay transition-colors hover:text-burgundy"
                        >
                          {copied ? <Check size={14} strokeWidth={2} /> : <Copy size={14} strokeWidth={1.5} />}
                        </button>
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 border-t border-line pt-3">
                      <dt className="text-clay">Amount</dt>
                      <dd className="text-right font-medium text-ink">{formatPrice(total)}</dd>
                    </div>
                  </dl>
                  <p className="mt-4 text-xs leading-relaxed text-clay">{bankDetails.note}</p>
                </div>

                <div className="mt-5">
                  <span className="text-[10px] uppercase tracking-[0.18em] text-clay">
                    Payment screenshot <span className="text-burgundy">*</span>
                  </span>

                  {receipt ? (
                    <div className="mt-3 flex items-center gap-4 border border-line p-3">
                      <div className="relative h-20 w-16 shrink-0 overflow-hidden bg-blush">
                        <Image src={receipt} alt="Payment receipt" fill sizes="64px" className="object-cover" />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs text-ink">Receipt attached</p>
                        <button
                          type="button"
                          onClick={() => {
                            setReceipt("");
                            setReceiptError("");
                          }}
                          className="mt-1 text-[10px] uppercase tracking-[0.16em] text-clay underline underline-offset-4 hover:text-burgundy"
                        >
                          Replace
                        </button>
                      </div>
                    </div>
                  ) : cloudName && preset ? (
                    <div className="mt-3">
                      <label
                        className={`flex w-full cursor-pointer items-center justify-center gap-2 border border-dashed border-line py-6 text-[11px] uppercase tracking-[0.18em] transition-colors ${
                          receiptUploading
                            ? "cursor-wait opacity-60"
                            : "text-clay hover:border-burgundy hover:text-burgundy"
                        }`}
                      >
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          disabled={receiptUploading}
                          onChange={(event) => {
                            const file = event.target.files?.[0];
                            if (file) void uploadReceipt(file);
                            event.target.value = "";
                          }}
                        />
                        {receiptUploading ? (
                          <Loader2 size={15} strokeWidth={1.5} className="animate-spin" />
                        ) : (
                          <Upload size={15} strokeWidth={1.5} />
                        )}
                        {receiptUploading ? "Uploading…" : "Upload screenshot"}
                      </label>
                      {receiptError && (
                        <p className="mt-2 text-xs text-burgundy">{receiptError}</p>
                      )}
                    </div>
                  ) : (
                    <p className="mt-3 border border-dashed border-line px-4 py-5 text-xs text-clay">
                      Image uploads are not configured yet. Add
                      <code className="mx-1 text-ink">NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME</code>
                      and
                      <code className="mx-1 text-ink">NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET</code>
                      to enable receipt uploads.
                    </p>
                  )}
                </div>
              </>
            )}
          </section>
        </div>

        <aside className="lg:col-span-5">
          <div className="border border-line bg-paper p-6 lg:sticky lg:top-28">
            <h2 className="font-display text-2xl text-ink">Order summary</h2>

            <ul className="mt-5 divide-y divide-line">
              {items.map((item) => (
                <li key={item.key} className="flex gap-3 py-3">
                  <div className="relative h-16 w-12 shrink-0 overflow-hidden bg-blush">
                    <Image src={item.image} alt={item.name} fill sizes="48px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-ink">{item.name}</p>
                    <p className="text-[10px] uppercase tracking-[0.16em] text-clay">
                      {[item.size, item.color].filter(Boolean).join(" / ") || "One size"} · ×{item.quantity}
                    </p>
                  </div>
                  <p className="text-xs text-ink">{formatPrice(item.price * item.quantity)}</p>
                </li>
              ))}
            </ul>

            <div className="mt-5 border-t border-line pt-4">
              <label className="block">
                <span className="text-[10px] uppercase tracking-[0.18em] text-clay">
                  Discount code
                </span>
                <div className="mt-1 flex items-center gap-2">
                  <input
                    value={promoInput}
                    onChange={(event) => setPromoInput(event.target.value.toUpperCase())}
                    placeholder="WELCOME10"
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={applyPromo}
                    disabled={promoLoading || !promoInput}
                    className="shrink-0 border border-line px-3 py-2 text-[10px] uppercase tracking-[0.16em] text-ink transition-colors hover:border-burgundy hover:text-burgundy disabled:opacity-40"
                  >
                    {promoLoading ? "…" : "Apply"}
                  </button>
                </div>
              </label>
              {promoMessage && <p className="mt-2 text-xs text-burgundy">{promoMessage}</p>}
              {promo && (
                <p className="mt-2 text-xs text-clay">
                  <span className="text-ink">{promo.code}</span> · {promo.label}
                </p>
              )}
            </div>

            <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-clay">Subtotal</dt>
                <dd className="text-ink">{formatPrice(subtotal)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex justify-between">
                  <dt className="text-clay">Discount</dt>
                  <dd className="text-burgundy">− {formatPrice(discount)}</dd>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <dt className="text-clay">{quote.label}</dt>
                <dd className="text-ink">
                  {quote.amount === 0 ? "Complimentary" : formatPrice(quote.amount)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-line pt-3">
                <dt className="text-[11px] uppercase tracking-[0.18em] text-ink">Total</dt>
                <dd className="text-base text-ink">{formatPrice(total)}</dd>
              </div>
            </dl>

            {error && (
              <p className="mt-4 border border-burgundy/20 bg-burgundy/5 px-3 py-2 text-xs text-burgundy">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 flex w-full items-center justify-center gap-2 bg-burgundy px-8 py-4 text-[11px] uppercase tracking-[0.22em] text-ivory transition-colors hover:bg-burgundy-deep disabled:opacity-60"
            >
              {submitting && <Loader2 size={14} className="animate-spin" />}
              {submitting ? "Placing order…" : "Place order"}
            </button>
            <p className="mt-3 text-[11px] leading-relaxed text-clay">
              By placing this order you agree to our exchange policy: exchanges
              are available from the Online Store ONLY for unused items with
              labels/tags intact, and only for incorrect or faulty deliveries.
              All fields marked * are required.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}

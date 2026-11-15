/**
 * Bank transfer details shown at checkout.
 * Replace these with the real account once the business account is confirmed.
 * Each value can be overridden with an environment variable.
 */
export const bankDetails = {
  bankName: process.env.NEXT_PUBLIC_BANK_NAME ?? "Meezan Bank",
  accountTitle: process.env.NEXT_PUBLIC_BANK_ACCOUNT_TITLE ?? "Samyra",
  accountNumber: process.env.NEXT_PUBLIC_BANK_ACCOUNT_NUMBER ?? "0000 0000 0000 0000",
  iban: process.env.NEXT_PUBLIC_BANK_IBAN ?? "PK00 MEZN 0000 0000 0000 0000",
  note:
    "Transfer the exact total and upload a screenshot of the receipt. Orders are confirmed once the transfer is verified.",
};

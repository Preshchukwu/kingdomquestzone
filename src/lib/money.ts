export const CURRENCIES = ["NGN", "USD"] as const;
export type Currency = (typeof CURRENCIES)[number];

/** Format integer minor units (kobo/cents) for display. Never do money math on the result. */
export function formatMoney(minor: number, currency: Currency = "NGN", locale = "en-NG"): string {
  if (!Number.isInteger(minor)) throw new Error(`formatMoney expects integer minor units, got ${minor}`);
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: minor % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(minor / 100);
}

/** Major units (e.g. 5000.5 NGN) → integer minor units. Rounds to the nearest kobo. */
export function toMinor(major: number): number {
  return Math.round(major * 100);
}

/** Integer minor units → major units for provider APIs that require them (e.g. Flutterwave `amount`). */
export function toMajor(minor: number): number {
  return minor / 100;
}

export function sumMinor(values: readonly number[]): number {
  return values.reduce((total, v) => {
    if (!Number.isInteger(v)) throw new Error(`Non-integer money value: ${v}`);
    return total + v;
  }, 0);
}

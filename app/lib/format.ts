// Show a number as money, e.g. 23.14 EUR -> "€23.14"
export function formatMoney(value: number, currencyCode: string): string {
  const normal = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currencyCode,
  });

  // How many decimals this currency normally uses (2 for USD, 0 for JPY)
  const decimals = normal.resolvedOptions().maximumFractionDigits ?? 2;

  // A tiny amount like ¥0.15 would round to "¥0", which looks broken.
  // Show its first 2 meaningful digits instead
  if (value !== 0 && Math.abs(value) < 10 ** -decimals) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currencyCode,
      maximumSignificantDigits: 2,
    }).format(value);
  }

  return normal.format(value);
}

// Show an exchange rate, e.g. 0.879241 -> "0.8792", 0.0000238 -> "0.00002381"
export function formatRate(rate: number): string {
  return new Intl.NumberFormat(
    "en-US",
    rate >= 1 ? { maximumFractionDigits: 4 } : { maximumSignificantDigits: 4 },
  ).format(rate);
}

// Show a "YYYY-MM-DD" date as e.g. "Oct 14" or, with the year, "Oct 14, 2025".
// timeZone "UTC" stops it showing the day before in some parts of the world
export function formatShortDate(date: string, withYear = false): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: withYear ? "numeric" : undefined,
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

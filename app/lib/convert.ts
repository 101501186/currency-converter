import type { ExchangeRates } from "./rates";

// Convert by going through USD: first to USD, then to the target currency
export function convert(
  amount: number,
  from: string,
  to: string,
  rates: ExchangeRates,
): number {
  const amountInUSD = amount / rates[from];
  return amountInUSD * rates[to];
}

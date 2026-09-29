import type { ExchangeRates } from "./rates";

// A currency for the dropdowns, e.g. { code: "CAD", name: "Canadian Dollar" }
export type Currency = {
  code: string;
  name: string;
};

// Built into JavaScript: turns a code like "CAD" into "Canadian Dollar"
const currencyNames = new Intl.DisplayNames(["en"], { type: "currency" });

// Unofficial local currencies that JavaScript doesn't know the names of
const extraNames: Record<string, string> = {
  FOK: "Faroese Króna",
  GGP: "Guernsey Pound",
  IMP: "Manx Pound",
  JEP: "Jersey Pound",
  KID: "Kiribati Dollar",
  TVD: "Tuvaluan Dollar",
};

// Make the dropdown list from the rates, in A–Z order by code
export function getCurrencyList(rates: ExchangeRates): Currency[] {
  return Object.keys(rates)
    .sort()
    .map((code) => ({
      code,
      name: extraNames[code] ?? currencyNames.of(code) ?? code,
    }));
}

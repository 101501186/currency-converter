import type { ExchangeRates } from "./rates";

// A currency for the dropdowns, e.g. { code: "CAD", name: "Canadian Dollar", flag: "🇨🇦" }
export type Currency = {
  code: string;
  name: string;
  flag: string;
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

// Currencies whose code doesn't start with today's country code
const flagCountries: Record<string, string> = {
  ANG: "CW", // Netherlands Antilles no longer exists; used in Curaçao
};

// Turn a currency code into a flag emoji, e.g. "CAD" -> 🇨🇦
export function getFlag(code: string): string {
  // Codes starting with X are shared by several countries (e.g. XOF, used
  // across West Africa) or aren't national currencies at all (XDR)
  if (code.startsWith("X")) return "🌐";

  // Most currency codes start with the country's 2-letter code: CA + D
  const country = flagCountries[code] ?? code.slice(0, 2);

  // A flag emoji is two special "regional indicator" letters, which
  // start at code point 0x1F1E6 (🇦). "C" + "A" become 🇨 + 🇦 = 🇨🇦
  return [...country]
    .map((letter) => String.fromCodePoint(0x1f1e6 + letter.charCodeAt(0) - 65))
    .join("");
}

// Make the dropdown list from the rates, in A–Z order by code
export function getCurrencyList(rates: ExchangeRates): Currency[] {
  return Object.keys(rates)
    .sort()
    .map((code) => ({
      code,
      name: extraNames[code] ?? currencyNames.of(code) ?? code,
      flag: getFlag(code),
    }));
}

// How well a currency matches the search: lower is better, null is no match
function matchScore(currency: Currency, search: string): number | null {
  const code = currency.code.toLowerCase();
  const name = currency.name.toLowerCase();

  if (code === search) return 0; // "cad" -> CAD
  if (code.startsWith(search)) return 1; // "ca" -> CAD
  if (name.split(" ").some((word) => word.startsWith(search))) return 2; // "pound" -> British Pound
  if (name.includes(search)) return 3; // "ican" -> Mexican Peso
  return null;
}

// Find currencies matching what the user typed, best matches first
export function searchCurrencies(
  currencies: Currency[],
  query: string,
): Currency[] {
  const search = query.trim().toLowerCase();
  if (search === "") return currencies;

  return currencies
    .map((currency) => ({ currency, score: matchScore(currency, search) }))
    .filter((match) => match.score !== null)
    .sort((a, b) => (a.score ?? 0) - (b.score ?? 0))
    .map((match) => match.currency);
}

// Commonly used currencies, shown at the top of the list before searching
const POPULAR_CODES = ["USD", "EUR", "GBP", "JPY", "CAD", "AUD", "CHF", "CNY", "INR"];

// The popular currencies, in the order above, skipping any we don't have rates for
export function getPopularCurrencies(currencies: Currency[]): Currency[] {
  return POPULAR_CODES.map((code) =>
    currencies.find((currency) => currency.code === code),
  ).filter((currency) => currency !== undefined);
}

import { describe, expect, it } from "vitest";
import { getCompareList } from "./compare";
import type { Currency } from "./currencies";

const currencies: Currency[] = [
  { code: "AUD", name: "Australian Dollar", flag: "🇦🇺" },
  { code: "CAD", name: "Canadian Dollar", flag: "🇨🇦" },
  { code: "CHF", name: "Swiss Franc", flag: "🇨🇭" },
  { code: "EUR", name: "Euro", flag: "🇪🇺" },
  { code: "GBP", name: "British Pound", flag: "🇬🇧" },
  { code: "JPY", name: "Japanese Yen", flag: "🇯🇵" },
  { code: "MXN", name: "Mexican Peso", flag: "🇲🇽" },
  { code: "USD", name: "US Dollar", flag: "🇺🇸" },
];

// Just the codes, so the expected results are short to write
function lists(favourites: string[], from: string) {
  const list = getCompareList(currencies, favourites, from);
  return {
    currencies: list.currencies.map((currency) => currency.code),
    suggestions: list.suggestions.map((currency) => currency.code),
  };
}

describe("getCompareList", () => {
  it("lists favourites in the order they were added", () => {
    expect(lists(["MXN", "CAD"], "USD").currencies).toEqual(["MXN", "CAD"]);
  });

  it("leaves out the currency being converted from", () => {
    expect(lists(["CAD", "USD", "JPY"], "USD").currencies).toEqual([
      "CAD",
      "JPY",
    ]);
  });

  it("skips favourites that no longer have rates", () => {
    expect(lists(["CAD", "OLD"], "USD").currencies).toEqual(["CAD"]);
  });

  it("is empty when there are no favourites", () => {
    expect(lists([], "USD").currencies).toEqual([]);
  });

  it("suggests up to 4 popular currencies, skipping From", () => {
    // Popular order is USD, EUR, GBP, JPY, CAD, AUD, CHF...
    expect(lists([], "USD").suggestions).toEqual(["EUR", "GBP", "JPY", "CAD"]);
  });

  it("doesn't suggest currencies that are already in the list", () => {
    expect(lists(["EUR", "JPY"], "USD").suggestions).toEqual([
      "GBP",
      "CAD",
      "AUD",
      "CHF",
    ]);
  });
});

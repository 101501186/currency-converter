import { describe, expect, it } from "vitest";
import {
  type Currency,
  getPopularCurrencies,
  searchCurrencies,
} from "./currencies";

const currencies: Currency[] = [
  { code: "CAD", name: "Canadian Dollar" },
  { code: "EUR", name: "Euro" },
  { code: "GBP", name: "British Pound" },
  { code: "MXN", name: "Mexican Peso" },
  { code: "USD", name: "US Dollar" },
];

// Just the codes, so the expected results are short to write
function codes(query: string): string[] {
  return searchCurrencies(currencies, query).map((currency) => currency.code);
}

describe("searchCurrencies", () => {
  it("returns everything when the search is empty", () => {
    expect(codes("")).toEqual(["CAD", "EUR", "GBP", "MXN", "USD"]);
    expect(codes("   ")).toEqual(["CAD", "EUR", "GBP", "MXN", "USD"]);
  });

  it("ignores upper and lower case", () => {
    expect(codes("eur")).toEqual(["EUR"]);
    expect(codes("EUR")).toEqual(["EUR"]);
  });

  it("finds currencies by name", () => {
    expect(codes("pound")).toEqual(["GBP"]);
    expect(codes("dollar")).toEqual(["CAD", "USD"]);
  });

  it("puts code matches before name matches", () => {
    // "can" is inside "Mexican" too, but CAD's name starts with it
    expect(codes("can")).toEqual(["CAD", "MXN"]);
    // "us" is USD's code start, and also the start of the word "US"
    expect(codes("us")[0]).toBe("USD");
  });

  it("returns nothing when nothing matches", () => {
    expect(codes("zzz")).toEqual([]);
  });
});

describe("getPopularCurrencies", () => {
  it("returns popular currencies in popularity order", () => {
    const popular = getPopularCurrencies(currencies).map((c) => c.code);
    // USD, EUR, GBP, CAD are popular; MXN isn't. JPY etc. are missing from the test list
    expect(popular).toEqual(["USD", "EUR", "GBP", "CAD"]);
  });
});

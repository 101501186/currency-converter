import { describe, expect, it } from "vitest";
import { convert } from "./convert";

// Simple made-up rates, so the expected answers are easy to work out by hand
const rates = { USD: 1, EUR: 0.5, JPY: 100 };

describe("convert", () => {
  it("converts from USD", () => {
    expect(convert(10, "USD", "EUR", rates)).toBe(5);
  });

  it("converts to USD", () => {
    expect(convert(10, "EUR", "USD", rates)).toBe(20);
  });

  it("converts between two non-USD currencies", () => {
    // 1 EUR = 2 USD = 200 JPY
    expect(convert(1, "EUR", "JPY", rates)).toBe(200);
  });

  it("gives the same amount back for the same currency", () => {
    expect(convert(42, "JPY", "JPY", rates)).toBe(42);
  });

  it("converts zero to zero", () => {
    expect(convert(0, "USD", "JPY", rates)).toBe(0);
  });

  it("gets back to the start after converting there and back", () => {
    const there = convert(123.45, "USD", "JPY", rates);
    const back = convert(there, "JPY", "USD", rates);
    // toBeCloseTo allows for tiny rounding differences in decimal maths
    expect(back).toBeCloseTo(123.45);
  });
});

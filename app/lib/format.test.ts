import { describe, expect, it } from "vitest";
import { formatMoney, formatRate, formatShortDate } from "./format";

describe("formatMoney", () => {
  it("adds the currency symbol and 2 decimals for dollars", () => {
    expect(formatMoney(1234.5678, "USD")).toBe("$1,234.57");
  });

  it("uses no decimals for yen", () => {
    expect(formatMoney(4747.2, "JPY")).toBe("¥4,747");
  });

  it("shows zero normally", () => {
    expect(formatMoney(0, "EUR")).toBe("€0.00");
  });

  it("shows tiny amounts instead of rounding them to zero", () => {
    expect(formatMoney(0.15, "JPY")).toBe("¥0.15");
    expect(formatMoney(0.001, "USD")).toBe("$0.001");
    expect(formatMoney(0.0000123, "EUR")).toBe("€0.000012");
  });
});

describe("formatRate", () => {
  it("shows up to 4 decimals for rates of 1 or more", () => {
    expect(formatRate(150.123456)).toBe("150.1235");
    expect(formatRate(42000)).toBe("42,000");
  });

  it("shows 4 meaningful digits for small rates", () => {
    expect(formatRate(0.879241)).toBe("0.8792");
    expect(formatRate(0.0000238095)).toBe("0.00002381");
  });
});

describe("formatShortDate", () => {
  it("shows month and day", () => {
    expect(formatShortDate("2026-10-14")).toBe("Oct 14");
  });

  it("can include the year", () => {
    expect(formatShortDate("2025-10-21", true)).toBe("Oct 21, 2025");
  });

  it("doesn't slip to the previous day in other time zones", () => {
    expect(formatShortDate("2026-01-01")).toBe("Jan 1");
  });
});

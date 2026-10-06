import { describe, expect, it } from "vitest";
import { checkAmount } from "./amount";

describe("checkAmount", () => {
  it("accepts normal amounts", () => {
    expect(checkAmount("25")).toEqual({ ok: true, value: 25 });
    expect(checkAmount("12.75")).toEqual({ ok: true, value: 12.75 });
  });

  it("accepts zero", () => {
    expect(checkAmount("0")).toEqual({ ok: true, value: 0 });
  });

  it("asks for an amount when the box is empty", () => {
    expect(checkAmount("")).toEqual({
      ok: false,
      message: "Enter an amount to convert",
    });
    expect(checkAmount("   ")).toEqual({
      ok: false,
      message: "Enter an amount to convert",
    });
  });

  it("rejects text that isn't a number", () => {
    expect(checkAmount("12abc")).toEqual({
      ok: false,
      message: "Please enter a valid number",
    });
  });

  it("rejects numbers too big to be finite", () => {
    expect(checkAmount("1e400")).toEqual({
      ok: false,
      message: "Please enter a valid number",
    });
  });

  it("rejects negative amounts", () => {
    expect(checkAmount("-50")).toEqual({
      ok: false,
      message: "Amount can’t be negative",
    });
  });

  it("allows exactly 1 trillion but not more", () => {
    expect(checkAmount("1000000000000").ok).toBe(true);
    expect(checkAmount("1000000000001").ok).toBe(false);
  });
});

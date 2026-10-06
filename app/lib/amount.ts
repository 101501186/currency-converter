// The biggest amount we accept. Much larger numbers start losing accuracy
export const MAX_AMOUNT = 1_000_000_000_000; // 1 trillion

// The result of checking an amount: either a usable number, or a message
// explaining what's wrong. The "|" means "one shape OR the other"
export type AmountCheck =
  | { ok: true; value: number }
  | { ok: false; message: string };

// Turn the text from the amount box into a number, if it's a sensible one
export function checkAmount(text: string): AmountCheck {
  if (text.trim() === "") {
    return { ok: false, message: "Enter an amount to convert" };
  }

  // Number() is strict: "12abc" becomes NaN instead of 12
  const value = Number(text);

  // isFinite rejects NaN ("not a number") and Infinity (e.g. "1e400")
  if (!Number.isFinite(value)) {
    return { ok: false, message: "Please enter a valid number" };
  }

  if (value < 0) {
    return { ok: false, message: "Amount can’t be negative" };
  }

  if (value > MAX_AMOUNT) {
    return { ok: false, message: "That amount is too large (max 1 trillion)" };
  }

  return { ok: true, value };
}

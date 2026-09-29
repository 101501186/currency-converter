"use client";

import { useState } from "react";

// One list of currencies, used by both dropdowns
const currencies = [
  { code: "USD", name: "US Dollar" },
  { code: "EUR", name: "Euro" },
  { code: "GBP", name: "British Pound" },
  { code: "JPY", name: "Japanese Yen" },
];

// A type describing our rates: currency code (text) -> rate (number)
type ExchangeRates = Record<string, number>;

// How much of each currency you get for 1 US dollar.
// Made-up example numbers for now. Real rates come in Step 4.
const ratesFromUSD: ExchangeRates = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  JPY: 150,
};

// Convert by going through USD: first to USD, then to the target currency
function convert(
  amount: number,
  from: string,
  to: string,
  rates: ExchangeRates,
): number {
  const amountInUSD = amount / rates[from];
  return amountInUSD * rates[to];
}

// Show a number as money, e.g. 23.14 EUR -> "€23.14"
function formatMoney(value: number, currencyCode: string): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currencyCode,
  }).format(value);
}

export default function CurrencyConverter() {
  // State: values the page remembers and updates when they change
  const [amount, setAmount] = useState("1");
  const [fromCurrency, setFromCurrency] = useState("USD");
  const [toCurrency, setToCurrency] = useState("EUR");

  // Turn the typed text into a number. "" or "abc" become NaN ("not a number")
  const amountNumber = parseFloat(amount);
  const isValidAmount = !Number.isNaN(amountNumber);

  const result = convert(amountNumber, fromCurrency, toCurrency, ratesFromUSD);
  const rate = convert(1, fromCurrency, toCurrency, ratesFromUSD);

  return (
    <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm dark:bg-zinc-900">
      <h1 className="mb-6 text-2xl font-semibold">Currency Converter</h1>

      {/* Amount */}
      <label className="mb-1 block text-sm font-medium" htmlFor="amount">
        Amount
      </label>
      <input
        id="amount"
        type="number"
        value={amount}
        onChange={(event) => setAmount(event.target.value)}
        className="mb-4 w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800"
      />

      {/* From and To currencies, side by side */}
      <div className="mb-6 flex gap-4">
        <div className="flex-1">
          <label className="mb-1 block text-sm font-medium" htmlFor="from">
            From
          </label>
          <select
            id="from"
            value={fromCurrency}
            onChange={(event) => setFromCurrency(event.target.value)}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800"
          >
            {currencies.map((currency) => (
              <option key={currency.code} value={currency.code}>
                {currency.code} – {currency.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1">
          <label className="mb-1 block text-sm font-medium" htmlFor="to">
            To
          </label>
          <select
            id="to"
            value={toCurrency}
            onChange={(event) => setToCurrency(event.target.value)}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800"
          >
            {currencies.map((currency) => (
              <option key={currency.code} value={currency.code}>
                {currency.code} – {currency.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Result */}
      <div className="rounded-lg bg-zinc-100 p-4 dark:bg-zinc-800">
        {isValidAmount ? (
          <>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {formatMoney(amountNumber, fromCurrency)} =
            </p>
            <p className="text-2xl font-semibold">
              {formatMoney(result, toCurrency)}
            </p>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              1 {fromCurrency} = {rate.toFixed(4)} {toCurrency}
            </p>
          </>
        ) : (
          <p className="text-lg">Enter an amount to convert</p>
        )}
      </div>
    </div>
  );
}

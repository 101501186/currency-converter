"use client";

import { useState } from "react";

// One list of currencies, used by both dropdowns
const currencies = [
  { code: "USD", name: "US Dollar" },
  { code: "EUR", name: "Euro" },
  { code: "GBP", name: "British Pound" },
  { code: "JPY", name: "Japanese Yen" },
];

export default function CurrencyConverter() {
  // State: values the page remembers and updates when they change
  const [amount, setAmount] = useState("1");
  const [fromCurrency, setFromCurrency] = useState("USD");
  const [toCurrency, setToCurrency] = useState("EUR");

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

      {/* Result: for now, just show what the user picked */}
      <p className="rounded-lg bg-zinc-100 p-4 text-lg dark:bg-zinc-800">
        Converting {amount} {fromCurrency} to {toCurrency}
      </p>
    </div>
  );
}

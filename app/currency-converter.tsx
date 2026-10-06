"use client";

import { useState } from "react";
import { checkAmount } from "./lib/amount";
import type { Currency } from "./lib/currencies";
import type { ExchangeRates } from "./lib/rates";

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
  const normal = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currencyCode,
  });

  // How many decimals this currency normally uses (2 for USD, 0 for JPY)
  const decimals = normal.resolvedOptions().maximumFractionDigits ?? 2;

  // A tiny amount like ¥0.15 would round to "¥0", which looks broken.
  // Show its first 2 meaningful digits instead
  if (value !== 0 && Math.abs(value) < 10 ** -decimals) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currencyCode,
      maximumSignificantDigits: 2,
    }).format(value);
  }

  return normal.format(value);
}

// Show an exchange rate, e.g. 0.879241 -> "0.8792", 0.0000238 -> "0.00002381"
function formatRate(rate: number): string {
  return new Intl.NumberFormat(
    "en-US",
    rate >= 1 ? { maximumFractionDigits: 4 } : { maximumSignificantDigits: 4 },
  ).format(rate);
}

// Props: the values this component receives from page.tsx
type CurrencyConverterProps = {
  rates: ExchangeRates;
  currencies: Currency[];
  updatedAt: string;
};

export default function CurrencyConverter({
  rates,
  currencies,
  updatedAt,
}: CurrencyConverterProps) {
  // State: values the page remembers and updates when they change
  const [amount, setAmount] = useState("1");
  const [fromCurrency, setFromCurrency] = useState("USD");
  const [toCurrency, setToCurrency] = useState("EUR");

  // How many times the swap button has been clicked, used for the spin animation
  const [swapCount, setSwapCount] = useState(0);

  // Flip From and To. Both lines read the values from before the click,
  // because state doesn't change until React redraws the page
  function swapCurrencies() {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
    setSwapCount(swapCount + 1);
  }

  // Check the typed text: either a usable number, or a message explaining why not
  const amountCheck = checkAmount(amount);

  // An empty box isn't a mistake, so only show red errors for real problems
  const isEmpty = amount.trim() === "";
  const showError = !amountCheck.ok && !isEmpty;

  // Safety net: if the rate service ever stops listing a selected currency,
  // say so instead of showing NaN ("not a number")
  const missingCurrency = [fromCurrency, toCurrency].find(
    (code) => rates[code] === undefined,
  );

  const rate = convert(1, fromCurrency, toCurrency, rates);

  return (
    <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm dark:bg-zinc-900">
      <h1 className="mb-6 text-2xl font-semibold">Currency Converter</h1>

      {/* Amount */}
      <label className="mb-1 block text-sm font-medium" htmlFor="amount">
        Amount
      </label>
      <div className="mb-4">
        <input
          id="amount"
          type="number"
          inputMode="decimal"
          min="0"
          step="any"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          aria-invalid={showError}
          aria-describedby={showError ? "amount-error" : undefined}
          className={`w-full rounded-lg border px-3 py-2 dark:bg-zinc-800 ${
            showError
              ? "border-red-500 dark:border-red-400"
              : "border-zinc-300 dark:border-zinc-700"
          }`}
        />
        {showError && (
          <p
            id="amount-error"
            className="mt-1 text-sm text-red-600 dark:text-red-400"
          >
            {amountCheck.message}
          </p>
        )}
      </div>

      {/* From and To currencies, side by side, with the swap button between */}
      <div className="mb-6 flex items-end gap-2">
        <div className="min-w-0 flex-1">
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

        <button
          type="button"
          onClick={swapCurrencies}
          aria-label="Swap currencies"
          title="Swap currencies"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-zinc-300 text-lg transition hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
        >
          {/* Turns another half circle on every click */}
          <span
            className="transition-transform duration-300 motion-reduce:transition-none"
            style={{ transform: `rotate(${swapCount * 180}deg)` }}
          >
            ⇄
          </span>
        </button>

        <div className="min-w-0 flex-1">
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

      {/* Result. wrap-anywhere lets very long numbers wrap instead of spilling out */}
      <div className="rounded-lg bg-zinc-100 p-4 wrap-anywhere dark:bg-zinc-800">
        {missingCurrency ? (
          <p className="text-lg text-red-600 dark:text-red-400">
            Sorry, there’s no exchange rate for {missingCurrency} right now.
            Please pick another currency.
          </p>
        ) : amountCheck.ok ? (
          <>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {formatMoney(amountCheck.value, fromCurrency)} =
            </p>
            <p className="text-2xl font-semibold">
              {formatMoney(
                convert(amountCheck.value, fromCurrency, toCurrency, rates),
                toCurrency,
              )}
            </p>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              1 {fromCurrency} = {formatRate(rate)} {toCurrency}
            </p>
          </>
        ) : (
          <p className="text-lg text-zinc-600 dark:text-zinc-400">
            {isEmpty
              ? "Enter an amount to convert"
              : "Fix the amount above to see the result"}
          </p>
        )}
      </div>

      {/* Where the rates come from, and when they were updated */}
      <p className="mt-4 text-center text-xs text-zinc-500">
        Rates updated {updatedAt} ·{" "}
        <a
          href="https://www.exchangerate-api.com"
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          Rates by ExchangeRate-API
        </a>
      </p>
    </div>
  );
}

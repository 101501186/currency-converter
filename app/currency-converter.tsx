"use client";

import { useState } from "react";
import CompareCard from "./compare-card";
import CurrencyPicker from "./currency-picker";
import { checkAmount } from "./lib/amount";
import { convert } from "./lib/convert";
import type { Currency } from "./lib/currencies";
import { formatMoney, formatRate } from "./lib/format";
import type { ExchangeRates } from "./lib/rates";
import {
  fieldBorderClass,
  fieldClass,
  fieldErrorClass,
  labelClass,
} from "./lib/styles";
import RateHistory from "./rate-history";

// Props: the values this component receives from page.tsx
type CurrencyConverterProps = {
  rates: ExchangeRates;
  currencies: Currency[];
  historyCurrencies: string[];
  updatedAt: string;
};

export default function CurrencyConverter({
  rates,
  currencies,
  historyCurrencies,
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

  // The converted amount as text, e.g. "€222.72" (null if the amount is invalid)
  const result = amountCheck.ok
    ? formatMoney(
        convert(amountCheck.value, fromCurrency, toCurrency, rates),
        toCurrency,
      )
    : null;

  return (
    // <> </> is a Fragment: it returns two cards without wrapping them
    <>
      {/* The card: see-through dark glass with a blurred background behind it.
          [animation-delay:120ms] starts it just after the heading's animation */}
      <div className="w-full max-w-lg rounded-3xl border border-border bg-surface p-6 shadow-2xl shadow-black/20 backdrop-blur-xl motion-safe:animate-rise motion-safe:[animation-delay:120ms] sm:p-8">
        {/* Amount */}
        <label className={labelClass} htmlFor="amount">
          Amount
        </label>
        <div className="mb-5">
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
            // The [appearance:textfield] and [&::-webkit-...] parts hide the
            // browser's up/down arrows. The arrow keys still work
            className={`${fieldClass} ${showError ? fieldErrorClass : fieldBorderClass} font-mono text-2xl tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
          />
          {showError && (
            <p id="amount-error" className="mt-2 text-sm text-danger">
              {amountCheck.message}
            </p>
          )}
        </div>

        {/* From and To currencies with the swap button between. Stacked on
            phones (flex-col), side by side from small screens up (sm:flex-row) */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="min-w-0 flex-1">
            <CurrencyPicker
              id="from"
              label="From"
              value={fromCurrency}
              currencies={currencies}
              onChange={setFromCurrency}
            />
          </div>

          <button
            type="button"
            onClick={swapCurrencies}
            aria-label="Swap currencies"
            title="Swap currencies"
            className="flex h-12 w-12 shrink-0 self-center sm:mb-0.5 sm:self-auto items-center justify-center rounded-full border border-border bg-surface-raised text-lg text-accent transition hover:border-accent active:scale-90 hover:shadow-[0_0_20px_var(--glow)] focus-visible:ring-4 focus-visible:ring-accent-soft focus-visible:outline-none"
          >
            {/* Turned sideways (↕) when stacked on phones */}
            <span className="rotate-90 sm:rotate-0">
              {/* Turns another half circle on every click */}
              <span
                className="inline-block transition-transform duration-300 motion-reduce:transition-none"
                style={{ transform: `rotate(${swapCount * 180}deg)` }}
              >
                ⇄
              </span>
            </span>
          </button>

          <div className="min-w-0 flex-1">
            <CurrencyPicker
              id="to"
              label="To"
              value={toCurrency}
              currencies={currencies}
              onChange={setToCurrency}
              align="right"
            />
          </div>
        </div>

        {/* Result. wrap-anywhere lets very long numbers wrap instead of spilling out */}
        <div className="rounded-2xl border border-border bg-field p-5 wrap-anywhere">
          {missingCurrency ? (
            <p className="text-lg text-danger">
              Sorry, there’s no exchange rate for {missingCurrency} right now.
              Please pick another currency.
            </p>
          ) : amountCheck.ok && result ? (
            <>
              <p className="font-mono text-sm text-muted tabular-nums">
                {formatMoney(amountCheck.value, fromCurrency)} =
              </p>
              <p
                // A new key makes React replace the element, which replays
                // the fade-in animation every time the result changes
                key={result}
                className="mt-1 font-mono text-4xl font-semibold tracking-tight text-accent tabular-nums motion-safe:animate-fade"
              >
                {result}
              </p>
              <p className="mt-4 inline-flex rounded-full bg-accent-soft px-3 py-1 font-mono text-xs text-accent tabular-nums">
                1 {fromCurrency} = {formatRate(rate)} {toCurrency}
              </p>
            </>
          ) : (
            <p className="text-lg text-muted">
              {isEmpty
                ? "Enter an amount to convert"
                : "Fix the amount above to see the result"}
            </p>
          )}
        </div>

        {/* Where the rates come from, and when they were updated */}
        <p className="mt-5 text-center text-xs text-muted">
          Rates updated {updatedAt} ·{" "}
          <a
            href="https://www.exchangerate-api.com"
            target="_blank"
            rel="noopener noreferrer"
            className="whitespace-nowrap underline decoration-border underline-offset-2 transition hover:text-accent"
          >
            Rates by ExchangeRate-API
          </a>
        </p>
      </div>

      <RateHistory
        fromCurrency={fromCurrency}
        toCurrency={toCurrency}
        historyCurrencies={historyCurrencies}
      />

      <CompareCard
        amount={amountCheck.ok ? amountCheck.value : null}
        fromCurrency={fromCurrency}
        toCurrency={toCurrency}
        rates={rates}
        currencies={currencies}
        onSelect={(from, to) => {
          setFromCurrency(from);
          setToCurrency(to);
        }}
      />
    </>
  );
}

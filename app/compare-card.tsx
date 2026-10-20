"use client";

import { useState } from "react";
import CurrencyPicker from "./currency-picker";
import { getCompareList } from "./lib/compare";
import { convert } from "./lib/convert";
import type { Currency } from "./lib/currencies";
import { toggleFavourite, useFavourites } from "./lib/favourites";
import { formatMoney, formatRate } from "./lib/format";
import type { ExchangeRates } from "./lib/rates";

type CompareCardProps = {
  amount: number | null; // null when the amount box has a problem
  // The main converter's currencies. Compare starts from the same From
  // currency, then has its own picker so it can be changed separately
  fromCurrency: string;
  toCurrency: string;
  rates: ExchangeRates;
  currencies: Currency[];
  // Shows a conversion in the main converter, e.g. GBP -> JPY
  onSelect: (from: string, to: string) => void;
};

// Shows the amount converted into all of the user's favourite currencies
export default function CompareCard({
  amount,
  fromCurrency,
  toCurrency,
  rates,
  currencies,
  onSelect,
}: CompareCardProps) {
  // The currency to compare from. Starts as the main converter's From
  // currency, but changing either one afterwards doesn't change the other
  const [compareFrom, setCompareFrom] = useState(fromCurrency);

  const favourites = useFavourites();
  const list = getCompareList(currencies, favourites, compareFrom);

  // Only offer currencies that aren't already listed in the "add" search
  const listedCodes = list.currencies.map((currency) => currency.code);
  const addable = currencies.filter(
    (currency) =>
      currency.code !== compareFrom && !listedCodes.includes(currency.code),
  );

  return (
    <section
      aria-labelledby="compare-heading"
      className="mt-6 w-full max-w-lg rounded-3xl border border-border bg-surface p-6 shadow-2xl shadow-black/20 backdrop-blur-xl motion-safe:animate-rise motion-safe:[animation-delay:240ms] sm:p-8"
    >
      <h2 id="compare-heading" className="text-lg font-semibold">
        Compare
      </h2>
      <p className="mt-1 text-sm text-muted">
        {amount === null
          ? "Enter an amount above to compare"
          : `${formatMoney(amount, compareFrom)} in your favourite currencies`}
      </p>

      <div className="mt-4">
        <CurrencyPicker
          id="compare-from"
          label="Compare from"
          value={compareFrom}
          currencies={currencies}
          onChange={setCompareFrom}
        />
      </div>

      {list.currencies.length === 0 ? (
        <p className="mt-5 rounded-2xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted">
          No currencies to compare yet. Add some below, or star ☆ any
          currency in the pickers above.
        </p>
      ) : (
        <ul className="mt-4 space-y-1">
          {list.currencies.map((currency) => {
            const rate = convert(1, compareFrom, currency.code, rates);
            // Highlight the row the main converter is currently showing
            const isInConverter =
              compareFrom === fromCurrency && currency.code === toCurrency;
            return (
              <li key={currency.code} className="flex items-center gap-1">
                {/* The whole row is a button: click to use it in the converter */}
                <button
                  type="button"
                  onClick={() => onSelect(compareFrom, currency.code)}
                  title={`Show ${compareFrom} → ${currency.code} above`}
                  className={`flex min-w-0 flex-1 items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-accent-soft focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none ${
                    isInConverter ? "bg-accent-soft" : ""
                  }`}
                >
                  <span aria-hidden="true" className="text-xl">
                    {currency.flag}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{currency.code}</span>
                    <span className="block truncate text-xs text-muted">
                      {currency.name}
                    </span>
                  </span>
                  <span className="text-right">
                    <span
                      // New key = new element = the fade animation replays
                      key={`${amount}-${compareFrom}`}
                      className={`block font-mono font-semibold tabular-nums motion-safe:animate-fade ${
                        isInConverter ? "text-accent" : ""
                      }`}
                    >
                      {amount === null
                        ? "—"
                        : formatMoney(
                            convert(amount, compareFrom, currency.code, rates),
                            currency.code,
                          )}
                    </span>
                    <span className="block font-mono text-xs text-muted tabular-nums">
                      1 {compareFrom} = {formatRate(rate)}
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleFavourite(currency.code)}
                  aria-label={`Remove ${currency.code} from favourites`}
                  title="Remove"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-lg text-muted transition hover:bg-accent-soft hover:text-danger focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
                >
                  <span aria-hidden="true">×</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {/* Quick-add buttons for popular currencies not in the list yet */}
      {list.suggestions.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted">Quick add:</span>
          {list.suggestions.map((currency) => (
            <button
              key={currency.code}
              type="button"
              onClick={() => toggleFavourite(currency.code)}
              aria-label={`Add ${currency.code} to favourites`}
              className="rounded-full border border-border px-3 py-1 text-sm transition hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              <span aria-hidden="true">+ {currency.flag} </span>
              {currency.code}
            </button>
          ))}
        </div>
      )}

      <div className="mt-4">
        <CurrencyPicker
          id="compare-add"
          label="Add a currency"
          placeholder="Search to add…"
          currencies={addable}
          onChange={toggleFavourite}
        />
      </div>
    </section>
  );
}

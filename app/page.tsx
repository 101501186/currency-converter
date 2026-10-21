import CurrencyConverter from "./currency-converter";
import { getCurrencyList } from "./lib/currencies";
import { getHistoryCurrencies } from "./lib/history-server";
import { getRates } from "./lib/rates";

// Show a date like "Sep 29, 2026"
function formatDate(date: string): string {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(date));
}

export default async function Home() {
  // Runs on the server: get the rates (from the cache, or freshly downloaded)
  const { rates, updatedAt } = await getRates();
  const currencies = getCurrencyList(rates);

  // Which currencies have rate history. If that service is down, the rest
  // of the page still works: the history card just says it's unavailable
  let historyCurrencies: string[] = [];
  try {
    historyCurrencies = await getHistoryCurrencies();
  } catch {
    historyCurrencies = [];
  }

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-12 sm:py-20">
      {/* motion-safe: only animate if the visitor hasn't asked for less motion */}
      <div className="mb-8 text-center motion-safe:animate-rise">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Convert currencies <span className="text-accent">instantly</span>
        </h1>
        <p className="mt-3 text-muted">
          Live exchange rates for {currencies.length} currencies
        </p>
      </div>

      <CurrencyConverter
        rates={rates}
        currencies={currencies}
        historyCurrencies={historyCurrencies}
        updatedAt={formatDate(updatedAt)}
      />
    </main>
  );
}

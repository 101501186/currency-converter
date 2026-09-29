import CurrencyConverter from "./currency-converter";
import { getCurrencyList } from "./lib/currencies";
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

  return (
    <main className="flex flex-1 items-center justify-center bg-zinc-50 p-6 dark:bg-black">
      <CurrencyConverter
        rates={rates}
        currencies={currencies}
        updatedAt={formatDate(updatedAt)}
      />
    </main>
  );
}

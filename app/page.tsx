import CurrencyConverter from "./currency-converter";
import { getRates } from "./lib/rates";

export default async function Home() {
  // Runs on the server: wait for the rates to download
  const rates = await getRates();

  return (
    <main className="flex flex-1 items-center justify-center bg-zinc-50 p-6 dark:bg-black">
      <CurrencyConverter rates={rates} />
    </main>
  );
}

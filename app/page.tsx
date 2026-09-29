export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center bg-zinc-50 p-6 dark:bg-black">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm dark:bg-zinc-900">
        <h1 className="mb-6 text-2xl font-semibold">Currency Converter</h1>

        {/* Amount */}
        <label className="mb-1 block text-sm font-medium" htmlFor="amount">
          Amount
        </label>
        <input
          id="amount"
          type="number"
          defaultValue={1}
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
              defaultValue="USD"
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800"
            >
              <option value="USD">USD – US Dollar</option>
              <option value="EUR">EUR – Euro</option>
              <option value="GBP">GBP – British Pound</option>
              <option value="JPY">JPY – Japanese Yen</option>
            </select>
          </div>

          <div className="flex-1">
            <label className="mb-1 block text-sm font-medium" htmlFor="to">
              To
            </label>
            <select
              id="to"
              defaultValue="EUR"
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800"
            >
              <option value="USD">USD – US Dollar</option>
              <option value="EUR">EUR – Euro</option>
              <option value="GBP">GBP – British Pound</option>
              <option value="JPY">JPY – Japanese Yen</option>
            </select>
          </div>
        </div>

        {/* Result (placeholder for now) */}
        <p className="rounded-lg bg-zinc-100 p-4 text-lg dark:bg-zinc-800">
          Result will appear here
        </p>
      </div>
    </main>
  );
}

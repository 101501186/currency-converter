"use client"; // Error pages must run in the browser

// Next.js shows this instead of the page if something goes wrong,
// for example if the exchange rate service is down
export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <main className="flex flex-1 items-center justify-center bg-zinc-50 p-6 dark:bg-black">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm dark:bg-zinc-900">
        <h1 className="mb-2 text-2xl font-semibold">Couldn’t load exchange rates</h1>
        <p className="mb-6 text-zinc-600 dark:text-zinc-400">
          The rate service may be down. Please try again in a moment.
        </p>
        <button
          onClick={() => retry()}
          className="rounded-full bg-foreground px-5 py-2 font-medium text-background"
        >
          Try again
        </button>
      </div>
    </main>
  );
}

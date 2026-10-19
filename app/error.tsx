"use client"; // Error pages must run in the browser

// Next.js shows this instead of the page if something goes wrong,
// for example if the exchange rate service is down
export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-20">
      <div className="w-full max-w-md rounded-3xl border border-border bg-surface p-8 text-center shadow-2xl shadow-black/20 backdrop-blur-xl">
        <h1 className="mb-2 text-2xl font-semibold">Couldn’t load exchange rates</h1>
        <p className="mb-6 text-muted">
          The rate service may be down. Please try again in a moment.
        </p>
        <button
          onClick={() => retry()}
          className="rounded-full bg-accent px-5 py-2 font-medium text-on-accent transition hover:bg-accent-strong"
        >
          Try again
        </button>
      </div>
    </main>
  );
}

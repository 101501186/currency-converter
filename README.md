# Currency Converter

A currency converter web app built with Next.js and TypeScript. It converts between world currencies using live exchange rates, shows how a rate has moved over time, and lets you compare one amount across your favourite currencies at once.

## Features

- **Live rates.** Rates come from the [ExchangeRate-API](https://www.exchangerate-api.com) open endpoint. They are cached on the server and refreshed about once an hour, so the app doesn't call the service on every visit.
- **Converter.** Enter an amount, pick two currencies, and swap them with one click. The amount is checked as you type, with a clear message if it isn't a valid number. Very small and very large values are formatted so they stay readable.
- **Searchable currency picker.** Search by code or name, with popular currencies listed first. It works fully from the keyboard.
- **Rate history chart.** A line chart of the selected pair over 7 days, 1 month or 1 year, with the percentage change for the period. Hover over the chart, or use the arrow keys, to read the rate for each day. History comes from the [Frankfurter API](https://frankfurter.dev) (European Central Bank data, about 30 currencies), through the app's own `/api/history` route, which checks its inputs before calling the service.
- **Favourites and Compare.** Star any currency to save it as a favourite. The Compare card converts your amount into every favourite at once and suggests popular currencies to add. Favourites are saved in the browser and stay in sync across open tabs.
- **Light and dark themes**, with the choice remembered between visits.

## Tech stack

- Next.js 16 (App Router) with React 19
- TypeScript
- Tailwind CSS 4
- Vitest for unit tests
- ESLint

## Getting started

You'll need Node.js 20.9 or later.

```bash
git clone https://github.com/101501186/currency-converter.git
cd currency-converter
npm install
npm run dev
```

Then open http://localhost:3000.

No API keys are needed. Both rate services are free and public.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm start` | Run the production build |
| `npm test` | Run the tests with Vitest |
| `npm run lint` | Check the code with ESLint |

## Tests

The logic behind the app is kept in small functions in `app/lib`, separate from the React components, so it can be tested on its own. There are 62 tests across 8 files covering amount validation, conversion, number formatting, currency lists, favourites, the Compare list, rate history parsing and the chart calculations.

```bash
npm test
```

## Project structure

```
app/
  page.tsx               Main page: loads rates on the server
  currency-converter.tsx Converter form
  currency-picker.tsx    Searchable currency dropdown
  compare-card.tsx       Compare card for favourite currencies
  rate-history.tsx       History section with range buttons
  rate-chart.tsx         SVG line chart
  theme-toggle.tsx       Light and dark theme switch
  api/history/route.ts   API route for rate history
  lib/                   Conversion, formatting, rates and chart logic, with tests
```

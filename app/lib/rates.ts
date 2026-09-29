// A type describing our rates: currency code (text) -> rate (number)
export type ExchangeRates = Record<string, number>;

// The parts of the rate service's reply that we use
type RatesResponse = {
  result: string;
  time_last_update_utc: string;
  rates: ExchangeRates;
};

const RATES_URL = "https://open.er-api.com/v6/latest/USD";

// Download today's rates. Every rate is "how much of this currency for 1 USD"
export async function getRates(): Promise<ExchangeRates> {
  const response = await fetch(RATES_URL);

  if (!response.ok) {
    throw new Error(`Could not load exchange rates (status ${response.status})`);
  }

  const data: RatesResponse = await response.json();

  if (data.result !== "success") {
    throw new Error("The exchange rate service returned an error");
  }

  return data.rates;
}

import { type Currency, getPopularCurrencies } from "./currencies";

// How many popular currencies to offer as quick-add suggestions
const SUGGESTION_COUNT = 4;

export type CompareList = {
  // The currencies to convert into: the user's favourites
  currencies: Currency[];
  // Popular currencies that aren't in the list yet, offered as quick adds
  suggestions: Currency[];
};

// What to show in the Compare card. The currency being converted from is
// left out of both lists, since converting USD to USD isn't useful
export function getCompareList(
  currencies: Currency[],
  favourites: string[],
  fromCurrency: string,
): CompareList {
  return {
    currencies: favourites
      .filter((code) => code !== fromCurrency)
      .map((code) => currencies.find((currency) => currency.code === code))
      .filter((currency) => currency !== undefined),
    suggestions: getPopularCurrencies(currencies)
      .filter(
        (currency) =>
          currency.code !== fromCurrency && !favourites.includes(currency.code),
      )
      .slice(0, SUGGESTION_COUNT),
  };
}

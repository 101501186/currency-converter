"use client";

import { useState } from "react";
import { type Currency, searchCurrencies } from "./lib/currencies";

type CurrencyPickerProps = {
  id: string;
  label: string;
  value: string; // the selected currency code, e.g. "USD"
  currencies: Currency[];
  onChange: (code: string) => void;
};

// A text box you can type in to search, with a list of matching currencies
export default function CurrencyPicker({
  id,
  label,
  value,
  currencies,
  onChange,
}: CurrencyPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");

  const selected = currencies.find((currency) => currency.code === value);
  const selectedLabel = selected ? `${selected.code} – ${selected.name}` : value;

  const matches = searchCurrencies(currencies, query);

  function open() {
    setQuery("");
    setIsOpen(true);
  }

  function close() {
    setQuery("");
    setIsOpen(false);
  }

  function choose(code: string) {
    onChange(code);
    close();
  }

  return (
    <div className="relative">
      <label className="mb-1 block text-sm font-medium" htmlFor={id}>
        {label}
      </label>

      <input
        id={id}
        type="text"
        autoComplete="off"
        // While open, show what the user is typing. While closed, show the choice
        value={isOpen ? query : selectedLabel}
        placeholder={selectedLabel}
        onFocus={open}
        onClick={() => {
          if (!isOpen) open();
        }}
        onChange={(event) => {
          setQuery(event.target.value);
          setIsOpen(true);
        }}
        onBlur={close}
        className="w-full truncate rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800"
      />

      {isOpen && (
        <ul
          // Stops the text box losing focus (and closing the list) when the
          // list or its scrollbar is clicked
          onMouseDown={(event) => event.preventDefault()}
          className="absolute z-10 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border border-zinc-300 bg-white py-1 shadow-lg dark:border-zinc-700 dark:bg-zinc-800"
        >
          {matches.length === 0 && (
            <li className="px-3 py-2 text-sm text-zinc-500">
              No currencies match “{query}”
            </li>
          )}

          {matches.map((currency) => (
            <li
              key={currency.code}
              onClick={() => choose(currency.code)}
              className={`cursor-pointer px-3 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-700 ${
                currency.code === value ? "bg-zinc-100 dark:bg-zinc-700" : ""
              }`}
            >
              <span className="font-medium">{currency.code}</span>
              <span className="block truncate text-xs text-zinc-500 dark:text-zinc-400">
                {currency.name}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import {
  type Currency,
  getPopularCurrencies,
  searchCurrencies,
} from "./lib/currencies";
import { fieldBorderClass, fieldClass, labelClass } from "./lib/styles";

type CurrencyPickerProps = {
  id: string;
  label: string;
  value: string; // the selected currency code, e.g. "USD"
  currencies: Currency[];
  onChange: (code: string) => void;
  // Which edge the list lines up with. "right" stops it going off-screen
  // when the picker is on the right-hand side. The "?" makes it optional
  align?: "left" | "right";
};

// A text box you can type in to search, with a list of matching currencies
export default function CurrencyPicker({
  id,
  label,
  value,
  currencies,
  onChange,
  align = "left",
}: CurrencyPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  // Which option is highlighted for the keyboard (-1 means none)
  const [activeIndex, setActiveIndex] = useState(-1);

  // Refs give us the real elements on the page, so we can scroll and select
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const selected = currencies.find((currency) => currency.code === value);
  const selectedLabel = selected
    ? `${selected.flag} ${selected.code} – ${selected.name}`
    : value;

  // Before the user types, show popular currencies first, then everything
  const isSearching = query.trim() !== "";
  const popular = isSearching ? [] : getPopularCurrencies(currencies);
  const options = [...popular, ...searchCurrencies(currencies, query)];

  const listId = `${id}-list`;
  const optionId = (index: number) => `${id}-option-${index}`;
  const hasActiveOption = isOpen && options[activeIndex] !== undefined;

  // Keep the highlighted option scrolled into view as it moves
  useEffect(() => {
    if (!isOpen || activeIndex < 0) return;
    const option = listRef.current?.querySelector(`#${id}-option-${activeIndex}`);
    option?.scrollIntoView({ block: "nearest" });
  }, [id, isOpen, activeIndex]);

  // When the list closes but the box still has focus (after Enter, Escape or
  // a click on an option), select all the text so typing replaces it
  useEffect(() => {
    if (!isOpen && document.activeElement === inputRef.current) {
      inputRef.current?.select();
    }
  }, [isOpen]);

  function open() {
    setQuery("");
    setIsOpen(true);
    // Start on the current choice, so the list opens where you left off
    const allOptions = [...getPopularCurrencies(currencies), ...currencies];
    setActiveIndex(allOptions.findIndex((currency) => currency.code === value));
  }

  function close() {
    setQuery("");
    setIsOpen(false);
    setActiveIndex(-1);
  }

  function choose(code: string) {
    onChange(code);
    close();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault(); // stop the text cursor jumping to the end
      if (!isOpen) {
        open();
      } else {
        setActiveIndex(Math.min(activeIndex + 1, options.length - 1));
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (isOpen) setActiveIndex(Math.max(activeIndex - 1, 0));
    } else if (event.key === "Enter") {
      if (hasActiveOption) {
        event.preventDefault();
        choose(options[activeIndex].code);
      }
    } else if (event.key === "Escape") {
      if (isOpen) {
        event.preventDefault();
        close();
      }
    }
  }

  return (
    <div className="relative">
      <label className={labelClass} htmlFor={id}>
        {label}
      </label>

      <input
        ref={inputRef}
        id={id}
        type="text"
        autoComplete="off"
        // These tell screen readers this box controls a list of options
        role="combobox"
        aria-expanded={isOpen}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={
          hasActiveOption ? optionId(activeIndex) : undefined
        }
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
          // Highlight the best match, so pressing Enter picks it
          setActiveIndex(0);
        }}
        onKeyDown={handleKeyDown}
        onBlur={close}
        className={`${fieldClass} ${fieldBorderClass} truncate font-medium`}
      />

      {isOpen && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label={`${label} currency`}
          // Stops the text box losing focus (and closing the list) when the
          // list or its scrollbar is clicked
          onMouseDown={(event) => event.preventDefault()}
          className={`absolute z-20 mt-2 max-h-72 w-full min-w-60 origin-top overflow-y-auto rounded-xl border border-border bg-surface-raised p-1 shadow-2xl shadow-black/40 motion-safe:animate-pop ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          {options.length === 0 && (
            <li role="presentation" className="px-3 py-2 text-sm text-muted">
              No currencies match “{query}”
            </li>
          )}

          {options.map((currency, index) => (
            // A Fragment groups elements without adding an extra one to the page.
            // A currency can appear twice (Popular and All), so the position
            // makes each key unique
            <Fragment key={`${index}-${currency.code}`}>
              {/* Section headings, before the first item of each group */}
              {popular.length > 0 && index === 0 && (
                <SectionHeading>Popular</SectionHeading>
              )}
              {popular.length > 0 && index === popular.length && (
                <SectionHeading>All currencies</SectionHeading>
              )}

              <li
                id={optionId(index)}
                role="option"
                aria-selected={index === activeIndex}
                onClick={() => choose(currency.code)}
                onMouseMove={() => setActiveIndex(index)}
                className={`cursor-pointer rounded-lg px-3 py-2 ${
                  index === activeIndex ? "bg-accent-soft" : ""
                }`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="font-medium">
                    {/* aria-hidden: screen readers would read "flag: Canada" */}
                    <span aria-hidden="true" className="mr-2">
                      {currency.flag}
                    </span>
                    {currency.code}
                  </span>
                  {currency.code === value && (
                    <span aria-hidden="true" className="text-sm text-accent">
                      ✓
                    </span>
                  )}
                </span>
                <span className="block truncate pl-7 text-xs text-muted">
                  {currency.name}
                </span>
              </li>
            </Fragment>
          ))}
        </ul>
      )}
    </div>
  );
}

// A small label above a group of options. role="presentation" tells screen
// readers it's not an option you can choose
function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <li
      role="presentation"
      className="px-3 pt-3 pb-1 text-[11px] font-semibold tracking-wider text-muted uppercase"
    >
      {children}
    </li>
  );
}

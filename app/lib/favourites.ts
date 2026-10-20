import { useSyncExternalStore } from "react";

// Favourite currency codes are saved in the browser under this name
const STORAGE_KEY = "favourites";

// Turn the saved text back into a list of codes. Anything broken or
// unexpected (e.g. edited by hand) becomes an empty list instead of a crash
export function parseFavourites(saved: string | null): string[] {
  if (!saved) return [];
  try {
    const value: unknown = JSON.parse(saved);
    if (!Array.isArray(value)) return [];
    return value.filter((code) => typeof code === "string");
  } catch {
    return [];
  }
}

// Add the code if it's not in the list, or remove it if it is
export function toggleCode(codes: string[], code: string): string[] {
  return codes.includes(code)
    ? codes.filter((existing) => existing !== code)
    : [...codes, code];
}

// --- The "store": reading, saving, and telling components about changes ---

// Used if the browser blocks storage (e.g. some private browsing modes),
// so favourites still work until the page is closed
let unsavedText: string | null = null;

function readText(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return unsavedText;
  }
}

function saveText(text: string) {
  unsavedText = text;
  try {
    localStorage.setItem(STORAGE_KEY, text);
  } catch {
    // Storage blocked: keep using unsavedText
  }
}

// React needs the same list object back each time unless something changed,
// so remember the last text we read and the list we made from it
let lastText: string | null | undefined;
let lastList: string[] = [];

function getFavourites(): string[] {
  const text = readText();
  if (text !== lastText) {
    lastText = text;
    lastList = parseFavourites(text);
  }
  return lastList;
}

// The functions to call whenever favourites change
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  // The "storage" event fires when another browser tab changes favourites
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function toggleFavourite(code: string) {
  saveText(JSON.stringify(toggleCode(getFavourites(), code)));
  listeners.forEach((listener) => listener());
}

// The server can't see the browser's storage, so it uses an empty list.
// This must be the same object every time, hence a constant
const NO_FAVOURITES: string[] = [];

// Use this in a component to get the favourite codes. It re-renders the
// component whenever they change, even from another tab
export function useFavourites(): string[] {
  return useSyncExternalStore(subscribe, getFavourites, () => NO_FAVOURITES);
}

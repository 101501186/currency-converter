import { describe, expect, it } from "vitest";
import { parseFavourites, toggleCode } from "./favourites";

describe("parseFavourites", () => {
  it("reads a saved list of codes", () => {
    expect(parseFavourites('["CAD","JPY"]')).toEqual(["CAD", "JPY"]);
  });

  it("gives an empty list when nothing is saved", () => {
    expect(parseFavourites(null)).toEqual([]);
    expect(parseFavourites("")).toEqual([]);
  });

  it("gives an empty list instead of crashing on broken data", () => {
    expect(parseFavourites("not json")).toEqual([]);
    expect(parseFavourites('{"CAD":true}')).toEqual([]);
  });

  it("skips anything that isn't text", () => {
    expect(parseFavourites('["CAD",42,null,"EUR"]')).toEqual(["CAD", "EUR"]);
  });
});

describe("toggleCode", () => {
  it("adds a code that isn't in the list, at the end", () => {
    expect(toggleCode(["CAD"], "JPY")).toEqual(["CAD", "JPY"]);
  });

  it("removes a code that is in the list", () => {
    expect(toggleCode(["CAD", "JPY"], "CAD")).toEqual(["JPY"]);
  });

  it("doesn't change the original list", () => {
    const original = ["CAD"];
    toggleCode(original, "JPY");
    expect(original).toEqual(["CAD"]);
  });
});

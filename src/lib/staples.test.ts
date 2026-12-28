import { describe, expect, it } from "vitest";
import { matches, sameName } from "./staples";

describe("sameName", () => {
  it("ignora mayúsculas y espacios", () => {
    expect(sameName("Leche ", "leche")).toBe(true);
    expect(sameName("Leche", "Leche de almendras")).toBe(false);
  });
});

describe("matches", () => {
  const cleaning = { name: "Bicarbonato", category: "cleaning" };
  const dietetic = { name: "Bicarbonato", category: "dietetic" };

  it("distingue por categoría solo cuando el nombre está repetido", () => {
    expect(matches(cleaning, dietetic, [cleaning, dietetic])).toBe(false);
    expect(matches(cleaning, cleaning, [cleaning, dietetic])).toBe(true);
    expect(matches({ name: "bicarbonato", category: "none" }, dietetic, [dietetic])).toBe(true);
  });
});

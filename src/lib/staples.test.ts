import { describe, expect, it } from "vitest";
import { sameName } from "./staples";

describe("sameName", () => {
  it("ignora mayúsculas y espacios", () => {
    expect(sameName("Leche ", "leche")).toBe(true);
    expect(sameName("Leche", "Leche de almendras")).toBe(false);
  });
});

import { describe, expect, it } from "vitest";
import { parseIngredients } from "./ingredients";

describe("parseIngredients", () => {
  it("limpia viñetas, numeración, subtítulos y líneas vacías", () => {
    expect(parseIngredients("Para la salsa:\n- Tomate\n\n2) Ajo\n• 1 cebolla\n1.5 l de caldo\r\n200 g de arroz")).toEqual([
      "Tomate",
      "Ajo",
      "1 cebolla",
      "1.5 l de caldo",
      "200 g de arroz",
    ]);
  });
});

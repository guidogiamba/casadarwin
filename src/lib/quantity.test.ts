import { describe, expect, it } from "vitest";
import { itemLabel } from "./quantity";

describe("itemLabel", () => {
  it("muestra la cantidad según la unidad", () => {
    expect(itemLabel("Limón", 1)).toBe("Limón");
    expect(itemLabel("Limón", 3)).toBe("Limón x3");
    expect(itemLabel("Limón", 1, "kg")).toBe("Limón · 1 kg");
    expect(itemLabel("Carne", 1.5, "kg")).toBe("Carne · 1,5 kg");
    expect(itemLabel("Fideos", 2, "pack")).toBe("Fideos · 2 paquetes");
  });
});

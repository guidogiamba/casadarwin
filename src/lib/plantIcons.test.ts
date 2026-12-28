import { describe, expect, it } from "vitest";
import { iconFor, plantIcons } from "./plantIcons";

describe("iconFor", () => {
  it("distingue especies parecidas, sin importar acentos ni mayúsculas", () => {
    const names = ["Cuphea rosa", "Cuphea blanca", "Tradescantia púrpura", "Tradescantia verde", "Dracaena alta", "Dracaena chica", "Junípero", "Aptenia (rocío)"];
    const icons = names.map(iconFor);
    expect(new Set(icons).size).toBe(names.length);
    expect(icons).not.toContain("generica");
  });

  it("una planta desconocida usa el brote genérico", () => {
    expect(iconFor("Helecho")).toBe("generica");
    expect(plantIcons[iconFor("Helecho")]).toBeTruthy();
  });
});

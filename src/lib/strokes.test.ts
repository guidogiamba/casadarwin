import { describe, expect, it } from "vitest";
import { nextStroke, strokes } from "./strokes";

describe("nextStroke", () => {
  it("nunca repite el anterior y puede salir cualquiera de los otros", () => {
    for (let previous = 0; previous < strokes.length; previous++) {
      const seen = new Set([0, 0.25, 0.5, 0.75, 0.999].map((r) => nextStroke(previous, r)));
      expect(seen.has(previous)).toBe(false);
      expect(seen.size).toBe(strokes.length - 1);
    }
  });

  it("la primera vez puede salir cualquiera", () => {
    expect([0, 0.3, 0.6, 0.999].map((r) => nextStroke(-1, r))).toEqual([0, 1, 2, 3]);
  });
});

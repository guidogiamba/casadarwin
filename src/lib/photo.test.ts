import { describe, expect, it } from "vitest";
import { fitSize } from "./photo";

describe("fitSize", () => {
  it("achica el lado más largo y mantiene la proporción", () => {
    expect(fitSize(4000, 3000, 640)).toEqual({ width: 640, height: 480 });
    expect(fitSize(1000, 2000, 640)).toEqual({ width: 320, height: 640 });
  });

  it("no agranda una imagen chica", () => {
    expect(fitSize(200, 100, 640)).toEqual({ width: 200, height: 100 });
  });
});

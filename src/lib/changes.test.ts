import { describe, expect, it } from "vitest";
import { applyChange, emptyTables, type Change } from "./changes";

const add = (id: string, name: string): Change => ({ table: "staples", op: "insert", rows: [{ id, name }] });
const apply = (changes: Change[]) => changes.reduce((tables, c) => applyChange(tables, c, "u1"), emptyTables);

describe("applyChange", () => {
  it("inserta ordenado, con los valores por defecto y el autor", () => {
    const { staples } = apply([add("2", "Yerba"), add("1", "Arroz")]);
    expect(staples.map((s) => s.name)).toEqual(["Arroz", "Yerba"]);
    expect(staples[0]).toMatchObject({ quantity: 1, unit: "unit", category: "none" });
  });

  it("no duplica una fila que ya llegó del servidor", () => {
    expect(apply([add("1", "Arroz"), add("1", "Arroz")]).staples).toHaveLength(1);
  });

  it("actualiza y borra solo las filas que coinciden", () => {
    const { staples } = apply([
      add("1", "Arroz"),
      add("2", "Yerba"),
      { table: "staples", op: "update", match: { id: "1" }, values: { quantity: 3 } },
      { table: "staples", op: "delete", match: { id: "2" } },
    ]);
    expect(staples).toEqual([expect.objectContaining({ id: "1", quantity: 3 })]);
  });

  it("al borrar una planta se van sus riegos", () => {
    const tables = apply([
      { table: "plants", op: "insert", rows: [{ id: "p", name: "Potus" }] },
      { table: "waterings", op: "insert", rows: [{ id: "w", plant_id: "p", watered_on: "2026-01-01" }] },
      { table: "plants", op: "delete", match: { id: "p" } },
    ]);
    expect(tables.waterings).toEqual([]);
  });
});

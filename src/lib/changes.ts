import type { Member, Plant, Recipe, ShoppingItem, Staple, Watering, WishlistItem } from "./types";

export type Tables = {
  members: Member[];
  shopping_items: ShoppingItem[];
  wishlist_items: WishlistItem[];
  plants: Plant[];
  waterings: Watering[];
  recipes: Recipe[];
  staples: Staple[];
};
export type Table = keyof Tables;
type Row = Record<string, unknown>;

export type Change =
  | { table: Table; op: "insert"; rows: Row[] }
  | { table: Table; op: "update"; match: Row; values: Row }
  | { table: Table; op: "delete"; match: Row };

export const emptyTables: Tables = {
  members: [],
  shopping_items: [],
  wishlist_items: [],
  plants: [],
  waterings: [],
  recipes: [],
  staples: [],
};

/** Orden de cada tabla; el mismo que se pide al servidor. */
export const orders: Partial<Record<Table, { column: string; ascending: boolean }>> = {
  shopping_items: { column: "created_at", ascending: true },
  wishlist_items: { column: "created_at", ascending: true },
  plants: { column: "name", ascending: true },
  waterings: { column: "watered_on", ascending: false },
  recipes: { column: "name", ascending: true },
  staples: { column: "name", ascending: true },
};

/** Valores que pone la base, para mostrar la fila antes de que responda. */
const defaults: Partial<Record<Table, Row>> = {
  shopping_items: { quantity: 1, unit: "unit", bought: false, category: "none", recipe_id: null, detail: null },
  wishlist_items: { bought: false, image_url: null, link: null, estimated_price: null },
  plants: { care_tips: null, image_url: null, notes: null, alert: false, outdoor: false, icon: null },
  staples: { quantity: 1, unit: "unit", category: "none" },
};

/** Lo que la base borra en cascada. */
const cascades: Partial<Record<Table, [Table, string]>> = {
  plants: ["waterings", "plant_id"],
  recipes: ["shopping_items", "recipe_id"],
};

const matches = (row: Row, match: Row) => Object.entries(match).every(([key, value]) => row[key] === value);

/** Aplica un cambio en memoria. Repetirlo no duplica filas. `author` completa quién lo hizo. */
export function applyChange(tables: Tables, change: Change, author: string): Tables {
  const rows = tables[change.table] as unknown as Row[];
  let next = rows;
  const result: Record<string, unknown> = { ...tables };

  if (change.op === "insert") {
    const known = new Set(rows.map((r) => r.id));
    const who = change.table === "waterings" ? { watered_by: author } : { added_by: author };
    const added = change.rows
      .filter((r) => !known.has(r.id))
      .map((r) => ({ ...defaults[change.table], ...who, created_at: new Date().toISOString(), ...r }));
    next = [...rows, ...added];
    const order = orders[change.table];
    if (order) {
      const direction = order.ascending ? 1 : -1;
      next.sort((a, b) => direction * String(a[order.column]).localeCompare(String(b[order.column]), "es"));
    }
  } else if (change.op === "update") {
    next = rows.map((r) => (matches(r, change.match) ? { ...r, ...change.values } : r));
  } else {
    next = rows.filter((r) => !matches(r, change.match));
    const cascade = cascades[change.table];
    if (cascade) {
      const [child, key] = cascade;
      const gone = new Set(rows.filter((r) => matches(r, change.match)).map((r) => r.id));
      result[child] = (tables[child] as unknown as Row[]).filter((r) => !gone.has(r[key]));
    }
  }

  result[change.table] = next;
  return result as unknown as Tables;
}

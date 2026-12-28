/** Mismo producto sin importar mayúsculas ni espacios de más. */
export function sameName(a: string, b: string): boolean {
  return a.trim().toLocaleLowerCase("es-AR") === b.trim().toLocaleLowerCase("es-AR");
}

type Product = { name: string; category: string };

/** Si el mismo nombre está fijado en dos categorías, la categoría los distingue. */
export function matches(item: Product, staple: Product, staples: Product[]): boolean {
  if (!sameName(item.name, staple.name)) return false;
  return item.category === staple.category || staples.filter((s) => sameName(s.name, staple.name)).length === 1;
}

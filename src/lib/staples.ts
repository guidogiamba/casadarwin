/** Mismo producto sin importar mayúsculas ni espacios de más. */
export function sameName(a: string, b: string): boolean {
  return a.trim().toLocaleLowerCase("es-AR") === b.trim().toLocaleLowerCase("es-AR");
}

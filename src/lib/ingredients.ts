/** Un ingrediente por línea. Saca viñetas y numeración, y saltea subtítulos como "Para la salsa:". */
export function parseIngredients(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.trim().replace(/^([-•*·]\s*|\d+[.)]\s+)/, "").trim())
    .filter((line) => line && !line.endsWith(":"))
    .map((line) => line.slice(0, 120));
}

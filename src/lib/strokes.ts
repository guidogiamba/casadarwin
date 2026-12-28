/** Trazos en un lienzo de 100×10. Cada uno es una o dos pasadas de lapicera. */
export const strokes: string[][] = [
  // Ondulado
  ["M0 6 C 15 2, 25 8, 40 5 S 65 3, 78 6 S 94 4, 100 3"],
  // Doble pasada
  ["M0 4 C 30 2, 70 5, 100 3", "M2 8 C 35 6, 65 9, 98 6"],
  // Garabato
  ["M0 6 L 9 3 L 17 8 L 27 3 L 36 8 L 46 2 L 56 8 L 66 3 L 76 8 L 86 3 L 93 7 L 100 4"],
  // Envión en diagonal
  ["M0 9 C 20 7, 45 5, 68 4 S 92 1, 100 0"],
];

/** Elige al azar, sin repetir el anterior. */
export function nextStroke(previous: number, random = Math.random()): number {
  if (previous < 0) return Math.floor(random * strokes.length);
  const pick = Math.floor(random * (strokes.length - 1));
  return pick >= previous ? pick + 1 : pick;
}

import type { Category } from "./types";

export const categories: { value: Category; emoji?: string; label: string }[] = [
  { value: "greengrocer", emoji: "🥬", label: "Verdulería" },
  { value: "butcher", emoji: "🥩", label: "Carnicería" },
  { value: "dairy", emoji: "🧀", label: "Lácteos y fiambres" },
  { value: "pantry", emoji: "🥫", label: "Almacén" },
  { value: "dietetic", emoji: "🌰", label: "Dietética" },
  { value: "cleaning", emoji: "🧽", label: "Limpieza" },
  { value: "pet", emoji: "🐈‍⬛", label: "Gata" },
  { value: "none", label: "Sin categoría" },
];

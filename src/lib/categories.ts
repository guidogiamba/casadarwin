import type { Category } from "./types";

export const categories: { value: Category; emoji?: string; label: string; tint: string }[] = [
  { value: "greengrocer", emoji: "🥬", label: "Verdulería", tint: "#DDE3CB" },
  { value: "butcher", emoji: "🥩", label: "Carnicería", tint: "#F2D4CA" },
  { value: "dairy", emoji: "🧀", label: "Lácteos y fiambres", tint: "#F3E6BF" },
  { value: "pantry", emoji: "🥫", label: "Almacén", tint: "#EFDDC3" },
  { value: "dietetic", emoji: "🌰", label: "Dietética", tint: "#E6D5C8" },
  { value: "cleaning", emoji: "🧽", label: "Limpieza", tint: "#DCE4E2" },
  { value: "pet", emoji: "🐈‍⬛", label: "Gata", tint: "#DAD6D2" },
  { value: "none", label: "Sin categoría", tint: "#E5DFD1" },
];

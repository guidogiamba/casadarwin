import type { Category } from "./types";

export const categories: { value: Category; emoji?: string; label: string }[] = [
  { value: "greengrocer", emoji: "🥬", label: "Verdulería" },
  { value: "butcher", emoji: "🥩", label: "Carnicería" },
  { value: "dairy", emoji: "🧀", label: "Lácteos y fiambres" },
  { value: "pantry", emoji: "🥫", label: "Almacén" },
  { value: "cleaning", emoji: "🧽", label: "Limpieza" },
  { value: "toiletries", emoji: "🧴", label: "Perfumería" },
  { value: "pet", emoji: "🐾", label: "Gata" },
  { value: "general", emoji: "🛒", label: "General" },
  { value: "none", label: "Sin categoría" },
];

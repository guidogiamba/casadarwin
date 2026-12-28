export const units = [
  { value: "unit", label: "Unidades" },
  { value: "kg", label: "Kilos" },
  { value: "g", label: "Gramos" },
  { value: "l", label: "Litros" },
  { value: "ml", label: "Mililitros" },
  { value: "pack", label: "Paquetes" },
];

export function itemLabel(name: string, quantity: number, unit = "unit"): string {
  if (unit === "unit") return quantity === 1 ? name : `${name} x${quantity.toLocaleString("es-AR")}`;
  const short = unit === "pack" ? (quantity === 1 ? "paquete" : "paquetes") : unit;
  return `${name} · ${quantity.toLocaleString("es-AR")} ${short}`;
}

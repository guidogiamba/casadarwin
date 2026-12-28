import type { Plant, Watering } from "./types";

export type PlantStatus = {
  plant: Plant;
  lastWatered: string | null;
  nextDate: string;
  /** Negativo: atrasada. 0: hoy. Positivo: faltan días. */
  daysLeft: number;
};

/** Fecha local en formato YYYY-MM-DD (no usar toISOString: es UTC). */
export function toDateString(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

const toUtc = (value: string) => {
  const [year, month, day] = value.split("-").map(Number);
  return Date.UTC(year, month - 1, day);
};

const DAY = 86_400_000;

export function addDays(value: string, days: number): string {
  return new Date(toUtc(value) + days * DAY).toISOString().slice(0, 10);
}

export function plantStatuses(plants: Plant[], waterings: Watering[], today: string): PlantStatus[] {
  return plants
    .map((plant) => {
      const lastWatered = waterings
        .filter((w) => w.plant_id === plant.id)
        .reduce<string | null>((max, w) => (!max || w.watered_on > max ? w.watered_on : max), null);
      // Una planta sin riegos registrados toca hoy.
      const nextDate = lastWatered ? addDays(lastWatered, plant.frequency_days) : today;
      const daysLeft = Math.round((toUtc(nextDate) - toUtc(today)) / DAY);
      return { plant, lastWatered, nextDate, daysLeft };
    })
    .sort((a, b) => a.daysLeft - b.daysLeft || a.plant.name.localeCompare(b.plant.name));
}

export function statusLabel(daysLeft: number): string {
  if (daysLeft < 0) return `Atrasada ${-daysLeft}d`;
  if (daysLeft === 0) return "Hoy";
  return `En ${daysLeft}d`;
}

export function formatDate(value: string): string {
  const [, month, day] = value.split("-");
  return `${day}/${month}`;
}

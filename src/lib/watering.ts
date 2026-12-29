import type { Plant, Watering } from "./types";

export type PlantStatus = {
  plant: Plant;
  lastWatered: string | null;
  lastWateredBy: string | null;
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
      const last = waterings
        .filter((w) => w.plant_id === plant.id)
        .reduce<Watering | null>((max, w) => (!max || w.watered_on > max.watered_on ? w : max), null);
      const lastWatered = last?.watered_on ?? null;
      // Una planta sin riegos registrados toca hoy.
      const nextDate = lastWatered ? addDays(lastWatered, plant.frequency_days) : today;
      const daysLeft = Math.round((toUtc(nextDate) - toUtc(today)) / DAY);
      return { plant, lastWatered, lastWateredBy: last?.watered_by ?? null, nextDate, daysLeft };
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

/** Cuándo fue el último riego, en palabras. */
export function sinceLabel(date: string, today: string): string {
  const days = Math.round((toUtc(today) - toUtc(date)) / DAY);
  if (days <= 0) return "hoy";
  if (days === 1) return "ayer";
  return `hace ${days} días`;
}

export type DaySchedule = { date: string; plants: Plant[] };

/** Riegos previstos para los próximos 7 días, suponiendo que se riega el día que toca. */
export function weekSchedule(statuses: PlantStatus[], today: string): DaySchedule[] {
  const days = Array.from({ length: 7 }, (_, i) => ({ date: addDays(today, i), plants: [] as Plant[] }));
  for (const { plant, nextDate } of statuses) {
    // Lo atrasado se acumula en hoy.
    let date = nextDate < today ? today : nextDate;
    while (date <= days[6].date) {
      days.find((d) => d.date === date)!.plants.push(plant);
      date = addDays(date, plant.frequency_days);
    }
  }
  return days;
}

export function weekdayLabel(value: string): string {
  return ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"][new Date(toUtc(value)).getUTCDay()];
}

/** Cuánto hay para regar en un día: 1 planta, 2 o 3, 4 o más. */
export function waterEmoji(count: number): string {
  if (count === 0) return "";
  if (count === 1) return "💧";
  return count <= 3 ? "💦" : "🌊";
}

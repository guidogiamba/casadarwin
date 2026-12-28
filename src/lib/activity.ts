import type { HouseData } from "./useHouseData";
import { toDateString } from "./watering";

export type Activity = { id: string; who: string; text: string; at: string };

/** Lo último que hizo cada uno, de más nuevo a más viejo. */
export function recentActivity(data: HouseData, limit = 8): Activity[] {
  const name = (id: string | null) => data.members.find((m) => m.user_id === id)?.display_name ?? "Alguien";
  return [
    ...data.shopping.filter((i) => !i.recipe_id).map((i) => ({ id: i.id, who: name(i.added_by), text: `sumó ${i.name} al súper`, at: i.created_at })),
    ...data.recipes.map((r) => ({ id: r.id, who: name(r.added_by), text: `guardó la receta ${r.name}`, at: r.created_at })),
    ...data.wishlist.map((i) => ({ id: i.id, who: name(i.added_by), text: `agregó ${i.name} a la wishlist`, at: i.created_at })),
    ...data.waterings.flatMap((w) => {
      const plant = data.plants.find((p) => p.id === w.plant_id);
      return plant ? [{ id: w.id, who: name(w.watered_by), text: `regó ${plant.name}`, at: w.created_at }] : [];
    }),
  ]
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
    .slice(0, limit);
}

export function relativeDay(at: string, now: Date): string {
  const day = (date: Date) => Date.parse(toDateString(date));
  const days = Math.round((day(now) - day(new Date(at))) / 86_400_000);
  if (days <= 0) return "Hoy";
  if (days === 1) return "Ayer";
  return `Hace ${days} días`;
}

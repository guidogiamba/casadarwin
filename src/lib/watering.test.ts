import { describe, expect, it } from "vitest";
import type { Plant, Watering } from "./types";
import { addDays, plantStatuses, statusLabel, weekSchedule, toDateString, waterEmoji, sinceLabel } from "./watering";

const plant = (id: string, frequency_days: number): Plant => ({
  id,
  name: id,
  responsible_id: null,
  care_tips: null, image_url: null, notes: null, alert: false, outdoor: false, icon: null,
  frequency_days,
  created_at: "",
});
const watering = (plant_id: string, watered_on: string): Watering => ({
  id: plant_id + watered_on,
  plant_id,
  watered_on,
  watered_by: null,
  created_at: "",
});

describe("watering", () => {
  it("suma días cruzando fin de año", () => {
    expect(addDays("2026-12-30", 5)).toBe("2027-01-04");
  });

  it("usa la fecha local", () => {
    expect(toDateString(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  });

  it("usa el último riego y ordena por urgencia", () => {
    const result = plantStatuses(
      [plant("cactus", 20), plant("potus", 5), plant("nueva", 3)],
      [watering("potus", "2026-12-01"), watering("potus", "2026-12-21"), watering("cactus", "2026-12-28")],
      "2026-12-28",
    );
    expect(result.map((s) => [s.plant.id, s.daysLeft])).toEqual([
      ["potus", -2],
      ["nueva", 0],
      ["cactus", 20],
    ]);
  });

  it("regar antes de tiempo reinicia la cuenta desde ese día", () => {
    const [status] = plantStatuses(
      [plant("potus", 5)],
      [watering("potus", "2026-12-27"), watering("potus", "2026-12-29")],
      "2026-12-29",
    );
    expect([status.nextDate, status.daysLeft]).toEqual(["2027-01-03", 5]);
  });

  it("dice cuándo y quién regó por última vez", () => {
    const by = (date: string, watered_by: string) => ({ ...watering("potus", date), watered_by });
    const [status] = plantStatuses([plant("potus", 5)], [by("2026-12-20", "a"), by("2026-12-27", "b")], "2026-12-29");
    expect([status.lastWatered, status.lastWateredBy]).toEqual(["2026-12-27", "b"]);
    expect(["2026-12-29", "2026-12-28", "2026-12-27"].map((d) => sinceLabel(d, "2026-12-29"))).toEqual(["hoy", "ayer", "hace 2 días"]);
  });

  it("arma la etiqueta", () => {
    expect([-2, 0, 3].map(statusLabel)).toEqual(["Atrasada 2d", "Hoy", "En 3d"]);
  });

  it("proyecta los riegos de los próximos 7 días", () => {
    const statuses = plantStatuses(
      [plant("potus", 3), plant("cactus", 20)],
      [watering("potus", "2026-12-20"), watering("cactus", "2026-12-28")],
      "2026-12-28",
    );
    const week = weekSchedule(statuses, "2026-12-28");
    expect(week.map((d) => d.date)).toHaveLength(7);
    expect(week[6].date).toBe("2027-01-03");
    expect(week.map((d) => d.plants.map((p) => p.id).join())).toEqual(["potus", "", "", "potus", "", "", "potus"]);
  });

  it("elige el emoji según cuántas plantas hay", () => {
    expect([0, 1, 2, 3, 4, 9].map(waterEmoji)).toEqual(["", "💧", "💦", "💦", "🌊", "🌊"]);
  });
});

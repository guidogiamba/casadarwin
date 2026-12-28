import { describe, expect, it } from "vitest";
import { recentActivity, relativeDay } from "./activity";

describe("activity", () => {
  it("mezcla las secciones y ordena por fecha", () => {
    const result = recentActivity({
      recipes: [],
      staples: [],
      members: [{ user_id: "a", display_name: "Ana" }],
      shopping: [{ id: "s", name: "Leche", quantity: 1, category: "none", bought: false, added_by: "a", created_at: "2026-12-27T10:00:00Z" }],
      wishlist: [{ id: "w", name: "Sillón", estimated_price: null, link: null, image_url: null, bought: false, added_by: null, created_at: "2026-12-26T10:00:00Z" }],
      plants: [{ id: "p", name: "Potus", frequency_days: 5, responsible_id: null, care_tips: null, image_url: null, notes: null, alert: false, outdoor: false, icon: null, created_at: "" }],
      waterings: [{ id: "r", plant_id: "p", watered_on: "2026-12-28", watered_by: "a", created_at: "2026-12-28T10:00:00Z" }],
    });
    expect(result.map((a) => `${a.who} ${a.text}`)).toEqual([
      "Ana regó Potus",
      "Ana sumó Leche al súper",
      "Alguien agregó Sillón a la wishlist",
    ]);
  });

  it("describe el día", () => {
    const now = new Date(2026, 11, 28, 9);
    expect(relativeDay(new Date(2026, 11, 28, 1).toISOString(), now)).toBe("Hoy");
    expect(relativeDay(new Date(2026, 11, 27, 23).toISOString(), now)).toBe("Ayer");
    expect(relativeDay(new Date(2026, 11, 25).toISOString(), now)).toBe("Hace 3 días");
  });
});

import { useCallback, useEffect, useState } from "react";
import { supabase } from "./supabase";
import type { Member, Plant, ShoppingItem, Watering, WishlistItem } from "./types";

export type HouseData = {
  members: Member[];
  shopping: ShoppingItem[];
  wishlist: WishlistItem[];
  plants: Plant[];
  waterings: Watering[];
};

const empty: HouseData = { members: [], shopping: [], wishlist: [], plants: [], waterings: [] };

export function useHouseData() {
  const [data, setData] = useState<HouseData>(empty);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!supabase) return;
    const [members, shopping, wishlist, plants, waterings] = await Promise.all([
      supabase.from("members").select("*"),
      supabase.from("shopping_items").select("*").order("created_at"),
      supabase.from("wishlist_items").select("*").order("created_at"),
      supabase.from("plants").select("*").order("name"),
      supabase.from("waterings").select("*").order("watered_on", { ascending: false }),
    ]);
    const failed = [members, shopping, wishlist, plants, waterings].find((r) => r.error);
    if (failed?.error) {
      setError(failed.error.message);
    } else {
      setError(null);
      setData({
        members: members.data as Member[],
        shopping: shopping.data as ShoppingItem[],
        wishlist: wishlist.data as WishlistItem[],
        plants: plants.data as Plant[],
        waterings: waterings.data as Watering[],
      });
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!supabase) return;
    const client = supabase;
    void reload();
    // Sync entre dispositivos: ante cualquier cambio se vuelve a leer todo.
    const channel = client
      .channel("house")
      .on("postgres_changes", { event: "*", schema: "public" }, () => void reload())
      .subscribe();
    const onVisible = () => document.visibilityState === "visible" && void reload();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      void client.removeChannel(channel);
    };
  }, [reload]);

  /** Ejecuta una escritura, muestra el error si falla y refresca. */
  const run = useCallback(
    async (query: PromiseLike<{ error: { message: string } | null }>) => {
      const { error } = await query;
      await reload();
      if (error) setError(error.message);
      return !error;
    },
    [reload],
  );

  return { data, loading, error, run };
}

export type Run = ReturnType<typeof useHouseData>["run"];

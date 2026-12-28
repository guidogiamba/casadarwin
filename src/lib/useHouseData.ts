import { useCallback, useEffect, useState } from "react";
import { supabase } from "./supabase";
import type { Member, Plant, Recipe, ShoppingItem, Staple, Watering, WishlistItem } from "./types";

export type HouseData = {
  members: Member[];
  shopping: ShoppingItem[];
  wishlist: WishlistItem[];
  plants: Plant[];
  waterings: Watering[];
  recipes: Recipe[];
  staples: Staple[];
};

const empty: HouseData = { members: [], shopping: [], wishlist: [], plants: [], waterings: [], recipes: [], staples: [] };

export function useHouseData() {
  const [data, setData] = useState<HouseData>(empty);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!supabase) return;
    const [members, shopping, wishlist, plants, waterings, recipes, staples] = await Promise.all([
      supabase.from("members").select("*"),
      supabase.from("shopping_items").select("*").order("created_at"),
      supabase.from("wishlist_items").select("*").order("created_at"),
      supabase.from("plants").select("*").order("name"),
      supabase.from("waterings").select("*").order("watered_on", { ascending: false }),
      supabase.from("recipes").select("*").order("name"),
      supabase.from("staples").select("*").order("name"),
    ]);
    const failed = [members, shopping, wishlist, plants, waterings, recipes, staples].find((r) => r.error);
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
        recipes: recipes.data as Recipe[],
        staples: staples.data as Staple[],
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

  /** Llama a una Edge Function; devuelve el mensaje de error, o null si salió bien. */
  const invoke = useCallback(
    async (name: string, body: Record<string, string>) => {
      const { error } = await supabase!.functions.invoke(name, { body });
      await reload();
      if (!error) return null;
      const detail = await (error as { context?: Response }).context?.json?.().catch(() => null);
      return (detail?.error as string | undefined) ?? "No se pudo completar. Probá de nuevo.";
    },
    [reload],
  );

  return { data, loading, error, run, invoke };
}

export type Run = ReturnType<typeof useHouseData>["run"];
export type Invoke = ReturnType<typeof useHouseData>["invoke"];

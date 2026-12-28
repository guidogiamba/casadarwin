import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { applyChange, emptyTables, orders, type Change, type Table, type Tables } from "./changes";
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

const allTables = Object.keys(emptyTables) as Table[];
/** Última copia de la casa en este dispositivo, para abrir sin esperar a la red. */
const CACHE = "house:v1";

export const forgetCache = () => localStorage.removeItem(CACHE);

function readCache(userId: string): Tables | null {
  try {
    const saved = JSON.parse(localStorage.getItem(CACHE) ?? "null");
    return saved?.userId === userId ? { ...emptyTables, ...saved.tables } : null;
  } catch {
    return null;
  }
}

function send(change: Change) {
  const table = supabase!.from(change.table);
  if (change.op === "insert") return table.insert(change.rows);
  let query = change.op === "update" ? table.update(change.values) : table.delete();
  for (const [column, value] of Object.entries(change.match)) query = query.eq(column, value as string | boolean);
  return query;
}

export function useHouseData(userId: string) {
  // `saved` es lo confirmado por el servidor; `pending`, lo que todavía está viajando.
  const [cached] = useState(() => readCache(userId));
  const [saved, setSaved] = useState<Tables>(cached ?? emptyTables);
  const [pending, setPending] = useState<Change[]>([]);
  const [loading, setLoading] = useState(!cached);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [writeError, setWriteError] = useState<string | null>(null);
  const versions = useRef<Partial<Record<Table, number>>>({});
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const stale = useRef(new Set<Table>());
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const reload = useCallback(async (tables: Table[] = allTables) => {
    if (!supabase) return;
    const results = await Promise.all(
      tables.map(async (table) => {
        const version = versions.current[table] ?? 0;
        let query = supabase!.from(table).select("*");
        const order = orders[table];
        if (order) query = query.order(order.column, { ascending: order.ascending });
        const { data, error } = await query;
        return { table, data, error, outdated: version !== (versions.current[table] ?? 0) };
      }),
    );
    const failed = results.find((r) => r.error);
    setLoadError(failed?.error?.message ?? null);
    setSaved((current) => {
      const next = { ...current } as Record<string, unknown>;
      // Una lectura que empezó antes de un guardado ya no sirve.
      for (const r of results) if (!r.error && !r.outdated) next[r.table] = r.data;
      return next as unknown as Tables;
    });
    setLoading(false);
  }, []);

  /** Junta los pedidos de releer (guardados y sync en vivo) en una sola lectura. */
  const refresh = useCallback(
    (table: Table) => {
      stale.current.add(table);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        const tables = [...stale.current];
        stale.current.clear();
        void reload(tables);
      }, 250);
    },
    [reload],
  );

  useEffect(() => {
    if (!supabase) return;
    const client = supabase;
    void reload();
    // Sync entre dispositivos: se relee solo la tabla que cambió.
    const channel = client
      .channel("house")
      .on("postgres_changes", { event: "*", schema: "public" }, (payload) => {
        const table = payload.table as Table;
        if (allTables.includes(table)) refresh(table);
      })
      .subscribe();
    const onVisible = () => document.visibilityState === "visible" && void reload();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      void client.removeChannel(channel);
    };
  }, [reload, refresh]);

  useEffect(() => {
    if (loading) return;
    try {
      localStorage.setItem(CACHE, JSON.stringify({ userId, tables: saved }));
    } catch {
      // Sin espacio o sin permiso: la app anda igual, solo que abre más lento.
    }
  }, [saved, loading, userId]);

  /** Muestra el cambio al instante y lo guarda por detrás, en orden. Si falla, se deshace. */
  const write = useCallback(
    (change: Change) => {
      setWriteError(null);
      setPending((list) => [...list, change]);
      const result = queue.current.then(async () => {
        let message: string | null;
        try {
          message = (await send(change)).error?.message ?? null;
        } catch (error) {
          message = String(error);
        }
        if (message) setWriteError(message);
        else {
          versions.current[change.table] = (versions.current[change.table] ?? 0) + 1;
          setSaved((current) => applyChange(current, change, userId));
        }
        setPending((list) => list.filter((c) => c !== change));
        refresh(change.table);
        return !message;
      });
      queue.current = result;
      return result;
    },
    [refresh, userId],
  );

  const data = useMemo<HouseData>(() => {
    const view = pending.reduce((tables, change) => applyChange(tables, change, userId), saved);
    const { shopping_items: shopping, wishlist_items: wishlist, ...rest } = view;
    return { ...rest, shopping, wishlist };
  }, [saved, pending, userId]);

  /** Llama a una Edge Function; devuelve el mensaje de error, o null si salió bien. */
  const invoke = useCallback(
    async (name: string, body: Record<string, string>) => {
      const { error } = await supabase!.functions.invoke(name, { body });
      await reload(["plants", "wishlist_items"]);
      if (!error) return null;
      const detail = await (error as { context?: Response }).context?.json?.().catch(() => null);
      return (detail?.error as string | undefined) ?? "No se pudo completar. Probá de nuevo.";
    },
    [reload],
  );

  return { data, loading, error: writeError ?? loadError, write, invoke };
}

export type Write = ReturnType<typeof useHouseData>["write"];
export type Invoke = ReturnType<typeof useHouseData>["invoke"];

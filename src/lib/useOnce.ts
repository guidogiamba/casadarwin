import { useRef, useState } from "react";

/** Ignora los toques repetidos mientras la acción anterior sigue en curso. */
export function useOnce() {
  const running = useRef(new Set<string>());
  const [busy, setBusy] = useState(false);
  async function once(action: () => Promise<unknown>, key = "") {
    if (running.current.has(key)) return;
    running.current.add(key);
    setBusy(true);
    try {
      await action();
    } finally {
      running.current.delete(key);
      setBusy(running.current.size > 0);
    }
  }
  return [busy, once] as const;
}

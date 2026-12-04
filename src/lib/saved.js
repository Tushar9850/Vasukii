// "Saved" products (bookmarks), kept in the browser like the basket.
import { useEffect, useState, useCallback } from "react";

const KEY = "vasukii-saved-v1";
const read = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
};
const listeners = new Set();

export function useSaved() {
  const [ids, setIds] = useState(read);
  useEffect(() => {
    const sync = () => setIds(read());
    listeners.add(sync);
    window.addEventListener("storage", sync);
    return () => { listeners.delete(sync); window.removeEventListener("storage", sync); };
  }, []);
  const toggle = useCallback((name) => {
    const cur = read();
    const next = cur.includes(name) ? cur.filter((x) => x !== name) : [...cur, name];
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage unavailable */ }
    listeners.forEach((f) => f());
    setIds(next);
  }, []);
  return { ids, toggle, has: (name) => ids.includes(name), count: ids.length };
}

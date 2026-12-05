// Shared basket (localStorage). Used by the header, Home and Shop so the count stays in sync everywhere.
import { useEffect, useState, useCallback } from "react";

const KEY = "vasukii-cart-v1";
const read = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
};
const listeners = new Set();

export function useCart() {
  const [cart, setCart] = useState(read);
  useEffect(() => {
    const sync = () => setCart(read());
    listeners.add(sync);
    window.addEventListener("storage", sync);
    return () => { listeners.delete(sync); window.removeEventListener("storage", sync); };
  }, []);
  const commit = useCallback((updater) => {
    const next = updater(read());
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage unavailable: basket just won't persist */ }
    listeners.forEach((f) => f());
    setCart(next);
  }, []);
  const add = (p) => commit((c) => (c.find((i) => i.name === p.name) ? c.map((i) => (i.name === p.name ? { ...i, qty: i.qty + 1 } : i)) : [...c, { name: p.name, price: p.price, qty: 1 }]));
  const setQty = (name, qty) => commit((c) => (qty <= 0 ? c.filter((i) => i.name !== name) : c.map((i) => (i.name === name ? { ...i, qty } : i))));
  const remove = (name) => commit((c) => c.filter((i) => i.name !== name));
  const clear = () => commit(() => []);
  const count = cart.reduce((t, i) => t + i.qty, 0);
  const qtyOf = (name) => cart.find((i) => i.name === name)?.qty || 0;
  return { cart, add, setQty, remove, clear, count, qtyOf };
}

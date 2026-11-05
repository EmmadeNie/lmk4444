import { useSyncExternalStore } from "react";

/** Shop cart, kept in the browser so it survives page changes and reloads. */
export type Cart = Record<string, number>;

const KEY = "lmk-cart";
const listeners = new Set<() => void>();
let cart: Cart = {};
let loaded = false;

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const saved = window.localStorage.getItem(KEY);
    if (saved) cart = JSON.parse(saved) as Cart;
  } catch {
    cart = {};
  }
}

function save(next: Cart) {
  cart = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(cart));
  } catch {
    // Private mode or storage full: the cart still works for this visit.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  load();
  listeners.add(listener);
  listener();
  return () => listeners.delete(listener);
}

const empty: Cart = {};

export function useCart() {
  const current = useSyncExternalStore(
    subscribe,
    () => cart,
    () => empty,
  );
  const count = Object.values(current).reduce((sum, quantity) => sum + quantity, 0);
  const update = (id: string, change: number) => {
    const quantity = Math.max(0, (cart[id] ?? 0) + change);
    const next = { ...cart, [id]: quantity };
    if (!quantity) delete next[id];
    save(next);
  };
  const remove = (id: string) => {
    const next = { ...cart };
    delete next[id];
    save(next);
  };
  return { cart: current, count, update, remove };
}

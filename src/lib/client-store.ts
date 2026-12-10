"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Tiny localStorage-backed list store shared across tabs/components.
 * Used for favourites, the compare list and recently viewed vehicles.
 */
const listeners = new Set<() => void>();
const cache = new Map<string, string[]>();
const EMPTY: string[] = [];

function read(key: string): string[] {
  if (typeof window === "undefined") return EMPTY;
  if (!cache.has(key)) {
    try {
      const v = JSON.parse(localStorage.getItem(key) ?? "[]");
      cache.set(key, Array.isArray(v) ? v.filter((x) => typeof x === "string") : []);
    } catch {
      cache.set(key, []);
    }
  }
  return cache.get(key)!;
}

function write(key: string, value: string[]) {
  cache.set(key, value);
  localStorage.setItem(key, JSON.stringify(value));
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key) cache.delete(e.key);
    l();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

export function useStoredList(key: string, max = 50) {
  const list = useSyncExternalStore(subscribe, () => read(key), () => EMPTY);
  const has = useCallback((id: string) => list.includes(id), [list]);
  const toggle = useCallback(
    (id: string): "added" | "removed" | "full" => {
      const cur = read(key);
      if (cur.includes(id)) {
        write(key, cur.filter((x) => x !== id));
        return "removed";
      }
      if (cur.length >= max) return "full";
      write(key, [...cur, id]);
      return "added";
    },
    [key, max],
  );
  const push = useCallback((id: string) => write(key, [id, ...read(key).filter((x) => x !== id)].slice(0, max)), [key, max]);
  const remove = useCallback((id: string) => write(key, read(key).filter((x) => x !== id)), [key]);
  const clear = useCallback(() => write(key, []), [key]);
  return { list, has, toggle, push, remove, clear };
}

export const STORE_KEYS = { favourites: "gcc_favourites", compare: "gcc_compare", recent: "gcc_recent" } as const;
export { COMPARE_MAX } from "./labels";

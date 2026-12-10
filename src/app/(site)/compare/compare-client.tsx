"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { COMPARE_MAX, STORE_KEYS, useStoredList } from "@/lib/client-store";

/** Keeps the URL (shareable) and the visitor's saved compare list in step. */
export function CompareSync({ ids }: { ids: string[] }) {
  const { list } = useStoredList(STORE_KEYS.compare, COMPARE_MAX);
  const router = useRouter();
  const urlKey = ids.join(",");
  const listKey = list.join(",");
  useEffect(() => {
    if (urlKey !== listKey && (listKey || urlKey)) router.replace(listKey ? `/compare?ids=${listKey}` : "/compare", { scroll: false });
  }, [urlKey, listKey, router]);
  return null;
}

export function RemoveFromCompare({ id }: { id: string }) {
  const { remove } = useStoredList(STORE_KEYS.compare, COMPARE_MAX);
  return <button type="button" onClick={() => remove(id)} className="text-mist hover:text-white">Remove</button>;
}

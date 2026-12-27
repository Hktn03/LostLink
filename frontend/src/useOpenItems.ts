import { useEffect, useState } from "react";
import { api } from "./api";
import type { Item } from "./types";

// Home and Browse both use the open listings, ordered by date by the API.
export function useOpenItems() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadItems() {
    setLoading(true);
    setError("");
    try {
      setItems(await api<Item[]>("/items"));
    } catch {
      setError("Unable to load items. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadItems();
  }, []);

  return { items, loading, error, loadItems };
}

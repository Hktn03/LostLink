import { useEffect, useState } from "react";
import { Link } from "react-router";
import { api, errorMessage } from "../api";
import MyTabs from "../components/MyTabs";
import StateBadge from "../components/StateBadge";
import { useNotifications } from "../context/NotificationsContext";
import type { MyItem } from "../types";

export default function MyItems() {
  const [items, setItems] = useState<MyItem[] | null>(null);
  const [error, setError] = useState("");
  const { counts } = useNotifications();

  // Load again when something new is waiting.
  useEffect(() => {
    api<MyItem[]>("/my/items")
      .then(setItems)
      .catch((error) => setError(errorMessage(error)));
  }, [counts.items]);

  return (
    <div className="bg-slate-50">
      <div className="container-page py-8 md:py-12">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">My Items</h1>
        <MyTabs />
        {error && <p role="alert" className="text-red-700">{error}</p>}
        {!items && !error && <p role="status">Loading...</p>}
        {items?.length === 0 && (
          <p className="text-slate-600">
            You haven't posted anything yet.{" "}
            <Link to="/report" className="font-semibold text-brand hover:underline">Report an item</Link>
          </p>
        )}
        <ul className="space-y-3">
          {items?.map((item) => (
            <li key={item.id}>
              <Link
                to={`/items/${item.id}`}
                className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 hover:border-brand"
              >
                <img src={item.image} width="64" height="56" alt="" />
                <div className="min-w-0 flex-1">
                  <h2 className="text-lg tracking-normal break-words sm:text-lg">{item.title}</h2>
                  <p className="break-words text-sm text-slate-600">
                    {item.status} · {item.location} · {item.date}
                  </p>
                </div>
                {item.pendingClaims > 0 && (
                  <span className="text-sm font-semibold text-brand">{item.pendingClaims} to review</span>
                )}
                <StateBadge value={item.state} />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

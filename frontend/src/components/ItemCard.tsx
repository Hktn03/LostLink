import { Link } from "react-router";
import type { Item } from "../types";

type Props = {
  item: Item;
};

export default function ItemCard({ item }: Props) {
  const badgeColor = item.status === "Lost"
    ? "bg-red-100 text-red-700"
    : "bg-emerald-100 text-emerald-800";
  const dateLabel = new Date(item.date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="relative flex h-39 items-center justify-center bg-[#f0f5fb]">
        <span className={`absolute top-4 left-4 rounded-full px-3 py-1 text-sm font-semibold ${badgeColor}`}>
          {item.status}
        </span>
        <img src={item.image} width="144" height="128" alt="" />
      </div>
      <div className="p-5">
        <h3 className="break-words text-xl font-semibold tracking-tight">
          <Link to={`/items/${item.id}`} className="hover:text-brand">{item.title}</Link>
        </h3>
        <p className="mt-1 text-sm text-slate-600">{item.category}</p>
        <div
          className="mt-4 flex flex-wrap justify-between gap-2 border-t border-slate-100
            pt-4 text-sm text-slate-600"
        >
          <span className="flex min-w-0 items-center gap-1.5">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="icon size-4 shrink-0">
              <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
              <circle cx="12" cy="10" r="2.6" />
            </svg>
            <span className="break-all">{item.location}</span>
          </span>
          <time dateTime={item.date} className="flex min-w-0 items-center gap-1.5">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="icon size-4 shrink-0">
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M7 3v4m10-4v4M3 10h18" />
            </svg>
            {dateLabel}
          </time>
        </div>
      </div>
    </article>
  );
}

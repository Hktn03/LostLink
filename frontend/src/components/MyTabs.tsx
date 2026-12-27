import { NavLink } from "react-router";
import { useNotifications } from "../context/NotificationsContext";
import CountBadge from "./CountBadge";

function tabClass({ isActive }: { isActive: boolean }) {
  return `border-b-2 py-2 font-semibold ${isActive ? "border-brand text-brand" : "border-transparent text-slate-600"}`;
}

export default function MyTabs() {
  const { counts } = useNotifications();

  return (
    <nav aria-label="My activity" className="mt-4 mb-6 flex gap-6 border-b border-slate-200">
      <NavLink to="/my-items" className={tabClass}>
        My Items
        <CountBadge count={counts.items} />
      </NavLink>
      <NavLink to="/my-claims" className={tabClass}>
        My Claims
        <CountBadge count={counts.claims} />
      </NavLink>
    </nav>
  );
}

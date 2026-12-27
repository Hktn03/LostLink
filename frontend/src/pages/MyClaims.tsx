import { useEffect, useState } from "react";
import { Link } from "react-router";
import { api, errorMessage } from "../api";
import MyTabs from "../components/MyTabs";
import StateBadge from "../components/StateBadge";
import { useNotifications } from "../context/NotificationsContext";
import type { MyClaim } from "../types";

export default function MyClaims() {
  const [claims, setClaims] = useState<MyClaim[] | null>(null);
  const [error, setError] = useState("");
  const { counts } = useNotifications();

  // Load again when something new is waiting.
  useEffect(() => {
    api<MyClaim[]>("/my/claims")
      .then(setClaims)
      .catch((error) => setError(errorMessage(error)));
  }, [counts.claims]);

  return (
    <div className="bg-slate-50">
      <div className="container-page py-8 md:py-12">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">My Claims</h1>
        <MyTabs />
        {error && <p role="alert" className="text-red-700">{error}</p>}
        {!claims && !error && <p role="status">Loading...</p>}
        {claims?.length === 0 && (
          <p className="text-slate-600">
            You haven't sent any claims yet.{" "}
            <Link to="/items" className="font-semibold text-brand hover:underline">Browse items</Link>
          </p>
        )}
        <ul className="space-y-3">
          {claims?.map((claim) => (
            <li key={claim.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4">
              <img src={claim.image} width="64" height="56" alt="" />
              <div className="min-w-0 flex-1">
                <h2 className="text-lg tracking-normal break-words sm:text-lg">
                  <Link to={`/items/${claim.itemId}`} className="hover:text-brand">{claim.title}</Link>
                </h2>
                <p className="text-sm break-words text-slate-600">Your answer: {claim.answer}</p>
                {claim.contactEmail && (
                  <p className="mt-1 break-all text-sm">
                    Contact {claim.contactName}:{" "}
                    <a className="text-brand hover:underline" href={`mailto:${claim.contactEmail}`}>
                      {claim.contactEmail}
                    </a>
                  </p>
                )}
                {claim.status === "accepted" && claim.state === "claimed" && (
                  <Link to={`/items/${claim.itemId}`} className="mt-2 block text-sm font-semibold text-brand hover:underline">
                    View return confirmation
                  </Link>
                )}
              </div>
              <StateBadge value={claim.state === "returned" && claim.status === "accepted" ? "returned" : claim.status} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

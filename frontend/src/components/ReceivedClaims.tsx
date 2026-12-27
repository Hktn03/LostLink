import { useState } from "react";
import { api, errorMessage } from "../api";
import type { ItemDetail, ReceivedClaim } from "../types";
import { usePolling } from "../usePolling";
import StateBadge, { claimBadge } from "./StateBadge";

type Props = {
  item: ItemDetail;
  onChange: () => void;
};

// Shown only to the person who posted the item.
export default function ReceivedClaims({ item, onChange }: Props) {
  const [claims, setClaims] = useState<ReceivedClaim[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadClaims() {
    try {
      setClaims(await api<ReceivedClaim[]>(`/items/${item.id}/claims`));
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  usePolling(loadClaims, [item.id, item.state]);

  async function review(claim: ReceivedClaim, status: "accepted" | "rejected") {
    const question = status === "accepted"
      ? `Accept claim #${claim.id}? You will share contact details. Other claims stay on hold until the return is complete.`
      : `Reject claim #${claim.id}?`;
    if (!window.confirm(question)) return;

    setError("");
    try {
      await api(`/claims/${claim.id}`, "PATCH", { status });
      await loadClaims();
      onChange();
    } catch (error) {
      setError(errorMessage(error));
    }
  }

  return (
    <section>
      <h2 className="text-xl">Received Claims</h2>
      {item.question && <p className="mt-1 text-sm text-slate-600">Your question: {item.question}</p>}
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
      {!loading && !error && claims.length === 0 && <p className="mt-3 text-slate-600">No claims yet.</p>}

      <ul className="mt-4 space-y-3">
        {claims.map((claim) => (
          <li key={claim.id} className="rounded-lg border border-slate-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold break-all">{claim.name ?? `Claim #${claim.id}`}</span>
              <StateBadge value={claim.status === "accepted" ? "accepted" : claimBadge(claim.status, item.state)} />
            </div>
            <p className="mt-2 break-words whitespace-pre-line text-slate-600">{claim.answer}</p>
            {claim.email && (
              <p className="mt-2 break-all text-sm">
                Contact:{" "}
                <a className="text-brand hover:underline" href={`mailto:${claim.email}`}>{claim.email}</a>
              </p>
            )}
            {claim.status === "pending" && item.state === "open" && (
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  className="button button-primary cursor-pointer"
                  onClick={() => review(claim, "accepted")}
                >
                  Accept
                </button>
                <button
                  type="button"
                  className="button cursor-pointer border border-red-300 text-red-700 hover:bg-red-50"
                  onClick={() => review(claim, "rejected")}
                >
                  Reject
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

import type { ClaimStatus, ItemState } from "../types";

const badges = {
  open: { label: "Open", color: "bg-blue-100 text-blue-800" },
  claimed: { label: "Waiting for return", color: "bg-amber-100 text-amber-800" },
  returned: { label: "Returned", color: "bg-emerald-100 text-emerald-800" },
  pending: { label: "Pending", color: "bg-amber-100 text-amber-800" },
  onHold: { label: "On hold", color: "bg-slate-200 text-slate-700" },
  accepted: { label: "Accepted", color: "bg-emerald-100 text-emerald-800" },
  rejected: { label: "Rejected", color: "bg-red-100 text-red-700" },
};

// Shows what a claim means for its item, for both the poster and the claimant.
export function claimBadge(status: ClaimStatus, state: ItemState) {
  if (status === "accepted") return state;
  if (status === "pending" && state === "claimed") return "onHold";
  return status;
}

export default function StateBadge({ value }: { value: keyof typeof badges }) {
  const { label, color } = badges[value];
  return <span className={`rounded-full px-3 py-1 text-sm font-semibold ${color}`}>{label}</span>;
}

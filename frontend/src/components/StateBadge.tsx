import type { ClaimStatus, ItemState } from "../types";

const badges = {
  open: { label: "Open", color: "bg-blue-100 text-blue-800" },
  claimed: { label: "Waiting for return", color: "bg-amber-100 text-amber-800" },
  returned: { label: "Returned", color: "bg-emerald-100 text-emerald-800" },
  pending: { label: "Pending", color: "bg-amber-100 text-amber-800" },
  accepted: { label: "Accepted", color: "bg-emerald-100 text-emerald-800" },
  rejected: { label: "Rejected", color: "bg-red-100 text-red-700" },
};

export default function StateBadge({ value }: { value: ItemState | ClaimStatus }) {
  const { label, color } = badges[value];
  return <span className={`rounded-full px-3 py-1 text-sm font-semibold ${color}`}>{label}</span>;
}

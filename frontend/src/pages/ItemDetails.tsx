import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useAuth } from "../context/AuthContext";
import { useNotifications } from "../context/NotificationsContext";
import { api, errorMessage } from "../api";
import ClaimForm from "../components/ClaimForm";
import ReceivedClaims from "../components/ReceivedClaims";
import StateBadge, { claimBadge } from "../components/StateBadge";
import type { ItemDetail } from "../types";
import { usePolling } from "../usePolling";

export default function ItemDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const { refresh } = useNotifications();
  const navigate = useNavigate();
  const [item, setItem] = useState<ItemDetail | null>(null);
  const [error, setError] = useState("");

  // Runs after every action on this page, so the menu count is updated too.
  async function loadItem() {
    refresh();
    try {
      setItem(await api<ItemDetail>(`/items/${id}`));
      setError("");
    } catch (error) {
      setError(errorMessage(error));
    }
  }

  useEffect(() => {
    setItem(null);
    loadItem();
  }, [id]);

  // Keep an error from the last action visible while checking for changes.
  usePolling(() => {
    api<ItemDetail>(`/items/${id}`).then(setItem).catch(() => {});
  }, [id]);

  async function confirmReturn() {
    if (!window.confirm("Confirm that the item is back with its owner?")) return;
    try {
      await api(`/items/${id}/return`, "POST");
      await loadItem();
    } catch (error) {
      setError(errorMessage(error));
    }
  }

  async function cancelClaim() {
    if (!window.confirm("Cancel this claim? The listing will open again and this person cannot claim it a second time.")) return;
    try {
      await api(`/items/${id}/cancel`, "POST");
      await loadItem();
    } catch (error) {
      setError(errorMessage(error));
    }
  }

  async function deleteItem() {
    if (!window.confirm("Delete this listing? This can't be undone.")) return;
    try {
      await api(`/items/${id}`, "DELETE");
      navigate("/my-items");
    } catch (error) {
      setError(errorMessage(error));
    }
  }

  if (!item) {
    return (
      <div className="container-page py-24 text-center">
        <p role={error ? "alert" : "status"}>{error || "Loading..."}</p>
        <Link to="/items" className="mt-5 inline-block font-semibold text-brand hover:underline">
          Back to Browse Items
        </Link>
      </div>
    );
  }

  const canConfirm = item.state === "claimed" && (item.isOwner || item.myClaim?.status === "accepted");

  return (
    <div className="bg-slate-50">
      <div className="container-page py-8 md:py-12">
        <Link to="/items" className="text-sm font-semibold text-brand hover:underline">
          Back to Browse Items
        </Link>
        {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}

        <div className="mt-4 grid items-start gap-6 lg:grid-cols-2">
          <article className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="flex h-56 items-center justify-center bg-[#f0f5fb]">
              <img src={item.image} width="190" height="168" alt="" />
            </div>
            <div className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h1 className="min-w-0 text-2xl font-bold tracking-tight break-words sm:text-3xl">{item.title}</h1>
                <StateBadge value={item.state} />
              </div>
              <dl className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] break-words gap-x-5 gap-y-2 text-slate-600">
                <dt className="font-semibold">Type</dt>
                <dd>{item.status}</dd>
                <dt className="font-semibold">Category</dt>
                <dd>{item.category}</dd>
                <dt className="font-semibold">Location</dt>
                <dd>{item.location}</dd>
                <dt className="font-semibold">Date</dt>
                <dd>{item.date}</dd>
              </dl>
              {item.description && (
                <p className="mt-4 break-words whitespace-pre-line">{item.description}</p>
              )}
              {item.isOwner && item.state !== "claimed" && (
                <div className="mt-5 flex gap-2 border-t border-slate-100 pt-5">
                  {item.state === "open" && (
                    <Link
                      to={`/items/${item.id}/edit`}
                      className="button border border-brand text-brand hover:bg-blue-50"
                    >
                      Edit
                    </Link>
                  )}
                  <button
                    type="button"
                    className="button cursor-pointer border border-red-300 text-red-700 hover:bg-red-50"
                    onClick={deleteItem}
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          </article>

          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 break-words sm:p-6">
            {item.isOwner ? (
              <ReceivedClaims item={item} onChange={loadItem} />
            ) : item.myClaim ? (
              <>
                <h2 className="mb-3 text-xl">Your Claim</h2>
                <StateBadge value={claimBadge(item.myClaim.status, item.state)} />
                <Link to="/my-claims" className="mt-4 block font-semibold text-brand hover:underline">
                  View in My Claims
                </Link>
              </>
            ) : item.state === "open" && !user ? (
              <Link
                to="/login"
                state={{ from: `/items/${item.id}` }}
                className="button button-primary"
              >
                {item.status === "Found" ? "Log in to claim this item" : "Log in to contact the owner"}
              </Link>
            ) : item.state === "open" ? (
              <ClaimForm item={item} onSent={loadItem} />
            ) : (
              <p className="text-slate-600">This item is no longer available.</p>
            )}

            {canConfirm && (
              <div className="mt-5 border-t border-slate-200 pt-4">
                {item.returnConfirmed ? (
                  <p role="status">You confirmed the return. Waiting for the other person.</p>
                ) : (
                  <>
                    <p className="text-slate-600">
                      {item.otherConfirmed
                        ? "The other person has confirmed the return. Confirm it too."
                        : "Both people must confirm after the handover."}
                    </p>
                    <button type="button" className="button button-primary mt-3 cursor-pointer" onClick={confirmReturn}>
                      Confirm Return
                    </button>
                  </>
                )}
                {item.isOwner && !item.otherConfirmed && (
                  <div className="mt-5">
                    <p className="text-sm text-slate-600">Wrong person, or the handover didn't happen?</p>
                    <button
                      type="button"
                      className="button mt-2 cursor-pointer border border-red-300 text-red-700 hover:bg-red-50"
                      onClick={cancelClaim}
                    >
                      Cancel Claim
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

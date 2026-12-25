import type { Item } from "./data/sampleItems";

export type ItemState = "open" | "claimed" | "returned";
export type ClaimStatus = "pending" | "accepted" | "rejected";

export type ItemDetail = Item & {
  state: ItemState;
  description: string;
  question: string;
  isOwner: boolean;
  myClaim: { id: number; status: ClaimStatus } | null;
};

export type MyItem = Item & {
  state: ItemState;
  pendingClaims: number;
};

// A claim as seen by the person who posted the item.
export type ReceivedClaim = {
  id: number;
  answer: string;
  status: ClaimStatus;
  name: string;
  email: string | null;
};

// A claim as seen by the person who sent it.
export type MyClaim = {
  id: number;
  answer: string;
  status: ClaimStatus;
  itemId: number;
  title: string;
  image: string;
  state: ItemState;
  contactName: string | null;
  contactEmail: string | null;
};

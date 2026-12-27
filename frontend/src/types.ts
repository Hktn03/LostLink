export type Item = {
  id: number;
  title: string;
  category: string;
  location: string;
  date: string;
  status: "Lost" | "Found";
  image: string;
};

export type ItemState = "open" | "claimed" | "returned";
export type ClaimStatus = "pending" | "accepted" | "rejected";

export type ItemDetail = Item & {
  state: ItemState;
  description: string;
  question: string;
  isOwner: boolean;
  returnConfirmed: boolean;
  otherConfirmed: boolean;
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
  name: string | null;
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

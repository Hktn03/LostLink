import { createContext, useContext, useState, type ReactNode } from "react";
import { useLocation } from "react-router";
import { api } from "../api";
import { usePolling } from "../usePolling";
import { useAuth } from "./AuthContext";

type Counts = {
  items: number;
  claims: number;
};

type NotificationsContextValue = {
  counts: Counts;
  refresh: () => Promise<void>;
};

const NotificationsContext = createContext<NotificationsContextValue | undefined>(undefined);

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [counts, setCounts] = useState<Counts>({ items: 0, claims: 0 });
  const userId = user?.id;

  async function refresh() {
    if (!userId) return;
    try {
      setCounts(await api<Counts>("/my/notifications"));
    } catch {
      // Keep the last counts. The next check tries again.
    }
  }

  usePolling(refresh, [userId, pathname]);

  return (
    <NotificationsContext.Provider value={{ counts, refresh }}>
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationsContext);
  if (!context) throw new Error("useNotifications must be used inside a NotificationsProvider.");
  return context;
}

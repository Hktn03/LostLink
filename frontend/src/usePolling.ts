import { useEffect, type DependencyList } from "react";

const INTERVAL_MS = 5_000;

// Runs load now, when a dependency changes and every five seconds.
// This shows changes made by the other person without a page refresh.
export function usePolling(load: () => void, dependencies: DependencyList) {
  useEffect(() => {
    load();
    const timer = setInterval(load, INTERVAL_MS);
    return () => clearInterval(timer);
  }, dependencies);
}

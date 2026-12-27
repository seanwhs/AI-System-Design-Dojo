import { useSyncExternalStore } from "react";
const query = "(max-width: 767px)";
const subscribe = (f: () => void) => { const m = window.matchMedia(query); m.addEventListener("change", f); return () => m.removeEventListener("change", f); };
export const useIsMobile = () => useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);

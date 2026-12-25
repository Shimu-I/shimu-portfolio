import { useSyncExternalStore } from "react";

// Whether the split view is on, remembered in this browser.
const KEY = "cms-live";
const subscribe = (changed: () => void) => {
  window.addEventListener(KEY, changed);
  return () => window.removeEventListener(KEY, changed);
};
const isLive = () => localStorage.getItem(KEY) === "on";
export const setLive = (on: boolean) => {
  localStorage.setItem(KEY, on ? "on" : "off");
  window.dispatchEvent(new Event(KEY));
};
export const useLive = () =>
  useSyncExternalStore(subscribe, isLive, () => false);

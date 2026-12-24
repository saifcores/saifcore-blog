"use client";

import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};
const getShortcutLabel = () =>
  /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl K";
const getServerShortcutLabel = () => "⌘K";

export function useShortcutLabel() {
  return useSyncExternalStore(
    noopSubscribe,
    getShortcutLabel,
    getServerShortcutLabel,
  );
}

export function ShortcutLabel() {
  return <>{useShortcutLabel()}</>;
}

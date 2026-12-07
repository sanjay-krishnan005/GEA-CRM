"use client";

import { useSyncExternalStore } from "react";
import { formatDistanceToNow, parseISO } from "date-fns";
import { formatDateTime } from "@/lib/utils/format";

const emptySubscribe = () => () => {};

export function RelativeTime({ timestamp }: { timestamp?: string }) {
  const label = useSyncExternalStore(
    emptySubscribe,
    () => {
      if (!timestamp) return "—";
      try {
        return formatDistanceToNow(parseISO(timestamp), { addSuffix: true });
      } catch {
        return timestamp;
      }
    },
    () => formatDateTime(timestamp)
  );

  return <>{label}</>;
}

import { format, formatDistanceToNow, parseISO } from "date-fns";

export function formatDateShort(isoDate?: string): string {
  if (!isoDate) return "—";
  try {
    return format(parseISO(isoDate), "MMM d, yyyy");
  } catch {
    return isoDate;
  }
}

export function formatDateTime(isoDate?: string): string {
  if (!isoDate) return "—";
  try {
    return format(parseISO(isoDate), "MMM d, yyyy · HH:mm");
  } catch {
    return isoDate;
  }
}

export function formatRelativeTime(isoDate?: string): string {
  if (!isoDate) return "—";
  try {
    return formatDistanceToNow(parseISO(isoDate), { addSuffix: true });
  } catch {
    return isoDate;
  }
}

export function formatCurrencyUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatApplicationId(sequenceNumber: number, year = 2026): string {
  return `GEA-${year}-${String(sequenceNumber).padStart(6, "0")}`;
}

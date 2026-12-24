import { format, formatDistanceToNow, isToday, isValid, parseISO } from "date-fns";

export function formatChatTime(value?: string): string {
  if (!value) return "Just now";
  if (!value.includes("T") && !value.includes("-")) return value;
  try {
    const parsed = parseISO(value);
    if (!isValid(parsed)) return value;
    return isToday(parsed) ? format(parsed, "h:mm a") : format(parsed, "MMM d, h:mm a");
  } catch {
    return value;
  }
}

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

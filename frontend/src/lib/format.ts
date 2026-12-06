const moneyFormat = new Intl.NumberFormat("en-LK", {
  style: "currency",
  currency: "LKR",
  maximumFractionDigits: 0,
});

// Accepts numbers or numeric strings (Postgres DECIMAL arrives as a string)
export function money(value: number | string): string {
  return moneyFormat.format(Number(value));
}

export function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function daysUntil(value: string): number {
  const ms = new Date(value).getTime() - Date.now();
  return Math.ceil(ms / 86_400_000);
}

export function dueLabel(days: number): string {
  if (days < 0) return "Past";
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  return `In ${days} days`;
}
const compactFormat = new Intl.NumberFormat("en-LK", {
  notation: "compact",
  maximumFractionDigits: 1,
});

// "LKR 1.2M": short form for tiles and cards
export function moneyShort(value: number | string): string {
  return `LKR ${compactFormat.format(Number(value))}`;
}

// Days from today to a YYYY-MM-DD date (calendar days, local time)
export function daysUntilDate(ymd: string): number {
  const [y, m, d] = ymd.split("-").map(Number);
  const target = new Date(y, m - 1, d).getTime();
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return Math.round((target - today) / 86_400_000);
}

export function taskDueLabel(ymd: string): { text: string; tone: "late" | "soon" | "later" } {
  const days = daysUntilDate(ymd);
  if (days < 0) return { text: `${-days} ${days === -1 ? "day" : "days"} overdue`, tone: "late" };
  if (days === 0) return { text: "Due today", tone: "soon" };
  if (days === 1) return { text: "Due tomorrow", tone: "soon" };
  if (days <= 7) return { text: `Due in ${days} days`, tone: "soon" };
  const [y, m, d] = ymd.split("-").map(Number);
  const local = new Date(y, m - 1, d).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  return { text: `Due ${local}`, tone: "later" };
}

export function formatDateTime(value: string): string {
  return new Date(value).toLocaleString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

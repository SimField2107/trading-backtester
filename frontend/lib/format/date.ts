const dateFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
});

const shortDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
});

const yearMonthFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
});

export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return dateFormatter.format(d);
}

export function formatShortDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return shortDateFormatter.format(d);
}

export function formatYearMonth(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return yearMonthFormatter.format(d);
}

export function toISODate(date: Date): string {
  return date.toISOString().split("T")[0];
}

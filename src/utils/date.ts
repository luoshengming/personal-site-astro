const dateFormatter = new Intl.DateTimeFormat("zh-CN", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function formatDate(date: Date): string {
  return dateFormatter.format(date).replaceAll("/", ".");
}

export function toISOString(date: Date): string {
  return date.toISOString();
}

export function getYear(date: Date): string {
  return String(date.getFullYear());
}

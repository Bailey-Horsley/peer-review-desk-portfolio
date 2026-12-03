const shortDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDate(value: Date | string): string {
  return shortDate.format(typeof value === "string" ? new Date(value + "T00:00:00Z") : value);
}

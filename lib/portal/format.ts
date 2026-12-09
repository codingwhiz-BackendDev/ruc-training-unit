import { CLASS_START_TIME } from "./constants";

const SESSION_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function isIsoDate(value: string) {
  return (
    SESSION_DATE_PATTERN.test(value) &&
    !Number.isNaN(Date.parse(`${value}T00:00:00Z`))
  );
}

export function recentSundays(
  count: number,
  from: Date = new Date(),
): string[] {
  const cursor = new Date(
    Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate()),
  );
  cursor.setUTCDate(cursor.getUTCDate() - cursor.getUTCDay());

  return Array.from({ length: count }, (_, index) => {
    const sunday = new Date(cursor);
    sunday.setUTCDate(cursor.getUTCDate() - index * 7);
    return sunday.toISOString().slice(0, 10);
  });
}

export function formatSessionDate(isoDate: string) {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${isoDate}T00:00:00Z`));
}

export function formatStartTime(_time: string) {
  const [hours, minutes] = CLASS_START_TIME.split(":").map(Number);
  const period = hours >= 12 ? "PM" : "AM";
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${period}`;
}

export function formatRecordedDate(isoTimestamp: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(isoTimestamp));
}

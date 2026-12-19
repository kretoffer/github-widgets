import type { Streak } from "../widgets/shared";
const day = 86400000;
function label(ms: number, year: boolean) {
  return new Date(ms).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: year ? "numeric" : undefined,
    timeZone: "UTC",
  });
}
function range(end: number, count: number) {
  if (!count) return "-";
  const start = end - (count - 1) * day;
  const year =
    new Date(start).getUTCFullYear() !== new Date(end).getUTCFullYear();
  return label(start, year) + " - " + label(end, year);
}
export function compute(
  calendar: Record<string, number>,
  today = new Date().toISOString().slice(0, 10),
): Streak {
  const days = Object.keys(calendar)
    .filter((d) => d <= today && calendar[d] > 0)
    .sort();
  let total = 0,
    run = 0,
    longest = 0,
    last = 0,
    end = 0;
  for (const date of days) {
    const time = Date.parse(date);
    run = time - last === day ? run + 1 : 1;
    if (run > longest) {
      longest = run;
      end = time;
    }
    last = time;
    total += calendar[date];
  }
  const current = Date.parse(today) - last <= day ? run : 0;
  return {
    total_contributions: total,
    total_range: days.length
      ? label(Date.parse(days[0]), true) + " - Present"
      : "-",
    current_streak: current,
    current_streak_range: range(last, current),
    longest_streak: longest,
    longest_streak_range: range(end, longest),
    current_progress: longest ? Number((current / longest).toFixed(4)) : 0,
  };
}

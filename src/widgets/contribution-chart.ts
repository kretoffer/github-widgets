import { escapeXml } from "./shared";
import type { Inputs } from "./registry";

export function contributionChart(
  days: Record<string, number>,
  options: Inputs,
  now = new Date(),
) {
  const day = 86_400_000;
  const end = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  );
  const count = options.period === "month" ? 30 : 365;
  const values = Array.from({ length: count }, (_, i) => {
    const date = new Date(end - (count - 1 - i) * day)
      .toISOString()
      .slice(0, 10);
    return { date, value: Math.max(0, days[date] ?? 0) };
  });
  const max = Math.max(1, ...values.map(({ value }) => value));
  const scale = Math.max(1, Math.ceil(max / 4));
  const top = 30,
    bottom = 188,
    left = 45,
    right = 862;
  const x = (i: number) => left + (i * (right - left)) / (count - 1);
  const y = (value: number) => bottom - (value / (scale * 4)) * (bottom - top);
  const points = values.map(
    ({ value }, i) => `${x(i).toFixed(2)},${y(value).toFixed(2)}`,
  );
  const line = points.map((point, i) => `${i ? "L" : "M"}${point}`).join(" ");
  const grid = Array.from({ length: 5 }, (_, i) => {
    const value = i * scale,
      position = y(value);
    return `<line x1="${left}" y1="${position}" x2="${right}" y2="${position}" class="grid"/><text x="${left - 10}" y="${position + 4}" text-anchor="end">${value}</text>`;
  }).join("");
  const ticks = Array.from({ length: 5 }, (_, i) => {
    const index = Math.round((i * (count - 1)) / 4);
    const label = new Date(
      values[index].date + "T00:00:00Z",
    ).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });
    return `<text x="${x(index)}" y="210" text-anchor="${i === 0 ? "start" : i === 4 ? "end" : "middle"}">${escapeXml(label)}</text>`;
  }).join("");
  const total = values.reduce((sum, item) => sum + item.value, 0);
  const duration = Number(options["animation-duration"]);
  const animation =
    duration > 0 ? `animation:chart-draw ${duration}s ease both;` : "";
  const svg = `<style>
.chart-meta{display:flex;justify-content:space-between;align-items:baseline;color:var(--widget-secondary,#a1a1a1);font-size:13px;padding:12px 12px 0}
.chart-meta strong{color:var(--widget-text,#e6edf3);font-size:15px}
.contribution-line { width:100%;display:block;overflow:visible }
.contribution-line text{fill:var(--widget-secondary,#a1a1a1);font:11px -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}
.contribution-line .grid{stroke:var(--widget-border,#30363d);stroke-width:1}
.contribution-line .line{fill:none;stroke:var(--widget-primary,#4493f8);stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:0;${animation}}
.contribution-line .area{fill:var(--widget-primary,#4493f8);opacity:.13}
@keyframes chart-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
</style>
<div class="chart-meta"><span>Last ${options.period === "month" ? "30 days" : "year"}</span><span>Total: <strong>${total.toLocaleString("en-US")}</strong></span></div>
<svg class="contribution-line" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 220" role="img" aria-label="Daily contributions, ${total} total">
${grid}<path class="area" d="${line} L${right},${bottom} L${left},${bottom} Z"/><path class="line" pathLength="1" d="${line}"/>${ticks}
</svg>`;
  return [
    Math.ceil(
      50 +
        ((+options.width - 44) * 220) / 900 +
        (options["header-text"] ? 50 : 0),
    ),
    svg,
  ] as const;
}

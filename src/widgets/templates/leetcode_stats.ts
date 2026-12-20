import type { Inputs } from "../registry";
import { escapeXml, type LeetData } from "../shared";

export default function leetcodeStats(data: LeetData, options: Inputs) {
  const width = +options.width;
  const header = options["header-text"];
  const subtitle = options.subtitle;
  const cardY = 12 + (header ? 42 : 0) + (subtitle ? 24 : 0);
  const cardHeight = 164;
  const height = cardY + cardHeight + 35;
  const cardX = 12;
  const cardWidth = width - 44;
  const compact = width < 400;
  const radius = compact ? 38 : 52;
  const centerX = cardX + (compact ? 60 : 85);
  const centerY = cardY + cardHeight / 2;
  const levelsX = cardX + (compact ? 117 : 170);
  const levelsWidth = Math.min(180, cardX + cardWidth - 12 - levelsX);
  const solved = Object.fromEntries(
    data.solved.map((x) => [x.difficulty, x.count]),
  );
  const totals = Object.fromEntries(
    data.totals.map((x) => [x.difficulty, x.count]),
  );
  const format = (n: number) => n.toLocaleString("en-US");
  const entries = [
    { name: "Easy", color: "#00b8a3" },
    { name: "Medium", color: "#ffc01e" },
    { name: "Hard", color: "#ff375f" },
  ];
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const rings = entries
    .map(({ name, color }) => {
      const fraction = totals.All
        ? Math.max(0, Math.min(1 - offset, (solved[name] || 0) / totals.All))
        : 0;
      const length = fraction * circumference;
      const circle = `<circle cx="${centerX}" cy="${centerY}" r="${radius}" fill="none" stroke="${color}" stroke-width="9" stroke-dasharray="${length} ${circumference}" stroke-dashoffset="${-offset * circumference}" transform="rotate(-90 ${centerX} ${centerY})"/>`;
      offset += fraction;
      return circle;
    })
    .join("");
  const levels = entries
    .map(({ name, color }, i) => {
      const y = cardY + 20 + i * 42;
      return `<rect x="${levelsX}" y="${y}" width="${levelsWidth}" height="36" rx="7" fill="var(--bg)"/><text x="${levelsX + 10}" y="${y + 23}" fill="${color}" font-size="${compact ? 11 : 13}">${name}</text><text x="${levelsX + levelsWidth - 10}" y="${y + 23}" text-anchor="end" fill="var(--text)" font-size="${compact ? 10 : 13}"><tspan font-weight="700">${format(solved[name] || 0)}</tspan><tspan fill="var(--secondary)" font-size="10"> / ${format(totals[name] || 0)}</tspan></text>`;
    })
    .join("");
  const light =
    "--bg:#fff;--surface:#f6f8fa;--text:#1f2328;--secondary:#57606a;--border:#d0d7de;--header:#1f2328;--outer-border:#d0d7de";
  const dark =
    "--bg:#0d1117;--surface:#161b22;--text:#e6edf3;--secondary:#a1a1a1;--border:#30363d;--header:#f0f0f0;--outer-border:transparent";
  const style = options.theme === "default" ? dark : light;
  const auto =
    options.theme === "auto"
      ? `@media (prefers-color-scheme: dark){svg{${dark}}}`
      : "";
  const duration = +options["animation-duration"];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
<style>svg{${style};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif}${auto}${duration > 0 ? `.content{animation:appear ${duration}s ease both}@keyframes appear{from{opacity:0}to{opacity:1}}` : ""}</style>
<rect class="widget" x="1" y="1" width="${width - 22}" height="${height - 2}" rx="20" fill="var(--bg)" stroke="var(--outer-border)" stroke-width="2"/>
${header ? `<text class="widget-header" x="${(width - 20) / 2}" y="32" text-anchor="middle" fill="var(--header)" font-size="28" font-weight="600">${escapeXml(header)}</text>` : ""}
${subtitle ? `<text class="widget-subtitle" x="${(width - 20) / 2}" y="${header ? 55 : 20}" text-anchor="middle" fill="var(--secondary)" font-size="12">${escapeXml(subtitle)}</text>` : ""}
<g class="content"><rect class="leet-card" x="${cardX}" y="${cardY}" width="${cardWidth}" height="${cardHeight}" rx="12" fill="var(--surface)" stroke="var(--border)"/>
<g class="leet-ring"><circle cx="${centerX}" cy="${centerY}" r="${radius}" fill="none" stroke="var(--border)" stroke-width="9"/>${rings}<text x="${centerX}" y="${centerY - 1}" text-anchor="middle" dominant-baseline="central" fill="var(--text)" font-size="26" font-weight="700">${format(solved.All || 0)}</text><text x="${centerX}" y="${centerY + 20}" text-anchor="middle" fill="var(--secondary)" font-size="11">/ ${format(totals.All || 0)} solved</text></g>
<g class="leet-levels">${levels}</g></g><text class="leet-rank" x="${(width - 20) / 2}" y="${cardY + cardHeight + 20}" text-anchor="middle" fill="var(--secondary)" font-size="11">Global ranking · ${format(data.ranking)}</text>
</svg>`;
}

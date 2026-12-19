import {
  colors,
  splitColumns,
  type Data,
  type Id,
  type Repo,
  type Tile,
  type Icons,
} from "./shared";
import type { Inputs } from "./registry";
import { contributionChart } from "./contribution-chart";
import { compute } from "../server/streak";
import { metrics } from "./metrics";
import { languages } from "./languages";
import base from "./templates/base";
import stats from "./templates/user_stats";
import streak from "./templates/streak";
import roadmap from "./templates/issues_roadmap";
import info from "./templates/repo_info";
import starred from "./templates/most_starred";
import stack from "./templates/tech_stack";

type Body = readonly [height: number, svg: string];
function lines(text: string | null, capacity: number) {
  if (!text) return 0;
  let length = 0,
    count = 1;
  for (const word of text.split(/\s+/)) {
    if (length && length + word.length + 1 > capacity) {
      count++;
      length = 0;
    }
    length += word.length + Number(length > 0);
  }
  return count;
}
function repository(data: Repo[], o: Inputs, multiple = false): Body {
  const repos = data.slice(0, multiple ? +o.count : 1).map((repo) => ({
    ...repo,
    language: o["show-language"] === "true" ? repo.language : null,
    license: o["show-license"] === "true" ? repo.license : null,
  }));
  const opts = {
    animation_duration: +o["animation-duration"],
    header_text: o["header-text"],
    description_lines: +o.lines,
    show_stars: o["show-stars"] === "true",
    show_forks: o["show-forks"] === "true",
  };
  const header = opts.header_text ? 40 : 0;
  const description = (repo: Repo) =>
    20 *
    Math.min(
      +o.lines,
      lines(repo.description, Math.floor((+o.width - 60) / 8)),
    );
  const cardHeight = (repo: Repo) => {
    const metrics =
      Number(opts.show_stars) +
      Number(opts.show_forks) +
      Number(!!repo.language) +
      Number(!!repo.license);
    const rows = metrics ? (+o.width < 400 && metrics > 2 ? 2 : 1) : 0;
    return (
      32 +
      24 +
      (description(repo) ? description(repo) + 10 : 0) +
      (rows ? 10 + rows * 24 : 0) +
      12
    );
  };
  if (!multiple)
    return [header + cardHeight(repos[0]) + 24, info({ ...opts, ...repos[0] })];
  return [
    header + 20 + repos.reduce((sum, repo) => sum + cardHeight(repo), 0),
    starred({ ...opts, repos }),
  ];
}
export function skills(icons: Icons, o: Inputs) {
  const elements: Tile[] = [];
  for (const part of o.skills.split("|")) {
    const token = part.trim();
    if (!token) continue;
    if (token.startsWith("--") && token.endsWith("--")) {
      const title = token.slice(2, -2).trim();
      if (title) elements.push({ type: "section", title });
      continue;
    }
    if (token.length < 5 && token.includes("-")) continue;
    const colon = token.indexOf(":");
    const slug = token.slice(colon + 1).trim();
    if (!slug) continue;
    const title =
      colon >= 0
        ? token.slice(0, colon).trim()
        : slug
            .replace(/[-_]/g, " ")
            .toLowerCase()
            .replace(/\b\w/g, (x) => x.toUpperCase());
    const find = (s: string) =>
      Object.hasOwn(icons, s)
        ? icons[s]
        : Object.hasOwn(icons, s.replaceAll("-", ""))
          ? icons[s.replaceAll("-", "")]
          : undefined;
    const icon = find(slug) ?? find(title.toLowerCase());
    elements.push({
      type: "skill",
      title,
      missing: !icon,
      path: icon?.path ?? "",
      icon_color:
        o["icon-color"] ||
        (icon && o["use-original-colors"] === "true"
          ? "#" + icon.hex
          : colors.text),
    });
  }
  return elements;
}
const renderers: { [K in Id]: (data: Data[K], o: Inputs) => Body } = {
  "contribution-graph": (days, o) => {
    if (o.layout === "line") return contributionChart(days, o);
    const count = o.period === "month" ? 35 : 371,
      width = +o.width - 50,
      cell = Math.min(
        14,
        (width - 3 * (Math.ceil(count / 7) - 1)) / Math.ceil(count / 7),
      );
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const day = 86400000,
      last = today.getTime() + (6 - today.getUTCDay()) * day;
    const cells = Array.from({ length: count }, (_, i) => {
      const date = new Date(last - (count - 1 - i) * day)
          .toISOString()
          .slice(0, 10),
        value = days[date] ?? 0;
      const opacity = value ? Math.min(1, 0.35 + value * 0.13) : 0;
      return `<rect x="${((i / 7) | 0) * (cell + 3)}" y="${(i % 7) * (cell + 3)}" width="${cell}" height="${cell}" rx="2" fill="${opacity ? "var(--widget-success, #3fb950)" : "var(--widget-border, #30363d)"}" opacity="${opacity || 0.55}"><title>${date}: ${value} contributions</title></rect>`;
    }).join("");
    const height = 7 * (cell + 3) + 32;
    return [
      Math.ceil(height + (o["header-text"] ? 50 : 0) + 20),
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><g transform="translate(8 8)">${cells}</g></svg>`,
    ];
  },
  "leetcode-streak": (data, o) => {
    const [height, svg] = renderers["contribution-streak"](
      compute(data.calendar),
      o,
    );
    return [height, svg.replace("Total Contributions", "Total Submissions")];
  },
  "leetcode-graph": (data, o) => {
    const [height, body] = renderers["contribution-graph"](data.calendar, o);
    return [
      height,
      body
        .replaceAll("contributions", "submissions")
        .replaceAll("var(--widget-success, #3fb950)", "#ffa116"),
    ];
  },
  "leetcode-stats": (data, o) => {
    const solved = Object.fromEntries(
      data.solved.map((x) => [x.difficulty, x.count]),
    );
    const totals = Object.fromEntries(
      data.totals.map((x) => [x.difficulty, x.count]),
    );
    const total = totals.All || 0;
    const entries = [
      { name: "Easy", color: "#00b8a3" },
      { name: "Medium", color: "#ffc01e" },
      { name: "Hard", color: "#ff375f" },
    ];
    const circumference = 2 * Math.PI * 52;
    let offset = 0;
    const rings = entries
      .map(({ name, color }) => {
        const portion = total
          ? Math.max(0, Math.min(1, (solved[name] || 0) / total))
          : 0;
        const length = portion * circumference;
        const circle = `<circle cx="70" cy="70" r="52" fill="none" stroke="${color}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${length} ${circumference}" stroke-dashoffset="${-offset}" transform="rotate(-90 70 70)" />`;
        offset += length;
        return circle;
      })
      .join("");
    const cards = entries
      .map(
        ({ name, color }) =>
          `<div class="leet-level"><span style="color:${color}">${name}</span><span><strong>${(solved[name] || 0).toLocaleString("en-US")}</strong><small> / ${(totals[name] || 0).toLocaleString("en-US")}</small></span></div>`,
      )
      .join("");
    const duration = +o["animation-duration"];
    return [
      210 + (o["header-text"] ? 50 : 0),
      `<style>
.leet-card{display:flex;align-items:center;justify-content:space-evenly;gap:12px;padding:12px;border:1px solid var(--widget-border,#30363d);border-radius:12px;background:var(--widget-surface,#161b22);${duration > 0 ? `animation:leet-appear ${duration}s ease both;` : ""}}
.leet-ring{position:relative;width:140px;height:140px;flex:none}.leet-ring svg{width:140px;height:140px}.leet-center{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;flex-direction:column;color:var(--widget-text,#e6edf3)}.leet-center strong{font-size:26px}.leet-center small,.leet-level small,.leet-rank{color:var(--widget-secondary,#a1a1a1);font-size:11px}.leet-levels{display:flex;flex-direction:column;gap:6px;flex:1;max-width:180px}.leet-level{display:flex;justify-content:space-between;gap:5px;padding:8px 10px;border-radius:7px;background:var(--widget-background,#0d1117);font-size:13px}.leet-level strong{color:var(--widget-text,#e6edf3)}.leet-rank{text-align:center;padding-top:8px}@keyframes leet-appear{from{opacity:0}to{opacity:1}}
</style>
<div class="leet-card"><div class="leet-ring"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140"><circle cx="70" cy="70" r="52" fill="none" stroke="var(--widget-border,#30363d)" stroke-width="9"/>${rings}</svg><div class="leet-center"><strong>${(solved.All || 0).toLocaleString("en-US")}</strong><small>/ ${total.toLocaleString("en-US")} solved</small></div></div><div class="leet-levels">${cards}</div></div><div class="leet-rank">Global ranking · ${data.ranking.toLocaleString("en-US")}</div>`,
    ];
  },
  "repo-info": (r, o) => repository([r], o),
  "now-working-on": (r, o) => repository([r], o),
  "most-starred": (r, o) => repository(r, o, true),
  "most-used-languages": languages,
  "tech-stack": (icons, o) => {
    const elements = skills(icons, o);
    if (!elements.length) throw new Error("No valid skills provided");
    const gap = +o.gap,
      icon_size = +o["icon-size"],
      show_titles = o["show-titles"] === "true",
      inner = +o.width - 44;
    const columns = Math.max(
      1,
      Math.min(+o.columns, Math.floor((inner + gap) / (icon_size + 20 + gap))),
    );
    const cell = Math.floor((inner + gap) / columns) - gap;
    let height = 14 + (o["header-text"] ? 70 : 0) - gap,
      col = 0;
    for (const item of elements) {
      if (item.type === "section") {
        height += 30 + gap;
        col = 0;
      } else {
        if (!col) height += icon_size + 28 + (show_titles ? 22 : 0) + gap;
        col = (col + 1) % columns;
      }
    }
    return [
      Math.floor(height * 1.12),
      stack({
        cell,
        gap,
        icon_size,
        show_titles,
        elements,
        animation_duration: +o["animation-duration"],
      }),
    ];
  },
  "issues-list": (data, o) => {
    const issues = data
      .slice(0, +o.count)
      .filter((i) => o.closed === "true" || i.state === "open")
      .map((i) => ({ ...i, labels: o.labels === "true" ? i.labels : [] }));
    const height = issues.reduce(
      (h, i) =>
        h +
        22 * lines(i.title, Math.max(10, Math.floor((+o.width - 90) / 8))) +
        22 +
        (i.labels.length
          ? 10 +
            28 *
              Math.max(
                1,
                Math.ceil(
                  i.labels.reduce(
                    (sum, label) =>
                      sum + Math.min(+o.width - 60, label.name.length * 7 + 24),
                    0,
                  ) /
                    (+o.width - 60),
                ),
              )
          : 0) +
        40,
      o["header-text"] ? 64 : 14,
    );
    return [
      Math.floor(height * 1.15),
      roadmap({ issues, animation_duration: +o["animation-duration"] }),
    ];
  },
  "user-stats": (user, o) => {
    const items = metrics
      .filter((m) => o["show-" + m.key] === "true")
      .map((m) => ({
        ...m,
        value: user.values[m.key].toLocaleString("en-US"),
      }));
    const rows = Math.ceil(items.length / +o.columns);
    const height = Math.floor(
      (86 + (o["header-text"] ? 50 : 0) + Math.max(0, rows * 40 - 6)) * 1.12,
    );
    return [
      height,
      stats({
        user_name: user.name,
        user_handle: user.handle,
        column_groups: items.length
          ? splitColumns(items, Math.min(+o.columns, items.length))
          : [],
        animation_duration: +o["animation-duration"],
      }),
    ];
  },
  "contribution-streak": (data, o) => {
    const ring_circumference = 56 * Math.PI;
    return [
      Math.floor((172 + (o["header-text"] ? 50 : 0)) * 1.1),
      streak({
        ...data,
        ring_radius: 28,
        ring_circumference,
        ring_dashoffset: ring_circumference * (1 - data.current_progress),
        total_contributions: data.total_contributions.toLocaleString("en-US"),
        longest_streak: data.longest_streak.toLocaleString("en-US"),
        animation_duration: +o["animation-duration"],
      }),
    ];
  },
};
export function render<K extends Id>(id: K, data: Data[K], o: Inputs) {
  const [height, widget_content] = renderers[id](data, o);
  return base({
    height: height + (o.subtitle ? 36 : 0),
    subtitle: o.subtitle,
    theme: o.theme,
    width: +o.width,
    content_width: +o.width - 20,
    header_text: o["header-text"],
    widget_content,
  });
}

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
    height,
    width: +o.width,
    content_width: +o.width - 20,
    header_text: o["header-text"],
    widget_content,
  });
}

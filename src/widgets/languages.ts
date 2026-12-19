import { type LanguageBytes, splitColumns, textColor } from "./shared";
import type { Inputs } from "./registry";
import bars from "./templates/languages";
import compact from "./templates/languages_compact";
import inline from "./templates/languages_inline";
import donut from "./templates/languages_donut";
import pie from "./templates/languages_pie";

function sector(start: number, span: number, ring: boolean) {
  const gap = Math.min(1, span / 4);
  function point(r: number, angle: number) {
    const rad = ((angle - 90) * Math.PI) / 180;
    return [
      (90 + r * Math.cos(rad)).toFixed(1),
      (90 + r * Math.sin(rad)).toFixed(1),
    ].join(" ");
  }
  const a = start + gap,
    b = start + span - gap,
    large = Number(b - a > 180);
  const outer = point(78, a) + " A 78 78 0 " + large + " 1 " + point(78, b);
  return ring
    ? "M " +
        outer +
        " L " +
        point(46, b) +
        " A 46 46 0 " +
        large +
        " 0 " +
        point(46, a) +
        " Z"
    : "M 90.0 90.0 L " + outer + " Z";
}
export function languages(data: LanguageBytes[], o: Inputs) {
  const ranked = data
    .map((row) => ({
      name: row.name,
      size: row.own + (o["exclude-forks"] === "true" ? 0 : row.forks),
    }))
    .filter((l) => l.size > 0)
    .sort((a, b) => b.size - a.size);
  const total = ranked.reduce((sum, l) => sum + l.size, 0);
  const top = ranked
    .slice(0, +o.count)
    .map((l) => ({ name: l.name, share: ((l.size / total) * 100).toFixed(1) }));
  const shown = top.reduce((sum, l) => sum + Number(l.share), 0) || 1;
  let angle = 0;
  const items = top.map((l) => {
    const width = (Number(l.share) / shown) * 100,
      span = width * 3.6;
    const d = sector(angle, span, o.layout === "donut");
    angle += span;
    return { ...l, width, d, color: textColor(l.name) };
  });
  const opts = {
    animation_duration: +o["animation-duration"],
    show_percent: o["show-percent"] === "true",
  };
  const count = items.length,
    rows = Math.ceil(count / +o.columns);
  const lines = Math.max(
    1,
    Math.ceil(
      (items.reduce((sum, i) => sum + i.name.length * 7.5 + 78, 0) - 6) /
        (+o.width - 20),
    ),
  );
  const height = (body: number) =>
    Math.floor((22 + (o["header-text"] ? 50 : 0) + body) * 1.15);
  const chart = { ...opts, slices: items, pie_size: 180 };
  switch (o.layout) {
    case "bars":
      return [
        height(Math.max(0, count * 42 - 14) + 24),
        bars({ ...opts, languages: items }),
      ] as const;
    case "compact":
      return [
        height(Math.max(0, rows * 38 - 14)),
        compact({ ...opts, column_groups: splitColumns(items, +o.columns) }),
      ] as const;
    case "inline":
      return [
        height(34 + lines * 28),
        inline({ ...opts, chips: items, segments: items }),
      ] as const;
    default:
      return [
        height(180 + lines * 28),
        o.layout === "pie"
          ? pie(chart)
          : donut({
              ...chart,
              pie_center: 90,
              donut_center:
                items.length &&
                opts.show_percent &&
                o["center-percent"] === "true"
                  ? items[0].share + "%"
                  : "",
            }),
      ] as const;
  }
}

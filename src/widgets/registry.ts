import { z } from "zod";
import { metrics } from "./metrics";
import type { Id } from "./shared";

export type Field = {
  label: string;
  value: string | number | boolean;
  min?: number;
  max?: number;
  step?: number;
  choices?: string[];
};
const number = (
  label: string,
  value: number,
  min: number,
  max?: number,
  step = 1,
): Field => ({ label, value, min, max, step });
const flag = (label: string, value = true): Field => ({ label, value });
const animation = (value: number, max?: number) => ({
  "animation-duration": number("Animation (s)", value, 0, max, 0.1),
});
const columns = (value: number, max = 4) => ({
  columns: number("Columns", value, 1, max),
});
const repoFields = {
  lines: number("Description lines", 2, 1),
  "show-license": flag("License"),
  "show-language": flag("Language"),
  "show-stars": flag("Stars"),
  "show-forks": flag("Forks"),
  ...animation(0.5, 10),
};
function widget(
  name: string,
  header: string,
  fields: Record<string, Field>,
  source: "user" | "repo" | "local" = "user",
) {
  return {
    name,
    source,
    fields: {
      "header-text": { label: "Title", value: header },
      subtitle: { label: "Subtitle", value: "" },
      width: number("Width (px)", 500, 300, 1600),
      theme: {
        label: "Theme",
        value: "default",
        choices: ["default", "light", "auto"],
      },
      ...fields,
    } as Record<string, Field>,
  };
}
export const widgets = {
  "contribution-graph": widget("Contribution Graph", "Contributions", {
    layout: {
      label: "Layout",
      value: "calendar",
      choices: ["calendar", "line"],
    },
    period: { label: "Period", value: "year", choices: ["month", "year"] },
    ...animation(0.5, 10),
  }),
  "leetcode-graph": widget("LeetCode Graph", "Submission Activity", {
    layout: {
      label: "Layout",
      value: "calendar",
      choices: ["calendar", "line"],
    },
    period: { label: "Period", value: "year", choices: ["month", "year"] },
    ...animation(0.5, 10),
  }),
  "leetcode-stats": widget("LeetCode Stats", "LeetCode Stats", {
    ...animation(0.5, 10),
  }),
  "leetcode-streak": widget("LeetCode Streak", "LeetCode Streak", {
    ...animation(0.5, 10),
  }),
  "user-stats": widget("User Stats", "", {
    ...columns(1),
    ...animation(0.5),
    ...Object.fromEntries(metrics.map((m) => ["show-" + m.key, flag(m.label)])),
  }),
  "contribution-streak": widget("Contribution Streak", "", animation(0.5, 10)),
  "most-used-languages": widget("Most Used Languages", "Most used languages", {
    layout: {
      label: "Layout",
      value: "inline",
      choices: ["inline", "bars", "pie", "donut", "compact"],
    },
    count: number("Languages", 5, 1, 15),
    ...columns(2),
    ...animation(0.5, 10),
    "exclude-forks": flag("Exclude forks"),
    "show-percent": flag("Show percentages"),
    "center-percent": flag("Center percentage", false),
  }),
  "tech-stack": widget(
    "Tech Stack",
    "Tech stack",
    {
      skills: { label: "Skills", value: "" },
      ...columns(4, 10),
      "icon-size": number("Icon size", 48, 16, 128),
      gap: number("Gap", 16, 0, 64),
      "icon-color": { label: "Icon color", value: "" },
      "show-titles": flag("Show titles"),
      "use-original-colors": flag("Original colors"),
      ...animation(0.5, 10),
    },
    "local",
  ),
  "repo-info": widget("Repository Info", "", repoFields, "repo"),
  "now-working-on": widget("Now Working On", "Now working on", repoFields),
  "most-starred": widget("Most Starred", "Most starred", {
    count: number("Repositories", 3, 1, 100),
    ...repoFields,
  }),
  "issues-list": widget(
    "Issues Roadmap",
    "Roadmap",
    {
      count: number("Issues", 10, 1, 100),
      labels: flag("Labels"),
      closed: flag("Include closed", false),
      ...animation(0.5),
    },
    "repo",
  ),
} satisfies Record<Id, unknown>;
export const ids = Object.keys(widgets) as Id[];
export type Inputs = Record<string, string>;
export function defaults(id: Id): Inputs {
  return Object.fromEntries(
    Object.entries(widgets[id].fields).map(([key, f]) => [
      key,
      String(f.value),
    ]),
  );
}
export function parse(id: Id, input: Inputs, api = false) {
  const values = { ...defaults(id) };
  for (const [key, f] of Object.entries(widgets[id].fields)) {
    const raw = input[key] ?? values[key];
    if (typeof f.value === "number") {
      let schema = z.coerce.number().min(f.min!);
      if (f.step === 1) schema = schema.int();
      if (f.max !== undefined && !(api && key === "count" && f.max === 100))
        schema = schema.max(f.max);
      if (!raw.trim() || !schema.safeParse(raw).success)
        return { error: "Invalid " + f.label } as const;
      values[key] = String(Number(raw));
    } else if (typeof f.value === "boolean") {
      const result = z
        .stringbool({
          truthy: ["true", "1", "t", "on", "y", "yes"],
          falsy: ["false", "0", "f", "off", "n", "no"],
        })
        .safeParse(raw);
      if (!result.success) return { error: "Invalid " + f.label } as const;
      values[key] = String(result.data);
    } else {
      if (
        key === "skills" &&
        raw.split("|").some((token) => /^--\s*--$/.test(token.trim()))
      )
        return { error: "Enter a name for each section." } as const;
      if (f.choices && !f.choices.includes(raw))
        return { error: "Unknown " + f.label } as const;
      if (key === "icon-color" && raw && !/^#[a-f\d]{6}$/i.test(raw))
        return { error: "Use a color like #4493f8" } as const;
      values[key] = raw;
    }
  }
  return { values } as const;
}
export function query(id: Id, values: Inputs) {
  const params = new URLSearchParams(),
    initial = defaults(id);
  for (const key in initial)
    if (values[key] !== initial[key]) params.set(key, values[key]);
  return params.size ? "?" + params : "";
}

import { test, expect } from "vitest";
import { createHash } from "node:crypto";
import hashes from "../legacy.json";
// SHA-256 of normalized Jinja output captured before the migration.
import { fixture } from "../fixtures";
import { ids, defaults } from "../../src/widgets/registry";
import { render } from "../../src/widgets/render";
import { siPython } from "simple-icons/icons";
const norm = (s: string) => s.replace(/\s+/g, "").replace(/\.0(?=[s%])/g, "");
for (const id of ids) {
  for (const layout of id === "most-used-languages"
    ? ["inline", "compact", "bars", "pie", "donut"]
    : [id]) {
    if (
      [
        "issues-list",
        "repo-info",
        "now-working-on",
        "most-starred",
        "most-used-languages",
      ].includes(id)
    )
      continue; // Roadmap has a new design.
    test(layout, () => {
      const o = defaults(id);
      // The original Now Working On fixture had no heading.
      if (id === "now-working-on") o["header-text"] = "";
      o["animation-duration"] =
        id === "contribution-streak" || id === "tech-stack" ? "0.6" : "0.7";
      o.skills = "python";
      o.layout = layout;
      for (const k of Object.keys(o))
        if (k.startsWith("show-") && id === "user-stats" && k !== "show-stars")
          o[k] = "false";
      const key = id === "now-working-on" ? "repo-info" : layout;
      let svg = norm(
        render(id, id === "tech-stack" ? { python: siPython } : fixture[id], o),
      );
      // Plain icon lists have no sections. Exclude the unused section styles
      // from both this comparison and the corresponding Jinja reference.
      if (id === "tech-stack")
        svg = svg.replace(
          /\.widget-header\.section-title\{.*?(?=\.tile\{)/,
          "",
        );
      expect(createHash("sha256").update(svg).digest("hex")).toBe(
        hashes[key as keyof typeof hashes],
      );
    });
  }
}

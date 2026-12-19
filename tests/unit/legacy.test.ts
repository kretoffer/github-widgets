import { test, expect } from "vitest";
import { defaults, ids, parse } from "../../src/widgets/registry";
import { render } from "../../src/widgets/render";
import { fixture } from "../fixtures";

for (const id of ids)
  test(id + " renders a themeable SVG and preserves explicit options", () => {
    const o = {
      ...defaults(id),
      theme: "auto",
      subtitle: "<Custom & subtitle>",
      skills: "python",
      "animation-duration": "0",
    };
    const svg = render(id, fixture[id], o);
    expect(svg).toContain("@media (prefers-color-scheme: dark)");
    expect(svg).toContain("&lt;Custom &amp; subtitle&gt;");
    expect(svg).not.toContain("<Custom & subtitle>");
    expect(parse(id, { theme: "light" })?.values?.theme).toBe("light");
  });

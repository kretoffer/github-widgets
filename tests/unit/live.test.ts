import { test, expect } from "vitest";

import { GET } from "../../src/app/api/[...path]/route";
import { ids, widgets } from "../../src/widgets/registry";
test.skipIf(process.env.LIVE_GITHUB !== "1")(
  "public GitHub data and SVG endpoints",
  async () => {
    if (!process.env.GITHUB_TOKEN) process.loadEnvFile();
    for (const id of ids) {
      if (id === "tech-stack" || id.startsWith("leetcode-")) continue;
      const path = [
        id,
        "kretoffer",
        ...(widgets[id].source === "repo" ? ["github-widgets"] : []),
      ];
      const response = await GET(
        new Request("http://localhost/api/" + path.join("/")),
        { params: Promise.resolve({ path }) },
      );
      expect.soft(response.status, id).toBe(200);
      if (response.ok) expect(await response.text()).toMatch(/^<svg/);
    }
  },
  180000,
);

import { test, expect } from "@playwright/test";
import { fixture } from "../fixtures";
import { widgets, ids, defaults } from "../../src/widgets/registry";
import { render } from "../../src/widgets/render";
for (const id of ids)
  test(id + " edits locally", async ({ page, request }) => {
    const { name, source } = widgets[id];
    const requests: string[] = [];
    if (source !== "local")
      await page.route("**/api/data/**", (route) =>
        route.fulfill({ json: fixture[id] }),
      );
    await page.goto("/builder");
    await page.getByRole("button", { name, exact: true }).click();
    if (source === "local") {
      await page
        .getByRole("button", { name: "Add Python", exact: true })
        .click();
    } else {
      await page
        .getByLabel(
          id.startsWith("leetcode-") ? "LeetCode username" : "GitHub username",
        )
        .fill("a");
      if (source === "repo")
        await page.getByLabel("Repository", { exact: true }).fill("b");
      await page.getByRole("button", { name: "Load data" }).click();
    }
    const img = page.getByRole("img", { name: name + " preview" });
    await expect(img).toBeVisible();
    page.on("request", (req) => {
      if (req.url().startsWith("http")) requests.push(req.url());
    });
    await page.getByLabel("Title", { exact: true }).fill("A & <B>");
    await page.getByRole("spinbutton", { name: "Width (px)" }).fill("640");
    if (id === "most-used-languages") {
      await page.getByLabel("Layout").selectOption("donut");
      await page.getByRole("switch", { name: "Exclude forks" }).click();
    }
    await expect
      .poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth))
      .toBe(640);
    const svg = await img.evaluate(async (el: HTMLImageElement) =>
      (await fetch(el.src)).text(),
    );
    expect(svg).toContain("A &amp; &lt;B&gt;");
    const code = page.getByLabel("Embed code");
    await expect(code).toHaveValue(/^!\[/);
    await page
      .context()
      .grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.getByRole("button", { name: "Copy" }).click();
    await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      await code.inputValue(),
    );
    await page.getByText("URL", { exact: true }).click();
    const url = await code.inputValue();
    const options = {
      ...defaults(id),
      ...Object.fromEntries(new URL(url).searchParams),
    };
    if (source === "local") {
      const res = await request.get(url);
      expect(res.status()).toBe(200);
      expect(await res.text()).toBe(svg);
    } else expect(svg).toBe(render(id, fixture[id], options));
    const download = page.waitForEvent("download");
    await page.getByText("Download SVG").click();
    expect((await download).suggestedFilename()).toBe(id + ".svg");
    expect(requests).toEqual([]);
  });
test("mobile layout and retry", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.route("**/api/data/**", (route) =>
    route.fulfill({ status: 404, json: { detail: "User not found" } }),
  );
  await page.goto("/builder");
  await page.getByLabel("GitHub username").fill("missing");
  await page.getByRole("button", { name: "Load data" }).click();
  await expect(page.getByText("User not found")).toBeVisible();
  await page.unroute("**/api/data/**");
  await page.route("**/api/data/**", (route) =>
    route.fulfill({ json: fixture["user-stats"] }),
  );
  await page.getByText("Retry").click();
  await expect(
    page.getByRole("img", { name: "User Stats preview" }),
  ).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    375,
  );
});

test("drag icons and sections, edit headings and preserve the embed", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1300, height: 1050 });
  await page.goto("/builder");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await button("Tech Stack").click();
  await button("Add Python").waitFor();
  const requests: string[] = [];
  page.on("request", (r) => {
    if (r.url().startsWith("http")) requests.push(r.url());
  });
  await button("Add section").click();
  await page.getByLabel("Section 1 name").fill("Frontend");
  await button("Add React").click();
  await button("Add Python").click();
  await button("Move Python").dragTo(button("Move React"));
  await page.getByText("Advanced · Edit skills string").click();
  const skills = page.getByRole("textbox", { name: "Skills", exact: true });
  await expect(skills).toHaveValue("--Frontend--|Python:python|React:react");
  await button("Add section").click();
  await page.getByLabel("Section 2 name").fill("Backend");
  await button("Move Python").dragTo(
    page.locator('[data-group="1"] .stack-items'),
  );
  await expect(skills).toHaveValue(
    "--Frontend--|React:react|--Backend--|Python:python",
  );
  await button("Move Backend").dragTo(button("Move Frontend"));
  await expect(skills).toHaveValue(
    "--Backend--|Python:python|--Frontend--|React:react",
  );
  await button("URL").click();
  const link = new URL(await page.getByLabel("Embed code").inputValue());
  expect(link.searchParams.get("skills")).toBe(await skills.inputValue());
  await button("Remove section Frontend").click();
  await expect(skills).toHaveValue("--Backend--|Python:python|React:react");
  await button("Undo last edit").click();
  await button("Move React").press("ArrowUp");
  await expect(skills).toHaveValue(
    "--Backend--|Python:python|React:react|--Frontend--",
  );
  await button("Remove Python").click();
  await expect(skills).toHaveValue("--Backend--|React:react|--Frontend--");
  expect(requests).toEqual([]);
});

test("mobile Tech Stack imports existing skills and searches locally", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/builder");
  await page.getByRole("button", { name: "Tech Stack" }).click();
  await page.getByText("Advanced · Edit skills string").click();
  const skills = page.getByRole("textbox", { name: "Skills", exact: true });
  await skills.fill("python|--Tools--|My Git:git");
  await page
    .getByRole("button", { name: "Move My Git", exact: true })
    .press("ArrowUp");
  await expect(skills).toHaveValue(
    "--Technologies--|python|My Git:git|--Tools--",
  );
  await page.getByRole("searchbox").fill("redis");
  await page.getByRole("button", { name: "Add Redis", exact: true }).click();
  await expect(skills).toHaveValue(
    "--Technologies--|python|My Git:git|Redis:redis|--Tools--",
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    375,
  );
});

test("studio follows browser colors on load and while editing", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/builder");
  const studio = page.locator(".studio");
  const dark = "rgb(16, 18, 25)",
    light = "rgb(247, 248, 251)";
  await expect(studio).toHaveCSS("background-color", dark);
  await page.getByLabel("Title", { exact: true }).fill("My stats");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(studio).toHaveCSS("background-color", light);
  await page.getByRole("button", { name: "Toggle theme" }).click();
  await expect(studio).toHaveCSS("background-color", dark);
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(studio).toHaveCSS("color-scheme", "light dark");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(studio).toHaveCSS("background-color", light);
  await expect(page.getByLabel("Title", { exact: true })).toHaveValue(
    "My stats",
  );
});

test("stack section titles are smaller centered headings and never blank", async ({
  page,
}) => {
  await page.goto("/builder");
  await page.getByRole("button", { name: "Tech Stack" }).click();
  await page.getByRole("button", { name: "Add Python", exact: true }).click();
  await page.getByRole("button", { name: "Add section" }).click();
  const name = page.getByLabel("Section 1 name");
  await name.fill("Languages");
  await name.fill("   ");
  await name.blur();
  await expect(name).toHaveValue("Languages");
  await expect(page.locator("[data-group]")).toHaveCount(1);
  await expect(page.getByLabel("Embed code")).toHaveValue(
    /--Languages--%7CPython/,
  );
  const img = page.getByRole("img", { name: "Tech Stack preview" });
  const result = await img.evaluate(async (el: HTMLImageElement) => {
    const svg = await (await fetch(el.src)).text();
    const frame = document.createElement("iframe");
    document.body.append(frame);
    const doc = frame.contentDocument!;
    doc.body.innerHTML = svg;
    const title = doc.querySelector(".section-title")!;
    const style = frame.contentWindow!.getComputedStyle(title);
    const heading = frame.contentWindow!.getComputedStyle(
      doc.querySelector(".widget-header")!,
    );
    const result = {
      text: title.textContent?.trim(),
      center: style.justifyContent,
      color: style.color === heading.color,
      size: style.fontSize,
      headingSize: heading.fontSize,
    };
    frame.remove();
    return result;
  });
  expect(result).toEqual({
    text: "Languages",
    center: "center",
    color: true,
    size: "20px",
    headingSize: "28px",
  });
  await page.getByText("Advanced · Edit skills string").click();
  await page
    .getByRole("textbox", { name: "Skills", exact: true })
    .fill("--  --|python");
  await expect(page.getByText("Enter a name for each section.")).toBeVisible();
  await expect(page.getByLabel("Embed code")).toHaveValue("");
});

test("header uses the project logo in both themes", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 720 });
  const asset = page.waitForResponse((r) =>
    r.url().endsWith("/static/github-widgets-by-kretoffer.svg"),
  );
  await page.goto("/builder");
  expect((await asset).ok()).toBe(true);
  const logo = page.locator(".brand-logo");
  await expect(logo).toHaveCSS(
    "mask-image",
    /github-widgets-by-kretoffer\.svg/,
  );
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    await expect(logo).toHaveCSS(
      "background-color",
      colorScheme === "dark" ? "rgb(238, 240, 250)" : "rgb(28, 35, 51)",
    );
    await expect(logo).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(375);
    await page
      .locator("header")
      .screenshot({ path: "test-results/header-" + colorScheme + ".png" });
  }
});

test("repository cards fit content with and without descriptions", async ({
  page,
}) => {
  await page.route("**/api/data/**", (route) =>
    route.fulfill({ json: { ...fixture["repo-info"], description: null } }),
  );
  await page.goto("/builder");
  await page
    .getByRole("button", { name: "Repository Info", exact: true })
    .click();
  await page.getByLabel("GitHub username").fill("a");
  await page.getByLabel("Repository", { exact: true }).fill("b");
  await page.getByRole("button", { name: "Load data" }).click();
  const preview = page.getByRole("img", { name: "Repository Info preview" });
  await expect(preview).toBeVisible();
  const geometry = await preview.evaluate(async (el: HTMLImageElement) => {
    const svg = await (await fetch(el.src)).text();
    const frame = document.createElement("iframe");
    document.body.append(frame);
    const doc = frame.contentDocument!;
    doc.body.innerHTML = svg;
    const widget = doc.querySelector(".widget")!.getBoundingClientRect();
    const viewport = doc.querySelector("svg")!.getBoundingClientRect();
    const description = doc.querySelector(".repo-description");
    frame.remove();
    return {
      widget: widget.height,
      viewport: viewport.height,
      description: !!description,
    };
  });
  expect(geometry.description).toBe(false);
  expect(geometry.widget).toBeLessThanOrEqual(geometry.viewport);
  expect(geometry.viewport - geometry.widget).toBeLessThan(50);
});

test("widget follows viewer theme and footer links to GitHub", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/builder");
  await expect(
    page.getByRole("link", { name: "GitHub Widgets on GitHub" }),
  ).toHaveAttribute("href", "https://github.com/kretoffer/github-widgets");
  await page.getByRole("button", { name: "Tech Stack", exact: true }).click();
  await page.getByRole("button", { name: "Add Python", exact: true }).click();
  await page.getByRole("combobox", { name: "Theme" }).selectOption("auto");
  await page.getByLabel("Subtitle").fill("My tools");
  const preview = page.getByRole("img", { name: "Tech Stack preview" });
  await expect(preview).toBeVisible();
  const colors = await preview.evaluate(async (el: HTMLImageElement) => {
    const svg = await (await fetch(el.src)).text();
    const frame = document.createElement("iframe");
    document.body.append(frame);
    frame.contentDocument!.body.innerHTML = svg;
    const color = frame.contentWindow!.getComputedStyle(
      frame.contentDocument!.querySelector(".widget")!,
    ).backgroundColor;
    const subtitle =
      frame.contentDocument!.querySelector(".widget-subtitle")?.textContent;
    frame.remove();
    return { color, subtitle };
  });
  expect(colors).toEqual({ color: "rgb(13, 17, 23)", subtitle: "My tools" });
  await page.emulateMedia({ colorScheme: "light" });
  const light = await preview.evaluate(async (el: HTMLImageElement) => {
    const frame = document.createElement("iframe");
    document.body.append(frame);
    frame.contentDocument!.body.innerHTML = await (await fetch(el.src)).text();
    const color = frame.contentWindow!.getComputedStyle(
      frame.contentDocument!.querySelector(".widget")!,
    ).backgroundColor;
    frame.remove();
    return color;
  });
  expect(light).toBe("rgb(255, 255, 255)");
});

test("contribution graph switches layout and period without requests", async ({
  page,
}) => {
  await page.route("**/api/data/contribution-graph/**", (route) =>
    route.fulfill({ json: { "2026-01-01": 4 } }),
  );
  await page.goto("/builder");
  await page
    .getByRole("button", { name: "Contribution Graph", exact: true })
    .click();
  await page.getByLabel("GitHub username").fill("a");
  await page.getByRole("button", { name: "Load data" }).click();
  const preview = page.getByRole("img", { name: "Contribution Graph preview" });
  await expect(preview).toBeVisible();
  const requests: string[] = [];
  page.on("request", (r) => {
    if (r.url().startsWith("http")) requests.push(r.url());
  });
  await page.getByRole("combobox", { name: "Layout" }).selectOption("line");
  await page.getByRole("combobox", { name: "Period" }).selectOption("month");
  const svg = await preview.evaluate(async (el: HTMLImageElement) =>
    (await fetch(el.src)).text(),
  );
  expect(svg).toContain('class="contribution-line"');
  expect(svg).toContain("Last 30 days");
  await page.getByRole("button", { name: "URL", exact: true }).click();
  const url = new URL(await page.getByLabel("Embed code").inputValue());
  expect(url.searchParams.get("layout")).toBe("line");
  expect(url.searchParams.get("period")).toBe("month");
  expect(requests).toEqual([]);
});

test("LeetCode statistics show solved counts by difficulty and both graph layouts work", async ({
  page,
}) => {
  const payload = {
    username: "sample",
    ranking: 1234,
    solved: [
      { difficulty: "All", count: 45 },
      { difficulty: "Easy", count: 20 },
      { difficulty: "Medium", count: 20 },
      { difficulty: "Hard", count: 5 },
    ],
    totals: [
      { difficulty: "All", count: 100 },
      { difficulty: "Easy", count: 40 },
      { difficulty: "Medium", count: 40 },
      { difficulty: "Hard", count: 20 },
    ],
    calendar: { "2026-01-01": 2 },
  };
  await page.route("**/api/data/leetcode-*/sample", (route) =>
    route.fulfill({ json: payload }),
  );
  await page.goto("/builder");
  await page
    .getByRole("button", { name: "LeetCode Stats", exact: true })
    .click();
  await page.getByLabel("LeetCode username").fill("sample");
  await page.getByRole("button", { name: "Load data" }).click();
  const image = page.getByRole("img", { name: "LeetCode Stats preview" });
  await expect(image).toBeVisible();
  const svg = await image.evaluate(async (el: HTMLImageElement) =>
    (await fetch(el.src)).text(),
  );
  for (const value of [
    "Easy",
    "Medium",
    "Hard",
    "45",
    "/ 100 solved",
    "Global ranking",
  ])
    expect(svg).toContain(value);
  await page
    .getByRole("button", { name: "LeetCode Graph", exact: true })
    .click();
  await page.getByRole("button", { name: "Load data" }).click();
  const graph = page.getByRole("img", { name: "LeetCode Graph preview" });
  await expect(graph).toBeVisible();
  const requests: string[] = [];
  page.on("request", (r) => {
    if (r.url().startsWith("http")) requests.push(r.url());
  });
  await page.getByRole("combobox", { name: "Layout" }).selectOption("line");
  await page.getByRole("combobox", { name: "Period" }).selectOption("month");
  await expect
    .poll(async () =>
      graph.evaluate(async (el: HTMLImageElement) =>
        (await fetch(el.src)).text(),
      ),
    )
    .toContain("Last 30 days");
  expect(requests).toEqual([]);
});

test("gallery lists every widget and opens the selected editor", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 800 });
  const requests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/api/")) requests.push(request.url());
  });
  await page.goto("/");
  await page.screenshot({
    path: "test-results/gallery-mobile.png",
    fullPage: true,
  });
  for (const id of ids) {
    await expect(
      page.getByRole("link", { name: new RegExp(widgets[id].name) }),
    ).toHaveAttribute("href", `/builder?widget=${id}`);
  }
  expect(requests).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    375,
  );
  await page.getByRole("link", { name: /LeetCode Stats/ }).click();
  await expect(
    page.getByRole("heading", { name: "LeetCode Stats" }),
  ).toBeVisible();
  await expect(page.getByLabel("LeetCode username")).toBeVisible();
  await page
    .getByRole("link", { name: /GitHub Widgets/ })
    .first()
    .click();
  await expect(
    page.getByRole("heading", { name: "Explore widgets" }),
  ).toBeVisible();
});

test("LeetCode stats ring stays inside its card at supported widths", async ({
  page,
}) => {
  await page.route("**/api/data/leetcode-stats/**", (route) =>
    route.fulfill({ json: fixture["leetcode-stats"] }),
  );
  await page.goto("/builder?widget=leetcode-stats");
  await page.getByLabel("LeetCode username").fill("sample");
  await page.getByRole("button", { name: "Load data" }).click();
  const preview = page.getByRole("img", { name: "LeetCode Stats preview" });
  await expect(preview).toBeVisible();
  for (const width of [300, 500]) {
    await page
      .getByRole("spinbutton", { name: "Width (px)" })
      .fill(String(width));
    await expect
      .poll(() => preview.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBe(width);
    const fits = await preview.evaluate(async (img: HTMLImageElement) => {
      const svg = await (await fetch(img.src)).text();
      const frame = document.createElement("iframe");
      document.body.append(frame);
      frame.contentDocument!.body.innerHTML = svg;
      const doc = frame.contentDocument!;
      const card = doc.querySelector(".leet-card")!.getBoundingClientRect();
      const ring = doc.querySelector(".leet-ring")!.getBoundingClientRect();
      const levels = doc.querySelector(".leet-levels")!.getBoundingClientRect();
      const rank = doc.querySelector(".leet-rank")!.getBoundingClientRect();
      const viewport = doc.querySelector("svg")!.getBoundingClientRect();
      const result =
        ring.left >= card.left &&
        ring.right <= levels.left &&
        ring.top >= card.top &&
        ring.bottom <= card.bottom &&
        levels.right <= card.right &&
        rank.top >= card.bottom &&
        rank.bottom <= viewport.bottom;
      frame.remove();
      return result;
    });
    expect(fits).toBe(true);
  }
});

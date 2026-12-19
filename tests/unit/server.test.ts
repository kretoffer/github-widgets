import { test, expect, vi, afterEach, beforeEach } from "vitest";
import { GET } from "../../src/app/api/[...path]/route";
import { compute } from "../../src/server/streak";
import { load } from "../../src/server/github";
import { defaults, ids, parse, query } from "../../src/widgets/registry";
import { render } from "../../src/widgets/render";
import { fixture } from "../fixtures";
const api = (path: string, search = "") =>
  GET(new Request("http://localhost/api/" + path + search), {
    params: Promise.resolve({ path: path.split("/") }),
  });
const raw = {
  full_name: "a/b",
  description: "Code <&>",
  stargazers_count: 3,
  forks_count: 1,
  language: "JavaScript",
  license: { spdx_id: "MIT" },
  private: false,
};
beforeEach(() => vi.stubEnv("GITHUB_TOKEN", "unit-test"));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});
test("simultaneous JSON and SVG requests reuse data across styles for one hour", async () => {
  vi.useFakeTimers();
  const fetch = vi.fn(async () => Response.json(raw));
  vi.stubGlobal("fetch", fetch);
  const [json, svg] = await Promise.all([
    api("data/repo-info/a/b"),
    api("repo-info/a/b", "?width=600"),
  ]);
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(svg.headers.get("Content-Type")).toBe("image/svg+xml");
  expect(svg.headers.get("Cache-Control")).toContain("3600");
  expect(await svg.text()).toBe(
    render("repo-info", await json.json(), {
      ...defaults("repo-info"),
      width: "600",
    }),
  );
  vi.advanceTimersByTime(3600001);
  await api("repo-info/a/b");
  expect(fetch).toHaveBeenCalledTimes(2);
});
test("invalid options fail before fetching", async () => {
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  for (const [path, status] of [
    ["?theme=missing", 400],
    ["?width=299", 422],
    ["?width=1601", 422],
    ["?show-stars=nope", 422],
  ] as const)
    expect((await api("repo-info/foo/bar", path)).status).toBe(status);
  expect(
    (await api("tech-stack", "?skills=python&icon-color=red")).status,
  ).toBe(422);
  expect(fetch).not.toHaveBeenCalled();
});
test("failed requests are retried and private repositories are excluded", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 429 }))
      .mockResolvedValueOnce(Response.json({ ...raw, private: true }))
      .mockResolvedValueOnce(Response.json(raw)),
  );
  for (const status of [429, 404, 200])
    expect((await api("repo-info/retry/repo")).status).toBe(status);
});
test("issue selection applies count before filtering and keeps the source intact", () => {
  const issues = [
    { number: 4, title: "Closed", state: "closed", labels: [] },
    ...fixture["issues-list"],
  ];
  const o = { ...defaults("issues-list"), count: "1" };
  expect(render("issues-list", issues, o)).not.toContain("Fix");
  expect(render("issues-list", issues, { ...o, closed: "true" })).toContain(
    "Closed",
  );
  expect(issues.length).toBe(2);
});
test("language weights include forks only on demand", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValueOnce(Response.json([raw, { ...raw, fork: true }]))
      .mockResolvedValueOnce(Response.json({ Rust: 30 }))
      .mockResolvedValueOnce(Response.json({ Go: 70 })),
  );
  const result = await load("most-used-languages", "languages-test");
  const o = defaults("most-used-languages");
  expect(
    render(
      "most-used-languages",
      result as (typeof fixture)["most-used-languages"],
      o,
    ),
  ).not.toContain("Go");
  expect(
    render(
      "most-used-languages",
      result as (typeof fixture)["most-used-languages"],
      { ...o, "exclude-forks": "false" },
    ),
  ).toContain("70.0%");
});
test("streak spans New Year, allows today off and ignores future dates", () => {
  expect(
    compute(
      { "2025-12-31": 3, "2026-01-01": 1, "2026-01-03": 5 },
      "2026-01-02",
    ),
  ).toMatchObject({
    total_contributions: 4,
    current_streak: 2,
    longest_streak: 2,
    current_streak_range: "Dec 31, 2025 - Jan 1, 2026",
  });
  expect(compute({}).current_progress).toBe(0);
});
test("empty sets and extremes remain renderable", () => {
  for (const id of ids) {
    for (const width of ["300", "1600"]) {
      const o = {
        ...defaults(id),
        width,
        "header-text": "<script>&".repeat(100),
        skills: "--A--|unknown",
      };
      const svg = render(id, Array.isArray(fixture[id]) ? [] : fixture[id], o);
      expect(svg).not.toMatch(/<script>|NaN|undefined/);
      expect(svg).toContain("&lt;script&gt;");
      expect(
        parse(id, Object.fromEntries(new URLSearchParams(query(id, o)))).values
          ?.width,
      ).toBe(width);
    }
  }
});

test("Now Working On has a default heading that can be cleared", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValueOnce(
        Response.json([{ type: "PushEvent", repo: { name: "a/b" } }]),
      )
      .mockResolvedValueOnce(Response.json(raw)),
  );
  const path = "now-working-on/heading";
  expect(defaults("now-working-on")["header-text"]).toBe("Now working on");
  expect(await (await api(path)).text()).toContain("Now working on");
  expect(await (await api(path, "?header-text=")).text()).not.toContain(
    "Now working on",
  );
});

test("widget defaults use half-second animations and show ten open issues", () => {
  for (const id of ids) expect(defaults(id)["animation-duration"]).toBe("0.5");
  expect(defaults("issues-list")).toMatchObject({
    count: "10",
    closed: "false",
  });
  const items = Array.from({ length: 12 }, (_, i) => ({
    number: i + 1,
    title: "Task " + i,
    state: i === 0 ? "closed" : "open",
    labels: [],
  }));
  const svg = render("issues-list", items, defaults("issues-list"));
  expect(svg).not.toContain("Task 0");
  expect(svg).not.toContain("Task 10");
});

test("repository cards adapt to absent descriptions and honor animation", () => {
  for (const id of ["repo-info", "now-working-on", "most-starred"] as const) {
    const opts = defaults(id);
    const repo = { ...fixture["repo-info"], description: null };
    const svg = render(id, id === "most-starred" ? [repo] : repo, opts);
    expect(svg).not.toContain('class="repo-description"');
    expect(svg).toContain("animation: repo-appear 0.5s");
    expect(
      render(id, id === "most-starred" ? [repo] : repo, {
        ...opts,
        "animation-duration": "0",
      }),
    ).not.toContain("animation: repo-appear");
  }
});

test("GitHub contribution graph loads both years and caches data", async () => {
  const response = {
    data: {
      user: {
        contributionsCollection: {
          contributionCalendar: {
            weeks: [
              {
                contributionDays: [
                  { date: "2026-01-01", contributionCount: 3 },
                ],
              },
            ],
          },
        },
      },
    },
  };
  const fetch = vi.fn().mockImplementation(async () => Response.json(response));
  vi.stubGlobal("fetch", fetch);
  const data = await load("contribution-graph", "graph-test");
  expect(data).toEqual({ "2026-01-01": 3 });
  expect(fetch).toHaveBeenCalledTimes(2);
  await load("contribution-graph", "graph-test");
  expect(fetch).toHaveBeenCalledTimes(2);
});

test("LeetCode stats and streak parse public data and report missing users", async () => {
  const profile = {
    data: {
      allQuestionsCount: [{ difficulty: "All", count: 100 }],
      matchedUser: {
        username: "example",
        profile: { ranking: 42 },
        submitStats: { acSubmissionNum: [{ difficulty: "All", count: 5 }] },
        currentCalendar: {
          submissionCalendar: JSON.stringify({ "1767225600": 2 }),
        },
        previousCalendar: {
          submissionCalendar: JSON.stringify({ "1735689600": 1 }),
        },
      },
    },
  };
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValueOnce(Response.json(profile))
      .mockResolvedValueOnce(Response.json({ data: { matchedUser: null } })),
  );
  const data = (await load(
    "leetcode-stats",
    "example",
  )) as (typeof fixture)["leetcode-stats"];
  expect(data.calendar["2026-01-01"]).toBe(2);
  expect(data.solved[0].count).toBe(5);
  expect((await api("leetcode-streak/missing")).status).toBe(404);
});

test("contribution chart sums the selected period and handles empty calendars", async () => {
  const { contributionChart } =
    await import("../../src/widgets/contribution-chart");
  const options = {
    ...defaults("contribution-graph"),
    layout: "line",
    period: "month",
    "animation-duration": "0",
  };
  const now = new Date("2026-01-31T00:00:00Z");
  const [, svg] = contributionChart(
    { "2026-01-01": 30, "2026-01-02": 2, "2026-01-31": 3 },
    options,
    now,
  );
  expect(svg).toContain("5 total");
  expect(svg).not.toContain("animation:chart-draw");
  expect(svg).not.toContain("NaN");
  expect(contributionChart({}, options, now)[1]).toContain("0 total");
  expect(parse("contribution-graph", { layout: "line" }).values?.layout).toBe(
    "line",
  );
});

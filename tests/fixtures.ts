import type { Data } from "../src/widgets/shared";
import { metrics } from "../src/widgets/metrics";
const repo = {
  full_name: "a/b",
  description: "Hello world",
  language: "Python",
  license: "MIT",
  stars: 2,
  forks: 1,
};
export const fixture: Data = {
  "contribution-graph": { "2026-01-01": 2 },
  "leetcode-graph": {
    username: "a",
    ranking: 42,
    solved: [{ difficulty: "All", count: 4 }],
    totals: [{ difficulty: "All", count: 100 }],
    calendar: { "2026-01-01": 2 },
  },
  "leetcode-stats": {
    username: "a",
    ranking: 42,
    solved: [{ difficulty: "All", count: 4 }],
    totals: [{ difficulty: "All", count: 100 }],
    calendar: { "2026-01-01": 2 },
  },
  "leetcode-streak": {
    username: "a",
    ranking: 42,
    solved: [{ difficulty: "All", count: 4 }],
    totals: [{ difficulty: "All", count: 100 }],
    calendar: { "2026-01-01": 2 },
  },
  "user-stats": {
    name: "A",
    handle: "@a",
    values: Object.fromEntries(metrics.map((m) => [m.key, 0])),
  },
  "issues-list": [{ number: 1, title: "Fix", state: "open", labels: [] }],
  "repo-info": repo,
  "now-working-on": repo,
  "most-starred": [repo],
  "contribution-streak": {
    total_contributions: 10,
    total_range: "Today",
    current_streak: 2,
    current_streak_range: "Now",
    longest_streak: 4,
    longest_streak_range: "Then",
    current_progress: 0.5,
  },
  "most-used-languages": [{ name: "Python", own: 100, forks: 0 }],
  "tech-stack": { python: { title: "Python", hex: "3776AB", path: "M1 1" } },
};

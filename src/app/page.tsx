import { ArrowUpRight } from "lucide-react";
import { siTypescript, siPython } from "simple-icons/icons";
import { defaults, ids, widgets } from "../widgets/registry";
import { render } from "../widgets/render";
import type { Data, Id } from "../widgets/shared";

const repo = {
  full_name: "octocat/hello-world",
  description: "A little project built for the open source community.",
  language: "TypeScript",
  license: "MIT",
  stars: 128,
  forks: 24,
};
const calendar = Object.fromEntries(
  Array.from({ length: 365 }, (_, i) => {
    const date = new Date(Date.UTC(2026, 0, 1 + i));
    return [date.toISOString().slice(0, 10), i % 7 === 0 ? 0 : (i % 5) + 1];
  }),
);
const leetcode = {
  username: "octocat",
  ranking: 12345,
  solved: [
    { difficulty: "All", count: 240 },
    { difficulty: "Easy", count: 100 },
    { difficulty: "Medium", count: 110 },
    { difficulty: "Hard", count: 30 },
  ],
  totals: [
    { difficulty: "All", count: 3000 },
    { difficulty: "Easy", count: 800 },
    { difficulty: "Medium", count: 1600 },
    { difficulty: "Hard", count: 600 },
  ],
  calendar,
};
const streak = {
  total_contributions: 1248,
  total_range: "Last year",
  current_streak: 12,
  current_streak_range: "Current streak",
  longest_streak: 42,
  longest_streak_range: "Longest streak",
  current_progress: 0.65,
};
const samples: Data = {
  "contribution-graph": calendar,
  "leetcode-graph": leetcode,
  "leetcode-stats": leetcode,
  "leetcode-streak": leetcode,
  "user-stats": {
    name: "The Octocat",
    handle: "@octocat",
    values: {
      stars: 128,
      commits: 512,
      "commits-year": 180,
      prs: 42,
      issues: 18,
      repos: 24,
      contributed: 12,
      followers: 256,
      following: 32,
      forks: 24,
      starred: 64,
      "merged-prs": 36,
    },
  },
  "contribution-streak": streak,
  "most-used-languages": [
    { name: "TypeScript", own: 65, forks: 0 },
    { name: "Python", own: 25, forks: 0 },
    { name: "Rust", own: 10, forks: 0 },
  ],
  "tech-stack": {
    typescript: { title: "TypeScript", hex: "3178C6", path: siTypescript.path },
    python: { title: "Python", hex: "3776AB", path: siPython.path },
  },
  "repo-info": repo,
  "now-working-on": repo,
  "most-starred": [repo],
  "issues-list": [
    {
      number: 1,
      title: "Build something great",
      state: "open",
      labels: [{ name: "enhancement", color: "a2eeef" }],
    },
    { number: 2, title: "Polish the experience", state: "open", labels: [] },
  ],
};
const descriptions: Record<Id, string> = {
  "contribution-graph": "Show your GitHub activity over time.",
  "leetcode-graph": "Visualize your LeetCode submissions.",
  "leetcode-stats": "Share your solved problems and ranking.",
  "leetcode-streak": "Keep track of your LeetCode streaks.",
  "user-stats": "Highlight your GitHub activity and milestones.",
  "contribution-streak": "Celebrate your contribution streaks.",
  "most-used-languages": "Display the languages you use most.",
  "tech-stack": "Showcase your favorite technologies.",
  "repo-info": "Give a repository its own card.",
  "now-working-on": "Share what you have been working on.",
  "most-starred": "Feature your most popular repositories.",
  "issues-list": "Turn repository issues into a roadmap.",
};

export default function Gallery() {
  return (
    <div className="studio">
      <header>
        <a className="brand" href="/">
          <span className="brand-logo" aria-hidden="true" /> GitHub Widgets
        </a>
        <a
          className="gallery-github"
          href="https://github.com/kretoffer/github-widgets"
        >
          GitHub <ArrowUpRight />
        </a>
      </header>
      <main className="gallery">
        <div className="gallery-intro">
          <span className="gallery-eyebrow">MADE FOR YOUR README</span>
          <h1>Your work, in widgets.</h1>
          <p>
            Bring your GitHub and LeetCode activity to life. Pick a widget, make
            it yours, and add it to your README.
          </p>
        </div>
        <div className="gallery-heading">
          <h2>Explore widgets</h2>
          <small>{ids.length} widgets · Preview data shown</small>
        </div>
        <div className="gallery-grid">
          {ids.map((id) => {
            const options = {
              ...defaults(id),
              "animation-duration": "0",
              ...(id === "tech-stack" ? { skills: "typescript|python" } : {}),
            };
            const svg = render(id, samples[id], options);
            return (
              <a
                className="gallery-card panel"
                href={"/builder?widget=" + encodeURIComponent(id)}
                key={id}
              >
                <div className="gallery-preview">
                  <img
                    src={
                      "data:image/svg+xml;charset=utf-8," +
                      encodeURIComponent(svg)
                    }
                    alt=""
                  />
                </div>
                <div className="gallery-card-copy">
                  <div>
                    <h3>{widgets[id].name}</h3>
                    <p>{descriptions[id]}</p>
                  </div>
                  <ArrowUpRight aria-hidden="true" />
                </div>
              </a>
            );
          })}
        </div>
      </main>
      <footer className="site-footer">
        <a
          href="https://github.com/kretoffer/github-widgets"
          aria-label="GitHub Widgets on GitHub"
        >
          <span className="github-mark" aria-hidden="true" /> GitHub
        </a>
      </footer>
    </div>
  );
}

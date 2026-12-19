import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex } from "@noble/hashes/utils.js";

export const colors = {
  primary: "var(--widget-primary, #4493f8)",
  secondary: "var(--widget-secondary, #a1a1a1)",
  background: "var(--widget-background, #0d1117)",
  surface: "var(--widget-surface, #161b22)",
  text: "var(--widget-text, #e6edf3)",
  border: "var(--widget-border, #30363d)",
  success: "var(--widget-success, #3fb950)",
  warning: "var(--widget-warning, #a371f7)",
  header: "var(--widget-header, #f0f0f0)",
  widget_border: "var(--widget-widget-border, #0000)",
};
export const fonts = { large: 28, big: 16, medium: 15, small: 12, tiny: 11 };
export function textColor(text: string) {
  return (
    "#" +
    bytesToHex(sha256(new TextEncoder().encode(text)))
      .slice(0, 6)
      .toUpperCase()
  );
}
export function escapeXml(value: string | number) {
  return String(value)
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&#34;")
    .replaceAll("'", "&#39;");
}
export type Issue = {
  number: number;
  title: string;
  state: string;
  labels: { name: string; color: string }[];
};
export type Repo = {
  full_name: string;
  description: string | null;
  language: string | null;
  license: string | null;
  stars: number;
  forks: number;
};
export type Metric = { icon: string; label: string; value: string };
export type Tile =
  | { type: "section"; title: string }
  | {
      type: "skill";
      title: string;
      missing: boolean;
      path: string;
      icon_color: string;
    };
export type Icons = Record<
  string,
  { path: string; hex: string; title: string }
>;
export type Language = {
  name: string;
  color: string;
  share: string;
  d: string;
  width: number;
};
export type Streak = {
  total_contributions: number;
  total_range: string;
  longest_streak: number;
  longest_streak_range: string;
  current_streak: number;
  current_streak_range: string;
  current_progress: number;
};
export type LanguageBytes = { name: string; own: number; forks: number };
export type User = {
  name: string;
  handle: string;
  values: Record<string, number>;
};
export type LeetData = {
  username: string;
  ranking: number;
  solved: { difficulty: string; count: number }[];
  totals: { difficulty: string; count: number }[];
  calendar: Record<string, number>;
};
export type Data = {
  "contribution-graph": Record<string, number>;
  "leetcode-graph": LeetData;
  "leetcode-stats": LeetData;
  "leetcode-streak": LeetData;
  "user-stats": User;
  "contribution-streak": Streak;
  "issues-list": Issue[];
  "repo-info": Repo;
  "most-starred": Repo[];
  "now-working-on": Repo;
  "most-used-languages": LanguageBytes[];
  "tech-stack": Icons;
};
export type Id = keyof Data;
export function splitColumns<T>(items: T[], columns: number) {
  const size = Math.floor(items.length / columns),
    extra = items.length % columns;
  return Array.from({ length: columns }, (_, i) => {
    const start = i * size + Math.min(i, extra);
    return items.slice(start, start + size + Number(i < extra));
  });
}

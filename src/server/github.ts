import type {
  Data,
  Id,
  Repo,
  LanguageBytes,
  User,
  Issue,
} from "../widgets/shared";
import { compute } from "./streak";
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
async function request(path: string, body?: object) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new ApiError(503, "Set GITHUB_TOKEN on the server.");
  const response = await fetch("https://api.github.com" + path, {
    method: body ? "POST" : "GET",
    body: body ? JSON.stringify(body) : undefined,
    headers: {
      Authorization: "Bearer " + token,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
      "User-Agent": "github-widgets-by-kretoffer",
      "X-GitHub-Api-Version": "2026-03-10",
    },
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  if (response.status === 404)
    throw new ApiError(404, "GitHub user or repository not found.");
  if ([403, 429].includes(response.status))
    throw new ApiError(429, "GitHub access limited. Try again later.");
  if (!response.ok) throw new ApiError(502, "GitHub request failed.");
  return response;
}
async function get<T>(path: string, body?: object): Promise<T> {
  return (await request(path, body)).json();
}
type RawRepo = {
  full_name: string;
  description: string | null;
  language: string | null;
  license: { spdx_id: string } | null;
  stargazers_count: number;
  forks_count: number;
  fork: boolean;
  private: boolean;
};
function repo(r: RawRepo): Repo {
  if (r.private) throw new ApiError(404, "Public repository not found.");
  return {
    full_name: r.full_name,
    description: r.description,
    language: r.language,
    license: r.license?.spdx_id ?? null,
    stars: r.stargazers_count,
    forks: r.forks_count,
  };
}
async function repositories(user: string, firstPage = false) {
  const result: RawRepo[] = [];
  for (let page = 1; ; page++) {
    const rows = await get<RawRepo[]>(
      "/users/" + user + "/repos?per_page=100&page=" + page,
    );
    result.push(...rows.filter((r) => !r.private));
    if (firstPage || rows.length < 100) return result;
  }
}
async function starred(user: string) {
  const response = await request("/users/" + user + "/starred?per_page=1");
  const last = response.headers
    .get("link")
    ?.split(",")
    .find((p) => p.includes('rel="last"'));
  return Number(
    last?.match(/[?&]page=(\d+)/)?.[1] ?? (await response.json()).length,
  );
}
async function userStats(user: string): Promise<User> {
  const profile = await get<{
    login: string;
    name: string;
    public_repos: number;
    followers: number;
    following: number;
  }>("/users/" + user);
  const search = (kind: string, q: string) =>
    get<{
      total_count: number;
      items: { repository: { full_name: string } }[];
    }>("/search/" + kind + "?per_page=100&q=" + encodeURIComponent(q));
  const author = "is:public author:" + user;
  const [rows, saved, commits, year, prs, issues, merged] = await Promise.all([
    repositories(user),
    starred(user),
    search("commits", author),
    search(
      "commits",
      author + " author-date:>=" + new Date().getUTCFullYear() + "-01-01",
    ),
    search("issues", "is:pr " + author),
    search("issues", "is:issue " + author),
    search("issues", "is:pr " + author + " is:merged"),
  ]);
  return {
    name: profile.name || user,
    handle: "@" + profile.login,
    values: {
      stars: rows.reduce((n, r) => n + r.stargazers_count, 0),
      forks: rows.reduce((n, r) => n + r.forks_count, 0),
      commits: commits.total_count,
      "commits-year": year.total_count,
      prs: prs.total_count,
      issues: issues.total_count,
      repos: profile.public_repos,
      contributed: new Set(commits.items.map((i) => i.repository.full_name))
        .size,
      followers: profile.followers,
      following: profile.following,
      starred: saved,
      "merged-prs": merged.total_count,
    },
  };
}
async function languages(user: string) {
  const rows = await repositories(user);
  const totals = new Map<string, LanguageBytes>();
  for (let i = 0; i < rows.length; i += 10) {
    const batch = rows.slice(i, i + 10);
    const results = await Promise.all(
      batch.map(async (r) => {
        try {
          return await get<Record<string, number>>(
            "/repos/" + r.full_name + "/languages",
          );
        } catch (e) {
          if (e instanceof ApiError && e.status === 404) return {};
          throw e;
        }
      }),
    );
    results.forEach((result, j) => {
      for (const [name, size] of Object.entries(result)) {
        const item = totals.get(name) ?? { name, own: 0, forks: 0 };
        item[batch[j].fork ? "forks" : "own"] += size;
        totals.set(name, item);
      }
    });
  }
  return [...totals.values()];
}
async function current(user: string) {
  const events = await get<{ type: string; repo: { name: string } }[]>(
    "/users/" + user + "/events/public?per_page=100",
  );
  if (!events.length) throw new ApiError(404, "No public activity found.");
  const pushes = new Map<string, number>();
  for (const event of events) {
    if (event.type !== "PushEvent") continue;
    const name = event.repo.name,
      count = (pushes.get(name) ?? 0) + 1;
    pushes.set(name, count);
    if (count === 5) break;
  }
  const name =
    [...pushes].sort((a, b) => b[1] - a[1])[0]?.[0] ?? events[0].repo.name;
  return repo(await get<RawRepo>("/repos/" + name));
}
type Calendar = {
  data?: {
    user?: {
      contributionsCollection: {
        contributionCalendar: {
          weeks: {
            contributionDays: { date: string; contributionCount: number }[];
          }[];
        };
      };
    };
  };
  errors?: { type: string }[];
};
async function streak(user: string) {
  const profile = await get<{ created_at: string }>("/users/" + user);
  const days: Record<string, number> = {};
  const query = `query($login:String!, $from:DateTime!, $to:DateTime!){
 user(login:$login){contributionsCollection(from:$from,to:$to){
 contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}`;
  for (
    let year = Number(profile.created_at.slice(0, 4));
    year <= new Date().getUTCFullYear();
    year++
  ) {
    const response = await get<Calendar>("/graphql", {
      query,
      variables: {
        login: user,
        from: year + "-01-01T00:00:00Z",
        to: year + "-12-31T23:59:59Z",
      },
    });
    if (response.errors?.some((e) => e.type === "RATE_LIMITED"))
      throw new ApiError(429, "GitHub rate limit reached.");
    if (!response.data?.user || response.errors?.length)
      throw new ApiError(502, "Could not load contribution history.");
    for (const week of response.data.user.contributionsCollection
      .contributionCalendar.weeks)
      for (const day of week.contributionDays)
        days[day.date] = day.contributionCount;
  }
  return compute(days);
}

async function contributions(user: string) {
  const now = new Date(),
    year = now.getUTCFullYear();
  const query = `query($login:String!, $from:DateTime!, $to:DateTime!){user(login:$login){contributionsCollection(from:$from,to:$to){contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}`;
  const days: Record<string, number> = {};
  for (const y of [year - 1, year]) {
    const result = await get<Calendar>("/graphql", {
      query,
      variables: {
        login: user,
        from: y + "-01-01T00:00:00Z",
        to: y + "-12-31T23:59:59Z",
      },
    });
    if (!result.data?.user || result.errors?.length)
      throw new ApiError(502, "Could not load contribution history.");
    for (const week of result.data.user.contributionsCollection
      .contributionCalendar.weeks)
      for (const day of week.contributionDays)
        days[day.date] = day.contributionCount;
  }
  return days;
}
type LeetResponse = {
  data?: {
    allQuestionsCount: { difficulty: string; count: number }[];
    matchedUser?: {
      username: string;
      profile: { ranking: number };
      submitStats: { acSubmissionNum: { difficulty: string; count: number }[] };
      currentCalendar: { submissionCalendar: string };
      previousCalendar: { submissionCalendar: string };
    };
  };
  errors?: unknown[];
};
async function leetcode(user: string) {
  const query = `query($username:String!, $current:Int!, $previous:Int!){allQuestionsCount{difficulty count} matchedUser(username:$username){username profile{ranking} submitStats{acSubmissionNum{difficulty count}} currentCalendar:userCalendar(year:$current){submissionCalendar} previousCalendar:userCalendar(year:$previous){submissionCalendar}}}`;
  const year = new Date().getUTCFullYear();
  const response = await fetch("https://leetcode.com/graphql/", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "User-Agent": "github-widgets",
    },
    body: JSON.stringify({
      query,
      variables: { username: user, current: year, previous: year - 1 },
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  if (response.status === 429)
    throw new ApiError(429, "LeetCode rate limit reached.");
  if (!response.ok) throw new ApiError(502, "LeetCode is unavailable.");
  const result: LeetResponse = await response.json();
  if (result.errors?.length)
    throw new ApiError(502, "Unable to load LeetCode data.");
  const profile = result.data?.matchedUser;
  if (!profile) throw new ApiError(404, "LeetCode user not found.");
  const calendar: Record<string, number> = {};
  for (const source of [profile.previousCalendar, profile.currentCalendar]) {
    const entries = JSON.parse(source.submissionCalendar) as Record<
      string,
      number
    >;
    for (const [stamp, count] of Object.entries(entries))
      calendar[new Date(Number(stamp) * 1000).toISOString().slice(0, 10)] =
        count;
  }
  return {
    username: profile.username,
    ranking: profile.profile.ranking,
    solved: profile.submitStats.acSubmissionNum,
    totals: result.data!.allQuestionsCount,
    calendar,
  };
}
const loaders: { [K in Id]: (user: string, name: string) => Promise<Data[K]> } =
  {
    "user-stats": userStats,
    "contribution-graph": contributions,
    "leetcode-stats": leetcode,
    "leetcode-streak": leetcode,
    "leetcode-graph": leetcode,
    "most-used-languages": languages,
    "contribution-streak": streak,
    "repo-info": async (user, name) =>
      repo(await get<RawRepo>("/repos/" + user + "/" + name)),
    "most-starred": async (user) =>
      (await repositories(user, true))
        .map(repo)
        .sort((a, b) => b.stars - a.stars),
    "now-working-on": current,
    "issues-list": async (user, name) => {
      const path = "/repos/" + user + "/" + name;
      repo(await get<RawRepo>(path));
      const issues = await get<Issue[]>(
        path + "/issues?state=all&per_page=100",
      );
      return issues.map(({ number, title, state, labels }) => ({
        number,
        title,
        state,
        labels: labels.map(({ name, color }) => ({ name, color: "#" + color })),
      }));
    },
    "tech-stack": async () => {
      const icons = await import("simple-icons/icons");
      return Object.fromEntries(
        Object.values(icons)
          .filter((i) => "slug" in i)
          .map(({ slug, path, hex, title }) => [slug, { path, hex, title }]),
      );
    },
  };
const cache = new Map<string, { expires: number; value: Promise<Data[Id]> }>();
export function load(id: Id, user = "", name = "") {
  const key = [id, user, name].join("/").toLowerCase();
  const entry = cache.get(key);
  if (entry && entry.expires > Date.now()) return entry.value;
  const value = loaders[id](user, name);
  cache.set(key, { expires: Date.now() + 3600000, value });
  if (cache.size > 256) cache.delete(cache.keys().next().value!);
  value.catch(() => {
    if (cache.get(key)?.value === value) cache.delete(key);
  });
  return value;
}

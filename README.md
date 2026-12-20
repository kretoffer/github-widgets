<div align="center">
  <a href="https://github.com/kretoffer/github-widgets">
    <img src="./public/static/github-widgets-by-kretoffer.svg" alt="Logo" width="180" height="180">
  </a>

  <h2 align="center">GitHub widgets by Kretoffer</h2>

  <p align="center">
    Dynamic SVG widgets for GitHub, ready to embed into your README
    <br />
    <a href="#widgets"><strong>Explore the docs »</strong></a>
    <br />
    <br />
    <a href="https://github.com/kretoffer/github-widgets/issues/new?labels=bug&template=BUG-REPORT.yml">Report Bug</a>
    &middot;
    <a href="https://github.com/kretoffer/github-widgets/issues/new?labels=enhancement&template=FEATURE-REQUEST.yml">Request Feature</a>
    <br>
    <br>
        <a href="https://github.com/kretoffer/github-widgets/actions"><img src="https://img.shields.io/github/actions/workflow/status/kretoffer/github-widgets/ci.yml?style=for-the-badge&logo=github&label=tests&color=8A2BE2" alt="Tests"></a>
        <a href="https://github.com/kretoffer/github-widgets/actions"><img src="https://img.shields.io/github/actions/workflow/status/kretoffer/github-widgets/cd.yml?style=for-the-badge&logo=github&label=deploy&color=8A2BE2" alt="Deploy"></a>
        <a href="https://github-widgets.kretoffer.com"><img src="https://img.shields.io/badge/github--widgets.kretoffer.com-orange?style=for-the-badge" alt="github-widgets.kretoffer.com"></a>
        <a href="https://github.com/kretoffer/github-widgets/stargazers"><img src="https://img.shields.io/github/stars/kretoffer/github-widgets?style=for-the-badge&logo=githubsponsors&logoColor=FFFFFF&label=stars&color=FFD700" alt="Stars"></a>
        <a href="https://github.com/kretoffer/github-widgets/issues"><img src="https://img.shields.io/github/issues/kretoffer/github-widgets?style=for-the-badge&logo=openbugbounty&logoColor=FFFFFF&label=issues&color=FF6B6B" alt="Issues"></a>
        <a href="LICENSE"><img src="https://img.shields.io/github/license/kretoffer/github-widgets?style=for-the-badge&logo=libreoffice" alt="LICENSE"></a>
  </p>
</div>


## Quick Start

Open the official widget builder at [github-widgets.kretoffer.com](https://github-widgets.kretoffer.com), choose a widget from the gallery, customize it in the builder, and copy the generated snippet into your `README.md`. That's it.

## Widgets

### Issues Roadmap

A roadmap card generated from repository issues, with status badges (open/closed), labels and a custom heading.

![Issues Roadmap](https://github-widgets.kretoffer.com/api/issues-list/kretoffer/github-widgets)

```
![Issues Roadmap](https://github-widgets.kretoffer.com/api/issues-list/{GITHUB_USERNAME}/{GITHUB_REPO})
```

#### Parameters

| Parameter       | Default   | Description                          |
|-----------------|-----------|--------------------------------------|
| `count`         | `10`      | Number of issues to show             |
| `header-text`   | `Roadmap` | Card heading text                    |
| `width`         | `500`     | Card width in px, `300` – `1600`     |
| `theme`         | `auto`    | Predefined widget theme              |
| `labels`        | `true`    | Show labels on issue card            |
| `closed`        | `false`   | Show closed issues                   |
| `animation-duration` | `0.5` | Time in seconds (s) for **one** issue to appear, not the whole animation. Issues appear one by one; total animation time = `animation-duration × number of issues`. `0` — no animation |

![Issues Roadmap](https://github-widgets.kretoffer.com/api/issues-list/kretoffer/github-widgets?count=2&header-text=My%20Roadmap&width=500&theme=default&closed=true)

```
![Issues Roadmap](https://github-widgets.kretoffer.com/api/issues-list/kretoffer/github-widgets?count=2&header-text=My%20Roadmap&width=500&theme=default&closed=true)
```

### User Stats

A stats card for any GitHub user: stars, commits, PRs, issues, followers and more, split into responsive columns.

![User Stats](https://github-widgets.kretoffer.com/api/user-stats/kretoffer)

```
![User Stats](https://github-widgets.kretoffer.com/api/user-stats/{GITHUB_USERNAME})
```

#### Parameters

| Parameter      | Default | Description                                      |
|-----------------|---------|--------------------------------------------------|
| `columns`      | `1`    | Number of columns, `1` – `4`; auto picks `ceil(sqrt(count))` |
| `width`        | `500`   | Card width in px, `300` – `1600`                 |
| `theme`        | `auto`    | Predefined widget theme                        |
| `animation-duration` | `0.5` | Time in seconds (s) for one metric to appear. `0` — no animation |

Each metric can be toggled with a `show-{key}` parameter, `true` by default:

| Key           | Query param           | Metric                  |
|---------------|-----------------------|-------------------------|
| `stars`       | `show-stars`          | Total stars             |
| `commits`     | `show-commits`        | Total commits           |
| `commits-year`| `show-commits-year`   | Commits this year       |
| `prs`         | `show-prs`            | Total pull requests     |
| `issues`      | `show-issues`         | Total issues            |
| `repos`       | `show-repos`          | Total repositories      |
| `contributed` | `show-contributed`    | Repositories contributed to |
| `followers`   | `show-followers`      | Followers               |
| `following`   | `show-following`      | Following               |
| `forks`       | `show-forks`          | Total forks             |
| `starred`     | `show-starred`        | Repos starred           |
| `merged-prs`  | `show-merged-prs`     | Merged pull requests    |

Example hiding two metrics:

```
![User Stats](https://github-widgets.kretoffer.com/api/user-stats/kretoffer?columns=3&show-starred=false&show-merged-prs=false)
```

### Contribution Streak

A GitHub contribution streak card showing total contributions, current streak with a progress ring, and longest streak.

![Contribution Streak](https://github-widgets.kretoffer.com/api/contribution-streak/kretoffer)

```
![Contribution Streak](https://github-widgets.kretoffer.com/api/contribution-streak/{GITHUB_USERNAME})
```

#### Parameters

| Parameter         | Default | Description                                         |
|-------------------|---------|-----------------------------------------------------|
| `header-text`     | —       | Card heading text                                   |
| `animation-duration` | `0.5`  | Time in seconds (s) for one element to appear. `0` — no animation |
| `width`           | `500`   | Card width in px, `300` – `1600`                    |
| `theme`           | `auto`    | Predefined widget theme                           |

The widget computes streaks from the user's full contribution history via GitHub GraphQL API. Data is cached for 1 hour.

### Tech Stack

A skill table card with Simple Icons logos, grouped into sections, for your tech stack.

Choose **Add section**, type a heading, and use **+ Icons** to search the catalog. Drag the grip to reorder a section or drag an icon between sections. The first section groups any existing icons. Section names appear as smaller, centered headings. Clearing a name restores the last nonblank name on blur. Removing a heading keeps its icons in the nearest group or returns to a plain list. **Undo** reverses the last edit.

With an icon focused, use Left and Right to reorder it or Up and Down to change sections. On a section grip, Up and Down move the entire section. Open **Advanced** to paste an existing skills string or edit individual captions.

![Tech Stack](https://github-widgets.kretoffer.com/api/tech-stack?skills=--Programming%20Languages--%7Cpython%7CFastAPI:fastapi%7C--Databases--%7Cpostgresql&header-text=My%20Stack)

```
![Tech Stack](https://github-widgets.kretoffer.com/api/tech-stack?skills=--Programming%20Languages--%7Cpython%7CFastAPI:fastapi%7C--Databases--%7Cpostgresql&header-text=My%20Stack)
```

The `skills` parameter is a `|`-separated list of items. A token wrapped in `--` on both sides (e.g. `--Programming Languages--`) becomes a section header. A plain slug (e.g. `python`) renders the matching Simple Icons logo with a pretty title. Use `Title:slug` (e.g. `FastAPI:fastapi`) to set a custom title for a slug.

#### Parameters

| Parameter       | Default | Description                                      |
|-----------------|---------|--------------------------------------------------|
| `skills`        | —       | Required. `|`-separated list of slugs and `--Section--` headers |
| `header-text`   | —       | Card heading text                                |
| `columns`       | `4`     | Number of columns, `1` – `10`                    |
| `show-titles`   | `true`  | Show captions under icons                        |
| `icon-size`     | `48`    | Icon size in px, `16` – `128`                    |
| `use-original-colors` | `true` | Use brand colors from Simple Icons; `false` falls back to the theme text color |
| `icon-color`    | —       | Override icon color for all tiles (e.g. `#e6edf3`) |
| `gap`           | `16`    | Gap between tiles in px, `0` – `64`              |
| `width`         | `500`   | Card width in px, `300` – `1600`                 |
| `theme`         | `auto`    | Predefined widget theme                        |
| `animation-duration` | `0.5` | Time in seconds (s) for one element to appear. `0` — no animation |

### Repository cards

| SVG route | Contents |
|---|---|
| `/api/repo-info/{username}/{repo}` | A public repository |
| `/api/now-working-on/{username}` | A repository chosen from recent public activity |
| `/api/most-starred/{username}` | The most starred repositories among the first 100 returned by GitHub |

Now Working On defaults to the heading `Now working on`. Set `header-text=` to hide it.

Use `lines` (default 2), `show-license`, `show-language`, `show-stars` and `show-forks` (all enabled by default). Most Starred accepts `count` (default 3, up to 100 in the builder). All cards support `animation-duration` (default 0.5 seconds), `header-text`, `theme=auto` and `width` (300–1600, default 500).

### Most Used Languages

```md
![Languages](https://github-widgets.kretoffer.com/api/most-used-languages/kretoffer?layout=donut&center-percent=true)
```

Choose `layout=inline` (default), `bars`, `compact`, `pie` or `donut`. Set `count` from 1 to 15 (default 5), `columns` from 1 to 4 for compact mode (default 2), and `animation-duration` from 0 to 10 seconds (default 0.5). Defaults include `show-percent=true`, `exclude-forks=true` and `center-percent=false`. The common heading, theme and width settings also apply.

### Contribution Graph

Use `/api/contribution-graph/{username}` to display the GitHub contribution calendar. Set `period=month` or `period=year` (default). Set `layout=calendar` (default) or `layout=line` to switch between the contribution calendar and a daily line chart. The builder loads the calendar once and switches periods and layouts locally.

### LeetCode

Use `/api/leetcode-stats/{username}` for solved problem counts and ranking, `/api/leetcode-streak/{username}` for daily submission streaks, or `/api/leetcode-graph/{username}` for the submission calendar and line chart. The graph supports `layout=calendar|line` and `period=month|year`. The calendar covers the current and previous calendar years. These widgets use LeetCode's public GraphQL endpoint and do not require a GitHub token. The upstream API is undocumented and may change.

### Appearance

Widgets accept `theme=default` for the existing dark theme, `theme=light`, or `theme=auto` (the default) to follow the viewer's color preference. The existing `header-text` parameter sets the title and `subtitle` adds an optional second line.

## Builder and data API

Enter a username and, where required, a repository. Choose **Load data** or press Enter. Tech Stack loads a searchable Simple Icons catalog without a GitHub account. Customize the preview, then copy Markdown or the image URL for a dynamic embed. Download SVG saves a snapshot.

The builder inserts `data/` after `/api/` to request JSON, for example `/api/data/user-stats/kretoffer`. Each load may involve several upstream calls. The server caches up to 256 results per process for one hour and coalesces concurrent requests. The browser retains loaded data for the page session and renders edits locally. Issues Roadmap takes the first `count` entries from the latest 100 before filtering closed issues.

## Self-hosting

Use a GitHub token limited to public data. Keep it in the runtime environment. The Docker build excludes local environment files.

```sh
docker build -t github-widgets .
docker run --rm --env-file .env -p 8000:8000 github-widgets
```

Use a publicly reachable HTTPS host for README embeds. Generated links use the builder's current origin.

## Development

Use Node.js 22 and npm. Create `.env` from `.env.example` and set `GITHUB_TOKEN`.

```sh
npm ci
npm run dev
```

Open [localhost:8000](http://localhost:8000). The builder and SVG routes share the TypeScript renderer in `src/widgets/`. GitHub integration lives in `src/server/`.

```sh
npm run format:check
npm run check
npm test
npm run build
npx playwright install chromium --only-shell
npm run test:e2e
```

Run `npm start` to serve the standalone build. To exercise live GitHub endpoints with the configured token, run `LIVE_GITHUB=1 npm test`. The default suite uses fixtures.

## License

[License](LICENSE)

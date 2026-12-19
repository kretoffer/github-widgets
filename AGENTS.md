# Repository Guidelines

## Project Structure

This is a Next.js App Router project. The builder lives in `src/app/page.tsx` with controls in `src/components/`. The catch-all route under `src/app/api/` serves both SVG images and JSON data. Keep GitHub requests and caching in `src/server/`. Static logos and the favicon live in `public/static/`.

Register widget names, defaults and controls in `src/widgets/registry.ts`. Define the data shape in `shared.ts` and connect the renderer in `render.ts`. Keep SVG templates in `src/widgets/templates/`. The browser and server share these functions, so keep them deterministic and independent of the DOM, network and environment variables.

## Development and Build

Use Node.js 22 and npm. Set `GITHUB_TOKEN` in a local `.env` following `.env.example`. Keep it server-side and out of commits.

- `npm ci` installs locked dependencies.
- `npm run dev` serves the builder on port 8000.
- `npm run build` prepares the standalone app and copies public assets. Run `npm start` to serve it.
- `docker build -t github-widgets .` builds the deployment image.

## Coding Style

Use strict TypeScript, two spaces, PascalCase for React components and camelCase for functions. Preserve public kebab-case parameters such as `header-text`. Run `npm run format:check` and `npm run check` before submitting changes.

## Testing

Run `npm test` for Vitest tests in `tests/unit/*.test.ts`. Mock GitHub requests. Verify empty results, XML escaping, parameter limits and compatibility with existing embeds.

Install Chromium with `npx playwright install chromium --only-shell`. Build first, then run `npm run test:e2e` for Playwright specs in `tests/browser/`. Verify that changing options after loading sends zero HTTP requests.

## Commits and Pull Requests

Use short, lowercase imperative subjects such as `add streak widget`. Describe affected routes, link relevant issues, and list checks run. Include a rendered preview for visual changes. Update `README.md` when public parameters or embed URLs change.

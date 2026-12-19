import { load, ApiError } from "../../../server/github";
import { widgets, parse } from "../../../widgets/registry";
import { render, skills } from "../../../widgets/render";
import type { Id } from "../../../widgets/shared";
export async function GET(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path } = await params;
  const json = path[0] === "data";
  const [slug, user, name, ...extra] = path.slice(json ? 1 : 0);
  const id = slug as Id;
  const source = Object.hasOwn(widgets, id) ? widgets[id].source : null;
  if (
    !source ||
    extra.length ||
    !!user !== (source !== "local") ||
    !!name !== (source === "repo")
  )
    return Response.json({ detail: "Unknown widget path" }, { status: 404 });
  if (
    (user && !/^[\w-]+$/.test(user)) ||
    (name && (!/^[\w.-]+$/.test(name) || name === "." || name === ".."))
  )
    return Response.json(
      { detail: "Invalid username or repository" },
      { status: 422 },
    );
  const query = Object.fromEntries(new URL(request.url).searchParams);
  const parsed = parse(id, json ? {} : query, true);
  if (!parsed.values)
    return Response.json(
      { detail: parsed.error },
      { status: parsed.error === "Unknown Theme" ? 400 : 422 },
    );
  if (!json && source === "local" && !skills({}, parsed.values).length)
    return Response.json(
      { detail: "No valid skills provided" },
      { status: query.skills === undefined ? 422 : 400 },
    );
  try {
    const data = await load(id, user, name);
    if (json) return Response.json(data);
    return new Response(render(id, data, parsed.values), {
      headers: {
        "Content-Type": "image/svg+xml",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (error) {
    if (error instanceof ApiError)
      return Response.json({ detail: error.message }, { status: error.status });
    return Response.json(
      { detail: "Unable to load widget data. Try again." },
      { status: 502 },
    );
  }
}

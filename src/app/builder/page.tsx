"use client";
import { useState, useEffect, useRef, useMemo } from "react";
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  BookMarked,
  Check,
  CodeXml,
  Copy,
  Download,
  Flame,
  FolderGit2,
  Layers,
  LoaderCircle,
  Moon,
  PanelsTopLeft,
  Star,
  Sun,
  UserRound,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { StackEditor } from "../../components/StackEditor";
import { Settings } from "../../components/Settings";
import { defaults, widgets, parse, query, ids } from "../../widgets/registry";
import { render } from "../../widgets/render";
import type { Id, Data, Icons } from "../../widgets/shared";

const symbols: Record<Id, typeof BarChart3> = {
  "contribution-graph": Activity,
  "leetcode-graph": Activity,
  "leetcode-stats": CodeXml,
  "leetcode-streak": Flame,
  "user-stats": BarChart3,
  "contribution-streak": Flame,
  "most-used-languages": CodeXml,
  "tech-stack": Layers,
  "repo-info": BookMarked,
  "now-working-on": Activity,
  "most-starred": Star,
  "issues-list": PanelsTopLeft,
};
type Payload = Data[Id];
const cache = new Map<string, Payload>();
function useBlob(svg: string) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (!svg) {
      setUrl("");
      return;
    }
    const next = URL.createObjectURL(
      new Blob([svg], { type: "image/svg+xml" }),
    );
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [svg]);
  return svg ? url : "";
}
export default function Builder() {
  const [id, select] = useState<Id>("user-stats"),
    [user, setUser] = useState(""),
    [repo, setRepo] = useState("");
  const [settings, setSettings] = useState<
    Partial<Record<Id, ReturnType<typeof defaults>>>
  >({});
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("widget");
    if (ids.some((key) => key === requested)) select(requested as Id);
  }, []);
  const [scheme, setScheme] = useState<"light" | "dark">();
  useEffect(() => {
    const preference = window.matchMedia("(prefers-color-scheme: dark)");
    const followBrowser = () => setScheme(undefined);
    preference.addEventListener("change", followBrowser);
    return () => preference.removeEventListener("change", followBrowser);
  }, []);
  return (
    <div className="studio" style={{ colorScheme: scheme }}>
      <header>
        <a className="brand" href="/">
          <span className="brand-logo" aria-hidden="true" />
          GitHub Widgets <small>Builder</small>
        </a>
        <div className="flex gap-3">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Toggle theme"
            onClick={() =>
              setScheme(
                scheme
                  ? undefined
                  : window.matchMedia("(prefers-color-scheme: dark)").matches
                    ? "light"
                    : "dark",
              )
            }
          >
            {scheme ? (
              scheme === "dark" ? (
                <Sun />
              ) : (
                <Moon />
              )
            ) : (
              <>
                <Sun className="theme-light" />
                <Moon className="theme-dark" />
              </>
            )}
          </Button>
          <Button asChild variant="outline" size="sm">
            <a href="https://github.com/kretoffer/github-widgets">
              GitHub <ArrowUpRight />
            </a>
          </Button>
        </div>
      </header>
      <main>
        <nav>
          <h3>Widgets</h3>
          {ids.map((key) => {
            const Icon = symbols[key];
            return (
              <button
                key={key}
                aria-pressed={key === id}
                onClick={() => select(key)}
              >
                <Icon />
                {widgets[key].name}
              </button>
            );
          })}
        </nav>
        <Editor
          key={id}
          values={settings[id] ?? defaults(id)}
          update={(next) => setSettings((prev) => ({ ...prev, [id]: next }))}
          {...{ id, user, setUser, repo, setRepo }}
        />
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
function Editor({
  values,
  update,
  id,
  user,
  setUser,
  repo,
  setRepo,
}: {
  values: ReturnType<typeof defaults>;
  update: (next: ReturnType<typeof defaults>) => void;
  id: Id;
  user: string;
  setUser: (s: string) => void;
  repo: string;
  setRepo: (s: string) => void;
}) {
  const { name, source } = widgets[id];

  const [data, setData] = useState<Payload>(),
    [error, fail] = useState(""),
    [busy, wait] = useState(false);
  const [mode, choose] = useState("Markdown"),
    [copied, copy] = useState(false);
  const active = useRef<AbortController | null>(null);
  const path = [
    id,
    ...(source === "local" ? [] : [user.trim()]),
    ...(source === "repo" ? [repo.trim()] : []),
  ]
    .map(encodeURIComponent)
    .join("/");
  function clear() {
    active.current?.abort();
    setData(undefined);
    fail("");
    wait(false);
  }
  async function load() {
    clear();
    const saved = cache.get(path);
    if (saved) {
      setData(saved);
      return;
    }
    const controller = new AbortController();
    active.current = controller;
    wait(true);
    try {
      const response = await fetch("/api/data/" + path, {
        signal: controller.signal,
      });
      const payload = await response.json();
      if (controller.signal.aborted) return;
      if (!response.ok) {
        fail(payload.detail || "Could not load data.");
        return;
      }
      cache.set(path, payload);
      setData(payload);
    } catch {
      if (!controller.signal.aborted) fail("Connection failed. Please retry.");
    } finally {
      if (!controller.signal.aborted) wait(false);
    }
  }
  useEffect(() => {
    if (source === "local" || cache.has(path)) void load();
    return () => active.current?.abort();
  }, []);
  const preview = useMemo(() => {
    if (!data) return { svg: "", message: "" };
    const parsed = parse(id, values);
    if (!parsed.values) return { svg: "", message: parsed.error };
    if (source === "local" && !values.skills.trim())
      return { svg: "", message: "Select technologies to build your stack." };
    try {
      return { svg: render(id, data, parsed.values), message: "" };
    } catch {
      return { svg: "", message: "Check your widget options." };
    }
  }, [data, id, values, source]);
  const url = useBlob(preview.svg);
  const link = url
    ? window.location.origin + "/api/" + path + query(id, values)
    : "";
  const snippet = !link
    ? ""
    : mode === "Markdown"
      ? "![" + name + "](" + link + ")"
      : link;
  useEffect(() => {
    copy(false);
  }, [snippet]);
  const empty = Array.isArray(data) && !data.length;
  return (
    <>
      <section className="work">
        <div className="heading">
          <h1>{name}</h1>
          <span className="tag">SVG</span>
        </div>
        {id === "tech-stack" && data && (
          <StackEditor
            icons={data as Icons}
            value={values.skills}
            change={(skills) => update({ ...values, skills })}
          />
        )}
        {source !== "local" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void load();
            }}
          >
            <label className="grow">
              {id.startsWith("leetcode-")
                ? "LeetCode username"
                : "GitHub username"}
              <div className="relative">
                <UserRound className="prefix" />
                <input
                  required
                  pattern="[a-zA-Z0-9_\-]+"
                  placeholder="Username"
                  value={user}
                  onChange={(e) => {
                    clear();
                    setUser(e.target.value);
                  }}
                />
              </div>
            </label>
            {source === "repo" && (
              <label className="grow">
                Repository
                <div className="relative">
                  <FolderGit2 className="prefix" />
                  <input
                    required
                    pattern="[a-zA-Z0-9_.\-]+"
                    placeholder="Repository"
                    value={repo}
                    onChange={(e) => {
                      clear();
                      setRepo(e.target.value);
                    }}
                  />
                </div>
              </label>
            )}
            <Button type="submit" disabled={busy}>
              Load data <ArrowUpRight />
            </Button>
          </form>
        )}
        <section className="panel overflow-hidden">
          <div className="bar">
            <h2>Live preview</h2>
            <small>
              {url
                ? values.width + " px"
                : busy
                  ? "Loading data"
                  : data
                    ? "Edit settings"
                    : error
                      ? "Unavailable"
                      : "Waiting for data"}
            </small>
          </div>
          <div className="preview">
            {url ? (
              <img alt={name + " preview"} src={url} />
            ) : (
              <div className="hint">
                <div className="mark">
                  {busy ? (
                    <LoaderCircle className="animate-spin" />
                  ) : (
                    <PanelsTopLeft />
                  )}
                </div>
                <strong>
                  {busy
                    ? "Loading…"
                    : error
                      ? "Couldn’t load data"
                      : data
                        ? "Customize your widget"
                        : "Preview your widget"}
                </strong>
                <p role="status">
                  {error ||
                    preview.message ||
                    (!busy &&
                      (source === "local"
                        ? "Choose your technologies."
                        : "Enter a " +
                          (id.startsWith("leetcode-")
                            ? "LeetCode "
                            : "GitHub ") +
                          (source === "repo"
                            ? "username and repository"
                            : "username") +
                          " and load data."))}
                </p>
                {error && (
                  <Button onClick={load} variant="outline">
                    Retry
                  </Button>
                )}
              </div>
            )}
          </div>
          {empty && <p className="p-4">No public results found.</p>}
        </section>
        <section className="panel export">
          <div className="bar">
            <h2>Embed</h2>
            <Button
              variant="ghost"
              size="sm"
              disabled={!url}
              onClick={() => {
                const a = document.createElement("a");
                a.href = url;
                a.download = id + ".svg";
                a.click();
              }}
            >
              <Download />
              Download SVG
            </Button>
          </div>
          <div className="flex gap-1">
            {["Markdown", "URL"].map((m) => (
              <button
                key={m}
                aria-pressed={mode === m}
                onClick={() => choose(m)}
              >
                {m}
              </button>
            ))}
          </div>
          <div className="snippet">
            <input
              aria-label="Embed code"
              readOnly
              value={snippet}
              onFocus={(e) => e.target.select()}
              placeholder="Your embed code will appear here"
            />
            <Button
              size="sm"
              disabled={!snippet}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(snippet);
                  copy(true);
                } catch {
                  document
                    .querySelector<HTMLInputElement>(".snippet input")
                    ?.select();
                }
              }}
            >
              {copied ? <Check /> : <Copy />}
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
        </section>
      </section>
      <Settings id={id} values={values} update={update} />
    </>
  );
}

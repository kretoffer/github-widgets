import {
  useState,
  useRef,
  useEffect,
  type PointerEvent,
  type KeyboardEvent,
} from "react";
import { GripVertical, Plus, X, Search, FolderPlus, Undo2 } from "lucide-react";
import type { Icons } from "../widgets/shared";
import { Button } from "./ui/button";
import {
  readStack,
  writeStack,
  move,
  type Position,
  type Group,
} from "./stack";

const popular = [
  "typescript",
  "javascript",
  "react",
  "nextdotjs",
  "python",
  "nodedotjs",
  "docker",
  "postgresql",
  "rust",
  "go",
  "git",
  "linux",
];
function Logo({ icons, slug }: { icons: Icons; slug: string }) {
  const icon = icons[slug] ?? icons[slug.replaceAll("-", "")];
  return icon?.path ? (
    <svg
      aria-hidden
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d={icon.path} />
    </svg>
  ) : (
    <span>?</span>
  );
}
function Catalog({
  icons,
  add,
}: {
  icons: Icons;
  add: (token: string) => void;
}) {
  const [search, setSearch] = useState("");
  const q = search.trim().toLowerCase();
  const matches = q
    ? Object.keys(icons)
        .filter(
          (k) => k.includes(q) || icons[k].title.toLowerCase().includes(q),
        )
        .sort((a, b) => Number(b === q) - Number(a === q))
    : popular.filter((k) => Object.hasOwn(icons, k));
  return (
    <div className="catalog">
      <div className="relative">
        <Search className="prefix" />
        <input
          type="search"
          aria-label="Find technology"
          placeholder="Search technologies…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <div className="catalog-list">
        {matches.map((slug) => (
          <button
            key={slug}
            aria-label={"Add " + icons[slug].title}
            onClick={() => {
              add(icons[slug].title + ":" + slug);
              setSearch("");
            }}
          >
            <Logo icons={icons} slug={slug} />
            <span>{icons[slug].title}</span>
            <Plus />
          </button>
        ))}
        {!matches.length && <small>No matching technologies</small>}
      </div>
    </div>
  );
}
function SectionTitle({
  index,
  title,
  rename,
}: {
  index: number;
  title: string;
  rename: (title: string) => void;
}) {
  const [draft, setDraft] = useState<string>();
  return (
    <input
      className="section-title"
      aria-label={"Section " + (index + 1) + " name"}
      required
      value={draft ?? title}
      onChange={(e) => {
        const next = e.target.value.replaceAll("|", "");
        setDraft(next);
        if (next.trim()) rename(next.trim());
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
      }}
      onBlur={() => setDraft(undefined)}
    />
  );
}
type Drag = {
  from: Position;
  to?: Position;
  x: number;
  y: number;
  label: string;
};
export function StackEditor({
  icons,
  value,
  change,
}: {
  icons: Icons;
  value: string;
  change: (value: string) => void;
}) {
  const groups = readStack(value);
  const [open, setOpen] = useState<number | null>(0);
  const [previous, undo] = useState<string>();
  const [drag, setDrag] = useState<Drag>();
  const root = useRef<HTMLElement>(null);
  const active = open !== null && open < groups.length ? open : 0;
  function commit(next: Group[]) {
    const result = writeStack(next);
    if (result !== value) {
      undo(value);
      change(result);
    }
  }
  function focus(pos: Position) {
    requestAnimationFrame(() =>
      root.current
        ?.querySelector<HTMLButtonElement>(
          '[data-handle="' + pos.group + "-" + (pos.item ?? "section") + '"]',
        )
        ?.focus(),
    );
  }
  function relocate(from: Position, to: Position) {
    const next = move(groups, from, to);
    commit(next);
    setOpen(to.group);
    focus({
      group: to.group,
      item:
        from.item === undefined
          ? undefined
          : Math.min(to.item ?? Infinity, next[to.group].items.length - 1),
    });
  }
  function keyboard(e: KeyboardEvent, from: Position) {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key))
      return;
    e.preventDefault();
    const dir = ["ArrowLeft", "ArrowUp"].includes(e.key) ? -1 : 1;
    const group = from.group + dir;
    if (
      from.item === undefined ||
      e.key === "ArrowUp" ||
      e.key === "ArrowDown"
    ) {
      if (group >= 0 && group < groups.length) relocate(from, { group });
    } else {
      const item = from.item + dir;
      if (item >= 0 && item < groups[from.group].items.length)
        relocate(from, { ...from, item });
    }
  }
  function hit(x: number, y: number, from: Position): Position | undefined {
    const element = document.elementFromPoint(x, y);
    const card = element?.closest<HTMLElement>("[data-group]");
    if (!card || !root.current?.contains(card)) return;
    const group = Number(card.dataset.group);
    if (from.item === undefined) return { group };
    const item = element?.closest<HTMLElement>("[data-item]")?.dataset.item;
    return { group, item: item === undefined ? undefined : Number(item) };
  }
  useEffect(() => {
    if (!drag) return;
    const { x, y, from } = drag;
    const speed = y < 56 ? -12 : y > window.innerHeight - 56 ? 12 : 0;
    if (!speed) return;
    const timer = setInterval(() => {
      const before = window.scrollY;
      window.scrollBy(0, speed);
      if (before !== window.scrollY) setDrag({ ...drag, to: hit(x, y, from) });
    }, 20);
    return () => clearInterval(timer);
  }, [drag]);
  function handle(from: Position, label: string) {
    return {
      "aria-label": "Move " + label,
      "data-handle": from.group + "-" + (from.item ?? "section"),
      title:
        from.item === undefined
          ? "Drag or use ↑ ↓ to move section"
          : "Drag or use ← → to reorder and ↑ ↓ to change section",
      onKeyDown: (e: KeyboardEvent) => keyboard(e, from),
      onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
        if (!e.isPrimary || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        setDrag({ from, x: e.clientX, y: e.clientY, label });
      },
      onPointerMove: (e: PointerEvent<HTMLButtonElement>) => {
        if (!drag || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
        setDrag({
          ...drag,
          x: e.clientX,
          y: e.clientY,
          to: hit(e.clientX, e.clientY, from),
        });
      },
      onPointerUp: (e: PointerEvent<HTMLButtonElement>) => {
        if (!drag || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
        const to = hit(e.clientX, e.clientY, from);
        setDrag(undefined);
        if (to && (from.group !== to.group || from.item !== to.item))
          relocate(from, to);
      },
      onLostPointerCapture: () => setDrag(undefined),
    };
  }
  function addSection() {
    const index = groups[0].title ? groups.length : 0;
    groups[index] = {
      title: "Section " + (index + 1),
      items: groups[index]?.items ?? [],
    };
    commit(groups);
    setOpen(index);
    requestAnimationFrame(() => {
      const input = root.current?.querySelector<HTMLInputElement>(
        '[data-group="' + index + '"] input.section-title',
      );
      input?.focus();
      input?.select();
    });
  }
  return (
    <section
      ref={root}
      className="panel stack-editor"
      onKeyDown={(e) => {
        if (e.key === "Escape") setDrag(undefined);
      }}
    >
      <div className="row">
        <h2>Technologies</h2>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Undo last edit"
            disabled={previous === undefined}
            onClick={() => {
              if (previous !== undefined) {
                change(previous);
                undo(undefined);
              }
            }}
          >
            <Undo2 />
          </Button>
          <Button size="sm" onClick={addSection}>
            <FolderPlus />
            Add section
          </Button>
        </div>
      </div>
      <small>
        Drag sections to reorder them. Move icons within or between sections.
      </small>
      {groups.map((group, g) => {
        const selected = active === g && open !== null;
        const target = drag?.to?.group === g;
        const label = group.title;
        return (
          <div
            key={g}
            data-group={g}
            className={
              "stack-group" +
              (selected ? " selected" : "") +
              (target ? " target" : "")
            }
          >
            <div className="flex items-center gap-1">
              {group.title ? (
                <>
                  <button className="grip" {...handle({ group: g }, label)}>
                    <GripVertical />
                  </button>
                  <SectionTitle
                    index={g}
                    title={group.title}
                    rename={(title) => {
                      group.title = title;
                      commit(groups);
                    }}
                  />
                </>
              ) : (
                <strong className="text-sm font-medium">Icons</strong>
              )}
              <span className="grow" />
              <Button
                size="sm"
                variant="ghost"
                aria-expanded={selected}
                onClick={() => setOpen(selected ? null : g)}
              >
                <Plus />
                Icons
              </Button>
              {group.title && (
                <button
                  className="remove"
                  title="Remove heading and keep icons"
                  aria-label={"Remove section " + label}
                  onClick={() => {
                    if (groups.length === 1) group.title = "";
                    else {
                      if (g === 0) groups[1].items.unshift(...group.items);
                      else groups[g - 1].items.push(...group.items);
                      groups.splice(g, 1);
                    }
                    setOpen(Math.max(0, g - 1));
                    commit(groups);
                  }}
                >
                  <X />
                </button>
              )}
            </div>
            <div className="stack-items">
              {group.items.map((token, i) => {
                const colon = token.indexOf(":");
                const slug = token.slice(colon + 1).trim();
                const title =
                  colon < 0 ? slug : token.slice(0, colon).trim() || slug;
                const marked = target && drag?.to?.item === i;
                return (
                  <div
                    key={i}
                    data-item={i}
                    className={"stack-chip" + (marked ? " marked" : "")}
                  >
                    <button {...handle({ group: g, item: i }, title)}>
                      <Logo slug={slug} icons={icons} />
                      <span>{title}</span>
                    </button>
                    <button
                      className="remove"
                      aria-label={"Remove " + title}
                      onClick={() => {
                        group.items.splice(i, 1);
                        commit(groups);
                      }}
                    >
                      <X />
                    </button>
                  </div>
                );
              })}
              {!group.items.length && <small>Drop icons here</small>}
            </div>
            {selected && (
              <Catalog
                icons={icons}
                add={(token) => {
                  group.items.push(token);
                  commit(groups);
                }}
              />
            )}
          </div>
        );
      })}
      <details>
        <summary>Advanced · Edit skills string</summary>
        <label>
          Skills
          <textarea
            rows={3}
            value={value}
            onChange={(e) => {
              undo(value);
              const raw = e.target.value;
              const imported = readStack(raw);
              change(
                imported[0].title && !raw.trimStart().startsWith("--")
                  ? "--Technologies--|" + raw
                  : raw,
              );
            }}
          />
        </label>
        <small>
          Use --Section-- for headings and Title:slug for custom captions.
          Separate entries with |.
        </small>
      </details>
      {drag?.to && (
        <div
          className="stack-ghost"
          style={{ left: drag.x + 10, top: drag.y + 10 }}
        >
          {drag.label}
        </div>
      )}
    </section>
  );
}

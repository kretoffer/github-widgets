// A plain icon list has no sections. Once grouped, every section has a title.
export type Group = { title: string; items: string[] };
export type Position = { group: number; item?: number };

export function readStack(value: string): Group[] {
  const groups: Group[] = [];
  for (const raw of value.split("|")) {
    const token = raw.trim();
    if (!token) continue;
    if (token.startsWith("--") && token.endsWith("--")) {
      const title = token.slice(2, -2).trim();
      if (!title) continue;
      if (groups.length && !groups[0].title) groups[0].title = "Technologies";
      groups.push({ title, items: [] });
    } else {
      if (!groups.length) groups.push({ title: "", items: [] });
      groups[groups.length - 1].items.push(token);
    }
  }
  return groups.length ? groups : [{ title: "", items: [] }];
}
export function writeStack(groups: Group[]) {
  return groups
    .flatMap(({ title, items }) =>
      title.trim() ? ["--" + title.trim() + "--", ...items] : items,
    )
    .join("|");
}

export function move(groups: Group[], from: Position, to: Position) {
  const next = groups.map((g) => ({ ...g, items: [...g.items] }));
  if (from.item === undefined) {
    next.splice(to.group, 0, ...next.splice(from.group, 1));
  } else {
    const target = next[to.group].items;
    const [token] = next[from.group].items.splice(from.item, 1);
    target.splice(to.item ?? target.length, 0, token);
  }
  return next;
}

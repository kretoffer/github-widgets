import { RotateCcw } from "lucide-react";
import type { Id } from "../widgets/shared";
import { widgets, defaults, type Inputs } from "../widgets/registry";
import { Button } from "./ui/button";

export function Settings({
  id,
  values,
  update,
}: {
  id: Id;
  values: Inputs;
  update: (o: Inputs) => void;
}) {
  const fields = widgets[id].fields;
  return (
    <aside className="settings panel">
      <div className="flex items-center justify-between">
        <h2>Customize</h2>
        <Button variant="ghost" size="sm" onClick={() => update(defaults(id))}>
          <RotateCcw />
          Reset
        </Button>
      </div>
      {Object.entries(fields).map(([key, f]) => {
        const value = values[key],
          set = (v: string) => update({ ...values, [key]: v });
        if (
          key === "skills" ||
          (id === "most-used-languages" &&
            ((key === "columns" && values.layout !== "compact") ||
              (key === "center-percent" && values.layout !== "donut")))
        )
          return null;
        if (typeof f.value === "boolean")
          return (
            <label key={key} className="row">
              {f.label}
              <input
                type="checkbox"
                role="switch"
                checked={value === "true"}
                onChange={(e) => set(String(e.target.checked))}
              />
            </label>
          );
        if (f.choices)
          return (
            <label key={key}>
              {f.label}
              <select value={value} onChange={(e) => set(e.target.value)}>
                {f.choices.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
          );
        if (typeof f.value === "number")
          return (
            <div key={key}>
              <label className="row">
                {f.label}
                <input
                  type="number"
                  value={value}
                  min={f.min}
                  max={f.max}
                  step={f.step}
                  onChange={(e) => set(e.target.value)}
                />
              </label>
              {f.max !== undefined && (
                <input
                  aria-label={f.label + " slider"}
                  type="range"
                  min={f.min}
                  max={f.max}
                  step={f.step}
                  value={value}
                  onChange={(e) => set(e.target.value)}
                />
              )}
            </div>
          );
        return (
          <label key={key}>
            {f.label}
            <input
              value={value}
              placeholder={key === "icon-color" ? "#rrggbb" : "Optional"}
              onChange={(e) => set(e.target.value)}
            />
          </label>
        );
      })}
    </aside>
  );
}

"use client";

export function parseChecklistJson(checklistJson?: string): string[] {
  if (!checklistJson) {
    return [];
  }
  try {
    const parsed: unknown = JSON.parse(checklistJson);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter((item): item is string => typeof item === "string");
  } catch {
    return [];
  }
}

export interface SelfChecklistProps {
  items: string[];
  selected: string[];
  onChange: (next: string[]) => void;
  title?: string;
  accent?: "indigo" | "amber";
}

/**
 * Interactive IELTS self-assessment checklist for Writing and Speaking workspaces.
 */
export function SelfChecklist({
  items,
  selected,
  onChange,
  title = "Self-Check Criteria",
  accent = "indigo",
}: SelfChecklistProps) {
  const toggleItem = (item: string) => {
    const isSelected = selected.includes(item);
    const next = items.filter((candidate) =>
      candidate === item ? !isSelected : selected.includes(candidate)
    );
    onChange(next);
  };

  const checkedClasses =
    accent === "amber"
      ? "border-amber-400 bg-amber-50/70 text-amber-950"
      : "border-indigo-400 bg-indigo-50/70 text-indigo-950";

  const checkboxAccent =
    accent === "amber"
      ? "text-amber-600 focus:ring-amber-600"
      : "text-indigo-600 focus:ring-indigo-600";

  return (
    <fieldset className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
      <div className="mb-3 flex items-center justify-between gap-2">
        <legend className="text-sm font-semibold text-slate-900">{title}</legend>
        <span className="text-xs font-medium text-slate-500 tabular-nums">
          {selected.length} / {items.length} checked
        </span>
      </div>

      <div className="space-y-2">
        {items.map((item) => {
          const isChecked = selected.includes(item);
          return (
            <label
              key={item}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition-colors ${
                isChecked
                  ? checkedClasses
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              <input
                type="checkbox"
                value={item}
                checked={isChecked}
                onChange={() => toggleItem(item)}
                className={`mt-0.5 h-4 w-4 rounded border-slate-300 ${checkboxAccent}`}
              />
              <span className="leading-snug">{item}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

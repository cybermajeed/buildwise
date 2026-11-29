import { Link } from "@tanstack/react-router";
import { ArrowLeft, FolderPlus, ArrowRight } from "lucide-react";
import { useMemo, useState, type ComponentType } from "react";
import { toast } from "sonner";
import { Page } from "@/components/site-chrome";
import { inr, upsertItem } from "@/lib/project-store";

export type UnitOption = {
  label: string;
  value: string;
  toBase: (v: number) => number;
};

export const LENGTH_UNITS: UnitOption[] = [
  { label: "m", value: "m", toBase: (v) => v },
  { label: "ft", value: "ft", toBase: (v) => v * 0.3048 },
];

export const THICKNESS_UNITS: UnitOption[] = [
  { label: "m", value: "m", toBase: (v) => v },
  { label: "mm", value: "mm", toBase: (v) => v / 1000 },
  { label: "in", value: "in", toBase: (v) => v * 0.0254 },
  { label: "ft", value: "ft", toBase: (v) => v * 0.3048 },
];

export const AREA_UNITS: UnitOption[] = [
  { label: "m²", value: "m2", toBase: (v) => v },
  { label: "sq.ft", value: "sqft", toBase: (v) => v * 0.092903 },
];

export type Field = {
  key: string;
  label: string;
  type?: "number" | "select";
  unit?: string;
  units?: UnitOption[];
  defaultUnit?: string;
  options?: { label: string; value: string | number }[];
  default: number | string;
  step?: number;
  min?: number;
  helpText?: string;
  visibleWhen?: (values: Record<string, string | number>) => boolean;
  onChangeEffect?: (
    newValue: string | number,
    currentValues: Record<string, string | number>,
  ) => Record<string, string | number>;
};

export type ResultRow = {
  label: string;
  value: string;
  subtext?: string;
  highlight?: boolean;
};

export type ValueAccessor = {
  /** Numeric value converted to base unit (if field has `units`, otherwise raw number). */
  num: (key: string) => number;
  /** Raw numeric value without unit conversion. */
  rawNum: (key: string) => number;
  /** String value (useful for select fields). */
  str: (key: string) => string;
  /** Active unit value for a field. */
  unit: (key: string) => string;
};

export function fmt(n: number, maxDecimals = 2): string {
  if (!Number.isFinite(n)) return "0";
  return n.toLocaleString("en-IN", { maximumFractionDigits: maxDecimals });
}

type Props = {
  title: string;
  description: string;
  icon: ComponentType<{ size?: number }>;
  fields: Field[];
  compute: (get: ValueAccessor) => ResultRow[];
  notes?: string[];
  projectItem?: {
    slug: string;
    label: string;
    summarize: (get: ValueAccessor) => { quantity: string; cost: number };
  };
};

export function CalculatorPage({
  title,
  description,
  icon: Icon,
  fields,
  compute,
  notes,
  projectItem,
}: Props) {
  const [values, setValues] = useState<Record<string, string | number>>(() =>
    Object.fromEntries(fields.map((f) => [f.key, f.default])),
  );

  const [selectedUnits, setSelectedUnits] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      fields
        .filter((f) => f.units && f.units.length > 0)
        .map((f) => [f.key, f.defaultUnit || f.units?.[0]?.value || ""]),
    ),
  );

  const fieldMap = useMemo(() => new Map(fields.map((f) => [f.key, f])), [fields]);

  const accessor = useMemo<ValueAccessor>(
    () => ({
      num: (k: string) => {
        const raw = Number(values[k]) || 0;
        const f = fieldMap.get(k);
        if (!f?.units || f.units.length === 0) return raw;
        const unitVal = selectedUnits[k] || f.defaultUnit || f.units[0]?.value || "";
        const unitDef = f.units.find((u) => u.value === unitVal);
        return unitDef ? unitDef.toBase(raw) : raw;
      },
      rawNum: (k: string) => Number(values[k]) || 0,
      str: (k: string) => String(values[k] ?? ""),
      unit: (k: string) => selectedUnits[k] || fieldMap.get(k)?.defaultUnit || "",
    }),
    [values, selectedUnits, fieldMap],
  );

  const results = useMemo(() => {
    try {
      return compute(accessor);
    } catch {
      return [];
    }
  }, [accessor, compute]);

  const handleFieldChange = (f: Field, newVal: string | number) => {
    setValues((prev) => {
      const updated = { ...prev, [f.key]: newVal };
      if (f.onChangeEffect) {
        return { ...updated, ...f.onChangeEffect(newVal, updated) };
      }
      return updated;
    });
  };

  return (
    <Page>
      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8">
        <Link
          to="/calculators"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#86909c] transition-colors hover:text-black dark:hover:text-white mb-6"
        >
          <ArrowLeft size={14} /> Back to all calculators
        </Link>

        {/* Header */}
        <div className="flex items-start gap-4 pb-8 border-b border-[#e5e7eb] dark:border-zinc-800">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-[#ecffe0] text-black border border-[#00f0a0]">
            <Icon size={26} />
          </span>
          <div className="min-w-0">
            <h1 className="text-3xl sm:text-5xl font-bold font-display text-black dark:text-white tracking-tight">
              {title}
            </h1>
            <p className="mt-2 text-sm text-[#86909c] font-light max-w-2xl">{description}</p>
          </div>
        </div>

        {/* Inputs and Output Cards */}
        <div className="mt-10 grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          {/* Inputs Feature Card */}
          <section className="feature-card border-[#e5e7eb] dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 sm:p-8">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#86909c] font-display">
              Your Input
            </h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {fields.map((f) => {
                if (f.visibleWhen && !f.visibleWhen(values)) return null;

                if (f.type === "select" && f.options) {
                  return (
                    <label key={f.key} className="block">
                      <span className="text-xs font-semibold text-black dark:text-white block mb-1.5 font-display">
                        {f.label}
                      </span>
                      <select
                        value={String(values[f.key] ?? f.default)}
                        onChange={(e) => {
                          const opt = f.options!.find((o) => String(o.value) === e.target.value);
                          handleFieldChange(f, opt ? opt.value : e.target.value);
                        }}
                        className="w-full rounded-full border border-[#e5e7eb] dark:border-zinc-700 bg-[#f2f4f5] dark:bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-black dark:text-white outline-none focus:border-black dark:focus:border-[#00f0a0] focus:bg-white dark:focus:bg-zinc-900 cursor-pointer"
                      >
                        {f.options.map((o) => (
                          <option key={String(o.value)} value={String(o.value)}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                      {f.helpText ? (
                        <span className="mt-1 block text-[11px] text-[#86909c] font-light">
                          {f.helpText}
                        </span>
                      ) : null}
                    </label>
                  );
                }

                const hasUnits = f.units && f.units.length > 0;

                return (
                  <label key={f.key} className="block">
                    <span className="text-xs font-semibold text-black dark:text-white block mb-1.5 font-display">
                      {f.label}
                      {!hasUnits && f.unit ? (
                        <span className="text-[#86909c] font-mono">
                          {" "}
                          ({f.unit === "currency" ? "₹" : f.unit})
                        </span>
                      ) : null}
                    </span>

                    <div className="relative flex items-center rounded-full border border-[#e5e7eb] dark:border-zinc-700 bg-[#f2f4f5] dark:bg-zinc-900 focus-within:border-black dark:focus-within:border-[#00f0a0] focus-within:bg-white dark:focus-within:bg-zinc-900 transition-colors">
                      <input
                        type="number"
                        min={f.min ?? 0}
                        step={f.step ?? 0.01}
                        value={
                          values[f.key] === "" || values[f.key] === undefined
                            ? ""
                            : Number(values[f.key])
                        }
                        onChange={(e) =>
                          handleFieldChange(
                            f,
                            e.target.value === "" ? "" : Math.max(0, Number(e.target.value)),
                          )
                        }
                        className={`w-full bg-transparent px-4 py-2.5 text-sm font-semibold font-mono text-black dark:text-white outline-none ${
                          hasUnits ? "pr-2" : ""
                        }`}
                      />
                      {hasUnits ? (
                        <select
                          aria-label={`${f.label} unit`}
                          value={selectedUnits[f.key] || f.defaultUnit || f.units?.[0]?.value || ""}
                          onChange={(e) =>
                            setSelectedUnits((u) => ({ ...u, [f.key]: e.target.value }))
                          }
                          className="mr-1.5 rounded-full bg-white dark:bg-zinc-800 border border-[#e5e7eb] dark:border-zinc-700 px-2.5 py-1 text-xs font-semibold font-mono text-black dark:text-white outline-none cursor-pointer"
                        >
                          {f.units!.map((u) => (
                            <option key={u.value} value={u.value}>
                              {u.label}
                            </option>
                          ))}
                        </select>
                      ) : null}
                    </div>

                    {f.helpText ? (
                      <span className="mt-1 block text-[11px] text-[#86909c] font-light">
                        {f.helpText}
                      </span>
                    ) : null}
                  </label>
                );
              })}
            </div>
          </section>

          {/* Estimate Breakdown Feature Card */}
          <section className="feature-card border-[#e5e7eb] dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#86909c] font-display">
                Result &amp; Breakdown
              </h2>
              <dl className="mt-6 space-y-3">
                {results.map((r) => (
                  <div
                    key={r.label}
                    className={`flex items-center justify-between gap-4 rounded-2xl px-5 py-3.5 ${
                      r.highlight
                        ? "bg-[#ecffe0] dark:bg-zinc-900 border border-[#00f0a0]/50 text-black dark:text-[#00f0a0]"
                        : "bg-[#f2f4f5] dark:bg-zinc-900 text-black dark:text-white"
                    }`}
                  >
                    <div className="min-w-0">
                      <dt className="text-xs font-semibold opacity-90">{r.label}</dt>
                      {r.subtext ? (
                        <span className="block text-[10px] opacity-65 font-light">{r.subtext}</span>
                      ) : null}
                    </div>
                    <dd
                      className={`text-right font-bold font-mono tabular-nums shrink-0 ${
                        r.highlight ? "text-base sm:text-lg" : "text-sm"
                      }`}
                    >
                      {r.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {projectItem ? (
              <div className="mt-8 pt-6 border-t border-[#e5e7eb] dark:border-zinc-800 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const s = projectItem.summarize(accessor);
                    upsertItem({
                      slug: projectItem.slug,
                      label: projectItem.label,
                      quantity: s.quantity,
                      cost: s.cost,
                    });
                    toast.success(`${projectItem.label} added to your active project`, {
                      description: `${s.quantity} · ${inr(s.cost)}`,
                    });
                  }}
                  className="btn-pill-black cursor-pointer flex-1"
                >
                  <FolderPlus size={15} /> Add to Project BOQ
                </button>
                <Link
                  to="/project"
                  search={{ tab: "boq" }}
                  className="btn-pill-white text-center cursor-pointer"
                >
                  View BOQ <ArrowRight size={13} />
                </Link>
              </div>
            ) : null}
          </section>
        </div>

        {notes && notes.length > 0 && (
          <div className="mt-8 rounded-[24px] bg-[#f2f4f5]/60 dark:bg-zinc-900/60 p-6 border border-[#e5e7eb] dark:border-zinc-800 text-xs text-[#86909c]">
            <h3 className="font-bold text-black dark:text-white uppercase tracking-wider mb-2 font-display">
              IS Standard Civil Engineering Notes:
            </h3>
            <ul className="list-disc list-inside space-y-1">
              {notes.map((n, i) => (
                <li key={i}>{n}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Page>
  );
}

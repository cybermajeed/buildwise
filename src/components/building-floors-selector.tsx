import { useState } from "react";
import { Building2, ChevronDown, ChevronUp, Pencil } from "lucide-react";

interface BuildingFloorsSelectorProps {
  /** Total number of floors (1 = G, 2 = G+1, 3 = G+2, 4 = G+3, etc.) */
  value: number;
  onChange: (floors: number) => void;
  compact?: boolean;
}

const MULTI_STOREY_PRESETS = [
  { label: "G+3", floors: 4 },
  { label: "G+4", floors: 5 },
  { label: "G+5", floors: 6 },
  { label: "G+6", floors: 7 },
  { label: "G+7", floors: 8 },
  { label: "G+8", floors: 9 },
  { label: "G+9", floors: 10 },
  { label: "G+10", floors: 11 },
];

export function BuildingFloorsSelector({
  value,
  onChange,
  compact = false,
}: BuildingFloorsSelectorProps) {
  const isMultiStorey = value > 3;
  const isPresetMulti = MULTI_STOREY_PRESETS.some((p) => p.floors === value);
  const [expanded, setExpanded] = useState(isMultiStorey);
  const [customMode, setCustomMode] = useState(isMultiStorey && !isPresetMulti);
  const [customInput, setCustomInput] = useState(isMultiStorey ? String(value) : "");

  const selectSingle = (floors: number) => {
    setExpanded(false);
    setCustomMode(false);
    onChange(floors);
  };

  const handleMultiToggle = () => {
    const nextExpanded = !expanded;
    setExpanded(nextExpanded);
    if (!isMultiStorey) {
      onChange(4); // Default to G+3 when selecting Multi-Storey
    }
  };

  const handlePresetClick = (floors: number) => {
    setCustomMode(false);
    onChange(floors);
  };

  const handleCustomClick = () => {
    setCustomMode(true);
    const parsed = parseInt(customInput, 10);
    if (!Number.isNaN(parsed) && parsed >= 4) {
      onChange(parsed);
    } else {
      setCustomInput(String(Math.max(4, value)));
      onChange(Math.max(4, value));
    }
  };

  const handleCustomInputChange = (raw: string) => {
    setCustomInput(raw);
    const parsed = parseInt(raw, 10);
    if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= 100) {
      onChange(parsed);
    }
  };

  return (
    <div
      className={`rounded-2xl border border-[#e5e7eb] dark:border-zinc-800 bg-white dark:bg-zinc-950 ${
        compact ? "p-4" : "p-5"
      }`}
    >
      {/* Header */}
      <div className="flex items-center gap-3 pb-3 mb-3 border-b border-[#e5e7eb] dark:border-zinc-800">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#ecffe0] dark:bg-zinc-900 text-black dark:text-[#00f0a0] border border-[#00f0a0]/40">
          <Building2 size={18} />
        </span>
        <div className="min-w-0">
          <div className="text-sm font-bold font-display text-black dark:text-white leading-tight">
            Building Configuration
          </div>
          <div className="text-[11px] text-[#86909c]">Select your building type and floors</div>
        </div>
      </div>

      {/* Primary Options */}
      <div className="space-y-2">
        {[
          { label: "Ground Floor (G)", floors: 1 },
          { label: "Ground + 1 (G+1)", floors: 2 },
          { label: "Ground + 2 (G+2)", floors: 3 },
        ].map((opt) => {
          const active = value === opt.floors && !expanded;
          return (
            <button
              key={opt.floors}
              type="button"
              onClick={() => selectSingle(opt.floors)}
              className={`w-full flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                active
                  ? "border-black dark:border-[#00f0a0] bg-[#ecffe0]/70 dark:bg-zinc-900 text-black dark:text-white font-semibold"
                  : "border-[#e5e7eb] dark:border-zinc-800 bg-[#f2f4f5]/60 dark:bg-zinc-900/50 text-black/80 dark:text-zinc-300 hover:border-black/40 dark:hover:border-zinc-700"
              }`}
            >
              <span
                className={`h-4 w-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                  active
                    ? "border-black dark:border-[#00f0a0]"
                    : "border-zinc-400 dark:border-zinc-600"
                }`}
              >
                {active ? (
                  <span className="h-2 w-2 rounded-full bg-black dark:bg-[#00f0a0]" />
                ) : null}
              </span>
              <span>{opt.label}</span>
            </button>
          );
        })}

        {/* Multi-Storey Building Dropdown Trigger */}
        <button
          type="button"
          onClick={handleMultiToggle}
          className={`w-full flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer ${
            isMultiStorey || expanded
              ? "border-black dark:border-[#00f0a0] bg-[#ecffe0] dark:bg-zinc-900 text-black dark:text-white"
              : "border-[#e5e7eb] dark:border-zinc-800 bg-[#f2f4f5]/60 dark:bg-zinc-900/50 text-black/80 dark:text-zinc-300 hover:border-black/40 dark:hover:border-zinc-700"
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span
              className={`h-4 w-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                isMultiStorey
                  ? "border-black dark:border-[#00f0a0]"
                  : "border-zinc-400 dark:border-zinc-600"
              }`}
            >
              {isMultiStorey ? (
                <span className="h-2 w-2 rounded-full bg-black dark:bg-[#00f0a0]" />
              ) : null}
            </span>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-semibold leading-tight">
                Multi-Storey Building
              </div>
              <div className="text-[11px] text-[#6b7280] dark:text-zinc-400">
                Above G+2 {isMultiStorey ? `· Selected: G+${value - 1} (${value} Floors)` : ""}
              </div>
            </div>
          </div>
          {expanded ? (
            <ChevronUp size={16} className="shrink-0 text-[#6b7280] dark:text-zinc-400" />
          ) : (
            <ChevronDown size={16} className="shrink-0 text-[#6b7280] dark:text-zinc-400" />
          )}
        </button>

        {/* Expandable Multi-Storey Panel */}
        {expanded ? (
          <div className="rounded-xl border border-[#e5e7eb] dark:border-zinc-800 bg-[#f8faf9] dark:bg-zinc-900/70 p-3.5 space-y-3">
            <div className="text-xs font-semibold text-black dark:text-white font-display">
              Select Number of Floors
            </div>

            <div className="flex flex-wrap gap-2">
              {MULTI_STOREY_PRESETS.map((p) => {
                const selected = !customMode && value === p.floors;
                return (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => handlePresetClick(p.floors)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold font-mono transition-all cursor-pointer border ${
                      selected
                        ? "bg-black dark:bg-[#00f0a0] text-white dark:text-black border-black dark:border-[#00f0a0]"
                        : "bg-white dark:bg-zinc-950 text-black dark:text-zinc-300 border-[#e5e7eb] dark:border-zinc-700 hover:border-black dark:hover:border-[#00f0a0]"
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={handleCustomClick}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer border ${
                  customMode
                    ? "bg-black dark:bg-[#00f0a0] text-white dark:text-black border-black dark:border-[#00f0a0]"
                    : "bg-white dark:bg-zinc-950 text-black dark:text-zinc-300 border-[#e5e7eb] dark:border-zinc-700 hover:border-black dark:hover:border-[#00f0a0]"
                }`}
              >
                <Pencil size={11} /> Custom
              </button>
            </div>

            {customMode ? (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-[#e5e7eb] dark:border-zinc-800 bg-white dark:bg-zinc-950 px-3.5 py-2.5">
                <div>
                  <div className="text-xs font-semibold text-black dark:text-white">
                    Custom Floor Count
                  </div>
                  <div className="text-[11px] text-[#86909c]">Total floors (e.g. 5 = G+4)</div>
                </div>
                <input
                  type="number"
                  min={1}
                  max={100}
                  step={1}
                  placeholder="e.g. 5"
                  value={customInput}
                  onChange={(e) => handleCustomInputChange(e.target.value)}
                  className="w-24 rounded-full border border-[#e5e7eb] dark:border-zinc-700 bg-[#f2f4f5] dark:bg-zinc-900 px-3 py-1.5 text-center text-xs font-bold font-mono text-black dark:text-white outline-none focus:border-black dark:focus:border-[#00f0a0]"
                />
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

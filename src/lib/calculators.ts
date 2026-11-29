import { Blocks, Layers, Package, PaintRoller, Grid3x3, Ruler } from "lucide-react";

export const calculators = [
  {
    slug: "brick",
    to: "/calculators/brick",
    title: "Brick Calculator",
    short: "Number of bricks, mortar volume and cost for any wall area.",
    icon: Blocks,
  },
  {
    slug: "concrete",
    to: "/calculators/concrete",
    title: "Concrete Calculator",
    short: "Wet and dry volume with cement, sand and aggregate split by mix.",
    icon: Layers,
  },
  {
    slug: "cement",
    to: "/calculators/cement",
    title: "Cement Calculator",
    short: "Cement bags and sand required for plastering work.",
    icon: Package,
  },
  {
    slug: "paint",
    to: "/calculators/paint",
    title: "Paint Calculator",
    short: "Litres of paint per coat for interior or exterior surfaces.",
    icon: PaintRoller,
  },
  {
    slug: "tile",
    to: "/calculators/tile",
    title: "Tile Calculator",
    short: "Tile count including wastage for floors and walls.",
    icon: Grid3x3,
  },
  {
    slug: "steel",
    to: "/calculators/steel",
    title: "Steel Calculator",
    short: "Reinforcement bar weight and cost from diameter and length.",
    icon: Ruler,
  },
] as const;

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

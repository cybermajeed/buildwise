import { createFileRoute } from "@tanstack/react-router";
import { Layers } from "lucide-react";
import { CalculatorPage } from "@/components/calculator-page";
import { LENGTH_UNITS, THICKNESS_UNITS, fmt, type ValueAccessor } from "@/lib/calculators";
import { useMaterialStore } from "@/lib/material-store";
import { inr } from "@/lib/project-store";

export const Route = createFileRoute("/calculators/concrete")({
  head: () => ({
    meta: [
      { title: "Concrete Calculator — BuildWise" },
      {
        name: "description",
        content:
          "Calculate concrete volume, cement bags, sand, coarse aggregate and total cost for slabs, footings, columns and beams.",
      },
      { property: "og:title", content: "Concrete Calculator — BuildWise" },
      {
        property: "og:description",
        content: "Cement, sand, aggregate and cost for M10, M15, M20, M25 concrete grades.",
      },
    ],
  }),
  component: ConcreteCalculatorRoute,
});

const GRADE_RATIOS: Record<string, [number, number, number]> = {
  M10: [1, 3, 6],
  M15: [1, 2, 4],
  M20: [1, 1.5, 3],
  M25: [1, 1, 2],
};

const WORK_PRESETS: Record<string, { length: number; width: number; depth: number }> = {
  slab: { length: 10, width: 8, depth: 0.15 },
  footing: { length: 1.5, width: 1.5, depth: 0.45 },
  column: { length: 0.3, width: 0.3, depth: 3.0 },
  beam: { length: 4.0, width: 0.23, depth: 0.45 },
  plinth: { length: 10, width: 8, depth: 0.1 },
};

function ConcreteCalculatorRoute() {
  const { prices } = useMaterialStore();
  const rateCement = prices.find((p) => p.id === "cement")?.currentPrice ?? 385;
  const rateSandCft = prices.find((p) => p.id === "sand")?.currentPrice ?? 55;
  const rateAggCft = prices.find((p) => p.id === "aggregate")?.currentPrice ?? 45;

  const calc = (get: ValueAccessor) => {
    const wet = get.num("length") * get.num("width") * get.num("depth");
    const dry = wet * 1.54;
    const grade = get.str("grade");
    const [cPart, sPart, aPart] = GRADE_RATIOS[grade] || [
      get.num("cement"),
      get.num("sand"),
      get.num("agg"),
    ];
    const parts = cPart + sPart + aPart;

    const cementVol = parts ? (dry * cPart) / parts : 0;
    const bags = Math.ceil(cementVol / 0.0347);
    const sandM3 = parts ? (dry * sPart) / parts : 0;
    const aggM3 = parts ? (dry * aPart) / parts : 0;
    const sandCft = sandM3 * 35.3147;
    const aggCft = aggM3 * 35.3147;

    const cementRate = get.num("cementRate");
    const totalCost = bags * cementRate + sandCft * rateSandCft + aggCft * rateAggCft;

    return { wet, dry, bags, sandM3, sandCft, aggM3, aggCft, totalCost };
  };

  return (
    <CalculatorPage
      title="Concrete Calculator"
      description="Select concrete work type and IS grade to estimate cement bags, sand, aggregate and total cost."
      icon={Layers}
      fields={[
        {
          key: "workType",
          label: "Concrete Work",
          type: "select",
          default: "slab",
          options: [
            { label: "Slab", value: "slab" },
            { label: "Footing", value: "footing" },
            { label: "Column", value: "column" },
            { label: "Beam", value: "beam" },
            { label: "Plinth / PCC", value: "plinth" },
          ],
          onChangeEffect: (val) => {
            const p = WORK_PRESETS[String(val)];
            return p ? { length: p.length, width: p.width, depth: p.depth } : {};
          },
        },
        {
          key: "grade",
          label: "Concrete Grade",
          type: "select",
          default: "M20",
          options: [
            { label: "M10 (1 : 3 : 6) — Levelling / PCC", value: "M10" },
            { label: "M15 (1 : 2 : 4) — Flooring / Foundation", value: "M15" },
            { label: "M20 (1 : 1.5 : 3) — RCC Slabs & Beams", value: "M20" },
            { label: "M25 (1 : 1 : 2) — Heavy RCC / Columns", value: "M25" },
            { label: "Custom Mix Ratio", value: "custom" },
          ],
          onChangeEffect: (val) => {
            const r = GRADE_RATIOS[String(val)];
            return r ? { cement: r[0], sand: r[1], agg: r[2] } : {};
          },
        },
        {
          key: "length",
          label: "Length",
          default: 10,
          defaultUnit: "m",
          units: LENGTH_UNITS,
        },
        {
          key: "width",
          label: "Width",
          default: 8,
          defaultUnit: "m",
          units: LENGTH_UNITS,
        },
        {
          key: "depth",
          label: "Thickness / Depth",
          default: 0.15,
          defaultUnit: "m",
          units: THICKNESS_UNITS,
        },
        {
          key: "cement",
          label: "Mix Part — Cement",
          default: 1,
          step: 0.5,
          visibleWhen: (vals) => vals.grade === "custom",
        },
        {
          key: "sand",
          label: "Mix Part — Sand",
          default: 1.5,
          step: 0.5,
          visibleWhen: (vals) => vals.grade === "custom",
        },
        {
          key: "agg",
          label: "Mix Part — Aggregate",
          default: 3,
          step: 0.5,
          visibleWhen: (vals) => vals.grade === "custom",
        },
        {
          key: "cementRate",
          label: "Rate per Cement Bag",
          unit: "currency",
          default: rateCement,
          step: 10,
          helpText: `Sand ${inr(rateSandCft)}/cft · Aggregate ${inr(rateAggCft)}/cft`,
        },
      ]}
      compute={(get) => {
        const r = calc(get);
        return [
          {
            label: "Concrete Volume",
            value: `${fmt(r.wet)} m³`,
            subtext: `Dry volume: ${fmt(r.dry)} m³ (1.54× factor)`,
          },
          {
            label: "Cement",
            value: `${fmt(r.bags, 0)} bags`,
            subtext: "50 kg standard bags",
          },
          {
            label: "Sand",
            value: `${fmt(r.sandM3)} m³`,
            subtext: `${fmt(r.sandCft, 0)} cft`,
          },
          {
            label: "Coarse Aggregate",
            value: `${fmt(r.aggM3)} m³`,
            subtext: `${fmt(r.aggCft, 0)} cft`,
          },
          {
            label: "Total Estimated Cost",
            value: inr(r.totalCost),
            subtext: "Cement + sand + aggregate",
            highlight: true,
          },
        ];
      }}
      projectItem={{
        slug: "concrete",
        label: "Concrete (Cement, Sand & Aggregate)",
        summarize: (get) => {
          const r = calc(get);
          return {
            quantity: `${fmt(r.wet)} m³ (${r.bags} Bags)`,
            cost: r.totalCost,
          };
        },
      }}
      notes={[
        "Dry volume uses the standard IS 456 bulking factor of 1.54.",
        "One 50 kg cement bag occupies 0.0347 m³ (1.226 cft).",
        "Nominal mix grades: M10 (1:3:6), M15 (1:2:4), M20 (1:1.5:3), M25 (1:1:2).",
      ]}
    />
  );
}

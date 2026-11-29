import { createFileRoute } from "@tanstack/react-router";
import { Package } from "lucide-react";
import { CalculatorPage } from "@/components/calculator-page";
import { AREA_UNITS, LENGTH_UNITS, fmt, type ValueAccessor } from "@/lib/calculators";
import { useMaterialStore } from "@/lib/material-store";
import { inr } from "@/lib/project-store";

export const Route = createFileRoute("/calculators/cement")({
  head: () => ({
    meta: [
      { title: "Cement / Plaster Calculator — BuildWise" },
      {
        name: "description",
        content:
          "Calculate cement bags, sand quantity and cost for internal walls, external walls, or ceiling plastering.",
      },
      { property: "og:title", content: "Cement / Plaster Calculator — BuildWise" },
      {
        property: "og:description",
        content: "Plastering cement bags, sand quantity and total cost.",
      },
    ],
  }),
  component: CementCalculatorRoute,
});

const PLASTER_PRESETS: Record<string, { thickness: number; ratio: string }> = {
  internal: { thickness: 12, ratio: "1:6" },
  external: { thickness: 15, ratio: "1:4" },
  ceiling: { thickness: 6, ratio: "1:4" },
};

function CementCalculatorRoute() {
  const { prices } = useMaterialStore();
  const rateCement = prices.find((p) => p.id === "cement")?.currentPrice ?? 385;
  const rateSandCft = prices.find((p) => p.id === "sand")?.currentPrice ?? 55;

  const calc = (get: ValueAccessor) => {
    const areaM2 =
      get.str("inputMode") === "dims" ? get.num("length") * get.num("height") : get.num("area");
    const thicknessM = get.num("thickness") / 1000;
    const wet = areaM2 * thicknessM;
    const dry = wet * 1.33;

    const sandPart = Number(get.str("ratio").split(":")[1]) || 6;
    const parts = 1 + sandPart;
    const cementVol = dry * (1 / parts);
    const bags = Math.ceil(cementVol / 0.0347);
    const sandM3 = dry * (sandPart / parts);
    const sandCft = sandM3 * 35.3147;

    const cementRate = get.num("cementRate");
    const totalCost = bags * cementRate + sandCft * rateSandCft;

    return { areaM2, wet, dry, bags, sandM3, sandCft, totalCost };
  };

  return (
    <CalculatorPage
      title="Cement / Plaster Calculator"
      description="Select internal wall, external wall, or ceiling and enter dimensions to get cement bags, sand, and total cost."
      icon={Package}
      fields={[
        {
          key: "plasterType",
          label: "Plaster Surface Type",
          type: "select",
          default: "internal",
          options: [
            { label: "Internal Wall (12 mm, 1:6)", value: "internal" },
            { label: "External Wall (15 mm, 1:4)", value: "external" },
            { label: "Ceiling (6 mm, 1:4)", value: "ceiling" },
          ],
          onChangeEffect: (val) => {
            const p = PLASTER_PRESETS[String(val)];
            return p ? { thickness: p.thickness, ratio: p.ratio } : {};
          },
          helpText: "Auto-selects standard IS plaster thickness & mix",
        },
        {
          key: "inputMode",
          label: "Dimension Input Mode",
          type: "select",
          default: "area",
          options: [
            { label: "Enter Total Area", value: "area" },
            { label: "Enter Length × Height / Width", value: "dims" },
          ],
        },
        {
          key: "area",
          label: "Plaster Area",
          default: 100,
          defaultUnit: "m2",
          units: AREA_UNITS,
          visibleWhen: (vals) => vals.inputMode === "area",
        },
        {
          key: "length",
          label: "Length",
          default: 10,
          defaultUnit: "m",
          units: LENGTH_UNITS,
          visibleWhen: (vals) => vals.inputMode === "dims",
        },
        {
          key: "height",
          label: "Height / Width",
          default: 3,
          defaultUnit: "m",
          units: LENGTH_UNITS,
          visibleWhen: (vals) => vals.inputMode === "dims",
        },
        {
          key: "thickness",
          label: "Plaster Thickness",
          unit: "mm",
          default: 12,
          step: 1,
        },
        {
          key: "ratio",
          label: "Mortar Ratio (Cement : Sand)",
          type: "select",
          default: "1:6",
          options: [
            { label: "1 : 3 (Rich Mix)", value: "1:3" },
            { label: "1 : 4 (External / Ceiling)", value: "1:4" },
            { label: "1 : 5 (Medium)", value: "1:5" },
            { label: "1 : 6 (Internal Wall)", value: "1:6" },
          ],
        },
        {
          key: "cementRate",
          label: "Rate per Cement Bag",
          unit: "currency",
          default: rateCement,
          step: 10,
          helpText: `Sand rate: ${inr(rateSandCft)}/cft`,
        },
      ]}
      compute={(get) => {
        const r = calc(get);
        return [
          {
            label: "Plaster Area",
            value: `${fmt(r.areaM2)} m²`,
            subtext: `${fmt(r.areaM2 * 10.7639, 1)} sq.ft`,
          },
          {
            label: "Dry Mortar Volume",
            value: `${fmt(r.dry)} m³`,
            subtext: `Wet volume: ${fmt(r.wet)} m³ (1.33× factor)`,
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
            label: "Total Estimated Cost",
            value: inr(r.totalCost),
            subtext: "Cement + sand",
            highlight: true,
          },
        ];
      }}
      projectItem={{
        slug: "cement",
        label: "Cement Plastering",
        summarize: (get) => {
          const r = calc(get);
          return { quantity: `${fmt(r.bags, 0)} Bags`, cost: r.totalCost };
        },
      }}
      notes={[
        "Dry mortar volume uses a 1.33 bulking factor for plastering.",
        "Standard IS plaster thicknesses: 12 mm for internal walls, 15 mm for external walls, 6 mm for ceilings.",
      ]}
    />
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { Ruler } from "lucide-react";
import { CalculatorPage } from "@/components/calculator-page";
import { LENGTH_UNITS, fmt, type ValueAccessor } from "@/lib/calculators";
import { useMaterialStore } from "@/lib/material-store";
import { inr } from "@/lib/project-store";

export const Route = createFileRoute("/calculators/steel")({
  head: () => ({
    meta: [
      { title: "Steel Calculator — BuildWise" },
      {
        name: "description",
        content:
          "Calculate reinforcement steel weight in kg and tonnes from bar diameter, length, and number of bars, plus cost.",
      },
      { property: "og:title", content: "Steel Calculator — BuildWise" },
      {
        property: "og:description",
        content: "Rebar weight and cost using the IS standard D²/162 formula.",
      },
    ],
  }),
  component: SteelCalculatorRoute,
});

function SteelCalculatorRoute() {
  const { prices } = useMaterialStore();
  const rateSteel = prices.find((p) => p.id === "steel")?.currentPrice ?? 68;

  const calc = (get: ValueAccessor) => {
    const dia = Number(get.str("dia")) || 12;
    const lenM = get.num("len");
    const count = get.num("count");
    const wastage = get.num("wastage");

    const perM = (dia * dia) / 162;
    const totalLen = lenM * count;
    const baseWeight = perM * totalLen;
    const totalWeight = baseWeight * (1 + wastage / 100);
    const totalCost = totalWeight * get.num("rate");

    return { dia, perM, totalLen, baseWeight, totalWeight, totalCost };
  };

  return (
    <CalculatorPage
      title="Steel Calculator"
      description="Select bar diameter, length and number of bars to calculate reinforcement steel weight and cost."
      icon={Ruler}
      fields={[
        {
          key: "dia",
          label: "Bar Diameter",
          type: "select",
          default: 12,
          options: [
            { label: "8 mm (Stirrups / Slabs)", value: 8 },
            { label: "10 mm (Slabs / Distribution)", value: 10 },
            { label: "12 mm (Beams / Columns)", value: 12 },
            { label: "16 mm (Main Beams / Columns)", value: 16 },
            { label: "20 mm (Heavy Columns / Footings)", value: 20 },
            { label: "25 mm (Structural)", value: 25 },
            { label: "32 mm (Heavy Structural)", value: 32 },
          ],
          helpText: "Standard Fe500D TMT bar sizes",
        },
        {
          key: "len",
          label: "Length per Bar",
          default: 10,
          defaultUnit: "m",
          units: LENGTH_UNITS,
          helpText: "Standard full TMT bar length is 12 m (~40 ft)",
        },
        {
          key: "count",
          label: "Number of Bars",
          default: 10,
          step: 1,
        },
        {
          key: "wastage",
          label: "Cutting & Lap Wastage",
          unit: "%",
          default: 3,
          step: 1,
        },
        {
          key: "rate",
          label: "Rate per kg",
          unit: "currency",
          default: rateSteel,
          step: 1,
        },
      ]}
      compute={(get) => {
        const r = calc(get);
        return [
          {
            label: "Unit Weight",
            value: `${fmt(r.perM, 3)} kg/m`,
            subtext: `${r.dia} mm bar (D² / 162)`,
          },
          {
            label: "Total Length",
            value: `${fmt(r.totalLen)} m`,
            subtext: `${fmt(r.totalLen * 3.28084, 1)} ft`,
          },
          {
            label: "Total Weight",
            value: `${fmt(r.totalWeight, 1)} kg`,
            subtext: `${fmt(r.totalWeight / 1000, 3)} tonnes`,
          },
          {
            label: "Total Estimated Cost",
            value: inr(r.totalCost),
            subtext: `${fmt(r.totalWeight, 1)} kg @ ${inr(get.num("rate"))}/kg`,
            highlight: true,
          },
        ];
      }}
      projectItem={{
        slug: "steel",
        label: "Reinforcement Steel",
        summarize: (get) => {
          const r = calc(get);
          return { quantity: `${fmt(r.totalWeight, 1)} kg`, cost: r.totalCost };
        },
      }}
      notes={[
        "Unit weight uses the standard IS 1786 D² / 162 formula (for steel density 7,850 kg/m³).",
        "3%–5% wastage accounts for cutting off-cuts, lapping, hooks, and stirrup bends.",
      ]}
    />
  );
}

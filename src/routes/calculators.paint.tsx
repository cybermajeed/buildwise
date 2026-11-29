import { createFileRoute } from "@tanstack/react-router";
import { PaintRoller } from "lucide-react";
import {
  AREA_UNITS,
  CalculatorPage,
  LENGTH_UNITS,
  fmt,
  type ValueAccessor,
} from "@/components/calculator-page";
import { inr } from "@/lib/project-store";

export const Route = createFileRoute("/calculators/paint")({
  head: () => ({
    meta: [
      { title: "Paint Calculator — BuildWise" },
      {
        name: "description",
        content:
          "Estimate litres of paint and total cost for interior or exterior rooms from room dimensions and number of coats.",
      },
      { property: "og:title", content: "Paint Calculator — BuildWise" },
      {
        property: "og:description",
        content: "Litres of interior or exterior paint, coats and total cost.",
      },
    ],
  }),
  component: PaintCalculatorRoute,
});

function PaintCalculatorRoute() {
  const calc = (get: ValueAccessor) => {
    const l = get.num("length");
    const w = get.num("width");
    const h = get.num("height");
    const paintType = get.str("paintType");

    // Interior: 4 walls + ceiling; Exterior: 4 exterior walls
    const wallArea = 2 * (l + w) * h;
    const ceilingArea = paintType === "interior" ? l * w : 0;
    const grossArea = wallArea + ceilingArea;

    const openingsM2 = get.num("openings");
    const netArea = Math.max(grossArea - openingsM2, 0);
    const coats = get.num("coats") || 1;
    const coverage = get.num("coverage") || 1;

    const litresExact = (netArea * coats) / coverage;
    const litresToBuy = Math.ceil(litresExact);
    const totalCost = litresToBuy * get.num("rate");

    return { grossArea, netArea, coats, litresExact, litresToBuy, totalCost };
  };

  return (
    <CalculatorPage
      title="Paint Calculator"
      description="Enter room dimensions, choose interior or exterior paint and number of coats to calculate paint quantity and cost."
      icon={PaintRoller}
      fields={[
        {
          key: "length",
          label: "Room Length",
          default: 5,
          defaultUnit: "m",
          units: LENGTH_UNITS,
        },
        {
          key: "width",
          label: "Room Width",
          default: 4,
          defaultUnit: "m",
          units: LENGTH_UNITS,
        },
        {
          key: "height",
          label: "Wall Height",
          default: 3,
          defaultUnit: "m",
          units: LENGTH_UNITS,
        },
        {
          key: "paintType",
          label: "Paint Type",
          type: "select",
          default: "interior",
          options: [
            { label: "Interior (Walls + Ceiling)", value: "interior" },
            { label: "Exterior (4 Exterior Walls)", value: "exterior" },
          ],
          onChangeEffect: (val) =>
            val === "exterior"
              ? { coverage: 8.5, rate: 380 }
              : { coverage: 10, rate: 320 },
        },
        {
          key: "coats",
          label: "Number of Coats",
          default: 2,
          step: 1,
          min: 1,
        },
        {
          key: "openings",
          label: "Doors & Windows Area",
          default: 3.5,
          defaultUnit: "m2",
          units: AREA_UNITS,
          helpText: "Deducted from total wall area (~3.5 m² = 1 door + 1 window)",
        },
        {
          key: "coverage",
          label: "Coverage per Litre",
          unit: "m²/L",
          default: 10,
          step: 0.5,
        },
        {
          key: "rate",
          label: "Rate per Litre",
          unit: "currency",
          default: 320,
          step: 10,
        },
      ]}
      compute={(get) => {
        const r = calc(get);
        return [
          {
            label: "Net Paintable Area",
            value: `${fmt(r.netArea)} m²`,
            subtext: `${fmt(r.netArea * 10.7639, 1)} sq.ft · ${r.coats} coat(s)`,
          },
          {
            label: "Total Coat Area",
            value: `${fmt(r.netArea * r.coats)} m²`,
          },
          {
            label: "Paint Required",
            value: `${fmt(r.litresExact, 1)} L`,
            subtext: `Buy ${fmt(r.litresToBuy, 0)} L (rounded up)`,
          },
          {
            label: "Total Estimated Cost",
            value: inr(r.totalCost),
            subtext: `Based on ${fmt(r.litresToBuy, 0)} L @ ${inr(get.num("rate"))}/L`,
            highlight: true,
          },
        ];
      }}
      projectItem={{
        slug: "paint",
        label: "Paint",
        summarize: (get) => {
          const r = calc(get);
          return { quantity: `${fmt(r.litresToBuy, 0)} L`, cost: r.totalCost };
        },
      }}
      notes={[
        "Interior calculation includes 4 walls plus the ceiling; Exterior covers the 4 outer walls.",
        "Typical emulsion coverage is 9–12 m²/L per coat for interior and 8–9 m²/L for textured exterior.",
        "Fresh plaster absorbs more paint — apply 1 coat of primer before finishing coats.",
      ]}
    />
  );
}

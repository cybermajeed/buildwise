import { createFileRoute } from "@tanstack/react-router";
import { Blocks } from "lucide-react";
import { CalculatorPage } from "@/components/calculator-page";
import { LENGTH_UNITS, THICKNESS_UNITS, fmt, type ValueAccessor } from "@/lib/calculators";
import { useMaterialStore } from "@/lib/material-store";
import { inr } from "@/lib/project-store";

export const Route = createFileRoute("/calculators/brick")({
  head: () => ({
    meta: [
      { title: "Brick Calculator — BuildWise" },
      {
        name: "description",
        content:
          "Calculate the number of bricks, mortar cement, mortar sand, and total brickwork cost from wall dimensions and openings.",
      },
      { property: "og:title", content: "Brick Calculator — BuildWise" },
      {
        property: "og:description",
        content:
          "Bricks, mortar cement, sand and total cost for any wall with door/window deductions.",
      },
    ],
  }),
  component: BrickCalculatorRoute,
});

function BrickCalculatorRoute() {
  const { prices } = useMaterialStore();
  const rateBrick = prices.find((p) => p.id === "bricks")?.currentPrice ?? 9;
  const rateCement = prices.find((p) => p.id === "cement")?.currentPrice ?? 385;
  const rateSandCft = prices.find((p) => p.id === "sand")?.currentPrice ?? 55;

  const calc = (get: ValueAccessor) => {
    const lengthM = get.num("length");
    const heightM = get.num("height");
    const wallType = get.str("wallType");
    const thicknessM =
      wallType === "9in" ? 0.23 : wallType === "4.5in" ? 0.115 : get.num("customThickness");

    const doors = get.num("doors");
    const windows = get.num("windows");
    const grossArea = lengthM * heightM;
    // Standard Indian door: 3' x 7' (~1.95 m²), standard window: 4' x 4' (~1.49 m²)
    const openingArea = doors * 1.95 + windows * 1.49;
    const netArea = Math.max(grossArea - openingArea, 0);
    const volume = netArea * thicknessM;

    const brickWithMortar = 0.2 * 0.1 * 0.1; // 190x90x90 mm + 10mm joint
    const baseBricks = volume / brickWithMortar;
    const bricks = Math.ceil(baseBricks * (1 + get.num("wastage") / 100));

    // Wet mortar ~30% of brickwork volume; dry mortar = wet * 1.33
    const wetMortar = volume * 0.3;
    const dryMortar = wetMortar * 1.33;
    const sandPart = get.str("mortarRatio") === "1:4" ? 4 : 6;
    const totalParts = 1 + sandPart;

    const cementVol = dryMortar * (1 / totalParts);
    const cementBags = Math.ceil(cementVol / 0.0347);
    const sandM3 = dryMortar * (sandPart / totalParts);
    const sandCft = sandM3 * 35.3147;

    const brickRate = get.num("brickRate");
    const totalCost = bricks * brickRate + cementBags * rateCement + sandCft * rateSandCft;

    return { netArea, volume, bricks, wetMortar, cementBags, sandM3, sandCft, totalCost };
  };

  return (
    <CalculatorPage
      title="Brick Calculator"
      description="Estimate bricks, mortar cement, sand, and total cost for external or internal walls with door and window deductions."
      icon={Blocks}
      fields={[
        {
          key: "length",
          label: "Wall Length",
          default: 20,
          defaultUnit: "ft",
          units: LENGTH_UNITS,
        },
        {
          key: "height",
          label: "Wall Height",
          default: 10,
          defaultUnit: "ft",
          units: LENGTH_UNITS,
        },
        {
          key: "wallType",
          label: "Wall Type",
          type: "select",
          default: "9in",
          options: [
            { label: '9" External Wall (0.23 m)', value: "9in" },
            { label: '4.5" Internal Partition (0.115 m)', value: "4.5in" },
            { label: "Custom Thickness", value: "custom" },
          ],
          helpText: "Conventional Indian brick wall presets",
        },
        {
          key: "customThickness",
          label: "Custom Wall Thickness",
          default: 0.23,
          defaultUnit: "m",
          units: THICKNESS_UNITS,
          visibleWhen: (vals) => vals.wallType === "custom",
        },
        {
          key: "doors",
          label: "Number of Doors",
          default: 1,
          step: 1,
          helpText: "Deducts ~21 sq.ft (1.95 m²) per door",
        },
        {
          key: "windows",
          label: "Number of Windows",
          default: 1,
          step: 1,
          helpText: "Deducts ~16 sq.ft (1.49 m²) per window",
        },
        {
          key: "mortarRatio",
          label: "Mortar Mix Ratio",
          type: "select",
          default: "1:6",
          options: [
            { label: "1:6 (Standard Brickwork)", value: "1:6" },
            { label: "1:4 (High Strength / Partition)", value: "1:4" },
          ],
        },
        {
          key: "wastage",
          label: "Wastage",
          unit: "%",
          default: 5,
          step: 1,
        },
        {
          key: "brickRate",
          label: "Rate per Brick",
          unit: "currency",
          default: rateBrick,
          step: 0.5,
          helpText: `Cement ${inr(rateCement)}/bag · Sand ${inr(rateSandCft)}/cft`,
        },
      ]}
      compute={(get) => {
        const r = calc(get);
        return [
          {
            label: "Net Wall Area",
            value: `${fmt(r.netArea * 10.7639, 1)} sq.ft`,
            subtext: `${fmt(r.netArea)} m² · Volume ${fmt(r.volume)} m³`,
          },
          {
            label: "Bricks Required",
            value: `${fmt(r.bricks, 0)} nos`,
            subtext: `Includes ${get.num("wastage")}% wastage`,
          },
          {
            label: "Mortar Cement",
            value: `${fmt(r.cementBags, 0)} bags`,
            subtext: `50 kg bags · Wet mortar ${fmt(r.wetMortar)} m³`,
          },
          {
            label: "Mortar Sand",
            value: `${fmt(r.sandM3)} m³`,
            subtext: `${fmt(r.sandCft, 0)} cft`,
          },
          {
            label: "Total Estimated Cost",
            value: inr(r.totalCost),
            subtext: "Bricks + mortar cement + sand",
            highlight: true,
          },
        ];
      }}
      projectItem={{
        slug: "brick",
        label: "Brickwork (Bricks + Mortar)",
        summarize: (get) => {
          const r = calc(get);
          return {
            quantity: `${fmt(r.bricks, 0)} Nos · ${r.cementBags} Bags`,
            cost: r.totalCost,
          };
        },
      }}
      notes={[
        "Based on IS standard 190 × 90 × 90 mm modular bricks with 10 mm mortar joints (500 bricks per m³).",
        "Standard openings deducted: 1.95 m² (3' × 7') per door and 1.49 m² (4' × 4') per window.",
        "Mortar volume is 30% of net brickwork volume with a 1.33 dry-to-wet bulking factor.",
      ]}
    />
  );
}

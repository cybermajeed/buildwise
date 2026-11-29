import { createFileRoute } from "@tanstack/react-router";
import { Grid3x3 } from "lucide-react";
import { CalculatorPage } from "@/components/calculator-page";
import { LENGTH_UNITS, fmt, type ValueAccessor } from "@/lib/calculators";
import { inr } from "@/lib/project-store";

export const Route = createFileRoute("/calculators/tile")({
  head: () => ({
    meta: [
      { title: "Tile Calculator — BuildWise" },
      {
        name: "description",
        content:
          "Calculate how many tiles, boxes, and total cost you need for a floor or wall area, including wastage.",
      },
      { property: "og:title", content: "Tile Calculator — BuildWise" },
      {
        property: "og:description",
        content: "Tile count, boxes and cost for floors and walls with wastage allowance.",
      },
    ],
  }),
  component: TileCalculatorRoute,
});

const TILE_PRESETS: Record<string, { w: number; h: number; perBox: number; rate: number }> = {
  "600x600": { w: 600, h: 600, perBox: 4, rate: 110 },
  "800x800": { w: 800, h: 800, perBox: 3, rate: 210 },
  "1200x600": { w: 1200, h: 600, perBox: 2, rate: 280 },
  "300x300": { w: 300, h: 300, perBox: 11, rate: 35 },
  "300x450": { w: 300, h: 450, perBox: 6, rate: 55 },
};

function TileCalculatorRoute() {
  const calc = (get: ValueAccessor) => {
    const area = get.num("length") * get.num("width");
    const preset = TILE_PRESETS[get.str("tileSize")];
    const tw = preset ? preset.w : get.num("tw");
    const th = preset ? preset.h : get.num("th");
    const tileArea = (tw / 1000) * (th / 1000);
    const wastage = get.num("wastage");
    const tiles = tileArea > 0 ? Math.ceil((area / tileArea) * (1 + wastage / 100)) : 0;
    const perBox = Math.max(get.num("perBox"), 1);
    const boxes = Math.ceil(tiles / perBox);
    const totalCost = tiles * get.num("rate");

    return { area, tileArea, tiles, boxes, perBox, wastage, totalCost };
  };

  return (
    <CalculatorPage
      title="Tile Calculator"
      description="Enter room dimensions and tile size to calculate the exact number of tiles, boxes, and total cost."
      icon={Grid3x3}
      fields={[
        {
          key: "length",
          label: "Area Length",
          default: 5,
          defaultUnit: "m",
          units: LENGTH_UNITS,
        },
        {
          key: "width",
          label: "Area Width",
          default: 4,
          defaultUnit: "m",
          units: LENGTH_UNITS,
        },
        {
          key: "tileSize",
          label: "Tile Size",
          type: "select",
          default: "600x600",
          options: [
            { label: "600 × 600 mm (2×2 ft)", value: "600x600" },
            { label: "800 × 800 mm (2.6×2.6 ft)", value: "800x800" },
            { label: "1200 × 600 mm (4×2 ft)", value: "1200x600" },
            { label: "300 × 300 mm (1×1 ft)", value: "300x300" },
            { label: "300 × 450 mm (Wall Tile)", value: "300x450" },
            { label: "Custom Size", value: "custom" },
          ],
          onChangeEffect: (val) => {
            const p = TILE_PRESETS[String(val)];
            return p ? { tw: p.w, th: p.h, perBox: p.perBox, rate: p.rate } : {};
          },
        },
        {
          key: "tw",
          label: "Tile Width",
          unit: "mm",
          default: 600,
          step: 10,
          visibleWhen: (vals) => vals.tileSize === "custom",
        },
        {
          key: "th",
          label: "Tile Height",
          unit: "mm",
          default: 600,
          step: 10,
          visibleWhen: (vals) => vals.tileSize === "custom",
        },
        {
          key: "wastage",
          label: "Wastage",
          unit: "%",
          default: 10,
          step: 1,
          helpText: "10% recommended for edge cuts & breakage",
        },
        {
          key: "perBox",
          label: "Tiles per Box",
          default: 4,
          step: 1,
          min: 1,
        },
        {
          key: "rate",
          label: "Rate per Tile",
          unit: "currency",
          default: 110,
          step: 5,
        },
      ]}
      compute={(get) => {
        const r = calc(get);
        return [
          {
            label: "Floor / Wall Area",
            value: `${fmt(r.area)} m²`,
            subtext: `${fmt(r.area * 10.7639, 1)} sq.ft · Tile area ${fmt(r.tileArea, 3)} m²`,
          },
          {
            label: "Tiles Required",
            value: `${fmt(r.tiles, 0)} nos`,
            subtext: `Includes ${r.wastage}% cutting & breakage wastage`,
          },
          {
            label: "Boxes to Order",
            value: `${fmt(r.boxes, 0)} boxes`,
            subtext: `${fmt(r.perBox, 0)} pcs/box`,
          },
          {
            label: "Total Estimated Cost",
            value: inr(r.totalCost),
            subtext: `${fmt(r.tiles, 0)} tiles @ ${inr(get.num("rate"))}/tile`,
            highlight: true,
          },
        ];
      }}
      projectItem={{
        slug: "tile",
        label: "Tiles",
        summarize: (get) => {
          const r = calc(get);
          return {
            quantity: `${fmt(r.tiles, 0)} Nos (${r.boxes} Boxes)`,
            cost: r.totalCost,
          };
        },
      }}
      notes={[
        "10% wastage covers edge cuts, diagonal layouts, and transit breakage.",
        "Always order full boxes from the same manufacturing batch to keep shade and caliber consistent.",
      ]}
    />
  );
}

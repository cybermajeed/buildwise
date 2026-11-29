import { createFileRoute, Link } from "@tanstack/react-router";
import { calculators } from "@/lib/calculators";
import { Page } from "@/components/site-chrome";
import { ArrowRight } from "lucide-react";

export const Route = createFileRoute("/calculators/")({
  head: () => ({
    meta: [
      { title: "Civil Construction Calculators — BuildWise" },
      {
        name: "description",
        content:
          "Six professional civil engineering calculators: brick masonry, concrete mix, cement bags, paint coverage, tile layouts, and TMT reinforcement steel estimation.",
      },
      { property: "og:title", content: "BuildWise Civil Calculators" },
      {
        property: "og:description",
        content: "Engineering material calculation tools under Indian Standard conventions.",
      },
    ],
  }),
  component: Calculators,
});

function Calculators() {
  return (
    <Page>
      {/* ─── Pale-Mint Header Band ─────────────────────────────────────────── */}
      <div className="bg-[#ecffe0] dark:bg-zinc-950 border-b border-[#e5e7eb] dark:border-zinc-800 py-14 px-4 sm:px-8 -mx-4 sm:-mx-8 text-center mb-12">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl sm:text-5xl font-bold font-display tracking-tight text-black dark:text-white">
            Civil Construction Calculators
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#6b7280] dark:text-zinc-400 font-light max-w-xl mx-auto">
            Calculate material quantities, mix ratios, and estimated costs under Indian Standard conventions.
          </p>
        </div>
      </div>

      {/* ─── Calculators Asymmetric Cards Grid ───────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-4 sm:px-8 pb-20">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {calculators.map((c) => (
            <Link
              key={c.slug}
              to={c.to}
              className="group feature-card feature-card-asymmetric border-[#e5e7eb] dark:border-zinc-800 bg-white dark:bg-zinc-950 p-8 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <span className="grid h-12 w-12 place-items-center rounded-full bg-[#ecffe0] text-black border border-[#00f0a0]/40 transition-colors group-hover:bg-[#00f0a0]">
                  <c.icon size={22} />
                </span>
                <h2 className="mt-6 text-xl font-bold font-display text-black dark:text-white group-hover:text-[#00f0a0] transition-colors">
                  {c.title}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#86909c] font-light">
                  {c.short}
                </p>
              </div>

              <div className="mt-8 pt-4 border-t border-[#e5e7eb] dark:border-zinc-800 flex items-center justify-between text-xs font-bold text-black dark:text-white font-display">
                <span>Calculate Quantities</span>
                <span className="grid h-6 w-6 place-items-center rounded-full bg-black text-white group-hover:bg-[#00f0a0] group-hover:text-black transition-colors">
                  <ArrowRight size={12} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </Page>
  );
}

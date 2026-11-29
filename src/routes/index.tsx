import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  FolderPlus,
  ArrowRight,
  Building2,
  MapPin,
  User,
  Layers,
  Trash2,
  Copy,
  CheckCircle2,
} from "lucide-react";
import { useState, useRef } from "react";
import { toast } from "sonner";
import { Page } from "@/components/site-chrome";
import {
  useAppStore,
  createProject,
  setActiveProject,
  deleteProject,
  duplicateProject,
  totalCost,
  inr,
  updateActiveProject,
} from "@/lib/project-store";
import { paUpdateKeyParams } from "@/lib/plan-analysis-store";
import { useMaterialStore } from "@/lib/material-store";
import { calculators } from "@/lib/calculators";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BuildWise — Construction Cost & Quantity Estimation" },
      {
        name: "description",
        content:
          "Extract floor plan dimensions, calculate IS 1200 material quantities, and manage live Bills of Quantities.",
      },
    ],
  }),
  component: IndexPage,
});

function IndexPage() {
  const { projects } = useAppStore();
  const { prices } = useMaterialStore();
  const navigate = useNavigate();
  const creatorRef = useRef<HTMLDivElement>(null);

  const [projectName, setProjectName] = useState("");
  const [clientName, setClientName] = useState("");
  const [location, setLocation] = useState("");
  const [projectType, setProjectType] = useState("Residential Villa (G+1)");

  const handleCreateProject = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const finalName = projectName.trim() || `Construction Project ${projects.length + 1}`;
    const id = createProject(finalName);
    updateActiveProject(
      {
        clientName: clientName.trim() || "Private Client",
        location: location.trim() || "Main Site",
        savedAt: new Date().toISOString(),
      },
      id,
    );
    const floors = projectType.includes("G+2")
      ? 3
      : projectType.includes("G+1")
        ? 2
        : projectType.includes("G+3")
          ? 4
          : 1;
    paUpdateKeyParams({ numberOfFloors: floors }, id);
    toast.success(`Project "${finalName}" created.`);
    navigate({ to: "/project", search: { tab: "plan", projectId: id } });
  };

  const scrollToCreator = () => {
    creatorRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <Page fullWidth>
      {/* ─── Hero ─────────────────────────────────────────────────────────────── */}
      <section className="bg-[#ecffe0] dark:bg-zinc-950 border-b border-[#e5e7eb] dark:border-zinc-800 py-20 sm:py-28 px-4 sm:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl sm:text-6xl font-bold font-display text-black dark:text-white tracking-tight leading-[1.08]">
            Construction Quantities &amp; Cost Estimation,{" "}
            <span className="relative inline-block">
              <span className="relative z-10">Simplified.</span>
              <span className="absolute bottom-2 left-0 right-0 h-3.5 bg-[#00f0a0] -z-0 opacity-75 rounded-sm" />
            </span>
          </h1>

          <p className="mt-6 text-base sm:text-lg text-[#6b7280] dark:text-zinc-400 font-light max-w-2xl mx-auto leading-relaxed">
            Upload a floor plan to extract room dimensions, compute IS 1200 material schedules,
            and manage live project estimates in one workspace.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={scrollToCreator}
              className="btn-pill-black text-sm sm:text-base py-3.5 px-8 cursor-pointer"
            >
              New Project <ArrowRight size={16} />
            </button>
            <Link
              to="/calculators"
              className="btn-pill-mint text-sm sm:text-base py-3.5 px-8"
            >
              Open Calculators
            </Link>
          </div>

          <div className="mt-12 pt-8 border-t border-black/5 dark:border-white/10 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs font-medium text-black/75 dark:text-white/75">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={15} className="text-black dark:text-[#00f0a0]" />
              <span>IS 1200 / IS 456 Formulas</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 size={15} className="text-black dark:text-[#00f0a0]" />
              <span>Floor Plan Vision Extraction</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 size={15} className="text-black dark:text-[#00f0a0]" />
              <span>Synced Material Rates</span>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Live Material Rates Strip (Synced with Material Store) ───────────── */}
      <section className="bg-black text-white py-3.5 overflow-hidden select-none border-b border-black">
        <div className="animate-ticker flex items-center gap-10 whitespace-nowrap text-xs font-medium">
          {prices.concat(prices).map((m, i) => (
            <div key={`${m.id}-${i}`} className="flex items-center gap-2.5">
              <span className="font-semibold text-white/90">{m.name}</span>
              <span className="font-mono text-[#00f0a0] font-semibold">
                {inr(m.currentPrice)} / {m.unit}
              </span>
              <span className="text-white/25">•</span>
            </div>
          ))}
        </div>
      </section>

      {/* ─── Project Creator & Active Projects ────────────────────────────────── */}
      <section ref={creatorRef} className="py-20 sm:py-24 px-4 sm:px-8 bg-white dark:bg-black">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold font-display text-black dark:text-white">
              Start a Project
            </h2>
            <p className="text-sm text-[#86909c] mt-2 max-w-lg mx-auto">
              Create a project workspace for floor plan takeoff, BOQ rates, and material reports.
            </p>
          </div>

          <div className="feature-card feature-card-asymmetric border-[#e5e7eb] dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 sm:p-10 mb-20">
            <form onSubmit={handleCreateProject} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <label className="block">
                  <span className="text-xs font-semibold text-black dark:text-white flex items-center gap-1.5 mb-2 font-display">
                    <Building2 size={14} className="text-[#00f0a0]" /> Project Name
                  </span>
                  <input
                    type="text"
                    placeholder="Residential Villa G+1"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    className="w-full rounded-full border border-[#e5e7eb] dark:border-zinc-700 bg-[#f2f4f5] dark:bg-zinc-900 px-5 py-3 text-sm text-black dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 outline-none focus:border-black dark:focus:border-[#00f0a0] focus:bg-white dark:focus:bg-zinc-900 transition-all font-medium"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-black dark:text-white flex items-center gap-1.5 mb-2 font-display">
                    <User size={14} className="text-[#00f0a0]" /> Client Name
                  </span>
                  <input
                    type="text"
                    placeholder="Client or Owner Name"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full rounded-full border border-[#e5e7eb] dark:border-zinc-700 bg-[#f2f4f5] dark:bg-zinc-900 px-5 py-3 text-sm text-black dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 outline-none focus:border-black dark:focus:border-[#00f0a0] focus:bg-white dark:focus:bg-zinc-900 transition-all font-medium"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <label className="block">
                  <span className="text-xs font-semibold text-black dark:text-white flex items-center gap-1.5 mb-2 font-display">
                    <MapPin size={14} className="text-[#00f0a0]" /> Site Location
                  </span>
                  <input
                    type="text"
                    placeholder="City or Plot Location"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full rounded-full border border-[#e5e7eb] dark:border-zinc-700 bg-[#f2f4f5] dark:bg-zinc-900 px-5 py-3 text-sm text-black dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 outline-none focus:border-black dark:focus:border-[#00f0a0] focus:bg-white dark:focus:bg-zinc-900 transition-all font-medium"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-black dark:text-white flex items-center gap-1.5 mb-2 font-display">
                    <Layers size={14} className="text-[#00f0a0]" /> Building Floors
                  </span>
                  <select
                    value={projectType}
                    onChange={(e) => setProjectType(e.target.value)}
                    className="w-full rounded-full border border-[#e5e7eb] dark:border-zinc-700 bg-[#f2f4f5] dark:bg-zinc-900 px-5 py-3 text-sm text-black dark:text-white outline-none focus:border-black dark:focus:border-[#00f0a0] focus:bg-white dark:focus:bg-zinc-900 transition-all font-medium cursor-pointer"
                  >
                    <option value="Single Story Bungalow">Ground Floor (G)</option>
                    <option value="Residential Villa (G+1)">Ground + 1 (G+1)</option>
                    <option value="Residential Villa (G+2)">Ground + 2 (G+2)</option>
                    <option value="Commercial Complex (G+3)">Ground + 3 (G+3)</option>
                  </select>
                </label>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const id = createProject(`Project ${projects.length + 1}`);
                    setActiveProject(id);
                    navigate({ to: "/project", search: { tab: "plan" } });
                  }}
                  className="btn-pill-white w-full sm:w-auto cursor-pointer"
                >
                  Quick Blank
                </button>
                <button type="submit" className="btn-pill-black w-full sm:w-auto cursor-pointer">
                  <FolderPlus size={16} /> Create Project <ArrowRight size={15} />
                </button>
              </div>
            </form>
          </div>

          {/* Active Projects */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold font-display text-black dark:text-white">
                Your Projects ({projects.length})
              </h3>
            </div>

            {projects.length === 0 ? (
              <div className="rounded-[28px] border border-dashed border-[#e5e7eb] dark:border-zinc-800 p-12 text-center bg-[#f2f4f5]/40 dark:bg-zinc-900/30">
                <Building2 size={32} className="mx-auto text-[#86909c] mb-3" />
                <p className="font-semibold text-sm font-display text-black dark:text-white">
                  No projects yet
                </p>
                <p className="text-xs text-[#86909c] mt-1">
                  Create your first project above to upload a floor plan or build a BOQ.
                </p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {projects.map((p) => {
                  const currentTotal = totalCost(p.items);
                  return (
                    <div
                      key={p.id}
                      className="flex flex-col justify-between rounded-[28px] border border-[#e5e7eb] dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 shadow-sm hover:shadow-md transition-all group"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h4 className="font-bold text-lg font-display text-black dark:text-white truncate group-hover:text-[#00f0a0] transition-colors">
                              {p.name}
                            </h4>
                            <p className="text-xs text-[#86909c] flex items-center gap-1 mt-1 truncate">
                              <MapPin size={12} className="shrink-0" />{" "}
                              {p.location || "Location not set"}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              onClick={() => {
                                duplicateProject(p.id);
                                toast.success("Project duplicated.");
                              }}
                              className="text-[#86909c] hover:text-black dark:hover:text-white p-1.5 transition-colors rounded-full hover:bg-[#f2f4f5] dark:hover:bg-zinc-800"
                              title="Duplicate Project"
                            >
                              <Copy size={13} />
                            </button>
                            <button
                              onClick={() => {
                                deleteProject(p.id);
                                toast.info("Project deleted.");
                              }}
                              className="text-[#86909c] hover:text-red-500 p-1.5 transition-colors rounded-full hover:bg-red-50 dark:hover:bg-red-950/20"
                              title="Delete Project"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>

                        <div className="mt-5 rounded-[20px] bg-[#ecffe0] dark:bg-zinc-900 p-4 border border-[#00f0a0]/20">
                          <span className="text-[10px] font-bold text-[#86909c] block uppercase tracking-wider font-display">
                            Estimated Total
                          </span>
                          <span className="text-2xl font-black font-display text-black dark:text-white tabular-nums block mt-0.5">
                            {inr(currentTotal)}
                          </span>
                          <span className="text-xs text-[#86909c] mt-1 block">
                            {p.items.length} BOQ items
                          </span>
                        </div>
                      </div>

                      <div className="mt-6 pt-4 border-t border-[#e5e7eb] dark:border-zinc-800 grid grid-cols-2 gap-2">
                        <button
                          onClick={() => {
                            setActiveProject(p.id);
                            navigate({ to: "/project", search: { tab: "plan" } });
                          }}
                          className="btn-pill-white !py-2 !text-xs !px-2 cursor-pointer"
                        >
                          Plan &amp; Takeoff
                        </button>
                        <button
                          onClick={() => {
                            setActiveProject(p.id);
                            navigate({ to: "/project", search: { tab: "boq" } });
                          }}
                          className="btn-pill-black !py-2 !text-xs !px-2 cursor-pointer"
                        >
                          Open BOQ <ArrowRight size={12} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ─── Quick Calculators Grid ───────────────────────────────────────────── */}
      <section className="bg-[#f8faf9] dark:bg-zinc-950 border-t border-[#e5e7eb] dark:border-zinc-800 py-20 px-4 sm:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl sm:text-4xl font-bold font-display text-black dark:text-white">
                Civil Material Calculators
              </h2>
              <p className="text-sm text-[#86909c] mt-1">
                Quick standalone estimators for homeowners and site engineers.
              </p>
            </div>
            <Link to="/calculators" className="btn-pill-white !py-2 !px-4 text-xs self-start">
              View All <ArrowRight size={13} />
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {calculators.map((c) => (
              <Link
                key={c.slug}
                to={c.to}
                className="group rounded-[24px] border border-[#e5e7eb] dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 hover:border-black dark:hover:border-[#00f0a0] transition-all flex items-start gap-4"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#ecffe0] text-black border border-[#00f0a0]/40 group-hover:bg-[#00f0a0] transition-colors">
                  <c.icon size={18} />
                </span>
                <div className="min-w-0">
                  <h3 className="font-bold text-base font-display text-black dark:text-white group-hover:text-[#00a86b] dark:group-hover:text-[#00f0a0] transition-colors">
                    {c.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#86909c] font-light leading-relaxed">
                    {c.short}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </Page>
  );
}

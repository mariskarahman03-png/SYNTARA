import React, { useState } from 'react';
import { ArrowRight, ExternalLink, Loader2, Radar, Trash2 } from 'lucide-react';
import type { CompetitorReport } from '../types/segma';
import { analyzeCompetitors } from '../services/api';

interface CompetitorAnalysisViewProps {
  reports: CompetitorReport[];
  defaultBrand: string;
  defaultNiche: string;
  onSaveReport: (report: CompetitorReport) => void;
  onDeleteReport: (id: string) => void;
  onSendHookToPlanner: (hook: string) => void;
}

export const CompetitorAnalysisView: React.FC<CompetitorAnalysisViewProps> = ({
  reports,
  defaultBrand,
  defaultNiche,
  onSaveReport,
  onDeleteReport,
  onSendHookToPlanner,
}) => {
  const [brandName, setBrandName] = useState(defaultBrand || 'Vektor Labs');
  const [niche, setNiche] = useState(defaultNiche || 'Smart Biometric Wearables');
  const [competitorsInput, setCompetitorsInput] = useState('Oura, Whoop, Ultrahuman');
  const [focusArea, setFocusArea] = useState(
    'Messaging differentiation, short-form creative hooks, subscription positioning'
  );
  const [activeReportId, setActiveReportId] = useState<string | null>(reports[0]?.id ?? null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activeReport = reports.find((r) => r.id === activeReportId) || reports[0] || null;

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!niche.trim() || !competitorsInput.trim()) {
      setErrorMsg('Please enter both a market niche and at least one competitor.');
      return;
    }

    setLoading(true);
    try {
      const result = await analyzeCompetitors({
        brandName: brandName.trim(),
        niche: niche.trim(),
        competitors: competitorsInput.trim(),
        focusArea: focusArea.trim(),
      });

      const report: CompetitorReport = {
        id: `cmp_rep_${Date.now()}`,
        brandName: brandName.trim(),
        niche: niche.trim(),
        competitorsInput: competitorsInput.trim(),
        landscapeSummary: result.landscapeSummary || '',
        competitorProfiles: Array.isArray(result.competitorProfiles)
          ? result.competitorProfiles
          : [],
        whiteSpaceOpportunities: Array.isArray(result.whiteSpaceOpportunities)
          ? result.whiteSpaceOpportunities
          : [],
        counterHooks: Array.isArray(result.counterHooks) ? result.counterHooks : [],
        sources: Array.isArray(result.sources) ? result.sources : [],
        createdAt: new Date().toISOString(),
      };
      onSaveReport(report);
      setActiveReportId(report.id);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Competitor audit failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Audit Input */}
        <section className="y3k-surface rounded-xl p-6 xl:col-span-4">
          <div className="border-b border-white/[0.08] pb-4">
            <h2 className="text-lg font-semibold text-white">Competitor Benchmark</h2>
            <p className="mt-1 text-xs text-slate-400">
              Compare positioning angles, posting cadence, and untapped white space.
            </p>
          </div>

          <form onSubmit={handleAnalyze} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300">Your Brand</label>
              <input
                type="text"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">Market Niche</label>
              <input
                type="text"
                value={niche}
                onChange={(e) => setNiche(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">
                Competitors (comma-separated)
              </label>
              <input
                type="text"
                value={competitorsInput}
                onChange={(e) => setCompetitorsInput(e.target.value)}
                placeholder="e.g. Brand A, Brand B, Brand C"
                className="mt-1.5 w-full rounded-lg border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">Audit Focus</label>
              <textarea
                rows={3}
                value={focusArea}
                onChange={(e) => setFocusArea(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
              />
            </div>

            {errorMsg && (
              <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Auditing Competitors...
                </>
              ) : (
                <>
                  <Radar className="h-4 w-4" />
                  Run Competitor Audit
                </>
              )}
            </button>
          </form>

          {reports.length > 0 && (
            <div className="mt-6 border-t border-white/[0.08] pt-5">
              <div className="text-xs font-medium text-slate-400">Saved Audits</div>
              <div className="mt-2.5 space-y-2">
                {reports.map((rep) => (
                  <div
                    key={rep.id}
                    className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs transition-colors ${
                      activeReport?.id === rep.id
                        ? 'border-sky-400/50 bg-sky-400/10 text-white'
                        : 'border-white/[0.08] bg-[#0B0E14] text-slate-300 hover:border-white/[0.16]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveReportId(rep.id)}
                      className="flex-1 truncate text-left font-medium"
                    >
                      {rep.competitorsInput}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteReport(rep.id)}
                      className="text-slate-500 hover:text-rose-400"
                      aria-label="Delete audit"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Competitor Report Display */}
        <section className="y3k-surface rounded-xl p-6 xl:col-span-8">
          {loading ? (
            <div className="space-y-4">
              <div className="h-6 w-1/3 animate-pulse rounded bg-white/[0.08]" />
              <div className="h-20 w-full animate-pulse rounded bg-white/[0.06]" />
              <div className="h-52 w-full animate-pulse rounded bg-white/[0.06]" />
            </div>
          ) : !activeReport ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Radar className="h-8 w-8 text-slate-500" />
              <h3 className="mt-3 text-base font-medium text-white">No competitor audit yet</h3>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-400">
                List up to 4 competitors on the left to map their messaging angles, content cadence, audience blind spots, and counter-campaign opportunities.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="border-b border-white/[0.08] pb-4">
                <div className="text-xs text-slate-400">
                  {activeReport.brandName} · {activeReport.niche}
                </div>
                <h2 className="mt-1.5 text-xl font-semibold text-white">
                  Competitive Field: {activeReport.competitorsInput}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {activeReport.landscapeSummary}
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-white">Competitor Breakdown</h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {activeReport.competitorProfiles.map((comp, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-white/[0.08] bg-[#0B0E14] p-4 space-y-2.5"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <h4 className="text-sm font-semibold text-white">{comp.name}</h4>
                        <span className="text-xs text-sky-400">{comp.primaryChannels}</span>
                      </div>
                      <div className="text-xs text-slate-300">
                        <span className="font-medium text-slate-200">Angle: </span>
                        {comp.positioningAngle}
                      </div>
                      <div className="text-xs text-slate-400">
                        <span className="font-medium text-slate-300">Cadence: </span>
                        {comp.contentCadence}
                      </div>
                      <div className="border-t border-white/[0.06] pt-2 text-xs text-emerald-300/90">
                        <span className="font-medium">Strengths: </span>
                        {comp.strengths}
                      </div>
                      <div className="text-xs text-amber-300/90">
                        <span className="font-medium">Vulnerabilities: </span>
                        {comp.vulnerabilities}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {activeReport.whiteSpaceOpportunities.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-white">Untapped White-Space Plays</h3>
                  <div className="mt-2.5 divide-y divide-white/[0.08] rounded-lg border border-white/[0.08] bg-[#0B0E14]">
                    {activeReport.whiteSpaceOpportunities.map((ws, idx) => (
                      <div key={idx} className="p-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-white">{ws.opportunity}</span>
                          <span className="text-xs text-sky-400">{ws.targetChannel}</span>
                        </div>
                        <p className="mt-1 text-xs text-slate-300">{ws.actionPlay}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeReport.counterHooks.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-white">Counter-Positioning Hooks</h3>
                  <div className="mt-2.5 space-y-2">
                    {activeReport.counterHooks.map((hook, idx) => (
                      <div
                        key={idx}
                        className="flex flex-col gap-2 rounded-lg border border-white/[0.08] bg-[#0B0E14] p-3.5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <span className="text-xs text-slate-200">&ldquo;{hook}&rdquo;</span>
                        <button
                          type="button"
                          onClick={() => onSendHookToPlanner(hook)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-sky-400 hover:text-sky-300 whitespace-nowrap shrink-0"
                        >
                          Use in Planner
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeReport.sources.length > 0 && (
                <div className="border-t border-white/[0.08] pt-4">
                  <div className="text-xs font-medium text-slate-400">Grounded Web Sources</div>
                  <div className="mt-2 flex flex-wrap gap-3">
                    {activeReport.sources.map((src, i) => (
                      <a
                        key={i}
                        href={src.uri}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-sky-400 hover:underline"
                      >
                        <span className="max-w-[240px] truncate">{src.title || src.uri}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

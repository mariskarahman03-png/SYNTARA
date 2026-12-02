import React, { useState } from 'react';
import { ArrowRight, ExternalLink, Loader2, Search, Trash2, TrendingUp } from 'lucide-react';
import type { TrendReport } from '../types/segma';
import { AVAILABLE_CHANNELS } from '../services/storage';
import { analyzeTrends } from '../services/api';

interface TrendAnalysisViewProps {
  reports: TrendReport[];
  defaultNiche: string;
  onSaveReport: (report: TrendReport) => void;
  onDeleteReport: (id: string) => void;
  onSendHookToPlanner: (hook: string) => void;
}

export const TrendAnalysisView: React.FC<TrendAnalysisViewProps> = ({
  reports,
  defaultNiche,
  onSaveReport,
  onDeleteReport,
  onSendHookToPlanner,
}) => {
  const [niche, setNiche] = useState(defaultNiche || 'AI Hardware & Consumer Tech');
  const [region, setRegion] = useState('Global');
  const [timeframe, setTimeframe] = useState('Current Quarter (Q4 2026)');
  const [platforms, setPlatforms] = useState<string[]>(['TikTok', 'Instagram', 'X (Twitter)']);
  const [activeReportId, setActiveReportId] = useState<string | null>(reports[0]?.id ?? null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activeReport = reports.find((r) => r.id === activeReportId) || reports[0] || null;

  const togglePlatform = (p: string) => {
    setPlatforms((prev) => {
      const exists = prev.includes(p);
      const next = exists ? prev.filter((item) => item !== p) : [...prev, p];
      return next.length ? next : [p];
    });
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!niche.trim()) {
      setErrorMsg('Enter an industry or niche to scan current trends.');
      return;
    }

    setLoading(true);
    try {
      const result = await analyzeTrends({
        niche: niche.trim(),
        region,
        timeframe,
        platforms,
      });

      const report: TrendReport = {
        id: `trd_${Date.now()}`,
        niche: niche.trim(),
        region,
        timeframe,
        platforms,
        executiveOverview: result.executiveOverview || '',
        trends: Array.isArray(result.trends) ? result.trends : [],
        hashtagsAndKeywords: Array.isArray(result.hashtagsAndKeywords)
          ? result.hashtagsAndKeywords
          : [],
        formatShifts: Array.isArray(result.formatShifts) ? result.formatShifts : [],
        sources: Array.isArray(result.sources) ? result.sources : [],
        createdAt: new Date().toISOString(),
      };
      onSaveReport(report);
      setActiveReportId(report.id);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Trend analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Query Form */}
        <section className="y3k-surface rounded-xl p-6 xl:col-span-4">
          <div className="border-b border-white/[0.08] pb-4">
            <h2 className="text-lg font-semibold text-white">Trend Radar</h2>
            <p className="mt-1 text-xs text-slate-400">
              Search-grounded social signal discovery powered by Gemini.
            </p>
          </div>

          <form onSubmit={handleAnalyze} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300">Industry / Niche</label>
              <input
                type="text"
                value={niche}
                onChange={(e) => setNiche(e.target.value)}
                placeholder="e.g. Specialty Coffee, Biotech Wearables, B2B DevTools"
                className="mt-1.5 w-full rounded-lg border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-300">Region</label>
                <input
                  type="text"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300">Timeframe</label>
                <input
                  type="text"
                  value={timeframe}
                  onChange={(e) => setTimeframe(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">Platforms</label>
              <div className="mt-2 flex flex-wrap gap-2">
                {AVAILABLE_CHANNELS.map((ch) => {
                  const active = platforms.includes(ch);
                  return (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => togglePlatform(ch)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'border-sky-400/60 bg-sky-400/15 text-sky-200'
                          : 'border-white/[0.1] bg-[#0B0E14] text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {ch}
                    </button>
                  );
                })}
              </div>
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
                  Scanning Market Signals...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  Analyze Live Trends
                </>
              )}
            </button>
          </form>

          {reports.length > 0 && (
            <div className="mt-6 border-t border-white/[0.08] pt-5">
              <div className="text-xs font-medium text-slate-400">Saved Local Reports</div>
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
                      {rep.niche}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteReport(rep.id)}
                      className="text-slate-500 hover:text-rose-400"
                      aria-label="Delete report"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Trend Results */}
        <section className="y3k-surface rounded-xl p-6 xl:col-span-8">
          {loading ? (
            <div className="space-y-4">
              <div className="h-6 w-1/3 animate-pulse rounded bg-white/[0.08]" />
              <div className="h-20 w-full animate-pulse rounded bg-white/[0.06]" />
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="h-44 animate-pulse rounded-lg bg-white/[0.06]" />
                <div className="h-44 animate-pulse rounded-lg bg-white/[0.06]" />
              </div>
            </div>
          ) : !activeReport ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <TrendingUp className="h-8 w-8 text-slate-500" />
              <h3 className="mt-3 text-base font-medium text-white">No trend report selected</h3>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-400">
                Enter your industry or niche on the left to retrieve current platform formats, search-grounded breakout signals, and ready-to-deploy campaign hooks.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="border-b border-white/[0.08] pb-4">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span>{activeReport.region}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeReport.timeframe}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeReport.platforms.join(' / ')}</span>
                </div>
                <h2 className="mt-1.5 text-xl font-semibold text-white">{activeReport.niche}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {activeReport.executiveOverview}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {activeReport.trends.map((trend, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#0B0E14] p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                        <span>
                          {trend.platform} · {trend.momentum}
                        </span>
                        <span className="font-mono text-sky-400 tabular-nums">
                          {trend.velocityLabel}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-sm font-semibold text-white">{trend.title}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                        {trend.summary}
                      </p>
                      <div className="mt-3 border-t border-white/[0.06] pt-2.5 text-xs text-slate-400">
                        <span className="font-medium text-slate-200">Format: </span>
                        {trend.creativeFormat}
                      </div>
                      <div className="mt-1.5 text-xs text-slate-300">
                        <span className="font-medium text-sky-400">Hook: </span>
                        &ldquo;{trend.campaignHook}&rdquo;
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSendHookToPlanner(trend.campaignHook)}
                      className="mt-4 inline-flex items-center gap-1.5 self-start text-xs font-medium text-sky-400 hover:text-sky-300"
                    >
                      Use Hook in Campaign Planner
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {activeReport.formatShifts.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-white">Algorithmic & Format Shifts</h3>
                  <div className="mt-2.5 divide-y divide-white/[0.08] rounded-lg border border-white/[0.08] bg-[#0B0E14]">
                    {activeReport.formatShifts.map((shift, idx) => (
                      <div key={idx} className="p-3.5">
                        <div className="text-xs font-semibold text-white">{shift.shift}</div>
                        <div className="mt-0.5 text-xs text-slate-400">{shift.guidance}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeReport.hashtagsAndKeywords.length > 0 && (
                <div className="border-t border-white/[0.08] pt-4">
                  <div className="text-xs font-medium text-slate-400">Priority Search & Topic Keywords</div>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-slate-200">
                    {activeReport.hashtagsAndKeywords.map((kw, i) => (
                      <span key={i}>
                        {kw}
                        {i < activeReport.hashtagsAndKeywords.length - 1 ? ' ·' : ''}
                      </span>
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

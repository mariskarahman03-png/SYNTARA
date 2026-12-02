import React, { useMemo, useState } from 'react';
import { BarChart3, Loader2, Save, Sparkles } from 'lucide-react';
import type { Campaign, PerformanceDiagnostic } from '../types/segma';
import { analyzePerformance } from '../services/api';

interface PerformanceViewProps {
  campaigns: Campaign[];
  selectedCampaignId: string | null;
  onSelectCampaign: (id: string | null) => void;
  onUpdateCampaignMetrics: (campaignId: string, metrics: Campaign['metrics']) => void;
}

export const PerformanceView: React.FC<PerformanceViewProps> = ({
  campaigns,
  selectedCampaignId,
  onSelectCampaign,
  onUpdateCampaignMetrics,
}) => {
  const [timeframe, setTimeframe] = useState<'Last 7 Days' | 'Last 30 Days' | 'Quarter to Date'>(
    'Last 30 Days'
  );
  const [editingMetrics, setEditingMetrics] = useState(false);
  const [diagnostic, setDiagnostic] = useState<PerformanceDiagnostic | null>(null);
  const [loadingDiag, setLoadingDiag] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selectedCampaign =
    campaigns.find((c) => c.id === selectedCampaignId) || campaigns[0] || null;

  const [formMetrics, setFormMetrics] = useState({
    impressions: selectedCampaign?.metrics.impressions || 0,
    engagements: selectedCampaign?.metrics.engagements || 0,
    clicks: selectedCampaign?.metrics.clicks || 0,
    conversions: selectedCampaign?.metrics.conversions || 0,
    spend: selectedCampaign?.metrics.spend || 0,
  });

  const handleCampaignChange = (id: string) => {
    onSelectCampaign(id);
    setDiagnostic(null);
    setEditingMetrics(false);
    const found = campaigns.find((c) => c.id === id);
    if (found) {
      setFormMetrics({
        impressions: found.metrics.impressions,
        engagements: found.metrics.engagements,
        clicks: found.metrics.clicks,
        conversions: found.metrics.conversions,
        spend: found.metrics.spend,
      });
    }
  };

  const kpis = useMemo(() => {
    if (!selectedCampaign) {
      return { impressions: 0, engagements: 0, clicks: 0, conversions: 0, spend: 0, er: '0.00', ctr: '0.00', cpa: '0.00' };
    }
    const m = selectedCampaign.metrics;
    const er = m.impressions > 0 ? ((m.engagements / m.impressions) * 100).toFixed(2) : '0.00';
    const ctr = m.impressions > 0 ? ((m.clicks / m.impressions) * 100).toFixed(2) : '0.00';
    const cpa = m.conversions > 0 ? (m.spend / m.conversions).toFixed(2) : '0.00';
    return { ...m, er, ctr, cpa };
  }, [selectedCampaign]);

  const series = selectedCampaign?.metrics.dailySeries || [];
  const maxImp = Math.max(1, ...series.map((s) => s.impressions));
  const maxEng = Math.max(1, ...series.map((s) => s.engagements));

  const handleSaveMetrics = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCampaign) return;
    const imp = Math.max(0, Number(formMetrics.impressions) || 0);
    const eng = Math.max(0, Number(formMetrics.engagements) || 0);
    const clk = Math.max(0, Number(formMetrics.clicks) || 0);
    const conv = Math.max(0, Number(formMetrics.conversions) || 0);
    const spd = Math.max(0, Number(formMetrics.spend) || 0);

    const updatedSeries = [0.18, 0.24, 0.28, 0.3].map((ratio, idx) => ({
      label: `Wk ${idx + 1}`,
      impressions: Math.round(imp * ratio),
      engagements: Math.round(eng * ratio),
      clicks: Math.round(clk * ratio),
      conversions: Math.round(conv * ratio),
    }));

    const channelCount = Math.max(1, selectedCampaign.channels.length);
    const updatedBreakdown = selectedCampaign.channels.map((ch, idx) => {
      const weight = idx === 0 ? 0.42 : (1 - 0.42) / Math.max(1, channelCount - 1);
      const effectiveWeight = channelCount === 1 ? 1 : weight;
      return {
        channel: ch,
        impressions: Math.round(imp * effectiveWeight),
        engagements: Math.round(eng * effectiveWeight),
        clicks: Math.round(clk * effectiveWeight),
        spend: Math.round(spd * effectiveWeight),
        conversions: Math.round(conv * effectiveWeight),
      };
    });

    onUpdateCampaignMetrics(selectedCampaign.id, {
      impressions: imp,
      engagements: eng,
      clicks: clk,
      conversions: conv,
      spend: spd,
      dailySeries: updatedSeries,
      channelBreakdown: updatedBreakdown,
    });
    setEditingMetrics(false);
  };

  const handleRunDiagnostic = async () => {
    if (!selectedCampaign) return;
    setErrorMsg(null);
    setLoadingDiag(true);
    try {
      const res = await analyzePerformance({
        campaignTitle: selectedCampaign.title,
        metrics: selectedCampaign.metrics,
        timeframe,
      });
      setDiagnostic(res);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Diagnostic failed.');
    } finally {
      setLoadingDiag(false);
    }
  };

  if (!selectedCampaign) {
    return (
      <div className="y3k-surface flex flex-col items-center justify-center rounded-xl py-16 text-center">
        <BarChart3 className="h-8 w-8 text-slate-500" />
        <h3 className="mt-3 text-base font-medium text-white">No campaign metrics available</h3>
        <p className="mt-1 max-w-md text-xs text-slate-400">
          Create or restore a campaign first to inspect performance trajectories, channel engagement rates, and AI diagnostics.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="y3k-surface flex flex-col gap-4 rounded-xl p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="perf-campaign-select" className="text-xs font-medium text-slate-400">
            Campaign
          </label>
          <select
            id="perf-campaign-select"
            value={selectedCampaign.id}
            onChange={(e) => handleCampaignChange(e.target.value)}
            className="rounded-lg border border-white/[0.12] bg-[#0B0E14] px-3 py-2 text-xs text-white focus:border-sky-400 focus:outline-none"
          >
            {campaigns.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#0B0E14] p-1">
            {(['Last 7 Days', 'Last 30 Days', 'Quarter to Date'] as const).map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => setTimeframe(tf)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  timeframe === tf ? 'bg-white/[0.12] text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setFormMetrics({
                impressions: selectedCampaign.metrics.impressions,
                engagements: selectedCampaign.metrics.engagements,
                clicks: selectedCampaign.metrics.clicks,
                conversions: selectedCampaign.metrics.conversions,
                spend: selectedCampaign.metrics.spend,
              });
              setEditingMetrics((v) => !v);
            }}
            className="rounded-lg border border-white/[0.12] bg-white/[0.05] px-3.5 py-2 text-xs font-medium text-white hover:bg-white/[0.1] whitespace-nowrap shrink-0"
          >
            {editingMetrics ? 'Close Metric Editor' : 'Log / Edit Metrics'}
          </button>

          <button
            type="button"
            onClick={handleRunDiagnostic}
            disabled={loadingDiag}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-400 disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {loadingDiag ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Diagnosing...
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                Run AI Diagnostic
              </>
            )}
          </button>
        </div>
      </div>

      {editingMetrics && (
        <form
          onSubmit={handleSaveMetrics}
          className="y3k-surface rounded-xl p-5 grid grid-cols-2 gap-4 sm:grid-cols-6 items-end"
        >
          <div>
            <label className="block text-xs text-slate-400">Impressions</label>
            <input
              type="number"
              min={0}
              value={formMetrics.impressions}
              onChange={(e) => setFormMetrics({ ...formMetrics, impressions: Number(e.target.value) })}
              className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#0B0E14] px-3 py-1.5 font-mono text-xs text-white tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400">Engagements</label>
            <input
              type="number"
              min={0}
              value={formMetrics.engagements}
              onChange={(e) => setFormMetrics({ ...formMetrics, engagements: Number(e.target.value) })}
              className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#0B0E14] px-3 py-1.5 font-mono text-xs text-white tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400">Clicks</label>
            <input
              type="number"
              min={0}
              value={formMetrics.clicks}
              onChange={(e) => setFormMetrics({ ...formMetrics, clicks: Number(e.target.value) })}
              className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#0B0E14] px-3 py-1.5 font-mono text-xs text-white tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400">Conversions</label>
            <input
              type="number"
              min={0}
              value={formMetrics.conversions}
              onChange={(e) => setFormMetrics({ ...formMetrics, conversions: Number(e.target.value) })}
              className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#0B0E14] px-3 py-1.5 font-mono text-xs text-white tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400">Spend ($)</label>
            <input
              type="number"
              min={0}
              value={formMetrics.spend}
              onChange={(e) => setFormMetrics({ ...formMetrics, spend: Number(e.target.value) })}
              className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#0B0E14] px-3 py-1.5 font-mono text-xs text-white tabular-nums"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
          >
            <Save className="h-3.5 w-3.5" />
            Save
          </button>
        </form>
      )}

      {errorMsg && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {errorMsg}
        </div>
      )}

      {/* 4-column Metric Summary */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="y3k-surface rounded-xl p-5">
          <div className="text-xs text-slate-400">Total Impressions</div>
          <div className="mt-2 font-mono text-2xl font-semibold text-white tabular-nums">
            {kpis.impressions.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-slate-400">{selectedCampaign.brandName}</div>
        </div>
        <div className="y3k-surface rounded-xl p-5">
          <div className="text-xs text-slate-400">Engagement Rate</div>
          <div className="mt-2 font-mono text-2xl font-semibold text-sky-400 tabular-nums">
            {kpis.er}%
          </div>
          <div className="mt-1 font-mono text-xs text-slate-400 tabular-nums">
            {kpis.engagements.toLocaleString()} engagements
          </div>
        </div>
        <div className="y3k-surface rounded-xl p-5">
          <div className="text-xs text-slate-400">Click-Through Rate</div>
          <div className="mt-2 font-mono text-2xl font-semibold text-white tabular-nums">
            {kpis.ctr}%
          </div>
          <div className="mt-1 font-mono text-xs text-slate-400 tabular-nums">
            {kpis.clicks.toLocaleString()} clicks
          </div>
        </div>
        <div className="y3k-surface rounded-xl p-5">
          <div className="text-xs text-slate-400">Cost / Conversion</div>
          <div className="mt-2 font-mono text-2xl font-semibold text-emerald-400 tabular-nums">
            ${kpis.cpa}
          </div>
          <div className="mt-1 font-mono text-xs text-slate-400 tabular-nums">
            {kpis.conversions.toLocaleString()} conversions · ${kpis.spend.toLocaleString()} spent
          </div>
        </div>
      </section>

      {/* Precision SVG Trajectory & Channel Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="y3k-surface rounded-xl p-6 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
            <div>
              <h3 className="text-base font-semibold text-white">Reach & Engagement Trajectory</h3>
              <p className="text-xs text-slate-400">Weekly distribution across {timeframe}</p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-xs bg-sky-400" />
                Impressions
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-xs bg-violet-400" />
                Engagements
              </span>
            </div>
          </div>

          <div className="mt-6">
            <div className="grid grid-cols-4 gap-4 items-end h-56 border-b border-white/[0.08] pb-3">
              {series.map((pt, idx) => {
                const impHeight = Math.max(6, Math.round((pt.impressions / maxImp) * 180));
                const engHeight = Math.max(6, Math.round((pt.engagements / maxEng) * 180));
                return (
                  <div key={idx} className="flex flex-col items-center justify-end gap-2 h-full">
                    <div className="flex items-end gap-2 w-full justify-center">
                      <div
                        className="w-6 rounded-t bg-sky-400/85 transition-all"
                        style={{ height: `${impHeight}px` }}
                        title={`Impressions: ${pt.impressions.toLocaleString()}`}
                      />
                      <div
                        className="w-6 rounded-t bg-violet-400/85 transition-all"
                        style={{ height: `${engHeight}px` }}
                        title={`Engagements: ${pt.engagements.toLocaleString()}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-2.5 grid grid-cols-4 gap-4 text-center">
              {series.map((pt, idx) => (
                <div key={idx}>
                  <div className="font-mono text-xs font-medium text-slate-300">{pt.label}</div>
                  <div className="mt-0.5 font-mono text-[11px] text-slate-400 tabular-nums">
                    {pt.impressions.toLocaleString()} / {pt.engagements.toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="y3k-surface rounded-xl p-6 lg:col-span-5">
          <div className="border-b border-white/[0.08] pb-4">
            <h3 className="text-base font-semibold text-white">Channel Attribution</h3>
            <p className="text-xs text-slate-400">Share of engagement and conversions by channel</p>
          </div>

          {selectedCampaign.metrics.channelBreakdown.length === 0 ? (
            <p className="mt-6 text-xs text-slate-400">
              No channel telemetry logged yet. Click Log / Edit Metrics to record campaign results.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-white/[0.08] text-slate-400">
                    <th className="py-2.5">Channel</th>
                    <th className="py-2.5 text-right">Impr.</th>
                    <th className="py-2.5 text-right">Eng. Rate</th>
                    <th className="py-2.5 text-right">Conv.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {selectedCampaign.metrics.channelBreakdown.map((row) => {
                    const rate =
                      row.impressions > 0
                        ? ((row.engagements / row.impressions) * 100).toFixed(2)
                        : '0.00';
                    return (
                      <tr key={row.channel}>
                        <td className="py-3 font-medium text-white">{row.channel}</td>
                        <td className="py-3 text-right font-mono text-slate-300 tabular-nums">
                          {row.impressions.toLocaleString()}
                        </td>
                        <td className="py-3 text-right font-mono text-sky-400 tabular-nums">
                          {rate}%
                        </td>
                        <td className="py-3 text-right font-mono text-emerald-400 tabular-nums">
                          {row.conversions.toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* AI Performance Diagnostic Output */}
      {diagnostic && (
        <section className="y3k-surface rounded-xl p-6 space-y-5">
          <div className="border-b border-white/[0.08] pb-4">
            <div className="text-xs font-medium text-sky-400">AI Performance Diagnostic</div>
            <h3 className="mt-1 text-lg font-semibold text-white">{diagnostic.headlineFinding}</h3>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-lg border border-white/[0.08] bg-[#0B0E14] p-4">
              <div className="text-xs font-medium text-emerald-400">Top Efficiency Driver</div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                {diagnostic.topDriver}
              </p>
            </div>
            <div className="rounded-lg border border-white/[0.08] bg-[#0B0E14] p-4">
              <div className="text-xs font-medium text-amber-400">Primary Bottleneck</div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                {diagnostic.primaryBottleneck}
              </p>
            </div>
            <div className="rounded-lg border border-white/[0.08] bg-[#0B0E14] p-4">
              <div className="text-xs font-medium text-sky-400">Budget Reallocation</div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                {diagnostic.reallocationAdvice}
              </p>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">Recommended Optimization Experiments</h4>
            <div className="mt-2.5 divide-y divide-white/[0.08] rounded-lg border border-white/[0.08] bg-[#0B0E14]">
              {diagnostic.experiments.map((exp, idx) => (
                <div key={idx} className="flex flex-col gap-1 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="text-xs font-semibold text-white">{exp.action}</div>
                    <div className="text-xs text-slate-400">{exp.expectedImpact}</div>
                  </div>
                  <span className="text-xs font-medium text-sky-400 shrink-0">{exp.channel}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import { Check, Loader2, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import type { Campaign, CampaignEvaluation } from '../types/segma';
import { evaluateCampaign } from '../services/api';

interface EvaluationViewProps {
  campaigns: Campaign[];
  evaluations: CampaignEvaluation[];
  selectedCampaignId: string | null;
  onSelectCampaign: (id: string | null) => void;
  onSaveEvaluation: (evaluation: CampaignEvaluation) => void;
  onDeleteEvaluation: (id: string) => void;
  onApplyHookToCampaign: (campaignId: string, channel: string, hook: string) => void;
}

export const EvaluationView: React.FC<EvaluationViewProps> = ({
  campaigns,
  evaluations,
  selectedCampaignId,
  onSelectCampaign,
  onSaveEvaluation,
  onDeleteEvaluation,
  onApplyHookToCampaign,
}) => {
  const activeCampaign =
    campaigns.find((c) => c.id === selectedCampaignId) || campaigns[0] || null;

  const [activeEvalId, setActiveEvalId] = useState<string | null>(evaluations[0]?.id ?? null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [appliedIdx, setAppliedIdx] = useState<number | null>(null);

  const activeEvaluation =
    evaluations.find((ev) => ev.id === activeEvalId) ||
    evaluations.find((ev) => ev.campaignId === activeCampaign?.id) ||
    evaluations[0] ||
    null;

  const handleEvaluate = async () => {
    if (!activeCampaign) return;
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await evaluateCampaign(activeCampaign);
      const evaluation: CampaignEvaluation = {
        id: `eval_${Date.now()}`,
        campaignId: activeCampaign.id,
        campaignTitle: activeCampaign.title,
        overallScore: res.overallScore ?? 0,
        readinessTier: res.readinessTier || 'Conditional',
        executiveSummary: res.executiveSummary || '',
        dimensions: Array.isArray(res.dimensions) ? res.dimensions : [],
        riskChecks: Array.isArray(res.riskChecks) ? res.riskChecks : [],
        rewrittenHooks: Array.isArray(res.rewrittenHooks) ? res.rewrittenHooks : [],
        createdAt: new Date().toISOString(),
      };
      onSaveEvaluation(evaluation);
      setActiveEvalId(evaluation.id);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'AI Campaign Evaluation failed.');
    } finally {
      setLoading(false);
    }
  };

  if (!activeCampaign) {
    return (
      <div className="y3k-surface flex flex-col items-center justify-center rounded-xl py-16 text-center">
        <ShieldCheck className="h-8 w-8 text-slate-500" />
        <h3 className="mt-3 text-base font-medium text-white">No campaigns to evaluate</h3>
        <p className="mt-1 max-w-md text-xs text-slate-400">
          Create a campaign draft in the AI Campaign Planner first to run a strategic pre-launch audit.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Selector */}
      <div className="y3k-surface flex flex-col gap-4 rounded-xl p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="eval-campaign-select" className="text-xs font-medium text-slate-400">
            Target Campaign
          </label>
          <select
            id="eval-campaign-select"
            value={activeCampaign.id}
            onChange={(e) => onSelectCampaign(e.target.value)}
            className="rounded-lg border border-white/[0.12] bg-[#0B0E14] px-3 py-2 text-xs text-white focus:border-sky-400 focus:outline-none"
          >
            {campaigns.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title} ({c.status})
              </option>
            ))}
          </select>
          <span className="text-xs text-slate-400">
            {activeCampaign.brandName} · {activeCampaign.channels.join(' · ')}
          </span>
        </div>

        <button
          type="button"
          onClick={handleEvaluate}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-400 disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          {loading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Evaluating Campaign...
            </>
          ) : (
            <>
              <ShieldCheck className="h-3.5 w-3.5" />
              Run AI Campaign Evaluation
            </>
          )}
        </button>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Saved Evaluation History */}
        <aside className="y3k-surface rounded-xl p-5 xl:col-span-4">
          <h2 className="text-sm font-semibold text-white">Saved Evaluations</h2>
          <p className="mt-0.5 text-xs text-slate-400">Stored locally in this browser</p>

          {evaluations.length === 0 ? (
            <p className="mt-6 text-xs text-slate-400">
              No evaluations recorded yet. Select a campaign above and click Run AI Campaign Evaluation.
            </p>
          ) : (
            <div className="mt-4 space-y-2">
              {evaluations.map((ev) => (
                <div
                  key={ev.id}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-xs transition-colors ${
                    activeEvaluation?.id === ev.id
                      ? 'border-sky-400/50 bg-sky-400/10 text-white'
                      : 'border-white/[0.08] bg-[#0B0E14] text-slate-300 hover:border-white/[0.16]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveEvalId(ev.id)}
                    className="flex-1 text-left"
                  >
                    <div className="font-medium truncate">{ev.campaignTitle}</div>
                    <div className="mt-0.5 font-mono text-[11px] text-slate-400 tabular-nums">
                      Score {ev.overallScore}/100 · {ev.readinessTier}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteEvaluation(ev.id)}
                    className="text-slate-500 hover:text-rose-400"
                    aria-label="Delete evaluation"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </aside>

        {/* Evaluation Detail */}
        <section className="y3k-surface rounded-xl p-6 xl:col-span-8">
          {loading ? (
            <div className="space-y-4">
              <div className="h-8 w-1/3 animate-pulse rounded bg-white/[0.08]" />
              <div className="h-20 w-full animate-pulse rounded bg-white/[0.06]" />
              <div className="h-44 w-full animate-pulse rounded bg-white/[0.06]" />
            </div>
          ) : !activeEvaluation ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <ShieldCheck className="h-8 w-8 text-slate-500" />
              <h3 className="mt-3 text-base font-medium text-white">Ready to evaluate</h3>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-400">
                Run an AI audit on &ldquo;{activeCampaign.title}&rdquo; to stress-test hook clarity, audience alignment, conversion mechanics, and potential compliance risks.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="text-xs text-slate-400">
                    {activeEvaluation.campaignTitle} · {activeEvaluation.readinessTier}
                  </div>
                  <h2 className="mt-1 text-xl font-semibold text-white">
                    Campaign Readiness Audit
                  </h2>
                </div>
                <div className="rounded-lg border border-white/[0.1] bg-[#0B0E14] px-4 py-2.5 text-right">
                  <div className="text-[11px] text-slate-400">Audit Index</div>
                  <div className="font-mono text-2xl font-semibold text-sky-400 tabular-nums">
                    {activeEvaluation.overallScore}/100
                  </div>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-slate-300">
                {activeEvaluation.executiveSummary}
              </p>

              {/* Evaluation Criteria */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-white">Diagnostic Criteria</h3>
                <div className="divide-y divide-white/[0.08] rounded-xl border border-white/[0.08] bg-[#0B0E14]">
                  {activeEvaluation.dimensions.map((dim, idx) => (
                    <div key={idx} className="p-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-white">{dim.name}</span>
                        <span className="font-mono text-xs text-sky-400 tabular-nums">
                          {dim.score}/100 · {dim.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300">{dim.observation}</p>
                      <p className="text-xs text-emerald-300/90">
                        <span className="font-medium">Action: </span>
                        {dim.recommendation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Risk Checks */}
              {activeEvaluation.riskChecks.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-white">Risk & Friction Checks</h3>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {activeEvaluation.riskChecks.map((rc, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg border border-white/[0.08] bg-[#0B0E14] p-4"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-white">{rc.risk}</span>
                          <span className="text-amber-400">{rc.severity}</span>
                        </div>
                        <p className="mt-1.5 text-xs text-slate-400">{rc.mitigation}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Rewritten Hooks */}
              {activeEvaluation.rewrittenHooks.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-white">Upgraded Hook Variations</h3>
                  <div className="space-y-2.5">
                    {activeEvaluation.rewrittenHooks.map((rh, idx) => (
                      <div
                        key={idx}
                        className="flex flex-col gap-3 rounded-lg border border-white/[0.08] bg-[#0B0E14] p-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <div className="text-xs font-medium text-sky-400">{rh.channel}</div>
                          <div className="mt-1 text-sm font-medium text-white">
                            &ldquo;{rh.improvedHook}&rdquo;
                          </div>
                          <div className="mt-1 text-xs text-slate-400">{rh.whyItWorks}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onApplyHookToCampaign(
                              activeCampaign.id,
                              rh.channel,
                              rh.improvedHook
                            );
                            setAppliedIdx(idx);
                            setTimeout(() => setAppliedIdx(null), 2000);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.05] px-3 py-2 text-xs font-medium text-white hover:bg-white/[0.1] whitespace-nowrap shrink-0"
                        >
                          {appliedIdx === idx ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-400" />
                              Added
                            </>
                          ) : (
                            <>
                              <Plus className="h-3.5 w-3.5" />
                              Add to Campaign
                            </>
                          )}
                        </button>
                      </div>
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

import React, { useEffect, useState } from 'react';
import {
  Check,
  Loader2,
  Plus,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { Campaign, CampaignStatus } from '../types/segma';
import { AVAILABLE_CHANNELS } from '../services/storage';
import { generateCampaignPlan } from '../services/api';

interface CampaignPlannerViewProps {
  campaigns: Campaign[];
  selectedCampaignId: string | null;
  prefilledHook?: string | null;
  onConsumePrefilledHook?: () => void;
  onSelectCampaign: (id: string | null) => void;
  onSaveCampaign: (campaign: Campaign) => void;
  onDeleteCampaign: (id: string) => void;
  onEvaluateCampaign: (campaignId: string) => void;
}

function createBlankCampaign(prefilledHook?: string | null): Campaign {
  const now = new Date().toISOString();
  return {
    id: `cmp_${Date.now()}`,
    title: 'Untitled Campaign Draft',
    brandName: '',
    productOrOffer: '',
    targetAudience: '',
    goal: 'Brand Awareness & Qualified Leads',
    budget: '$5,000',
    durationWeeks: 4,
    channels: ['Instagram', 'TikTok', 'X (Twitter)'],
    tone: 'Sharp, modern, outcome-driven',
    status: 'Draft',
    strategySummary: '',
    coreAngle: '',
    keyHooks: prefilledHook
      ? [
          {
            hook: prefilledHook,
            channel: 'TikTok',
            format: 'Short-form Video',
            rationale: 'Imported from market intelligence.',
          },
        ]
      : [],
    contentPillars: [],
    weeklySchedule: [],
    projectedKPIs: {
      estimatedReach: '150K - 300K',
      targetEngagementRate: '4.2%',
      targetCTR: '1.8%',
      projectedConversions: '450 leads',
    },
    sampleCopy: [],
    metrics: {
      impressions: 0,
      engagements: 0,
      clicks: 0,
      conversions: 0,
      spend: 0,
      dailySeries: [
        { label: 'Wk 1', impressions: 0, engagements: 0, clicks: 0, conversions: 0 },
        { label: 'Wk 2', impressions: 0, engagements: 0, clicks: 0, conversions: 0 },
        { label: 'Wk 3', impressions: 0, engagements: 0, clicks: 0, conversions: 0 },
        { label: 'Wk 4', impressions: 0, engagements: 0, clicks: 0, conversions: 0 },
      ],
      channelBreakdown: [],
    },
    notes: '',
    createdAt: now,
    updatedAt: now,
  };
}

export const CampaignPlannerView: React.FC<CampaignPlannerViewProps> = ({
  campaigns,
  selectedCampaignId,
  prefilledHook,
  onConsumePrefilledHook,
  onSelectCampaign,
  onSaveCampaign,
  onDeleteCampaign,
  onEvaluateCampaign,
}) => {
  const [draft, setDraft] = useState<Campaign>(() => {
    const found = selectedCampaignId
      ? campaigns.find((c) => c.id === selectedCampaignId)
      : undefined;
    return found ? structuredClone(found) : createBlankCampaign(prefilledHook);
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (selectedCampaignId) {
      const found = campaigns.find((c) => c.id === selectedCampaignId);
      if (found) {
        setDraft(structuredClone(found));
      }
    }
  }, [selectedCampaignId, campaigns]);

  useEffect(() => {
    if (prefilledHook) {
      setDraft((prev) => ({
        ...prev,
        keyHooks: [
          {
            hook: prefilledHook,
            channel: prev.channels[0] || 'Instagram',
            format: 'Hook Angle',
            rationale: 'Imported from SEGMA intelligence.',
          },
          ...prev.keyHooks,
        ],
      }));
      onConsumePrefilledHook?.();
    }
  }, [prefilledHook, onConsumePrefilledHook]);

  const isExisting = campaigns.some((c) => c.id === draft.id);

  const toggleChannel = (channel: string) => {
    setDraft((prev) => {
      const exists = prev.channels.includes(channel);
      const next = exists
        ? prev.channels.filter((c) => c !== channel)
        : [...prev.channels, channel];
      return { ...prev, channels: next.length ? next : [channel] };
    });
  };

  const handleGenerateAI = async () => {
    setErrorMsg(null);
    if (!draft.brandName.trim() || !draft.productOrOffer.trim()) {
      setErrorMsg('Please enter both a Brand Name and Product / Offer before generating.');
      return;
    }

    setIsGenerating(true);
    try {
      const plan = await generateCampaignPlan({
        brandName: draft.brandName,
        productOrOffer: draft.productOrOffer,
        targetAudience: draft.targetAudience,
        goal: draft.goal,
        budget: draft.budget,
        durationWeeks: draft.durationWeeks,
        channels: draft.channels,
        tone: draft.tone,
      });

      const updated: Campaign = {
        ...draft,
        title: plan.campaignTitle || draft.title,
        strategySummary: plan.strategySummary || '',
        coreAngle: plan.coreAngle || '',
        keyHooks: Array.isArray(plan.keyHooks) ? plan.keyHooks : [],
        contentPillars: Array.isArray(plan.contentPillars) ? plan.contentPillars : [],
        weeklySchedule: Array.isArray(plan.weeklySchedule) ? plan.weeklySchedule : [],
        projectedKPIs: plan.projectedKPIs || draft.projectedKPIs,
        sampleCopy: Array.isArray(plan.sampleCopy) ? plan.sampleCopy : [],
        updatedAt: new Date().toISOString(),
      };
      setDraft(updated);
      onSaveCampaign(updated);
      onSelectCampaign(updated.id);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to generate campaign plan.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = () => {
    setErrorMsg(null);
    const toSave: Campaign = {
      ...draft,
      title: draft.title.trim() || `${draft.brandName || 'Untitled'} Campaign`,
      updatedAt: new Date().toISOString(),
    };
    setDraft(toSave);
    onSaveCampaign(toSave);
    onSelectCampaign(toSave.id);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleStartBlank = () => {
    onSelectCampaign(null);
    setDraft(createBlankCampaign());
    setErrorMsg(null);
  };

  const handleAddHook = () => {
    setDraft((prev) => ({
      ...prev,
      keyHooks: [
        ...prev.keyHooks,
        {
          hook: '',
          channel: prev.channels[0] || 'Instagram',
          format: 'Short-form Reel',
          rationale: '',
        },
      ],
    }));
  };

  return (
    <div className="space-y-6">
      {/* Top Workspace Selector Bar */}
      <div className="y3k-surface flex flex-col gap-4 rounded-xl p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="campaign-select" className="text-xs font-medium text-slate-400">
            Active Draft
          </label>
          <select
            id="campaign-select"
            value={isExisting ? draft.id : '__new__'}
            onChange={(e) => {
              const val = e.target.value;
              if (val === '__new__') {
                handleStartBlank();
              } else {
                onSelectCampaign(val);
              }
            }}
            className="rounded-lg border border-white/[0.12] bg-[#0B0E14] px-3 py-2 text-xs text-white focus:border-sky-400 focus:outline-none"
          >
            <option value="__new__">+ New Campaign Draft</option>
            {campaigns.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title} ({c.status})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleStartBlank}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.04] px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/[0.08] whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            New Draft
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {savedNotice && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
              <Check className="h-3.5 w-3.5" />
              Saved locally
            </span>
          )}
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-2 rounded-lg border border-white/[0.12] bg-white/[0.06] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-white/[0.12] whitespace-nowrap shrink-0"
          >
            <Save className="h-3.5 w-3.5" />
            Save Campaign
          </button>
          {isExisting && (
            <>
              <button
                type="button"
                onClick={() => onEvaluateCampaign(draft.id)}
                className="inline-flex items-center gap-2 rounded-lg border border-violet-400/30 bg-violet-500/10 px-4 py-2 text-xs font-medium text-violet-200 transition-colors hover:bg-violet-500/20 whitespace-nowrap shrink-0"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Evaluate Brief
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteCampaign(draft.id);
                  handleStartBlank();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-300 transition-colors hover:bg-rose-500/20 whitespace-nowrap shrink-0"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </>
          )}
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {errorMsg}
        </div>
      )}

      {/* Split Layout: Brief & Generator (Left) + Editable Strategy Blueprint (Right) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Campaign Brief Form */}
        <section className="y3k-surface rounded-xl p-6 xl:col-span-5">
          <div className="border-b border-white/[0.08] pb-4">
            <h2 className="text-lg font-semibold text-white">Campaign Brief</h2>
            <p className="mt-1 text-xs text-slate-400">
              Define your positioning parameters and let Gemini build a multi-channel rollout.
            </p>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300">Campaign Title</label>
              <input
                type="text"
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                placeholder="e.g. Q4 Precision Launch"
                className="mt-1.5 w-full rounded-lg border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-300">Brand Name</label>
                <input
                  type="text"
                  value={draft.brandName}
                  onChange={(e) => setDraft({ ...draft, brandName: e.target.value })}
                  placeholder="e.g. Vektor Labs"
                  className="mt-1.5 w-full rounded-lg border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300">Lifecycle Status</label>
                <select
                  value={draft.status}
                  onChange={(e) =>
                    setDraft({ ...draft, status: e.target.value as CampaignStatus })
                  }
                  className="mt-1.5 w-full rounded-lg border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                >
                  <option value="Draft">Draft</option>
                  <option value="Active">Active</option>
                  <option value="Paused">Paused</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">Product or Offer</label>
              <textarea
                rows={2}
                value={draft.productOrOffer}
                onChange={(e) => setDraft({ ...draft, productOrOffer: e.target.value })}
                placeholder="Describe the core product, feature drop, or offer..."
                className="mt-1.5 w-full rounded-lg border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">Target Audience</label>
              <input
                type="text"
                value={draft.targetAudience}
                onChange={(e) => setDraft({ ...draft, targetAudience: e.target.value })}
                placeholder="e.g. Hardware founders, endurance athletes, 24-40"
                className="mt-1.5 w-full rounded-lg border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">Primary Goal</label>
              <input
                type="text"
                value={draft.goal}
                onChange={(e) => setDraft({ ...draft, goal: e.target.value })}
                placeholder="e.g. Waitlist signups, product demos, launch sellout"
                className="mt-1.5 w-full rounded-lg border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-300">Budget</label>
                <input
                  type="text"
                  value={draft.budget}
                  onChange={(e) => setDraft({ ...draft, budget: e.target.value })}
                  placeholder="$5,000"
                  className="mt-1.5 w-full rounded-lg border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2 font-mono text-sm text-white tabular-nums focus:border-sky-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300">Duration (Weeks)</label>
                <input
                  type="number"
                  min={1}
                  max={52}
                  value={draft.durationWeeks}
                  onChange={(e) =>
                    setDraft({ ...draft, durationWeeks: Math.max(1, Number(e.target.value) || 4) })
                  }
                  className="mt-1.5 w-full rounded-lg border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2 font-mono text-sm text-white tabular-nums focus:border-sky-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">Channels</label>
              <div className="mt-2 flex flex-wrap gap-2">
                {AVAILABLE_CHANNELS.map((ch) => {
                  const active = draft.channels.includes(ch);
                  return (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => toggleChannel(ch)}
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

            <div>
              <label className="block text-xs font-medium text-slate-300">Brand Voice & Tone</label>
              <input
                type="text"
                value={draft.tone}
                onChange={(e) => setDraft({ ...draft, tone: e.target.value })}
                placeholder="e.g. Precision engineering, calm authority"
                className="mt-1.5 w-full rounded-lg border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={handleGenerateAI}
              disabled={isGenerating}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating Strategy...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate Strategy with AI
                </>
              )}
            </button>
          </div>
        </section>

        {/* Editable Strategy Output */}
        <section className="y3k-surface rounded-xl p-6 xl:col-span-7">
          <div className="border-b border-white/[0.08] pb-4">
            <h2 className="text-lg font-semibold text-white">Strategy & Creative Blueprint</h2>
            <p className="mt-1 text-xs text-slate-400">
              Edit any generated field directly before saving to your device.
            </p>
          </div>

          <div className="mt-5 space-y-6">
            <div>
              <label className="block text-xs font-medium text-slate-300">Core Positioning Angle</label>
              <input
                type="text"
                value={draft.coreAngle}
                onChange={(e) => setDraft({ ...draft, coreAngle: e.target.value })}
                placeholder="Single-sentence strategic wedge..."
                className="mt-1.5 w-full rounded-lg border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">Executive Strategy Summary</label>
              <textarea
                rows={3}
                value={draft.strategySummary}
                onChange={(e) => setDraft({ ...draft, strategySummary: e.target.value })}
                placeholder="Generate with AI or author your campaign rollout narrative..."
                className="mt-1.5 w-full rounded-lg border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2 text-sm leading-relaxed text-slate-200 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </div>

            {/* Projected KPIs */}
            <div className="grid grid-cols-2 gap-3 border-y border-white/[0.08] py-4 sm:grid-cols-4">
              <div>
                <div className="text-xs text-slate-400">Est. Reach</div>
                <input
                  type="text"
                  value={draft.projectedKPIs.estimatedReach}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      projectedKPIs: { ...draft.projectedKPIs, estimatedReach: e.target.value },
                    })
                  }
                  className="mt-1 w-full bg-transparent font-mono text-sm font-semibold text-white tabular-nums focus:outline-none"
                />
              </div>
              <div>
                <div className="text-xs text-slate-400">Target Eng. Rate</div>
                <input
                  type="text"
                  value={draft.projectedKPIs.targetEngagementRate}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      projectedKPIs: {
                        ...draft.projectedKPIs,
                        targetEngagementRate: e.target.value,
                      },
                    })
                  }
                  className="mt-1 w-full bg-transparent font-mono text-sm font-semibold text-sky-400 tabular-nums focus:outline-none"
                />
              </div>
              <div>
                <div className="text-xs text-slate-400">Target CTR</div>
                <input
                  type="text"
                  value={draft.projectedKPIs.targetCTR}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      projectedKPIs: { ...draft.projectedKPIs, targetCTR: e.target.value },
                    })
                  }
                  className="mt-1 w-full bg-transparent font-mono text-sm font-semibold text-white tabular-nums focus:outline-none"
                />
              </div>
              <div>
                <div className="text-xs text-slate-400">Conversions</div>
                <input
                  type="text"
                  value={draft.projectedKPIs.projectedConversions}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      projectedKPIs: {
                        ...draft.projectedKPIs,
                        projectedConversions: e.target.value,
                      },
                    })
                  }
                  className="mt-1 w-full bg-transparent font-mono text-sm font-semibold text-emerald-400 tabular-nums focus:outline-none"
                />
              </div>
            </div>

            {/* Key Hooks */}
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">Creative Hooks</h3>
                <button
                  type="button"
                  onClick={handleAddHook}
                  className="inline-flex items-center gap-1 text-xs font-medium text-sky-400 hover:text-sky-300"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Hook
                </button>
              </div>

              {draft.keyHooks.length === 0 ? (
                <p className="mt-2 text-xs text-slate-400">
                  No hooks drafted yet. Generate with AI or click Add Hook to write your own.
                </p>
              ) : (
                <div className="mt-3 divide-y divide-white/[0.08] rounded-lg border border-white/[0.08] bg-[#0B0E14]">
                  {draft.keyHooks.map((item, idx) => (
                    <div key={idx} className="space-y-2 p-3.5">
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sky-400">{item.channel}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.format}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              keyHooks: prev.keyHooks.filter((_, i) => i !== idx),
                            }))
                          }
                          className="text-slate-500 hover:text-rose-400"
                          aria-label="Remove hook"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={item.hook}
                        onChange={(e) => {
                          const next = [...draft.keyHooks];
                          next[idx] = { ...next[idx], hook: e.target.value };
                          setDraft({ ...draft, keyHooks: next });
                        }}
                        placeholder="Hook opening line..."
                        className="w-full bg-transparent text-sm font-medium text-white focus:outline-none"
                      />
                      {item.rationale && (
                        <p className="text-xs text-slate-400">{item.rationale}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Content Pillars & Weekly Rollout */}
            {draft.contentPillars.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-white">Content Pillars</h3>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {draft.contentPillars.map((pillar, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg border border-white/[0.08] bg-[#0B0E14] p-3.5"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs font-semibold text-white">{pillar.pillar}</span>
                        <span className="font-mono text-xs text-sky-400 tabular-nums">
                          {pillar.sharePercent}%
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                        {pillar.examples}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {draft.weeklySchedule.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-white">Execution Schedule</h3>
                <div className="mt-3 divide-y divide-white/[0.08] rounded-lg border border-white/[0.08] bg-[#0B0E14]">
                  {draft.weeklySchedule.map((wk, idx) => (
                    <div key={idx} className="grid grid-cols-1 gap-2 p-3.5 sm:grid-cols-12">
                      <div className="font-mono text-xs font-medium text-sky-400 sm:col-span-3">
                        {wk.week}
                      </div>
                      <div className="sm:col-span-9">
                        <div className="text-xs font-semibold text-white">{wk.focus}</div>
                        <div className="mt-0.5 text-xs text-slate-400">{wk.deliverables}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {draft.sampleCopy.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-white">Channel Copy Drafts</h3>
                <div className="mt-3 space-y-3">
                  {draft.sampleCopy.map((copy, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg border border-white/[0.08] bg-[#0B0E14] p-4"
                    >
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span className="font-medium text-sky-400">{copy.channel}</span>
                        <span>CTA: {copy.cta}</span>
                      </div>
                      <div className="mt-1.5 text-sm font-semibold text-white">{copy.headline}</div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">{copy.body}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-300">Internal Notes</label>
              <textarea
                rows={2}
                value={draft.notes}
                onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
                placeholder="Production notes, creator reminders, or budget rules..."
                className="mt-1.5 w-full rounded-lg border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

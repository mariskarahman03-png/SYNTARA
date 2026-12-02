import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BarChart3,
  Copy,
  Edit3,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type { Campaign, CampaignStatus, NavSection } from '../types/segma';

interface DashboardViewProps {
  campaigns: Campaign[];
  evaluationsCount: number;
  trendsCount: number;
  onNavigate: (section: NavSection) => void;
  onEditCampaign: (campaignId: string) => void;
  onEvaluateCampaign: (campaignId: string) => void;
  onInspectPerformance: (campaignId: string) => void;
  onDuplicateCampaign: (campaignId: string) => void;
  onDeleteCampaign: (campaignId: string) => void;
  onCreateNewCampaign: () => void;
}

const STATUS_OPTIONS: ('All' | CampaignStatus)[] = ['All', 'Active', 'Draft', 'Paused', 'Completed'];

export const DashboardView: React.FC<DashboardViewProps> = ({
  campaigns,
  evaluationsCount,
  trendsCount,
  onNavigate,
  onEditCampaign,
  onEvaluateCampaign,
  onInspectPerformance,
  onDuplicateCampaign,
  onDeleteCampaign,
  onCreateNewCampaign,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | CampaignStatus>('All');
  const [imageFailed, setImageFailed] = useState(false);

  const totals = useMemo(() => {
    const activeCount = campaigns.filter((c) => c.status === 'Active').length;
    const impressions = campaigns.reduce((sum, c) => sum + (c.metrics?.impressions || 0), 0);
    const engagements = campaigns.reduce((sum, c) => sum + (c.metrics?.engagements || 0), 0);
    const conversions = campaigns.reduce((sum, c) => sum + (c.metrics?.conversions || 0), 0);
    const engagementRate = impressions > 0 ? ((engagements / impressions) * 100).toFixed(2) : '0.00';
    return { activeCount, impressions, engagementRate, conversions };
  }, [campaigns]);

  const filteredCampaigns = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return campaigns.filter((c) => {
      const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
      const matchesQuery =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.brandName.toLowerCase().includes(q) ||
        c.channels.some((ch) => ch.toLowerCase().includes(q));
      return matchesStatus && matchesQuery;
    });
  }, [campaigns, searchQuery, statusFilter]);

  const renderStatusLabel = (status: CampaignStatus) => {
    switch (status) {
      case 'Active':
        return <span className="text-xs font-medium text-emerald-400">Active</span>;
      case 'Draft':
        return <span className="text-xs font-medium text-amber-400">Draft</span>;
      case 'Paused':
        return <span className="text-xs font-medium text-slate-400">Paused</span>;
      case 'Completed':
        return <span className="text-xs font-medium text-sky-400">Completed</span>;
    }
  };

  return (
    <div className="space-y-8">
      {/* Y3K Focal Hero Strip */}
      <section className="y3k-surface relative overflow-hidden rounded-xl">
        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="relative z-10 flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span>Open-Access Intelligence</span>
                <span aria-hidden="true">·</span>
                <span>Local Browser Workspace</span>
                <span aria-hidden="true">·</span>
                <span>{trendsCount} Saved Trend Reports</span>
              </div>
              <h1 className="max-w-xl text-2xl font-semibold tracking-tight text-white sm:text-3xl [text-wrap:balance]">
                Command social strategy, creative hooks, and campaign evaluation in one workspace.
              </h1>
              <p className="max-w-xl text-sm leading-relaxed text-slate-300">
                Build multi-channel strategies with Gemini AI, ground creative angles in live market trends, and manage drafts directly on your device with zero account friction.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onCreateNewCampaign}
                className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400 focus-visible:outline-2 focus-visible:outline-sky-300 whitespace-nowrap shrink-0"
              >
                <Plus className="h-4 w-4" />
                Plan New Campaign
              </button>
              <button
                type="button"
                onClick={() => onNavigate('agent')}
                className="inline-flex items-center gap-2 rounded-lg border border-white/[0.12] bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-slate-100 transition-colors hover:bg-white/[0.08] whitespace-nowrap shrink-0"
              >
                Consult AI Agent
                <ArrowUpRight className="h-4 w-4 text-slate-400" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('trends')}
                className="inline-flex items-center gap-2 rounded-lg border border-white/[0.12] bg-transparent px-4 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-white/[0.05] hover:text-white whitespace-nowrap shrink-0"
              >
                Explore Trends
              </button>
            </div>
          </div>

          <div className="relative min-h-[200px] border-t border-white/[0.08] lg:col-span-5 lg:min-h-full lg:border-t-0 lg:border-l">
            {!imageFailed ? (
              <img
                src="/src/assets/images/y3k_chrome_horizon_1796178150726.jpg"
                alt="SEGMA.AI brushed titanium sculptural centerpiece"
                referrerPolicy="no-referrer"
                onError={() => setImageFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="y3k-grid-bg flex h-full w-full items-center justify-center bg-gradient-to-br from-[#121824] via-[#0B0E14] to-[#0E1726] p-6">
                <div className="text-center">
                  <div className="font-display text-xl font-semibold tracking-tight text-slate-200">
                    SEGMA.AI
                  </div>
                  <div className="mt-1 text-xs text-slate-400">Open-Access Campaign Engine</div>
                </div>
              </div>
            )}
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#10141D] via-[#10141D]/30 to-transparent"
              aria-hidden="true"
            />
          </div>
        </div>
      </section>

      {/* Full-width 4-column KPI strip */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="y3k-surface rounded-xl p-5">
          <div className="text-xs font-medium text-slate-400">Saved Campaigns</div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="font-mono text-2xl font-semibold text-white tabular-nums">
              {campaigns.length}
            </span>
            <span className="text-xs text-emerald-400 tabular-nums">{totals.activeCount} active</span>
          </div>
        </div>

        <div className="y3k-surface rounded-xl p-5">
          <div className="text-xs font-medium text-slate-400">Tracked Impressions</div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="font-mono text-2xl font-semibold text-white tabular-nums">
              {totals.impressions.toLocaleString()}
            </span>
            <span className="text-xs text-slate-400">Portfolio sum</span>
          </div>
        </div>

        <div className="y3k-surface rounded-xl p-5">
          <div className="text-xs font-medium text-slate-400">Blended Engagement Rate</div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="font-mono text-2xl font-semibold text-white tabular-nums">
              {totals.engagementRate}%
            </span>
            <span className="text-xs text-sky-400">All channels</span>
          </div>
        </div>

        <div className="y3k-surface rounded-xl p-5">
          <div className="text-xs font-medium text-slate-400">Conversions & Audits</div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="font-mono text-2xl font-semibold text-white tabular-nums">
              {totals.conversions.toLocaleString()}
            </span>
            <span className="text-xs text-slate-400 tabular-nums">{evaluationsCount} AI audits</span>
          </div>
        </div>
      </section>

      {/* Active Campaign Portfolio Table */}
      <section className="y3k-surface rounded-xl">
        <div className="flex flex-col gap-4 border-b border-white/[0.08] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">Campaign Workspace</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Create, edit, evaluate, or analyze your locally stored campaigns without signing in.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter campaigns..."
                className="w-48 rounded-lg border border-white/[0.1] bg-[#0B0E14] py-1.5 pr-3 pl-8 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none sm:w-56"
              />
            </div>

            <div className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#0B0E14] p-1">
              {STATUS_OPTIONS.map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    statusFilter === status
                      ? 'bg-white/[0.12] text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredCampaigns.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <h3 className="text-base font-medium text-white">
              {campaigns.length === 0
                ? 'No campaigns stored on this device yet'
                : 'No campaigns match your current filter'}
            </h3>
            <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-400">
              {campaigns.length === 0
                ? 'Generate a complete multi-channel campaign strategy with AI or craft a draft manually. Everything saves straight to your browser.'
                : 'Adjust your search query or status filter to view your saved campaigns.'}
            </p>
            <button
              type="button"
              onClick={onCreateNewCampaign}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-400 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              Create First Campaign
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-white/[0.08] text-xs font-medium text-slate-400">
                  <th className="px-5 py-3.5">Campaign</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Channels</th>
                  <th className="px-4 py-3.5 text-right">Budget</th>
                  <th className="px-4 py-3.5 text-right">Impressions</th>
                  <th className="px-4 py-3.5 text-right">Conversions</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-sm">
                {filteredCampaigns.map((cmp) => (
                  <tr key={cmp.id} className="transition-colors hover:bg-white/[0.025]">
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => onEditCampaign(cmp.id)}
                        className="text-left font-medium text-white hover:text-sky-400 transition-colors"
                      >
                        {cmp.title}
                      </button>
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-400">
                        <span>{cmp.brandName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate max-w-[240px]">{cmp.goal}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      {renderStatusLabel(cmp.status)}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-300">
                      {cmp.channels.join(' · ')}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs text-slate-200 tabular-nums whitespace-nowrap">
                      {cmp.budget}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs text-slate-200 tabular-nums whitespace-nowrap">
                      {(cmp.metrics?.impressions || 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs text-slate-200 tabular-nums whitespace-nowrap">
                      {(cmp.metrics?.conversions || 0).toLocaleString()}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onEditCampaign(cmp.id)}
                          title="Edit in Campaign Planner"
                          className="rounded-md p-2 text-slate-400 transition-colors hover:bg-white/[0.07] hover:text-white"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onInspectPerformance(cmp.id)}
                          title="Performance & Engagement"
                          className="rounded-md p-2 text-slate-400 transition-colors hover:bg-white/[0.07] hover:text-sky-400"
                        >
                          <BarChart3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEvaluateCampaign(cmp.id)}
                          title="AI Campaign Evaluation"
                          className="rounded-md p-2 text-slate-400 transition-colors hover:bg-white/[0.07] hover:text-violet-400"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDuplicateCampaign(cmp.id)}
                          title="Duplicate Campaign"
                          className="rounded-md p-2 text-slate-400 transition-colors hover:bg-white/[0.07] hover:text-white"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteCampaign(cmp.id)}
                          title="Delete Campaign"
                          className="rounded-md p-2 text-slate-400 transition-colors hover:bg-rose-500/15 hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Quick Module Launch Strip */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <button
          type="button"
          onClick={() => onNavigate('trends')}
          className="y3k-surface group flex flex-col justify-between rounded-xl p-5 text-left transition-colors hover:border-sky-400/40"
        >
          <div>
            <div className="text-xs font-medium text-sky-400">Market Signals</div>
            <h3 className="mt-1.5 text-base font-semibold text-white">Trend Analysis</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Surface emerging platform formats and search-grounded breakout hooks for your niche.
            </p>
          </div>
          <div className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-slate-200 group-hover:text-sky-300">
            Open Trend Radar
            <ArrowUpRight className="h-3.5 w-3.5" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('competitors')}
          className="y3k-surface group flex flex-col justify-between rounded-xl p-5 text-left transition-colors hover:border-sky-400/40"
        >
          <div>
            <div className="text-xs font-medium text-sky-400">Competitive Intelligence</div>
            <h3 className="mt-1.5 text-base font-semibold text-white">Competitor Analysis</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Benchmark competitor messaging angles, cadence gaps, and counter-campaign plays.
            </p>
          </div>
          <div className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-slate-200 group-hover:text-sky-300">
            Audit Competitors
            <ArrowUpRight className="h-3.5 w-3.5" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('integrations')}
          className="y3k-surface group flex flex-col justify-between rounded-xl p-5 text-left transition-colors hover:border-sky-400/40"
        >
          <div>
            <div className="text-xs font-medium text-sky-400">Channel Connections</div>
            <h3 className="mt-1.5 text-base font-semibold text-white">Social Media Integration</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Inspect official OAuth 2.0 connection requirements and authorize live platform accounts.
            </p>
          </div>
          <div className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-slate-200 group-hover:text-sky-300">
            Manage Platform OAuth
            <ArrowUpRight className="h-3.5 w-3.5" />
          </div>
        </button>
      </section>
    </div>
  );
};

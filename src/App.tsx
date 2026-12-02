import { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Bot,
  Compass,
  HardDrive,
  LayoutDashboard,
  Link2,
  Menu,
  Plus,
  Radar,
  ShieldCheck,
  TrendingUp,
  X,
} from 'lucide-react';
import type {
  AgentMessage,
  Campaign,
  CampaignEvaluation,
  CompetitorReport,
  NavSection,
  SegmaWorkspaceState,
  TrendReport,
} from './types/segma';
import {
  clearAllLocalData,
  importWorkspaceJson,
  loadWorkspace,
  resetStarterWorkspace,
  saveWorkspace,
} from './services/storage';
import { DashboardView } from './components/DashboardView';
import { CampaignPlannerView } from './components/CampaignPlannerView';
import { TrendAnalysisView } from './components/TrendAnalysisView';
import { CompetitorAnalysisView } from './components/CompetitorAnalysisView';
import { PerformanceView } from './components/PerformanceView';
import { EvaluationView } from './components/EvaluationView';
import { SocialIntegrationsView } from './components/SocialIntegrationsView';
import { AgentView } from './components/AgentView';
import { LocalDataModal } from './components/LocalDataModal';

interface NavItem {
  id: NavSection;
  label: string;
  icon: typeof LayoutDashboard;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'planner', label: 'Campaign Planner', icon: Compass },
  { id: 'trends', label: 'Trend Analysis', icon: TrendingUp },
  { id: 'competitors', label: 'Competitor Analysis', icon: Radar },
  { id: 'performance', label: 'Performance', icon: BarChart3 },
  { id: 'evaluation', label: 'AI Evaluation', icon: ShieldCheck },
  { id: 'integrations', label: 'Social Integrations', icon: Link2 },
  { id: 'agent', label: 'SEGMA AI Agent', icon: Bot },
];

export default function App() {
  // Open Access: load workspace directly from device localStorage and land on Dashboard immediately
  const [workspace, setWorkspace] = useState<SegmaWorkspaceState>(() => loadWorkspace());
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(
    () => loadWorkspace().campaigns[0]?.id ?? null
  );
  const [prefilledHook, setPrefilledHook] = useState<string | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [dataModalOpen, setDataModalOpen] = useState(false);

  const persist = useCallback((updater: (prev: SegmaWorkspaceState) => SegmaWorkspaceState) => {
    setWorkspace((prev) => {
      const next = updater(prev);
      return saveWorkspace(next);
    });
  }, []);

  useEffect(() => {
    if (
      selectedCampaignId &&
      !workspace.campaigns.some((c) => c.id === selectedCampaignId)
    ) {
      setSelectedCampaignId(workspace.campaigns[0]?.id ?? null);
    }
  }, [workspace.campaigns, selectedCampaignId]);

  const handleSaveCampaign = (campaign: Campaign) => {
    persist((prev) => {
      const exists = prev.campaigns.some((c) => c.id === campaign.id);
      const campaigns = exists
        ? prev.campaigns.map((c) => (c.id === campaign.id ? campaign : c))
        : [campaign, ...prev.campaigns];
      return { ...prev, campaigns };
    });
    setSelectedCampaignId(campaign.id);
  };

  const handleDeleteCampaign = (id: string) => {
    persist((prev) => ({
      ...prev,
      campaigns: prev.campaigns.filter((c) => c.id !== id),
    }));
  };

  const handleDuplicateCampaign = (id: string) => {
    const source = workspace.campaigns.find((c) => c.id === id);
    if (!source) return;
    const now = new Date().toISOString();
    const copy: Campaign = {
      ...structuredClone(source),
      id: `cmp_${Date.now()}`,
      title: `${source.title} (Copy)`,
      status: 'Draft',
      createdAt: now,
      updatedAt: now,
    };
    handleSaveCampaign(copy);
  };

  const handleUpdateMetrics = (campaignId: string, metrics: Campaign['metrics']) => {
    persist((prev) => ({
      ...prev,
      campaigns: prev.campaigns.map((c) =>
        c.id === campaignId ? { ...c, metrics, updatedAt: new Date().toISOString() } : c
      ),
    }));
  };

  const handleSaveTrendReport = (report: TrendReport) => {
    persist((prev) => ({
      ...prev,
      trendReports: [report, ...prev.trendReports],
    }));
  };

  const handleDeleteTrendReport = (id: string) => {
    persist((prev) => ({
      ...prev,
      trendReports: prev.trendReports.filter((r) => r.id !== id),
    }));
  };

  const handleSaveCompetitorReport = (report: CompetitorReport) => {
    persist((prev) => ({
      ...prev,
      competitorReports: [report, ...prev.competitorReports],
    }));
  };

  const handleDeleteCompetitorReport = (id: string) => {
    persist((prev) => ({
      ...prev,
      competitorReports: prev.competitorReports.filter((r) => r.id !== id),
    }));
  };

  const handleSaveEvaluation = (evaluation: CampaignEvaluation) => {
    persist((prev) => ({
      ...prev,
      evaluations: [evaluation, ...prev.evaluations],
    }));
  };

  const handleDeleteEvaluation = (id: string) => {
    persist((prev) => ({
      ...prev,
      evaluations: prev.evaluations.filter((e) => e.id !== id),
    }));
  };

  const handleApplyHookToCampaign = (campaignId: string, channel: string, hook: string) => {
    persist((prev) => ({
      ...prev,
      campaigns: prev.campaigns.map((c) => {
        if (c.id !== campaignId) return c;
        return {
          ...c,
          keyHooks: [
            {
              hook,
              channel,
              format: 'AI Evaluation Upgrade',
              rationale: 'Applied from AI Campaign Evaluation.',
            },
            ...c.keyHooks,
          ],
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
  };

  const handleAppendAgentMessages = (newMsgs: AgentMessage[]) => {
    persist((prev) => ({
      ...prev,
      agentMessages: [...prev.agentMessages, ...newMsgs],
    }));
  };

  const handleClearAgentMessages = () => {
    persist((prev) => ({
      ...prev,
      agentMessages: [
        {
          id: `msg_${Date.now()}`,
          role: 'assistant',
          text: 'Conversation reset. Ready to assist with your campaigns, creative hooks, and channel strategy.',
          createdAt: new Date().toISOString(),
        },
      ],
    }));
  };

  const handleSendHookToPlanner = (hook: string) => {
    setPrefilledHook(hook);
    setActiveSection('planner');
  };

  const currentNavLabel =
    NAV_ITEMS.find((n) => n.id === activeSection)?.label || 'Dashboard';

  const navigateTo = (section: NavSection) => {
    setActiveSection(section);
    setMobileNavOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-[#090B10] text-slate-100">
      {/* Mobile Sidebar Backdrop */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar Navigation (260px) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-white/[0.08] bg-[#0B0E14] transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/[0.08] px-6">
          <button
            type="button"
            onClick={() => navigateTo('dashboard')}
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            SEGMA.AI
          </button>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="rounded-md p-1.5 text-slate-400 hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white/[0.09] text-white'
                    : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-100'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-sky-400' : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Device-Specific Local Data Control (No Auth / Account Required) */}
        <div className="border-t border-white/[0.08] p-4">
          <div className="text-xs text-slate-400">Saved on this device</div>
          <div className="mt-0.5 font-mono text-[11px] text-slate-500 tabular-nums">
            {workspace.campaigns.length} campaigns · Local browser
          </div>
          <button
            type="button"
            onClick={() => setDataModalOpen(true)}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-white/[0.1] bg-white/[0.04] px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-white/[0.08] hover:text-white whitespace-nowrap shrink-0"
          >
            <HardDrive className="h-3.5 w-3.5 text-sky-400" />
            Manage Local Data
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar Contract: Breadcrumb on left, 1 primary action on right */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-6 border-b border-white/[0.08] bg-[#090B10]/90 px-4 backdrop-blur-md sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="rounded-lg p-2 text-slate-400 hover:bg-white/[0.06] hover:text-white lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm whitespace-nowrap">
              <span className="text-slate-400">SEGMA.AI</span>
              <span className="text-slate-600" aria-hidden="true">
                /
              </span>
              <span className="font-medium text-white truncate">{currentNavLabel}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setSelectedCampaignId(null);
              navigateTo('planner');
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-400 whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            New Campaign
          </button>
        </header>

        {/* Active Workspace Viewport */}
        <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-6 sm:px-8 sm:py-8">
          {activeSection === 'dashboard' && (
            <DashboardView
              campaigns={workspace.campaigns}
              evaluationsCount={workspace.evaluations.length}
              trendsCount={workspace.trendReports.length}
              onNavigate={navigateTo}
              onEditCampaign={(id) => {
                setSelectedCampaignId(id);
                navigateTo('planner');
              }}
              onEvaluateCampaign={(id) => {
                setSelectedCampaignId(id);
                navigateTo('evaluation');
              }}
              onInspectPerformance={(id) => {
                setSelectedCampaignId(id);
                navigateTo('performance');
              }}
              onDuplicateCampaign={handleDuplicateCampaign}
              onDeleteCampaign={handleDeleteCampaign}
              onCreateNewCampaign={() => {
                setSelectedCampaignId(null);
                navigateTo('planner');
              }}
            />
          )}

          {activeSection === 'planner' && (
            <CampaignPlannerView
              campaigns={workspace.campaigns}
              selectedCampaignId={selectedCampaignId}
              prefilledHook={prefilledHook}
              onConsumePrefilledHook={() => setPrefilledHook(null)}
              onSelectCampaign={setSelectedCampaignId}
              onSaveCampaign={handleSaveCampaign}
              onDeleteCampaign={handleDeleteCampaign}
              onEvaluateCampaign={(id) => {
                setSelectedCampaignId(id);
                navigateTo('evaluation');
              }}
            />
          )}

          {activeSection === 'trends' && (
            <TrendAnalysisView
              reports={workspace.trendReports}
              defaultNiche={workspace.preferences.defaultNiche}
              onSaveReport={handleSaveTrendReport}
              onDeleteReport={handleDeleteTrendReport}
              onSendHookToPlanner={handleSendHookToPlanner}
            />
          )}

          {activeSection === 'competitors' && (
            <CompetitorAnalysisView
              reports={workspace.competitorReports}
              defaultBrand={workspace.preferences.defaultBrand}
              defaultNiche={workspace.preferences.defaultNiche}
              onSaveReport={handleSaveCompetitorReport}
              onDeleteReport={handleDeleteCompetitorReport}
              onSendHookToPlanner={handleSendHookToPlanner}
            />
          )}

          {activeSection === 'performance' && (
            <PerformanceView
              campaigns={workspace.campaigns}
              selectedCampaignId={selectedCampaignId}
              onSelectCampaign={setSelectedCampaignId}
              onUpdateCampaignMetrics={handleUpdateMetrics}
            />
          )}

          {activeSection === 'evaluation' && (
            <EvaluationView
              campaigns={workspace.campaigns}
              evaluations={workspace.evaluations}
              selectedCampaignId={selectedCampaignId}
              onSelectCampaign={setSelectedCampaignId}
              onSaveEvaluation={handleSaveEvaluation}
              onDeleteEvaluation={handleDeleteEvaluation}
              onApplyHookToCampaign={handleApplyHookToCampaign}
            />
          )}

          {activeSection === 'integrations' && <SocialIntegrationsView />}

          {activeSection === 'agent' && (
            <AgentView
              messages={workspace.agentMessages}
              campaigns={workspace.campaigns}
              onAppendMessages={handleAppendAgentMessages}
              onClearMessages={handleClearAgentMessages}
            />
          )}
        </main>
      </div>

      <LocalDataModal
        isOpen={dataModalOpen}
        onClose={() => setDataModalOpen(false)}
        workspace={workspace}
        onClearAll={() => {
          const cleared = clearAllLocalData();
          setWorkspace(cleared);
          setSelectedCampaignId(null);
        }}
        onResetStarter={() => {
          const reset = resetStarterWorkspace();
          setWorkspace(reset);
          setSelectedCampaignId(reset.campaigns[0]?.id ?? null);
        }}
        onImportJson={(raw) => {
          const imported = importWorkspaceJson(raw);
          setWorkspace(imported);
          setSelectedCampaignId(imported.campaigns[0]?.id ?? null);
        }}
      />
    </div>
  );
}

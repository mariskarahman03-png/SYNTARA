export type NavSection =
  | 'dashboard'
  | 'planner'
  | 'trends'
  | 'competitors'
  | 'performance'
  | 'evaluation'
  | 'integrations'
  | 'agent';

export type CampaignStatus = 'Draft' | 'Active' | 'Paused' | 'Completed';

export interface CampaignHook {
  hook: string;
  channel: string;
  format: string;
  rationale: string;
}

export interface ContentPillar {
  pillar: string;
  sharePercent: number;
  examples: string;
}

export interface WeeklyScheduleItem {
  week: string;
  focus: string;
  deliverables: string;
}

export interface SampleCopyItem {
  channel: string;
  headline: string;
  body: string;
  cta: string;
}

export interface DailyMetricPoint {
  label: string;
  impressions: number;
  engagements: number;
  clicks: number;
  conversions: number;
}

export interface ChannelPerformance {
  channel: string;
  impressions: number;
  engagements: number;
  clicks: number;
  spend: number;
  conversions: number;
}

export interface CampaignMetrics {
  impressions: number;
  engagements: number;
  clicks: number;
  conversions: number;
  spend: number;
  dailySeries: DailyMetricPoint[];
  channelBreakdown: ChannelPerformance[];
}

export interface Campaign {
  id: string;
  title: string;
  brandName: string;
  productOrOffer: string;
  targetAudience: string;
  goal: string;
  budget: string;
  durationWeeks: number;
  channels: string[];
  tone: string;
  status: CampaignStatus;
  strategySummary: string;
  coreAngle: string;
  keyHooks: CampaignHook[];
  contentPillars: ContentPillar[];
  weeklySchedule: WeeklyScheduleItem[];
  projectedKPIs: {
    estimatedReach: string;
    targetEngagementRate: string;
    targetCTR: string;
    projectedConversions: string;
  };
  sampleCopy: SampleCopyItem[];
  metrics: CampaignMetrics;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface TrendItem {
  title: string;
  platform: string;
  momentum: 'Rising' | 'Peaking' | 'Emerging' | string;
  velocityLabel: string;
  summary: string;
  creativeFormat: string;
  campaignHook: string;
}

export interface TrendReport {
  id: string;
  niche: string;
  region: string;
  timeframe: string;
  platforms: string[];
  executiveOverview: string;
  trends: TrendItem[];
  hashtagsAndKeywords: string[];
  formatShifts: { shift: string; guidance: string }[];
  sources: { title: string; uri: string }[];
  createdAt: string;
}

export interface CompetitorProfile {
  name: string;
  primaryChannels: string;
  positioningAngle: string;
  contentCadence: string;
  strengths: string;
  vulnerabilities: string;
}

export interface CompetitorReport {
  id: string;
  brandName: string;
  niche: string;
  competitorsInput: string;
  landscapeSummary: string;
  competitorProfiles: CompetitorProfile[];
  whiteSpaceOpportunities: {
    opportunity: string;
    actionPlay: string;
    targetChannel: string;
  }[];
  counterHooks: string[];
  sources: { title: string; uri: string }[];
  createdAt: string;
}

export interface EvaluationDimension {
  name: string;
  score: number;
  status: string;
  observation: string;
  recommendation: string;
}

export interface CampaignEvaluation {
  id: string;
  campaignId: string;
  campaignTitle: string;
  overallScore: number;
  readinessTier: string;
  executiveSummary: string;
  dimensions: EvaluationDimension[];
  riskChecks: { risk: string; severity: string; mitigation: string }[];
  rewrittenHooks: { channel: string; improvedHook: string; whyItWorks: string }[];
  createdAt: string;
}

export interface PerformanceDiagnostic {
  headlineFinding: string;
  topDriver: string;
  primaryBottleneck: string;
  reallocationAdvice: string;
  experiments: { action: string; expectedImpact: string; channel: string }[];
}

export interface AgentMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  createdAt: string;
}

export interface OAuthPlatformStatus {
  id: 'x' | 'meta' | 'linkedin' | 'tiktok' | 'youtube';
  name: string;
  providerLabel: string;
  configured: boolean;
  connected: boolean;
  connectedAt: string | null;
  callbackUrl: string;
  requiredEnvVars: string[];
  scopes: string[];
  docsUrl: string;
}

export interface WorkspacePreferences {
  defaultBrand: string;
  defaultNiche: string;
  defaultChannels: string[];
}

export interface SegmaWorkspaceState {
  campaigns: Campaign[];
  trendReports: TrendReport[];
  competitorReports: CompetitorReport[];
  evaluations: CampaignEvaluation[];
  agentMessages: AgentMessage[];
  preferences: WorkspacePreferences;
  lastSavedAt: string;
}

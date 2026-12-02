import type {
  AgentMessage,
  Campaign,
  CampaignEvaluation,
  CompetitorReport,
  OAuthPlatformStatus,
  PerformanceDiagnostic,
  TrendReport,
} from '../types/segma';

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export interface PlanCampaignPayload {
  brandName: string;
  productOrOffer: string;
  targetAudience: string;
  goal: string;
  budget: string;
  durationWeeks: number;
  channels: string[];
  tone: string;
}

export interface GeneratedCampaignPlan {
  campaignTitle: string;
  strategySummary: string;
  coreAngle: string;
  keyHooks: Campaign['keyHooks'];
  contentPillars: Campaign['contentPillars'];
  weeklySchedule: Campaign['weeklySchedule'];
  projectedKPIs: Campaign['projectedKPIs'];
  sampleCopy: Campaign['sampleCopy'];
}

export function generateCampaignPlan(payload: PlanCampaignPayload) {
  return postJson<GeneratedCampaignPlan>('/api/ai/plan-campaign', payload);
}

export function analyzeTrends(payload: {
  niche: string;
  region: string;
  timeframe: string;
  platforms: string[];
}) {
  return postJson<Omit<TrendReport, 'id' | 'niche' | 'region' | 'timeframe' | 'platforms' | 'createdAt'>>(
    '/api/ai/trends',
    payload
  );
}

export function analyzeCompetitors(payload: {
  brandName: string;
  niche: string;
  competitors: string;
  focusArea: string;
}) {
  return postJson<Omit<CompetitorReport, 'id' | 'brandName' | 'niche' | 'competitorsInput' | 'createdAt'>>(
    '/api/ai/competitors',
    payload
  );
}

export function evaluateCampaign(campaign: Campaign) {
  return postJson<Omit<CampaignEvaluation, 'id' | 'campaignId' | 'campaignTitle' | 'createdAt'>>(
    '/api/ai/evaluate-campaign',
    { campaign }
  );
}

export function analyzePerformance(payload: {
  campaignTitle: string;
  metrics: Campaign['metrics'];
  timeframe: string;
}) {
  return postJson<PerformanceDiagnostic>('/api/ai/analyze-performance', payload);
}

export function sendAgentMessage(payload: {
  messages: Pick<AgentMessage, 'role' | 'text'>[];
  workspaceContext: {
    campaignCount: number;
    campaigns: {
      id: string;
      title: string;
      brandName: string;
      status: string;
      goal: string;
      channels: string[];
      coreAngle: string;
    }[];
  };
}) {
  return postJson<{ reply: string }>('/api/ai/agent', payload);
}

export async function fetchOAuthPlatforms(): Promise<OAuthPlatformStatus[]> {
  const res = await fetch('/api/oauth/platforms');
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to load integration status.');
  }
  return data.platforms as OAuthPlatformStatus[];
}

export async function getOAuthAuthorizeUrl(platformId: string): Promise<{
  url?: string;
  error?: string;
  requiredEnvVars?: string[];
  callbackUrl?: string;
  docsUrl?: string;
}> {
  const res = await fetch(`/api/oauth/${encodeURIComponent(platformId)}/url`);
  const data = await res.json();
  if (!res.ok) {
    return data;
  }
  return data;
}

export async function disconnectOAuthPlatform(platformId: string): Promise<void> {
  const res = await fetch(`/api/oauth/${encodeURIComponent(platformId)}/disconnect`, {
    method: 'POST',
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Failed to disconnect platform.');
  }
}

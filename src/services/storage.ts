import type { Campaign, SegmaWorkspaceState } from '../types/segma';

const STORAGE_KEY = 'segma_ai_open_workspace_v1';

export const AVAILABLE_CHANNELS = [
  'Instagram',
  'TikTok',
  'X (Twitter)',
  'LinkedIn',
  'YouTube',
];

export function createStarterCampaigns(): Campaign[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'cmp_kinetic_drop_01',
      title: 'AeroPulse S3 Wearables Launch',
      brandName: 'Vektor Labs',
      productOrOffer: 'AeroPulse S3 biometric titanium ring with 10-day battery life',
      targetAudience: 'Endurance athletes, founders, and quantified-self tech adopters (24-42)',
      goal: 'Pre-order waitlist conversions and category authority',
      budget: '$18,500',
      durationWeeks: 6,
      channels: ['Instagram', 'TikTok', 'YouTube', 'X (Twitter)'],
      tone: 'Precision engineering, clean proof, zero fluff',
      status: 'Active',
      strategySummary:
        'Anchor pre-launch demand around real-world recovery telemetry benchmarks rather than generic lifestyle montages, pairing creator stress-test shorts with deep-dive YouTube teardown comparisons.',
      coreAngle: 'Clinical-grade recovery intelligence forged into a 2.8g titanium form factor.',
      keyHooks: [
        {
          hook: 'We wore three biometric rings through a 50K ultra-marathon — only one survived without charging.',
          channel: 'TikTok',
          format: '35s Field Test Reel',
          rationale: 'High-stakes durability proof hooks fitness tech buyers in the first 2 seconds.',
        },
        {
          hook: 'Your sleep score is useless if your HRV sensor drops 30% of night readings.',
          channel: 'X (Twitter)',
          format: 'Data Thread + Macro Chart',
          rationale: 'Contrarian accuracy framing drives high bookmarking and founder discourse.',
        },
        {
          hook: 'Inside the 2.8g titanium chassis: why optical sampling rate changes recovery coaching.',
          channel: 'YouTube',
          format: '6-min Engineering Breakdown',
          rationale: 'Captures high-intent search traffic comparing smart rings.',
        },
      ],
      contentPillars: [
        {
          pillar: 'Field Telemetry Proofs',
          sharePercent: 45,
          examples: 'Marathon durability tests, cold-plunge sensor comparisons, sleep lab accuracy',
        },
        {
          pillar: 'Industrial Craft & Hardware',
          sharePercent: 30,
          examples: 'CNC titanium milling b-roll, charging dock ergonomics, waterproof testing',
        },
        {
          pillar: 'Founder & Coach Playbooks',
          sharePercent: 25,
          examples: 'How coaches interpret HRV readiness trends across a 14-day training block',
        },
      ],
      weeklySchedule: [
        {
          week: 'Week 1-2',
          focus: 'Teardown & Accuracy Benchmarking',
          deliverables: '4 field-test shorts, 2 accuracy threads, 1 YouTube hardware preview',
        },
        {
          week: 'Week 3-4',
          focus: 'Creator Endurance Challenge',
          deliverables: '6 creator duets, waitlist referral push, IG carousel spec breakdowns',
        },
        {
          week: 'Week 5-6',
          focus: 'Pre-Order Scarcity & Founding Batch',
          deliverables: 'Live Q&A stream, batch allocation countdown, retargeting conversion clips',
        },
      ],
      projectedKPIs: {
        estimatedReach: '1.4M - 2.1M',
        targetEngagementRate: '4.8%',
        targetCTR: '2.35%',
        projectedConversions: '3,200 waitlist signups',
      },
      sampleCopy: [
        {
          channel: 'Instagram',
          headline: '2.8 grams of Grade-5 titanium. Zero monthly subscription.',
          body: 'Most wearables rent your own health data back to you. AeroPulse S3 ships with full HRV, sleep staging, and recovery telemetry unlocked out of the box.',
          cta: 'Reserve Batch 01',
        },
        {
          channel: 'X (Twitter)',
          headline: 'Why we removed subscription paywalls from biometric tracking',
          body: 'Hardware margins should pay for hardware. Read our engineering memo on local edge processing and 10-day battery density.',
          cta: 'Read the Memo',
        },
      ],
      metrics: {
        impressions: 486200,
        engagements: 26740,
        clicks: 11840,
        conversions: 1492,
        spend: 7420,
        dailySeries: [
          { label: 'Wk 1', impressions: 72000, engagements: 3400, clicks: 1480, conversions: 165 },
          { label: 'Wk 2', impressions: 98400, engagements: 5120, clicks: 2290, conversions: 280 },
          { label: 'Wk 3', impressions: 141800, engagements: 8140, clicks: 3610, conversions: 462 },
          { label: 'Wk 4', impressions: 174000, engagements: 10080, clicks: 4460, conversions: 585 },
        ],
        channelBreakdown: [
          { channel: 'TikTok', impressions: 214000, engagements: 12800, clicks: 4210, spend: 2600, conversions: 510 },
          { channel: 'Instagram', impressions: 142000, engagements: 8240, clicks: 3890, spend: 2420, conversions: 488 },
          { channel: 'YouTube', impressions: 81200, engagements: 3620, clicks: 2410, spend: 1650, conversions: 342 },
          { channel: 'X (Twitter)', impressions: 49000, engagements: 2080, clicks: 1330, spend: 750, conversions: 152 },
        ],
      },
      notes: 'Prioritize non-subscription messaging in paid social retargeting.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'cmp_nordic_atelier_02',
      title: 'Kroma Studio Q4 B2B Pipeline',
      brandName: 'Kroma Design Systems',
      productOrOffer: 'Enterprise AI design-token compiler and Figma-to-React sync suite',
      targetAudience: 'VP Engineering, Design Systems Leads, Principal Frontend Architects',
      goal: 'Qualified enterprise architecture demos',
      budget: '$12,000',
      durationWeeks: 4,
      channels: ['LinkedIn', 'X (Twitter)', 'YouTube'],
      tone: 'Authoritative, architectural, engineering-peer voice',
      status: 'Active',
      strategySummary:
        'Skip generic productivity claims and publish side-by-side codebase diff breakdowns showing how design-system drift disappears across 40+ micro-frontends.',
      coreAngle: 'Zero-drift UI governance from Figma variables straight to production PRs.',
      keyHooks: [
        {
          hook: 'Your design system has 14 shades of gray because tokens are not enforced in CI.',
          channel: 'LinkedIn',
          format: 'Carousel Architecture Audit',
          rationale: 'Directly calls out a painful engineering reality that leads recognize immediately.',
        },
        {
          hook: 'Watch 180 legacy CSS overrides collapse into 12 semantic tokens in 90 seconds.',
          channel: 'YouTube',
          format: '90s Live Terminal Walkthrough',
          rationale: 'Concrete technical proof outperforms abstract SaaS explainer animation.',
        },
      ],
      contentPillars: [
        {
          pillar: 'CI/CD Token Governance',
          sharePercent: 50,
          examples: 'PR diff demos, automated contrast checks, multi-brand theme builds',
        },
        {
          pillar: 'Architecture Case Studies',
          sharePercent: 30,
          examples: 'How fintech and SaaS teams cut UI QA review cycles by 40%',
        },
        {
          pillar: 'Benchmark Reports',
          sharePercent: 20,
          examples: '2026 Enterprise Design Token Adoption Survey',
        },
      ],
      weeklySchedule: [
        {
          week: 'Week 1',
          focus: 'Token Drift Audit Series',
          deliverables: '3 LinkedIn carousel breakdowns, 2 engineering X posts',
        },
        {
          week: 'Week 2',
          focus: 'Live CLI & PR Sync Demo',
          deliverables: 'YouTube walkthrough, founder demo clip, retargeting case study',
        },
        {
          week: 'Week 3-4',
          focus: 'Enterprise Benchmark & Demo Push',
          deliverables: 'Benchmark gated-free interactive report, calendar booking CTA',
        },
      ],
      projectedKPIs: {
        estimatedReach: '320K - 480K',
        targetEngagementRate: '3.6%',
        targetCTR: '1.9%',
        projectedConversions: '115 architecture demos',
      },
      sampleCopy: [
        {
          channel: 'LinkedIn',
          headline: 'Stop maintaining two sources of truth between Figma and Git.',
          body: 'Kroma compiles token updates into typed pull requests automatically—with WCAG contrast gates built into every build.',
          cta: 'Book Architecture Review',
        },
      ],
      metrics: {
        impressions: 194500,
        engagements: 8140,
        clicks: 4320,
        conversions: 78,
        spend: 5800,
        dailySeries: [
          { label: 'Wk 1', impressions: 38200, engagements: 1520, clicks: 790, conversions: 14 },
          { label: 'Wk 2', impressions: 49100, engagements: 2040, clicks: 1080, conversions: 19 },
          { label: 'Wk 3', impressions: 54200, engagements: 2290, clicks: 1210, conversions: 22 },
          { label: 'Wk 4', impressions: 53000, engagements: 2290, clicks: 1240, conversions: 23 },
        ],
        channelBreakdown: [
          { channel: 'LinkedIn', impressions: 112000, engagements: 4920, clicks: 2740, spend: 3600, conversions: 52 },
          { channel: 'X (Twitter)', impressions: 52500, engagements: 2110, clicks: 1040, spend: 1200, conversions: 16 },
          { channel: 'YouTube', impressions: 30000, engagements: 1110, clicks: 540, spend: 1000, conversions: 10 },
        ],
      },
      notes: 'Focus LinkedIn sponsored posts on staff+ frontend titles.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'cmp_solstice_audio_03',
      title: 'Monolith ANC Spatial Studio Drop',
      brandName: 'Solstice Acoustics',
      productOrOffer: 'Modular magnetic studio headphones with replaceable planar drivers',
      targetAudience: 'Music producers, sound designers, industrial design collectors',
      goal: 'Direct-to-consumer launch sellout of 1,500 numbered units',
      budget: '$9,400',
      durationWeeks: 4,
      channels: ['Instagram', 'TikTok', 'YouTube'],
      tone: 'Tactile, sonic-obsessed, minimalist luxury',
      status: 'Draft',
      strategySummary:
        'Center creative around ASMR mechanical driver swaps and blind studio mixing tests with independent producers.',
      coreAngle: 'Built to outlast trends: swap drivers, earpads, and DAC modules in seconds.',
      keyHooks: [
        {
          hook: 'What happens when you snap planar magnetic drivers into a milled aluminum frame?',
          channel: 'Instagram',
          format: 'ASMR Macro Reel',
          rationale: 'Tactile magnetic snap audio stops scrollers without voiceover.',
        },
      ],
      contentPillars: [
        {
          pillar: 'Modular Assembly ASMR',
          sharePercent: 40,
          examples: 'Close-up magnetic swaps, acoustic chamber visuals',
        },
        {
          pillar: 'Blind Studio Mixing Tests',
          sharePercent: 40,
          examples: 'Producers mixing stems live on Monolith vs legacy reference cans',
        },
        {
          pillar: 'Repairability Manifesto',
          sharePercent: 20,
          examples: 'Zero-glue construction teardown',
        },
      ],
      weeklySchedule: [
        {
          week: 'Week 1-2',
          focus: 'Tactile Teaser & Producer Seeding',
          deliverables: '4 ASMR macro reels, 3 producer blind tests',
        },
        {
          week: 'Week 3-4',
          focus: 'Numbered Batch Release',
          deliverables: 'Countdown stories, frequency response comparison post',
        },
      ],
      projectedKPIs: {
        estimatedReach: '680K - 950K',
        targetEngagementRate: '6.1%',
        targetCTR: '2.8%',
        projectedConversions: '1,500 units',
      },
      sampleCopy: [
        {
          channel: 'Instagram',
          headline: 'Zero glue. Replaceable planar drivers. Numbered to 1,500.',
          body: 'Monolith was engineered so every acoustic component snaps apart cleanly—built for a decade of studio sessions.',
          cta: 'Preview Batch Specs',
        },
      ],
      metrics: {
        impressions: 64200,
        engagements: 4180,
        clicks: 1640,
        conversions: 124,
        spend: 1200,
        dailySeries: [
          { label: 'Wk 1', impressions: 14200, engagements: 910, clicks: 340, conversions: 22 },
          { label: 'Wk 2', impressions: 16800, engagements: 1120, clicks: 430, conversions: 31 },
          { label: 'Wk 3', impressions: 18100, engagements: 1200, clicks: 480, conversions: 38 },
          { label: 'Wk 4', impressions: 15100, engagements: 950, clicks: 390, conversions: 33 },
        ],
        channelBreakdown: [
          { channel: 'Instagram', impressions: 32000, engagements: 2150, clicks: 890, spend: 600, conversions: 68 },
          { channel: 'TikTok', impressions: 24200, engagements: 1580, clicks: 520, spend: 400, conversions: 39 },
          { channel: 'YouTube', impressions: 8000, engagements: 450, clicks: 230, spend: 200, conversions: 17 },
        ],
      },
      notes: 'Draft ready for AI evaluation before greenlighting paid budget.',
      createdAt: now,
      updatedAt: now,
    },
  ];
}

export function createInitialWorkspaceState(): SegmaWorkspaceState {
  return {
    campaigns: createStarterCampaigns(),
    trendReports: [],
    competitorReports: [],
    evaluations: [],
    agentMessages: [
      {
        id: 'msg_welcome',
        role: 'assistant',
        text: 'Welcome to SEGMA.AI Open Access. Your workspace runs directly in this browser with zero login required. Ask me to refine hooks for your saved campaigns, draft a 7-day launch cadence, or translate a trend signal into ad copy.',
        createdAt: new Date().toISOString(),
      },
    ],
    preferences: {
      defaultBrand: 'Vektor Labs',
      defaultNiche: 'Consumer Tech & Wearables',
      defaultChannels: ['Instagram', 'TikTok', 'X (Twitter)'],
    },
    lastSavedAt: new Date().toISOString(),
  };
}

export function loadWorkspace(): SegmaWorkspaceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const initial = createInitialWorkspaceState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<SegmaWorkspaceState>;
    return {
      campaigns: Array.isArray(parsed.campaigns) ? parsed.campaigns : [],
      trendReports: Array.isArray(parsed.trendReports) ? parsed.trendReports : [],
      competitorReports: Array.isArray(parsed.competitorReports) ? parsed.competitorReports : [],
      evaluations: Array.isArray(parsed.evaluations) ? parsed.evaluations : [],
      agentMessages: Array.isArray(parsed.agentMessages) && parsed.agentMessages.length > 0
        ? parsed.agentMessages
        : createInitialWorkspaceState().agentMessages,
      preferences: parsed.preferences ?? createInitialWorkspaceState().preferences,
      lastSavedAt: parsed.lastSavedAt || new Date().toISOString(),
    };
  } catch {
    return createInitialWorkspaceState();
  }
}

export function saveWorkspace(state: SegmaWorkspaceState): SegmaWorkspaceState {
  const next: SegmaWorkspaceState = {
    ...state,
    lastSavedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch (err) {
    console.error('Failed to persist SEGMA.AI workspace locally:', err);
  }
  return next;
}

export function clearAllLocalData(): SegmaWorkspaceState {
  const empty: SegmaWorkspaceState = {
    campaigns: [],
    trendReports: [],
    competitorReports: [],
    evaluations: [],
    agentMessages: [
      {
        id: `msg_${Date.now()}`,
        role: 'assistant',
        text: 'Local workspace cleared. Start fresh by creating a campaign in the AI Campaign Planner or asking me for a new strategy.',
        createdAt: new Date().toISOString(),
      },
    ],
    preferences: {
      defaultBrand: '',
      defaultNiche: '',
      defaultChannels: ['Instagram', 'TikTok', 'X (Twitter)'],
    },
    lastSavedAt: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(empty));
  return empty;
}

export function resetStarterWorkspace(): SegmaWorkspaceState {
  const fresh = createInitialWorkspaceState();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  return fresh;
}

export function exportWorkspaceJson(state: SegmaWorkspaceState): string {
  return JSON.stringify(state, null, 2);
}

export function importWorkspaceJson(rawJson: string): SegmaWorkspaceState {
  const parsed = JSON.parse(rawJson) as Partial<SegmaWorkspaceState>;
  if (!Array.isArray(parsed.campaigns)) {
    throw new Error('Invalid SEGMA.AI workspace JSON: missing campaigns array.');
  }
  const normalized: SegmaWorkspaceState = {
    campaigns: parsed.campaigns,
    trendReports: Array.isArray(parsed.trendReports) ? parsed.trendReports : [],
    competitorReports: Array.isArray(parsed.competitorReports) ? parsed.competitorReports : [],
    evaluations: Array.isArray(parsed.evaluations) ? parsed.evaluations : [],
    agentMessages: Array.isArray(parsed.agentMessages) && parsed.agentMessages.length > 0
      ? parsed.agentMessages
      : createInitialWorkspaceState().agentMessages,
    preferences: parsed.preferences ?? createInitialWorkspaceState().preferences,
    lastSavedAt: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
  return normalized;
}
